import { expect, open, test } from './fixtures';

test('home shows the three daily games and links to each', async ({ page }) => {
  await open(page);
  await expect(page.getByTestId('title')).toHaveText('Daily Deal');
  for (const [game, heading] of [['bridge', 'Bridge Coach'], ['spider', 'Spider'], ['pyramid', 'Pyramid']]) {
    await expect(page.getByTestId(`tile-${game}`)).toContainText('Not played yet today');
    await page.getByTestId(`tile-${game}`).click();
    await expect(page.locator('.bar h1')).toContainText(heading);
    await page.getByTestId('home').click();
  }
});

test('how-to-play opens in every game and install help opens on home', async ({ page }) => {
  await open(page);
  await page.getByRole('button', { name: 'Put this on your phone' }).click();
  await expect(page.locator('dialog')).toContainText('Add to Home Screen');
  await page.getByRole('button', { name: 'OK' }).click();
  for (const route of ['#/bridge', '#/spider', '#/pyramid']) {
    await open(page, route);
    await page.getByRole('button', { name: 'How to play' }).click();
    await expect(page.locator('dialog')).toBeVisible();
    await page.getByRole('button', { name: 'Got it' }).click();
    await expect(page.locator('dialog')).toHaveCount(0);
  }
});

test('debug mode: off by default; on with five title taps, ?debug=1, or the ` key; day buttons change the daily', async ({ page }) => {
  await open(page, '', { pace: 1 }); // as players have it: five quick taps must not be taken for a shaky double-tap
  await expect(page.getByTestId('debugbar')).toHaveCount(0);
  for (let i = 0; i < 5; i++) await page.getByTestId('title').click();
  await expect(page.getByTestId('debugbar')).toBeVisible();
  await page.getByRole('button', { name: 'Debug off' }).click();
  await expect(page.getByTestId('debugbar')).toHaveCount(0);

  await page.keyboard.press('`');
  await expect(page.getByTestId('debugbar')).toBeVisible();
  await page.keyboard.press('`');
  await expect(page.getByTestId('debugbar')).toHaveCount(0);

  await page.goto('/?debug=1');
  await expect(page.getByTestId('debugbar')).toBeVisible();
  const before = await page.locator('.home header p').textContent();
  await page.getByRole('button', { name: 'Day →' }).click();
  await expect(page.locator('.home header p')).not.toHaveText(before!);
  await page.goto('/?debug=0');
  await expect(page.getByTestId('debugbar')).toHaveCount(0);
  await expect(page.locator('.home header p')).toHaveText(before!); // turning debug off returns to the real date
});

test('the home screen shows the new day when the app is brought back after midnight', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2027-03-01T23:58:00'));
  await open(page);
  await expect(page.locator('.home header p')).toContainText('Daily #425');
  await page.clock.setFixedTime(new Date('2027-03-02T08:00:00'));
  await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange'))); // an installed app is resumed, not reloaded
  await expect(page.locator('.home header p')).toContainText('Daily #426');
});

test('damaged saved data never leaves a blank screen', async ({ page }) => {
  await open(page, '#/bridge/count-winners');
  await page.getByRole('button', { name: 'Continue' }).click(); // a real save for this lesson, to damage below
  const good = await page.evaluate(() => localStorage.getItem('dailydeal.v1')!);
  const save = (state: object) => {
    const d = JSON.parse(good);
    Object.assign(d.saves['bridge:count-winners'].state, state);
    return JSON.stringify(d);
  };
  const damaged = ['{"results":null}', '{"results":{"spider":"x","bridge":7}}', '{"saves":null}', '{"offset":"x"}', '{"offset":1e99}', '[1]', 'not json',
    save({ pos: -3 }), save({ pos: 2.5 }), save({ order: null }), save({ order: ['S2'] })];
  for (const bad of damaged) {
    await page.evaluate(b => localStorage.setItem('dailydeal.v1', b), bad);
    await page.reload(); // the app reads its storage once, when it loads
    for (const [route, testId] of [['#/', 'title'], ['#/lessons', 'lesson-count-winners'], ['#/bridge/count-winners', 'status'], ['#/spider', 'stock'], ['#/pyramid', 'pyramid']]) {
      await page.goto('/' + route);
      await expect(page.getByTestId(testId), `${route} with ${bad.slice(0, 40)}`).toBeVisible();
    }
  }
});
