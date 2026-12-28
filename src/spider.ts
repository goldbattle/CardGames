// Spider, one suit. Rules: docs/SPIDER.md. Pure — every function returns a new state.
import { shuffled } from './cards';

export interface SCard {
  r: number; // 1 (Ace) … 13 (King)
  up: boolean;
}
export interface Spider {
  cols: SCard[][];
  stock: number[];
  done: number; // completed King→Ace runs
  moves: number;
}
export interface SMove {
  from: number;
  index: number;
  to: number;
}

export function deal(seed: string): Spider {
  const deck = shuffled(Array.from({ length: 104 }, (_, i) => (i % 13) + 1), seed);
  const cols = Array.from({ length: 10 }, (_, c) => deck.splice(0, c < 4 ? 6 : 5).map(r => ({ r, up: false })));
  for (const col of cols) col[col.length - 1].up = true;
  return { cols, stock: deck, done: 0, moves: 0 };
}

/** Index where the run of face-up cards in order at the end of a column begins. */
export function runStart(col: SCard[]): number {
  let i = col.length - 1;
  while (i > 0 && col[i - 1].up && col[i - 1].r === col[i].r + 1) i--;
  return Math.max(i, 0);
}

export const canPickUp = (s: Spider, c: number, i: number) => {
  const col = s.cols[c];
  return i >= 0 && i < col.length && col[i].up && i >= runStart(col);
};

/** Columns the run starting at card `i` of column `c` may move to. */
export function targets(s: Spider, c: number, i: number): number[] {
  if (!canPickUp(s, c, i)) return [];
  const r = s.cols[c][i].r;
  // a whole column moved to an empty column changes nothing, so it is not offered
  return s.cols.flatMap((col, d) => (d !== c && (col.length ? col[col.length - 1].r === r + 1 : i > 0) ? [d] : []));
}

/** Which cards a phone folds to a thin edge: the middle of every run of cards in order whose middle is more than
 *  two cards (so K-Q-J-10-9 folds Q-J-10, but J-10-9 and Q-J-10-9 stay open). */
export function folds(col: SCard[]): boolean[] {
  const out = col.map(() => false);
  for (let a = 0, b = 0; a < col.length; a = b + 1) {
    for (b = a; col[a].up && b + 1 < col.length && col[b + 1].up && col[b].r === col[b + 1].r + 1; b++);
    if (b - a - 1 > 2) for (let i = a + 1; i < b; i++) out[i] = true;
  }
  return out;
}

/** Where the cards from `i` down can go, as destination column → the card the move starts from.
 *  `whole`: the tap was on a folded run (phone), so any part of the run may move — the destination picks the card. */
export function choices(s: Spider, c: number, i: number, whole = false): Map<number, number> {
  const out = new Map<number, number>();
  const col = s.cols[c];
  const from = whole && canPickUp(s, c, i) ? runStart(col) : i;
  for (let j = from; j < (whole ? col.length : i + 1); j++)
    for (const d of targets(s, c, j)) if (!out.has(d) && (j === i || s.cols[d].length)) out.set(d, j); // an empty column takes the tapped card
  return out;
}

/** Remove completed runs and turn up newly exposed cards. */
function settle(s: Spider): Spider {
  for (const col of s.cols) {
    if (col.length && col[col.length - 1].r === 1 && col.length - runStart(col) >= 13) {
      col.length -= 13;
      s.done++;
    }
    if (col.length) col[col.length - 1].up = true;
  }
  return s;
}

export function move(s: Spider, c: number, i: number, d: number): Spider {
  if (!targets(s, c, i).includes(d)) return s;
  const n = structuredClone(s);
  n.cols[d].push(...n.cols[c].splice(i));
  n.moves++;
  return settle(n);
}

export const canDeal = (s: Spider) =>
  s.stock.length > 0 && (s.cols.every(c => c.length) || s.cols.flat().length < 10);

export function dealRow(s: Spider): Spider {
  if (!canDeal(s)) return s;
  const n = structuredClone(s);
  for (const col of n.cols) {
    const r = n.stock.pop();
    if (r) col.push({ r, up: true });
  }
  n.moves++;
  return settle(n);
}

export const won = (s: Spider) => s.done === 8;

/** Identifies a position (used so hints never walk back to one already seen). */
export const key = (s: Spider) =>
  s.cols.map(c => c.map(x => (x.up ? x.r : -x.r)).join(',')).join('|') + '#' + s.stock.length;

/** A sensible next move (scoring table in docs/SPIDER.md), 'deal', or null if there is nothing useful. */
export function hint(s: Spider, seen: ReadonlySet<string> = new Set()): SMove | 'deal' | null {
  let best: SMove | null = null;
  let bestScore = 0;
  // every card already lies in a run and more are to be dealt: emptying a column gains nothing, it must be refilled before the deal
  const idle = s.stock.length > 0 && s.cols.every(col => runStart(col) === 0);
  s.cols.forEach((col, c) => {
    const start = runStart(col);
    for (let i = start; i < col.length; i++) {
      for (const d of targets(s, c, i)) {
        const dest = s.cols[d];
        let score = 0;
        if (!dest.length) {
          if (i === start) score = col[i - 1].up ? 2 : 5;
        } else {
          const destStart = runStart(dest);
          const joined = col.length - i + dest.length - destStart;
          if (dest[destStart].r === 13 && col[col.length - 1].r === 1) score = 1000;
          else if (i === start) score = i === 0 && idle ? 0 : (i === 0 ? 50 : col[i - 1].up ? 20 : 60) + joined;
          else if (joined > col.length - start) score = 10 + joined - (col.length - start);
        }
        if (score > bestScore && !seen.has(key(move(s, c, i, d)))) {
          best = { from: c, index: i, to: d };
          bestScore = score;
        }
      }
    }
  });
  if (best || canDeal(s)) return best ?? 'deal';
  // cards are waiting to be dealt but a column is empty: the last card of the longest column fills it
  const gap = s.cols.findIndex(col => !col.length);
  const from = s.cols.reduce((a, col, c) => (col.length > s.cols[a].length ? c : a), 0);
  const index = s.cols[from].length - 1;
  return s.stock.length && index > 0 && !seen.has(key(move(s, from, index, gap))) ? { from, index, to: gap } : null;
}

/** Debug: one tap from winning (the Ace goes on the 2). */
export function nearWin(): Spider {
  const cols: SCard[][] = Array.from({ length: 10 }, () => []);
  cols[0] = Array.from({ length: 12 }, (_, k) => ({ r: 13 - k, up: true }));
  cols[1] = [{ r: 1, up: true }];
  return { cols, stock: [], done: 7, moves: 0 };
}
