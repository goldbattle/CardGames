import { expect, open, pastResult, test } from './fixtures';

// A small Android phone with the browser's bars showing — the page area the owner's own phone has.
test.use({ viewport: { width: 360, height: 635 } });

test('bridge on a small phone: the screen is one conversation with the table as its last item — at every turn the table and what to tap are in view', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' }); // a new message pops in over a quarter of a second, 8px below its place: measured then, the numbers were 8px too kind, or anything in between
  await open(page, '#/bridge/count-winners');
  const status = page.getByTestId('status');
  for (let n = 0; n < 120; n++) {
    await expect(status).toContainText(/Your turn|Tap |Lesson complete/); // not while a card or a finished trick is pending
    const now = (await status.textContent())!;
    const seen = await page.evaluate(() => {
      const all = document.querySelector('.bridge')!;
      const talk = document.querySelector('.log')!;
      const last = [...talk.querySelectorAll('.coach')].at(-1)!;
      return {
        overflow: document.documentElement.scrollHeight - innerHeight, // the title stays put: only what is under it scrolls
        own: getComputedStyle(talk).overflowY, // the conversation has no scrolling of its own…
        toEnd: all.scrollHeight - all.clientHeight - all.scrollTop, // …it scrolls with the table, and the screen shows the end
        cut: all.getBoundingClientRect().top - last.getBoundingClientRect().top - parseFloat(getComputedStyle(last).paddingTop), // of its words: the bubble's own edge is not counted
        under: document.querySelector('.prompt')!.getBoundingClientRect().top - Math.max(...[...document.querySelectorAll('.felt .card, .felt .call, .felt .slot')].map(el => el.getBoundingClientRect().bottom)),
      };
    });
    expect(seen.overflow, now).toBeLessThanOrEqual(0);
    expect(seen.own, now).toBe('visible');
    expect(Math.abs(seen.toEnd), now).toBeLessThanOrEqual(1);
    expect(seen.cut, now).toBeLessThanOrEqual(0); // in this lesson, on this phone, none of the words of Coach's last message are above the top of the screen (at the first bid its bubble loses 3.5px of its edge)
    expect(seen.under, now).toBeGreaterThanOrEqual(-1); // what to do, and Hint, are the last line of the page: under the cards, in the bidding and in the play
    await expect(page.locator('.felt'), now).toBeInViewport({ ratio: 1 });
    if (now.includes('Lesson complete')) {
      for (const choice of await page.locator('dialog button').all()) await expect(choice).toBeInViewport({ ratio: 1 }); // the result: all three ways on fit the phone
      await pastResult(page);
      for (const choice of await page.getByTestId('actions').locator('.btn').all()) await expect(choice).toBeInViewport({ ratio: 1 });
      for (const hand of await page.locator('.deal .dg').all()) await expect(hand).toBeInViewport({ ratio: 1 });
      // reading back: the same scrolling takes the table along, up to the lesson's first words
      await page.locator('.bridge').evaluate(all => (all.scrollTop = 0));
      await expect(page.locator('.msg').first()).toBeInViewport({ ratio: 1 });
      await expect(page.locator('.felt')).not.toBeInViewport();
      return;
    }
    const bidding = await page.locator('.felt.bidding').count();
    if (now.includes('Continue')) {
      await expect(page.getByTestId('bidbox')).toBeHidden(); // nothing to bid yet: the room is for reading
      await page.getByRole('button', { name: 'Continue' }).click();
    } else if (now.includes('answer')) {
      if (bidding) await expect(page.getByTestId('bidbox')).toBeHidden();
      await expect(page.locator('[data-act=option]').first()).toBeInViewport({ ratio: 1 }); // the answers sit under the question
      await page.locator('[data-act=option]:not([disabled])').first().click();
    } else {
      await expect(page.getByTestId('hand-S'), now).toBeInViewport({ ratio: 1 });
      await expect(bidding ? page.getByTestId('bidbox') : page.getByTestId('hand-N'), now).toBeInViewport({ ratio: 1 });
      await expect(page.getByRole('button', { name: 'Hint' }), now).toBeInViewport({ ratio: 1 });
      const marked = page.locator('.card.hint, .call.hint');
      while (!(await marked.count())) await page.getByRole('button', { name: 'Hint' }).click();
      await marked.click();
    }
  }
  throw new Error('the lesson did not finish');
});

test('Coach types one message at a time; nothing can be tapped meanwhile; a tap on the conversation — or anywhere on the table — hurries Coach', async ({ page }) => {
  await open(page, '#/bridge/count-winners', { pace: 5 }); // so slow that only a tap can have moved things on
  const log = page.getByTestId('log');
  const said = log.locator('.msg.coach');
  const proceed = page.getByRole('button', { name: 'Continue' });
  const hurry = async () => {
    await page.waitForTimeout(300); // a tap of its own, not the second half of a shaky double-tap
    await log.click({ position: { x: 170, y: 200 } });
  };

  await expect(page.getByTestId('typing')).toBeVisible();
  await expect(page.getByTestId('status')).toHaveText('Coach is typing…');
  await expect(said).toHaveCount(0);
  await expect(proceed).toHaveCount(0);
  await hurry();
  await expect(said).toHaveCount(1); // the first paragraph only
  await expect(page.getByTestId('typing')).toBeVisible();
  await expect(proceed).toHaveCount(0);
  await hurry();
  await expect(said).toHaveCount(2);
  await expect(page.getByTestId('typing')).toHaveCount(0);
  await expect(log).toContainText('Your hand (South)'); // the table's own line comes with it

  await page.waitForTimeout(300);
  await proceed.click();
  await expect(page.getByTestId('typing')).toBeVisible(); // Coach is asking for the opening bid
  await expect(page.locator('.call:not([disabled])')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Hint' })).toBeDisabled(); // greyed out at the top while Coach is still talking
  await page.waitForTimeout(300);
  await page.getByTestId('hand-S').click({ position: { x: 20, y: 20 } }); // a card that cannot be played yet: the tap is one on the table
  await expect(page.getByTestId('status')).toContainText('Your turn to bid');
  await expect(page.locator('[data-call="1N"]')).toBeEnabled();
});

test('the other players wait while Coach is being read: a tap hurries them too', async ({ page }) => {
  await open(page, '#/bridge/count-winners', { pace: 5 });
  const log = page.getByTestId('log');
  const tap = async (what: ReturnType<typeof page.locator>, position?: { x: number; y: number }) => {
    await page.waitForTimeout(300);
    await what.click({ position });
  };
  const hurry = () => tap(log, { x: 170, y: 100 });
  for (let n = 0; n < 2; n++) await hurry();
  await tap(page.getByRole('button', { name: 'Continue' }));
  await hurry();
  await tap(page.locator('[data-call="1N"]'));
  await expect(log.locator('.msg.you')).toHaveText('1NT'); // the player's own reply is there at once
  await hurry(); // Coach on what 1NT shows
  await expect(log).toContainText('shows 15–17 points');
  await page.waitForTimeout(5500); // West's own thinking time (0.7s at this pace: 3.5s) is long over…
  await expect(page.getByTestId('auction')).not.toContainText('Pass'); // …but West waits: Coach's message is still being read
  await hurry();
  await expect(page.getByTestId('auction')).toContainText('Pass', { timeout: 1000 });
});
