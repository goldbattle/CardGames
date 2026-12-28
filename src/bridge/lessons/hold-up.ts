import type { Lesson } from '../types';

const TOP_CARDS_KEEP = 'No harm done, but our top cards will keep. We are still three tricks short, and only the clubs can supply them. Lead a club.';
const LOW_SPADE_RISK =
  'A low spade could let West win the trick — and West is the one defender we must keep off the lead, with those two hearts waiting. Lead a club.';
const KEEP_THE_CLUBS =
  'Not a club. Dummy\'s four clubs are worth three tricks once the ♣A has gone; throw one away and they are worth only two. Throw a small spade.';
const KEEP_TOP_DIAMONDS = 'Not a top diamond — the ♦K and ♦Q are two of the six winners we counted. Throw a small spade.';
const SMALL_DIAMOND_OK = 'No harm in that, but dummy\'s spades are the cards we truly do not need. Throw a small spade.';

export default {
  id: 'hold-up',
  title: 'The hold-up',
  category: 'Declarer play',
  level: 2,
  idea: 'Hold up your ace to cut the defenders\' communications: wait until the defender with fewer cards in the suit has none left.',
  dealer: 'S',
  hands: {
    N: '763.52.KQ62.KQJT',
    E: 'JT.QT8.JT95.A964',
    S: 'AK52.A64.A74.853',
    W: 'Q984.KJ973.83.72',
  },
  intro:
    'West is about to lead a long suit, and we hold just one **stopper** in it — a card that stops them running the suit: the ace. Take the ace at once and the suit is wide open.\n\n' +
    'So we wait. A **hold-up** means refusing to win our ace until one defender has no cards left in the suit. That defender can then no longer lead it across to the other — their **communications** are cut.',
  auction: [
    {
      call: '1N',
      say: 'You are South, and you deal. You have 15 high-card points and a balanced hand. What do we open?',
      hint: 'A balanced hand with 15, 16 or 17 points has its own opening bid.',
      why: '**1NT** — 15 to 17 points and a balanced hand.',
      wrong: {
        '1S': 'Opening 1♠ promises five spades; we have four. 1NT describes the hand in one bid: 15–17 points, balanced.',
        P: 'With 15 points we must open — 12 or more is enough to start the bidding.',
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
      { c: 'H7', why: 'West leads the ♥7 — a low card, usually the fourth-highest of a long suit.' },
      {
        c: 'H2',
        ask: {
          q: 'We need 9 tricks. How many can we take right now, without giving up the lead?',
          options: ['5', '6', '7', '9'],
          answer: 1,
          explain: '**Six.** Spades: ♠A ♠K = 2. Hearts: ♥A = 1. Diamonds: ♦A ♦K ♦Q = 3. Clubs: none yet — the ♣A is missing. Dummy\'s clubs can supply three more, but first we must let the opponents in with the ♣A.',
        },
        say: 'So the danger is clear: when the ♣A wins, hearts will come back. Play low from dummy for now.',
        hint: 'Either of dummy\'s small hearts.',
      },
      { c: 'HQ', why: 'East plays the ♥Q — the defender playing third puts up a high card.' },
      {
        c: 'H4',
        say: 'We could take the ♥A now. But it is our only heart stopper, and the defenders could still lead hearts to each other later. Let East win this trick — **hold up**.',
        hint: 'Play a small heart and keep the ace.',
        why: 'Held up once. East may well have more hearts, so we are not safe yet.',
        wrong: {
          HA: 'Too soon. Whichever defender wins the ♣A will lead hearts. If West began with five, they take four heart tricks — with the ♣A that makes five: one down. Play low and keep the ace.',
        },
      },
    ],
    [
      { c: 'HT', why: 'East leads the suit back, as expected.' },
      {
        c: 'H6',
        ask: {
          q: 'A fourth-highest lead shows four hearts or more. Four cannot hurt us; five can. We started with three and dummy with two. If West has five, how many did East start with?',
          options: ['2', '3', '4'],
          answer: 1,
          explain: '**Three.** 13 − 5 − 3 − 2 = 3. East has played two, so one may still be there.',
        },
        say: 'East may still have a heart — so our ace waits one more round. Play low again.',
        hint: 'Your other small heart.',
        wrong: {
          HA: 'Still too soon. If East has a heart left, East can lead it to West after winning the ♣A — three more heart tricks, one down. Hold up once more.',
        },
      },
      'H3',
      { c: 'H5', hint: 'Dummy\'s last heart.', why: 'Two tricks given away. But watch what the third round does to East\'s hearts.' },
    ],
    [
      'H8',
      {
        c: 'HA',
        say: 'Third round. Now we take the ace — it is our last heart anyway.',
        hint: 'The ♥A.',
      },
      {
        c: 'H9',
        why: 'If West did start with five, East is now **out of hearts**. The two hearts still missing, the ♥K and ♥J, are West\'s — winners, but West must get the lead to **cash** them (play them off).',
      },
      {
        c: 'S3',
        say: 'Dummy has no hearts left and must throw a card away. A small spade is no loss.',
        hint: 'Dummy\'s smallest spade.',
        wrong: {
          CK: KEEP_THE_CLUBS,
          CQ: KEEP_THE_CLUBS,
          CJ: KEEP_THE_CLUBS,
          CT: KEEP_THE_CLUBS,
          DK: KEEP_TOP_DIAMONDS,
          DQ: KEEP_TOP_DIAMONDS,
          D6: SMALL_DIAMOND_OK,
          D2: SMALL_DIAMOND_OK,
        },
      },
    ],
    [
      {
        c: 'C3',
        say: 'Now we build our club tricks. One opponent will win the ♣A. If it is East, there should be no heart to come back. If it is West, the hearts are cashed and we go down — but then no play would have worked. Lead a club towards dummy.',
        hint: 'A small club from your hand.',
        wrong: { SA: TOP_CARDS_KEEP, SK: TOP_CARDS_KEEP, DA: TOP_CARDS_KEEP, S5: LOW_SPADE_RISK, S2: LOW_SPADE_RISK },
      },
      'C2',
      { c: 'CK', say: 'Play one of dummy\'s high clubs.', hint: 'Dummy\'s ♣K, ♣Q, ♣J and ♣10 are all equal — any of them.' },
      { c: 'CA', why: 'East wins the ♣A. If our count is right, East has **no heart to lead** — and West\'s two heart winners are stranded.' },
    ],
    [
      { c: 'DJ', why: 'No heart comes back: East leads a diamond instead. That is the hold-up at work.' },
      'D4',
      'D3',
      { c: 'DK', why: 'We win in dummy, and the rest is easy: three club tricks, then our top spades and diamonds.' },
    ],
    ['CQ', 'C4', 'C5', 'C7'],
    ['CJ', 'C6', 'C8', 'D8'],
    ['CT', 'C9', 'S2', 'S4'],
    ['S6', 'ST', 'SA', 'S8'],
    ['SK', 'S9', 'S7', 'SJ'],
    ['DA', 'HJ', 'D2', 'D5'],
    ['D7', 'HK', 'DQ', { c: 'D9', why: '**Nine tricks — contract made.** The last trick is East\'s.' }],
    ['D6', 'DT', 'S5', 'SQ'],
  ],
  autoFrom: 5,
  summary:
    'West had two winning hearts left and never got the lead to cash them. By holding up twice we made sure East had no heart left when East won the ♣A.\n\n' +
    '**Hold up your ace to cut the defenders\' communications.** With only one stopper and a trick still to lose, wait until the defender with fewer cards in the suit has run out.',
} satisfies Lesson;
