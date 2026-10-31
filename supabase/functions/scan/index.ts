// Wont photo-check scanner, as a Supabase Edge Function. The app posts a
// habit name plus a photo and gets back a verdict. Provider keys live in
// Supabase secrets, so they never ship inside the app.
//
// Provider is chosen by the SCANNER_PROVIDER secret ("anthropic" or
// "openai"); without it, Anthropic is used when ANTHROPIC_API_KEY is set,
// else OpenAI.
import Anthropic from 'npm:@anthropic-ai/sdk@0.70.1';
import { createClient, type SupabaseClient } from 'npm:@supabase/supabase-js@2.118.0';

type Verdict = {
  completed: boolean;
  confidence: 'low' | 'medium' | 'high';
  reason: string;
};

type ScanInput = { habitName: string; imageBase64: string; mediaType?: string };

// Injected by Supabase into every Edge Function.
const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
const SUPABASE_ANON_KEY = Deno.env.get('SUPABASE_ANON_KEY')!;

// Base64 of a 1024px JPEG is well under this; it only stops abuse.
const MAX_BODY_BYTES = 20 * 1024 * 1024;

const PROVIDER =
  Deno.env.get('SCANNER_PROVIDER') ??
  (Deno.env.get('ANTHROPIC_API_KEY')
    ? 'anthropic'
    : Deno.env.get('OPENAI_API_KEY')
      ? 'openai'
      : 'anthropic');

const verdictSchema = {
  type: 'object',
  properties: {
    completed: {
      type: 'boolean',
      description: 'True when the photo plausibly shows the habit done.',
    },
    confidence: { type: 'string', enum: ['low', 'medium', 'high'] },
    reason: {
      type: 'string',
      description: 'One short sentence explaining the verdict.',
    },
  },
  required: ['completed', 'confidence', 'reason'],
  additionalProperties: false,
};

const SYSTEM_PROMPT = [
  'You verify habit-completion photos for a gentle habit-tracking app aimed at ordinary people building small routines.',
  'You receive the name of a habit and one photo the user just took.',
  'The standard is a reasonable everyday effort, never perfection.',
  'Ask yourself: would a kind friend looking at this photo say "yeah, that counts"? If so, pass it.',
  'A made bed can have wrinkles and a slightly askew blanket. A clean sink can have a dish drying. A tidy desk can have things on it.',
  'Fail only when the habit clearly was not attempted at all, or the photo is clearly unrelated to the habit.',
  'When you are unsure, pass.',
  'For habits a photo cannot really prove (like reading or drinking water), pass any genuine photo of a related scene.',
].join(' ');

const DECLINED_VERDICT: Verdict = {
  completed: false,
  confidence: 'low',
  reason: 'The scanner declined to judge this photo.',
};

let anthropicClient: Anthropic | undefined;

async function scanWithAnthropic({ habitName, imageBase64, mediaType }: ScanInput): Promise<Verdict> {
  anthropicClient ??= new Anthropic({ apiKey: Deno.env.get('ANTHROPIC_API_KEY') });
  const response = await anthropicClient.messages.create({
    model: 'claude-opus-4-8',
    max_tokens: 256,
    system: SYSTEM_PROMPT,
    output_config: { format: { type: 'json_schema', schema: verdictSchema } },
    messages: [
      {
        role: 'user',
        content: [
          {
            type: 'image',
            source: {
              type: 'base64',
              media_type: (mediaType ?? 'image/jpeg') as 'image/jpeg',
              data: imageBase64,
            },
          },
          {
            type: 'text',
            text: `Habit: "${habitName}". Does this photo show it completed?`,
          },
        ],
      },
    ],
  });

  if (response.stop_reason === 'refusal') return DECLINED_VERDICT;
  const textBlock = response.content.find((block) => block.type === 'text');
  if (!textBlock || textBlock.type !== 'text') throw new Error('No text block in model response');
  return JSON.parse(textBlock.text);
}

async function scanWithOpenAI({ habitName, imageBase64, mediaType }: ScanInput): Promise<Verdict> {
  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      authorization: `Bearer ${Deno.env.get('OPENAI_API_KEY')}`,
    },
    body: JSON.stringify({
      model: Deno.env.get('OPENAI_MODEL') ?? 'gpt-4o-mini',
      max_completion_tokens: 300,
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        {
          role: 'user',
          content: [
            {
              type: 'image_url',
              image_url: {
                url: `data:${mediaType ?? 'image/jpeg'};base64,${imageBase64}`,
                detail: 'low',
              },
            },
            {
              type: 'text',
              text: `Habit: "${habitName}". Does this photo show it completed?`,
            },
          ],
        },
      ],
      response_format: {
        type: 'json_schema',
        json_schema: { name: 'habit_verdict', strict: true, schema: verdictSchema },
      },
    }),
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`OpenAI ${response.status}: ${body.slice(0, 300)}`);
  }
  const data = await response.json();
  const message = data.choices?.[0]?.message;
  if (message?.refusal) return DECLINED_VERDICT;
  if (!message?.content) throw new Error('No content in model response');
  return JSON.parse(message.content);
}

const scan = PROVIDER === 'openai' ? scanWithOpenAI : scanWithAnthropic;

const CORS_HEADERS = {
  'access-control-allow-origin': '*',
  'access-control-allow-headers': 'authorization, x-client-info, apikey, content-type',
  'access-control-allow-methods': 'POST, OPTIONS',
};

function json(status: number, body: unknown) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json', ...CORS_HEADERS },
  });
}

// Keeps the verdict (never the photo), written as the user so RLS applies.
// Best effort: a failed log never fails the scan.
async function recordScan(supabase: SupabaseClient, habitId: string | undefined, verdict: Verdict) {
  const { error } = await supabase.from('scan_results').insert({
    habit_id: habitId ?? null,
    completed: Boolean(verdict.completed),
    confidence: verdict.confidence,
    reason: verdict.reason ?? null,
  });
  if (error) console.warn('[scan] could not record result:', error.message);
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS_HEADERS });
  if (req.method !== 'POST') return json(405, { error: 'Method not allowed' });

  // Only signed-in wont users may spend scanner credits. The gateway already
  // checks the JWT (verify_jwt); this also confirms it belongs to a real user,
  // not just the anon key.
  const authHeader = req.headers.get('authorization') ?? '';
  if (!authHeader.startsWith('Bearer ')) return json(401, { error: 'Sign in required' });
  const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    global: { headers: { Authorization: authHeader } },
    auth: { persistSession: false },
  });
  const { data: userData, error: authError } = await supabase.auth.getUser(authHeader.slice(7));
  if (authError || !userData.user) return json(401, { error: 'Sign in required' });

  const contentLength = Number(req.headers.get('content-length') ?? 0);
  if (contentLength > MAX_BODY_BYTES) return json(413, { error: 'Photo too large' });

  let body: { habitId?: string; habitName?: string; imageBase64?: string; mediaType?: string };
  try {
    body = await req.json();
  } catch {
    return json(400, { error: 'Body must be JSON' });
  }
  const { habitId, habitName, imageBase64, mediaType } = body;
  if (!habitName || !imageBase64) {
    return json(400, { error: 'habitName and imageBase64 are required' });
  }

  try {
    const verdict = await scan({ habitName, imageBase64, mediaType });
    console.log(
      `[scan] "${habitName}" -> ${verdict.completed ? 'pass' : 'fail'} (${verdict.confidence}) ${verdict.reason}`
    );
    await recordScan(supabase, habitId, verdict);
    return json(200, verdict);
  } catch (error) {
    console.error('[scan] failed:', error instanceof Error ? error.message : error);
    return json(502, { error: 'Scan failed' });
  }
});
