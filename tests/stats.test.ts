import { expect, test } from 'vitest';
import { endedLost, finished, lost, played, result, solved, stars, stats, untilTomorrow } from '../src/store';

const TODAY = '2027-03-10';
const game = (s: ReturnType<typeof stats>, name: string) => s.games.find(g => g.game === name)!;

test('no results yet: everything is zero, never NaN', () => {
  const s = stats(TODAY, {});
  expect(s).toMatchObject({ played: 0, perfect: 0, streak: 0, longest: 0 });
  expect(s.week.map(d => d.done)).toEqual([0, 0, 0, 0, 0, 0, 0]);
  expect(s.week.at(-1)!.date).toBe(TODAY); // today is last
  expect(s.week[0].date).toBe('2027-03-04');
  for (const g of s.games) expect(g).toMatchObject({ done: 0, streak: 0, longest: 0, rate: 0, average: 0 });
});

test('a gap breaks a streak; the longest run is kept; today not played yet still counts through yesterday', () => {
  // 1st–4th (four in a row), a gap on the 5th and 6th, then 7th–9th; nothing yet on the 10th
  const days = ['01', '02', '03', '04', '07', '08', '09'];
  const bridge = Object.fromEntries(days.map(d => ['2027-03-' + d, 3]));
  const s = stats(TODAY, { bridge });
  expect(game(s, 'bridge')).toMatchObject({ done: 7, streak: 3, longest: 4 });
  expect(s).toMatchObject({ played: 7, streak: 3, longest: 4, perfect: 0 });
  // played today as well: the run grows; missed yesterday too: it is over
  expect(game(stats(TODAY, { bridge: { ...bridge, [TODAY]: 1 } }), 'bridge').streak).toBe(4);
  expect(game(stats('2027-03-11', { bridge }), 'bridge')).toMatchObject({ streak: 0, longest: 4 });
});

test('completion rate counts from the first day done to today; scores are averaged', () => {
  const s = stats(TODAY, { bridge: { '2027-03-03': 3, '2027-03-04': 2, '2027-03-08': 3, '2027-03-09': 2 }, spider: { '2027-03-09': 100, [TODAY]: 120 } });
  expect(game(s, 'bridge')).toMatchObject({ done: 4, rate: 4 / 8, average: 2.5, scores: [3, 2, 3, 2] }); // 3rd…10th is eight days
  expect(game(s, 'spider')).toMatchObject({ done: 2, rate: 1, average: 110, lowest: 100, streak: 2 });
  expect(game(s, 'pyramid')).toMatchObject({ done: 0, rate: 0 });
});

test('all games together: days with any game, days with every game there was, and the last seven days', () => {
  const s = stats(TODAY, {
    bridge: { '2026-12-20': 3, '2027-03-04': 3, '2027-03-08': 3, '2027-03-09': 3 },
    spider: { '2026-12-20': 90, '2027-03-04': 120, '2027-03-09': 100 },
    pyramid: { '2026-12-20': 40, '2027-03-04': 40, '2027-02-20': 44 },
    mahjong: { '2027-03-04': 3 }, // its three questions answered: scored as the other games are
    'mahjong.stars': { '2027-03-04': 2, '2027-03-09': 0 }, // the 9th: begun, not finished
  });
  // 20 Dec (three games: all there were before Mahjong Coach), 20 Feb, the 4th (all four), the 8th, the 9th (three of four)
  expect(s).toMatchObject({ played: 5, perfect: 2, streak: 2, longest: 2 });
  expect(s.week.map(d => d.done)).toEqual([4, 0, 0, 0, 1, 3, 0]);
  expect(s.week.every(d => d.of === 4)).toBe(true);
  expect(game(s, 'mahjong')).toMatchObject({ done: 2, stars: [2, 0], scores: [3] });
});

test('lesson stars (kept by lesson, not by day), days still to come and damaged scores are left out', () => {
  const s = stats(TODAY, {
    lesson: { 'count-winners': 3, '2027-03-10': 3 },
    bridge: { '2027-03-11': 3, 'not-a-date': 2 }, // the debug day buttons can leave results in the future
    spider: { [TODAY]: 'x' as unknown as number },
  });
  expect(s).toMatchObject({ played: 0, streak: 0, longest: 0 });
  expect(s.games.map(g => g.done)).toEqual([0, 0, 0, 0]);
});

test('stars: bridge keeps them as its result, Spider and Pyramid beside their moves', () => {
  const s = stats(TODAY, {
    bridge: { [TODAY]: 2 },
    spider: { '2027-03-09': 100, [TODAY]: 120 },
    'spider.stars': { [TODAY]: 3 }, // the 9th was solved before stars were kept: it counts as one
    pyramid: { '2027-03-09': 40 },
  });
  expect(game(s, 'spider')).toMatchObject({ done: 2, stars: [1, 3], scores: [100, 120] });
  expect(game(s, 'bridge').stars).toEqual([2]);
  expect(s.played).toBe(2); // the stars' own entries are not more games
});

test('a solitaire daily keeps the best try of the day', () => {
  solved('spider', '2027-03-10', 120, 0);
  expect(stars('pyramid', '2027-03-10')).toBeUndefined(); // not played is not the same as no star
  expect(stars('spider', '2027-03-10')).toBe(0); // solved for no star is a result all the same
  solved('spider', '2027-03-10', 90, 2);
  solved('spider', '2027-03-10', 130, 1);
  expect(result('spider', '2027-03-10')).toBe(90);
  expect(stars('spider', '2027-03-10')).toBe(2);
});

test('a game begun counts as played — for the streak — with no stars; played to its end it is done: lost with one star, or solved', () => {
  played('pyramid', '2027-03-10');
  expect(stars('pyramid', '2027-03-10')).toBe(0);
  expect([finished('pyramid', '2027-03-10'), endedLost('pyramid', '2027-03-10')]).toEqual([false, false]);
  lost('pyramid', '2027-03-10');
  expect(stars('pyramid', '2027-03-10')).toBe(1);
  expect([finished('pyramid', '2027-03-10'), endedLost('pyramid', '2027-03-10')]).toEqual([true, true]);
  solved('pyramid', '2027-03-10', 40, 3);
  lost('pyramid', '2027-03-10'); // a later try that fails takes nothing away
  played('pyramid', '2027-03-10');
  expect(stars('pyramid', '2027-03-10')).toBe(3);
  expect([finished('pyramid', '2027-03-10'), endedLost('pyramid', '2027-03-10')]).toEqual([true, false]);
  played('bridge', '2027-03-10'); // bridge keeps its stars as the result: none yet is a 0 there
  expect(result('bridge', '2027-03-10')).toBe(0);
  expect(finished('bridge', '2027-03-10')).toBe(false);

  // in the numbers: the 9th and 10th were only begun, the 8th was solved — three days in a row all the same
  const s = stats(TODAY, { spider: { '2027-03-08': 100 }, 'spider.stars': { '2027-03-08': 2, '2027-03-09': 0, [TODAY]: 1 }, bridge: { [TODAY]: 0 } });
  expect(game(s, 'spider')).toMatchObject({ done: 3, streak: 3, stars: [2, 0, 1], scores: [100], lowest: 100 });
  expect(game(s, 'bridge')).toMatchObject({ done: 1, streak: 1, stars: [0], scores: [] });
  expect(s).toMatchObject({ played: 3, streak: 3 });
  expect(s.week.map(d => d.done)).toEqual([0, 0, 0, 0, 1, 1, 2]);
});

test('the countdown to the next deals is in hours and minutes', () => {
  expect(untilTomorrow(new Date('2027-03-10T18:48:00'))).toBe('5 h 12 min');
  expect(untilTomorrow(new Date('2027-03-10T23:59:20'))).toBe('1 min');
  expect(untilTomorrow(new Date('2027-03-10T00:00:00'))).toBe('24 h 0 min');
});
