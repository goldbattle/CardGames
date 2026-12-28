// Rules of bridge (docs/BRIDGE.md §1) and lesson compilation/validation. Pure — no DOM.
import type { CallStep, CardStep, Lesson, Seat, Strain } from './types';

export const SEATS: Seat[] = ['N', 'E', 'S', 'W'];
export const SEAT_NAME: Record<Seat, string> = { N: 'North', E: 'East', S: 'South', W: 'West' };
export const SUITS = ['S', 'H', 'D', 'C'] as const;
export const RANKS = 'AKQJT98765432';
const STRAINS = 'CDHSN';
const isBid = (call: string) => /^[1-7][CDHSN]$/.test(call);

export const after = (s: Seat, n = 1): Seat => SEATS[(SEATS.indexOf(s) + n) % 4];
export const sameSide = (a: Seat, b: Seat) => SEATS.indexOf(a) % 2 === SEATS.indexOf(b) % 2;
/** A = 14 … 2 = 2 */
export const rankOf = (card: string) => 14 - RANKS.indexOf(card[1]);
export const parseHand = (h: string): string[] =>
  h.split('.').flatMap((ranks, i) => [...ranks].map(r => SUITS[i] + r));
export const hcp = (cards: string[]) => cards.reduce((n, c) => n + Math.max(0, rankOf(c) - 10), 0);

// ---------- auction ----------

export interface Contract {
  level: number;
  strain: Strain;
  declarer: Seat;
  doubled: '' | 'X' | 'XX';
}

/** May `call` legally follow `calls`? (calls[0] was made by the dealer) */
export function legalCall(calls: string[], call: string): boolean {
  const i = calls.findLastIndex(c => c !== 'P');
  const last = i >= 0 ? calls[i] : '';
  const byOpponents = (calls.length - i) % 2 === 1;
  if (call === 'P') return true;
  if (call === 'X') return isBid(last) && byOpponents;
  if (call === 'XX') return last === 'X' && byOpponents;
  if (!isBid(call)) return false;
  const value = (b: string) => +b[0] * 5 + STRAINS.indexOf(b[1]);
  const lastBid = calls.findLast(isBid);
  return !lastBid || value(call) > value(lastBid);
}

export const auctionOver = (calls: string[]) =>
  calls.length >= 4 && calls.slice(-3).every(c => c === 'P');

export function contractOf(dealer: Seat, calls: string[]): Contract | null {
  const idx = calls.findLastIndex(isBid);
  if (idx < 0) return null;
  const strain = calls[idx][1] as Strain;
  const first = calls.findIndex((c, i) => i % 2 === idx % 2 && isBid(c) && c[1] === strain);
  const tail = calls.slice(idx + 1);
  return {
    level: +calls[idx][0],
    strain,
    declarer: after(dealer, first),
    doubled: tail.includes('XX') ? 'XX' : tail.includes('X') ? 'X' : '',
  };
}

// ---------- play ----------

export function trickWinner(cards: string[], leader: Seat, trump: Strain): Seat {
  let best = 0;
  for (let i = 1; i < cards.length; i++) {
    const [c, b] = [cards[i], cards[best]];
    if (c[0] === b[0] ? rankOf(c) > rankOf(b) : c[0] === trump) best = i;
  }
  return after(leader, best);
}

/** Cards from `hand` that may be played to a trick whose lead was `led` (null = on lead). */
export const legalCards = (hand: string[], led: string | null): string[] => {
  const follow = led ? hand.filter(c => c[0] === led[0]) : [];
  return follow.length ? follow : hand;
};

export interface Sim {
  seats: Seat[]; // who plays each card of `order`
  winners: Seat[]; // who wins each complete trick
  turn: Seat; // who plays the next card
  errors: string[];
}

/** Play `order` — all 52 cards, or the cards so far — out from the full deal, checking ownership and follow-suit. */
export function simulate(
  hands: Record<Seat, string[]>,
  order: string[],
  leader: Seat,
  trump: Strain,
): Sim {
  const left: Record<Seat, string[]> = { N: [...hands.N], E: [...hands.E], S: [...hands.S], W: [...hands.W] };
  const sim: Sim = { seats: [], winners: [], turn: leader, errors: [] };
  for (let i = 0; i < order.length; i++) {
    const pos = i % 4;
    const seat = after(leader, pos);
    const card = order[i];
    const where = `Trick ${(i >> 2) + 1}: ${SEAT_NAME[seat]} plays ${card}`;
    const led = pos ? order[i - pos] : null;
    if (!left[seat].includes(card)) sim.errors.push(`${where} but does not hold it`);
    else if (!legalCards(left[seat], led).includes(card)) sim.errors.push(`${where} but must follow suit`);
    left[seat] = left[seat].filter(c => c !== card);
    sim.seats.push(seat);
    if (pos === 3) {
      leader = trickWinner(order.slice(i - 3, i + 1), leader, trump);
      sim.winners.push(leader);
    }
  }
  sim.turn = after(leader, order.length % 4);
  return sim;
}

// ---------- lessons ----------

export interface Compiled {
  lesson: Lesson;
  hands: Record<Seat, string[]>;
  calls: CallStep[];
  contract: Contract | null;
  cards: CardStep[]; // step text for each of the 52 plays (positional)
  order: string[]; // the scripted cards, in play order
  seats: Seat[];
  winners: Seat[];
  player: Seat[]; // seats the player chooses cards for
  made: number; // tricks won by declarer's side
  goal: number; // tricks the player's side needs (0 if the lesson has no such goal)
  errors: string[];
}

export function compile(lesson: Lesson): Compiled {
  const errors: string[] = [];
  const hands = Object.fromEntries(SEATS.map(s => [s, parseHand(lesson.hands[s])])) as Record<Seat, string[]>;
  const all = SEATS.flatMap(s => hands[s]);
  for (const s of SEATS) if (hands[s].length !== 13) errors.push(`${SEAT_NAME[s]} has ${hands[s].length} cards`);
  if (new Set(all).size !== all.length) errors.push('a card appears twice in the deal');
  for (const c of all) if (!/^[SHDC][AKQJT2-9]$/.test(c)) errors.push(`bad card ${c}`);
  if (!/^[a-z0-9-]+$/.test(lesson.id)) errors.push('id must be lower-case letters, digits and dashes');

  const stepCheck = (what: string, s: CallStep | CardStep, mine: boolean) => {
    if (!mine && (s.hint || s.wrong || ('exact' in s && s.exact)))
      errors.push(`${what}: hint/wrong/exact only belong on the player's own actions`);
    if (s.ask && (s.ask.options.length < 2 || s.ask.options.length > 4 || !(s.ask.answer in s.ask.options)))
      errors.push(`${what}: question needs 2-4 options and a valid answer index`);
  };

  // auction
  const calls = lesson.auction.map(a => (typeof a === 'string' ? { call: a } : a));
  const made: string[] = [];
  calls.forEach((s, i) => {
    const what = `Call ${i + 1} (${SEAT_NAME[after(lesson.dealer, i)]} ${s.call})`;
    if (auctionOver(made)) errors.push(`${what}: the auction is already over`);
    if (!legalCall(made, s.call)) errors.push(`${what}: not a legal call here`);
    stepCheck(what, s, after(lesson.dealer, i) === 'S');
    for (const w of Object.keys(s.wrong ?? {}))
      if (w === s.call || !legalCall(made, w)) errors.push(`${what}: wrong["${w}"] is not a legal alternative`);
    made.push(s.call);
  });
  if (!auctionOver(made)) errors.push('the auction must end with three passes');
  const contract = contractOf(lesson.dealer, made);
  if (!contract) errors.push('the auction has no bid');
  else if (contract.declarer === 'N' && lesson.play) errors.push('North must not be declarer when the hand is played (the player sits South)');
  else if (lesson.category === 'Declarer play' && contract.declarer !== 'S') errors.push('South must be declarer in a Declarer play lesson');
  else if (lesson.category === 'Defence' && contract.declarer === 'S') errors.push('East or West must be declarer in a Defence lesson');

  // play
  const player: Seat[] = contract?.declarer === 'S' ? ['S', 'N'] : ['S'];
  const cards = (lesson.play ?? []).flat().map(p => (typeof p === 'string' ? { c: p } : p));
  const order = cards.map(s => s.c);
  const c: Compiled = { lesson, hands, calls, contract, cards, order, seats: [], winners: [], player, made: 0, goal: 0, errors };
  if (!lesson.play) {
    if (lesson.category !== 'Bidding') errors.push('only Bidding lessons may omit the play');
    return c;
  }
  if (!contract) return c;
  if (lesson.play.length !== 13 || lesson.play.some(t => t.length !== 4)) errors.push('play must be 13 tricks of 4 cards');
  const sim = simulate(hands, order, after(contract.declarer), contract.strain);
  errors.push(...sim.errors);
  c.seats = sim.seats;
  c.winners = sim.winners;
  c.made = sim.winners.filter(w => sameSide(w, contract.declarer)).length;
  const need = contract.level + 6;
  if (lesson.category === 'Declarer play') {
    c.goal = need;
    if (c.made < need) errors.push(`scripted play takes ${c.made} tricks; the contract needs ${need}`);
  } else if (lesson.category === 'Defence') {
    c.goal = 14 - need;
    if (c.made >= need) errors.push(`scripted play lets the contract make (${c.made} tricks)`);
  }
  if (lesson.autoFrom !== undefined && !(Number.isInteger(lesson.autoFrom) && lesson.autoFrom >= 2 && lesson.autoFrom <= 13))
    errors.push('autoFrom must be a trick number from 2 to 13');
  if (sim.errors.length) return c;

  cards.forEach((s, i) => {
    const what = `Trick ${(i >> 2) + 1} card ${s.c}`;
    const mine = player.includes(sim.seats[i]);
    stepCheck(what, s, mine);
    for (const w of Object.keys(s.wrong ?? {}))
      if (!playable(c, order, i).includes(w) || accepts(c, order, i, w))
        errors.push(`${what}: wrong["${w}"] is not a legal alternative (or is accepted as equivalent)`);
  });
  return c;
}

/** Cards the seat on turn at play index `i` may legally play. */
export function playable(c: Compiled, order: string[], i: number): string[] {
  const seat = c.seats[i];
  const gone = new Set(order.slice(0, i));
  const hand = c.hands[seat].filter(x => !gone.has(x));
  return legalCards(hand, i % 4 ? order[i - (i % 4)] : null);
}

/**
 * Is `card` acceptable at play index `i`? Yes if it is the scripted card, or if swapping it with
 * the scripted card leaves the whole hand legal with every trick won by the same seat.
 * Never if the author pinned either card (`exact`) or wrote a `wrong` reply for this one.
 */
export function accepts(c: Compiled, order: string[], i: number, card: string): boolean {
  if (card === order[i]) return true;
  if (c.cards[i].exact || !c.contract) return false;
  const j = order.indexOf(card, i + 1);
  if (j < 0 || c.seats[j] !== c.seats[i] || c.cards[j].exact || c.cards[i].wrong?.[c.order[j]]) return false;
  const swapped = order.slice();
  [swapped[i], swapped[j]] = [swapped[j], swapped[i]];
  const sim = simulate(c.hands, swapped, after(c.contract.declarer), c.contract.strain);
  return !sim.errors.length && sim.winners.every((w, k) => w === c.winners[k]);
}

/**
 * Lesson text names the scripted cards. Where the player chose an equivalent card instead, name the
 * card actually in that role.
 * A holding such as "♥K Q 5" or "♠K-Q-J" is left alone: it lists the same cards either way.
 */
export function relabel(c: Compiled, order: string[], text: string): string {
  return text.replace(/([♠♥♦♣])(10|[AKQJ2-9])(?![ -](?:10|[AKQJ2-9])(?![a-z]))/g, (m, suit: string, rank: string) => {
    const at = c.order.indexOf('SHDC'['♠♥♦♣'.indexOf(suit)] + (rank === '10' ? 'T' : rank));
    if (at < 0 || order[at] === c.order[at]) return m;
    return '♠♥♦♣'['SHDC'.indexOf(order[at][0])] + (order[at][1] === 'T' ? '10' : order[at][1]);
  });
}
