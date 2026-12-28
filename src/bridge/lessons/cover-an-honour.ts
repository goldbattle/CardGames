import type { Lesson } from '../types';

export default {
  id: 'cover-an-honour',
  title: 'Cover an honour with an honour',
  category: 'Defence',
  level: 2,
  idea: 'When a queen or jack is led and you hold the next honour above it, cover — it promotes a smaller card for your side.',
  dealer: 'W',
  hands: {
    N: 'KQJ82.76.T85.T93',
    E: '743.J43.Q64.AK64',
    S: 'T95.QT98.K72.QJ8',
    W: 'A6.AK52.AJ93.752',
  },
  intro:
    'Sometimes declarer leads an **honour** — one of the top cards, A K Q J 10 — from dummy, hoping it will win the trick.\n\n' +
    'If we hold the next honour up, we usually **cover**: play ours on top. Declarer must spend two high cards to beat our one, and a smaller card on our side grows into a winner.',
  auction: [
    { call: '1N', why: 'West deals and opens **1NT** — no-trumps, a contract with no trump suit. It shows 15–17 points and a **balanced** hand: no very short suit.' },
    'P',
    {
      call: '3N',
      why: 'East raises to **3NT**, a **game** — a contract that earns a big bonus.',
    },
    { call: 'P', say: 'Only 8 points in our hand. Pass.', hint: 'Pass.' },
    'P',
    { call: 'P', why: 'West bid no-trumps first, so West is **declarer**. Partner leads, and East\'s hand goes face up as **dummy**.' },
  ],
  play: [
    [
      'SK',
      'S3',
      { c: 'S5', hint: 'Follow with a small spade.' },
      { c: 'S6', why: 'Partner\'s **♠K** wins. A king lead shows the queen as well; and since nobody played the ace, declarer must be holding it back.' },
    ],
    [
      'SQ',
      'S4',
      { c: 'S9', hint: 'Follow with another spade.' },
      {
        c: 'SA',
        why: 'This time declarer takes the ♠A. A peek at partner\'s hand: three more spades, all winners now. But partner must get the lead back to **cash** them — to play them off.',
      },
    ],
    [
      'C2',
      'C3',
      { c: 'CA', why: 'Declarer wins in dummy with the ace, so the next card will be led from there…' },
      { c: 'C8', hint: 'Follow with a small club.' },
    ],
    [
      { c: 'DQ', why: 'Dummy leads the **♦Q**. Declarer is hoping we play low: then the queen wins, and dummy can lead diamonds again, with us playing before declarer once more.' },
      {
        c: 'DK',
        ask: {
          q: 'We have won one trick, and we peeked: partner has three spade winners waiting. That makes four. How many **more** do we need to defeat 3NT?',
          options: ['None', 'One', 'Two'],
          answer: 1,
          explain: '**One.** Declarer needs nine tricks, so we need five — one more than our four. Partner also needs a way to get the lead. A diamond trick in partner\'s hand would do both jobs at once.',
        },
        say: 'Dummy has led an honour, and we hold the honour just above it. **Cover**: make declarer use the ace as well — two of their high cards for one of ours. Every smaller diamond then moves up a step.',
        hint: 'Put the king on the queen.',
        wrong: {
          D2: 'If we play low and declarer has the ace, the ♦Q wins and dummy leads another diamond: we must play before declarer again. If declarer has the jack too, our king is trapped — it never captures anything, and declarer takes every diamond trick. Cover the queen.',
          D7: 'If we play low and declarer has the ace, the ♦Q wins and dummy leads another diamond: we must play before declarer again. If declarer has the jack too, our king is trapped — it never captures anything, and declarer takes every diamond trick. Cover the queen.',
        },
      },
      {
        c: 'DA',
        why: 'Declarer has to use the ace. Queen, king and ace have all gone on one trick — so the ♦J is now the top diamond and the ♦10 is next. The ♦10 has been **promoted**.',
      },
      'D5',
    ],
    [
      'DJ',
      'D8',
      'D4',
      {
        c: 'D2',
        hint: 'A small diamond.',
        why: 'The ♦J wins. Now the **♦10** is the highest diamond left — and it is not in our hand or in dummy. A peek: partner has it.',
      },
    ],
    [
      { c: 'D9', why: 'Declarer can no longer take every diamond trick: the ♦10 is still out, and it is higher than this ♦9.' },
      'DT',
      'D6',
      { c: 'D7', why: 'Partner\'s **♦10** wins — the card our king promoted. And partner is on lead, with three spades to cash.' },
    ],
    ['SJ', 'S7', 'ST', 'H2'],
    ['S8', 'H3', 'H8', 'H5'],
    ['S2', 'H4', 'H9', { c: 'C7', why: '**Five tricks for us: 3NT is defeated.** Declarer takes the rest.' }],
    ['H7', 'HJ', 'HQ', 'HA'],
    ['HK', 'H6', 'C4', 'HT'],
    ['D3', 'C9', 'C6', 'CJ'],
    ['C5', 'CT', 'CK', 'CQ'],
  ],
  autoFrom: 6,
  summary:
    'Our king never won a trick, yet it beat the contract: it took the queen and ace with it, and partner\'s ♦10 grew into a winner. Play low, and declarer takes four diamond tricks and makes 3NT.\n\n' +
    '**Cover an honour with an honour.** One caution: if dummy holds two touching honours, such as Q-J, wait and cover the second one. And when a low card is led instead, play low — second hand low.',
} satisfies Lesson;
