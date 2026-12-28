import { expect, goHome, open, pastWelcome, test } from './fixtures';

test('home shows the four daily games and links to each', async ({ page }) => {
  await open(page);
  await expect(page.getByTestId('title')).toHaveText('Daily Deal');
  await expect(page.getByTestId('today')).toContainText('Today’s four games are waiting');
  await expect(page.getByTestId('today').locator('.tick')).toHaveCount(4); // one for each game
  await expect(page.locator('.home a, .home button')).toHaveCount(5); // the four games and the stats: nothing else to tap
  for (const picture of await page.locator('.tile-art').all()) await expect(picture).toBeInViewport({ ratio: 1 }); // the games' pictures
  for (const [game, heading] of [['bridge', 'Bridge Coach'], ['spider', 'Spider'], ['pyramid', 'Pyramid']]) {
    await expect(page.getByTestId(`tile-${game}`)).toContainText('Not played yet today');
    await page.getByTestId(`tile-${game}`).click();
    await expect(page.locator('.bar h1')).toContainText(heading);
    await expect(page.getByTestId('welcome')).toHaveCount(game === 'bridge' ? 0 : 1); // the solitaire games say first what the goal is
    await pastWelcome(page);
    await goHome(page);
  }
});

test('the games stand in their order: Spider, Pyramid, Bridge Coach, and last Mahjong Coach, marked Beta; two by two on a desktop', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await open(page);
  const tiles = page.locator('.tile[data-testid^="tile-"]');
  await expect(tiles.locator('.tile-text > b')).toHaveText(['Spider', 'Pyramid', 'Bridge Coach', 'Mahjong Coach']);
  await expect(page.locator('.tile .beta')).toHaveCount(1);
  await expect(page.getByTestId('tile-mahjong').locator('.beta')).toHaveText('Beta');
  const [a, b, c, d] = await Promise.all((await tiles.all()).map(async t => (await t.boundingBox())!));
  expect([Math.round(b.y), Math.round(d.y), Math.round(c.x), Math.round(d.x)]).toEqual([Math.round(a.y), Math.round(c.y), Math.round(a.x), Math.round(b.x)]); // two rows of two
  expect(b.x > a.x && c.y > a.y).toBe(true);
  expect([b.width, c.width, d.width].map(Math.round)).toEqual(Array(3).fill(Math.round(a.width)));
  // each a card with its picture on top, about as tall as it is wide, and no "Play" on it: the whole card is the button
  for (const t of [a, b, c, d]) expect(t.height / t.width).toBeGreaterThan(0.8);
  const art = (await page.getByTestId('tile-spider').locator('.tile-art').boundingBox())!;
  expect(art.y + art.height).toBeLessThan((await page.getByTestId('tile-spider').locator('.tile-text').boundingBox())!.y);
  for (const go of await page.locator('.tile .tile-go').all()) await expect(go).toBeHidden();
  for (const id of ['title', 'today', 'tile-spider', 'tile-pyramid', 'tile-bridge', 'tile-mahjong']) await expect(page.getByTestId(id), id).toBeInViewport({ ratio: 1 }); // the stats follow under them
  await page.getByTestId('tile-mahjong').click();
  await expect(page.locator('.bar h1')).toContainText('Mahjong Coach');
});

test.describe('on a small phone (360×635: an Android phone with the browser\'s bars showing)', () => {
  test.use({ viewport: { width: 360, height: 635 } });
  const firstScreen = ['title', 'today', 'tile-spider', 'tile-pyramid', 'tile-bridge', 'tile-mahjong'];

  test('the title, today\'s line and all the games are on the first screen; a tile is one big button with no "Play" on it', async ({ page }) => {
    await open(page);
    for (const id of firstScreen) await expect(page.getByTestId(id), id).toBeInViewport({ ratio: 1 });
    await expect(page.locator('.tile .tile-go')).toHaveCount(4); // the arrow that says "this opens"
    for (const word of await page.locator('.tile-go span').all()) await expect(word).toBeHidden(); // …without the word
    await expect(page.getByTestId('stats')).toContainText('your streak starts here'); // nothing finished yet: no zeros, no NaN%
    await expect(page.getByTestId('stats').locator('.tick')).toHaveCount(0);
    await page.getByTestId('stats').click();
    await expect(page.locator('.bar h1')).toContainText('Your stats');
    await expect(page.locator('.lessons')).toContainText('Nothing to show yet');
    await expect(page.locator('.lessons')).not.toContainText(/NaN|%/);
  });

  test('stats: streaks, days played, completion and scores come from the results already stored', async ({ page }) => {
    await page.clock.setFixedTime(new Date('2027-03-10T10:00:00'));
    await open(page, '', {
      results: {
        bridge: { '2027-03-03': 3, '2027-03-04': 2, '2027-03-08': 3, '2027-03-09': 2 },
        spider: { '2027-03-04': 120, '2027-03-09': 100 },
        'spider.stars': { '2027-03-09': 3 }, // the 4th was solved before stars were kept: it counts as one
        pyramid: { '2027-03-04': 40 },
        mahjong: { '2027-03-04': 3 }, // its three questions, all answered
        'mahjong.stars': { '2027-03-04': 2 },
        lesson: { 'count-winners': 3 }, // stars kept per lesson, not per day: not part of the daily numbers
      },
    });
    // nothing played yet on the 10th: the run of the 8th and 9th still stands
    await expect(page.getByTestId('tile-bridge')).toContainText('Not played yet today · 2 days in a row');
    for (const id of firstScreen) await expect(page.getByTestId(id), id).toBeInViewport({ ratio: 1 }); // also with the longer lines
    const stats = page.getByTestId('stats');
    await expect(stats).toContainText('2 days in a row');
    await expect(stats).toContainText('4 days played'); // the 3rd, 4th, 8th and 9th
    await expect(stats.locator('.tick')).toHaveText(['4', '', '', '', '1', '2', '']); // the 4th … the 10th
    await expect(stats.locator('.tick.on')).toHaveCount(1); // gold: the 4th, with all four played
    await stats.click();

    // one fact to a line: what it is, and the number
    const rows = (id: string) => page.getByTestId(id).locator('.rows dd');
    await expect(page.getByTestId('stats-all').locator('.rows dt')).toHaveText(['Days played', 'Days in a row now', 'Longest run of days', 'Days with every game played']);
    await expect(rows('stats-all')).toHaveText(['4', '2', '2', '1']);
    await expect(page.getByTestId('stats-spider').locator('.rows dt')).toHaveText(['Today', 'Days played', 'Days in a row now', 'Average stars', 'Fewest moves']);
    await expect(rows('stats-bridge')).toHaveText(['Not played yet', '4', '2', '2.5 of 3']);
    await expect(rows('stats-spider')).toHaveText(['Not played yet', '2', '1', '2.0 of 3', '100']);
    await expect(rows('stats-pyramid')).toHaveText(['Not played yet', '1', '0', '1.0 of 3', '40']);
    await expect(rows('stats-mahjong')).toHaveText(['Not played yet', '1', '0', '2.0 of 3']); // scored as the others; it has no moves to count
    await expect(page.getByTestId('stats-mahjong').locator('.beta')).toHaveText('Beta');
    await expect(page.locator('.lessons .panel small:not(.week small)')).toHaveCount(0); // no small print on this screen
    await page.getByTestId('home').click();
    await expect(page.getByTestId('title')).toBeVisible();
  });
});

test('☰ Menu in every game holds what is seldom needed: how to play, restart, and in bridge the list of lessons', async ({ page }) => {
  for (const route of ['#/bridge', '#/spider', '#/pyramid', '#/mahjong']) {
    await open(page, route);
    await page.getByRole('button', { name: 'Menu' }).click();
    await expect(page.getByRole('button', { name: 'Restart' })).toBeDisabled(); // nothing to restart yet
    await page.getByRole('button', { name: 'How to play' }).click();
    await expect(page.locator('dialog')).toContainText('Got it');
    await page.getByRole('button', { name: 'Got it' }).click();
    await expect(page.locator('dialog')).toHaveCount(0);
    await page.getByRole('button', { name: 'Menu' }).click();
    await page.getByRole('button', { name: 'Close' }).click();
    await expect(page.locator('dialog')).toHaveCount(0);
    await expect(page.locator('.bar h1')).toBeVisible(); // still on the game
  }
  await open(page, '#/bridge');
  await page.getByRole('button', { name: 'Menu' }).click();
  await page.getByRole('button', { name: 'All bridge lessons' }).click();
  await expect(page.locator('.bar h1')).toContainText('0 of 20 finished');
  await page.getByTestId('lesson-hold-up').click();
  await expect(page.locator('.bar h1')).toContainText('Bridge Coach');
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
    for (const [route, testId] of [['#/', 'title'], ['#/lessons', 'lesson-count-winners'], ['#/bridge/count-winners', 'status'], ['#/spider', 'stock'], ['#/pyramid', 'pyramid'], ['#/mahjong', 'mj-log']]) {
      await page.goto('/' + route);
      await expect(page.getByTestId(testId), `${route} with ${bad.slice(0, 40)}`).toBeVisible();
    }
  }
});
