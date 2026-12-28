import type { Lesson } from '../types';

export default {
  id: 'respond-new-suit',
  title: 'Show your major',
  category: 'Bidding',
  level: 1,
  idea: 'No fit yet? Show your four-card major at the one level — a new suit by responder is forcing, so the search goes on.',
  dealer: 'N',
  hands: {
    N: 'AJ62.942.AKT5.Q7',
    E: '95.QT83.873.A954',
    S: 'KQ84.A75.J62.KT3',
    W: 'T73.KJ6.Q94.J862',
  },
  intro:
    'Partner opens, and we have not found a **fit** yet — a suit with eight or more cards between us. The best fits are in the **majors**, hearts and spades, and partner may be hiding four cards in ours.\n\n' +
    'So we **show our own four-card major** at the one level. A new suit from us is **forcing**: partner must bid again.',
  auction: [
    {
      call: '1D',
      why: 'Partner deals and opens **1♦**: 12–21 points and no five-card major. Partner could still hold **four** hearts or four spades.',
    },
    'P',
    {
      call: '1S',
      ask: {
        q: 'We hold four spades. If partner has four spades as well, how many would we have together?',
        options: ['Seven', 'Eight', 'Nine'],
        answer: 1,
        explain: '**Eight** — a fit, even though neither of us has five. Four opposite four makes a fine **trump** suit (the suit that beats all others), and the only way to find it is to mention it.',
      },
      say: 'You have 13 points and four spades. **Game** — a contract that earns a big bonus — is likely, but which game? Do not guess. Ask. What do we respond to 1♦?',
      hint: 'Bid your four-card major as cheaply as you can.',
      why: '**1♠**: four or more spades and at least 6 points. It is **forcing** — partner must bid again — so we are sure to get another turn.',
      wrong: {
        '1N': '1NT would tell partner "I have no four-card major to show". But we do have one — and if partner has four spades too, that fit would never be found. Bid the spades.',
        '3N': 'We may well have the points for game, but why guess where? If partner has four spades too, spades will be safer: trumps stop the opponents\' long suit. Bid 1♠ and listen.',
        '1H': 'A new suit promises four cards, and we have only three hearts. Our four-card major is spades.',
        '2D': 'Raising diamonds would hide our spades. And partner\'s 1♦ may be only three or four cards long, so our three diamonds are no sure fit. Look for the major fit first: bid 1♠.',
        '2S': 'No need to jump. 1♠ is forcing — partner must bid again — so the cheapest bid does the job and leaves room to hear partner\'s answer. Bid 1♠.',
        P: 'With 6 points or more we always answer partner\'s opening — and we have 13. If we pass, the bidding may end in 1♦.',
      },
    },
    {
      call: 'P',
      ask: {
        q: 'Our 1♠ was a new suit by **responder** (the opener\'s partner). Is partner allowed to pass it?',
        options: ['Yes, with a minimum hand', 'No — it is forcing'],
        answer: 1,
        explain: '**No.** A new suit from responder is forcing for one round. That is why 1♠ was enough, even with 13 points: partner must tell us more.',
      },
    },
    {
      call: '2S',
      say: 'Our 1♠ was forcing, so partner now describes the hand a second time. With four spades, partner would raise us.',
      why: 'Partner bids **2♠**: four spades in support and a minimum opening, about 12–14 points. The fit is found — four spades opposite four.',
    },
    'P',
    {
      call: '4S',
      ask: {
        q: 'Partner has shown about 12–14 points and we have 13. What is the **least** we can have together?',
        options: ['23', '25', '27'],
        answer: 1,
        explain: '**25** (12 + 13): about what game needs. And we know our trump suit — eight spades between us.',
      },
      say: 'Enough points for game, and a fit in a major. Finish the job.',
      hint: 'Game in spades is at the four level.',
      why: '**4♠.** One quiet bid in a new suit found the fit; the points did the rest.',
      wrong: {
        P: 'Partner\'s 2♠ shows a minimum opening — but a minimum is still 12, and with our 13 that makes 25. Do not stop below game.',
        '3N': 'We went looking for a spade fit and found one. With eight trumps we can stop the opponents\' long suit by trumping it; in no-trumps we could not. Bid game in spades.',
        '3S': '3♠ would only invite, and partner could pass — then we would miss game. We already know we have at least 25 points: bid the game ourselves.',
      },
    },
    'P',
    {
      call: 'P',
      ask: {
        q: 'One more. Suppose partner\'s second bid had been 1NT instead: a minimum hand with no very short suit and **without** four spades. With our 13 points, what then?',
        options: ['2♠', '3NT', 'Pass'],
        answer: 1,
        explain: '**3NT.** No spade fit after all, but still at least 25 points together, so we settle for game in no-trumps. Asking with 1♠ first cost us nothing.',
      },
    },
    'P',
  ],
  summary:
    'A peek: partner had four spades and 14 points. With our four spades and 13 points that is an eight-card fit and 27 points — 4♠ is right.\n\n' +
    '**No fit yet? Show a four-card major at the one level.** It is forcing, so the search goes on. (A new suit at the **two** level needs a stronger hand — about 10 points.)',
} satisfies Lesson;
