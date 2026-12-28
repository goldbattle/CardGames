import { readFile } from 'node:fs/promises';
import { expect, goHome, open, pastWelcome, test } from './fixtures';

// The test log: what a tester did, what the app answered, and their notes — docs/UX.md §8.
const stored = (page: import('@playwright/test').Page) => page.evaluate(() => (JSON.parse(localStorage.getItem('dailydeal.log') ?? '[]') as string[]).join('\n'));

test('debug mode writes down taps, the app\'s answers and the tester\'s notes, and hands them over as a file', async ({ page }) => {
  await page.addInitScript(() => {
    // a computer (no touch) downloads, even with a share sheet as on Mac Safari
    Object.defineProperty(Navigator.prototype, 'maxTouchPoints', { get: () => 0 });
    navigator.canShare = () => true;
  });
  await page.clock.setFixedTime(new Date('2026-01-01T12:00:00')); // day 1: the daily bridge lesson is the first one, which this test follows
  await open(page, '#/pyramid', { debug: true });
  await page.locator('[data-p="0"]').click(); // the top card: still covered
  await page.getByRole('button', { name: 'Note' }).click();
  await page.locator('dialog textarea').fill('The top card looks as if it can be tapped.\nIt cannot.');
  await page.getByRole('button', { name: 'Save note' }).click();
  await goHome(page);
  await page.getByTestId('tile-bridge').click();
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByTestId('status')).toContainText('Your turn to bid');
  await page.reload(); // the log outlives a reload
  await expect(page.getByTestId('status')).toContainText('Your turn to bid');

  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Send log' }).click();
  const file = await download;
  expect(file.suggestedFilename()).toMatch(/^daily-deal-log-\d{4}-\d\d-\d\d\.txt$/);
  const text = await readFile(await file.path(), 'utf8');
  for (const line of [
    /session .* built 20\d\d-.* \d+x\d+ @\d.* browser tab .*Mozilla/, // which build, which screen, which browser
    /screen  #\/pyramid "Pyramid\s+Daily game · /,
    /deal    pyramid:20\d\d-\d\d-\d\d:\d+/, // the seed that sets the same deal up again
    /tap     tap p=0 "\w+ of \w+" at \d+,\d+/,
    /status  That card is still covered by the cards below it\. · Moves: 0/,
    /dialog  Add a note to the log/,
    /NOTE    The top card looks as if it can be tapped\. \/ It cannot\./,
    /tap     link #\/bridge at/,
    /screen  #\/bridge "Bridge Coach\s+(Daily lesson · )?\S/, // a phone has the room for the lesson's title only
    /coach   Welcome!/,
    /tap     continue "Continue ▶"/,
    /status  Your turn to bid: tap a call\./,
    /Saved data when exported.*\n\{.*"saves":\{.*"pyramid"/,
  ])
    expect(text).toMatch(line);
  expect(text.match(/ session /g)).toHaveLength(2); // one heading per page load
});

test('on a touch device with a share sheet, the log goes there', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(Navigator.prototype, 'maxTouchPoints', { get: () => 5 });
    navigator.canShare = () => true;
    navigator.share = async data => void ((window as unknown as { shared: string }).shared = `${data!.files![0].name}\n${await data!.files![0].text()}`);
  });
  await open(page, '#/spider', { debug: true });
  await page.getByRole('button', { name: 'Send log' }).click();
  await expect.poll(() => page.evaluate(() => (window as unknown as { shared: string }).shared)).toMatch(/^daily-deal-log-.*\.txt\nDaily Deal test log[^]*deal    spider:20/);
});

test('nothing is written down outside debug mode, and a tap the double-tap guard threw away is marked', async ({ page }) => {
  await open(page, '#/pyramid', { pace: 1 });
  await page.locator('[data-p="0"]').click();
  await page.waitForTimeout(300); // at a real pace taps need a moment between them
  await goHome(page);
  await expect(page.getByTestId('title')).toBeVisible();
  expect(await stored(page)).toBe('');

  await page.keyboard.press('`'); // debug on
  await page.waitForTimeout(300);
  await page.getByTestId('tile-spider').dblclick(); // the second tap lands on the Spider table
  await expect(page.getByTestId('moves')).toHaveText('Moves: 0');
  await expect.poll(() => stored(page)).toMatch(/tap     .* — IGNORED, too soon after the last tap/);
});

test('?test=1 is debug mode as a tester gets it: one slim row, and a tap on a switched-off card is written down too', async ({ page }) => {
  await open(page, '?test=1#/bridge/count-winners');
  const bar = page.getByTestId('debugbar');
  await expect(bar.getByRole('button')).toHaveText([/Rec on/, /Note/, /Send log/, 'Tools']);
  expect((await bar.boundingBox())!.height).toBeLessThan(60); // the table below is where players see it, give or take one row
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.locator('[data-card="SA"]').click({ force: true, position: { x: 5, y: 5 } }); // your cards cannot be played during the bidding
  await expect.poll(() => stored(page)).toMatch(/tap     play card=SA "Ace of spades" \(switched off: nothing happens\) at \d+,\d+/);
  await page.getByRole('button', { name: 'Tools' }).click();
  await expect(page.getByRole('button', { name: 'Play next step for me' })).toBeVisible();
});

test('recording can be switched off and on again, and the log can be cleared', async ({ page }) => {
  await open(page, '#/pyramid', { debug: true });
  await page.locator('[data-p="0"]').click();
  await page.getByRole('button', { name: 'Rec on' }).click(); // switch it off
  await expect(page.getByRole('button', { name: 'Note' })).toBeDisabled();
  await page.locator('[data-act="hint"]').click(); // not written down
  await page.reload(); // off is remembered
  await pastWelcome(page); // no move made yet: the deal is still fresh
  await page.getByRole('button', { name: 'Rec off' }).click(); // and on again
  await page.locator('[data-act="draw"]').click();
  await expect(page.getByTestId('moves')).toHaveText('Moves: 1');
  let text = await stored(page);
  expect(text).toMatch(/tap     tap p=0/);
  expect(text).toMatch(/log     recording switched off/);
  expect(text).not.toMatch(/tap     hint/);
  expect(text).toMatch(/log     recording switched on\n[^]*screen  #\/pyramid[^]*tap     draw/); // switched on, it starts with where the tester is

  await page.getByRole('button', { name: 'Clear log' }).click();
  await expect(page.locator('dialog')).toContainText(/Clear the log\?\s*\d+ lines will be erased/);
  await page.getByRole('button', { name: 'Clear', exact: true }).click();
  await expect(page.getByRole('button', { name: /Send log \(\d\)/ })).toBeVisible(); // only the new heading and the screen it is on
  text = await stored(page);
  expect(text).toMatch(/^\S+ session /);
  expect(text).not.toMatch(/tap     tap p=0|recording switched/);
  await expect(page.getByTestId('moves')).toHaveText('Moves: 1'); // the game itself is untouched
});
