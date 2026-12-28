import { expect, goHome, open, test } from './fixtures';

test('a whole lesson by hand: wrong bid, hints, question, wrong card, equivalent card, resume after reload, stars', async ({ page }) => {
  await open(page, '#/bridge/count-winners');
  const log = page.getByTestId('log');
  const status = page.getByTestId('status');
  const call = (c: string) => page.locator(`[data-call="${c}"]`);
  const card = (c: string) => page.locator(`[data-card="${c}"]`);

  await expect(log).toContainText('count');
  await page.getByRole('button', { name: 'Continue' }).click();

  // bidding: specific feedback for a tempting wrong call, a nudge, then the revealed answer
  await expect(status).toContainText('Your turn to bid');
  await call('1D').click();
  await expect(log).toContainText('Diamonds is our longest suit');
  await page.getByRole('button', { name: 'Hint' }).click();
  await expect(log).toContainText('15, 16 or 17');
  await page.getByRole('button', { name: 'Hint' }).click();
  await expect(call('1N')).toHaveClass(/hint/);
  await call('1N').click();
  await expect(page.getByTestId('auction')).toContainText('3NT');
  await expect(call('3C')).toBeDisabled(); // below partner's 3NT: not a legal call any more
  await call('P').click();
  await expect(page.getByTestId('info')).toContainText('3NT by South');

  // the question: a wrong answer is struck out, the right one is explained
  await page.getByRole('button', { name: '7', exact: true }).click();
  await expect(log).toContainText('Not quite');
  await expect(page.getByRole('button', { name: '7', exact: true })).toBeDisabled();
  await page.getByRole('button', { name: '9', exact: true }).click();
  await expect(log).toContainText('3 + 1 + 3 + 2 = 9');

  // play from dummy: must follow suit, wrong card explained, right card accepted
  await expect(status).toContainText('dummy');
  await expect(card('SQ')).toBeDisabled();
  await card('H4').click();
  await expect(log).toContainText('lets the ♥K win');
  await card('HA').click();
  await card('H9').click(); // script says ♥2; the 9 makes no difference, so it is accepted
  await expect(log).toContainText('Trick 1:');
  await expect(page.getByTestId('ours')).toHaveText('1');

  // closing and reopening the app resumes here
  await page.reload();
  await expect(page.getByTestId('ours')).toHaveText('1');
  await expect(status).toContainText('dummy');

  // equivalent cards (♦8 for ♦5, ♦K for ♦A): Coach's later words and replies name the cards actually left in the hand
  for (const c of ['DQ', 'D8', 'D3', 'DK']) await card(c).click();
  await card('D5').click();
  await expect(log).toContainText('The ♦5 is not one of our nine winners');
  await card('DA').click();
  await card('D6').click();
  await expect(log).toContainText('beats our ♦5');
  await page.reload();
  await expect(page.getByTestId('ours')).toHaveText('4');
  await expect(log).toContainText('beats our ♦5');
  await expect(log).toContainText('♦A ♦K ♦Q = 3'); // said before the swap, so left alone

  for (const c of ['SA', 'S2', 'SK', 'S7', 'S4', 'SQ', 'CA', 'C3', 'C2', 'CK']) await card(c).click();
  await expect(status).toContainText('Lesson complete');
  await expect(log).toContainText('made — 9 tricks');
  await expect(log).toContainText('Remember:');
  await expect(status).toContainText('★☆☆'); // four slips: wrong bid, revealed answer, two wrong cards
  await expect(page.locator('.deal .dg')).toHaveCount(4); // all four hands shown at the end

  await page.goto('/#/lessons');
  await expect(page.getByTestId('lesson-count-winners')).toContainText('★☆☆');
});

test('two swaps in one suit: after a reload the old messages still name the cards they named then', async ({ page }) => {
  await open(page, '#/bridge/draw-trumps', { debug: true });
  const log = page.getByTestId('log');
  const status = page.getByTestId('status');
  /** Lets debug play every step until it is South's own turn, once `after` has been said. */
  const mine = async (after: string) => {
    for (let n = 0; n < 60; n++) {
      await expect(status).toContainText(/Your turn|Tap /); // not while a defender's card or a finished trick is pending
      if ((await log.textContent())!.includes(after) && (await status.textContent())!.includes('in your hand')) return;
      await page.getByRole('button', { name: 'Play next step for me' }).click();
    }
  };
  await mine('');
  await page.locator('[data-card="DK"]').click(); // trick 1: the script says ♦A
  await mine('Trick 4:');
  await page.locator('[data-card="DQ"]').click(); // trick 5: the script now says ♦A; the queen is as good
  await expect(status).toContainText('in dummy'); // accepted: West has followed and it is dummy's turn
  await expect(log).toContainText('cash the ♦A and ♦Q next'); // said at trick 2, when those were the two left
  await page.reload();
  await expect(status).toContainText('in dummy'); // accepted: West has followed and it is dummy's turn
  await expect(log).toContainText('cash the ♦A and ♦Q next');
});

test('a finished trick stays on the table: nothing can be answered until it has cleared', async ({ page }) => {
  await open(page, '#/bridge/unblock', { debug: true, pace: 0.3 });
  const status = page.getByTestId('status');
  const next = page.getByRole('button', { name: 'Play next step for me' });
  while (!(await status.textContent())!.includes('wins the trick')) await next.click();
  await expect(page.locator('[data-act="option"]')).toHaveCount(0); // the question comes after the trick, not during it
  await expect(status).toContainText('Tap your answer');
  await next.click();
  await expect(status).toContainText(/Your turn|to play/, { timeout: 20_000 }); // and the lesson carries on, once Coach's answer has had its reading time
});

test('every lesson can be stepped through to its summary without errors', async ({ page }) => {
  test.setTimeout(120_000);
  await open(page, '#/lessons', { debug: true });
  const ids = await page.locator('[data-testid^="lesson-"]').evaluateAll(els => els.map(e => e.getAttribute('data-testid')!.slice(7)));
  expect(ids.length).toBeGreaterThan(0);
  for (const id of ids) {
    await page.goto('/#/bridge/' + id);
    const status = page.getByTestId('status');
    for (let i = 0; i < 400 && !(await status.textContent())!.includes('Lesson complete'); i++)
      await page.getByRole('button', { name: 'Play next step for me' }).click();
    await expect(status, id).toContainText('Lesson complete ★★★');
    // and the shortcut gets to the same place
    await page.getByRole('button', { name: 'Play again' }).click();
    await page.getByRole('button', { name: 'Skip to end' }).click();
    await expect(status, id).toContainText('Lesson complete');
  }
});

test('today\'s lesson is recorded on the home screen; debug can reveal all four hands', async ({ page }) => {
  await open(page, '#/bridge', { debug: true });
  await page.getByRole('button', { name: 'Show all four hands' }).click();
  await page.getByRole('button', { name: 'Skip to end' }).click();
  await expect(page.getByTestId('status')).toContainText('Lesson complete');
  await expect(page.getByTestId('log')).toContainText('Today’s lesson: ★★★ · 3 of 9 stars today.'); // the day's score, as the last thing said
  await goHome(page);
  await expect(page.getByTestId('tile-bridge')).toContainText('Done today — ★★★');
  await expect(page.getByTestId('today')).toContainText(/1 of 3 done( today)? · 3 of 9 stars/); // a phone leaves "today" out
});

test('debug auto-play plays a bridge lesson by itself to the end, then stops', async ({ page }) => {
  await open(page, '#/bridge/open-1nt', { debug: true });
  await page.getByRole('button', { name: 'Auto-play' }).click();
  await expect(page.getByTestId('status')).toContainText('Lesson complete', { timeout: 20_000 });
  await expect(page.getByRole('button', { name: '▶ Auto-play' })).toBeVisible(); // it has switched itself off
});

test('closing the app while a finished trick is still showing keeps the card just played', async ({ page }) => {
  await open(page, '#/bridge/count-winners', { pace: 0.3 }); // the pause after a trick is real, and so is the double-tap guard
  const status = page.getByTestId('status');
  const tap = async (target: import('@playwright/test').Locator) => {
    await target.click();
    await page.waitForTimeout(260);
  };
  /** Coach types at this pace and the others wait to be read: a tap on the conversation hurries them, as a player would. */
  const until = async (text: string) => {
    for (let n = 0; n < 40 && !(await status.textContent())!.includes(text); n++) await tap(page.getByTestId('log'));
    await expect(status).toContainText(text);
  };
  await tap(page.getByRole('button', { name: 'Continue' }));
  await tap(page.locator('[data-call="1N"]'));
  await until('Your turn to bid');
  await tap(page.locator('[data-call="P"]'));
  await until('Tap your answer');
  await tap(page.getByRole('button', { name: '9', exact: true }));
  await until('dummy');
  await tap(page.locator('[data-card="HA"]'));
  await until('in your hand');
  await page.locator('[data-card="H2"]').click();
  await expect(status).toContainText('wins the trick'); // the pause, about half a second at this pace
  await page.reload();
  await expect(page.getByTestId('ours')).toHaveText('1');
  await expect(status).toContainText('dummy');
});
