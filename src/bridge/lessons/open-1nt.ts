import type { Lesson } from '../types';

export default {
  id: 'open-1nt',
  title: 'Open 1NT, then add the points',
  category: 'Bidding',
  level: 1,
  idea: 'A balanced hand with 15–17 points opens 1NT. Then the partnership adds its points: about 25 together is enough for game.',
  dealer: 'S',
  hands: {
    N: 'J84.K6.QJ752.Q93',
    E: 'T62.Q952.A83.K64',
    S: 'KQ5.AJ73.KT4.A82',
    W: 'A973.T84.96.JT75',
  },
  intro:
    'Bidding is a conversation: every bid tells partner something about our hand.\n\n' +
    'One of the clearest messages is **1NT**: "I have 15, 16 or 17 points and a **balanced** hand — no very short suit."\n\n' +
    'After that the partnership simply adds up. About **25 points together** is enough for **game** — a contract that earns a big bonus. In no-trumps, game is 3NT: nine tricks. Let\'s try it.',
  auction: [
    {
      call: '1N',
      ask: {
        q: 'You are South, and you deal. First count your high-card points: ace 4, king 3, queen 2, jack 1. How many do we have?',
        options: ['15', '16', '17', '18'],
        answer: 2,
        explain: '**17.** Spades: ♠K 3 + ♠Q 2 = 5. Hearts: ♥A 4 + ♥J 1 = 5. Diamonds: ♦K = 3. Clubs: ♣A = 4. That is 5 + 5 + 3 + 4 = 17.',
      },
      say: 'Now the shape: 3 spades, 4 hearts, 3 diamonds, 3 clubs. No short suit anywhere, so the hand is **balanced**. 17 points and balanced — what is our opening bid?',
      hint: 'A balanced hand with 15, 16 or 17 points has its own opening bid.',
      why: '**1NT.** In one bid partner knows our points almost exactly (15, 16 or 17) and our shape (balanced). Now partner can do the adding.',
      wrong: {
        '1H': 'Four hearts are not enough — opening 1♥ promises five. And 1NT tells partner much more: 15–17 points and a balanced hand, all in one bid.',
        '2N': 'Right idea, one level too high: opening 2NT shows 20–21 points. With 15–17 we open 1NT.',
        P: 'With 17 points we must open — 12 or more is enough to start the bidding.',
      },
    },
    {
      call: 'P',
      ask: {
        q: 'While West thinks: we have one four-card suit and three three-card suits — a shape written 4-3-3-3. Which of these shapes is **not** balanced?',
        options: ['4-4-3-2', '5-3-3-2', '5-4-3-1'],
        answer: 2,
        explain: '**5-4-3-1** — it has a **singleton**, a suit of only one card. Balanced means no singleton, no **void** (an empty suit) and at most one **doubleton** (a two-card suit).',
      },
    },
    {
      call: '2N',
      say: 'Partner now knows we have 15–17 and is adding their own points to ours. Watch what partner bids.',
      why: 'Partner bids **2NT**: not a pass, but not a jump to game either. It is an **invitation**: "We might have enough for game — it depends on you."',
    },
    {
      call: 'P',
      ask: {
        q: 'Game needs about 25 points together, and partner knows we have 15–17. With how many points would partner be unsure, and invite with 2NT?',
        options: ['5 or 6', '8 or 9', '11 or 12'],
        answer: 1,
        explain: '**8 or 9.** Opposite a minimum 15 that makes 23 or 24 — not enough. Opposite a maximum 17 it makes 25 or 26 — enough. So partner asks us. (With 10 to 15 partner just bids 3NT; with 7 or fewer partner passes.)',
      },
    },
    {
      call: '3N',
      ask: {
        q: 'So partner\'s 2NT shows 8 or 9 points, and we have 17. How many do the two hands have together?',
        options: ['23 or 24', '25 or 26', '27 or 28'],
        answer: 1,
        explain: '**25 or 26.** 17 + 8 = 25 and 17 + 9 = 26. Either way we have the 25 or so that game needs.',
      },
      say: 'Partner\'s question was: are you minimum or maximum? We are at the very top of our 15–17. Pass would stop in 2NT; 3NT is game. Your call.',
      hint: 'We have a maximum and the total is at least 25. Accept the invitation.',
      why: '**3NT** — invitation accepted. With a minimum 15 we would have passed 2NT. With our maximum 17 we bid the game.',
      wrong: {
        P: 'Pass is right with a minimum 15 — the total would be only 23 or 24. But we have 17: together that is 25 or 26, enough for game. Bid it.',
        '3H': 'Partner has shown no interest in hearts, and we have only four. No-trumps is our spot — the only question is how high.',
      },
    },
    'P',
    'P',
    'P',
  ],
  summary:
    'The contract is 3NT: nine tricks to make. On these cards it can be made — but the play is for another day. Today was about the bidding.\n\n' +
    'A peek at partner\'s hand: 9 points. With our 17 that is 26, enough for game. Neither of us saw the other\'s cards; three honest bids did the work.\n\n' +
    '**Open 1NT with 15–17 and a balanced hand, then add the points: about 25 together means game.** When partner invites with 2NT, pass with 15 and bid 3NT with 17. With 16 it is close — most players bid game.',
} satisfies Lesson;
