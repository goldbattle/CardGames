import { expect, goHome, open, pastResult, test } from './fixtures';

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
  // the result, as Spider and Pyramid give theirs: the stars with the rule they follow, what to remember, and what next
  await expect(page.locator('dialog')).toContainText('Lesson complete');
  await expect(page.getByTestId('lesson-stars')).toHaveText('★☆☆');
  await expect(page.locator('dialog .rule .mine')).toHaveText('★☆☆ more than two ← you');
  await expect(page.locator('dialog')).toContainText('Remember: In no-trumps, count the tricks you can take right now.');
  await expect(page.locator('dialog button')).toHaveText(['Play the hand out', 'Next lesson ▶', 'Home']);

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
      await page.getByRole('button', { name: 'Play next step for me' }).click({ timeout: 1000 }).catch(() => {}); // the last steps play themselves: the result may be over the button by now
    await expect(status, id).toContainText('Lesson complete ★★★');
    await pastResult(page);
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
  await expect(page.locator('dialog')).toContainText('That is today’s lesson done.');
  await page.locator('dialog').getByRole('button', { name: 'Home' }).click(); // no need for the menu to leave
  await expect(page.getByTestId('tile-bridge')).toContainText('Done today — ★★★');
  await expect(page.getByTestId('today')).toContainText(/1 of 4 done today\. Next games in (\d+ h )?\d+ min\./);

  // closed without a choice, the dialog leaves the same ways out on the screen itself
  await page.getByTestId('tile-bridge').click();
  await page.getByRole('button', { name: 'Skip to end' }).click();
  await pastResult(page);
  await expect(page.getByTestId('actions').locator('.btn')).toHaveText(['Play again', 'Play the hand out', 'Next lesson ▶', 'Home']);
  await page.getByTestId('actions').getByRole('link', { name: 'Home' }).click();
  await expect(page.getByTestId('title')).toBeVisible();
});

test('a lesson begun and left counts as played today, for the streak, with no stars until it is finished', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2027-03-10T10:00:00'));
  await open(page, '#/bridge', { results: { bridge: { '2027-03-09': 3 } } });
  await goHome(page);
  await expect(page.getByTestId('tile-bridge')).toContainText('Not played yet today'); // looking is not playing
  await page.getByTestId('tile-bridge').click();
  await page.getByRole('button', { name: 'Continue' }).click();
  await goHome(page);
  const tile = page.getByTestId('tile-bridge');
  await expect(tile).toContainText('Played today, not finished — ☆☆☆ · 2 days in a row');
  await expect(tile).toContainText('Continue');
  await expect(tile).not.toHaveClass(/done/);
  await expect(page.getByTestId('today')).toContainText('0 of 4 done today.');
  await expect(page.getByTestId('stats')).toContainText('2 days in a row · 2 days played');
});

test('after the lesson the hand can be played out: every card of ours is the player\'s own, the other hands play as well as can be, and the result is weighed against best play', async ({ page }) => {
  test.setTimeout(90_000);
  await page.clock.setFixedTime(new Date('2026-01-02T12:00:00')); // day 2: this bidding lesson is the day's
  await open(page, '#/bridge/open-1nt');
  const status = page.getByTestId('status');
  const marked = page.locator('.card.hint, .call.hint');
  /** Plays as Hint says until `done` shows. */
  const follow = async (done: import('@playwright/test').Locator) => {
    for (let n = 0; n < 150 && !(await done.count()); n++) {
      await expect(status.or(done).first()).toContainText(/Your turn|Tap |Lesson complete|played/); // not while a card or a finished trick is pending
      if (await done.count()) return;
      const now = (await status.textContent())!;
      if (now.includes('Continue')) await page.getByRole('button', { name: 'Continue' }).click();
      else if (now.includes('answer')) await page.locator('[data-act=option]:not([disabled])').first().click();
      else if (now.includes('Your turn')) {
        while (!(await marked.count())) await page.getByRole('button', { name: 'Hint' }).click();
        await marked.click();
      }
    }
  };
  await follow(page.getByTestId('lesson-stars'));
  const earned = await page.getByTestId('lesson-stars').textContent(); // the hints asked for on the way cost stars
  await expect(page.getByTestId('info')).not.toContainText('Tricks'); // a bidding lesson: no card has been played
  await page.locator('dialog').getByRole('button', { name: 'Play the hand out' }).click();
  await expect(page.getByTestId('log')).toContainText('Playing the hand out — 3NT by South: 9 tricks to make. West leads.');
  await expect(status).toContainText('Your turn: tap a card in dummy.'); // West has led, and dummy is down
  await expect(page.getByTestId('hand-N').locator('.card')).toHaveCount(13);
  await expect(page.getByTestId('trick').locator('.card')).toHaveCount(1);

  // a card of the player's own choosing is simply played: nothing is refused here, and nothing is marked
  const own = page.getByTestId('hand-N').locator('.card:not([disabled])').first();
  const card = await own.getAttribute('data-card');
  await own.click();
  await expect(page.getByTestId('trick').locator(`[aria-label]`)).not.toHaveCount(1);
  await expect(page.getByTestId('hand-N').locator(`[data-card="${card}"]`)).toHaveCount(0);

  await follow(page.getByTestId('played-out'));
  await expect(page.getByTestId('played-out')).toContainText(/3NT by South: (made|down)/);
  await expect(page.locator('dialog')).toContainText(/You took \d+ tricks?(; best play takes \d+| — as many as best play can take)\./);
  await expect(page.locator('dialog button')).toHaveText(['Play it out again', 'Next lesson ▶', 'Home']);
  await expect(page.getByTestId('log')).toContainText('Trick 13:');
  await expect(page.getByTestId('ours')).toHaveCount(0); // back on the lesson's last screen, all four hands showing
  await page.locator('dialog').getByRole('button', { name: 'Home' }).click();
  await expect(page.getByTestId('tile-bridge')).toContainText(`Done today — ${earned}`); // playing it out changed nothing about the stars
});

test('an answer shown by Hint always costs, as the stars rule says — also at a turn with no nudge, where the first tap shows it', async ({ page }) => {
  await open(page, '#/bridge/count-winners', { debug: true });
  const status = page.getByTestId('status');
  const marked = page.locator('.card.hint, .call.hint');
  let shown = 0;
  for (let n = 0; n < 120 && !(await page.getByTestId('lesson-stars').count()); n++) {
    await expect(status).toContainText(/Your turn|Tap |Lesson complete/);
    if (!(await status.textContent())!.includes('Your turn')) await page.getByRole('button', { name: 'Play next step for me' }).click({ timeout: 1000 }).catch(() => {});
    else {
      await page.getByRole('button', { name: 'Hint' }).click(); // one tap: a nudge in words, which is free — or, where none was written, the answer
      if (await marked.count()) {
        shown++;
        await marked.click();
      } else await page.getByRole('button', { name: 'Play next step for me' }).click();
    }
  }
  expect(shown, 'this lesson has such turns: the case under test').toBe(2);
  await expect(page.getByTestId('lesson-stars')).toHaveText('★★☆');
  await expect(page.locator('dialog .rule .mine')).toHaveText('★★☆ one or two of those ← you');
});

for (const [game, route] of [['Bridge Coach', '#/bridge/count-winners'], ['Mahjong Coach', '#/mahjong']])
 test(`Coach's speed is the player's to choose, in the menu of ${game}`, async ({ page }) => {
  await open(page, route, { pace: 1 });
  await page.getByRole('button', { name: 'Menu' }).click();
  await page.waitForTimeout(300);
  await page.getByRole('button', { name: 'Coach’s speed: Normal' }).click();
  await expect(page.locator('dialog')).toContainText('A tap anywhere always hurries Coach along.');
  await page.waitForTimeout(300);
  await page.getByRole('button', { name: 'Quick' }).click();
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('dailydeal.v1')!).pace)).toBe(0.5);
  await page.waitForTimeout(300);
  await page.getByRole('button', { name: 'Menu' }).click();
  await expect(page.getByRole('button', { name: 'Coach’s speed: Quick' })).toBeVisible();
 });

for (const [size, debug] of [[{ width: 1366, height: 600 }, false], [{ width: 1366, height: 650 }, true], [{ width: 1160, height: 610 }, true]] as const)
  test(`on a low, wide screen (a Chromebook: ${size.width}×${size.height}${debug ? ', debug bar on' : ''}) the table takes the height there is: your hand is never below the fold`, async ({ page }) => {
    await page.setViewportSize(size);
    await open(page, '#/bridge/count-winners', { debug });
    const status = page.getByTestId('status');
    const seen = new Set<string>();
    for (let n = 0; n < 40 && seen.size < 2; n++) {
      await expect(status).toContainText(/Your turn|Tap /);
      const now = (await status.textContent())!;
      if (now.includes('Continue')) await page.getByRole('button', { name: 'Continue' }).click();
      else if (now.includes('answer')) await page.locator('[data-act=option]:not([disabled])').first().click();
      else {
        seen.add(now.includes('bid') ? 'bid' : 'play');
        for (const el of [page.getByTestId('hand-S'), now.includes('bid') ? page.getByTestId('bidbox') : page.getByTestId('hand-N'), page.getByRole('button', { name: 'Hint' })])
          await expect(el, now).toBeInViewport({ ratio: 1 });
        expect(await page.evaluate(() => document.documentElement.scrollHeight - innerHeight), now + ': nothing to scroll').toBeLessThanOrEqual(0);
        const marked = page.locator('.card.hint, .call.hint');
        while (!(await marked.count())) await page.getByRole('button', { name: 'Hint' }).click();
        await marked.click();
      }
    }
    expect([...seen].sort()).toEqual(['bid', 'play']);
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
