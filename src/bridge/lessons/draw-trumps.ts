import type { Lesson } from '../types';

const RUFFED_NOW =
  'A peek at the cards we cannot see: East\'s ♦6 was East\'s only diamond. East would **ruff** our winner with a small spade, and with two hearts and a club still to lose we would be one down. Trumps first.';
const RUFFED_LATE =
  'A peek at the cards we cannot see: the last trump is East\'s, and East has no diamonds. That diamond would be ruffed — a fourth loser, one down. One more round of spades first.';
const LOW_TRUMP =
  'A small spade would lose the trick to a bigger one — a trump trick we never need to lose, and a fourth loser. We hold the top spades: lead one of those.';
const TRUMPS_ARE_IN =
  'The opponents have no trumps left, so there is nothing more to draw. Keep our last two spades for later and cash the diamonds.';

export default {
  id: 'draw-trumps',
  title: 'Draw trumps first',
  category: 'Declarer play',
  level: 1,
  idea: 'In a suit contract, count your losers. If you can afford them, draw the opponents\' trumps before you cash your winners in the other suits.',
  dealer: 'S',
  hands: {
    N: '943.A86.7432.A65',
    E: 'T86.KQT9.6.KJ974',
    S: 'AKQJ2.752.AKQ.83',
    W: '75.J43.JT985.QT2',
  },
  intro:
    'In a suit contract one suit is **trumps**, and even the smallest trump beats any card of another suit. A player with no cards left in the suit led may **ruff**: play a trump and win the trick.\n\n' +
    'That cuts both ways — an opponent\'s little trump can ruff our ace. So we usually **draw trumps** first: lead trumps until the opponents have none left. Let\'s bid a hand and see why.',
  auction: [
    {
      call: '1S',
      say: 'You are South, and you deal. You have 19 high-card points (ace 4, king 3, queen 2, jack 1) and five spades. What do we open?',
      hint: 'With 12 or more points and five cards in a **major suit** (spades or hearts), open one of that suit.',
      why: '**1♠** — 12 to 21 points and at least five spades.',
      wrong: {
        '1N': '1NT shows 15–17 points. We have 19 — too many — and a fine five-card spade suit to show. Open 1♠.',
        P: 'With 19 points we must open — 12 or more is enough to start the bidding.',
      },
    },
    'P',
    {
      call: '2S',
      why: 'Partner raises to **2♠**. That shows 6–9 points and at least three spades, so we have a **fit**: eight or more spades between us.',
    },
    'P',
    {
      call: '4S',
      say: 'Partner has shown at least 6 points and we have 19: at least 25 together. That is enough for **game** — a contract that earns a big bonus. In spades, game is 4♠: ten tricks. What do we bid?',
      hint: 'We have enough for game even if partner has only 6 points. Bid it.',
      why: '**4♠** — a fit and at least 25 points together: bid the game.',
      wrong: {
        '3S': '3♠ would ask partner to decide. But we already know the answer: 19 plus at least 6 is 25. Bid the game ourselves.',
        P: '2♠ would be safe, but game is worth much more and we have the points for it: 19 plus at least 6 is 25.',
      },
    },
    'P',
    'P',
    'P',
  ],
  play: [
    [
      {
        c: 'DJ',
        why: 'West leads the ♦J. A jack lead usually comes from the top of a row of touching cards, so West should have the ♦10 as well.',
      },
      {
        c: 'D2',
        ask: {
          q: 'In a suit contract we count **losers**: the tricks we expect to lose. Look at our own hand, and let dummy\'s high cards cover what they can. How many losers do we have?',
          options: ['2', '3', '4', '5'],
          answer: 1,
          explain:
            '**Three.** Spades: none — we hold the ♠A ♠K ♠Q ♠J. Hearts: three small ones, and dummy\'s ♥A covers one — 2 losers. Diamonds: ♦A ♦K ♦Q — none. Clubs: two small ones, and dummy\'s ♣A covers one — 1 loser.',
        },
        say: 'We need ten tricks, so we can afford to lose three. The count is fine — provided nothing nasty happens to our winners. Play a small diamond from dummy (the top hand).',
        hint: 'Any of dummy\'s diamonds — they are all small.',
      },
      'D6',
      { c: 'DA', say: 'Win the trick with a top diamond.', hint: 'The ♦A — or the ♦K or ♦Q, they are equal.' },
    ],
    [
      {
        c: 'SA',
        ask: {
          q: 'We hold eight spades between us: five in our hand and three in dummy. How many trumps do the opponents hold?',
          options: ['3', '4', '5', '6'],
          answer: 2,
          explain: '**Five.** Every suit has 13 cards, and 13 − 8 = 5. Any one of those five spades could ruff a winner of ours.',
        },
        say: 'It is tempting to **cash** the ♦K and ♦Q next — simply play off our winners. But if an opponent has run out of diamonds, a small trump takes our winner. So first we **draw trumps**: lead a top spade.',
        hint: 'The ♠A — the ♠K, ♠Q and ♠J are just as good.',
        wrong: { DK: RUFFED_NOW, DQ: RUFFED_NOW, S2: LOW_TRUMP },
      },
      'S5',
      { c: 'S3', hint: 'Any of dummy\'s spades.' },
      { c: 'S6', why: 'Both opponents play a spade. Two of their five trumps have gone.' },
    ],
    [
      {
        c: 'SK',
        say: 'Three trumps are still out. Lead another top spade.',
        hint: 'Another top spade.',
        wrong: { DK: RUFFED_NOW, DQ: RUFFED_NOW, S2: LOW_TRUMP },
      },
      'S7',
      { c: 'S4', hint: 'Either of dummy\'s spades.' },
      { c: 'S8', why: 'Both play a spade again. Four gone — **one is still out**.' },
    ],
    [
      {
        c: 'SQ',
        say: 'One trump is left — and one is all it takes to ruff a diamond. Draw it.',
        hint: 'One more top spade.',
        wrong: { DK: RUFFED_LATE, DQ: RUFFED_LATE, S2: LOW_TRUMP },
      },
      'C2',
      { c: 'S9', hint: 'Dummy\'s last spade.' },
      {
        c: 'ST',
        why: 'West had no spade left and threw a club away; East\'s ♠10 was the fifth and last trump. **Trumps are drawn** — our winners are safe now.',
      },
    ],
    [
      { c: 'DK', say: 'Now cash the diamonds in peace.', hint: 'The ♦K or the ♦Q.', wrong: { S2: TRUMPS_ARE_IN, SJ: TRUMPS_ARE_IN } },
      'D5',
      { c: 'D3', hint: 'A small diamond from dummy.' },
      {
        c: 'C4',
        why: 'See that? East has no diamonds and no trump left, so East can only throw a card away — this time a club. With a trump still in hand, East would have ruffed this trick.',
      },
    ],
    [{ c: 'DQ', hint: 'The other top diamond.', wrong: { S2: TRUMPS_ARE_IN, SJ: TRUMPS_ARE_IN } }, 'D8', { c: 'D4', hint: 'A small diamond from dummy.' }, 'C7'],
    [{ c: 'H2', say: 'Six tricks in. Dummy\'s two aces and our last two trumps will make ten.' }, 'H3', 'HA', 'H9'],
    ['CA', 'C9', 'C3', 'CT'],
    [{ c: 'D7', say: 'Dummy leads its last diamond. We have none left, so we will ruff it — a handy way back to our hand.' }, 'CJ', 'S2', 'D9'],
    [
      'SJ',
      'DT',
      'H6',
      {
        c: 'HT',
        why: '**Ten tricks — contract made.** The last three belong to the opponents: two hearts and a club, exactly the losers we counted.',
      },
    ],
    ['H5', 'H4', 'H8', 'HQ'],
    ['HK', 'H7', 'HJ', 'C5'],
    ['CK', 'C8', 'CQ', 'C6'],
  ],
  autoFrom: 7,
  summary:
    'East started with just one diamond. Had we cashed the ♦K before drawing trumps, East would have ruffed it with a small spade — a fourth loser, and one down.\n\n' +
    '**Count your losers. If you can afford them, draw trumps first, then cash your winners in the other suits.**\n\n' +
    'One warning for later: sometimes another job comes first — ruffing a loser in dummy, or throwing a loser away before we give up the lead. That is why we count before we draw.',
} satisfies Lesson;
