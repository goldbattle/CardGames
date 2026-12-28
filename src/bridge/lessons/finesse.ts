import type { Lesson } from '../types';

const DUCK_NO_GAIN = 'Playing low gains nothing — West would simply lead another heart. Take the ace and get on with the plan.';
const UNDER_THE_EIGHT =
  'That spade is too small: a bigger trump of theirs could win the trick — a trump trick we never need to lose, and one loser too many. We hold all the top spades: use one.';
const MAYBE_BIGGER =
  'The one trump still out is the ♠10. It beats that card and anything dummy can play, so it would win the trick — a loser too many. Lead a top spade.';

export default {
  id: 'finesse',
  title: 'The finesse',
  category: 'Declarer play',
  level: 1,
  idea: 'Holding the ace and queen without the king, lead **towards** them from the opposite hand and play the queen if the king has not appeared.',
  dealer: 'S',
  hands: {
    N: '9742.A62.8532.AQ',
    E: '8.T75.KQT4.JT973',
    S: 'AKQJ65.843.A7.62',
    W: 'T3.KQJ9.J96.K854',
  },
  intro:
    'Sometimes we need a trick from a card that is not the highest one left — a queen, say, while an opponent still has the king. Trying for it is called a **finesse**: an attempt to win a trick with a card that isn\'t the highest.\n\n' +
    'The whole secret is **which hand leads**. Let\'s bid a hand and see.',
  auction: [
    {
      call: '1S',
      say: 'You are South, and you deal. You have 14 high-card points (ace 4, king 3, queen 2, jack 1) and six spades. What do we open?',
      hint: 'With 12 or more points and a **major suit** (spades or hearts) of five or more cards, open one of that suit.',
      why: '**1♠** — 12 to 21 points and at least five spades.',
      wrong: {
        P: 'With 14 points we open the bidding — 12 or more is enough.',
        '1N': '1NT needs 15–17 points and a balanced hand — no very long or very short suit. We have 14 points and a six-card suit: 1♠ describes it.',
      },
    },
    'P',
    {
      call: '3S',
      why: 'Partner jumps to **3♠**. That shows 10–12 points and usually four spades. It is an **invitation**: “bid on if you have a little more than a minimum opening.”',
    },
    'P',
    {
      call: '4S',
      say: 'A minimum opening is about 12–14 points. We have 14 — the top of that — and six spades headed by the four top cards, which is worth extra. Do we accept, and bid **game** — 4♠, ten tricks, for a big bonus?',
      hint: 'We have a little extra. Accept — bid the game.',
      why: '**4♠.** Our 14 plus partner\'s 10–12 makes 24–26, and that solid six-card suit is worth a bit more. Spades are **trumps**: the suit that beats all the others.',
      wrong: {
        P: 'Passing is for a bare minimum. With 14 points and six solid spades we have something extra — accept and bid game.',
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
        c: 'HA',
        ask: {
          q: 'Count our **losers** — tricks we expect to lose — in our own hand, letting dummy\'s high cards cover what they can. Our spades are solid. Suppose dummy\'s ♣Q does **not** win a trick: how many losers?',
          options: ['2', '3', '4', '5'],
          answer: 2,
          explain:
            '**Four.** Hearts: three small ones, and dummy\'s ace covers one — 2 losers. Diamonds: the ♦7 — 1. Clubs: two small ones, and dummy\'s ace covers one — 1. We can afford only three, so the ♣Q **must** win a trick.',
        },
        say: 'First things first: win this trick with dummy\'s ace.',
        hint: 'Dummy\'s ♥A.',
        wrong: { H2: DUCK_NO_GAIN, H6: DUCK_NO_GAIN },
      },
      'H5',
      { c: 'H3', hint: 'Any of your hearts.' },
    ],
    [
      {
        c: 'S2',
        ask: {
          q: 'An opponent holds the ♣K. To give dummy\'s ♣Q a chance of winning a trick, which hand should lead the first club?',
          options: ['Dummy (North)', 'Our hand (South)', 'It makes no difference'],
          answer: 1,
          explain:
            '**Our hand.** Lead a small club **towards** dummy and West must play before dummy does. If West plays the king, dummy\'s ace takes it. If West plays low, dummy plays the queen. Leading the queen from dummy just invites the king to capture her.',
        },
        say: 'But the lead is in dummy, and we need it in **our** hand. Spades will take us there — and we want to **draw trumps** (lead trumps until the opponents have none) anyway. Lead a spade from dummy.',
        hint: 'Any of dummy\'s spades.',
        wrong: {
          CQ: 'Leading the queen cannot work, wherever the king is. If East has it, East plays it; if West has it, West wins the trick. Either way the queen is lost and we are one down. Get to our hand first.',
          CA: 'That leaves the ♣Q all alone with the king still out — she can never win a trick now, and we need her to. Keep the ace and queen together, and get to our hand first.',
        },
      },
      'S8',
      {
        c: 'SA',
        say: 'Win in our hand with a top spade.',
        hint: 'The ♠A — the ♠K, ♠Q and ♠J are just as good.',
        wrong: { S6: UNDER_THE_EIGHT, S5: UNDER_THE_EIGHT },
      },
      'S3',
    ],
    [
      {
        c: 'SK',
        say: 'We hold ten of the thirteen spades, so the opponents began with three. Two have gone. Draw the last one.',
        hint: 'Another top spade.',
        wrong: {
          S6: MAYBE_BIGGER,
          S5: MAYBE_BIGGER,
          C6: 'Right suit, a little early. It would not cost on this deal, but one trump is still out and it could ruff one of dummy\'s club winners. Draw it first, then lead the club.',
          C2: 'Right suit, a little early. It would not cost on this deal, but one trump is still out and it could ruff one of dummy\'s club winners. Draw it first, then lead the club.',
        },
      },
      'ST',
      { c: 'S4', hint: 'A small spade from dummy.' },
      {
        c: 'C3',
        why: 'East has no spade left and throws a club, so West\'s ♠10 was the last trump. Trumps are drawn — and the lead is in our hand, exactly where we need it.',
      },
    ],
    [
      {
        c: 'C2',
        say: 'The moment of truth. Lead a small club **towards** dummy\'s ♣A and ♣Q.',
        hint: 'Either of your small clubs.',
      },
      'C4',
      {
        c: 'CQ',
        exact: true, // the ♣A must not be accepted as an equivalent here — it is the losing play
        say: 'West plays low. Now the **finesse**: play the queen, and hope that West is the one holding the king.',
        hint: 'Dummy\'s ♣Q — the ace can wait.',
        wrong: {
          CA: 'The ace wins this trick, but then the ♣Q is alone and the king will take her: four losers, one down. The queen is the card that needs help — play her now.',
        },
      },
      {
        c: 'C7',
        why: '**The queen wins!** East could not beat her, so West must hold the ♣K — and could do nothing with it: playing it would only have fed it to dummy\'s ace.',
      },
    ],
    [
      { c: 'CA', say: 'Now **cash** the ♣A — simply play off a winner.', hint: 'Dummy\'s ♣A.' },
      'C9',
      { c: 'C6', hint: 'Your last club.' },
      { c: 'C5', why: 'No club loser at all. Our four losers have become three.' },
    ],
    [{ c: 'D2', say: 'The rest is counting: the ♦A and our four remaining spades make ten tricks.' }, 'DT', 'DA', 'D6'],
    ['SQ', 'C8', 'S7', 'CT'],
    ['SJ', 'CK', 'S9', 'CJ'],
    ['S6', 'D9', 'D3', 'D4'],
    [
      'S5',
      'DJ',
      'D5',
      {
        c: 'H7',
        why: '**Ten tricks — contract made.** The last three belong to the opponents: a diamond and two hearts, the three losers we could afford.',
      },
    ],
    ['D7', 'H9', 'D8', 'DQ'],
    ['HT', 'H4', 'HJ', 'H2'],
    ['HQ', 'H6', 'DK', 'H8'],
  ],
  autoFrom: 6,
  summary:
    'Dummy\'s ♣Q won a trick while the king was still out — because we led **towards** her, and West had to play first.\n\n' +
    'A finesse is an even-money bet: had East held the ♣K it would have lost. But it was our only chance, and leading the queen from dummy would have been no chance at all.\n\n' +
    '**Lead towards the ace-queen, not away from it** — and get to the right hand first.',
} satisfies Lesson;
