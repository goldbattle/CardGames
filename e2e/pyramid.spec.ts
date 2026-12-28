import * as G from '../src/pyramid';
import { expect, goHome, open, pastWelcome, test } from './fixtures';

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

test('on a desktop the pyramid is as big as the height allows, and the piles, Next card and the status line stand beside it', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 650 }); // a Chromebook's browser window
  await open(page, '#/pyramid');
  for (const size of [{ width: 1366, height: 650 }, { width: 1280, height: 800 }]) {
    await page.setViewportSize(size);
    const box = async (css: string) => (await page.locator(css).first().boundingBox())!;
    const [pyramid, piles, card, pile] = [await box('.pyr-grid'), await box('.piles'), await box('.pyr-grid .card'), await box('.piles .card')];
    expect(piles.x, 'the piles are to the right of the pyramid').toBeGreaterThanOrEqual(pyramid.x + pyramid.width);
    expect(piles.y, 'and beside it, not under it').toBeGreaterThan(pyramid.y);
    expect(piles.y + piles.height).toBeLessThan(pyramid.y + pyramid.height);
    expect(card.width, 'cards about half as wide again as under the old 640px cap').toBeGreaterThan(90); // 100px and 127px; they were 54px and 67px
    expect(Math.abs(pile.width - card.width), 'the pile cards are the size of the pyramid\'s').toBeLessThan(1);
    await page.locator('[data-act="hint"]').click(); // a card marked, and another sentence in the status line
    for (const el of [...(await page.locator('.pyr-grid .card').all()), page.getByTestId('stock'), page.getByTestId('waste'), page.locator('[data-act="draw"]'), page.getByTestId('status'), page.getByTestId('moves')])
      await expect(el).toBeInViewport({ ratio: 1 });
    expect(await page.evaluate(() => document.documentElement.scrollHeight <= innerHeight && document.documentElement.scrollWidth <= innerWidth), 'nothing to scroll').toBe(true);
  }
});

test('a low browser window with the debug bar on (1160×610): the whole pyramid still fits, nothing is below the fold', async ({ page }) => {
  await page.setViewportSize({ width: 1160, height: 610 });
  await open(page, '#/pyramid', { debug: true });
  for (const el of [...(await page.locator('.pyr-grid .card').all()), page.getByTestId('stock'), page.getByTestId('waste'), page.locator('[data-act="draw"]'), page.getByTestId('status'), page.getByTestId('moves')])
    await expect(el).toBeInViewport({ ratio: 1 });
  expect(await page.evaluate(() => document.documentElement.scrollHeight <= innerHeight && document.documentElement.scrollWidth <= innerWidth), 'nothing to scroll').toBe(true);
});

test('a shaky double-tap counts as one tap', async ({ page }) => {
  await open(page, '#/pyramid', { pace: 1 });
  await page.getByTestId('pyramid').locator('.card:not(.covered):not([aria-label^="King"])').first().dblclick();
  await expect(page.locator('.card.sel')).toHaveCount(1);
});

test('a daily finished after midnight counts for the day it was dealt', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2027-03-01T23:59:00'));
  await open(page, '#/pyramid', { debug: true });
  await expect(page.locator('.bar h1')).toContainText('Daily game · Mon, Mar 1');
  await page.clock.setFixedTime(new Date('2027-03-02T00:01:00'));
  await page.getByRole('button', { name: 'Solve it' }).click();
  await expect(page.getByTestId('win')).toBeVisible();
  await expect(page.locator('.bar h1')).toContainText('Daily game · Mon, Mar 1');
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
  await expect(page.getByTestId('stars')).toHaveText('★☆☆'); // three, or however many more: a game solved always keeps a star
  for (let i = 0; i < 150 && !(await page.getByTestId('win').count()); i++) await page.getByRole('button', { name: 'Play the hint' }).click();
  await expect(page.getByTestId('win')).toContainText(/You cleared the pyramid in \d+ moves, with \d+ hints\./);
  await expect(page.getByTestId('win-stars')).toHaveText('★☆☆');
  await expect(page.locator('dialog .rule .mine')).toHaveText('★☆☆ more hints, or lost ← you'); // the rule, with the player's line marked
  await expect(page.locator('dialog')).toContainText('as often as you like: your best try is kept');
  await expect(page.locator('dialog button')).toHaveText(['Play again', 'Practice game', 'Home']);
  await page.getByRole('button', { name: 'Home' }).click();
  await expect(page.getByTestId('tile-pyramid')).toContainText('Done today — ★☆☆');
  await expect(page.getByTestId('tile-pyramid')).toContainText('Play it again, or a practice game');
  await expect(page.getByTestId('tile-spider')).toContainText('Not played yet today');
  await expect(page.getByTestId('today')).toContainText(/1 of 4 done today\. Next games in (\d+ h )?\d+ min\./);

  // coming back to a game already solved: the day's result, with another try or a practice game on offer
  await page.getByTestId('tile-pyramid').click();
  await expect(page.locator('dialog')).toContainText('Pyramid: today’s game is solved');
  await expect(page.getByTestId('welcome')).toContainText(/Your best today, in \d+ moves\./);
  await expect(page.locator('dialog')).toContainText(/Tomorrow’s game arrives in (\d+ h )?\d+ min\./);
  await expect(page.locator('dialog button')).toHaveText(['Play again', 'Home', 'Practice game']); // every way on: nobody is left looking at a cleared table
  await page.locator('dialog').getByRole('button', { name: 'Home' }).click();
  await page.getByTestId('tile-pyramid').click();
  await page.getByRole('button', { name: 'Play again' }).click();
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
  await expect(page.locator('dialog .rule .mine')).toHaveText('★★★ solved, no hints ← you');
  // all of it fits a small phone without scrolling
  for (const choice of await page.locator('dialog button').all()) await expect(choice).toBeInViewport({ ratio: 1 });
  expect(await page.locator('dialog .dialog-body').evaluate(el => el.scrollHeight - el.clientHeight), 'nothing to scroll').toBeLessThanOrEqual(0);

  // a second try with help earns fewer stars: the day keeps the three
  await page.getByRole('button', { name: 'Play again' }).click();
  await page.getByRole('button', { name: 'Solve it' }).click();
  await expect(page.getByTestId('win-stars')).toHaveText('★★☆');
  await expect(page.locator('dialog')).toContainText('Your best today is still ★★★.');
  await page.getByRole('button', { name: 'Home' }).click();
  await expect(page.getByTestId('tile-pyramid')).toContainText('Done today — ★★★');
});

test('today\'s game played until it cannot be won: a dialog says so at once, with a star for getting that far — undo, try again or home', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2027-03-01T12:00:00')); // one day's deal, so the same game every run
  await open(page, '#/pyramid');
  // going through the pile without taking a pair: sooner or later the pyramid can no longer be cleared
  for (let n = 0; n < 80 && !(await page.locator('dialog').count()); n++) await page.locator('[data-act="draw"]').click();
  const moves = +(await page.getByTestId('moves').textContent())!.replace(/\D/g, '');
  await expect(page.locator('dialog h2')).toHaveText(/This game can’t be won any more|No moves left/);
  await expect(page.getByTestId('lost')).toContainText('Better luck next time!');
  await expect(page.getByTestId('lost-stars')).toHaveText('★☆☆');
  await expect(page.locator('dialog .rule .mine')).toHaveText('★☆☆ more hints, or lost ← you');
  await expect(page.locator('dialog button')).toHaveText(['Undo', 'Home', 'Try again']);
  for (const choice of await page.locator('dialog button').all()) await expect(choice).toBeInViewport({ ratio: 1 });

  // Undo takes the losing move back: the game is open again, and nothing more is said
  await page.locator('dialog').getByRole('button', { name: 'Undo' }).click();
  await expect(page.getByTestId('moves')).toHaveText(`Moves: ${moves - 1}`);
  await expect(page.getByTestId('status')).toContainText('Tap two cards');
  await page.locator('[data-act="draw"]').click();
  await expect(page.getByTestId('lost')).toBeVisible(); // made again, it is said again
  await page.keyboard.press('Escape');
  await expect(page.getByTestId('status')).toContainText(/can’t be won any more|No moves left/); // played on, the status line keeps saying it
  await expect(page.getByTestId('stars')).toHaveText('★☆☆'); // and beside the moves: what the lost game keeps, as the dialog said
  await page.locator('[data-act="hint"]').click();
  await expect(page.getByTestId('status')).toContainText(/can’t be won any more|no moves left/i);

  // the home screen shows it: played to its end, for one star — and coming back, the same ways out are offered
  await goHome(page);
  await expect(page.getByTestId('tile-pyramid')).toContainText('Lost today — ★☆☆');
  await expect(page.getByTestId('tile-pyramid')).toContainText('Again');
  await expect(page.getByTestId('tile-pyramid')).toHaveClass(/done/); // the grey button: nothing more is owed today
  await expect(page.getByTestId('today')).toContainText('1 of 4 done today.');
  await page.getByTestId('tile-pyramid').click();
  await expect(page.getByTestId('lost')).toBeVisible();
  await page.getByRole('button', { name: 'Try again' }).click();
  await expect(page.getByTestId('moves')).toHaveText('Moves: 0');
  await expect(page.getByTestId('pyramid').locator('.card')).toHaveCount(28);
  await expect(page.getByTestId('stars')).toHaveText('★★★'); // a new try, with every star to play for
});

test('no moves left opens a dialog — nothing is lost: undo, or start the game again', async ({ page }) => {
  // a practice deal that is stuck once the pile has been gone through three times without taking a pair
  const through = (s: G.Pyramid, n = 0): number => (G.canDraw(s) ? through(G.apply(s, 'draw'), n + 1) : G.stuck(s) ? n : -1);
  let [seed, draws] = ['', -1];
  for (let n = Date.now(); draws < 0; n++) draws = through(G.deal((seed = `practice:${n}:0`)));
  await open(page, '#/pyramid', { welcome: true, save: { pyramid: { key: 'game', state: { seed, steps: Array(draws - 1).fill('draw') } } } });
  // back into a practice game that is already past winning: it says so at once, with the ways on
  await page.locator('dialog').getByRole('button', { name: 'Practice game' }).click();
  await expect(page.locator('dialog h2')).toHaveText('This game can’t be won any more');
  await expect(page.locator('dialog button')).toHaveText(['Undo', 'Home', 'Try again']);
  await page.keyboard.press('Escape'); // played on all the same
  await expect(page.locator('dialog')).toHaveCount(0);
  await page.locator('[data-act="draw"]').click();
  await expect(page.locator('dialog')).toContainText('No moves left');
  await expect(page.getByTestId('lost')).toContainText('Better luck next time!');
  await expect(page.getByTestId('lost-stars')).toHaveCount(0); // a practice game: no stars to speak of
  await page.locator('dialog').getByRole('button', { name: 'Undo' }).click();
  await expect(page.locator('dialog')).toHaveCount(0);
  await expect(page.getByTestId('moves')).toHaveText(`Moves: ${draws - 1}`);
  await page.locator('[data-act="draw"]').click();
  await page.getByRole('button', { name: 'Try again' }).click();
  await expect(page.getByTestId('moves')).toHaveText('Moves: 0');
  await expect(page.getByTestId('stock')).toContainText('Pile (24)');
});

test('today\'s game and a practice game are kept side by side: arriving is always at today\'s game, with its dialog — and Practice game goes back into the one left under way', async ({ page }) => {
  await open(page, '#/pyramid', { debug: true });
  const [title, moves, menu] = [page.locator('.bar h1'), page.getByTestId('moves'), (name: string) => page.getByRole('button', { name: 'Menu' }).click().then(() => page.getByRole('button', { name, exact: true }).click())];
  await page.locator('[data-act="draw"]').click(); // a move in today's game
  await menu('Practice game');
  await expect(title).toContainText('Practice game · not counted for today');
  await expect(moves).toHaveText('Moves: 0');
  for (let n = 0; n < 2; n++) await page.locator('[data-act="draw"]').click();

  // home and back in: today's game and its dialog, not the practice game — which is one tap from there
  await goHome(page);
  await page.getByTestId('tile-pyramid').click();
  await expect(page.locator('dialog')).toContainText('Pyramid: today’s game');
  await expect(page.locator('dialog button')).toHaveText(['How to play', 'Practice game', 'Continue today’s game']);
  await expect(title).toContainText('Daily game');
  await expect(moves).toHaveText('Moves: 1'); // as it was left
  await page.locator('dialog').getByRole('button', { name: 'Practice game' }).click();
  await expect(title).toContainText('Practice game');
  await expect(moves).toHaveText('Moves: 2'); // and so is the practice game

  // today's game solved: its result offers the practice game too, and that is still the one under way
  await menu('Daily game');
  await page.getByRole('button', { name: 'Solve it' }).click();
  await expect(page.locator('dialog button')).toHaveText(['Play again', 'Practice game', 'Home']);
  await page.locator('dialog').getByRole('button', { name: 'Practice game' }).click();
  await expect(moves).toHaveText('Moves: 2');
  await menu('Daily game'); // back at a game that is over: its dialog, not just a cleared table
  await expect(page.locator('dialog')).toContainText('Pyramid: today’s game is solved');
  await page.locator('dialog').getByRole('button', { name: 'Practice game' }).click();
  await expect(moves).toHaveText('Moves: 2');

  // another practice game is a choice of its own, and asks first
  await menu('New practice game');
  await expect(page.locator('dialog')).toContainText('Start another practice game?');
  await page.getByRole('button', { name: 'New practice game' }).click();
  await expect(moves).toHaveText('Moves: 0');

  // a practice game that is solved is not come back to: there is nothing left of it to play
  await page.getByRole('button', { name: 'Solve it' }).click();
  await expect(page.locator('dialog')).toContainText('A practice game does not count for the day. Today’s game is in the Menu: Daily game.');
  await page.locator('dialog').getByRole('button', { name: 'Home' }).click();
  await page.getByTestId('tile-pyramid').click();
  await expect(page.locator('dialog button')).toHaveText(['Play again', 'Home', 'Practice game']); // today's result: its Practice game would be a new one
});

test('a practice game saved by the earlier version, in the daily game\'s place, is not lost: it is the practice game to go back into', async ({ page }) => {
  await page.addInitScript(state => void (localStorage.getItem('dailydeal.v1') || localStorage.setItem('dailydeal.v1', JSON.stringify({ pace: 0, debug: false, results: {}, saves: { pyramid: { key: 'game', state } } }))), { seed: 'practice:' + Date.now() + ':0', steps: ['draw'] });
  await page.goto('/#/pyramid');
  await pastWelcome(page, true);
  await expect(page.locator('.bar h1')).toContainText('Practice game');
  await expect(page.getByTestId('moves')).toHaveText('Moves: 1');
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

test('debug "Solve it" clears the pyramid in one go; Play again restarts the same deal', async ({ page }) => {
  await open(page, '#/pyramid', { debug: true });
  await page.getByRole('button', { name: 'Solve it' }).click();
  await expect(page.getByTestId('win')).toBeVisible();
  await page.getByRole('button', { name: 'Play again' }).click();
  await expect(page.getByTestId('pyramid').locator('.card')).toHaveCount(28);
});

test('debug auto-play plays pyramid by itself to the end, then stops', async ({ page }) => {
  await open(page, '#/pyramid', { debug: true });
  await page.getByRole('button', { name: 'Auto-play' }).click();
  await expect(page.getByTestId('win')).toBeVisible({ timeout: 20_000 });
  await expect(page.getByRole('button', { name: '▶ Auto-play' })).toBeVisible(); // it has switched itself off
});
