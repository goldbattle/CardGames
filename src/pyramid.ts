// Pyramid (easy). Rules and solver: docs/PYRAMID.md. Pure — every function returns a new state.
import { shuffled } from './cards';

export interface Pyramid {
  pyr: (number | null)[]; // 28 slots, card 0..51; slot = row*(row+1)/2 + position
  stock: number[]; // top = last
  waste: number[]; // top = last
  pass: number; // 1..3
  moves: number;
}
/** A place a free card can be: a pyramid slot, or the top of the stock or waste. */
export type Place = number | 'stock' | 'waste';
export type PMove = 'draw' | { a: Place; b?: Place };

export const PASSES = 3;
/** Ace 1 … King 13 */
export const value = (card: number) => (card % 13) + 1;
export const suitOf = (card: number) => (['S', 'H', 'D', 'C'] as const)[Math.floor(card / 13)];

export const rowOf = (slot: number) => Math.floor((Math.sqrt(8 * slot + 1) - 1) / 2);
/** Slot of the left card overlapping `slot` (the right one is +1), or -1 on the bottom row. */
const child = (slot: number) => (rowOf(slot) === 6 ? -1 : slot + rowOf(slot) + 1);
const CHILD = Array.from({ length: 28 }, (_, i) => child(i));

export function deal(seed: string): Pyramid {
  const deck = shuffled(Array.from({ length: 52 }, (_, i) => i), seed);
  return { pyr: deck.slice(0, 28), stock: deck.slice(28), waste: [], pass: 1, moves: 0 };
}

export const covered = (s: Pyramid, slot: number) =>
  CHILD[slot] >= 0 && (s.pyr[CHILD[slot]] !== null || s.pyr[CHILD[slot] + 1] !== null);

/** The card at a place if it is free to play, else null. */
export function cardAt(s: Pyramid, where: Place): number | null {
  if (where === 'stock') return s.stock.at(-1) ?? null;
  if (where === 'waste') return s.waste.at(-1) ?? null;
  return covered(s, where) ? null : s.pyr[where];
}

export function canRemove(s: Pyramid, a: Place, b?: Place): boolean {
  const x = cardAt(s, a);
  if (x === null) return false;
  if (b === undefined) return value(x) === 13;
  const y = cardAt(s, b);
  return a !== b && y !== null && value(x) + value(y) === 13;
}

export function remove(s: Pyramid, a: Place, b?: Place): Pyramid {
  if (!canRemove(s, a, b)) return s;
  const n = structuredClone(s);
  for (const p of b === undefined ? [a] : [a, b]) {
    if (p === 'stock') n.stock.pop();
    else if (p === 'waste') n.waste.pop();
    else n.pyr[p] = null;
  }
  n.moves++;
  return n;
}

export const canDraw = (s: Pyramid) => s.stock.length > 0 || (s.waste.length > 0 && s.pass < PASSES);

/** Stock card to the waste; with the stock empty, turn the waste over (uses up a pass). */
export function draw(s: Pyramid): Pyramid {
  if (!canDraw(s)) return s;
  const n = structuredClone(s);
  if (n.stock.length) n.waste.push(n.stock.pop()!);
  else {
    n.stock = n.waste.reverse();
    n.waste = [];
    n.pass++;
  }
  n.moves++;
  return n;
}

export const apply = (s: Pyramid, m: PMove) => (m === 'draw' ? draw(s) : remove(s, m.a, m.b));
export const won = (s: Pyramid) => s.pyr.every(c => c === null);

/** All removals available right now. */
export function removals(s: Pyramid): { a: Place; b?: Place }[] {
  const places: Place[] = [...s.pyr.keys(), 'stock', 'waste'];
  const free = places.filter(p => cardAt(s, p) !== null);
  const out: { a: Place; b?: Place }[] = [];
  free.forEach((a, i) => {
    if (canRemove(s, a)) out.push({ a });
    for (const b of free.slice(i + 1)) if (canRemove(s, a, b)) out.push({ a, b });
  });
  return out;
}

export const stuck = (s: Pyramid) => !won(s) && !canDraw(s) && removals(s).length === 0;

/**
 * Depth-first search for a winning line.
 * Returns the moves, `null` if the position is proven unwinnable, `undefined` if the node budget ran out.
 */
export function solve(s: Pyramid, limit = 150_000): PMove[] | null | undefined {
  const pv = s.pyr.map(c => (c === null ? 0 : value(c)));
  // the stock cycle in the order it will be drawn: waste (oldest first), then stock from the top
  const cv = [...s.waste, ...[...s.stock].reverse()].map(value);
  const n = cv.length;
  const seen = new Set<string>();
  const path: PMove[] = [];
  let nodes = 0;
  let gaveUp = false;

  // mask: pyramid slots still filled. gone: cycle cards removed. p: cycle cards before p are in the waste.
  function go(mask: number, gone: number, p: number, pass: number): boolean {
    if (!mask) return true;
    const k = `${mask},${gone},${p},${pass}`;
    if (seen.has(k)) return false;
    seen.add(k);
    if (++nodes > limit) {
      gaveUp = true;
      return false;
    }
    let st = p; // stock top (n = none)
    while (st < n && (gone >> st) & 1) st++;
    let wt = p - 1; // waste top (-1 = none)
    while (wt >= 0 && (gone >> wt) & 1) wt--;
    const free: number[] = [];
    for (let i = 0; i < 28; i++) if ((mask >> i) & 1 && (CHILD[i] < 0 || !((mask >> CHILD[i]) & 3))) free.push(i);

    const step = (m: PMove, mask2: number, gone2: number, p2 = p, pass2 = pass) => {
      path.push(m);
      if (go(mask2, gone2, p2, pass2)) return true;
      path.pop();
      return false;
    };
    // a free King never helps by staying, so removing it is the only move considered
    for (const i of free) if (pv[i] === 13) return step({ a: i }, mask & ~(1 << i), gone);
    if (st < n && cv[st] === 13) return step({ a: 'stock' }, mask, gone | (1 << st));
    if (wt >= 0 && cv[wt] === 13) return step({ a: 'waste' }, mask, gone | (1 << wt));

    for (let x = 0; x < free.length; x++) {
      const i = free[x];
      const without = mask & ~(1 << i);
      for (let y = x + 1; y < free.length; y++)
        if (pv[i] + pv[free[y]] === 13 && step({ a: i, b: free[y] }, without & ~(1 << free[y]), gone)) return true;
      if (st < n && pv[i] + cv[st] === 13 && step({ a: i, b: 'stock' }, without, gone | (1 << st))) return true;
      if (wt >= 0 && pv[i] + cv[wt] === 13 && step({ a: i, b: 'waste' }, without, gone | (1 << wt))) return true;
    }
    if (st < n && wt >= 0 && cv[st] + cv[wt] === 13 && step({ a: 'stock', b: 'waste' }, mask, gone | (1 << st) | (1 << wt))) return true;
    if (st < n) return step('draw', mask, gone, st + 1);
    if (wt >= 0 && pass < PASSES) return step('draw', mask, gone, 0, pass + 1);
    return false;
  }

  const start = s.pyr.reduce<number>((m, c, i) => (c === null ? m : m | (1 << i)), 0);
  if (go(start, 0, s.waste.length, s.pass)) return path;
  return gaveUp ? undefined : null;
}

/**
 * Next move of a winning line, or 'lost' if the position is proven unwinnable.
 * `sure: false` means the search ran out of budget and `move` is merely a legal move.
 */
export function hint(s: Pyramid, limit?: number): { move: PMove | null; sure: boolean } | 'lost' {
  const line = solve(s, limit);
  if (line === null) return 'lost';
  return line ? { move: line[0] ?? null, sure: true } : { move: removals(s)[0] ?? (canDraw(s) ? 'draw' : null), sure: false };
}

/** The first seed `base:k` the solver can win, so every deal offered (daily or practice) is winnable. */
export function winnableSeed(base: string): string {
  for (let k = 0; ; k++) if (solve(deal(`${base}:${k}`), 60_000)) return `${base}:${k}`;
}
export const dailySeed = (date: string) => winnableSeed('pyramid:' + date);
