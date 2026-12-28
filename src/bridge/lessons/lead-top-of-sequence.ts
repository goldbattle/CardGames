import type { Lesson } from '../types';

export default {
  id: 'lead-top-of-sequence',
  title: 'Lead the top of a sequence',
  category: 'Defence',
  level: 1,
  idea: 'Against no-trumps, lead the top of a sequence from your long suit — and keep leading it.',
  dealer: 'E',
  hands: {
    N: '872.JT93.753.QJT',
    E: 'AT5.KQ6.K984.K82',
    S: 'KQJ94.852.A6.973',
    W: '63.A74.QJT2.A654',
  },
  intro:
    'This time the opponents win the auction and we **defend**. Our side plays the first card — the **opening lead**.\n\n' +
    'Against no-trumps the plan is simple: choose our **long suit**, lead the **top of a sequence** — three touching high cards, such as K-Q-J, Q-J-10 or J-10-9 — and keep leading that suit until our small cards are winners.',
  auction: [
    { call: '1N', why: 'East deals and opens **1NT**: 15–17 points and a balanced hand.' },
    {
      call: 'P',
      say: 'We have 10 points and five good spades. Bidding over a 1NT opening with that is risky, so we stay quiet — but remember those spades.',
      hint: 'With 10 points over an opponent who has shown 15–17, stay quiet.',
      wrong: {
        '2S': 'Plenty of players would try 2♠ on such good spades, but with 10 points over an opponent who has shown 15–17 it is risky. For now, pass — the spades will get their chance.',
      },
    },
    {
      call: '3N',
      why: 'West raises to **3NT**. East bid no-trumps first, so East is **declarer** and must win 9 of the 13 tricks. West\'s hand will be the **dummy**.',
    },
    'P',
    'P',
    {
      call: 'P',
      say: 'The player on declarer\'s left leads first — that is us. Pass to end the auction, then we choose our opening lead.',
      hint: 'Nothing more to bid. Pass.',
    },
  ],
  play: [
    [
      {
        c: 'SK',
        exact: true,
        ask: {
          q: 'East needs 9 of the 13 tricks. How many must **we** take to defeat 3NT?',
          options: ['4', '5', '6'],
          answer: 1,
          explain: '**Five.** If we take five, East is left with eight at most — one short. Defending 3NT is always a hunt for five tricks.',
        },
        say: 'Where can five tricks come from? Our long suit, ♠K-Q-J-9-4. Only the ♠A can beat our high spades; once it has gone, our spades take over. Which spade starts the job?',
        hint: 'Lead the highest of our three touching high spades.',
        why: 'The **♠K**: top of the sequence. It goes after the ace, and it tells partner we hold the cards just below it.',
        wrong: {
          S9: 'A low spade could let declarer win a cheap trick with a middling card and still keep the ace. Lead a high one, so that only the ace can beat it.',
          S4: 'A low spade could let declarer win a cheap trick with a middling card and still keep the ace. Lead a high one, so that only the ace can beat it.',
          SQ: 'The ♠Q would do the same work here, but it tells partner the wrong story: "I have no king". From touching high cards, lead the **top** one.',
          SJ: 'The ♠J would do the same work here, but it tells partner the wrong story: "nothing higher". From touching high cards, lead the **top** one.',
          DA: 'The ♦A is our way back in later. Spend it now and our small spades can never take their tricks. Start on the long suit instead.',
        },
      },
      'S3',
      'S2',
      {
        c: 'S5',
        why: 'Our king wins — nobody played the ♠A. It is not in dummy, so declarer must be holding it back, waiting for partner to run out of spades so partner cannot lead one to us later. No matter: keep going.',
      },
    ],
    [
      {
        c: 'SQ',
        say: 'The ♠A is still out there, so the job is not finished. **Keep going**: lead another high spade.',
        hint: 'Stay with spades, and stay high: the queen.',
        wrong: {
          S4: 'Not a low one yet — declarer could win it cheaply and still hold the ace. Lead a high spade, so that only the ace can win.',
          S9: 'Not a low one yet — declarer could win it cheaply and still hold the ace. Lead a high spade, so that only the ace can win.',
          H8: 'A new suit gives declarer time to set up tricks while the ♠A still guards the spades. Stick to the plan: another high spade.',
        },
      },
      'S6',
      'S7',
      { c: 'ST', why: 'Declarer holds the ace back again, and the ♠10 falls instead. One more push.' },
    ],
    [
      {
        c: 'SJ',
        say: 'Two tricks for us, and the ace has still not appeared. Lead a third round of spades to force it out.',
        hint: 'Another spade — our highest one.',
        wrong: {
          H8: 'So close! One more spade lead turns our last two spades into winners. A switch now wastes all that work.',
        },
      },
      'C4',
      'S8',
      {
        c: 'SA',
        why: 'There is the ♠A at last. Declarer has the lead, but look what it cost: our last two spades are waiting to win tricks. All we need is the lead back.',
      },
    ],
    [
      { c: 'DK', why: 'Declarer needs diamond tricks to reach nine, so out comes the ♦K to drive out our ace.' },
      {
        c: 'DA',
        say: 'This is why we kept the ♦A. It is our **entry** — the card that gets us back in to enjoy the spades.',
        hint: 'Win this trick with the ace.',
        wrong: {
          D6: 'Waiting would not cost a trick this time, but there is nothing to wait for: our spades are ready now. Take the ace.',
        },
      },
      'D2',
      'D3',
    ],
    [
      {
        c: 'S9',
        ask: {
          q: 'There are 13 spades and we started with five. Partner has played three, dummy two and declarer three. How many spades do East and West have left?',
          options: ['None', 'One', 'Two'],
          answer: 0,
          explain: '**None.** 5 + 3 + 2 + 3 = 13, so every spade except our last two has gone. Whatever their rank, nobody can beat them.',
        },
        say: 'Time to collect. **Cash** our spade winners — simply play them off.',
        hint: 'Lead one of our two spades.',
        wrong: {
          H8: 'Take what is ours first! Our two spades are winners right now. Lead anything else and, on this deal, declarer has nine tricks ready.',
        },
      },
      'C5',
      'H3',
      'C2',
    ],
    [
      {
        c: 'S4',
        say: 'And our last spade — as good as an ace now.',
        hint: 'Our last spade.',
      },
      'H4',
      'D5',
      { c: 'C8', why: '**Five tricks for us: 3NT is defeated.** Declarer can have the rest.' },
    ],
    ['H8', 'H7', 'H9', 'HK'],
    ['CK', 'C3', 'C6', 'CT'],
    ['D4', 'D6', 'DT', 'D7'],
    ['DJ', 'HT', 'D8', 'C7'],
    ['DQ', 'CJ', 'D9', 'C9'],
    ['HA', 'HJ', 'H6', 'H5'],
    ['CA', 'CQ', 'HQ', 'H2'],
  ],
  autoFrom: 7,
  summary:
    'Declarer had nine tricks ready as soon as our ♦A was gone. We won the race: three spade leads drove out the ♠A while the ♦A was still there to get us back in.\n\n' +
    '**Against no-trumps, lead the top of a sequence from your long suit — and keep leading it.** No three touching high cards? Then lead a low card from the long suit — a later lesson.',
} satisfies Lesson;
