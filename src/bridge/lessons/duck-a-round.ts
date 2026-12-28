import type { Lesson } from '../types';

const NO_HOLD_UP =
  'No need to hold back. That hands West a trick and a free chance to attack another suit — and we still have a diamond to lose later. Twice on lead may be all the defenders need. Win now.';
const WRONG_SUIT =
  'That gives up the lead and does nothing for dummy\'s diamonds — we would still have a diamond to lose afterwards. Lose the lead twice and the defenders have time to take five tricks. Lead a diamond.';
const TOP_TOO_SOON =
  'That is the natural play — and it sinks us. We would have just one diamond left in hand: not enough to lose a round **and** get back to dummy afterwards. Dummy\'s winners would be stranded. Play low on **this** round.';
const SECOND_LEAD_LOST =
  'That gives the lead away a second time — and West, who led spades, will surely have winners to take. Dummy\'s diamonds are ready now: lead our last diamond.';
const NO_MORE_DUCKING = 'One lost round was enough. This was our last diamond, so win in dummy now — or we can never get there again.';

export default {
  id: 'duck-a-round',
  title: 'Duck a round',
  category: 'Declarer play',
  level: 2,
  idea: 'When dummy\'s long suit is the only way into dummy, lose a round of it early and keep the top cards to run the rest.',
  dealer: 'S',
  hands: {
    N: '83.864.AK7532.J5',
    E: '95.JT73.QT8.KT97',
    S: 'AK64.AQ2.96.A843',
    W: 'QJT72.K95.J4.Q62',
  },
  intro:
    'Sometimes dummy has a fine long suit and no other high card to get there with. A card that gets us into a hand is called an **entry** — and on today\'s deal, as you will see, the long suit has to be its own entry.\n\n' +
    'The answer is to **duck**: play low from both hands on purpose and lose a round early. Dummy\'s top cards stay put, ready to pull in the rest of the suit.',
  auction: [
    {
      call: '1N',
      say: 'You are South, and you deal. You have 17 high-card points (ace 4, king 3, queen 2, jack 1) and a balanced hand — no very short suit. What do we open?',
      hint: 'A balanced hand with 15, 16 or 17 points has its own opening bid.',
      why: '**1NT** — 15 to 17 points and a balanced hand.',
      wrong: {
        '1S': 'Opening 1♠ promises five spades; we have four. 1NT describes the hand in one bid: 15–17 points, balanced.',
        P: 'With 17 points we must open — 12 or more is enough to start the bidding.',
      },
    },
    'P',
    {
      call: '2N',
      why: 'Partner\'s 2NT shows 8 or 9 high-card points. It is an **invitation**: "Bid 3NT with the top of your 15–17, pass with the bottom."',
    },
    'P',
    {
      call: '3N',
      say: '3NT is **game** — a contract that earns a big bonus — and it needs about 25 points between us. So: are we at the top of our range, or the bottom?',
      hint: 'We have 17 — the most we could have.',
      why: '**3NT.** Our 17 plus partner\'s 8 or 9 makes 25 or 26 — enough for game.',
      wrong: {
        P: 'Passing would be right with 15. But we have 17, the very top of our range — accept the invitation and bid 3NT.',
      },
    },
    'P',
    'P',
    'P',
  ],
  play: [
    [
      { c: 'SQ', why: 'West leads the ♠Q — the top of touching high cards, so West should have the ♠J as well.' },
      {
        c: 'S3',
        ask: {
          q: 'We need 9 tricks. How many can we take right now, without giving up the lead? Count both hands together.',
          options: ['5', '6', '7', '8'],
          answer: 1,
          explain: '**Six.** Spades: ♠A ♠K = 2. Hearts: ♥A = 1. Diamonds: ♦A ♦K = 2. Clubs: ♣A = 1. The other three must come from dummy\'s small diamonds.',
        },
        say: 'Play low from dummy.',
        hint: 'Either of dummy\'s small spades.',
      },
      'S5',
      {
        c: 'SA',
        say: 'Win it. The ace and king are two **stoppers** — cards that stop West running the spades. With two of them, we can afford to give up the lead once.',
        hint: 'The ♠A or the ♠K — they are equal.',
        wrong: { S4: NO_HOLD_UP, S6: NO_HOLD_UP },
      },
    ],
    [
      {
        c: 'D9',
        ask: {
          q: 'The opponents hold five diamonds — usually three in one hand, two in the other. Say we play the ♦A, the ♦K, then give up the third round. How many diamond tricks do we take?',
          options: ['Two', 'Four', 'Five'],
          answer: 0,
          explain: '**Only two.** Dummy\'s last three diamonds would be winners — but we would have no diamond left to lead to them, and dummy has no other entry. Three winners, stranded.',
        },
        say: 'One diamond trick must be lost anyway. So let\'s lose it **first**, while we still have a diamond to get back with. Lead a diamond.',
        hint: 'Either diamond from your hand.',
        wrong: { S4: WRONG_SUIT, S6: WRONG_SUIT, HQ: WRONG_SUIT, H2: WRONG_SUIT, C3: WRONG_SUIT, C4: WRONG_SUIT, C8: WRONG_SUIT },
      },
      'D4',
      {
        c: 'D2',
        say: 'Now the key play. West has played low — play **low** from dummy too, and let the opponents win. The ace and king stay where they are.',
        hint: 'Keep the ace and king. Play dummy\'s smallest diamond.',
        wrong: { DA: TOP_TOO_SOON, DK: TOP_TOO_SOON },
      },
      { c: 'DT', why: 'East wins with the ♦10. Fine — that is the diamond trick we always had to lose.' },
    ],
    [
      { c: 'S9', why: 'East leads back West\'s suit, spades.' },
      { c: 'SK', say: 'Our second spade stopper. Win it.', hint: 'Your ♠K.' },
      'S7',
      { c: 'S8', hint: 'Dummy\'s last spade.' },
    ],
    [
      {
        c: 'D6',
        say: 'Now our last diamond — across to dummy\'s ace.',
        hint: 'Your last diamond.',
        wrong: { HQ: SECOND_LEAD_LOST, H2: SECOND_LEAD_LOST, C3: SECOND_LEAD_LOST, C4: SECOND_LEAD_LOST, C8: SECOND_LEAD_LOST },
      },
      'DJ',
      {
        c: 'DA',
        hint: 'Dummy\'s ♦A or ♦K.',
        wrong: { D3: NO_MORE_DUCKING, D5: NO_MORE_DUCKING, D7: NO_MORE_DUCKING },
      },
      'D8',
    ],
    [
      { c: 'DK', say: 'We are in dummy, with the other top diamond still to come. Watch what the duck has done.' },
      'DQ',
      'C3',
      {
        c: 'C2',
        why: 'East\'s ♦Q falls and West has none left: the diamonds were split three and two. Dummy\'s last three are all winners — and we are in dummy to **cash** them (simply play them off).',
      },
    ],
    ['D7', 'H3', 'C4', 'H5'],
    ['D5', 'H7', 'S4', 'C6'],
    ['D3', 'C7', 'S6', 'CQ'],
    [
      { c: 'H4', say: 'Seven tricks in the bag. Our two aces make nine.' },
      'HT',
      {
        c: 'HA',
        why: 'The ace, not the queen. If the queen lost to the king, West — who led spades — would surely have winners to cash. Nine tricks are enough.',
      },
      'H9',
    ],
    ['CA', 'S2', 'C5', { c: 'C9', why: '**Nine tricks — contract made**: five diamonds, two spades and two aces.' }],
    ['H2', { c: 'HK', why: 'There is the ♥K — West had it. Our queen would have lost to it, with West\'s spades to follow.' }, 'H6', 'HJ'],
    ['SJ', 'H8', 'CT', 'HQ'],
    ['ST', 'CJ', 'CK', 'C8'],
  ],
  autoFrom: 5,
  summary:
    'Five diamond tricks from a suit with no other entry. Had we played the ace and king first, dummy\'s small diamonds would have become winners we could never reach.\n\n' +
    '**Duck a round early**: lose the trick you have to lose while you still hold a card to get back with. It needs a friendly split, and it is for a dummy short of entries — with entries to spare, just play the suit from the top.',
} satisfies Lesson;
