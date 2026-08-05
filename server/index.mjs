// Wont photo-check scanner. Runs on your machine so API keys never ship
// inside the app. The app posts a habit name plus a photo and gets back a
// verdict. Start with `npm start` (reads server/.env if present).
//
// Provider is chosen by SCANNER_PROVIDER in .env ("anthropic" or "openai");
// without it, Anthropic is used when ANTHROPIC_API_KEY is set, else OpenAI.
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import Anthropic from '@anthropic-ai/sdk';

const envPath = fileURLToPath(new URL('.env', import.meta.url));
if (fs.existsSync(envPath)) {
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Za-z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (match && !(match[1] in process.env)) {
      process.env[match[1]] = match[2].replace(/^"(.*)"$/, '$1');
    }
  }
}

const PORT = Number(process.env.PORT ?? 8787);
const MAX_BODY_BYTES = 20 * 1024 * 1024;

const PROVIDER =
  process.env.SCANNER_PROVIDER ??
  (process.env.ANTHROPIC_API_KEY ? 'anthropic' : process.env.OPENAI_API_KEY ? 'openai' : 'anthropic');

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

const DECLINED_VERDICT = {
  completed: false,
  confidence: 'low',
  reason: 'The scanner declined to judge this photo.',
};

let anthropicClient;

async function scanWithAnthropic({ habitName, imageBase64, mediaType }) {
  anthropicClient ??= new Anthropic();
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
              media_type: mediaType ?? 'image/jpeg',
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
  const text = response.content.find((block) => block.type === 'text')?.text;
  if (!text) throw new Error('No text block in model response');
  return JSON.parse(text);
}

async function scanWithOpenAI({ habitName, imageBase64, mediaType }) {
  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
    },
    body: JSON.stringify({
      model: process.env.OPENAI_MODEL ?? 'gpt-4o-mini',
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
  'access-control-allow-headers': 'content-type',
  'access-control-allow-methods': 'POST, GET, OPTIONS',
};

function json(res, status, body) {
  res.writeHead(status, { 'content-type': 'application/json', ...CORS_HEADERS });
  res.end(JSON.stringify(body));
}

const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') {
    res.writeHead(204, CORS_HEADERS);
    return res.end();
  }
  if (req.method === 'GET' && req.url === '/health') {
    return json(res, 200, { ok: true, provider: PROVIDER });
  }
  if (req.method !== 'POST' || req.url !== '/scan') return json(res, 404, { error: 'Not found' });

  let size = 0;
  const chunks = [];
  for await (const chunk of req) {
    size += chunk.length;
    if (size > MAX_BODY_BYTES) return json(res, 413, { error: 'Photo too large' });
    chunks.push(chunk);
  }

  try {
    const { habitName, imageBase64, mediaType } = JSON.parse(Buffer.concat(chunks).toString('utf8'));
    if (!habitName || !imageBase64) {
      return json(res, 400, { error: 'habitName and imageBase64 are required' });
    }
    const verdict = await scan({ habitName, imageBase64, mediaType });
    console.log(`[scan] "${habitName}" -> ${verdict.completed ? 'pass' : 'fail'} (${verdict.confidence}) ${verdict.reason}`);
    return json(res, 200, verdict);
  } catch (error) {
    console.error('[scan] failed:', error?.message ?? error);
    return json(res, 502, { error: 'Scan failed' });
  }
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Scanner provider: ${PROVIDER}`);
  if (PROVIDER === 'openai' && !process.env.OPENAI_API_KEY) {
    console.warn('Warning: OPENAI_API_KEY is not set in server/.env.');
  }
  if (PROVIDER === 'anthropic' && !process.env.ANTHROPIC_API_KEY && !process.env.ANTHROPIC_AUTH_TOKEN) {
    console.warn('Warning: ANTHROPIC_API_KEY is not set in server/.env.');
  }
  const lanAddresses = Object.values(os.networkInterfaces())
    .flat()
    .filter((iface) => iface && iface.family === 'IPv4' && !iface.internal)
    .map((iface) => `http://${iface.address}:${PORT}`);
  console.log(`Wont scanner listening on http://localhost:${PORT}`);
  if (lanAddresses.length) console.log(`On your network: ${lanAddresses.join(', ')}`);
});
