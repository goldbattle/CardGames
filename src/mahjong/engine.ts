// American mahjong as Mahjong Coach uses it: the tiles, our own card of hands, and the counting every answer rests on.
// Pure, no DOM. The rules and where they come from: docs/MAHJONG.md §1 and §4.

/** '1B'…'9B' Bams, '1C'…'9C' Craks, '1D'…'9D' Dots; N E W S winds; G R 0 dragons (0 is Soap, the white one); F flower; J joker. */
export type Tile = string;
export const SUITS = ['B', 'C', 'D'] as const;
export type Suit = (typeof SUITS)[number];
export const SUIT_NAME: Record<Suit, string> = { B: 'Bam', C: 'Crak', D: 'Dot' };
const OTHER: Record<string, string> = { N: 'North', E: 'East', W: 'West', S: 'South', G: 'Green Dragon', R: 'Red Dragon', 0: 'Soap', F: 'Flower', J: 'Joker' };
/** Each suit has a dragon of its own. */
export const DRAGON: Record<Suit, Tile> = { B: 'G', C: 'R', D: '0' };
export const name = (t: Tile) => (t.length === 2 ? `${t[0]} ${SUIT_NAME[t[1] as Suit]}` : OTHER[t]);
/** How many of a tile the set holds: 152 tiles in all. */
export const copies = (t: Tile) => (t === 'F' || t === 'J' ? 8 : 4);
const NUMBERS = [1, 2, 3, 4, 5, 6, 7, 8, 9];
/** The 34 tiles there are four of. */
export const KINDS: Tile[] = [...SUITS.flatMap(s => NUMBERS.map(n => n + s)), 'N', 'E', 'W', 'S', 'G', 'R', '0'];
const ORDER = [...KINDS, 'F', 'J'];
export const sorted = (ts: readonly Tile[]) => ts.slice().sort((a, b) => ORDER.indexOf(a) - ORDER.indexOf(b));
export const count = (ts: readonly Tile[], t: Tile) => ts.filter(x => x === t).length;

/** So many of one tile: a pair (2), a pung (3) or a kong (4). */
export type Group = readonly [tile: Tile, n: number];
/** One way to win: a line of the card in the suits and numbers chosen. No tile is in two of its groups. */
export interface Hand {
  line: number; // which line of CARD
  groups: Group[];
  where: string; // the suits, in words
}

const oneSuit = (groups: (s: Suit) => Group[]) => SUITS.map(s => ({ groups: groups(s), where: `all in ${SUIT_NAME[s]}s` }));
const from = (first: number, last: number) => NUMBERS.filter(n => n >= first && n <= last);
/**
 * Our own card (beta): ten lines in the families every American card has. It is not the National Mah Jongg League's
 * card, which is copyrighted and changes every year (docs/MAHJONG.md §2). Every line is 14 tiles, none is concealed.
 */
const LINES: { family: string; note: string; hands: Omit<Hand, 'line'>[] }[] = [
  { family: 'Evens', note: 'any one suit', hands: oneSuit(s => [['F', 2], ['2' + s, 4], ['4' + s, 4], ['6' + s, 4]]) },
  { family: 'Evens', note: 'any one suit', hands: oneSuit(s => [['2' + s, 3], ['4' + s, 3], ['6' + s, 4], ['8' + s, 4]]) },
  { family: 'Odds', note: 'any one suit', hands: oneSuit(s => [['1' + s, 2], ['3' + s, 3], ['5' + s, 4], ['7' + s, 3], ['9' + s, 2]]) },
  { family: 'Odds', note: 'any one suit', hands: oneSuit(s => [['F', 2], ['5' + s, 4], ['7' + s, 4], ['9' + s, 4]]) },
  {
    family: 'Like numbers',
    note: 'any one number, in all three suits',
    hands: NUMBERS.map(n => ({ groups: [['F', 2] as Group, ...SUITS.map(s => [n + s, 4] as Group)], where: `${n}s in all three suits` })),
  },
  {
    family: 'Runs',
    note: 'any five numbers in a row, in one suit',
    hands: SUITS.flatMap(s => from(1, 5).map(a => ({ groups: from(a, a + 4).map((n, i) => [n + s, i ? 3 : 2] as Group), where: `all in ${SUIT_NAME[s]}s` }))),
  },
  {
    family: 'Runs',
    note: 'any three numbers in a row, in one suit',
    hands: SUITS.flatMap(s => from(1, 7).map(a => ({ groups: [['F', 2] as Group, ...from(a, a + 2).map(n => [n + s, 4] as Group)], where: `all in ${SUIT_NAME[s]}s` }))),
  },
  {
    family: '369',
    note: 'any one suit, with its own dragon',
    hands: SUITS.map(s => ({ groups: [['3' + s, 3], ['6' + s, 3], ['9' + s, 4], [DRAGON[s], 4]], where: `in ${SUIT_NAME[s]}s, with ${name(DRAGON[s])}s` })),
  },
  { family: 'Winds and dragons', note: '', hands: [{ groups: [['N', 4], ['E', 3], ['W', 3], ['S', 4]], where: '' }] },
  { family: 'Winds and dragons', note: 'all three dragons', hands: [{ groups: [['F', 2], ['G', 4], ['R', 4], ['0', 4]], where: '' }] },
];

/** The letter the card prints for a tile: its number, a wind's letter, D for a dragon, F for a flower. */
export const glyph = (t: Tile) => (t.length === 2 ? t[0] : 'GR0'.includes(t) ? 'D' : t);
/** A hand as the card prints it: "FF 2222 4444 6666". */
export const plain = (h: Pick<Hand, 'groups'>) => h.groups.map(([t, n]) => glyph(t).repeat(n)).join(' ');

/** Every way to win, 62 in all. */
export const HANDS: Hand[] = LINES.flatMap((l, line) => l.hands.map(h => ({ ...h, line })));
/** The card as printed: each line shown in its first suits and lowest numbers, as a real card does. */
export const CARD = LINES.map((l, line) => ({ family: l.family, note: l.note, text: plain(l.hands[0]), sample: HANDS.find(h => h.line === line)! }));

export const tiles = (h: Hand) => h.groups.flatMap(([t, n]) => Array<Tile>(n).fill(t));

/** How many tiles of the hand the rack still lacks. A joker stands in for a missing tile only in a group of three or more. */
export function away(h: Hand, rack: readonly Tile[]): number {
  let jokers = count(rack, 'J');
  let lacking = 0;
  for (const [t, n] of h.groups) {
    const gap = n - Math.min(n, count(rack, t));
    const filled = n >= 3 ? Math.min(gap, jokers) : 0;
    jokers -= filled;
    lacking += gap - filled;
  }
  return lacking;
}

/** Can the hand still be made? `seen` is every tile on view away from the rack: thrown, or shown by another player.
 *  A joker on view there counts as gone (a thrown one is; one in another player's group is not ours to count on). */
export function alive(h: Hand, rack: readonly Tile[], seen: readonly Tile[]): boolean {
  let jokers = copies('J') - count(seen, 'J'); // on the rack, or still to come
  for (const [t, n] of h.groups) {
    const short = n - Math.min(n, count(rack, t)) - (copies(t) - count(rack, t) - count(seen, t)); // what the real tiles left cannot supply
    if (short <= 0) continue;
    if (n < 3) return false;
    jokers -= short;
  }
  return jokers >= 0;
}

/** Could a player showing these groups be making this hand? A group on show must be one of the hand's own, at its full size. */
export const fits = (h: Hand, shown: readonly Group[]) => shown.every(([t, n]) => h.groups.some(g => g[0] === t && g[1] === n));
