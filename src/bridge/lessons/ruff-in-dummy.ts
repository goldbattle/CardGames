import type { Lesson } from '../types';

/** The same reply for several cards. */
const each = (cards: string, text: string) => Object.fromEntries(cards.split(' ').map(c => [c, text]));

const TRUMP_TOO_SOON =
  'That takes a trump from dummy as well. One trump cannot ruff two diamonds, so we would lose one of them — and finish a trick short. Diamonds first.';
const LAST_TRUMP =
  'That would take dummy\'s last trump, and the ♦J would have nowhere to go. Ruff it first; draw trumps afterwards.';
const ACE_FIRST =
  'That simply loses the trick — the opponents hold the ♦K and ♦Q — and it is a loser we meant to ruff. Play the ace first, then ruff the other two.';
const HEARTS_KEEP =
  'That winner will keep, and we will need the hearts shortly as the way back to our hand. Start the diamonds: the ace.';
const BIG_TRUMPS =
  'Keep dummy\'s big spades for ruffing: nobody can beat them. Ruff with the little ♠2 later and an opponent who is also out of diamonds could play a bigger trump. The small spade is enough here.';
const TOO_LOW =
  'East\'s ♠8 would win the trick, and East could lead another trump — taking a second one out of dummy. Play a spade that beats the ♠8.';
const CLUB_TOO_SOON =
  'A club gives the lead to the opponents, and they would lead another trump — one fewer in dummy for ruffing. Diamonds first.';
const CLUB_FROM_DUMMY =
  'A club hands the lead to the opponents, and they would lead a trump — goodbye to dummy\'s last ruff. Get back to our hand with a heart.';
const CLUB_BEFORE_TRUMPS =
  'A club gives up the lead while the opponents still hold trumps. They would take their club tricks, then lead a suit we have run out of — and one of their trumps could win a trick. Get the trumps out first.';
const MUST_RUFF =
  'The ♦K and ♦Q are still out, so we cannot count on our diamond to win — it is the loser we came to ruff. Dummy has no diamonds: play a spade and **ruff**.';
const RUFF_TO_BE_SURE =
  'The ♦K and ♦Q are still out, so we cannot count on our diamond to win — it is the loser we came to ruff. Dummy has no diamonds: play a spade and **ruff**.';
const LOW_TRUMP =
  'Three trumps are still out, and the ♠9 is one of them. It would win the trick — a loser on top of our three clubs. Lead a top spade.';

export default {
  id: 'ruff-in-dummy',
  title: 'Ruff your losers in dummy',
  category: 'Declarer play',
  level: 2,
  idea: 'When dummy is short in a suit where you have losers, ruff those losers in dummy **before** you draw trumps — dummy needs its trumps for the job.',
  dealer: 'S',
  hands: {
    N: 'QJ2.7542.6.K8743',
    E: '85.J93.Q9854.AJT',
    S: 'AKT74.AK.AJ3.652',
    W: '963.QT86.KT72.Q9',
  },
  intro:
    'In a suit contract one suit is **trumps** and beats all the others. Usually we **draw trumps** early — lead trumps until the opponents have none. Here is one big exception.\n\n' +
    'When dummy is short in a **side suit** (a suit that is not trumps), dummy\'s trumps can **ruff** our losing cards in it: play a trump on them and win the trick. But only while dummy still **has** trumps. Draw them all and the chance is gone.',
  auction: [
    {
      call: '1S',
      say: 'You are South, and you deal. You have 19 high-card points (ace 4, king 3, queen 2, jack 1) and five spades. What do we open?',
      hint: 'With 12 or more points and five cards in a **major suit** (spades or hearts), open one of that suit.',
      why: '**1♠** — 12 to 21 points and at least five spades.',
      wrong: {
        '1N': '1NT shows 15–17 points. We have 19 — too many — and a five-card spade suit to show. Open 1♠.',
        P: 'With 19 points we certainly open — 12 or more is enough.',
      },
    },
    'P',
    { call: '2S', why: 'Partner raises to **2♠**. That shows 6–9 points and at least three spades.' },
    'P',
    {
      call: '4S',
      say: 'Partner has shown at least 6 points and we have 19: 25 or more together. That is enough for **game** — a contract that earns a big bonus. In spades, game is 4♠. What do we bid?',
      hint: 'Game in spades is 4♠: ten tricks.',
      why: '**4♠** — ten tricks with spades as trumps.',
      wrong: {
        '3S': '3♠ would only invite partner to bid on. We can already count 25 points together — bid the game ourselves.',
        P: 'We have 19 and partner has at least 6: 25 together is enough for game. Don\'t stop in 2♠.',
      },
    },
    'P',
    'P',
    'P',
  ],
  play: [
    [
      {
        c: 'S3',
        why: 'West leads a trump. It is often a safe lead, and it is awkward for us: each round of trumps takes one away from dummy, leaving fewer for ruffing.',
      },
      {
        c: 'S2',
        ask: {
          q: 'Count our **losers** — tricks we expect to lose — in our own hand, letting dummy\'s high cards cover what they can. Spades and hearts: none. Diamonds: the ace, then the ♦J and ♦3. Clubs: three small ones — and dummy\'s ♣K is not a sure cover. How many losers at worst?',
          options: ['3', '4', '5', '6'],
          answer: 2,
          explain:
            '**Five** — three clubs and two diamonds. Dummy\'s ♣K might save a club, but only if West holds the ace; we cannot rely on it. We can afford three losers, so two must disappear. Look at dummy\'s diamonds: only one!',
        },
        say: 'Dummy\'s two big spades will do the ruffing — no opponent can beat them — so play the small one on this trick.',
        hint: 'Dummy\'s ♠2.',
        wrong: { SQ: BIG_TRUMPS, SJ: BIG_TRUMPS },
      },
      'S8',
      {
        c: 'ST',
        say: 'East\'s ♠8 is winning so far. Beat it as cheaply as we can.',
        hint: 'The ♠10 is just enough.',
        wrong: { S4: TOO_LOW, S7: TOO_LOW },
      },
    ],
    [
      {
        c: 'DA',
        exact: true, // the ♦J must not be accepted as an equivalent — West would win it with the king
        ask: {
          q: 'The plan: play the ♦A, then ruff the ♦3 and the ♦J with dummy\'s spades. Dummy has two trumps left. How many more rounds of trumps can we afford to draw first?',
          options: ['None', 'One', 'Two'],
          answer: 0,
          explain:
            '**None.** Every round of trumps takes a spade from dummy too. Two ruffs need two trumps, and two is all dummy has left. So: ruff first, draw trumps afterwards.',
        },
        say: 'Diamonds at once, then. Start with the ace.',
        hint: 'Your ♦A.',
        wrong: {
          ...each('SA SK S7 S4', TRUMP_TOO_SOON),
          ...each('D3 DJ', ACE_FIRST),
          ...each('HA HK', HEARTS_KEEP),
          ...each('C6 C5 C2', CLUB_TOO_SOON),
        },
      },
      'D2',
      { c: 'D6', hint: 'Dummy\'s only diamond.', why: 'Dummy\'s only diamond has gone. From now on dummy can ruff diamonds.' },
      'D4',
    ],
    [
      {
        c: 'D3',
        say: 'Lead a losing diamond, ready to ruff it in dummy.',
        hint: 'The ♦3 (or the ♦J — both are losers).',
        wrong: { ...each('SA SK S7 S4', TRUMP_TOO_SOON), ...each('C6 C5 C2', CLUB_TOO_SOON) },
      },
      'D7',
      {
        c: 'SJ',
        say: 'Dummy has no diamonds, so dummy may play a trump and win the trick: a **ruff**.',
        hint: 'Either of dummy\'s spades.',
        wrong: each('H7 H5 H4 H2 CK C8 C7 C4 C3', MUST_RUFF),
      },
      { c: 'D5', why: 'One loser gone — and an extra trick won: had we drawn trumps, dummy\'s spades would simply have fallen on the same tricks as our own.' },
    ],
    [
      {
        c: 'H2',
        say: 'We must get back to our hand to lead the last diamond. A trump would cost dummy its last spade, so use a heart.',
        hint: 'Any of dummy\'s hearts, across to our ace.',
        wrong: {
          SQ: 'That is the trump dummy needs for the ♦J. Use a heart to get back to our hand.',
          ...each('CK C8 C7 C4 C3', CLUB_FROM_DUMMY),
        },
      },
      'H3',
      { c: 'HA', hint: 'Win with a top heart.' },
      'H6',
    ],
    [
      {
        c: 'DJ',
        say: 'Now the other diamond loser.',
        hint: 'The ♦J.',
        wrong: { ...each('SA SK S7 S4', LAST_TRUMP), ...each('C6 C5 C2', CLUB_TOO_SOON) },
      },
      'DT',
      { c: 'SQ', hint: 'Dummy\'s last spade.', wrong: each('H7 H5 H4 CK C8 C7 C4 C3', RUFF_TO_BE_SURE) },
      { c: 'D8', why: 'Both diamond losers have been ruffed. **Now** it is time to draw trumps.' },
    ],
    [
      {
        c: 'H4',
        say: 'Back to our hand once more, with the other top heart.',
        hint: 'A heart from dummy.',
        wrong: each('CK C8 C7 C4 C3', CLUB_BEFORE_TRUMPS),
      },
      'H9',
      { c: 'HK', hint: 'The ♥K.' },
      'H8',
    ],
    [
      {
        c: 'SA',
        say: 'The opponents began with five trumps and each played one on the first trick. Three are left. Draw them with our top spades.',
        hint: 'The ♠A or the ♠K.',
        wrong: { ...each('S7 S4', LOW_TRUMP), ...each('C6 C5 C2', CLUB_BEFORE_TRUMPS) },
      },
      'S9',
      { c: 'H5', hint: 'Dummy has no spades left — throw a small heart.' },
      'S5',
    ],
    [{ c: 'SK', say: 'One trump is still out. The ♠K collects it.' }, 'S6', 'H7', 'D9'],
    ['S7', 'DK', 'C3', 'DQ'],
    [
      'S4',
      'HT',
      'C4',
      {
        c: 'CT',
        why: '**Ten tricks**: five trumps in our hand, two ruffs in dummy, the ♦A and the ♥A and ♥K. Our three small clubs are the losers we allowed for.',
      },
    ],
    ['C2', 'C9', 'CK', 'CA'],
    ['CJ', 'C5', 'CQ', 'C7'],
    [
      'HQ',
      'C8',
      'HJ',
      {
        c: 'C6',
        why: 'The last three tricks go to the defenders. East held the ♣A, sitting over dummy\'s king — just as well we did not rely on it.',
      },
    ],
  ],
  autoFrom: 8,
  summary:
    'Dummy\'s trumps won two extra tricks — but only because we used them **before** drawing trumps. One more round of spades at trick two would have left dummy a single ruff: one down.\n\n' +
    'Notice West\'s opening lead, a trump. Every trump the defenders lead takes one from dummy — the best possible reason not to lead trumps for them.\n\n' +
    '**Short suit in dummy? Count the ruffs you need, keep that many trumps in dummy, and ruff before you draw the rest.** It pays only in the hand with fewer trumps — our own long trumps are tricks already. With nothing to ruff in dummy, draw trumps as usual.',
} satisfies Lesson;
