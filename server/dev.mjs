// One-command dev stack: starts the scanner, opens a public tunnel, and
// writes the tunnel URL into the root .env for the app to pick up.
// Run with `npm run dev` from server/. Ctrl+C stops everything.
//
// Start this BEFORE `npx expo start --tunnel`: the app reads the URL when
// Metro starts, so if Expo is already running, restart it after this.
import { spawn, execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const envFile = path.join(here, '..', '.env');
const cloudflared = path.join(here, 'cloudflared.exe');
const PORT = 8787;

if (!fs.existsSync(cloudflared)) {
  console.error(
    'cloudflared.exe not found in server/. Download it from\n' +
      'https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-windows-amd64.exe\n' +
      'and save it as server/cloudflared.exe'
  );
  process.exit(1);
}

// Stop leftovers from a previous session so ports and tunnels start clean.
const cleanupCommands = [
  `Get-NetTCPConnection -LocalPort ${PORT} -State Listen -ErrorAction SilentlyContinue | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force }`,
  'Get-Process cloudflared -ErrorAction SilentlyContinue | Stop-Process -Force',
];
for (const command of cleanupCommands) {
  try {
    execSync(`powershell -NoProfile -Command "${command}"`, { stdio: 'ignore' });
  } catch {}
}

console.log('Starting scanner...');
const scanner = spawn(process.execPath, ['index.mjs'], { cwd: here, stdio: 'inherit' });

console.log('Starting tunnel...');
const tunnel = spawn(cloudflared, ['tunnel', '--protocol', 'http2', '--url', `http://localhost:${PORT}`]);

let tunnelUrl = null;
const watchForUrl = (chunk) => {
  if (tunnelUrl) return;
  const match = String(chunk).match(/https:\/\/[a-z0-9-]+\.trycloudflare\.com/);
  if (!match) return;
  tunnelUrl = match[0];
  let env = fs.existsSync(envFile) ? fs.readFileSync(envFile, 'utf8') : '';
  if (/^EXPO_PUBLIC_SCANNER_URL=.*$/m.test(env)) {
    env = env.replace(/^EXPO_PUBLIC_SCANNER_URL=.*$/m, `EXPO_PUBLIC_SCANNER_URL=${tunnelUrl}`);
  } else {
    env = `${env.trimEnd()}\nEXPO_PUBLIC_SCANNER_URL=${tunnelUrl}\n`.trimStart();
  }
  fs.writeFileSync(envFile, env);
  console.log('');
  console.log(`Tunnel ready: ${tunnelUrl}`);
  console.log('Saved to .env. Now run `npx expo start --tunnel` from the project root.');
  console.log('(If Expo was already running, restart it so it picks up the new URL.)');
  console.log('');
};
tunnel.stdout.on('data', watchForUrl);
tunnel.stderr.on('data', watchForUrl);

let shuttingDown = false;
const shutdown = () => {
  if (shuttingDown) return;
  shuttingDown = true;
  scanner.kill();
  tunnel.kill();
  process.exit(0);
};
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

scanner.on('exit', (code) => {
  if (shuttingDown) return;
  console.error(`Scanner stopped (exit ${code}). Stopping tunnel too.`);
  shuttingDown = true;
  tunnel.kill();
  process.exit(code ?? 1);
});
tunnel.on('exit', (code) => {
  if (shuttingDown) return;
  console.error(`Tunnel stopped (exit ${code}). Stopping scanner too.`);
  shuttingDown = true;
  scanner.kill();
  process.exit(code ?? 1);
});
