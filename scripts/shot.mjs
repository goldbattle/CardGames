// Dev helper: open a URL headless, run optional steps, dump visible text + screenshot.
// usage: node scripts/shot.mjs <url> <outPrefix> [WxH] [step ...]      (FAST=1 → no bridge delays)
//   step = "click:<text>" | "css:<selector>" | "wait:<ms>" | "xy:<x>,<y>" | "shot:<name>" | "text"
//   e.g.  node scripts/shot.mjs 'http://localhost:4173/?debug=1#/spider' /tmp/spider 390x844 css:[data-act=hint] shot:hint
import { chromium } from '@playwright/test';
const [url, out, size = '1280x800', ...steps] = process.argv.slice(2);
const [width, height] = size.split('x').map(Number);
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width, height } });
if (process.env.FAST) await page.addInitScript(() => localStorage.getItem('dailydeal.v1') ?? localStorage.setItem('dailydeal.v1', '{"pace":0}'));
page.on('pageerror', e => console.log('PAGE ERROR:', e.message));
page.on('console', m => m.type() === 'error' && console.log('CONSOLE ERROR:', m.text()));
await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(e => console.log('goto:', e.message));
await page.waitForTimeout(url.includes('localhost') ? 600 : 6000);
const dump = async () => console.log((await page.evaluate(() => document.body.innerText)).replace(/\n{2,}/g, '\n').slice(0, 6000));
for (const s of steps) {
  const [kind, ...rest] = s.split(':'); const arg = rest.join(':');
  try {
    if (kind === 'click') await page.getByText(arg, { exact: false }).first().click({ timeout: 5000 });
    else if (kind === 'css') await page.locator(arg).first().click({ timeout: 5000 });
    else if (kind === 'xy') { const [x, y] = arg.split(',').map(Number); await page.mouse.click(x, y); }
    else if (kind === 'wait') await page.waitForTimeout(Number(arg));
    else if (kind === 'shot') await page.screenshot({ path: `${out}-${arg}.png` });
    else if (kind === 'text') await dump();
  } catch (e) { console.log(`step ${s} failed:`, e.message.split('\n')[0]); }
  await page.waitForTimeout(700);
}
await page.screenshot({ path: `${out}.png` });
console.log('--- final text ---'); await dump();
await browser.close();
