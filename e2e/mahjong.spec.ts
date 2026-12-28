import type { Page } from '@playwright/test';
import { questions } from '../src/mahjong/puzzles';
import { expect, open, test } from './fixtures';

const day = (n = 0) => {
  const d = new Date('2027-03-10T10:00:00');
  d.setDate(d.getDate() + n);
  return d;
};
const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
/** The three questions of a day, worked out here as the app does it: the tests know the right answers. */
const asked = (n = 0) => questions('mahjong:' + iso(day(n)));
const option = (page: Page, k: number) => page.getByTestId('mj-options').locator('.btn').nth(k);
const next = (page: Page) => page.getByRole('button', { name: 'Next question' }).click();

test('three questions a day: one tap answers, Coach explains, the stars reach the home screen; the beta is not yet one of the day\'s three', async ({ page }) => {
  await page.clock.setFixedTime(day());
  const qs = asked();
  await open(page, '#/mahjong');
  await expect(page.locator('.bar h1')).toContainText('Mahjong Coach');
  await expect(page.locator('.bar h1 .beta')).toHaveText('Beta');
  const log = page.getByTestId('mj-log');
  await expect(page.getByTestId('mj-q')).toContainText('Question 1 of 3');
  await expect(page.getByTestId('mj-options').locator('.btn')).toHaveCount(qs[0].options.length);

  const wrong = (qs[0].answer + 1) % qs[0].options.length;
  await option(page, wrong).click(); // a wrong answer is struck out, and Coach asks for another try without giving the answer away
  await expect(log.locator('.msg.coach').last()).toContainText('Not quite. Have another look and try again');
  await expect(log).not.toContainText(qs[0].why.replace(/\*\*/g, '').slice(0, 40));
  await expect(option(page, wrong)).toBeDisabled();
  await expect(option(page, wrong)).toHaveClass(/\bno\b/);
  await option(page, qs[0].answer).click(); // right at the second try: explained, but no star
  await expect(log.locator('.msg.coach').last()).toContainText('Right.');
  await expect(page.getByTestId('mj-options')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Hint' })).toBeDisabled(); // as in Bridge Coach, Hint is greyed out when there is nothing to answer
  await next(page);

  await expect(page.getByTestId('mj-q')).toContainText('Question 2 of 3');
  await page.getByRole('button', { name: 'Hint' }).click(); // a nudge, free
  await expect(log.locator('.msg.coach').last()).toContainText('Hint. ' + qs[1].hint.replace(/\*\*/g, ''));
  await expect(page.getByRole('button', { name: 'Hint' })).toBeDisabled(); // one nudge a question
  await option(page, qs[1].answer).click();
  await expect(log.locator('.msg.coach').last()).toContainText('Right.');
  await next(page);
  await option(page, qs[2].answer).click();

  await expect(page.getByTestId('mj-stars')).toHaveText('★★☆');
  await expect(page.locator('dialog')).toContainText('two right at the first try ← you');
  await page.locator('dialog').getByRole('button', { name: 'Home' }).click();
  const tile = page.getByTestId('tile-mahjong');
  await expect(tile).toContainText('✓ Done today — ★★☆');
  await expect(tile.locator('.beta')).toBeVisible(); // still marked, also when done
  await expect(page.getByTestId('today')).toContainText('1 of 4 done today'); // the beta is scored as the other games are
  await expect(page.getByTestId('today').locator('.tick')).toHaveText(['', '', '', '✓']);

  await tile.click(); // the finished day is shown as it was left; a better try replaces it
  await expect(log).toContainText('2 of 3 right');
  await page.getByTestId('actions').getByRole('button', { name: 'Play again' }).click();
  for (const [i, q] of qs.entries()) {
    await option(page, q.answer).click();
    if (i < 2) await next(page);
  }
  await expect(page.getByTestId('mj-stars')).toHaveText('★★★');
  await page.locator('dialog').getByRole('button', { name: 'Home' }).click();
  await expect(tile).toContainText('✓ Done today — ★★★');
});

test('the day\'s answers are kept when the app is closed; Restart and practice questions are in the Menu; debug answers for you', async ({ page }) => {
  await page.clock.setFixedTime(day());
  const qs = asked();
  await open(page, '#/mahjong', { debug: true });
  await option(page, qs[0].answer).click();
  await page.reload();
  await expect(page.getByTestId('mj-log')).toContainText('Right.');
  await expect(page.getByTestId('mj-q')).toContainText('Question 2 of 3');

  await page.getByRole('button', { name: 'Menu' }).click();
  await page.getByRole('button', { name: 'Restart' }).click();
  await page.getByRole('button', { name: 'Start again' }).click();
  await expect(page.getByTestId('mj-q')).toContainText('Question 1 of 3');
  await expect(page.getByTestId('mj-log').locator('.msg.you')).toHaveCount(0);

  await page.getByRole('button', { name: 'Menu' }).click();
  await page.getByRole('button', { name: 'Practice questions' }).click();
  await expect(page.locator('.bar')).toContainText('Practice questions');
  for (let i = 0; i < 5; i++) await page.getByRole('button', { name: 'Answer it for me' }).click(); // answer, next, answer, next, answer
  await expect(page.getByTestId('mj-stars')).toHaveText('★★★');
  await expect(page.locator('dialog')).toContainText('do not count');
  await page.locator('dialog').getByRole('button', { name: 'Home' }).click();
  await expect(page.getByTestId('tile-mahjong')).toContainText('Played today, not finished'); // the day's first answer counted, the practice did not
});

test('a damaged save is passed over: the day starts at its first question', async ({ page }) => {
  await page.clock.setFixedTime(day());
  await open(page, '#/mahjong', { save: { mahjong: { key: 'mahjong:' + iso(day()), state: { picked: [9, 'x'], hinted: null } } } });
  await expect(page.getByTestId('mj-q')).toContainText('Question 1 of 3');
  await expect(page.getByTestId('mj-log').locator('.msg.you')).toHaveCount(0);
});

for (const [name, size] of [['a small phone (360×635)', { width: 360, height: 635 }], ['a phone on its side (667×330)', { width: 667, height: 330 }]] as const)
  test(`on ${name} every kind of question shows its question and answers without scrolling, and its tiles are in view`, async ({ page }) => {
    await page.setViewportSize(size);
    const seen = new Set<string>();
    for (let n = 0; seen.size < 9; n++) {
      const qs = asked(n);
      if (qs.every(q => seen.has(q.kind))) continue;
      await page.clock.setFixedTime(day(n));
      await (seen.size ? page.reload() : open(page, '#/mahjong'));
      for (const [i, q] of qs.entries()) {
        seen.add(q.kind);
        await expect(page.getByTestId('mj-q')).toContainText(`Question ${i + 1} of 3`);
        await expect(page.getByTestId('mj-q'), q.kind).toBeInViewport({ ratio: 1 });
        for (const b of await page.getByTestId('mj-options').locator('.btn').all()) await expect(b, q.kind).toBeInViewport({ ratio: 1 });
        const wrong = await page.evaluate(async upright => {
          await Promise.all(document.getAnimations().map(a => a.finished)); // new messages slide in: measure where they come to rest
          const out: string[] = [];
          const box = (el: Element) => el.getBoundingClientRect();
          if (document.documentElement.scrollHeight > innerHeight || document.documentElement.scrollWidth > innerWidth) out.push('the page scrolls');
          // laid out as Bridge Coach: the question and its answers are in the chat, the tiles on the table
          const rows = [...document.querySelectorAll('.mj-felt .mj-row')];
          for (const r of rows) if (r.scrollWidth > r.clientWidth) out.push('tiles reach past their card');
          for (const line of document.querySelectorAll('.mj-opt .mj-line')) if (box(line).right > box(line.closest('.btn')!).right - 4) out.push('a line of the card reaches past its button');
          const view = box(document.querySelector('.felt')!);
          const top = Math.max(0, view.top), bottom = Math.min(innerHeight, view.bottom);
          for (const r of rows) if (box(r).top < top - 1 || box(r).bottom > bottom + 1) out.push(`"${r.querySelector('small')!.textContent}" is not in view${upright ? '' : ' (sideways)'}`);
          return out;
        }, size.height > size.width);
        expect(wrong, `${q.kind}, day ${n}`).toEqual([]);
        await option(page, q.answer).click();
        if (i < 2) await next(page);
      }
      await expect(page.getByTestId('mj-stars')).toBeVisible();
    }
  });

test('Coach talks at a reading pace, as in Bridge Coach: the answers wait until Coach is done, and a tap on the conversation hurries it', async ({ page }) => {
  await page.clock.setFixedTime(day());
  const qs = asked();
  await open(page, '#/mahjong', { pace: 1 });
  await expect(page.getByTestId('typing')).toBeVisible();
  await expect(page.getByTestId('mj-options')).toHaveCount(0);
  await page.getByTestId('mj-log').click();
  await expect(page.getByTestId('typing')).toHaveCount(0);
  await expect(page.getByTestId('mj-options').locator('.btn')).toHaveCount(qs[0].options.length);
  await page.waitForTimeout(300); // at a real pace a second tap straight after the first is ignored
  await option(page, qs[0].answer).click();
  await expect(page.getByTestId('mj-log').locator('.msg.you')).toHaveCount(1); // your answer shows at once, Coach's reply is typed
  await expect(page.getByTestId('typing')).toBeVisible();
  await expect(page.getByTestId('mj-log')).toContainText('Right.', { timeout: 5000 });
});

test('all Mahjong lessons are listed as the bridge lessons are; a lesson is three questions of one kind, and its stars show in the list', async ({ page }) => {
  await open(page, '#/mahjong', { debug: true });
  await page.getByRole('button', { name: 'Menu' }).click();
  await page.getByRole('button', { name: 'All Mahjong lessons' }).click();
  await expect(page.locator('.lessons h3')).toHaveText(['Your rack', 'The rules of play', 'The other players']);
  await expect(page.locator('.lessons .row')).toHaveCount(9);
  await expect(page.getByTestId('mjlesson-joker')).toContainText('never in a pair');
  await page.getByTestId('mjlesson-joker').click();
  await expect(page.locator('.bar')).toContainText('Lesson: Where a Joker can go');
  await expect(page.getByTestId('mj-log')).toContainText('Where a Joker can go. A Joker stands in');
  for (let i = 0; i < 5; i++) await page.getByRole('button', { name: 'Answer it for me' }).click(); // answer, next, answer, next, answer
  await expect(page.getByTestId('mj-stars')).toHaveText('★★★');
  await expect(page.locator('dialog')).toContainText('Your best stars for each lesson are kept');
  await page.locator('dialog').getByRole('button', { name: 'Next lesson' }).click();
  await expect(page.locator('.bar')).toContainText('Lesson: Winning a Joker back');
  await page.goto('/#/mahjong/lessons');
  await expect(page.getByTestId('mjlesson-joker').locator('.stars')).toHaveText('★★★');
  await expect(page.locator('.bar small')).toContainText('1 of 9 played');
});

test('a wide screen splits as Bridge Coach does: the conversation with the question and its answers at the left, the tiles on the table at the right, your rack at its foot', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await open(page, '#/mahjong/living');
  const table = page.getByTestId('mj-table');
  await expect(table.locator('.mj-me')).toContainText('Your rack');
  await expect(table.locator('.mj-mid')).toContainText('Thrown so far');
  await expect(page.getByTestId('mj-log').locator('.msg.coach').last()).toHaveAttribute('data-testid', 'mj-q'); // the question is Coach's last word
  await expect(page.getByTestId('mj-log').locator('.mt')).toHaveCount(0); // its tiles are on the table, not in the conversation
  await expect(page.getByTestId('mj-log').getByTestId('mj-options')).toBeVisible(); // answered in the chat, as in Bridge Coach
  const [chat, felt, menu, rack, prompt] = await Promise.all(
    [page.locator('.chat'), table, page.getByRole('button', { name: 'Menu' }), table.locator('.mj-me'), table.locator('.prompt')].map(l => l.boundingBox()),
  );
  expect(chat!.x + chat!.width).toBeLessThanOrEqual(felt!.x);
  expect(menu!.x + menu!.width).toBeGreaterThan(1200); // top right, as in Bridge Coach
  expect((await page.getByRole('button', { name: 'Hint' }).boundingBox())!.y).toBeLessThan(menu!.y + menu!.height); // Hint beside it
  expect(prompt!.y + prompt!.height).toBeLessThanOrEqual(rack!.y + 1); // what to do, just over the rack
  expect(await table.locator('.mj-me .mt').first().evaluate(t => t.getBoundingClientRect().width)).toBeGreaterThan(70); // big tiles where there is room
});
