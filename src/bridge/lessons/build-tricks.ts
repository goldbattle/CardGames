import type { Lesson } from '../types';

const CLUBS_CAN_WAIT =
  'No harm done — the clubs are winners now and will still be winners later. But do the important job first: lead a diamond and knock out the ♦A while we still stop the spades.';
const HEARTS_NO_HELP =
  'Hearts cannot help: the opponents hold both the ♥A and the ♥K. They win, knock out our last spade stopper, and we still have the ♦A to drive out — too late. Lead a diamond instead.';

export default {
  id: 'build-tricks',
  title: 'Build the tricks you need',
  category: 'Declarer play',
  level: 1,
  idea: 'Short of tricks in no-trumps? Knock out the opponents\' ace first, while you still hold a stopper in the suit they led.',
  dealer: 'S',
  hands: {
    N: '74.J62.KQJT.QJ83',
    E: '952.AT85.A943.95',
    S: 'AK6.Q73.852.AK74',
    W: 'QJT83.K94.76.T62',
  },
  intro:
    'With nine winners in 3NT we simply take them. More often we are a few tricks short and have to **build** the extra ones.\n\n' +
    'The secret is the order. Build first, while we still hold a **stopper** — a high card that stops the opponents running their long suit.',
  auction: [
    {
      call: '1N',
      say: 'You are South, and you deal. You have 16 high-card points (ace 4, king 3, queen 2, jack 1) and a balanced hand. What do we open?',
      hint: 'A balanced hand with 15, 16 or 17 points has its own opening bid.',
      why: '**1NT** — 15 to 17 points and a balanced hand.',
      wrong: {
        '1C': 'Clubs is our longest suit, but 1NT says much more in one bid: 15–17 points and a balanced hand.',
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
      {
        c: 'SQ',
        why: 'West leads the ♠Q — the top of a row of touching cards. West should have the ♠J as well, and probably the ♠10 — most likely in a long suit.',
      },
      {
        c: 'S4',
        ask: {
          q: 'We need 9 tricks. How many can we take right now, without giving up the lead? Count both hands together.',
          options: ['5', '6', '7', '9'],
          answer: 1,
          explain: '**Six.** Spades: ♠A ♠K = 2. Clubs: ♣A ♣K ♣Q ♣J = 4. Hearts: none — the ♥A and ♥K are missing. Diamonds: none yet — the ♦A is missing. 2 + 4 = 6, so we are three short.',
        },
        say: 'Three more tricks must come from somewhere — we will find them in a moment. First play a small spade from dummy (the top hand).',
        hint: 'Either of dummy\'s spades — both are small.',
      },
      'S2',
      {
        c: 'SK',
        ask: {
          q: 'Where can the three extra tricks come from? Look at dummy.',
          options: ['Hearts', 'Diamonds', 'Clubs'],
          answer: 1,
          explain: '**Diamonds.** Dummy\'s ♦K ♦Q ♦J ♦10 are missing only the ace. Once the ♦A has been played, the other three are winners. We just have to make the opponents take their ace.',
        },
        say: 'Now win this trick. We have two spade stoppers, the ♠A and the ♠K — use one of them.',
        hint: 'The ♠K or the ♠A — they are equal.',
        why: 'One stopper used, **one still in our hand**. That second stopper is what gives us time.',
        wrong: {
          S6: 'Playing low hands West the lead for nothing. West could switch to hearts, our weak suit — and a peek at the cards we cannot see says that would beat us. We have two spade stoppers: take the trick.',
        },
      },
    ],
    [
      {
        c: 'D2',
        say: 'The key moment. It is tempting to **cash** (simply play off) our other five winners first — but one of them is our last spade **stopper**. So we go after the ♦A **now**, while that stopper still guards us. Lead a diamond towards dummy.',
        hint: 'Any small diamond from your hand.',
        wrong: {
          SA: 'That is our last spade stopper. Once it has gone, the defenders can win the ♦A, run West\'s long spades and take the ♥A and ♥K as well — two down on this deal. Keep it, and lead a diamond.',
          S6: 'A low spade just hands the defenders a trick in their own suit, and our last stopper will soon follow. Lead a diamond: the ♦A is the card we need out of the way.',
          CA: CLUBS_CAN_WAIT,
          CK: CLUBS_CAN_WAIT,
          HQ: HEARTS_NO_HELP,
          H7: HEARTS_NO_HELP,
          H3: HEARTS_NO_HELP,
        },
      },
      'D6',
      { c: 'DK', say: 'Play one of dummy\'s high diamonds.', hint: 'Dummy\'s ♦K, ♦Q, ♦J and ♦10 are all equal — any of them.' },
      { c: 'DA', why: 'East takes the ♦A — exactly what we wanted. Dummy\'s other three diamonds are now winners.' },
    ],
    [
      { c: 'S9', why: 'East leads back West\'s suit, as good defenders do.' },
      {
        c: 'SA',
        say: 'Here is why we kept a stopper. Win this spade.',
        hint: 'Your top spade.',
        why: 'Our second stopper has done its job.',
        wrong: {
          S6: 'Ducking costs nothing on this deal, but there is no reason to wait: we have nine tricks ready as soon as we win this one. Take it with the top spade.',
        },
      },
      'S3',
      { c: 'S7', why: 'We have the lead back and nothing left to knock out. Count again: 2 spades + 3 diamonds + 4 clubs = **9 tricks**.' },
    ],
    [{ c: 'CA', say: 'All that is left is to cash them. Clubs first: two top clubs from our hand, then a small one across to dummy.' }, 'C2', 'C3', 'C5'],
    ['CK', 'C6', 'C8', 'C9'],
    ['C4', 'CT', 'CQ', 'D3'],
    ['CJ', 'D4', 'C7', 'D7'],
    [{ c: 'DQ', say: 'And now the three diamond tricks we built.' }, 'D9', 'D5', 'H4'],
    ['DJ', 'H5', 'D8', 'S8'],
    ['DT', 'H8', 'S6', { c: 'H9', why: '**Nine tricks — contract made.** The last three belong to the opponents.' }],
    ['H2', 'HT', 'HQ', 'HK'],
    ['SJ', 'H6', 'S5', 'H3'],
    ['ST', 'HJ', 'HA', 'H7'],
  ],
  autoFrom: 4,
  summary:
    'The order made the contract. Had we cashed our top cards first, East would have won the ♦A with our spade stoppers gone, and the defenders would have run their spades.\n\n' +
    '**Short of tricks? Knock out their ace first, while you still hold a stopper in their suit.** Winners can wait. Build the new tricks while the stopper is still in your hand.',
} satisfies Lesson;
