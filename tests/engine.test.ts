import { expect, test } from 'vitest';
import { accepts, auctionOver, compile, contractOf, legalCall, relabel, trickWinner } from '../src/bridge/engine';
import { lessons } from '../src/bridge/lessons';
import type { Lesson } from '../src/bridge/types';

test('an equally good card is accepted — unless the author wrote a wrong-reply for it or pinned either card', () => {
  const lesson = lessons.find(l => l.id === 'count-winners')!;
  const c = compile(lesson);
  const i = c.order.indexOf('D5'); // trick 2, South follows with a small diamond; the 8 does the same job
  expect(c.errors).toEqual([]);
  expect(accepts(c, c.order, i, 'D8')).toBe(true);
  expect(accepts(c, c.order, i, 'DA')).toBe(false);

  const marked: Lesson = structuredClone(lesson);
  marked.play![1][2] = { c: 'D5', wrong: { D8: 'not this one' } };
  expect(accepts(compile(marked), c.order, i, 'D8')).toBe(false);

  const pinned: Lesson = structuredClone(lesson);
  pinned.play![9][0] = { c: 'D8', exact: true }; // the later place where the 8 is scripted
  expect(accepts(compile(pinned), c.order, i, 'D8')).toBe(false);
});

test('after an equivalent card is chosen, text names the cards as they now are; holdings stay', () => {
  const c = compile(lessons.find(l => l.id === 'count-winners')!);
  const [i, j] = [c.order.indexOf('D5'), c.order.indexOf('D8')];
  const order = c.order.slice();
  [order[i], order[j]] = [order[j], order[i]]; // the player followed with the ♦8, keeping the ♦5
  expect(relabel(c, order, 'Our ♦8 is not a winner. The ♦J beats the ♦8.')).toBe('Our ♦5 is not a winner. The ♦J beats the ♦5.');
  expect(relabel(c, order, 'We held ♦A K 8 5 and ♦8-5 at the end; the ♦10 9 too.')).toBe('We held ♦A K 8 5 and ♦8-5 at the end; the ♦10 9 too.');
  expect(relabel(c, c.order, 'Our ♦8.')).toBe('Our ♦8.'); // nothing swapped, nothing renamed
});

test('the rules of the auction and of a trick', () => {
  expect(legalCall([], '1C')).toBe(true);
  expect(legalCall(['1N'], '1S')).toBe(false); // not higher
  expect(legalCall(['1N', 'P'], '2C')).toBe(true);
  expect(legalCall(['1S'], 'X')).toBe(true); // an opponent's bid
  expect(legalCall(['1S', 'P'], 'X')).toBe(false); // partner's bid
  expect(legalCall(['1S', 'X'], 'XX')).toBe(true);
  expect(legalCall(['1S', 'X', 'P'], 'XX')).toBe(false); // our own side's double
  expect(legalCall(['1S', 'X', 'XX'], 'X')).toBe(false);
  expect(legalCall(['1S', 'X', 'XX'], '1N')).toBe(true);

  expect(auctionOver(['P', 'P', 'P'])).toBe(false); // the fourth player may still open
  expect(auctionOver(['P', 'P', 'P', 'P'])).toBe(true);
  expect(auctionOver(['1N', 'P', 'P', 'P'])).toBe(true);
  expect(auctionOver(['1N', 'P', 'P'])).toBe(false);

  expect(contractOf('S', ['P', 'P', 'P', 'P'])).toBeNull();
  // North named hearts first, so North declares although South bid the game
  expect(contractOf('N', ['1H', 'P', '4H', 'X', 'P', 'P', 'P'])).toEqual({ level: 4, strain: 'H', declarer: 'N', doubled: 'X' });
  expect(contractOf('W', ['1H', '1S', 'P', '2S', 'P', 'P', 'P'])).toEqual({ level: 2, strain: 'S', declarer: 'N', doubled: '' });

  expect(trickWinner(['S2', 'SA', 'H3', 'SK'], 'W', 'N')).toBe('N'); // no trumps: highest of the suit led
  expect(trickWinner(['S2', 'SA', 'H3', 'SK'], 'W', 'H')).toBe('E'); // a small trump beats the ace
  expect(trickWinner(['D5', 'S2', 'S9', 'D9'], 'N', 'S')).toBe('S'); // over-ruff
  expect(trickWinner(['D5', 'CA', 'D9', 'D2'], 'N', 'N')).toBe('S'); // a discard never wins
});
