import { deal, dealRow, hint, key, move, type SCard, type SMove, type Spider } from '../src/spider';
import { expect, goHome, open, test } from './fixtures';
import type { Page } from '@playwright/test';

// A small phone held on its side with the browser's bar showing: little height, plenty of width (docs/UX.md §2).
// Most phones on their side are wider or taller than this, so they have more room.
const side = { width: 667, height: 330 };
test.use({ viewport: side });

/** Nothing reaches past the screen: the page scrolls neither down nor sideways. */
const fits = (page: Page) => page.evaluate(() => document.documentElement.scrollHeight <= innerHeight && document.documentElement.scrollWidth <= innerWidth);
const tops = async (page: Page, ids: string[]) => Promise.all(ids.map(async id => Math.round((await page.getByTestId(id).boundingBox())!.y)));

test('home: the games stand side by side on the first screen', async ({ page }) => {
  await open(page);
  const tiles = ['tile-spider', 'tile-pyramid', 'tile-bridge', 'tile-mahjong'];
  for (const id of ['title', 'today', ...tiles]) await expect(page.getByTestId(id), id).toBeInViewport({ ratio: 1 });
  const [a, b, c, d] = await tops(page, tiles);
  expect([b, c, d]).toEqual([a, a, a]);
  await page.getByTestId('tile-pyramid').click();
  await expect(page.getByTestId('pyramid')).toBeVisible();
});

test('spider: the columns get the whole height and the buttons stand beside them; long columns are squeezed to fit, nothing scrolls', async ({ page }) => {
  const noon = new Date('2027-03-01T12:00:00');
  await page.clock.setFixedTime(noon); // practice deals are named by their start time: a fixed day finds the same deal every run
  // Play the hints of practice deals until a column is too long for this screen at full strips, while every
  // column still fits with 20px strips (62px cards, 318px of room: the numbers are this screen's).
  const need = (col: SCard[], strip: number) => col.filter(x => !x.up).length * 7 + (col.filter(x => x.up).length - 1) * strip + 62;
  const find = () => {
    for (let n = noon.getTime(); ; n++) {
      const seed = 'practice:' + n;
      const steps: (SMove | 'deal')[] = [];
      const seen = new Set<string>();
      for (let s: Spider = deal(seed), k = 0; k < 300; k++) {
        seen.add(key(s));
        const h = hint(s, seen);
        if (!h) break;
        steps.push(h);
        s = h === 'deal' ? dealRow(s) : move(s, h.from, h.index, h.to);
        if (s.cols.every(col => need(col, 20) < 308) && s.cols.some(col => need(col, 30) > 328)) return { seed, steps };
      }
    }
  };
  await open(page, '#/spider', { save: { spider: { key: 'game', state: find() } } });
  await expect(page.getByTestId('moves')).not.toContainText(': 0');
  expect(await page.locator('.col[style*="--up"]').count(), 'some column is squeezed: the deal found is the case under test').toBeGreaterThan(0);
  expect(await fits(page)).toBe(true);
  expect((await page.locator('.spider').boundingBox())!.y, 'the cards start at the top of the screen').toBeLessThan(8);
  expect((await page.locator('.col .card').first().boundingBox())!.width, 'cards are wider than on the same phone held upright').toBeGreaterThan(40);
  for (const card of await page.locator('.col .card:last-child').all()) await expect(card).toBeInViewport({ ratio: 1 });
  for (const name of ['Undo', 'Hint', 'Menu', 'Deal 10 cards']) await expect(page.getByRole('button', { name }), name).toBeInViewport({ ratio: 1 });
  await page.getByRole('button', { name: 'Hint' }).click();
  await expect(page.getByTestId('status')).toContainText('Hint:');
  await expect(page.getByTestId('status')).toBeInViewport({ ratio: 1 });
  expect(await fits(page)).toBe(true);
});

test('pyramid: the pyramid, the two piles, Next card and the status line share one screen, move after move', async ({ page }) => {
  await open(page, '#/pyramid');
  const status = page.getByTestId('status');
  await expect(page.locator('.pyr-grid .card')).toHaveCount(28);
  for (const card of await page.locator('.pyr-grid .card').all()) await expect(card).toBeInViewport({ ratio: 1 });
  await page.locator('[data-p="0"]').click(); // the title lies beside the top card, not on it: the tap arrives
  await expect(status).toContainText('still covered');
  const marked = page.locator('.card.hint:not(.sel), .btn.hint'); // of a pair, the card not yet picked up
  for (let n = 0; n < 12; n++) {
    await page.getByRole('button', { name: 'Hint' }).click();
    await expect(status).toContainText(/Hint|possible move/);
    for (const el of [status, page.getByTestId('stock'), page.getByTestId('waste'), page.locator('[data-act=draw]'), page.getByRole('button', { name: 'Undo' })])
      await expect(el).toBeInViewport({ ratio: 1 });
    expect(await fits(page), await status.textContent() ?? '').toBe(true);
    while (await marked.count()) await marked.first().click(); // a King, a pair one card after the other, or the pile
  }
  await expect(page.getByTestId('moves')).toContainText('12');
});

test('every game: ☰ Menu and "How to play" fit the screen, and the menu leads home', async ({ page }) => {
  for (const route of ['#/bridge', '#/spider', '#/pyramid']) {
    await open(page, route);
    await page.getByRole('button', { name: 'Menu' }).click();
    for (const choice of await page.locator('dialog button').all()) await expect(choice).toBeInViewport({ ratio: 1 });
    await page.getByRole('button', { name: 'How to play' }).click();
    await expect(page.locator('dialog h2')).toBeInViewport({ ratio: 1 });
    await expect(page.getByRole('button', { name: 'Got it' })).toBeInViewport({ ratio: 1 });
    await page.getByRole('button', { name: 'Got it' }).click();
    await goHome(page);
    await expect(page.getByTestId('title')).toBeVisible();
  }
});

/** Bridge side by side: where things are, and whether anything the player needs has slipped out of view. */
const bridgeView = (page: Page) =>
  page.evaluate(() => {
    const box = (css: string) => document.querySelector(css)!.getBoundingClientRect();
    const [chat, felt, log] = [box('.chat'), box('.felt'), box('.log')];
    const table = document.querySelector('.felt')!;
    const last = [...document.querySelectorAll('.log .coach')].at(-1)!.getBoundingClientRect();
    const inLog = (el: Element) => el.getBoundingClientRect().top >= log.top - 1 && el.getBoundingClientRect().bottom <= log.bottom + 1;
    return {
      coachLeftOfTable: chat.right <= felt.left && felt.top < 8, // and the table starts at the top of the screen
      pageScrolls: document.documentElement.scrollHeight > innerHeight || document.documentElement.scrollWidth > innerWidth,
      tableScrolls: table.scrollHeight > table.clientHeight + 1,
      latestMessageStartsInView: last.top >= log.top - 1 && last.top < log.bottom - 20,
      answersInView: [...document.querySelectorAll('.options .btn')].every(inLog),
      whatToDoIsLast: [...table.querySelectorAll('.card, .call, .slot')].every(el => el.getBoundingClientRect().bottom <= box('.prompt').top + 1),
    };
  });
const asItShouldBe = { coachLeftOfTable: true, pageScrolls: false, tableScrolls: false, latestMessageStartsInView: true, answersInView: true, whatToDoIsLast: true };

test('bridge: Coach at the left, the table at the right; at every turn what the player has to tap is on screen and nothing needs scrolling', async ({ page }) => {
  test.slow(); // three lessons played card by card
  // dummy's cards and yours (four rows) with questions; defence with a question; a longer auction
  for (const id of ['finesse', 'cover-an-honour', 'respond-new-suit']) {
    await open(page, '#/bridge/' + id);
    const status = page.getByTestId('status');
    for (let n = 0; ; n++) {
      expect(n, 'the lesson finishes').toBeLessThan(150);
      await expect(status).toContainText(/Your turn|Tap |Lesson complete/); // not while a card or a finished trick is pending
      const now = `${id}: ${await status.textContent()}`;
      expect(await bridgeView(page), now).toEqual(asItShouldBe);
      if (now.includes('Lesson complete')) break;
      if (now.includes('Continue')) await page.getByRole('button', { name: 'Continue' }).click();
      else if (now.includes('answer')) await page.locator('[data-act=option]:not([disabled])').first().click();
      else {
        await expect(page.getByTestId('hand-S'), now).toBeInViewport({ ratio: 1 });
        if (now.includes('bid')) for (const call of ['P', '1C', '7N']) await expect(page.locator(`[data-call="${call}"]`), now).toBeInViewport({ ratio: 1 });
        else if (await page.getByTestId('hand-N').count()) await expect(page.getByTestId('hand-N'), now).toBeInViewport({ ratio: 1 });
        const marked = page.locator('.card.hint, .call.hint');
        while (!(await marked.count())) await page.getByRole('button', { name: 'Hint' }).click(); // a nudge first, then the card is marked
        expect((await marked.boundingBox())!.width, 'wide enough to tap').toBeGreaterThanOrEqual(30);
        await marked.click();
      }
    }
    await expect(page.locator('.deal'), id).toBeInViewport({ ratio: 1 }); // the four hands at the end
  }
});

test('bridge: turning the phone changes the layout and keeps the newest message and the calls in view', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 664 });
  await open(page, '#/bridge/count-winners');
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByTestId('status')).toContainText('Your turn to bid');
  await expect(page.locator('body')).toHaveClass(/stacked/); // upright: one conversation, the table its last item
  await page.setViewportSize(side);
  await expect(page.locator('body')).not.toHaveClass(/stacked/);
  await expect.poll(() => bridgeView(page)).toEqual(asItShouldBe);
  for (const el of [page.locator('[data-call="P"]'), page.getByTestId('hand-S')]) await expect(el).toBeInViewport({ ratio: 1 });
  await page.setViewportSize({ width: 390, height: 664 });
  await expect(page.locator('body')).toHaveClass(/stacked/);
  for (const el of [page.locator('[data-call="P"]'), page.getByTestId('hand-S')]) await expect(el).toBeInViewport({ ratio: 1 });
});
