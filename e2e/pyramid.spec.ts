import * as G from '../src/pyramid';
import { expect, open, test } from './fixtures';

test('tap two cards that make 13; covered cards and wrong sums are explained; next card, undo, restart', async ({ page }) => {
  await open(page, '#/pyramid');
  await expect(page.getByTestId('pyramid').locator('.card')).toHaveCount(28);
  await expect(page.getByTestId('pyramid').locator('.card.covered')).toHaveCount(21);

  await page.getByTestId('pyramid').locator('.card.covered').first().click({ force: true });
  await expect(page.getByTestId('status')).toContainText('still covered');

  await page.getByRole('button', { name: 'Next card' }).click();
  await expect(page.getByTestId('waste').locator('.card')).toHaveCount(1);
  await expect(page.getByTestId('stock')).toContainText('Pile (23)');
  await expect(page.getByTestId('moves')).toContainText('1');
  await page.getByRole('button', { name: 'Undo' }).click();
  await expect(page.getByTestId('stock')).toContainText('Pile (24)');

  // selecting a free non-King card says what it needs
  const free = page.getByTestId('pyramid').locator('.card:not(.covered):not([aria-label^="King"])').first();
  await free.click();
  await expect(page.getByTestId('status')).toContainText('to make 13');
  await expect(page.locator('.card.sel')).toHaveCount(1);
  await free.click();
  await expect(page.locator('.card.sel')).toHaveCount(0);

  // two taps on cards that make 13 remove both; two that do not are explained; Restart brings everything back
  const seed = await page.evaluate(() => JSON.parse(localStorage.getItem('dailydeal.v1')!).saves.pyramid.state.seed as string);
  let s = G.deal(seed);
  const tap = (p: G.Place) => page.locator(`[data-p="${p}"]`).click();
  const pairs = () => G.removals(s).filter(m => m.b !== undefined);
  for (let n = 0; n < 60 && !pairs().length; n++) {
    s = G.apply(s, 'draw');
    await page.locator('[data-act="draw"]').click();
  }
  const { a } = pairs()[0];
  const b = pairs()[0].b!;
  const places: G.Place[] = [...Array(28).keys(), 'stock', 'waste'];
  const odd = places.find(p => p !== a && p !== b && G.cardAt(s, p) !== null && G.value(G.cardAt(s, p)!) !== 13 && !G.canRemove(s, a, p))!;
  const cards = await page.locator('.card').count();
  await tap(a);
  await tap(odd);
  await expect(page.getByTestId('status')).toContainText('not 13');
  await tap(odd); // put it down again
  await tap(a);
  await tap(b);
  await expect(page.locator('.card')).toHaveCount(cards - 2);
  await page.getByRole('button', { name: 'Menu' }).click();
  await page.getByRole('button', { name: 'Restart' }).click();
  await page.getByRole('button', { name: 'Start again' }).click();
  await expect(page.getByTestId('pyramid').locator('.card')).toHaveCount(28);
  await expect(page.getByTestId('stock')).toContainText('Pile (24)');
});

test('a shaky double-tap counts as one tap', async ({ page }) => {
  await open(page, '#/pyramid', { pace: 1 });
  await page.getByTestId('pyramid').locator('.card:not(.covered):not([aria-label^="King"])').first().dblclick();
  await expect(page.locator('.card.sel')).toHaveCount(1);
});

test('a daily finished after midnight counts for the day it was dealt', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2027-03-01T23:59:00'));
  await open(page, '#/pyramid', { debug: true });
  await expect(page.locator('.bar h1')).toContainText('Daily #425');
  await page.clock.setFixedTime(new Date('2027-03-02T00:01:00'));
  await page.getByRole('button', { name: 'Solve it' }).click();
  await expect(page.getByTestId('win')).toBeVisible();
  await expect(page.locator('.bar h1')).toContainText('Daily #425');
  await page.getByRole('button', { name: 'Home' }).click();
  await expect(page.getByTestId('tile-pyramid')).toContainText('Not played yet today');
  const results = await page.evaluate(() => JSON.parse(localStorage.getItem('dailydeal.v1')!).results.pyramid);
  expect(Object.keys(results)).toEqual(['2027-03-01']);
});

test('following the hints wins today\'s deal (it is guaranteed winnable), and the result shows on the home screen', async ({ page }) => {
  await open(page, '#/pyramid', { debug: true });
  await page.locator('[data-act="hint"]').click();
  await expect(page.getByTestId('status')).toContainText('Hint:');
  await expect(page.getByTestId('stars')).toHaveText('★★☆'); // one hint
  await page.getByRole('button', { name: 'Play the hint' }).click(); // the move just hinted at: still one hint
  await page.getByRole('button', { name: 'Play the hint' }).click();
  await expect(page.getByTestId('stars')).toHaveText('★★☆'); // two
  await page.getByRole('button', { name: 'Play the hint' }).click();
  await expect(page.getByTestId('stars')).toHaveText('★☆☆'); // three to five
  for (let i = 0; i < 3; i++) await page.getByRole('button', { name: 'Play the hint' }).click();
  await expect(page.getByTestId('stars')).toHaveText('☆☆☆'); // six or more: solving it still counts as done, for no star
  for (let i = 0; i < 150 && !(await page.getByTestId('win').count()); i++) await page.getByRole('button', { name: 'Play the hint' }).click();
  await expect(page.getByTestId('win')).toContainText(/You cleared the pyramid in \d+ moves, with \d+ hints\./);
  await expect(page.getByTestId('win-stars')).toHaveText('☆☆☆');
  await expect(page.locator('dialog .rule .mine')).toHaveText('☆☆☆ 6 or more hints ← you'); // the rule, with the player's line marked
  await expect(page.locator('dialog')).toContainText('as often as you like: your best try is kept');
  await expect(page.locator('dialog button')).toHaveText(['Try again', 'New game', 'Home']);
  await page.getByRole('button', { name: 'Home' }).click();
  await expect(page.getByTestId('tile-pyramid')).toContainText('Done today — ☆☆☆');
  await expect(page.getByTestId('tile-pyramid')).toContainText('Try again, or a new game');
  await expect(page.getByTestId('tile-spider')).toContainText('Not played yet today');
  await expect(page.getByTestId('today')).toContainText(/1 of 3 done today\. New deals in (\d+ h )?\d+ min\./);

  // coming back to a deal already solved: the day's result, with another try or a new game on offer
  await page.getByTestId('tile-pyramid').click();
  await expect(page.locator('dialog')).toContainText('Pyramid: solved today');
  await expect(page.getByTestId('welcome')).toContainText(/Your best today, in \d+ moves\./);
  await expect(page.locator('dialog')).toContainText(/Tomorrow’s deal arrives in (\d+ h )?\d+ min\./);
  await expect(page.locator('dialog button')).toHaveText(['Try again', 'New game']);
  await page.getByRole('button', { name: 'Try again' }).click();
  await expect(page.getByTestId('pyramid').locator('.card')).toHaveCount(28);
  await expect(page.getByTestId('stars')).toHaveText('★★★'); // a new try starts without hints
});

test('today\'s deal solved without a hint earns three stars, and the best try of the day is the one kept', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 635 }); // a small phone with the browser's bars showing
  await open(page, '#/pyramid', { debug: true });
  const seed = await page.evaluate(() => JSON.parse(localStorage.getItem('dailydeal.v1')!).saves.pyramid.state.seed as string);
  for (const m of G.solve(G.deal(seed))!) {
    if (m === 'draw') await page.locator('[data-act="draw"]').click();
    else for (const p of m.b === undefined ? [m.a] : [m.a, m.b]) await page.locator(`[data-p="${p}"]`).click();
  }
  await expect(page.getByTestId('win')).toContainText('without a hint');
  await expect(page.getByTestId('win-stars')).toHaveText('★★★');
  await expect(page.locator('dialog .rule .mine')).toHaveText('★★★ no hints ← you');
  // all of it fits a small phone without scrolling
  for (const choice of await page.locator('dialog button').all()) await expect(choice).toBeInViewport({ ratio: 1 });
  expect(await page.locator('dialog .dialog-body').evaluate(el => el.scrollHeight - el.clientHeight), 'nothing to scroll').toBeLessThanOrEqual(0);

  // a second try with help earns fewer stars: the day keeps the three
  await page.getByRole('button', { name: 'Try again' }).click();
  await page.getByRole('button', { name: 'Solve it' }).click();
  await expect(page.getByTestId('win-stars')).toHaveText('★★☆');
  await expect(page.locator('dialog')).toContainText('Your best today is still ★★★.');
  await page.getByRole('button', { name: 'Home' }).click();
  await expect(page.getByTestId('tile-pyramid')).toContainText('Done today — ★★★');
});

test('no moves left opens a dialog — nothing is lost: undo, or start the deal again', async ({ page }) => {
  // a practice deal that is stuck once the pile has been gone through three times without taking a pair
  const through = (s: G.Pyramid, n = 0): number => (G.canDraw(s) ? through(G.apply(s, 'draw'), n + 1) : G.stuck(s) ? n : -1);
  let [seed, draws] = ['', -1];
  for (let n = Date.now(); draws < 0; n++) draws = through(G.deal((seed = `practice:${n}:0`)));
  await open(page, '#/pyramid', { save: { pyramid: { key: 'game', state: { seed, steps: Array(draws - 1).fill('draw') } } } });
  await page.locator('[data-act="draw"]').click();
  await expect(page.locator('dialog')).toContainText('No moves left');
  await expect(page.getByTestId('stuck')).toContainText('Better luck on the next try — nothing is lost.');
  await page.locator('dialog').getByRole('button', { name: 'Undo' }).click();
  await expect(page.locator('dialog')).toHaveCount(0);
  await expect(page.getByTestId('moves')).toHaveText(`Moves: ${draws - 1}`);
  await page.locator('[data-act="draw"]').click();
  await page.getByRole('button', { name: 'Start again' }).click();
  await expect(page.getByTestId('moves')).toHaveText('Moves: 0');
  await expect(page.getByTestId('stock')).toContainText('Pile (24)');
});

test('after a hint for a pair, tapping one of the two cards leaves its partner marked', async ({ page }) => {
  await open(page, '#/pyramid');
  const marked = page.locator('.card.hint');
  for (let n = 0; n < 60; n++) {
    await page.locator('[data-act="hint"]').click();
    if ((await marked.count()) === 2) break;
    await page.locator('.card.hint, .btn.hint').click(); // a King, or the next card from the pile: one tap
  }
  const moves = await page.getByTestId('moves').textContent();
  await marked.first().click();
  await expect(page.getByTestId('status')).toContainText('selected');
  await expect(marked).toHaveCount(2); // the tapped card and, still, the one to tap next
  await page.locator('.card.hint:not(.sel)').click();
  await expect(marked).toHaveCount(0);
  await expect(page.getByTestId('moves')).not.toHaveText(moves!);
});

test('debug "Solve it" clears the pyramid in one go; Try again restarts the same deal', async ({ page }) => {
  await open(page, '#/pyramid', { debug: true });
  await page.getByRole('button', { name: 'Solve it' }).click();
  await expect(page.getByTestId('win')).toBeVisible();
  await page.getByRole('button', { name: 'Try again' }).click();
  await expect(page.getByTestId('pyramid').locator('.card')).toHaveCount(28);
});

test('debug auto-play plays pyramid by itself to the end, then stops', async ({ page }) => {
  await open(page, '#/pyramid', { debug: true });
  await page.getByRole('button', { name: 'Auto-play' }).click();
  await expect(page.getByTestId('win')).toBeVisible({ timeout: 20_000 });
  await expect(page.getByRole('button', { name: '▶ Auto-play' })).toBeVisible(); // it has switched itself off
});
