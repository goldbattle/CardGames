import type { Lesson } from '../types';

const CLUB_TOO_EARLY =
  'Not yet! The ♣A is the only way into dummy. Use it now and our ♦K and ♦Q block the suit — we could never get back to dummy\'s long diamonds. Cash the top diamonds from our hand first.';
const CLUB_ONE_MORE =
  'One more diamond first. While we still hold a top diamond the suit is blocked, and the ♣A is our only way into dummy. Cash our last diamond, then cross.';
const WINNER_WILL_KEEP = 'That is a winner, and it will still be one later. The diamonds need untangling first — lead a top diamond from our hand.';
const LOW_HEART_GIVES_LEAD =
  'That gives up the lead, and a switch to clubs would then knock out dummy\'s ♣A before the diamonds are untangled. Lead a top diamond from our hand.';
const TWO_ON_ONE = 'That puts two of our high diamonds on the same trick, and we need all five diamond tricks. Play low from dummy.';

export default {
  id: 'unblock',
  title: 'Unblock the long suit',
  category: 'Declarer play',
  level: 2,
  idea: 'Play the high cards from the short hand first, so the long suit can run.',
  dealer: 'S',
  hands: {
    N: 'J53.73.AJ642.A63',
    E: 'QT4.962.T985.QJ8',
    S: 'A862.AK4.KQ.9752',
    W: 'K97.QJT85.73.KT4',
  },
  intro:
    'Sometimes our own winners get in each other\'s way. A suit is **blocked** when the short hand is left holding a high card and cannot get across to the winners in the long hand.\n\n' +
    'The cure is simple: **play the high cards from the short hand first.** Watch the diamonds on this hand.',
  auction: [
    {
      call: '1N',
      say: 'You are South, and you deal. You have 16 high-card points and a balanced hand. What do we open?',
      hint: 'A balanced hand with 15, 16 or 17 points has its own opening bid.',
      why: '**1NT** — 15 to 17 points and a balanced hand.',
      wrong: {
        '1S': 'Opening 1♠ promises five spades; we have four. 1NT describes the hand in one bid: 15–17 points, balanced.',
        P: 'With 16 points we must open — 12 or more is enough to start the bidding.',
      },
    },
    'P',
    {
      call: '3N',
      why: 'Partner bids **3NT**, showing 10 to 15 points. With our 15–17 that is at least 25 — enough for **game**, a contract that earns a big bonus. In no-trumps game is 3NT: nine tricks.',
    },
    'P',
    { call: 'P', say: 'Partner has chosen the contract. We have nothing to add.', hint: 'Game is bid. Just pass.' },
    'P',
  ],
  play: [
    [
      { c: 'HQ', why: 'West leads the ♥Q — the top of a row of touching cards, so West should have the ♥J as well, and probably the ♥10.' },
      {
        c: 'H3',
        ask: {
          q: 'We need 9 tricks. Count the top winners in both hands together. How many?',
          options: ['7', '8', '9'],
          answer: 1,
          explain: '**Eight.** Spades: ♠A = 1. Hearts: ♥A ♥K = 2. Diamonds: ♦A ♦K ♦Q ♦J = 4. Clubs: ♣A = 1. The ninth is dummy\'s fifth diamond: after four rounds the opponents will usually have none left.',
        },
        say: 'So we want all five diamond tricks. First, play low from dummy.',
        hint: 'Either of dummy\'s small hearts.',
      },
      'H2',
      {
        c: 'HK',
        say: 'Win this one. We plan to take nine tricks without ever giving up the lead, so there is nothing to wait for.',
        hint: 'The ♥K or the ♥A — they are equal.',
        wrong: {
          H4: 'Holding back a winner (a hold-up) helps when we must give up the lead later. Here we need not — and playing low lets West switch to clubs and knock out dummy\'s ♣A, our only way to reach the long diamonds. Win this trick.',
        },
      },
    ],
    [
      {
        c: 'DK',
        ask: {
          q: 'Dummy has five diamonds; we have only the ♦K and ♦Q. Apart from the diamonds themselves, how many high cards will get us into dummy?',
          options: ['None', 'One', 'Two'],
          answer: 1,
          explain: '**One: the ♣A.** A card that gets us into a hand is called an **entry**. So the order matters: if the ♣A goes too early, or our ♦K and ♦Q are still in the way, dummy\'s long diamonds are stranded.',
        },
        say: '**High cards from the short hand first.** Ours is the short hand. **Cash** (simply play off) the ♦K and ♦Q now, and save dummy\'s ♣A for the trip across afterwards.',
        hint: 'Lead a top diamond from your own hand.',
        wrong: {
          C2: CLUB_TOO_EARLY,
          C5: CLUB_TOO_EARLY,
          C7: CLUB_TOO_EARLY,
          C9: CLUB_TOO_EARLY,
          SA: WINNER_WILL_KEEP,
          HA: WINNER_WILL_KEEP,
          H4: LOW_HEART_GIVES_LEAD,
        },
      },
      'D3',
      {
        c: 'D2',
        say: 'From dummy play **low**. The ♦A stays where it is.',
        hint: 'Dummy\'s smallest diamond.',
        wrong: { DA: TWO_ON_ONE, DJ: TWO_ON_ONE },
      },
      'D5',
    ],
    [
      {
        c: 'DQ',
        say: 'Now the other top diamond from our hand.',
        hint: 'Your last diamond.',
        wrong: { C2: CLUB_ONE_MORE, C5: CLUB_ONE_MORE, C7: CLUB_ONE_MORE, C9: CLUB_ONE_MORE, H4: LOW_HEART_GIVES_LEAD },
      },
      'D7',
      {
        c: 'D4',
        say: 'Low from dummy again. It is tempting to overtake with the ♦A to be in dummy — but that spends two high cards on one trick.',
        hint: 'A small diamond from dummy.',
        why: 'Our hand has no diamonds left, and dummy still has the ♦A, the ♦J and a small one. The suit is **unblocked**.',
        wrong: {
          DA: 'Overtaking spends two top diamonds on one trick. Then the suit runs only if the opponents\' six diamonds divide 3–3 — about one time in three. Play low, and a 4–2 division cannot hurt us.',
          DJ: TWO_ON_ONE,
        },
      },
      'D8',
    ],
    [
      {
        c: 'C2',
        say: 'Now use the entry we saved. Lead a club to dummy\'s ace.',
        hint: 'A small club from your hand.',
        wrong: {
          SA: 'That winner will keep. Dummy\'s diamonds are ready — cross to dummy with a club.',
          HA: 'That winner will keep. Dummy\'s diamonds are ready — cross to dummy with a club.',
        },
      },
      'C4',
      {
        c: 'CA',
        hint: 'Dummy\'s ♣A.',
        wrong: {
          C3: 'No need to lose this trick. Win with the ace — dummy\'s diamonds are ready to run.',
          C6: 'No need to lose this trick. Win with the ace — dummy\'s diamonds are ready to run.',
        },
      },
      { c: 'C8', why: 'We are in dummy, and the diamonds are ready to run.' },
    ],
    [{ c: 'DA', say: 'Dummy\'s diamonds now run: the ace, the jack and the last little one.' }, 'D9', 'C5', 'S7'],
    ['DJ', 'DT', 'C7', 'CT'],
    ['D6', 'H6', 'C9', 'H5'],
    [{ c: 'S3', say: 'Seven tricks in. Back to our hand for the ♠A and the other top heart.' }, 'S4', 'SA', 'S9'],
    ['HA', 'H8', 'H7', { c: 'H9', why: '**Nine tricks — contract made**: five diamonds, two hearts, a spade and a club.' }],
    ['H4', 'HJ', 'C3', 'CJ'],
    ['HT', 'C6', 'CQ', 'S2'],
    ['SK', 'S5', 'ST', 'S6'],
    ['CK', 'SJ', 'SQ', 'S8'],
  ],
  autoFrom: 5,
  summary:
    'Five diamond tricks — and the order made them. Had we crossed to the ♣A first, or put dummy\'s ace on one of our top diamonds, the diamonds would not have produced five tricks and 3NT would have failed.\n\n' +
    '**Play the high cards from the short hand first.** Then cross to the long hand and enjoy the rest.',
} satisfies Lesson;
