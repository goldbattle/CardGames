import type { Lesson } from '../types';

const HEART_TOO_EARLY =
  'Right suit, and dummy is the right hand to lead it from. But draw trumps first, so nobody can ruff a heart winner. Dummy\'s spades will bring us back here later.';
const HONOUR_FROM_HAND =
  'If we lead a heart honour from our own hand, the defender with the ace simply takes it. Then only one honour is left to win a trick, and the ♥5 loses as well. Two heart losers: one down (one trick short). Cross to dummy and lead **towards** the king.';
const CLUB_TO_DUMMY =
  'That works too — the ♣K is another way into dummy. But dummy\'s trumps do the job and leave our clubs alone. Lead a small spade.';
const ACE_STAYS_IN_HAND = 'The ♣A wins the trick, but in our own hand — and we want to be in dummy. Lead a small spade across.';

export default {
  id: 'lead-towards-honours',
  title: 'Lead towards your honours',
  category: 'Declarer play',
  level: 1,
  idea: 'Lead **towards** your high cards from the opposite hand: then one defender has to play before you do — and if that one has the ace, your honour wins.',
  dealer: 'S',
  hands: {
    N: 'JT94.742.A65.K72',
    E: '52.AJ9.8732.J985',
    S: 'AKQ86.KQ5.J4.A63',
    W: '73.T863.KQT9.QT4',
  },
  intro:
    'A king is not a sure trick: the ace can take it. But if the defender with the ace has to play **before** our king, the king is safe — the ace either goes on a small card or stays at home.\n\n' +
    'So we lead **towards** our **honours** (the high cards: A K Q J 10), from the hand opposite them. Today\'s heart suit shows how.',
  auction: [
    {
      call: '1S',
      say: 'You are South, and you deal. You have 19 high-card points (ace 4, king 3, queen 2, jack 1) and five spades. What do we open?',
      hint: 'With 12 or more points and five or more cards in a **major suit** (spades or hearts), open one of that suit.',
      why: '**1♠** — 12 to 21 points and at least five spades.',
      wrong: {
        '1N': '1NT shows 15–17 points. We have 19 — too many — and a fine five-card spade suit to show. Open 1♠.',
        P: 'With 19 points we must open — 12 or more is enough to start the bidding.',
      },
    },
    'P',
    {
      call: '2S',
      why: 'Partner\'s raise to 2♠ shows 6–9 points and at least three spades. So spades will be **trumps**: the suit that beats every other suit.',
    },
    'P',
    {
      call: '4S',
      say: 'Partner has shown at least 6 points and we have 19: at least 25 together. That is about what **game** needs — a contract that earns a big bonus. In spades, game is 4♠: ten tricks. What do we bid?',
      hint: 'We have enough for game even if partner has only 6 points. Bid it.',
      why: '**4♠** — a trump fit and at least 25 points together: bid the game.',
      wrong: {
        '3S': '3♠ would ask partner to decide. But we already know the answer: 19 plus at least 6 is at least 25. Bid the game ourselves.',
        P: '2♠ would be safe, but game is worth much more and we have the points for it: 19 plus at least 6 is at least 25.',
      },
    },
    'P',
    'P',
    'P',
  ],
  play: [
    [
      { c: 'DK', why: 'West leads the ♦K — the top of touching high cards, so West should have the ♦Q as well.' },
      {
        c: 'DA',
        ask: {
          q: 'We need ten tricks, so we can afford to lose three. One diamond and one club will be lost whatever we do. So how many heart tricks can we afford to lose?',
          options: ['None', 'One', 'Two'],
          answer: 1,
          explain: '**One.** The ♥A is missing and will always take a trick. So our ♥K and ♥Q must **both** win — and that depends on how we lead the suit.',
        },
        say: 'First things first: win this trick with dummy\'s ace.',
        hint: 'Dummy\'s ♦A.',
      },
      'D2',
      { c: 'D4', hint: 'Your small diamond.' },
    ],
    [
      {
        c: 'S4',
        exact: true,
        say: 'Now **draw trumps**: lead spades until the opponents have none. Then they cannot **ruff** our winners — beat them by playing a trump when they have none of the suit led. A small spade from dummy to our ace.',
        hint: 'Dummy\'s smallest spade.',
        wrong: { H2: HEART_TOO_EARLY, H4: HEART_TOO_EARLY, H7: HEART_TOO_EARLY },
      },
      'S2',
      {
        c: 'SA',
        hint: 'Win with a top spade.',
        wrong: { S6: 'The ♠6 might not win: a defender with a higher spade could take the trick. Win with a top spade.' },
      },
      'S3',
    ],
    [
      {
        c: 'SK',
        say: 'And a second round.',
        hint: 'Another top spade.',
        wrong: {
          HK: 'Not yet — and not from this hand. If we lead a heart honour ourselves, the defender with the ace just takes it, and we end up losing two hearts. Finish the trumps; then lead hearts from dummy.',
          HQ: 'Not yet — and not from this hand. If we lead a heart honour ourselves, the defender with the ace just takes it, and we end up losing two hearts. Finish the trumps; then lead hearts from dummy.',
          H5: 'Not yet — and not from this hand. A low heart away from our king and queen gives the defenders a cheap trick, with their ace still to come. Finish the trumps; then lead hearts from dummy.',
        },
      },
      'S7',
      { c: 'S9', hint: 'Any of dummy\'s spades.' },
      { c: 'S5', why: 'Both opponents followed twice. They had only four spades between them, so their trumps are all gone.' },
    ],
    [
      {
        c: 'S6',
        say: 'Now the hearts. Lead the king from our hand and the ace just takes it. Better: get to dummy and lead a heart from **there**. Dummy\'s trumps are the way across.',
        hint: 'A small spade to dummy.',
        wrong: {
          HK: HONOUR_FROM_HAND,
          HQ: HONOUR_FROM_HAND,
          H5: 'A low heart away from our king and queen lets a defender win cheaply, and the ace is still waiting for one of our honours. Two heart losers: one down (one trick short). Cross to dummy and lead hearts from there.',
          C6: CLUB_TO_DUMMY,
          C3: CLUB_TO_DUMMY,
          CA: ACE_STAYS_IN_HAND,
        },
      },
      'H3',
      { c: 'ST', hint: 'Win the trick in dummy.' },
      'D3',
    ],
    [
      {
        c: 'H2',
        say: 'We are in dummy. Lead a small heart **towards** our king and queen. Whoever holds the ace, East has to play before we do.',
        hint: 'Dummy\'s smallest heart.',
      },
      'H9',
      {
        c: 'HK',
        say: 'East plays low. Try the ♥K.',
        hint: 'The ♥K or the ♥Q — they are equal.',
        wrong: {
          H5: 'Too low: East\'s ♥9 already beats it, and the ace would still be waiting for one of our honours. Two heart losers: one trick short. Play the ♥K.',
        },
      },
      { c: 'H6', why: 'West plays low. Our ♥K has won the trick.' },
    ],
    [
      {
        c: 'S8',
        ask: {
          q: 'Our ♥K won. So who holds the ♥A?',
          options: ['West', 'East', 'We cannot tell'],
          answer: 1,
          explain: '**East**, almost certainly. West played after our ♥K and would have taken it with the ace. East had to play **before** us — and the ace on a small card would have made both our honours winners.',
        },
        say: 'East still has the ace and must play before our ♥Q. So we do the same again: back to dummy with a trump.',
        hint: 'Your last small spade, to dummy.',
        wrong: {
          HQ: 'From our hand the ♥Q runs straight into East\'s ace, and then our ♥5 is lost as well: one trick short. Go back to dummy and lead towards the ♥Q.',
          H5: 'The defenders win that cheaply, and East\'s ace still waits for our ♥Q. Two heart losers: one trick short. Go back to dummy and lead towards the ♥Q.',
          C6: CLUB_TO_DUMMY,
          C3: CLUB_TO_DUMMY,
          CA: ACE_STAYS_IN_HAND,
        },
      },
      'C4',
      { c: 'SJ', hint: 'Win the trick in dummy.' },
      'C5',
    ],
    [
      { c: 'H4', say: 'Once more: a small heart from dummy towards the ♥Q.', hint: 'A small heart from dummy.' },
      { c: 'HA', why: 'This time East takes the ace.' },
      {
        c: 'H5',
        say: 'Let the ace have our small heart. The ♥Q stays at home.',
        hint: 'Your smallest heart.',
        wrong: {
          HQ: 'Not the ♥Q — the ace would swallow it, and our ♥5 would lose later as well. Play the small heart and the ♥Q becomes a winner.',
        },
      },
      { c: 'H8', why: 'East\'s ace has captured only our ♥5. The ♥Q is now a winner.' },
    ],
    [
      { c: 'D8', why: 'East leads back West\'s suit, diamonds.' },
      'DJ',
      'DQ',
      { c: 'D5', why: 'West wins with the ♦Q. That is two tricks for the defence: the ♥A and a diamond.' },
    ],
    ['DT', 'D6', 'D7', { c: 'SQ', why: 'We have no diamonds left, so we ruff with a trump.' }],
    ['HQ', 'HT', 'H7', { c: 'HJ', why: 'There is the ♥Q — our second heart trick.' }],
    ['CA', 'CT', 'C2', 'C8'],
    ['C3', 'CQ', 'CK', { c: 'C9', why: '**Ten tricks — contract made.** The last club will go to the defenders, as we expected.' }],
    ['C7', 'CJ', 'C6', 'D9'],
  ],
  autoFrom: 8,
  summary:
    'Two heart tricks from ♥K Q 5 — because East, with the ace, had to play **before** us both times. Had we led the king from our own hand, the ace would have taken it and a second heart would have been lost: one down (one trick short).\n\n' +
    '**Lead towards your high cards** — and when it works, go back and do it again. It is no magic: had West held the ace, we would have lost two hearts anyway. Leading towards the honours is what gives us the chance.',
} satisfies Lesson;
