import { readFile } from 'node:fs/promises';
import { expect, open, test } from './fixtures';

// The test log: what a tester did, what the app answered, and their notes — docs/UX.md §8.
const stored = (page: import('@playwright/test').Page) => page.evaluate(() => localStorage.getItem('dailydeal.log'));

test('debug mode writes down taps, the app\'s answers and the tester\'s notes, and hands them over as a file', async ({ page }) => {
  await page.addInitScript(() => Reflect.deleteProperty(Navigator.prototype, 'canShare')); // as on a computer without a share sheet
  await open(page, '#/pyramid', { debug: true });
  await page.locator('[data-p="0"]').click(); // the top card: still covered
  await page.getByRole('button', { name: 'Note' }).click();
  await page.locator('dialog textarea').fill('The top card looks as if it can be tapped.\nIt cannot.');
  await page.getByRole('button', { name: 'Save note' }).click();
  await page.getByTestId('home').click();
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
    /screen  #\/pyramid "Pyramid\s+Daily #\d+/,
    /deal    pyramid:20\d\d-\d\d-\d\d:\d+/, // the seed that sets the same deal up again
    /tap     tap p=0 "\w+ of \w+" at \d+,\d+/,
    /status  That card is still covered by the cards below it\. · Moves: 0/,
    /dialog  Add a note to the log/,
    /NOTE    The top card looks as if it can be tapped\. \/ It cannot\./,
    /tap     link #\/bridge at/,
    /screen  #\/bridge "Bridge Coach\s+Daily #\d+ · /,
    /coach   Welcome!/,
    /tap     continue "Continue ▶"/,
    /status  Your turn to bid: tap a call\./,
    /Saved data when exported.*\n\{.*"saves":\{.*"pyramid"/,
  ])
    expect(text).toMatch(line);
  expect(text.match(/ session /g)).toHaveLength(2); // one heading per page load
});

test('where the device has a share sheet, the log goes there', async ({ page }) => {
  await page.addInitScript(() => {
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
  await page.getByTestId('home').click();
  await expect(page.getByTestId('title')).toBeVisible();
  expect(await stored(page)).toBeNull();

  await page.keyboard.press('`'); // debug on
  await page.waitForTimeout(300);
  await page.getByTestId('tile-spider').dblclick(); // the second tap lands on the Spider table
  await expect(page.getByTestId('moves')).toHaveText('Moves: 0');
  await expect.poll(() => stored(page)).toMatch(/tap     .* — IGNORED, too soon after the last tap/);
});
