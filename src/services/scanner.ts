import Constants from 'expo-constants';
import { supabase } from './supabase';

export type ScanVerdict = {
  completed: boolean;
  confidence: 'low' | 'medium' | 'high';
  reason: string;
};

const SCANNER_PORT = 8787;
const SCAN_TIMEOUT_MS = 45000;

// On networks where the phone cannot reach this machine directly (eduroam
// and other isolated Wi-Fi), tunnel port 8787 and put the public URL in a
// root .env as EXPO_PUBLIC_SCANNER_URL, then restart `expo start`.
// Otherwise the scanner is assumed to run on the same machine as Metro.
function resolveScannerUrl(): string {
  const override = process.env.EXPO_PUBLIC_SCANNER_URL;
  if (override) return override.replace(/\/+$/, '');
  const hostUri = Constants.expoConfig?.hostUri;
  const host = hostUri?.split(':')[0] ?? 'localhost';
  return `http://${host}:${SCANNER_PORT}`;
}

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
    const response = await fetch(`${resolveScannerUrl()}/scan`, {
      method: 'POST',
      // The extra header skips localtunnel's browser interstitial; other
      // hosts ignore it.
      headers: {
        'content-type': 'application/json',
        'bypass-tunnel-reminder': '1',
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
