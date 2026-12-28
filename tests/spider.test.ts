import { expect, test } from 'vitest';
import { canDeal, choices, deal, folds, dealRow, hint, key, move, nearWin, runStart, targets, won, type Spider } from '../src/spider';

const up = (...ranks: number[]) => ranks.map(r => ({ r, up: true }));
const table = (...cols: ReturnType<typeof up>[]): Spider => ({
  cols: [...cols, ...Array.from({ length: 10 - cols.length }, () => up(13))],
  stock: [],
  done: 0,
  moves: 0,
});

test('deal: 54 cards on the table, 50 in the stock, only last cards face up, same seed same deal', () => {
  const s = deal('x');
  expect(s.cols.map(c => c.length)).toEqual([6, 6, 6, 6, 5, 5, 5, 5, 5, 5]);
  expect(s.stock.length).toBe(50);
  expect(s.cols.every(c => c.every((card, i) => card.up === (i === c.length - 1)))).toBe(true);
  const all = [...s.cols.flat().map(c => c.r), ...s.stock].sort((a, b) => a - b);
  expect(all).toEqual(Array.from({ length: 104 }, (_, i) => Math.floor(i / 8) + 1));
  expect(key(deal('x'))).toBe(key(s));
  expect(key(deal('y'))).not.toBe(key(s));
});

test('a run moves onto the next rank up, in whole or in part, or to an empty column', () => {
  const s = table(up(9, 7, 6, 5), up(8), up(6), []);
  expect(runStart(s.cols[0])).toBe(1);
  expect(targets(s, 0, 0)).toEqual([]); // 9 is not part of the run
  expect(targets(s, 0, 1)).toEqual([1, 3]); // 7-6-5 onto the 8, or the empty column
  expect(targets(s, 0, 3)).toEqual([2, 3]); // the 5 alone onto the 6
  const n = move(s, 0, 1, 1);
  expect(n.cols[0].map(c => c.r)).toEqual([9]);
  expect(n.cols[1].map(c => c.r)).toEqual([8, 7, 6, 5]);
  expect(n.moves).toBe(1);
  expect(move(s, 0, 0, 1)).toBe(s); // illegal move changes nothing
});

test('moving a whole column into an empty column is not offered', () => {
  const s = table(up(5, 4), []);
  expect(targets(s, 0, 0)).toEqual([]);
  expect(targets(s, 0, 1)).toEqual([1]);
});

test('uncovered cards turn face up; a finished King-to-Ace run is removed', () => {
  const s = table([{ r: 4, up: false }, { r: 1, up: true }], up(13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2));
  const n = move(s, 0, 1, 1);
  expect(n.done).toBe(1);
  expect(n.cols[1]).toEqual([]);
  expect(n.cols[0]).toEqual([{ r: 4, up: true }]);
});

test('dealing needs every column filled, and puts one card on each', () => {
  const s = deal('x');
  const n = dealRow(s);
  expect(n.stock.length).toBe(40);
  expect(n.cols.map(c => c.length)).toEqual([7, 7, 7, 7, 6, 6, 6, 6, 6, 6]);
  const gap: Spider = { ...s, cols: [[], ...s.cols.slice(1)] };
  expect(canDeal(gap)).toBe(false);
  expect(dealRow(gap)).toBe(gap);
});

test('debug near-win position is one move from winning, and the hint finds it', () => {
  const s = nearWin();
  const h = hint(s);
  expect(h).toEqual({ from: 1, index: 0, to: 0 });
  expect(won(move(s, 1, 0, 0))).toBe(true);
});

test('with cards still to deal and empty columns, the hint fills the columns until the deal is allowed', () => {
  const run = (...ranks: number[]) => ranks.map(r => ({ r, up: true }));
  let s: Spider = { cols: [run(12, 11), run(4, 3, 2), run(12), run(8, 7), [], [], [], [], run(8, 7, 6, 5, 4, 3, 2, 1), []], stock: Array(10).fill(5), done: 6, moves: 0 };
  expect(canDeal(s)).toBe(false);
  expect(hint(s)).toEqual({ from: 8, index: 7, to: 4 }); // the Ace of the longest column, to the first empty column
  const seen = new Set([key(s)]);
  for (let n = 0; n < 40 && !canDeal(s); n++) {
    const h = hint(s, seen);
    if (!h || h === 'deal') throw new Error('the hint gave up with columns still empty');
    s = move(s, h.from, h.index, h.to);
    seen.add(key(s));
  }
  expect(canDeal(s)).toBe(true);
  expect(hint(s, seen)).toBe('deal');
});

test('following hints never loops and always ends (20 deals)', () => {
  let wins = 0;
  for (let d = 0; d < 20; d++) {
    let s = deal('auto' + d);
    const seen = new Set([key(s)]);
    for (let n = 0; n < 5000; n++) {
      const h = hint(s, seen);
      if (!h) break;
      s = h === 'deal' ? dealRow(s) : move(s, h.from, h.index, h.to);
      expect(seen.has(key(s))).toBe(false);
      seen.add(key(s));
    }
    expect(hint(s, seen)).toBeNull();
    if (won(s)) wins++;
  }
  console.log(`hint-only autoplay won ${wins}/20 deals`);
});

test('a folded run goes wherever part of it fits, and the destination picks the card', () => {
  const up = (...rs: number[]) => rs.map(r => ({ r, up: true }));
  const s: Spider = { cols: [up(13, 12, 11, 10, 9), up(11), up(13), [], ...Array.from({ length: 6 }, () => up(1))], stock: [], done: 0, moves: 0 };
  // one card at a time: only the 9 is offered, and only to the empty column
  expect([...choices(s, 0, 4)]).toEqual([[3, 4]]);
  // the whole run: the 10 onto the J, the Q onto the K, and the empty column takes the tapped card
  expect([...choices(s, 0, 4, true)].sort()).toEqual([[1, 3], [2, 1], [3, 4]]);
  expect([...choices(s, 0, 1, true)].sort()).toEqual([[1, 3], [2, 1], [3, 1]]);
});

test('a phone folds only the middle of a run in order when that middle is more than two cards', () => {
  const up = (...rs: number[]) => rs.map(r => ({ r, up: true }));
  expect(folds(up(11, 10, 9))).toEqual([false, false, false]);
  expect(folds(up(12, 11, 10, 9))).toEqual([false, false, false, false]);
  expect(folds(up(13, 12, 11, 10, 9))).toEqual([false, true, true, true, false]);
  // a face-down card or a break in the order starts a new run
  expect(folds([{ r: 12, up: false }, ...up(11, 10, 9, 8, 3, 7, 6, 5, 4, 3)])).toEqual([false, false, false, false, false, false, false, true, true, true, false]); // 11-10-9-8 stays open
});

// The app calls a game lost when the hint has nothing left to suggest (spiderView.ts hopeless()). The hint is no solver,
// so this checks its judgement where it matters: a search of every legal move from there finds no win either.
test('where the hint gives up, the game is lost for real: trying every move from there wins none of them (60 daily games)', () => {
  const same = (s: Spider) => s.cols.map(c => c.map(x => (x.up ? x.r : -x.r)).join(',')).sort().join('|') + '#' + s.stock.length; // columns in any order
  const winnable = (from: Spider) => {
    const seen = new Set<string>();
    for (const todo = [from]; todo.length; ) {
      const s = todo.pop()!;
      if (won(s)) return true;
      if (seen.has(same(s))) continue;
      seen.add(same(s));
      expect(seen.size, 'the search stays small').toBeLessThan(50_000);
      if (canDeal(s)) todo.push(dealRow(s));
      s.cols.forEach((col, c) => {
        for (let i = runStart(col); i < col.length; i++) for (const d of targets(s, c, i)) todo.push(move(s, c, i, d));
      });
    }
    return false;
  };
  let [solved, gaveUp] = [0, 0];
  for (const d = new Date('2027-03-01T12:00:00Z'); solved + gaveUp < 60; d.setUTCDate(d.getUTCDate() + 1)) {
    const states = [deal('spider:' + d.toISOString().slice(0, 10))];
    for (let s = states[0]; ; s = states[states.length - 1]) {
      if (won(s)) {
        solved++;
        break;
      }
      const h = hint(s, new Set(states.map(key)));
      if (!h) {
        gaveUp++;
        expect(winnable(s), d.toISOString().slice(0, 10)).toBe(false);
        break;
      }
      states.push(h === 'deal' ? dealRow(s) : move(s, h.from, h.index, h.to));
    }
  }
  expect(gaveUp, 'some of the sixty are lost: the case under test').toBeGreaterThan(5);
});
