import { deal, dealRow, hint, key, move, targets, won, type SMove, type Spider } from '../src/spider';
import { expect, goHome, open, pastWelcome, test } from './fixtures';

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
  await expect(page.locator('.bar h1')).toContainText('Practice game');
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

  // the move survives a reload (which arrives at today's game: the practice game is one tap from its welcome),
  // and a stray tap on New practice game does not throw the game away
  await page.reload();
  await pastWelcome(page, true);
  await expect(page.getByTestId('moves')).toContainText('1');
  await page.getByRole('button', { name: 'Menu' }).click();
  await page.getByRole('button', { name: 'New practice game' }).click();
  await expect(page.locator('dialog')).toContainText('Start another practice game?');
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
  await expect(page.locator('.bar h1')).toContainText('Daily game');
  await page.locator('[data-act="hint"]').click();
  await expect(page.getByTestId('status')).toContainText('Hint:');
  for (let i = 0; i < 5; i++) await page.getByRole('button', { name: 'Play the hint' }).click();
  await expect(page.getByTestId('moves')).not.toContainText(' 0');

  await page.getByRole('button', { name: 'Almost solved' }).click();
  await expect(page.getByTestId('runs')).toContainText('7 of 8');
  await page.getByTestId('col1').locator('.card').click(); // the Ace has exactly one place to go
  await expect(page.getByTestId('win')).toContainText('1 moves');
  await expect(page.locator('dialog button')).toHaveText(['Play again', 'Practice game', 'Home']);
  await page.getByRole('button', { name: 'Play again' }).click(); // back to today's game
  await expect(page.locator('.bar h1')).toContainText('Daily game');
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

test('today\'s game opens on a welcome: the goal and how it is scored, with one way on; a practice game is in the menu; a hint costs a star until the game is begun again', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 635 }); // a small phone with the browser's bars showing
  await open(page, '#/spider', { welcome: true });
  const welcome = page.locator('dialog');
  await expect(welcome).toContainText('Spider: today’s game');
  await expect(welcome).toContainText('Goal: build eight runs from King down to Ace');
  await expect(welcome.locator('.rule li')).toHaveText(['★★★ solved, no hints', '★★☆ solved, 1 or 2 hints', '★☆☆ more hints, or lost', '☆☆☆ started, not finished']);
  await expect(welcome).toContainText('as often as you like: your best try is kept');
  for (const choice of await welcome.locator('button').all()) await expect(choice).toBeInViewport({ ratio: 1 });
  expect(await welcome.locator('.dialog-body').evaluate(el => el.scrollHeight - el.clientHeight), 'nothing to scroll').toBeLessThanOrEqual(0);
  // one way on, the last button; nothing here starts another game by mistake
  await expect(welcome.locator('button')).toHaveText(['How to play', 'Play today’s game']);

  // How to play leads back to the welcome, not into the game
  await page.getByRole('button', { name: 'How to play' }).click();
  await expect(page.locator('dialog')).toContainText('Spider — how to play');
  await page.getByRole('button', { name: 'Got it' }).click();
  await expect(page.locator('dialog')).toContainText('Spider: today’s game');
  await page.getByRole('button', { name: 'Play today’s game' }).click();

  await page.getByRole('button', { name: 'Menu' }).click();
  await page.getByRole('button', { name: 'Practice game' }).click();
  await expect(page.locator('.bar h1')).toContainText('Practice game · not counted for today');
  await expect(page.getByTestId('stars')).toHaveCount(0); // a practice game earns no stars

  await page.getByRole('button', { name: 'Menu' }).click();
  await page.getByRole('button', { name: 'Daily game' }).click();
  await expect(page.locator('.bar h1')).toContainText('Daily game');
  await expect(page.getByTestId('stars')).toHaveText('★★★');
  await page.locator('[data-act="hint"]').click();
  await page.locator('[data-act="hint"]').click(); // asked twice about the same position: one hint
  await expect(page.getByTestId('stars')).toHaveText('★★☆');
  await page.getByTestId('stock').click();

  // coming back to a deal under way: the welcome again, with the player's line of the rule marked
  await page.reload();
  await expect(page.locator('dialog .rule .mine')).toHaveText('★★☆ solved, 1 or 2 hints ← so far');
  await page.getByRole('button', { name: 'Continue today’s game' }).click();
  await expect(page.locator('.col .card')).toHaveCount(64);
  await expect(page.getByTestId('stars')).toHaveText('★★☆');

  // the deal begun again is a new try: its hints start from none
  await page.getByRole('button', { name: 'Menu' }).click();
  await page.getByRole('button', { name: 'Restart' }).click();
  await page.getByRole('button', { name: 'Start again' }).click();
  await expect(page.locator('.col .card')).toHaveCount(54);
  await expect(page.getByTestId('stars')).toHaveText('★★★');
});

/** A game played as the hints say, to its end: every step, and whether that solved it. */
function byHints(seed: string) {
  const steps: (SMove | 'deal')[] = [];
  const states = [deal(seed)];
  for (let s = states[0]; !won(s); s = states[states.length - 1]) {
    const h = hint(s, new Set(states.map(key)));
    if (!h) return { steps, solved: false };
    steps.push(h);
    states.push(h === 'deal' ? dealRow(s) : move(s, h.from, h.index, h.to));
  }
  return { steps, solved: true };
}

/** A day whose game, played as the hints say, runs out of useful moves: the date, and the steps up to there. */
function lostDay() {
  for (const d = new Date('2027-03-01T12:00:00Z'); ; d.setUTCDate(d.getUTCDate() + 1)) {
    const date = d.toISOString().slice(0, 10);
    const { steps, solved } = byHints('spider:' + date);
    if (!solved) return { date, steps };
  }
}

test('today\'s game and a practice game are kept side by side: arriving is always at today\'s game, with its dialog — and Practice game goes back into the one left under way', async ({ page }) => {
  const seed = 'practice:' + Date.now();
  await open(page, '#/spider', { welcome: true, save: { spider: { key: 'game', state: { seed, steps: byHints(seed).steps.slice(0, 6), hints: 0 } } } });
  const [title, moves, menu] = [page.locator('.bar h1'), page.getByTestId('moves'), (name: string) => page.getByRole('button', { name: 'Menu' }).click().then(() => page.getByRole('button', { name, exact: true }).click())];
  // not dropped into the practice game: today's game, and the way back to the other
  await expect(page.locator('dialog')).toContainText('Spider: today’s game');
  await expect(page.locator('dialog button')).toHaveText(['How to play', 'Practice game', 'Play today’s game']);
  await expect(title).toContainText('Daily game');
  await page.locator('dialog').getByRole('button', { name: 'Practice game' }).click();
  await expect(title).toContainText('Practice game · not counted for today');
  await expect(moves).not.toHaveText('Moves: 0');
  const left = (await moves.textContent())!;

  // on to today's game and a move in it: neither game costs the other its moves
  await menu('Daily game');
  await expect(title).toContainText('Daily game');
  await expect(page.locator('dialog')).toHaveCount(0); // it is under way, not over: nothing to announce
  await expect(moves).toHaveText('Moves: 0');
  await page.getByTestId('stock').click();
  await expect(moves).toHaveText('Moves: 1');
  await goHome(page);
  await page.getByTestId('tile-spider').click();
  await expect(page.locator('dialog button')).toHaveText(['How to play', 'Practice game', 'Continue today’s game']);
  await page.locator('dialog').getByRole('button', { name: 'Practice game' }).click();
  await expect(moves).toHaveText(left);
  await menu('Daily game');
  await expect(moves).toHaveText('Moves: 1');
  await menu('Practice game'); // from the menu too: back into it, with no question asked — nothing is being thrown away
  await expect(moves).toHaveText(left);

  // another practice game is a choice of its own, and asks first
  await menu('New practice game');
  await page.getByRole('button', { name: 'New practice game' }).click();
  await expect(moves).toHaveText('Moves: 0');
  await expect(title).toContainText('Practice game');
});

test('a practice game saved by the earlier version, in the daily game\'s place, is not lost: it is the practice game to go back into', async ({ page }) => {
  await page.addInitScript(state => void (localStorage.getItem('dailydeal.v1') || localStorage.setItem('dailydeal.v1', JSON.stringify({ pace: 0, debug: false, results: {}, saves: { spider: { key: 'game', state } } }))), { seed: 'practice:' + Date.now(), steps: ['deal'] });
  await page.goto('/#/spider');
  await pastWelcome(page, true);
  await expect(page.locator('.bar h1')).toContainText('Practice game');
  await expect(page.getByTestId('moves')).toHaveText('Moves: 1');
});

test('today\'s game played until no useful move is left: the lost dialog opens at that very move, and for a hint asked then; the home screen shows the day as lost', async ({ page }) => {
  const { date, steps } = lostDay();
  await page.clock.setFixedTime(new Date(date + 'T12:00:00'));
  await open(page, '#/spider', { debug: true, save: { spider: { key: 'game', state: { seed: 'spider:' + date, steps: steps.slice(0, -1), hints: 0 } } } });
  await page.getByRole('button', { name: 'Play the hint' }).click(); // the last move the hint knows
  await expect(page.locator('dialog h2')).toHaveText(/^No (useful )?moves left$/);
  await expect(page.getByTestId('lost')).toContainText('Better luck next time!');
  await expect(page.getByTestId('lost-stars')).toHaveText('★☆☆');
  await expect(page.locator('dialog button')).toHaveText(['Undo', 'Home', 'Try again']);

  // closed, the status line keeps saying it; a hint asked now is the dialog again, not a sentence to puzzle over
  await page.keyboard.press('Escape');
  await expect(page.locator('dialog')).toHaveCount(0);
  await expect(page.getByTestId('status')).toContainText(/No (useful )?moves left — tap Undo/);
  await expect(page.getByTestId('stars')).toHaveText('★☆☆'); // beside the moves too: what the lost game keeps
  await page.locator('[data-act="hint"]').click();
  await expect(page.getByTestId('lost')).toBeVisible();
  await page.locator('dialog').getByRole('button', { name: 'Undo' }).click(); // the move is taken back: the game is open again
  await expect(page.locator('dialog')).toHaveCount(0);
  await expect(page.getByTestId('status')).toHaveText('Tap a card to move it.');
  await page.getByRole('button', { name: 'Play the hint' }).click();
  await page.locator('dialog').getByRole('button', { name: 'Home' }).click();

  const tile = page.getByTestId('tile-spider');
  await expect(tile).toContainText('Lost today — ★☆☆');
  await expect(tile).toHaveClass(/done/);
  await expect(page.getByTestId('today')).toContainText('1 of 4 done today.');
  await tile.click(); // coming back: the same ways out
  await page.getByRole('button', { name: 'Try again' }).click();
  await expect(page.getByTestId('moves')).toHaveText('Moves: 0');
  await expect(page.getByTestId('stars')).toHaveText('★★★');
});

const middle = async (of: import('@playwright/test').Locator) => {
  const b = (await of.boundingBox())!;
  return { x: b.x + b.width / 2, y: b.y + b.height / 2 };
};

test('a card can be dragged as well as tapped: put down on a column it fits it moves, anywhere else it goes back; a tap that slips is still a tap', async ({ page }) => {
  const { seed, many, none } = findDeal();
  await open(page, '#/spider', { pace: 1, save: { spider: { key: 'game', state: { seed, steps: [] } } } }); // as players have it: the double-tap guard is on
  await page.waitForTimeout(300); // the tap on the welcome's Practice game was a tap too: the next one within a quarter second would be ignored
  const card = page.locator(`[data-c="${many.c}"][data-i="${many.i}"]`);
  const col = (c: number) => page.getByTestId('col' + c);
  const moves = page.getByTestId('moves');
  const status = page.getByTestId('status');
  /** Press on the card, carry it to `to` (or `to` pixels to the right), have a look, let go. */
  const drag = async (to: { x: number; y: number } | number, look = async () => {}) => {
    const from = await middle(card);
    const end = typeof to === 'number' ? { x: from.x + to, y: from.y } : to;
    await page.mouse.move(from.x, from.y);
    await page.mouse.down();
    await page.mouse.move(end.x, end.y, { steps: 6 });
    await look();
    await page.mouse.up();
  };
  const cards = (c: number) => (c < 4 ? 6 : 5); // as dealt

  // carried to a column it does not fit: it follows the pointer, the columns it does fit are marked — and let go, it is back, with nothing said
  const wrong = await middle(col(none.c).locator('.card').last());
  await drag(wrong, async () => {
    await expect(page.locator('.card.drag')).toHaveCount(1);
    await expect(page.locator('.col.target')).toHaveCount(many.to.length);
    const now = await middle(card);
    expect(Math.abs(now.x - wrong.x) + Math.abs(now.y - wrong.y)).toBeLessThan(3);
  });
  await expect(page.locator('.card.drag, .col.target, .shake')).toHaveCount(0);
  await expect(col(many.c).locator('.card')).toHaveCount(cards(many.c));
  await expect(moves).toHaveText('Moves: 0');
  await expect(status).toHaveText('Tap a card to move it.');

  // a tap straight after is a tap as ever: the choice of places
  await card.click();
  await expect(page.locator('.here')).toHaveCount(many.to.length);

  // dragged while the choice is on offer: where the card is put down decides
  await drag(await middle(col(many.to[0]).locator('.card').last()));
  await expect(moves).toHaveText('Moves: 1');
  await expect(col(many.to[0]).locator('.card')).toHaveCount(cards(many.to[0]) + 1);
  await expect(col(many.c).locator('.card')).toHaveCount(cards(many.c) - 1);
  await expect(page.locator('.here, .card.drag, .col.target')).toHaveCount(0);
  await expect(status).toHaveText('Tap a card to move it.'); // and the click a mouse sends after the drag tapped nothing

  await page.waitForTimeout(300);
  await page.getByRole('button', { name: 'Undo' }).click();
  await expect(moves).toHaveText('Moves: 0');
  await page.waitForTimeout(300);

  // an unsteady hand: the pointer slips a few pixels during a tap — still a tap, and the tap on a marker moves the card
  await drag(12);
  await expect(page.locator('.here')).toHaveCount(many.to.length);
  await expect(moves).toHaveText('Moves: 0');
  await page.waitForTimeout(300);
  await col(many.to[1]).locator('.here').click();
  await expect(moves).toHaveText('Moves: 1');
  await expect(col(many.to[1]).locator('.card')).toHaveCount(cards(many.to[1]) + 1);
});

test('a finger carries a card too: the browser does not take the drag for a scroll and call it off', async ({ page, browserName, hasTouch }) => {
  test.skip(browserName !== 'chromium' || !hasTouch, 'real touch events go through the DevTools protocol: the Chromium phone only');
  const { seed, many } = findDeal();
  await open(page, '#/spider', { save: { spider: { key: 'game', state: { seed, steps: [] } } } });
  const devtools = await page.context().newCDPSession(page);
  const finger = (type: 'touchStart' | 'touchMove' | 'touchEnd', at?: { x: number; y: number }) =>
    devtools.send('Input.dispatchTouchEvent', { type, touchPoints: at ? [{ x: Math.round(at.x), y: Math.round(at.y) }] : [] });
  const from = await middle(page.locator(`[data-c="${many.c}"][data-i="${many.i}"]`));
  const to = await middle(page.getByTestId('col' + many.to[0]).locator('.card').last());
  await finger('touchStart', from);
  for (let k = 1; k <= 8; k++) await finger('touchMove', { x: from.x + ((to.x - from.x) * k) / 8, y: from.y + ((to.y - from.y) * k) / 8 });
  await expect(page.locator('.card.drag')).toHaveCount(1);
  await finger('touchEnd');
  await expect(page.getByTestId('moves')).toHaveText('Moves: 1');
  await expect(page.getByTestId('col' + many.to[0]).locator('.card')).toHaveCount((many.to[0] < 4 ? 6 : 5) + 1);
});
