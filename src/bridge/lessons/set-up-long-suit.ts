import type { Lesson } from '../types';

const SMALL_SPADE_EARLY =
  'A small spade has to be won by dummy\'s ♠9 or ♠10 — an entry spent before the diamonds are ready. Lead a **top** spade instead: dummy follows with the ♠2 and both entries stay.';
const DIAMONDS_FIRST_IS_FINE =
  'Good plan, and it would work — the diamonds are where we are heading. But one top spade first costs nothing (dummy\'s ♠2 goes on it) and leaves the defenders fewer trumps to ruff a top diamond with.';
const LOSES_LEAD =
  'That hands the lead to the defenders, and they are ready to take a heart and perhaps three clubs. We must keep the lead until the ♥4 has been thrown away.';
const CLUB_CAN_WAIT =
  'A club towards our king is a fair idea, but it only works if East has the ♣A. If West has it, we lose three clubs and a heart. The diamonds are the better bet — the club can wait until the ♥4 has gone.';
const ENTRY_WASTED =
  'That makes dummy play the ♠9 or ♠10 — one of our two entries, gone before the diamonds are ready. We could still set the suit up, but we could not get back to play the winner. Leave trumps alone and start the diamonds.';
const ENTRY_NOT_YET = 'Those are our two entries for later. Use one now and we are a trip short. Stay with the diamonds.';
const NO_DUCKING = 'Not a low one: it loses the trick, and the defenders are ready to take a heart and their clubs. Win with the ace.';
const CANNOT_RUFF_YET = 'We still hold a diamond, so we cannot ruff yet — a low one would just lose the trick. Play dummy\'s other top diamond first.';
const TICKET_WASTED =
  'That small spade is a ticket to dummy: our ♠K, ♠Q and ♠J are too big to lead to the ♠9 or ♠10. Spend it on a ruff and we are a trip short. Ruff with a high spade.';
const NOT_RUFFING = 'If we do not ruff, West\'s diamond wins the trick — and the defenders are ready to take a heart and their clubs. Play a high spade on it.';
const TOP_SPADE_STAYS_HOME =
  'A top spade wins the trick in our own hand, and dummy has to drop an entry under it. We need to be **in dummy**: lead a small spade.';

export default {
  id: 'set-up-long-suit',
  title: 'Set up dummy\'s long suit',
  category: 'Declarer play',
  level: 2,
  idea: 'Ruff dummy\'s long suit in your hand until its small cards are winners — and save dummy\'s entries to get back to them.',
  dealer: 'S',
  hands: {
    N: 'T92.76.AK752.864',
    E: '75.J9532.QT.QJT9',
    S: 'AKQJ43.A4.83.K72',
    W: '86.KQT8.J964.A53',
  },
  intro:
    'A five-card suit in dummy is worth more than its ace and king. If we **ruff** its small cards in our hand — play a **trump** on them, a card of the suit that beats all others — until the opponents have none left, dummy\'s last card becomes a winner. That is **setting up** the suit.\n\n' +
    'The catch: we must get **back** to dummy to play it. A card that gets us into a hand is an **entry** — and on today\'s deal, as you will see, dummy\'s only entries apart from its long suit are its trumps.',
  auction: [
    {
      call: '1S',
      say: 'You are South, and you deal. You have 17 high-card points (ace 4, king 3, queen 2, jack 1) and six spades. What do we open?',
      hint: 'With 12 or more points and five or more cards in a **major suit** (spades or hearts), open one of that suit.',
      why: '**1♠** — 12 to 21 points and at least five spades.',
      wrong: {
        '1N': '1NT needs a balanced hand. Ours has a six-card suit and two two-card suits. Open the long suit: 1♠.',
        P: 'With 17 points we must open — 12 or more is enough to start the bidding.',
      },
    },
    'P',
    {
      call: '2S',
      why: 'Partner\'s raise to 2♠ shows 6–9 points and at least three spades. So spades will be our trump suit.',
    },
    'P',
    {
      call: '4S',
      say: '**Game** — a contract that earns a big bonus — is 4♠ here: ten tricks. It needs about 25 points together. We have 17, a six-card suit is worth about two more, and partner has shown at least 6. What do we bid?',
      hint: 'That adds up to about 25. Bid the game.',
      why: '**4♠.** Long trumps take extra tricks, so once partner has raised we may count them as points.',
      wrong: {
        '3S': 'A fair thought — 3♠ would invite partner to bid game. But six spades this strong lift our 17 to about 19, and with partner\'s 6 or more that is at least 25. Bid the game ourselves.',
        P: 'Too cautious. 17 points, six strong spades and a partner who has raised: that is worth game.',
      },
    },
    'P',
    'P',
    'P',
  ],
  play: [
    [
      { c: 'HK', why: 'West leads the ♥K — the top of touching high cards, so West should have the ♥Q as well.' },
      { c: 'H6', hint: 'Either of dummy\'s small hearts.' },
      'H9',
      {
        c: 'HA',
        ask: {
          q: 'Once our ♥A has gone, we could lose the ♥4 and — if West has the ♣A to beat our king — three clubs. How many tricks can 4♠ afford to lose?',
          options: ['Two', 'Three', 'Four'],
          answer: 1,
          explain: '**Three.** One heart and three clubs would be four losers: one too many. Dummy\'s diamonds can help. If the fifth diamond becomes a winner, we can throw the ♥4 on it.',
        },
        say: 'Win the ace.',
        hint: 'Your ♥A.',
      },
    ],
    [
      {
        c: 'SA',
        say: 'Usually we **draw trumps**: lead them until the defenders have none. Not today. Every spade they hold is smaller than dummy\'s ♠9, so the ♠10 and ♠9 are two sure entries — if we save them. One round is free, though: on our ace, dummy follows with the ♠2.',
        hint: 'One top spade from your hand.',
        wrong: {
          S4: SMALL_SPADE_EARLY,
          S3: SMALL_SPADE_EARLY,
          D3: DIAMONDS_FIRST_IS_FINE,
          D8: DIAMONDS_FIRST_IS_FINE,
          H4: LOSES_LEAD,
          CK: LOSES_LEAD,
          C7: LOSES_LEAD,
          C2: LOSES_LEAD,
        },
      },
      'S6',
      {
        c: 'S2',
        hint: 'Dummy\'s smallest spade — keep the ♠10 and ♠9.',
        wrong: {
          ST: 'Keep that one — it is an entry. The little ♠2 is the spade to spare.',
          S9: 'Keep that one — it is an entry. The little ♠2 is the spade to spare.',
        },
      },
      { c: 'S5', why: 'Both opponents follow. Two trumps are still out — and that is where we stop drawing them.' },
    ],
    [
      {
        c: 'D3',
        ask: {
          q: 'The opponents hold six diamonds, most often four in one hand and two in the other. After the ♦A and ♦K, how many times must we ruff before dummy\'s fifth diamond is a winner?',
          options: ['Once', 'Twice', 'Three times'],
          answer: 1,
          explain: '**Twice.** A defender with four diamonds follows to the ace, the king and two ruffs — then has none left. So we must get back to dummy twice: once to ruff again, once to play the winner.',
        },
        say: 'Two trips back, two entries: the ♠10 and ♠9. So not one more trump yet! Start the diamonds: small to dummy\'s ace.',
        hint: 'A diamond from your hand.',
        wrong: {
          SK: ENTRY_WASTED,
          SQ: ENTRY_WASTED,
          SJ: ENTRY_WASTED,
          S4: ENTRY_WASTED,
          S3: ENTRY_WASTED,
          H4: LOSES_LEAD,
          CK: LOSES_LEAD,
          C7: LOSES_LEAD,
          C2: LOSES_LEAD,
        },
      },
      'D4',
      { c: 'DA', hint: 'Dummy\'s ♦A or ♦K.', wrong: { D7: NO_DUCKING, D5: NO_DUCKING, D2: NO_DUCKING } },
      'DT',
    ],
    [
      {
        c: 'DK',
        say: 'And dummy\'s other top diamond.',
        hint: 'Dummy\'s other top diamond.',
        wrong: {
          ST: ENTRY_NOT_YET,
          S9: ENTRY_NOT_YET,
          D7: CANNOT_RUFF_YET,
          D5: CANNOT_RUFF_YET,
          D2: CANNOT_RUFF_YET,
          H7: LOSES_LEAD,
          C8: CLUB_CAN_WAIT,
          C6: CLUB_CAN_WAIT,
          C4: CLUB_CAN_WAIT,
        },
      },
      'DQ',
      { c: 'D8', hint: 'Your last diamond.' },
      'D6',
    ],
    [
      {
        c: 'D2',
        say: 'Now a small diamond from dummy, to ruff in our hand.',
        hint: 'Any of dummy\'s small diamonds.',
        wrong: { ST: ENTRY_NOT_YET, S9: ENTRY_NOT_YET, H7: LOSES_LEAD, C8: CLUB_CAN_WAIT, C6: CLUB_CAN_WAIT, C4: CLUB_CAN_WAIT },
      },
      { c: 'H2', why: 'East has no diamonds left, so West began with four. Two ruffs it is.' },
      {
        c: 'SJ',
        say: 'Ruff it — with a **high** spade. Our two small spades are the tickets to dummy: they are the only ones we can lead to the ♠9 and ♠10.',
        hint: 'The ♠J, ♠Q or ♠K.',
        wrong: { S4: TICKET_WASTED, S3: TICKET_WASTED, CK: NOT_RUFFING, C7: NOT_RUFFING, C2: NOT_RUFFING },
      },
      'D9',
    ],
    [
      {
        c: 'S3',
        say: 'First trip back to dummy: lead a small spade.',
        hint: 'One of your two small spades.',
        wrong: {
          SK: TOP_SPADE_STAYS_HOME,
          SQ: TOP_SPADE_STAYS_HOME,
          H4: LOSES_LEAD,
          CK: LOSES_LEAD,
          C7: LOSES_LEAD,
          C2: LOSES_LEAD,
        },
      },
      'S8',
      { c: 'S9', hint: 'Win with the ♠9 or the ♠10.' },
      { c: 'S7', why: 'We are in dummy — and that also drew the last two trumps. Tidy.' },
    ],
    [
      {
        c: 'D5',
        say: 'Ruff another diamond.',
        hint: 'A small diamond from dummy.',
        wrong: {
          ST: 'That is our last entry to dummy! Use it now and the diamond winner can never be played. Ruff a diamond first.',
          H7: LOSES_LEAD,
          C8: CLUB_CAN_WAIT,
          C6: CLUB_CAN_WAIT,
          C4: CLUB_CAN_WAIT,
        },
      },
      'H3',
      {
        c: 'SQ',
        say: 'High again. Our last small spade is the ticket for the second trip to dummy.',
        hint: 'Another high spade.',
        wrong: {
          S4: 'That is our last ticket! Our high spades are too big to lead to dummy\'s last spade, so we would be stuck in our own hand. Ruff high and keep the small spade.',
          CK: NOT_RUFFING,
          C7: NOT_RUFFING,
          C2: NOT_RUFFING,
        },
      },
      { c: 'DJ', why: 'West\'s last diamond falls. Dummy\'s ♦7 is now a **winner**.' },
    ],
    [
      {
        c: 'S4',
        say: 'Second trip: our last small spade to dummy.',
        hint: 'Your small spade.',
        wrong: {
          SK: 'A top spade wins in our own hand and leaves us there, with no way to reach the ♦7. Lead the small spade to dummy.',
          H4: LOSES_LEAD,
          CK: LOSES_LEAD,
          C7: LOSES_LEAD,
          C2: LOSES_LEAD,
        },
      },
      'H8',
      { c: 'ST', hint: 'Dummy\'s last spade.' },
      'H5',
    ],
    [
      { c: 'D7', say: 'Here is the diamond we worked for.' },
      'C9',
      'H4',
      { c: 'C3', why: 'Away goes our ♥4. Now we can afford three club losers.' },
    ],
    [
      { c: 'C4', say: 'Nine tricks in, and a trump still to come. Let\'s try a club towards our king — it costs nothing.' },
      'CT',
      'CK',
      { c: 'CA', why: 'West had the ♣A all along, waiting for our king. So the clubs really were three losers.' },
    ],
    ['C5', 'C6', 'CJ', 'C7'],
    ['CQ', 'C2', 'HT', 'C8'],
    ['HJ', 'SK', 'HQ', { c: 'H7', why: '**Ten tricks — contract made.**' }],
  ],
  autoFrom: 9,
  summary:
    'Dummy\'s fifth diamond took care of our fourth loser. It cost two ruffs and two trips to dummy — and the ♠10 and ♠9 were the only way there. Draw all the trumps first and one of those entries is gone — one trip short.\n\n' +
    '**Set up the long suit by ruffing, and save dummy\'s entries until the job is done.** Count first: the trips you need against the entries you have. Too few entries, and you need another plan.',
} satisfies Lesson;
