import type { Lesson } from '../types';

export default {
  id: 'raise-partner',
  title: 'Raise partner\'s major',
  category: 'Bidding',
  level: 1,
  idea: 'An eight-card major fit: raise partner, and use points to decide how high.',
  dealer: 'S',
  hands: {
    N: 'KT73.K95.A62.J84',
    E: '62.AJ82.T973.A75',
    S: 'AQJ85.7.KQ4.KT62',
    W: '94.QT643.J85.Q93',
  },
  intro:
    'The happiest moment in bidding is finding a **fit**: when our side holds **eight or more** cards in a **major suit** (spades or hearts), that suit should be **trumps** — the suit that beats the other three.\n\n' +
    'A player with support says so by **raising** partner\'s suit. How high? Points decide. Watch how partner does it — then it is our turn to answer.',
  auction: [
    {
      call: '1S',
      say: 'You deal. You have 15 points, five spades and a singleton heart — a hand with a one-card suit is not balanced. What do we open?',
      hint: 'Twelve points or more and a five-card major: open one of that major.',
      why: '**1♠** promises at least five spades and 12–21 points. Now partner knows exactly how many spades are needed for a fit.',
      wrong: {
        '1N': '1NT needs a **balanced** hand, and with a singleton heart ours is not. Besides, a five-card major is the first thing partner wants to hear about.',
        '1C': 'The clubs are real, but the spades are longer — and a five-card major comes first.',
        P: 'With 15 points we have plenty to open: 12 is enough.',
      },
    },
    'P',
    {
      call: '3S',
      say: 'Partner needs only three spades to know we have eight together. Then points pick the level: 6–9 is a raise to **2♠**; 10–12 with four spades is a jump to **3♠**.',
      why: 'Partner jumps to **3♠**: four spades and 10–12 points. It is an **invitation** — "bid **game** if you have a little extra". Game here is 4♠: ten tricks, for a big bonus.',
    },
    {
      call: 'P',
      ask: {
        q: 'We promised five spades and partner has shown four. How many trumps do we hold together?',
        options: ['7', '8', 'At least 9'],
        answer: 2,
        explain: '**At least nine** (5 + 4). Eight is already a fit, so nine is comfortable: East and West have only four trumps between them.',
      },
    },
    {
      call: '4S',
      ask: {
        q: 'Now the points. We have 15 and partner has shown 10–12. What is the **least** we can have together?',
        options: ['23', '25', '27'],
        answer: 1,
        explain: '**25** (15 + 10), and it could be as many as 27. Game in a major needs about 25, so we are there even if partner has the bare minimum.',
      },
      say: 'A nine-card fit and at least 25 points. Partner has asked the question — what is our answer?',
      hint: 'Game in a major suit is at the four level.',
      why: '**4♠** — invitation accepted.',
      wrong: {
        P: 'Passing says "nothing extra here". But 15 is extra: even opposite 10 we reach the 25 that game needs.',
        '3N': 'With nine spades between us, spades should be trumps — they keep the opponents\' long suits under control. Game in spades is one level higher.',
      },
    },
    'P',
    {
      call: 'P',
      ask: {
        q: 'Rewind for a moment. Suppose partner had held three spades and only 7 points. What would partner have bid over our 1♠?',
        options: ['Pass', '2♠', '3♠', '4♠'],
        answer: 1,
        explain: '**2♠**: 6–9 points and at least three spades. Five and three make eight — still a fit. The single raise says "I like spades, but I am not strong".',
      },
    },
    {
      call: 'P',
      ask: {
        q: 'One more. Suppose **we** had opened 1♠ with only 12 points and partner had jumped to 3♠. What then?',
        options: ['Pass', '4♠'],
        answer: 0,
        explain: '**Pass.** 12 plus at most 12 is 24, just short of game. An invitation may be declined, and 3♠ is a fine place to stop.',
      },
    },
  ],
  summary:
    'Partner had four spades and 11 points, so we hold nine trumps and 26 points: 4♠ is just where we belong.\n\n' +
    '**Eight cards in a major is a fit — raise partner.** Points set the level: 6–9 a single raise, 10–12 a jump raise, and with about 25 together, bid game.',
} satisfies Lesson;
