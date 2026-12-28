import type { Lesson } from '../types';

/** The same reply for several cards. */
const each = (cards: string, text: string) => Object.fromEntries(cards.split(' ').map(c => [c, text]));

const DUCK_NO_HELP = 'Playing low does not help: West would simply lead another heart. Take the ace.';
const TRUMPS_TOO_SOON =
  'Not yet. The opponents win the ♠A, then cash two hearts and the ♣A: four tricks, and we are down. First get rid of a heart on dummy\'s diamonds.';
const CLUBS_TOO_SOON =
  'That knocks out the ♣A but hands over the lead: the defenders cash two hearts and still have the ♠A to come. One down. First throw a heart on dummy\'s diamonds.';
const HEARTS_TOO_SOON =
  'That hands the opponents their two heart tricks at once, and the ♠A and ♣A are still to come: four tricks. Use dummy\'s diamonds to throw a heart away instead.';
const LOW_DIAMOND =
  'Dummy\'s small diamond could lose this trick to a bigger one, and then the opponents cash their hearts. Win with a top diamond.';
const ONE_MORE_DIAMOND =
  'Not yet — giving up the lead now lets the defenders cash two hearts. Play dummy\'s diamonds first: the third one is where a heart loser goes.';
const GIVES_LEAD =
  'That gives up the lead too soon: the opponents can take two hearts as well as the ♠A and the ♣A — four tricks. Finish dummy\'s top diamonds first.';
const SMALL_DIAMOND_LOSES =
  'Dummy\'s small diamond loses the trick: the opponents hold the ♦J, ♦10 and ♦9, and our ♦8 cannot beat them. Then they cash two hearts, with the ♠A and ♣A still to come. Play a top diamond.';
const QUEEN_STRANDED =
  'That strands the ♦Q. We could ruff the ♦5, but dummy has no other way in, so the ♦Q could never be cashed and both small hearts would still be losers. Lead the ♦Q now.';
const SEVEN_TOO_SMALL =
  'Not yet — and not that spade: the ♠7 can lose to the ♠8, and the ♠A is still out too. The opponents would also cash two hearts and the ♣A, and we are down. First get rid of a heart on dummy\'s diamonds.';
const KEEP_CLUBS =
  'Our clubs will take a trick once the ace has gone. The small hearts are pure losers, ready to be cashed against us — throw one of those.';
const RUFF_IT =
  'Throwing a club lets West\'s ♥Q win — the defenders\' third trick, with the ♣A still to come. We have no hearts, so ruff with a spade.';
const DO_NOT_RUFF =
  'Don\'t ruff dummy\'s winner! The ♦Q is the highest diamond left and can win the trick by itself. Use the chance to throw a losing heart away.';

export default {
  id: 'discard-loser',
  title: 'Discard a loser first',
  category: 'Declarer play',
  level: 2,
  idea: 'One loser too many, and drawing trumps means giving up the lead? First throw a loser on dummy\'s spare winner.',
  dealer: 'S',
  hands: {
    N: '6432.843.AKQ5.J6',
    E: 'A5.T92.T642.A973',
    S: 'KQJT97.A75.83.KQ',
    W: '8.KQJ6.J97.T8542',
  },
  intro:
    'In a suit contract one suit is **trumps** and beats all the others. Usually we **draw trumps** at once — lead trumps until the opponents have none. But if the opponents hold the **ace of trumps**, that hands them the lead, and they will **cash** (simply play off) every winner they can.\n\n' +
    'So before we give up the lead, we look for a loser to get rid of. When we cannot **follow suit** — we have no card of the suit led — we may play a trump (a **ruff**) or throw away any card we like: a **discard**. The discard is our tool today.',
  auction: [
    {
      call: '1S',
      say: 'You are South, and you deal. You have 15 high-card points (ace 4, king 3, queen 2, jack 1) and six spades. What do we open?',
      hint: 'With 12 or more points and a **major suit** (spades or hearts) of five or more cards, open one of that suit.',
      why: '**1♠** — 12 to 21 points and at least five spades.',
      wrong: {
        '1N': '1NT shows 15–17 points and a **balanced** hand. A six-card suit and two two-card suits is not balanced: open 1♠.',
        P: 'With 15 points we open the bidding — 12 or more is enough.',
      },
    },
    'P',
    {
      call: '3S',
      why: 'Partner jumps to **3♠**. That shows 10–12 points and usually four spades. It is an **invitation**: bid on if we have more than a minimum opening.',
    },
    'P',
    {
      call: '4S',
      say: 'A minimum opening is about 12–14 points. We have 15, and a six-card suit. Do we accept, and bid **game** — 4♠, ten tricks, for a big bonus?',
      hint: 'We have extras: bid game.',
      why: '**4♠.** Our 15 plus partner\'s 10–12 is at least 25 — enough for game.',
      wrong: {
        P: 'Pass only with a bare minimum. With 15 points we have at least 25 together — bid game.',
      },
    },
    'P',
    'P',
    'P',
  ],
  play: [
    [
      {
        c: 'HK',
        why: 'West leads the ♥K. A king lead usually comes from the top of a row of touching cards, so West should have the ♥Q as well.',
      },
      {
        c: 'H3',
        ask: {
          q: 'Count our **losers** — tricks we expect to lose — in our own hand, with dummy\'s help. Spades: the ace is missing. Hearts: the ace, then two small ones. Clubs: ♣K and ♣Q, ace missing. Diamonds: dummy has ♦A ♦K ♦Q. How many losers?',
          options: ['2', '3', '4', '5'],
          answer: 2,
          explain:
            '**Four**: the ♠A, two hearts and the ♣A. We can afford only three. Worse, once our ♥A has gone, those two hearts can be cashed against us the moment an opponent gets the lead.',
        },
        say: 'Play a small heart from dummy.',
        hint: 'Any of dummy\'s hearts.',
      },
      'H2',
      { c: 'HA', say: 'Win with the ace.', hint: 'Your ♥A.', wrong: each('H5 H7', DUCK_NO_HELP) },
    ],
    [
      {
        c: 'D3',
        ask: {
          q: 'Dummy has the ♦A ♦K ♦Q and we hold only two diamonds. What can we do on the third round of diamonds?',
          options: ['We must ruff it', 'We can throw away a loser', 'The opponents will win it'],
          answer: 1,
          explain:
            '**We can throw away a loser.** With no diamonds left we cannot follow suit, so we may **discard** any card — a losing heart, for instance. Dummy\'s ♦Q still wins the trick, and that loser is gone for good.',
        },
        say: 'Trumps first? Not this time. The opponents would win the ♠A and cash two hearts and the ♣A. So diamonds come first. Lead one to dummy.',
        hint: 'Either of your small diamonds.',
        wrong: {
          ...each('SK SQ SJ ST S9', TRUMPS_TOO_SOON),
          S7: SEVEN_TOO_SMALL,
          ...each('CK CQ', CLUBS_TOO_SOON),
          ...each('H7 H5', HEARTS_TOO_SOON),
        },
      },
      'D7',
      { c: 'DA', hint: 'Win with one of dummy\'s top diamonds.', wrong: { D5: LOW_DIAMOND } },
      'D2',
    ],
    [
      {
        c: 'DK',
        say: 'Another top diamond.',
        hint: 'The ♦K or the ♦Q.',
        wrong: { ...each('S2 S3 S4 S6', ONE_MORE_DIAMOND), ...each('H8 H4 CJ C6', GIVES_LEAD), D5: SMALL_DIAMOND_LOSES },
      },
      'D4',
      { c: 'D8', hint: 'Your last diamond.' },
      'D9',
    ],
    [
      {
        c: 'DQ',
        say: 'Now the third diamond. We have none left.',
        hint: 'Dummy\'s ♦Q.',
        wrong: { ...each('S2 S3 S4 S6', ONE_MORE_DIAMOND), ...each('H8 H4 CJ C6', GIVES_LEAD), D5: QUEEN_STRANDED },
      },
      'D6',
      {
        c: 'H5',
        say: 'Here is the moment. We cannot follow suit, so we may throw any card. Which loser shall we **discard**?',
        hint: 'One of the two small hearts.',
        wrong: { ...each('CK CQ', KEEP_CLUBS), ...each('SK SQ SJ ST S9 S7', DO_NOT_RUFF) },
      },
      {
        c: 'DJ',
        why: 'The ♦Q wins and one heart loser has vanished. We are down to three losers: the ♠A, one heart and the ♣A.',
      },
    ],
    [
      {
        c: 'S2',
        say: '**Now** we can afford to give up the lead. Draw trumps: lead a spade from dummy.',
        hint: 'Any of dummy\'s spades.',
      },
      { c: 'SA', why: 'East plays the ♠A — the one trump trick we always had to lose.' },
      { c: 'S7', hint: 'A small spade — the ace has taken this trick.' },
      'S8',
    ],
    [
      { c: 'HT', why: 'East leads back West\'s suit: hearts.' },
      { c: 'H7', hint: 'Your last heart.' },
      'HJ',
      { c: 'H4', hint: 'A small heart from dummy.', why: 'West wins one heart trick — but only one.' },
    ],
    [
      'HQ',
      { c: 'H8', hint: 'Dummy\'s last heart.' },
      'H9',
      {
        c: 'S9',
        say: 'West tries to cash another heart. But we threw one away: we have none left, so we can **ruff** — play a trump and win the trick.',
        hint: 'Any spade.',
        why: 'That is the trick we saved. Without the discard we would still hold a small heart here, and lose it.',
        wrong: each('CK CQ', RUFF_IT),
      },
    ],
    [{ c: 'SK', say: 'One trump is still out. Draw it, and the ♣A is the only trick left for the defenders.' }, 'C2', 'S3', 'S5'],
    ['CK', 'C4', 'C6', 'CA'],
    ['C3', 'CQ', 'C5', 'CJ'],
    ['SQ', 'H6', 'S4', 'C7'],
    ['SJ', 'C8', 'S6', 'C9'],
    [
      'ST',
      'CT',
      'D5',
      { c: 'DT', why: '**Ten tricks — contract made.** We lost the ♠A, one heart and the ♣A: three losers, not four.' },
    ],
  ],
  autoFrom: 8,
  summary:
    'The order made the contract: dummy\'s third diamond first, **then** trumps. Had we led a spade at trick two, East would have won the ♠A and the defenders would have cashed two hearts and the ♣A — one down.\n\n' +
    '**One loser too many, and drawing trumps means giving up the lead? Ask: can a loser go on one of dummy\'s winners?** If it can, throw it first. With only the losers we can afford, draw trumps as usual.\n\n' +
    'It is not risk-free — an opponent with only two diamonds could have ruffed the third, which happens nearly four times in ten — but a fair chance beats certain defeat.',
} satisfies Lesson;
