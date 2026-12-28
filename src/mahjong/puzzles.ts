// Mahjong Coach's questions. Each is a small scene dealt from a seed, and its answer is worked out by engine.ts:
// nothing here is written by hand except Coach's sentences (docs/MAHJONG.md §4, §5).
import { shuffled } from '../cards';
import { alive, away, CARD, count, fits, HANDS, KINDS, name, plain, sorted, tiles, type Group, type Hand, type Tile } from './engine';

/** One labelled row of the scene: some tiles, or a hand as the card prints it. */
export interface Row {
  label: string;
  tiles?: Tile[];
  hand?: Hand;
}
export interface Question {
  kind: string;
  say: string; // Coach teaches the rule first
  rows: Row[];
  q: string;
  options: string[];
  answer: number;
  hint: string;
  why: string; // said after the answer, right or wrong
}

/** Chance from a seed: the same seed always asks the same question. */
const dice = (seed: string) => {
  let k = 0;
  const mix = <T>(xs: readonly T[]) => shuffled(xs, `${seed}:${k++}`);
  return { mix, pick: <T>(xs: readonly T[]) => mix(xs)[0] };
};
type Dice = ReturnType<typeof dice>;
/** Makes a question, or nothing when chance dealt a scene without one clear answer (another is dealt then). */
type Maker = (d: Dice) => Question | null;

const NUM = ['no', 'one', 'two', 'three', 'four'];
/** "a 1 Dot", "an 8 Bam", "an East" */
const a = (t: Tile) => `${/^(8|East)/.test(name(t)) ? 'an' : 'a'} ${name(t)}`;
/** "8 Bams (a group of three)": the size comes after the name, so no number word stands beside the tile's own number. */
const set = ([t, n]: Group) => `${name(t)}s (${n === 2 ? 'a pair' : 'a group of ' + NUM[n]})`;
const and = (xs: string[]) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}`);
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
const title = (h: Hand) => `${CARD[h.line].family}: ${plain(h)}${h.where ? ', ' + h.where : ''}`;
const pairs = (h: Hand) => h.groups.filter(g => g[1] === 2);
const bigger = (h: Hand) => h.groups.filter(g => g[1] > 2);
const uses = (h: Hand, t: Tile) => h.groups.some(g => g[0] === t);
const of = ([t, n]: Group) => Array<Tile>(n).fill(t);

/** `n` tiles of the hand to leave out: `must` first, the others by chance from the tiles not named in `keep`. */
function gaps(d: Dice, h: Hand, n: number, must: Tile[] = [], keep: Tile[] = []): Tile[] {
  const rest = tiles(h);
  for (const t of must) rest.splice(rest.indexOf(t), 1);
  return [...must, ...d.mix(rest.filter(t => !keep.includes(t))).slice(0, n - must.length)];
}
/** Thirteen tiles: the hand without `missing`, then `extra`, filled up with single tiles the hand has no use for. */
function rack(d: Dice, h: Hand, missing: Tile[], extra: Tile[] = []): Tile[] {
  const held = tiles(h);
  for (const t of missing) held.splice(held.indexOf(t), 1);
  const spare = d.mix(KINDS.filter(t => !uses(h, t) && !extra.includes(t)));
  return sorted([...held, ...extra, ...spare].slice(0, 13));
}
const WANT = 'The hand you want';
const RACK = 'Your rack';

// ---------- your own rack ----------

const far: Maker = d => {
  const h = d.pick(HANDS);
  const wild = d.pick([[], ['J']]);
  const mine = rack(d, h, gaps(d, h, d.pick([4, 5, 6]) + wild.length), wild);
  const n = away(h, mine);
  const lacking = h.groups.reduce((sum, [t, k]) => sum + k - Math.min(k, count(mine, t)), 0);
  const low = Math.max(1, n - d.pick([0, 1, 2, 3]));
  return {
    kind: 'far',
    say: `A winning hand, **Mah Jongg**, is 14 tiles that match one line of the card. **Tiles away** counts the tiles you still lack.${wild.length ? ' A **Joker** can stand in for a tile in a group of three or more.' : ''}`,
    rows: [{ label: WANT, hand: h }, { label: RACK, tiles: mine }],
    q: 'How many tiles are you from Mah Jongg?',
    options: [0, 1, 2, 3].map(i => String(low + i)),
    answer: n - low,
    hint: `Go through the hand one group at a time and count the tiles you lack.${wild.length ? ' Then let your Joker stand in for one of them.' : ''}`,
    why: `${h.groups.map(([t, k]) => `${name(t)}: ${Math.min(k, count(mine, t))} of ${k}`).join('. ')}. You lack ${lacking}.${lacking > n ? ` Your Joker stands in for one tile of a group of three or more, which leaves **${n}**.` : ` **${n} away.**`}`,
  };
};

const closest: Maker = d => {
  const h = d.pick(HANDS);
  const mine = rack(d, h, gaps(d, h, 6));
  if (HANDS.some(x => x !== h && away(x, mine) < away(h, mine) + 2)) return null; // one hand is clearly the closest of the whole card
  const others = d.mix(CARD.map((_, i) => i).filter(i => i !== h.line)).slice(0, 2);
  const options = d.mix([h, ...others.map(i => HANDS.filter(x => x.line === i).sort((a, b) => away(a, mine) - away(b, mine))[0])]);
  return {
    kind: 'closest',
    say: 'After the deal, find the line of the card your tiles point at. The tiles you hold two or three of count for most.',
    rows: [{ label: RACK, tiles: mine }],
    q: 'Which hand is this rack closest to?',
    options: options.map(title),
    answer: options.indexOf(h),
    hint: 'Which tiles do you hold more than one of? Find the line that uses them.',
    why: `Count the tiles you already hold. ${options.slice().sort((a, b) => away(a, mine) - away(b, mine)).map(x => `${title(x)}: **${14 - away(x, mine)}** of 14`).join('. ')}.`,
  };
};

const pass: Maker = d => {
  const h = d.pick(HANDS);
  const wild = d.pick([[], ['J']]);
  const mine = rack(d, h, gaps(d, h, 6 + wild.length), wild); // eight tiles towards the hand, five it has no use for
  if (HANDS.some(x => x !== h && away(x, mine) <= away(h, mine))) return null; // the hand shown is the one the rack points at
  const [a, b, c, e] = d.mix(mine.filter(t => t !== 'J' && !uses(h, t)));
  const wanted = d.mix(mine.filter(t => uses(h, t)));
  // passing a tile the hand uses puts it one further away; passing the three it has no use for costs nothing
  const options = d.mix([[a, b, c], [a, e, wanted[0]], wild.length ? [b, c, 'J'] : [c, wanted[1], wanted[2]]]);
  return {
    kind: 'pass',
    say: 'Before play comes the **Charleston**: everyone passes three unwanted tiles and gets three back, three times over (to the right, across, to the left). Pass what fits your hand least. A Joker may never be passed.',
    rows: [{ label: 'The hand your rack points at', hand: h }, { label: RACK, tiles: mine }],
    q: 'Which three tiles would you pass?',
    options: options.map(set => and(set.map(name))),
    answer: options.findIndex(set => set.every(t => t !== 'J' && !uses(h, t))),
    hint: 'Tick off the tiles the hand uses. What is left over?',
    why: `${cap(and([a, b, c].map(name)))} fit nothing in this hand, so nothing is lost by passing them. Each of the other choices gives away a tile the hand needs${wild.length ? ', or a Joker, which may never be passed' : ''}.`,
  };
};

// ---------- the rules of play ----------

const joker: Maker = d => {
  const h = d.pick(HANDS.filter(x => pairs(x).length));
  const [p] = d.pick(pairs(h));
  const [b, n] = d.pick(bigger(h));
  const places = d.mix([`With the ${set([p, 2])}`, `With the ${set([b, n])}`]);
  return {
    kind: 'joker',
    say: 'A **Joker** can stand in for any tile in a group of three or more. Never in a pair.',
    rows: [{ label: WANT, hand: h }, { label: RACK, tiles: rack(d, h, [p, b]) }], // the Joker picked is in the question: a row for it would push the tiles off a small phone
    q: `You are two tiles from Mah Jongg: you lack ${a(p)} and ${a(b)}. Now you pick a Joker. Where can it go?`,
    options: [...places, 'With either'],
    answer: places.findIndex(x => x.includes('group of')),
    hint: 'How many tiles are in each of the two groups?',
    why: `The ${name(b)}s are a group of ${NUM[n]}, and a Joker can stand in for a tile in a group of three or more. The ${name(p)}s are a pair, and a pair must be two real tiles.`,
  };
};

const swap: Maker = d => {
  const h = d.pick(HANDS);
  const free = d.mix(KINDS.filter(t => t.length === 2 && !uses(h, t)));
  const x = free[0];
  const z = free.find(t => t !== x && t[0] !== '1')!; // three of it are shown as a group: the card has threes of 2 to 9
  const mine = rack(d, h, gaps(d, h, 5), [x, z]);
  const others = [...new Set(d.mix(mine.filter(t => t !== x && t !== z)))].slice(0, 2);
  const options = d.mix([x, z, ...others]);
  return {
    kind: 'swap',
    say: 'A group that was called lies face up, and it may hold a Joker. If you hold the real tile, you may swap it for that Joker on your own turn, after you pick and before you throw.',
    rows: [{ label: RACK, tiles: mine }, { label: 'The player on your left shows', tiles: [x, x, x, 'J'] }, { label: 'The player opposite shows', tiles: [z, z, z] }],
    q: 'One tile on your rack can win you a Joker. Which one?',
    options: options.map(name),
    answer: options.indexOf(x),
    hint: 'Find the group on show with a Joker in it. Which tile is that Joker standing in for?',
    why: `The Joker on your left stands in for the fourth ${name(x)}, and you hold it: swap the two on your turn and the Joker is yours. The ${name(z)}s opposite are three real tiles, so there is no Joker to win there.`,
  };
};

const call: Maker = d => {
  const kind = d.pick(['group', 'pair', 'last'] as const);
  const h = d.pick(kind === 'group' ? HANDS : HANDS.filter(x => pairs(x).length));
  const [t, n] = d.pick(kind === 'group' ? bigger(h) : pairs(h));
  const mine = rack(d, h, kind === 'last' ? [t] : gaps(d, h, 4, [t], [t]));
  return {
    kind: 'call',
    say: 'You may **call** a tile another player throws if it completes a group of three or more. A tile for a pair may be called only when it is the last tile you need.',
    rows: [{ label: WANT, hand: h }, { label: RACK, tiles: mine }, { label: 'Another player throws', tiles: [t] }],
    q: `This ${name(t)} is thrown. May you call it?`,
    options: ['Yes, call it', 'No, it is not allowed'],
    answer: kind === 'pair' ? 1 : 0,
    hint: `Which group of your hand is the ${name(t)} for, and how many tiles are in that group? And is it the last tile you need?`,
    why:
      kind === 'group'
        ? `You hold ${NUM[n - 1]} of the ${name(t)}s, and this one completes the group of ${NUM[n]}. You lay the group face up for all to see, then throw a tile.`
        : kind === 'pair'
          ? `You want it for a pair, and a tile for a pair may be called only for Mah Jongg. You are still ${away(h, mine)} tiles away, so you must hope to pick one yourself.`
          : 'It is for a pair, but it is the last tile you need, and any tile may be called for Mah Jongg. You win.',
  };
};

// ---------- counting, and the other players ----------

const living: Maker = d => {
  const kind = d.pick(['dead', 'dead', 'joker', 'pair'] as const);
  const real = (x: Hand) => pairs(x).filter(g => g[0] !== 'F'); // eight flowers never run out in a scene this small
  const h = d.pick(kind === 'joker' ? HANDS : HANDS.filter(x => real(x).length));
  const [t, n] = d.pick(kind === 'joker' ? bigger(h) : real(h));
  const held = kind === 'pair' ? 0 : kind === 'joker' ? n - 2 : d.pick([0, 1]); // how many of the tile are on the rack
  const mine = rack(d, h, gaps(d, h, 4, Array<Tile>(n - held).fill(t), [t]));
  const noise = d.mix(KINDS.filter(x => !uses(h, x) && !mine.includes(x))).slice(0, 5);
  const thrown = sorted([...Array<Tile>(kind === 'pair' ? 2 : kind === 'joker' ? 4 - held : 3).fill(t), ...noise]);
  if (alive(h, mine, thrown) !== (kind !== 'dead')) return null;
  return {
    kind: 'living',
    say: 'There are only four of each tile (but eight Flowers and eight Jokers), and a thrown tile is gone for good. A group of three or more can lean on Jokers. A pair cannot.',
    rows: [{ label: WANT, hand: h }, { label: RACK, tiles: mine }, { label: 'Thrown so far', tiles: thrown }],
    q: 'Can this hand still be made?',
    options: ['Yes, it can', 'No, not any more'],
    answer: kind === 'dead' ? 1 : 0,
    hint: `Count the ${name(t)}s: on your rack, and among the thrown tiles. Are they for a pair, or for a bigger group?`,
    why:
      kind === 'dead'
        ? `The hand needs a pair of ${name(t)}s. ${held ? 'You hold one, and the other three have all been thrown' : 'Three have been thrown, so only one is left'}. A Joker can never stand in a pair, so the pair cannot be made. Time to aim for another line of the card, or to stop trying to win and throw only tiles nobody can use.`
        : kind === 'joker'
          ? `Every ${name(t)} is on your rack or thrown, but a group of ${NUM[n]} can be finished with Jokers, and no Joker has been thrown yet.`
          : `Only just. The hand needs a pair of ${name(t)}s. Two have been thrown, and the last two have not been seen yet. You need both, and no Joker can help.`,
  };
};

/** A player shows two groups of the hand: the hands of the card they fit, if those are all one line. */
function shows(d: Dice, h: Hand) {
  const shown = d.mix(bigger(h)).slice(0, 2);
  const could = HANDS.filter(x => fits(x, shown));
  return could.every(x => x.line === h.line) ? { shown, could, rows: [{ label: 'A player shows', tiles: of(shown[0]) }, { label: 'and', tiles: of(shown[1]) }] } : null;
}
/** The hands a player on show can be making, as they would lie on the table: never the card's example line, whose numbers may differ. */
const fitting = (could: Hand[]) => `${and(could.map(x => `**${plain(x)}**`))}${could[0].where ? ` (${could[0].where})` : ''}`;

const reading: Maker = d => {
  const h = d.pick(HANDS);
  const s = shows(d, h);
  if (!s) return null;
  const lines = d.mix([h.line, ...d.mix(CARD.map((_, i) => i).filter(i => i !== h.line)).slice(0, 2)]);
  const rest = s.could.length === 1 ? h.groups.filter(g => !s.shown.includes(g)) : [];
  return {
    kind: 'reading',
    say: 'A group that was called lies face up for all to see. Every hand matches one line of the card, so two groups on show usually name the line.',
    rows: s.rows,
    q: 'Which line of the card is this player making?',
    options: lines.map(i => `${CARD[i].family}: ${CARD[i].text}${CARD[i].note ? ` (${CARD[i].note})` : ''}`),
    answer: lines.indexOf(h.line),
    hint: 'Take the lines one at a time. Does the line have room for both groups, each at the size shown?',
    why: `${cap(set(s.shown[0]))} and ${set(s.shown[1])}. A group on show is complete, so the line must hold both at just that size. Only ${fitting(s.could)} ${s.could.length > 1 ? 'do' : 'does'}${s.could.length > 1 || plain(h) !== CARD[h.line].text ? `: that is the line “${CARD[h.line].text}”, ${CARD[h.line].note}` : ''}.${rest.length ? ` The rest of that hand is ${and(rest.map(set))}. Think twice before you throw one of those.` : ''}`,
  };
};

const safe: Maker = d => {
  const h = d.pick(HANDS);
  const s = shows(d, h);
  if (!s) return null;
  const needed = (t: Tile) => s.could.some(x => uses(x, t));
  const hot = d.mix(KINDS.concat('F').filter(t => needed(t) && !s.shown.some(g => g[0] === t))).slice(0, 2);
  const cold = d.pick(['J', '', '']) || d.pick(KINDS.filter(t => !needed(t)));
  const options = d.mix([...hot, cold]);
  return {
    kind: 'safe',
    say: 'A player showing two groups has nearly told you the hand. Do not throw a tile that hand still needs. A thrown Joker can never be called.',
    rows: [...s.rows, { label: 'You must throw one of these', tiles: options }],
    q: 'You have given up on your own hand. Which of these is the safest to throw?',
    options: options.map(name),
    answer: options.indexOf(cold),
    hint: `Only ${fitting(s.could)} can hold both groups. Which of your three tiles is no part of ${s.could.length > 1 ? 'them' : 'it'}?`,
    why: `Only ${fitting(s.could)} can hold both groups, and ${s.could.length > 1 ? 'they' : 'it'} can still need ${and(hot.map(t => 'the ' + name(t)))}. ${cold === 'J' ? 'A thrown Joker can never be called by anyone, so it is always safe.' : `The ${name(cold)} is no part of ${s.could.length > 1 ? 'them' : 'it'}.`}`,
  };
};

export const MAKERS = { far, closest, pass, joker, swap, call, living, reading, safe };
const STAGES: Maker[][] = [[far, closest, pass], [joker, swap, call], [living, reading, safe]];

/** One question of a kind, from a seed (the first scene chance deals that has one clear answer). */
export function make(maker: Maker, seed: string): Question {
  for (let k = 0; k < 500; k++) {
    const q = maker(dice(`${seed}:${k}`));
    if (q) return q;
  }
  throw new Error('no question for ' + seed);
}
/** Each kind of question is also a lesson of its own, listed as Bridge Coach lists its lessons (#/mahjong/lessons).
 *  The ideas say again, in one line, what Coach teaches before each question of the kind (`say`). */
export const LESSONS: { id: keyof typeof MAKERS; group: string; title: string; idea: string }[] = [
  { id: 'far', group: 'Your rack', title: 'How far from Mah Jongg?', idea: 'Count the tiles you still lack. A Joker can fill a gap in a group of three or more.' },
  { id: 'closest', group: 'Your rack', title: 'Which hand to aim for', idea: 'After the deal, the tiles you hold two or three of point at a line of the card.' },
  { id: 'pass', group: 'Your rack', title: 'The Charleston', idea: 'Pass the three tiles that fit your hand least. Never pass a Joker.' },
  { id: 'joker', group: 'The rules of play', title: 'Where a Joker can go', idea: 'A Joker stands in for any tile in a group of three or more, never in a pair.' },
  { id: 'swap', group: 'The rules of play', title: 'Winning a Joker back', idea: 'Hold the real tile? Swap it for a Joker in a group on show, on your own turn.' },
  { id: 'call', group: 'The rules of play', title: 'Calling a thrown tile', idea: 'Call a tile that completes a group of three or more; a tile for a pair only when it wins.' },
  { id: 'living', group: 'The other players', title: 'Is your hand still alive?', idea: 'There are only four of each tile: count what has been thrown before you chase it.' },
  { id: 'reading', group: 'The other players', title: 'Reading a player’s hand', idea: 'Two groups on show usually name the line of the card a player is making.' },
  { id: 'safe', group: 'The other players', title: 'The safe throw', idea: 'Do not throw a tile the hand on show still needs. A thrown Joker can never be called.' },
];
/** Three questions of one kind, for a lesson. */
export const lessonQuestions = (id: keyof typeof MAKERS, seed: string): Question[] => [0, 1, 2].map(i => make(MAKERS[id], `${seed}:${i}`));

/** The three questions for a seed: one about your own rack, one about the rules of play, one about counting and the other players. */
export const questions = (seed: string): Question[] => STAGES.map((makers, i) => make(dice(`${seed}:${i}`).pick(makers), `${seed}:${i}`));
