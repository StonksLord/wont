import { supabase } from './supabase';

export type ScanVerdict = {
  completed: boolean;
  confidence: 'low' | 'medium' | 'high';
  reason: string;
};

const SCAN_TIMEOUT_MS = 45000;

// The scanner is the `scan` Supabase Edge Function (supabase/functions/scan).
const SCAN_URL = `${process.env.EXPO_PUBLIC_SUPABASE_URL}/functions/v1/scan`;
const SUPABASE_KEY = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? '';

export async function scanHabitPhoto(
  habitId: string,
  habitName: string,
  imageBase64: string
): Promise<ScanVerdict> {
  // The scanner only answers signed-in people, so it can't be used to spend
  // API credits by anyone who finds the URL.
  const { data } = await supabase.auth.getSession();
  const accessToken = data.session?.access_token;
  if (!accessToken) throw new Error('Not signed in');

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), SCAN_TIMEOUT_MS);
  try {
    const response = await fetch(SCAN_URL, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        apikey: SUPABASE_KEY,
        authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({ habitId, habitName, imageBase64, mediaType: 'image/jpeg' }),
      signal: controller.signal,
    });
    if (!response.ok) throw new Error(`Scanner responded with ${response.status}`);
    return (await response.json()) as ScanVerdict;
  } finally {
    clearTimeout(timer);
  }
}
