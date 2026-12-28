import type { Lesson } from '../types';

const D8 = { D8: 'The ♦8 is not a winner — East still has the ♦J. East would win, and if East has a heart to lead, West\'s hearts run and 3NT goes down. Stick to the nine winners we counted.' };
const SQ = { SQ: 'That puts two of our top spades on one trick — three spade winners become two. Play low from dummy.' };

export default {
  id: 'count-winners',
  title: 'Count your winners',
  category: 'Declarer play',
  level: 1,
  idea: 'In no-trumps, count the tricks you can take right now. If you have enough, take them.',
  dealer: 'S',
  hands: {
    N: 'Q72.A84.Q63.A752',
    E: 'J963.63.JT97.J84',
    S: 'AK4.972.AK85.K93',
    W: 'T85.KQJT5.42.QT6',
  },
  intro:
    'Welcome! Good declarers do one thing before they touch a card: they **count**.\n\n' +
    'In a no-trump contract we count our **winners** — tricks we can take right now, without letting the opponents in. Let\'s bid this hand, then count together.',
  auction: [
    {
      call: '1N',
      say: 'You are South, and you deal. Count your high-card points: ace 4, king 3, queen 2, jack 1. You have 17, and a balanced hand (no empty or one-card suit, and at most one two-card suit). What do we open?',
      hint: 'A balanced hand with 15, 16 or 17 points has its own special opening bid.',
      why: '**1NT** shows 15–17 points and a balanced hand — partner now knows a lot about us.',
      wrong: {
        '1D': 'Diamonds is our longest suit, but 1NT describes this hand far better: 15–17 points, balanced, all in one bid.',
        P: 'With 17 points we must open — 12 or more is enough to start the bidding.',
      },
    },
    'P',
    {
      call: '3N',
      why: 'Partner bids **3NT**, showing 10 to 15 points. With our 15–17 that is at least 25 — enough for **game**, a contract that earns a big bonus. In no-trumps game is 3NT: nine tricks.',
    },
    'P',
    { call: 'P', say: 'Partner has placed the contract. Nothing more to say.', hint: '3NT is where we want to be. Just pass.' },
    'P',
  ],
  play: [
    [
      {
        c: 'HK',
        why: 'West leads the ♥K — the top of a row of touching high cards. West probably has the ♥Q and ♥J too, and wants to knock out our ace.',
      },
      {
        c: 'HA',
        ask: {
          q: 'We need 9 tricks. How many can we take right now, without ever losing the lead? Count each suit: both hands together.',
          options: ['7', '8', '9', '10'],
          answer: 2,
          explain: '**Nine.** Spades: ♠A ♠K ♠Q = 3. Hearts: ♥A = 1. Diamonds: ♦A ♦K ♦Q = 3. Clubs: ♣A ♣K = 2. That is 3 + 1 + 3 + 2 = 9 — exactly our contract.',
        },
        say: 'Nine winners, nine needed. So the plan is simple: win this trick and take our nine tricks. Choose a card from dummy (the top hand).',
        hint: 'Dummy has only one heart that can beat the king.',
        why: 'Now West\'s hearts are ready to run — if they ever get the lead. So we must not let them have it.',
        wrong: {
          H4: 'Playing low lets the ♥K win. It happens to cost nothing here, but holding an ace back is for when we must lose the lead later — here we never do. Nine winners: take the ace.',
          H8: 'That lets the ♥K win. It happens to cost nothing here, but holding an ace back is for when we must lose the lead later — here we never do. Nine winners: take the ace.',
        },
      },
      'H3',
      'H2',
    ],
    [
      {
        c: 'DQ',
        say: 'Diamonds first. Dummy has fewer diamonds than we do, so play dummy\'s high card first — **high card from the short hand** — to keep the suit running smoothly.',
        hint: 'Dummy\'s highest diamond.',
        wrong: {
          CA: 'That is one of our nine winners, so no harm done — but let\'s follow the plan and start with diamonds, top card from dummy.',
          D3: 'That works, but it is tidier to play the high card from the shorter holding first. Try dummy\'s ♦Q.',
          D6: 'That works, but it is tidier to play the high card from the shorter holding first. Try dummy\'s ♦Q.',
        },
      },
      'D7',
      {
        c: 'D5',
        say: 'From our own hand a small diamond — dummy\'s queen is already winning.',
        hint: 'Your smallest diamond.',
        wrong: { DA: 'That puts two of our top diamonds on one trick — three diamond winners become two. Play low.', DK: 'That puts two of our top diamonds on one trick — three diamond winners become two. Play low.' },
      },
      'D2',
    ],
    [{ c: 'D3', say: 'Now a small diamond across to our hand.', hint: 'Dummy\'s low diamond.' }, 'D9', { c: 'DA', hint: 'Win it with a top diamond.', wrong: { D8: 'The ♦8 does not win — East\'s ♦9 beats it. Take the trick with a top diamond.' } }, 'D4'],
    [
      {
        c: 'DK',
        say: 'And the other top diamond.',
        hint: 'Your other top diamond.',
        wrong: { D8: 'The ♦8 is not one of our nine winners — a higher diamond is still out against it. Play the top one.' },
      },
      'C6',
      'D6',
      {
        c: 'DT',
        why: 'West threw a club — no diamonds left. So the one diamond still out, the ♦J, is East\'s, and it beats our ♦8. Good thing we never counted the ♦8 as a winner.',
      },
    ],
    [{ c: 'SA', say: 'Three tricks in spades next: ace and king from our hand, then across to dummy\'s queen.', hint: 'Start with a top spade from your hand.', wrong: D8 }, 'S5', { c: 'S2', hint: 'Dummy\'s smallest spade — keep the queen for later.', wrong: SQ }, 'S3'],
    [{ c: 'SK', hint: 'The other top spade.', wrong: D8 }, 'S8', { c: 'S7', hint: 'Dummy\'s small spade — the queen is for the next trick.', wrong: SQ }, 'S6'],
    [{ c: 'S4', say: 'Now the small spade to dummy.', hint: 'Lead your last spade.', wrong: D8 }, 'ST', { c: 'SQ', hint: 'Dummy\'s queen wins this.' }, 'S9'],
    [{ c: 'CA', say: 'Seven tricks in. The ♣A and ♣K make nine.', hint: 'Dummy\'s top club.' }, 'C4', { c: 'C3', hint: 'Your smallest club.', wrong: { CK: 'That puts our two top clubs on one trick — two club winners become one. Play low.' } }, 'CT'],
    [
      { c: 'C2', hint: 'A small club towards your king.' },
      'C8',
      {
        c: 'CK',
        hint: 'Win with the king.',
        wrong: { C9: 'Only the king is sure to win this trick — the ♣Q and ♣J are still out. Lose it and we lose the lead with eight tricks. Take the king: it is our ninth winner.' },
      },
      { c: 'CQ', why: '**Nine tricks — contract made.** The opponents can have the rest.' },
    ],
    ['D8', 'H5', 'C5', 'DJ'],
    ['H6', 'H7', 'HT', 'H4'],
    ['HQ', 'H8', 'SJ', 'H9'],
    ['HJ', 'C7', 'CJ', 'C9'],
  ],
  autoFrom: 10,
  summary:
    'Look at what West had waiting: four more heart tricks. Had we tried anything fancy and lost the lead after the ♥A had gone, 3NT would have gone down.\n\n' +
    '**Count your winners before you play.** With enough to make the contract, take them — no risks, no extras.',
} satisfies Lesson;
