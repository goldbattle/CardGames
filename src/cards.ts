// The one card renderer and the seeded shuffle shared by all three games.

export const SUIT = {
  S: { symbol: '♠', name: 'spades' },
  H: { symbol: '♥', name: 'hearts' },
  D: { symbol: '♦', name: 'diamonds' },
  C: { symbol: '♣', name: 'clubs' },
} as const;
export type SuitLetter = keyof typeof SUIT;

/** Index = rank 1 (Ace) … 13 (King). */
export const RANK_LABEL = ['', 'A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
export const RANK_NAME = ['', 'Ace', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Jack', 'Queen', 'King'];

const colour = (suit: SuitLetter) => (suit === 'H' || suit === 'D' ? 'red' : 'black');
const face = (rank: number, suit: SuitLetter) => `<b>${RANK_LABEL[rank]}<i>${SUIT[suit].symbol}</i></b><em>${SUIT[suit].symbol}</em>`;

/** A face-up card as a button. `rank` is 1 (Ace) … 13 (King). */
export const cardHtml = (rank: number, suit: SuitLetter, attrs = '', cls = '') =>
  `<button type="button" class="card ${colour(suit)} ${cls}" aria-label="${RANK_NAME[rank]} of ${SUIT[suit].name}" ${attrs}>${face(rank, suit)}</button>`;

/** The same card as a picture, for decoration: nothing to tap, and silent to screen readers. */
export const cardPicture = (rank: number, suit: SuitLetter, cls = '') =>
  `<span class="card ${colour(suit)} ${cls}" aria-hidden="true">${face(rank, suit)}</span>`;

export const backHtml = (cls = '', attrs = '') => `<span class="card back ${cls}" ${attrs}></span>`;

/** Deterministic Fisher–Yates: the same seed always gives the same order. */
export function shuffled<T>(items: readonly T[], seed: string): T[] {
  // xmur3 string hash → mulberry32 generator
  let h = 1779033703 ^ seed.length;
  for (let i = 0; i < seed.length; i++) {
    h = Math.imul(h ^ seed.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  h = Math.imul(h ^ (h >>> 16), 2246822507);
  h = Math.imul(h ^ (h >>> 13), 3266489909);
  let a = (h ^ (h >>> 16)) >>> 0;
  const random = () => {
    let t = (a += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const out = items.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
