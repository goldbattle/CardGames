import { expect, test } from 'vitest';
import { apply, canDraw, canRemove, cardAt, covered, dailySeed, deal, draw, hint, remove, rowOf, solve, stuck, type Pyramid, value, winnableSeed, won } from '../src/pyramid';

// cards by value: index v-1 is a spade of value v
const v = (n: number) => n - 1;
const empty = (): Pyramid => ({ pyr: Array(28).fill(null), stock: [], waste: [], pass: 1, moves: 0 });

test('deal: 28 in the pyramid, 24 in the stock, all 52 distinct', () => {
  const s = deal('x');
  expect(s.pyr.length).toBe(28);
  expect(s.stock.length).toBe(24);
  expect(new Set([...s.pyr, ...s.stock]).size).toBe(52);
  expect(deal('x')).toEqual(s);
});

test('values and geometry', () => {
  expect([0, 10, 11, 12, 13, 25].map(value)).toEqual([1, 11, 12, 13, 1, 13]);
  expect([0, 1, 2, 3, 5, 6, 20, 21, 27].map(rowOf)).toEqual([0, 1, 1, 2, 2, 3, 5, 6, 6]);
  const s = deal('x');
  expect(covered(s, 0)).toBe(true);
  expect(covered(s, 27)).toBe(false);
  const open = { ...s, pyr: s.pyr.map((c, i) => (i === 1 || i === 2 ? null : c)) };
  expect(covered(open, 0)).toBe(false); // both cards on top of the apex are gone
});

test('pairs that make 13 are removed; a King goes alone; covered cards are not free', () => {
  const s = empty();
  s.pyr[21] = v(6);
  s.pyr[22] = v(7);
  s.pyr[23] = v(13);
  s.pyr[15] = v(1); // covered by slots 21 and 22
  s.stock = [v(12)];
  s.waste = [v(9), v(1)];
  expect(cardAt(s, 15)).toBeNull();
  expect(canRemove(s, 21, 22)).toBe(true);
  expect(canRemove(s, 21, 23)).toBe(false);
  expect(canRemove(s, 23)).toBe(true);
  expect(canRemove(s, 21)).toBe(false);
  expect(canRemove(s, 'stock', 'waste')).toBe(true); // Q + A
  expect(canRemove(s, 15, 'stock')).toBe(false); // the Ace is covered
  const n = remove(s, 21, 22);
  expect(n.pyr[21]).toBeNull();
  expect(n.moves).toBe(1);
  expect(canRemove(n, 15, 'stock')).toBe(true); // now it is free
  expect(remove(s, 21, 23)).toBe(s);
  expect(remove(s, 'stock', 'waste').waste).toEqual([v(9)]);
});

test('drawing moves the stock card to the waste; three passes through the stock', () => {
  let s = empty();
  s.pyr[27] = v(5);
  s.stock = [v(2), v(3)]; // 3 is on top
  s = draw(s);
  expect(s.waste).toEqual([v(3)]);
  s = draw(s);
  expect(s.stock).toEqual([]);
  s = draw(s); // turn over: same order again
  expect([s.stock, s.waste, s.pass]).toEqual([[v(2), v(3)], [], 2]);
  s = draw(draw(draw(s)));
  expect(s.pass).toBe(3);
  s = draw(draw(s));
  expect(canDraw(s)).toBe(false);
  expect(stuck(s)).toBe(true);
  expect(hint(s)).toBe('lost');
});

test('the solver wins the next 30 daily deals through the public rules', () => {
  const t0 = Date.now();
  for (let d = 1; d <= 30; d++) {
    const date = `2027-01-${String(d).padStart(2, '0')}`;
    const seed = dailySeed(date);
    expect(dailySeed(date)).toBe(seed);
    let s = deal(seed);
    const line = solve(s);
    expect(line).toBeTruthy();
    for (const m of line!) {
      const n = apply(s, m);
      expect(n).not.toBe(s); // every solver move is legal
      s = n;
    }
    expect(won(s)).toBe(true);
  }
  console.log(`30 daily deals chosen and solved in ${Date.now() - t0} ms`);
});

test('following hints from the start wins a daily deal', () => {
  let s = deal(dailySeed('2027-02-01'));
  for (let n = 0; n < 200 && !won(s); n++) {
    const h = hint(s);
    if (h === 'lost' || !h.sure || h.move === null) throw new Error('no solver-backed hint at move ' + n);
    s = apply(s, h.move);
  }
  expect(won(s)).toBe(true);
});

test('practice deals are winnable too; a hint the search could not finish is marked as a guess', () => {
  const s = deal(winnableSeed('practice:1'));
  expect(solve(s)).toBeTruthy();
  const h = hint(s, 1); // a budget of one position: the search cannot finish
  if (h === 'lost' || h.move === null) throw new Error('expected a legal move');
  expect(h.sure).toBe(false);
  expect(apply(s, h.move)).not.toBe(s);
});
