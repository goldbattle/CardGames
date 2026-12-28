import { choices, deal, dealRow, hint, key, move, runStart, type SCard, type SMove, type Spider } from '../src/spider';
import { expect, goHome, open, test } from './fixtures';

// A short phone: an older iPhone, or any phone with the browser's bars showing. The suite's other sizes are taller.
test.use({ viewport: { width: 375, height: 667 } });

test('bridge: every time the player has to act, the start of Coach\'s latest message and the cards to choose from are on screen', async ({ page }) => {
  await open(page, '#/bridge/count-winners'); // no debug bar: it would push the table down
  const status = page.getByTestId('status');
  for (let n = 0; n < 120; n++) {
    await expect(status).toContainText(/Your turn|Tap |Lesson complete/); // not while a card or a finished trick is pending
    const now = (await status.textContent())!;
    if (now.includes('Lesson complete')) return;
    const starts = await page.evaluate(() => {
      // in one column everything under the title scrolls together: what shows of the conversation is between the title and the table
      const top = document.querySelector('.bridge')!.getBoundingClientRect().top;
      const table = document.querySelector('.felt')!.getBoundingClientRect().top;
      const last = [...document.querySelectorAll('.log .coach')].at(-1)!.getBoundingClientRect();
      return last.top >= top - 1 && last.top < table - 40;
    });
    expect(starts, now).toBe(true);
    if (now.includes('Continue')) await page.getByRole('button', { name: 'Continue' }).click();
    else if (now.includes('answer')) await page.locator('[data-act=option]:not([disabled])').first().click();
    else {
      // nothing the player needs is below the fold: their own cards, and the calls or dummy's cards
      await expect(page.getByTestId('hand-S'), now).toBeInViewport({ ratio: 1 });
      await expect(now.includes('bid') ? page.locator('[data-call="P"]') : page.getByTestId('hand-N'), now).toBeInViewport({ ratio: 1 });
      const marked = page.locator('.card.hint, .call.hint');
      while (!(await marked.count())) await page.getByRole('button', { name: 'Hint' }).click(); // a nudge first, then the card is marked
      await marked.click();
    }
  }
  throw new Error('the lesson did not finish');
});

test('the menu fits the screen, and "How to play" opens at its top, with its button in view', async ({ page }) => {
  for (const route of ['#/bridge', '#/spider', '#/pyramid']) {
    await open(page, route);
    await page.getByRole('button', { name: 'Menu' }).click();
    await expect(page.locator('dialog h2')).toBeInViewport();
    await expect(page.getByRole('button', { name: 'Close' })).toBeInViewport({ ratio: 1 });
    await page.getByRole('button', { name: 'How to play' }).click();
    await expect(page.locator('dialog h2').first()).toBeInViewport();
    await expect(page.getByRole('button', { name: 'Got it' })).toBeInViewport();
    await page.getByRole('button', { name: 'Got it' }).click();
  }
});

test('spider: a long column and the "Here" marker under it fit the screen, also straight after loading', async ({ page }) => {
  const noon = new Date('2027-03-01T12:00:00');
  await page.clock.setFixedTime(noon); // practice deals are named by their start time: a fixed day finds the same deal every run
  // Play the hints of practice deals until a card has several places to go, one of them a column so long it must be
  // squeezed even when its row borrows all the height the other row can spare, while both rows still fit with
  // 16px strips and a marker. Sizes are measured: on a phone held upright the columns stand in two rows of five.
  const probe = await page.context().newPage(); // measured on a page of its own: open() seeds the storage only once
  await open(probe, '#/spider');
  const [ch, total] = await probe.evaluate(() => [document.querySelector<HTMLElement>('.col .card')!.offsetHeight, innerHeight - document.querySelector('.spider')!.getBoundingClientRect().top - 12 - 10]);
  await probe.evaluate(() => localStorage.clear());
  await probe.close();
  // face-down cards show a 6px edge, the folded middle of a run in order 3px (spiderView.ts `tucked`, fit())
  const tuck = (col: SCard[], i: number) => i > 0 && i < col.length - 1 && col[i - 1].up && col[i].up && col[i + 1].up && col[i - 1].r === col[i].r + 1 && col[i].r === col[i + 1].r + 1;
  const need = (col: SCard[], strip: number) => {
    if (!col.length) return 0;
    const downs = col.filter(x => !x.up).length, tucks = col.filter((_, i) => tuck(col, i)).length;
    return downs * 6 + tucks * 3 + (col.length - downs - tucks - 1) * strip + ch;
  };
  const row = (s: Spider, c: number, strip: number) => Math.max(...s.cols.slice(c < 5 ? 0 : 5, c < 5 ? 5 : 10).map(col => need(col, strip)));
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
        if (row(s, 0, 16) + row(s, 5, 16) + 2 * 48 > total - 4) continue;
        const pick = s.cols
          .map((col, c) => ({ c, i: col.length - 1, to: [...choices(s, c, col.length - 1, col.length - runStart(col) > 2).keys()] }))
          .find(t => t.to.length > 1 && t.to.some(c => need(s.cols[c], 30) > total - row(s, c < 5 ? 5 : 0, 16) + 4));
        if (pick) return { seed, steps, pick };
      }
    }
  };
  const { seed, steps, pick } = find();
  await open(page, '#/spider', { save: { spider: { key: 'game', state: { seed, steps } } } });
  const fits = () => page.evaluate(() => document.documentElement.scrollHeight <= innerHeight);
  await expect(page.getByTestId('moves')).not.toContainText(': 0');
  expect(await page.locator('.col[style*="--up"]').count(), 'some column is squeezed: the deal found is the case under test').toBeGreaterThan(0);
  expect(await fits()).toBe(true);
  await page.locator(`[data-c="${pick.c}"][data-i="${pick.i}"]`).click();
  await expect(page.locator('.here')).toHaveCount(pick.to.length);
  for (const here of await page.locator('.here').all()) await expect(here).toBeInViewport({ ratio: 1 });
  expect(await fits()).toBe(true);
});

test('a shaky double-tap on a home tile opens the game and does nothing in it', async ({ page }) => {
  await open(page, '#/pyramid', { pace: 1 });
  const fresh = await page.getByTestId('status').textContent();
  await goHome(page);
  const go = (await page.getByTestId('tile-pyramid').locator('.tile-go').boundingBox())!;
  await page.waitForTimeout(300); // the tap on Home is over
  for (const wait of [120, 0]) {
    await page.mouse.click(go.x + go.width / 2, go.y + go.height / 2);
    await page.waitForTimeout(wait);
  }
  await expect(page.getByTestId('pyramid')).toBeVisible();
  await expect(page.getByTestId('status')).toHaveText(fresh!);
  await expect(page.getByTestId('moves')).toContainText('0');
  await expect(page.locator('.card.sel')).toHaveCount(0);
  await expect(page.getByTestId('welcome')).toBeVisible(); // the second tap did not press anything in the welcome dialog either
  await expect(page.locator('.bar h1')).toContainText('Daily #');
});
