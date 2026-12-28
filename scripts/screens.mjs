// Re-takes the README screenshots into docs/screenshots/. Needs the built app being served:
//   npm run build && npm run preview     then, in another terminal:     node scripts/screens.mjs
// Another address, and one picture only:     node scripts/screens.mjs http://localhost:4173 home
import { chromium } from '@playwright/test';
const base = process.argv[2] ?? 'http://localhost:4173';
const browser = await chromium.launch();

/** Plays with the debug buttons, then switches debug off and takes the picture as a player would see it. */
async function take(name, size, route, play) {
  if (process.argv[3] && process.argv[3] !== name) return;
  const page = await browser.newPage({ viewport: size, deviceScaleFactor: 2 });
  await page.addInitScript(() => localStorage.getItem('dailydeal.v1') ?? localStorage.setItem('dailydeal.v1', '{"pace":0,"debug":true}'));
  await page.goto(base + '/' + route);
  await page.getByRole('heading', { level: 1 }).first().waitFor();
  await page.keyboard.press('Escape'); // Spider and Pyramid open on a welcome dialog; elsewhere there is nothing to close
  await play(page);
  await page.evaluate(() => localStorage.setItem('dailydeal.v1', JSON.stringify({ ...JSON.parse(localStorage.getItem('dailydeal.v1')), debug: false })));
  await page.reload();
  await page.waitForTimeout(400);
  await page.screenshot({ path: `docs/screenshots/${name}.png` });
  await page.close();
}
const press = async (page, name, times) => {
  for (let i = 0; i < times; i++) await page.getByRole('button', { name }).click();
};
/** Lets debug play a bridge lesson until Coach has said `text` and it is the player's turn again. */
const bridgeUntil = text => async page => {
  for (let n = 0; n < 200; n++) {
    await page.getByTestId('status').filter({ hasText: /Your turn|Tap / }).waitFor();
    if ((await page.getByTestId('log').textContent()).includes(text)) return;
    await press(page, 'Play next step for me', 1);
  }
};
const phone = { width: 412, height: 915 }; // a Pixel 7, the phone size the tests use

await take('pyramid', phone, '#/pyramid', page => press(page, 'Play the hint', 9));
await take('spider', phone, '#/spider', page => press(page, 'Play the hint', 40));
await take('bridge', phone, '#/bridge/count-winners', bridgeUntil('Trick 2:'));
await take('bridge-desktop', { width: 1280, height: 800 }, '#/bridge/count-winners', bridgeUntil('Trick 3:'));
await take('home', phone, '#/pyramid', async page => {
  await press(page, 'Solve it', 1); // so one tile shows a finished daily
  await press(page, 'Home', 1);
  await page.getByTestId('title').waitFor(); // the dialog closes a moment after the tap: without this the reload can still be on Pyramid
});
await browser.close();
