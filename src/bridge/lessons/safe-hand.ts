import type { Lesson } from '../types';

const DIAMOND_FROM_DUMMY =
  'A diamond from dummy lets the defender with the ♦K win a trick. If that is East, a spade comes back through our king. Try clubs first: that finesse can only lose to West.';
const HEART_TO_HAND =
  'A small heart does no harm, but the only reason to go to our hand is a diamond finesse — and that one can lose to East, the danger hand. The club finesse starts from dummy.';
const LETS_EAST_IN =
  'Anything but the ace risks letting East, the danger hand, win this trick. A peek at the cards we cannot see: East does hold the ♦K, and would lead a spade through our king. West takes four spade tricks: two down (two tricks short). Take the ace.';

export default {
  id: 'safe-hand',
  title: 'The safe hand',
  category: 'Declarer play',
  level: 3,
  idea: 'When you must risk losing the lead, lose it to the defender who cannot hurt you — and keep the dangerous one off lead.',
  dealer: 'S',
  hands: {
    N: 'Q4.Q52.AQJ62.743',
    E: 'T92.J974.KT5.862',
    S: 'K75.AK6.84.AQJT9',
    W: 'AJ863.T83.973.K5',
  },
  intro:
    'Sometimes one defender can beat us if they get the lead, and the other cannot. We call them the **danger hand** and the **safe hand**.\n\n' +
    'When we have a choice of plays, we pick the one that can only lose the lead to the safe hand. Watch the spades on this deal.',
  auction: [
    {
      call: '1N',
      say: 'You are South, and you deal. You have 17 high-card points (ace 4, king 3, queen 2, jack 1) and a balanced hand — no very short suit. What do we open?',
      hint: 'A balanced hand with 15, 16 or 17 points has its own opening bid.',
      why: '**1NT** — 15 to 17 points and a balanced hand.',
      wrong: {
        '1C': 'Clubs is our longest suit, but 1NT describes this hand far better: 15–17 points, balanced, all in one bid.',
        P: 'With 17 points we must open — 12 or more is enough to start the bidding.',
      },
    },
    'P',
    {
      call: '3N',
      why: 'Partner\'s 3NT shows 10 to 15 points. With our 17 that is at least 27 — plenty for **game**, a contract that earns a big bonus. In no-trumps, game is 3NT: nine tricks.',
    },
    'P',
    { call: 'P', say: 'Partner has chosen the contract. We have nothing to add.', hint: 'Game is bid. Just pass.' },
    'P',
  ],
  play: [
    [
      { c: 'S6', why: 'West leads the ♠6 — a low card, usually the fourth-highest of a long suit.' },
      {
        c: 'SQ',
        say: 'Dummy has ♠Q 4, we have ♠K 7 5. If West has led away from the ace, dummy\'s queen wins this trick. If East has the ace, nothing is lost: our king is still guarded. Try her now — it is her only chance.',
        hint: 'Dummy\'s ♠Q.',
        wrong: {
          S4: 'Then East need only play a middling spade to force out our king. Dummy\'s queen is left alone for the ace to swallow, and the whole suit runs against us. Play the queen now, while she can still win.',
        },
      },
      { c: 'S2', why: 'East plays low. With the ace, East would have taken the queen — so **West has the ♠A**.' },
      {
        c: 'S5',
        hint: 'A small spade — keep the king.',
        wrong: { SK: 'Dummy\'s queen is already winning this trick. Keep the king: we will need him later.' },
      },
    ],
    [
      {
        c: 'C3',
        ask: {
          q: 'Our own hand still holds the ♠K and one small spade, and West has the ♠A. Which defender can hurt us by leading a spade?',
          options: ['West', 'East', 'Either of them'],
          answer: 1,
          explain: '**East.** A spade from East comes **through** our king: we must play before West, whose ace is waiting. If West leads spades, we play last and the king scores. East is the **danger hand**; West is the **safe hand**.',
        },
        say: 'Counting the ♠Q, we have six sure tricks; clubs can bring three more. A club **finesse** — low from dummy, and we play the queen, hoping East has the king — can only lose to West. Lead a small club.',
        hint: 'A small club from dummy.',
        wrong: {
          DQ: DIAMOND_FROM_DUMMY,
          DJ: DIAMOND_FROM_DUMMY,
          D6: DIAMOND_FROM_DUMMY,
          D2: DIAMOND_FROM_DUMMY,
          DA: 'Keep the ♦A: it guards the diamonds. Play it now and, if West wins a club trick, a diamond might reach East — who then leads a spade through our king.',
          S4: 'That does East\'s job for the defence: we would have to play from our ♠K before West, whose ace is waiting — the very thing we are trying to prevent.',
          H2: HEART_TO_HAND,
          H5: HEART_TO_HAND,
          HQ: 'The ♥Q does no harm, but it leaves us in dummy with the same choice to make. Start the club finesse now: lead a small club.',
        },
      },
      'C2',
      {
        c: 'CQ',
        say: 'East plays low. Take the finesse.',
        hint: 'The ♣Q, ♣J, ♣10 or ♣9 — they are equal.',
        wrong: {
          CA: 'The ace would do no harm, but the finesse is free: if it loses, it loses to West, the safe hand. And if East has the king, we lose no club trick at all. Play the queen.',
        },
      },
      {
        c: 'CK',
        why: 'The finesse loses — but to **West**, the safe hand. A spade from West would only give our king a trick.',
      },
    ],
    [
      { c: 'D9', why: 'So West tries a diamond instead, hoping East has the king.' },
      {
        c: 'DA',
        exact: true,
        ask: {
          q: 'Suppose we take the ♦A. How many tricks do we have then? Count the ♠Q we have won, the top hearts, the ♦A and our clubs now the ♣K has gone.',
          options: ['7', '8', '9'],
          answer: 2,
          explain: '**Nine.** Spades: the ♠Q = 1. Hearts: ♥A ♥K ♥Q = 3. Diamonds: ♦A = 1. Clubs: the ♣A and three more, all winners now the king has gone = 4. That is 1 + 3 + 1 + 4 = 9.',
        },
        say: 'Nine tricks without a finesse. And a diamond finesse could lose to **East** — the one defender we must keep off lead. So which diamond from dummy?',
        hint: 'Dummy\'s ♦A. No finesse.',
        why: 'No finesse, no risk.',
        wrong: { DQ: LETS_EAST_IN, DJ: LETS_EAST_IN, D6: LETS_EAST_IN, D2: LETS_EAST_IN },
      },
      'D5',
      { c: 'D4', hint: 'Your smallest diamond.' },
    ],
    [
      { c: 'H2', say: 'The rest is easy: a heart to our hand, four club tricks, then the other top hearts.' },
      'H4',
      'HA',
      'H3',
    ],
    ['CA', 'C5', 'C4', 'C6'],
    ['CJ', 'D3', 'C7', 'C8'],
    ['CT', 'D7', 'D2', 'S9'],
    ['C9', 'S3', 'D6', 'DT'],
    ['HK', 'H8', 'H5', 'H7'],
    ['H6', 'HT', 'HQ', { c: 'H9', why: '**Nine tricks — contract made.**' }],
    ['DQ', { c: 'DK', why: 'Look: East had the ♦K all along. The diamond finesse would have lost — to the danger hand.' }, 'D8', 'S8'],
    [
      { c: 'ST', why: 'And here is the spade through our king that we were afraid of. Too late to matter.' },
      'SK',
      'SA',
      'S4',
    ],
    ['SJ', 'DJ', 'HJ', 'S7'],
  ],
  autoFrom: 4,
  summary:
    'Both finesses were losers today. The club finesse lost to West, who could not attack spades. The diamond finesse would have lost to East: a spade through our king, and 3NT fails.\n\n' +
    '**When you must risk losing the lead, lose it to the safe hand.** Work out early which defender is dangerous, and why. There is not always a safe way — then we just take our best chance.',
} satisfies Lesson;
