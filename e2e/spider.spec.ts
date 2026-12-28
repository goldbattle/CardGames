import { deal, hint, targets, type Spider } from '../src/spider';
import { expect, open, test } from './fixtures';

/** A practice deal whose first position has a card with several places to go and one with none. */
function findDeal() {
  for (let n = Date.now(); ; n++) {
    const seed = 'practice:' + n; // practice deals carry the time they were started; only today's are resumed
    const s: Spider = deal(seed);
    const tops = s.cols.map((col, c) => ({ c, i: col.length - 1, to: targets(s, c, col.length - 1) }));
    const many = tops.find(t => t.to.length > 1);
    const none = tops.find(t => t.to.length === 0 && !many?.to.includes(t.c)); // and not itself a place the other card could go
    if (many && none) return { seed, many, none };
  }
}

test('one tap moves a card; a choice of places is offered when there are several; undo and restart work', async ({ page }) => {
  const { seed, many, none } = findDeal();
  await open(page, '#/spider', { save: { spider: { key: 'game', state: { seed, steps: [] } } } });
  await expect(page.locator('.bar h1')).toContainText('Random game');
  await expect(page.locator('.col')).toHaveCount(10);
  await expect(page.locator('.col .card')).toHaveCount(54);

  // nowhere to go → explanation, nothing moves
  await page.locator(`[data-c="${none.c}"][data-i="${none.i}"]`).click();
  await expect(page.getByTestId('status')).toContainText(/needs a|only move to an empty/);
  await expect(page.getByTestId('moves')).toContainText('0');

  // a face-down card says why it cannot move
  await page.locator('.col .card.back').first().click({ position: { x: 5, y: 2 } });
  await expect(page.getByTestId('status')).toContainText('face down');

  // several places → markers; a tap anywhere else just cancels
  await page.locator(`[data-c="${many.c}"][data-i="${many.i}"]`).click();
  await expect(page.locator('.here')).toHaveCount(many.to.length);
  await page.locator(`[data-c="${none.c}"][data-i="${none.i}"]`).click();
  await expect(page.locator('.here')).toHaveCount(0);
  await expect(page.getByTestId('moves')).toContainText('0');
  await page.locator(`[data-c="${many.c}"][data-i="${many.i}"]`).click();
  await page.getByTestId(`col${many.to[1]}`).locator('.here').click();
  await expect(page.getByTestId('moves')).toContainText('1');
  await expect(page.getByTestId(`col${many.to[1]}`).locator('.card')).toHaveCount(many.to[1] < 4 ? 7 : 6);

  // the move survives a reload, and a stray tap on New game does not throw the game away
  await page.reload();
  await expect(page.getByTestId('moves')).toContainText('1');
  await page.getByRole('button', { name: 'Menu' }).click();
  await page.getByRole('button', { name: 'New game' }).click();
  await page.getByRole('button', { name: 'Keep playing' }).click();
  await expect(page.getByTestId('moves')).toContainText('1');
  await page.getByRole('button', { name: 'Undo' }).click();
  await expect(page.getByTestId('moves')).toContainText('0');

  // deal a row, then restart (with confirmation)
  await page.getByTestId('stock').click();
  await expect(page.locator('.col .card')).toHaveCount(64);
  await expect(page.getByTestId('stock')).toContainText('4 deals left');
  await page.getByRole('button', { name: 'Menu' }).click();
  await page.getByRole('button', { name: 'Restart' }).click();
  await page.getByRole('button', { name: 'Start again' }).click();
  await expect(page.locator('.col .card')).toHaveCount(54);
});

test('hint points at a move; debug can play hints and jump to a near-win; winning it leads back to today\'s deal', async ({ page }) => {
  await open(page, '#/spider', { debug: true });
  await expect(page.locator('.bar h1')).toContainText('Daily #');
  await page.locator('[data-act="hint"]').click();
  await expect(page.getByTestId('status')).toContainText('Hint:');
  for (let i = 0; i < 5; i++) await page.getByRole('button', { name: 'Play the hint' }).click();
  await expect(page.getByTestId('moves')).not.toContainText(' 0');

  await page.getByRole('button', { name: 'Almost solved' }).click();
  await expect(page.getByTestId('runs')).toContainText('7 of 8');
  await page.getByTestId('col1').locator('.card').click(); // the Ace has exactly one place to go
  await expect(page.getByTestId('win')).toContainText('1 moves');
  await expect(page.locator('dialog button')).toHaveText(['Try again', 'New game', 'Home']);
  await page.getByRole('button', { name: 'Try again' }).click(); // back to today's deal
  await expect(page.locator('.bar h1')).toContainText('Daily #');
});

test('tapping the card a hint points at makes the hinted move at once, with no "where to?" question', async ({ page }) => {
  const { seed, h } = (() => {
    // a deal whose first hint moves a card that could go to more than one place
    for (let n = Date.now(); ; n++) {
      const seed = 'practice:' + n;
      const h = hint(deal(seed));
      if (h && h !== 'deal' && targets(deal(seed), h.from, h.index).length > 1) return { seed, h };
    }
  })();
  await open(page, '#/spider', { save: { spider: { key: 'game', state: { seed, steps: [] } } } });
  const there = page.getByTestId('col' + h.to).locator('.card');
  const before = await there.count();
  await page.locator('[data-act="hint"]').click();
  await page.locator(`[data-c="${h.from}"][data-i="${h.index}"]`).click();
  await expect(page.locator('.here')).toHaveCount(0);
  await expect(there).toHaveCount(before + 1);
  await expect(page.getByTestId('moves')).toHaveText('Moves: 1');

  // without a hint the same card asks where to go
  await page.getByRole('button', { name: 'Undo' }).click();
  await page.locator(`[data-c="${h.from}"][data-i="${h.index}"]`).click();
  await expect(page.locator('.here')).not.toHaveCount(0);
});

test('today\'s deal opens on a welcome: the goal, how it is scored, today\'s deal or a new game; a hint costs a star until the deal is begun again', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 635 }); // a small phone with the browser's bars showing
  await open(page, '#/spider', { welcome: true });
  const welcome = page.locator('dialog');
  await expect(welcome).toContainText('Spider: today’s deal');
  await expect(welcome).toContainText('Goal: build eight runs from King down to Ace');
  await expect(welcome.locator('.rule li')).toHaveText(['★★★ no hints', '★★☆ 1 or 2 hints', '★☆☆ 3 to 5 hints', '☆☆☆ 6 or more hints']);
  await expect(welcome).toContainText('as often as you like: your best try is kept');
  for (const choice of await welcome.locator('button').all()) await expect(choice).toBeInViewport({ ratio: 1 });
  expect(await welcome.locator('.dialog-body').evaluate(el => el.scrollHeight - el.clientHeight), 'nothing to scroll').toBeLessThanOrEqual(0);
  // today's deal is the wide button, under the other two
  const box = async (name: string) => (await page.getByRole('button', { name }).boundingBox())!;
  const [help, fresh, today] = [await box('How to play'), await box('New game'), await box('Play today’s deal')];
  expect(today.y).toBeGreaterThan(help.y + help.height - 1);
  expect(today.width).toBeGreaterThan(1.5 * Math.max(help.width, fresh.width));

  // How to play leads back to the welcome, not into the game
  await page.getByRole('button', { name: 'How to play' }).click();
  await expect(page.locator('dialog')).toContainText('Spider — how to play');
  await page.getByRole('button', { name: 'Got it' }).click();
  await expect(page.locator('dialog')).toContainText('Spider: today’s deal');

  await page.getByRole('button', { name: 'New game' }).click();
  await expect(page.locator('.bar h1')).toContainText('Random game');
  await expect(page.getByTestId('stars')).toHaveCount(0); // a new game earns no stars

  await page.getByRole('button', { name: 'Menu' }).click();
  await page.getByRole('button', { name: 'Today’s deal' }).click();
  await expect(page.locator('.bar h1')).toContainText('Daily #');
  await expect(page.getByTestId('stars')).toHaveText('★★★');
  await page.locator('[data-act="hint"]').click();
  await page.locator('[data-act="hint"]').click(); // asked twice about the same position: one hint
  await expect(page.getByTestId('stars')).toHaveText('★★☆');
  await page.getByTestId('stock').click();

  // coming back to a deal under way: the welcome again, with the player's line of the rule marked
  await page.reload();
  await expect(page.locator('dialog .rule .mine')).toHaveText('★★☆ 1 or 2 hints ← you');
  await page.getByRole('button', { name: 'Continue today’s deal' }).click();
  await expect(page.locator('.col .card')).toHaveCount(64);
  await expect(page.getByTestId('stars')).toHaveText('★★☆');

  // the deal begun again is a new try: its hints start from none
  await page.getByRole('button', { name: 'Menu' }).click();
  await page.getByRole('button', { name: 'Restart' }).click();
  await page.getByRole('button', { name: 'Start again' }).click();
  await expect(page.locator('.col .card')).toHaveCount(54);
  await expect(page.getByTestId('stars')).toHaveText('★★★');
});
