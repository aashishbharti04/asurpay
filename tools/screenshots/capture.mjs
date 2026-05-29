// Regenerate the README screenshots from a running AsurPay instance.
//
// Usage:
//   1. Start the app (backend serving the built SPA) on http://127.0.0.1:8000
//   2. cd tools/screenshots && npm install && npx playwright install chromium
//   3. npm run capture
//
// Output: docs/screenshots/*.png
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { chromium } from 'playwright';

const BASE = process.env.ASURPAY_URL ?? 'http://127.0.0.1:8000';
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.resolve(__dirname, '../../docs/screenshots');
fs.mkdirSync(OUT, { recursive: true });

// Authenticate once with the demo account to capture the signed-in pages.
const loginRes = await fetch(`${BASE}/api/auth/login`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ account_number: '1012', pin: '4321' }),
});
if (!loginRes.ok) {
  throw new Error(`Login failed (${loginRes.status}). Is the app running at ${BASE}?`);
}
const auth = await loginRes.json();

const browser = await chromium.launch();

async function shot(
  file,
  { route = '/', theme = 'dark', authed = false, width = 1440, height = 900 } = {},
) {
  const context = await browser.newContext({
    viewport: { width, height },
    deviceScaleFactor: 2,
  });
  await context.addInitScript(
    ([t, isAuthed, token, account]) => {
      try {
        localStorage.setItem('asurpay-theme', t);
        if (isAuthed) {
          localStorage.setItem('asurpay-token', token);
          localStorage.setItem('asurpay-account', account);
        }
      } catch {
        /* ignore */
      }
    },
    [theme, authed, auth.access_token, JSON.stringify(auth.account)],
  );
  const page = await context.newPage();
  await page.goto(`${BASE}${route}`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1100); // let fonts + entrance animations settle
  await page.screenshot({ path: path.join(OUT, file) });
  await context.close();
  console.log('saved', file);
}

await shot('landing-dark.png', { route: '/', theme: 'dark' });
await shot('landing-light.png', { route: '/', theme: 'light' });
await shot('login-light.png', { route: '/login', theme: 'light' });
await shot('dashboard-dark.png', { route: '/dashboard', theme: 'dark', authed: true });
await shot('dashboard-light.png', { route: '/dashboard', theme: 'light', authed: true });
await shot('transfer-light.png', { route: '/transfer', theme: 'light', authed: true });
await shot('dashboard-mobile.png', {
  route: '/dashboard',
  theme: 'dark',
  authed: true,
  width: 390,
  height: 844,
});

await browser.close();
console.log('Done. Screenshots written to', OUT);
