import type { Lesson } from '../types';

export default {
  id: 'support-partner',
  title: 'Support partner\'s major',
  category: 'Bidding',
  level: 1,
  idea: 'With three or more cards in the major partner opened, raise it — and let your points choose the level.',
  dealer: 'N',
  hands: {
    N: 'A5.AKJ94.KQ53.86',
    E: 'J964.62.J82.AQ94',
    S: 'K72.Q85.A964.T73',
    W: 'QT83.T73.T7.KJ52',
  },
  intro:
    'Partner opens the bidding in a **major suit** — hearts or spades. First look at our own cards in that suit: with **three or more** we have a **fit**, at least eight cards between us.\n\n' +
    'We tell partner by **raising** — bidding the same suit one level higher or more. Our points decide how high.',
  auction: [
    { call: '1H', why: 'Partner deals and opens **1♥**: at least five hearts and 12–21 points.' },
    {
      call: 'P',
      ask: {
        q: 'Partner has shown at least five hearts, and we hold three. How many hearts do we have together?',
        options: ['Seven', 'At least eight', 'Exactly nine'],
        answer: 1,
        explain: '**At least eight** (5 + 3). That is a fit: East and West are left with five at most. Hearts should be **trumps** — the suit that beats all the others.',
      },
    },
    {
      call: '2H',
      say: 'A fit — so we raise. Now the level. You hold 9 points. With 6–9 we raise to **two**; with 10–12 and four trumps we jump to **three**. Which is it?',
      hint: 'Nine points is inside 6–9: raise to two.',
      why: '**2♥** says: "I have at least three hearts and 6–9 points." One small bid, and partner knows a great deal.',
      wrong: {
        '3H': 'The jump to 3♥ promises 10–12 points and usually four hearts. We have 9 points and three hearts — the raise to 2♥ fits.',
        '2D': 'A new suit at the two level needs about 10 points, and we have 9. Besides, we already have good news to give: a heart fit. Raise.',
        '4H': '4♥ is far too much: partner may have only 12 points, and 12 + 9 = 21 — well short of the 25 or so that 4♥ needs.',
        '1N': '1NT would say "no fit for hearts". But we have one: partner\'s five and our three make eight. Raise instead.',
        '1S': 'A new suit needs four cards, and we have only three spades. Besides, we already have good news to give: a heart fit. Raise.',
        P: 'With 6 points or more we always answer partner\'s opening — and here we have a fit to show as well.',
      },
    },
    'P',
    {
      call: '3H',
      say: 'Partner now knows about the fit and our 6–9 points. With an ordinary opening hand partner would simply pass 2♥. Watch.',
      why: 'Partner bids **3♥**, an **invitation**. It shows about 16–18 points and asks: "Are you at the top of your 6–9?" If so, we bid **game**: 4♥, a contract that earns a big bonus.',
    },
    'P',
    {
      call: '4H',
      ask: {
        q: 'Partner has shown about 16–18 points and we have 9. What is the **least** we can have together?',
        options: ['23', '25', '27'],
        answer: 1,
        explain: '**25** (16 + 9) — about what game in a major needs. Our 9 is the very top of the 6–9 we promised, which is exactly what partner was hoping for.',
      },
      say: 'Top of our range, so the answer to partner\'s question is yes. How do we say it?',
      hint: 'Accept the invitation: bid game in hearts.',
      why: '**4♥** — game. With only 6 or 7 points we would have passed 3♥.',
      wrong: {
        P: 'Passing is the right answer with 6 or 7 points — the bottom of our range. But with 9 we have at least 25 together, enough for game. Accept.',
        '3N': 'We have found an eight-card heart fit, so hearts should be trumps: our small trumps can stop the opponents\' long suits. Game in hearts is 4♥.',
      },
    },
    'P',
    {
      call: 'P',
      ask: {
        q: 'Rewind. Suppose we had held **four** hearts and 11 points. What would we have bid over partner\'s 1♥?',
        options: ['2♥', '3♥', '4♥'],
        answer: 1,
        explain: '**3♥** — the jump raise: 10–12 points and four trumps. It invites game at once, and partner bids on with a little extra.',
      },
    },
    {
      call: 'P',
      ask: {
        q: 'And suppose we had raised to 2♥ with only 6 points, and partner had invited with 3♥. What then?',
        options: ['Pass', '4♥'],
        answer: 0,
        explain: '**Pass.** Bottom of the range: 6 plus about 16–18 is 24 at best. Partner only asked — and "no, thank you" is a perfectly good answer.',
      },
    },
  ],
  summary:
    'A peek: partner had five hearts and 17 points. Add our three hearts and 9 points: an eight-card fit and 26 points, so 4♥ is right.\n\n' +
    '**With three-card support for partner\'s major, raise**: 6–9 points to the two level, 10–12 with four trumps a jump to three. Stronger hands, and 10–12 with only three trumps, start with a new suit — a later lesson. (A 1♣ or 1♦ opening may be only three cards long, so raising a minor needs more cards.)',
} satisfies Lesson;
