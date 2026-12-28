import { expect, test } from 'vitest';
import { alive, away, CARD, copies, count, fits, HANDS, KINDS, name, plain, tiles, type Hand, type Tile } from '../src/mahjong/engine';
import { LESSONS, lessonQuestions, MAKERS, make, questions, type Question } from '../src/mahjong/puzzles';

const hand = (text: string, where = '') => HANDS.find(h => plain(h) === text && (!where || h.where === where))!;
const EVENS = hand('FF 2222 4444 6666', 'all in Bams');

test('the card: every hand is 14 tiles the set can supply, with no tile in two groups', () => {
  expect(CARD.length).toBe(10);
  expect(HANDS.length).toBe(62);
  expect(new Set(HANDS.map(h => plain(h) + h.where)).size).toBe(62); // no two hands alike
  for (const h of HANDS) {
    expect(tiles(h).length, plain(h)).toBe(14);
    expect(new Set(h.groups.map(g => g[0])).size, plain(h)).toBe(h.groups.length);
    for (const [t, n] of h.groups) {
      expect(n >= 2 && n <= copies(t), plain(h)).toBe(true);
      expect(t === 'F' || KINDS.includes(t), t).toBe(true); // never a joker: jokers only stand in
    }
  }
  expect(CARD.map(l => l.text)).toContain('NNNN EEE WWW SSSS');
});

test('tiles away: a joker stands in for a tile of a group of three or more, never in a pair', () => {
  // docs/MAHJONG.md §5, the worked example
  const rack = ['F', 'F', '2B', '2B', '2B', 'J', '4B', '4B', '4B', '6B', '6B', '8D', 'E'];
  expect(away(EVENS, rack)).toBe(3);
  expect(away(EVENS, [...rack.filter(t => t !== '8D'), 'J'])).toBe(2); // the joker won with the 8 Dot
  expect(away(EVENS, tiles(EVENS))).toBe(0);
  // one flower short, every other tile there: a joker cannot be the second flower
  const short = tiles(EVENS).slice(1);
  expect(away(EVENS, [...short, 'J'])).toBe(1);
  expect(away(EVENS, [...short, 'F'])).toBe(0);
  // a spare joker is not counted twice, and tiles the hand has no use for count for nothing
  expect(away(EVENS, ['J', 'J', 'J', '9C', 'N'])).toBe(11);
});

test('alive or dead: pairs need real tiles, bigger groups can lean on jokers', () => {
  const odds = hand('11 333 5555 777 99', 'all in Bams');
  expect(alive(odds, ['1B'], [])).toBe(true);
  expect(alive(odds, ['1B'], ['1B', '1B'])).toBe(true); // one left for the pair
  expect(alive(odds, ['1B'], ['1B', '1B', '1B'])).toBe(false);
  expect(alive(odds, [], ['1B', '1B', '1B'])).toBe(false); // one left, two needed
  expect(alive(odds, [], ['1B', '1B'])).toBe(true);
  expect(alive(odds, ['5B', '5B'], ['5B', '5B'])).toBe(true); // every 5 Bam gone: two jokers finish the four
  expect(alive(odds, ['5B', '5B'], ['5B', '5B', 'J', 'J', 'J', 'J', 'J', 'J', 'J'])).toBe(false); // …but only one joker is left
  expect(alive(EVENS, [], Array<Tile>(7).fill('F'))).toBe(false); // seven of the eight flowers thrown
});

test('a group on show fits a hand only at its full size', () => {
  expect(fits(EVENS, [['2B', 4]])).toBe(true);
  expect(fits(EVENS, [['2B', 3]])).toBe(false);
  expect(fits(EVENS, [['2B', 4], ['6B', 4]])).toBe(true);
  expect(fits(EVENS, [['2B', 4], ['6C', 4]])).toBe(false);
});

// ---------- the questions: every answer is worked out again here, in another way ----------

const row = (q: Question, label: RegExp) => q.rows.find(r => label.test(r.label));
const handOf = (q: Question) => q.rows.find(r => r.hand)!.hand!;
const rackOf = (q: Question) => row(q, /^Your rack$/)!.tiles!;
const tileNamed = (text: string) => [...KINDS, 'F', 'J'].find(t => name(t) === text)!;
/** Can the hand be completed from the rack and the tiles not on view, with jokers only in groups of three or more? */
function makeable(h: Hand, rack: Tile[], seen: Tile[]) {
  const left = (t: Tile) => copies(t) - count(rack, t) - count(seen, t);
  let jokers = count(rack, 'J') + left('J');
  return h.groups.every(([t, n]) => {
    const real = Math.min(n, count(rack, t) + left(t));
    if (n === 2) return real === 2;
    jokers -= n - real;
    return jokers >= 0;
  });
}
const lineOf = (option: string) => CARD.findIndex(l => option.startsWith(`${l.family}: ${l.text}`));

const CHECK: Record<string, (q: Question) => void> = {
  far: q => {
    const [h, rack] = [handOf(q), rackOf(q)];
    const held = h.groups.reduce((sum, [t, n]) => sum + Math.min(n, count(rack, t)), 0);
    const jokerUseful = h.groups.some(([t, n]) => n >= 3 && count(rack, t) < n) ? count(rack, 'J') : 0;
    expect(+q.options[q.answer]).toBe(14 - held - Math.min(jokerUseful, 1));
    expect(count(rack, 'J')).toBeLessThanOrEqual(1);
  },
  closest: q => {
    const rack = rackOf(q);
    const held = (h: Hand) => h.groups.reduce((sum, [t, n]) => sum + Math.min(n, count(rack, t)), 0);
    const chosen = HANDS.find(h => q.options[q.answer] === `${CARD[h.line].family}: ${plain(h)}${h.where ? ', ' + h.where : ''}`)!;
    for (const h of HANDS) if (h !== chosen) expect(held(chosen) - held(h), plain(h)).toBeGreaterThanOrEqual(2);
  },
  pass: q => {
    const [h, rack] = [handOf(q), rackOf(q)];
    const sets = q.options.map(o => o.split(/, | and /).map(tileNamed));
    sets.forEach((set, k) => {
      expect(set.length).toBe(3);
      for (const t of set) expect(count(rack, t), name(t)).toBeGreaterThanOrEqual(count(set, t)); // they are on the rack
      const free = set.every(t => t !== 'J' && !h.groups.some(g => g[0] === t));
      expect(free, q.options[k]).toBe(k === q.answer); // only the answer costs nothing and breaks no rule
    });
  },
  joker: q => {
    const [h, rack] = [handOf(q), rackOf(q)];
    const lacking = h.groups.filter(([t, n]) => count(rack, t) < n);
    expect(lacking.map(g => g[1] - count(rack, g[0]))).toEqual([1, 1]);
    const [p, b] = [lacking.find(g => g[1] === 2)!, lacking.find(g => g[1] > 2)!];
    expect(q.options[q.answer]).toContain(name(b[0]));
    expect(q.options[q.answer]).not.toContain('pair');
    expect(q.options.filter(o => o.includes(`${name(p[0])}s (a pair)`)).length).toBe(1);
    expect(away(h, [...rack, 'J'])).toBe(1); // the joker brings the rack one closer, not two
  },
  swap: q => {
    const rack = rackOf(q);
    const withJoker = q.rows.filter(r => /shows/.test(r.label) && r.tiles!.includes('J')).map(r => r.tiles!.find(t => t !== 'J')!);
    expect(withJoker.length).toBe(1);
    expect(q.options[q.answer]).toBe(name(withJoker[0]));
    for (const o of q.options) expect(rack.map(name)).toContain(o);
    expect(new Set(q.options).size).toBe(q.options.length);
  },
  call: q => {
    const [h, rack, t] = [handOf(q), rackOf(q), row(q, /throws/)!.tiles![0]];
    const group = h.groups.find(g => g[0] === t)!;
    const wins = away(h, [...rack, t]) === 0;
    const completes = group[1] >= 3 && count(rack, t) === group[1] - 1;
    expect(q.answer).toBe(wins || completes ? 0 : 1);
    expect(q.options.length).toBe(2);
  },
  living: q => {
    const [h, rack, thrown] = [handOf(q), rackOf(q), row(q, /Thrown/)!.tiles!];
    expect(q.answer).toBe(makeable(h, rack, thrown) ? 0 : 1);
  },
  reading: q => {
    const shown = q.rows.map(r => [r.tiles![0], r.tiles!.length] as const);
    const lines = q.options.map(lineOf);
    expect(lines.every(i => i >= 0)).toBe(true);
    lines.forEach((i, k) => expect(HANDS.some(h => h.line === i && fits(h, shown)), q.options[k]).toBe(k === q.answer));
    expect(HANDS.filter(h => fits(h, shown)).every(h => h.line === lines[q.answer])).toBe(true); // no other line of the card fits either
  },
  safe: q => {
    const shown = q.rows.slice(0, 2).map(r => [r.tiles![0], r.tiles!.length] as const);
    const could = HANDS.filter(h => fits(h, shown));
    expect(could.length).toBeGreaterThan(0);
    q.options.map(tileNamed).forEach((t, k) => expect(t !== 'J' && could.some(h => h.groups.some(g => g[0] === t)), q.options[k]).toBe(k !== q.answer));
  },
};

/** What every question must be, whatever its kind. */
function sound(q: Question) {
  expect(q.options.length).toBeGreaterThanOrEqual(2);
  expect(q.options.length).toBeLessThanOrEqual(4);
  expect(new Set(q.options).size).toBe(q.options.length);
  expect(q.answer >= 0 && q.answer < q.options.length).toBe(true);
  const rack = row(q, /^Your rack$/)?.tiles;
  if (rack) expect(rack.length).toBe(13);
  // nothing on the table that the set does not hold (the three tiles to choose from in "safe" are loose examples)
  const onView = q.rows.filter(r => r.tiles && !/must throw|You pick/.test(r.label)).flatMap(r => r.tiles!);
  for (const t of new Set(onView)) expect(count(onView, t), `${q.kind}: ${name(t)}`).toBeLessThanOrEqual(copies(t));
  for (const text of [q.say, q.q, q.hint, q.why, ...q.options]) expect(text).not.toMatch(/undefined|NaN|\ba (8|East)|\ban [1-79NWSGRFJ]/);
  CHECK[q.kind](q);
}

test('every kind of question has one right answer, 300 times over', () => {
  for (const [kind, maker] of Object.entries(MAKERS)) {
    const answers = new Set<string>();
    for (let n = 0; n < 300; n++) {
      const q = make(maker, `test:${kind}:${n}`);
      expect(q.kind).toBe(kind);
      sound(q);
      answers.add(q.options[q.answer]);
    }
    expect(answers.size, kind).toBeGreaterThan(1); // never the same answer every time
  }
});

test('the daily questions: three a day, sound, the same for everyone, and not the same every day', () => {
  const kinds = new Set<string>();
  const day = new Date('2026-12-28T12:00:00');
  for (let n = 0; n < 400; n++, day.setDate(day.getDate() + 1)) {
    const seed = 'mahjong:' + day.toISOString().slice(0, 10);
    const qs = questions(seed);
    expect(qs.length).toBe(3);
    qs.forEach(sound);
    kinds.add(qs.map(q => q.kind).join(' '));
    if (n < 5) expect(questions(seed)).toEqual(qs);
  }
  expect(kinds.size).toBe(27); // every mix of the three stages turns up
});

// FACTS=8 npx vitest run tests/mahjong.test.ts prints eight questions of every kind with their answers, for a reviewer to read
if (process.env.FACTS)
  test('fact sheet: a sample of every kind, for reviewers', () => {
    for (const [kind, maker] of Object.entries(MAKERS))
      for (let n = 0; n < +process.env.FACTS!; n++) {
        const q = make(maker, `facts:${kind}:${n}`);
        console.log(
          `\n[${kind}] ${q.say}\n${q.rows.map(r => `  ${r.label}: ${r.hand ? `${plain(r.hand)} (${CARD[r.hand.line].family}${r.hand.where ? ', ' + r.hand.where : ''})` : r.tiles!.map(name).join(', ')}`).join('\n')}\n  Q: ${q.q}\n${q.options.map((o, k) => `   ${k === q.answer ? '→' : ' '} ${o}`).join('\n')}\n  Hint: ${q.hint}\n  Why: ${q.why}`,
        );
      }
  });

test('every lesson deals three different questions of its own kind', () => {
  for (const l of LESSONS) {
    const qs = lessonQuestions(l.id, 'lesson:' + l.id + ':1');
    expect(qs.map(q => q.kind)).toEqual([l.id, l.id, l.id]);
    expect(new Set(qs.map(q => JSON.stringify(q.rows))).size, l.id).toBe(3);
  }
});
