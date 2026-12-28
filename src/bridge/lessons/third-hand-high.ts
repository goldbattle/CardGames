import type { Lesson } from '../types';

export default {
  id: 'third-hand-high',
  title: 'Third hand high',
  category: 'Defence',
  level: 1,
  idea: 'Partner leads low, dummy plays low — third hand plays high, then returns partner\'s suit.',
  dealer: 'W',
  hands: {
    N: '653.AJ842.T98.QJ',
    E: 'Q72.65.AJ52.A643',
    S: 'JT98.K93.74.T987',
    W: 'AK4.QT7.KQ63.K52',
  },
  intro:
    'We defend again, but this time partner makes the opening lead and we play third, after dummy.\n\n' +
    'When partner leads a **low** card it says "I have something good in this suit — help me." Our job as **third hand** is to play **high**, and then to lead the suit back.',
  auction: [
    { call: '1N', why: 'West deals and opens **1NT**: 15–17 points and a balanced hand.' },
    'P',
    {
      call: '3N',
      why: 'East raises to **3NT**. West is declarer, so partner leads and East\'s hand is the **dummy** — face up, where we can see it.',
    },
    { call: 'P', say: 'We hold just 4 points. Nothing to bid.', hint: 'Pass.' },
    'P',
    'P',
  ],
  play: [
    [
      { c: 'H4', why: 'Partner leads the **♥4** — a low card from a long suit with something good at the top of it.' },
      { c: 'H5', why: 'Dummy has only two small hearts and plays the ♥5.' },
      {
        c: 'HK',
        ask: {
          q: 'Dummy has played low. If we play low as well, who gets to win this trick cheaply?',
          options: ['Partner', 'Dummy', 'Declarer'],
          answer: 2,
          explain: '**Declarer.** West plays last, and if nobody has played a high card, a middling heart is enough to win. That is a trick for almost nothing.',
        },
        say: 'So declarer must be made to pay. Partner led low, dummy played low: **third hand high**. Play our best heart, to win the trick or at least force out a bigger card.',
        hint: 'Our highest heart.',
        wrong: {
          H9: 'The ♥9 is not high enough: declarer wins cheaply and our heart tricks disappear. Do not save the king — this is what it is for.',
          H3: 'Playing low hands declarer a cheap trick, and our heart tricks disappear. Partner asked for help: play **high**.',
        },
      },
      { c: 'H7', why: 'Our ♥K wins the trick — declarer did not beat it. Now we are on lead.' },
    ],
    [
      {
        c: 'H9',
        say: 'Partner chose hearts, so hearts is where our tricks are. **Return partner\'s suit**: lead a heart, so that declarer has to play before partner does.',
        hint: 'Lead a heart back, not a new suit.',
        why: 'Now declarer must commit a card first, with partner\'s hearts waiting behind. A tip for later: with two cards left in partner\'s suit, the higher one is the usual lead — though on this deal either heart works.',
        wrong: {
          SJ: 'Those spades look tempting, but a switch hands declarer the lead — and on this deal declarer then has nine tricks to take. Partner led hearts for a reason: send one back.',
          CT: 'A new suit hands declarer the lead — and on this deal declarer then has nine tricks to take. Partner led hearts for a reason: send one back.',
        },
      },
      'HT',
      'HJ',
      { c: 'H6', why: 'Declarer tried the ♥10 and partner\'s ♥J beat it. Two tricks for us.' },
    ],
    [
      {
        c: 'HA',
        ask: {
          q: 'A peek at the cards we cannot see: partner still holds ♥A-8-2 and declarer has only the ♥Q left. We already have two heart tricks. How many will we take in all?',
          options: ['3', '4', '5'],
          answer: 2,
          explain: '**Five.** The ♥A captures the queen, and then the ♥8 and ♥2 win because nobody else has a heart left. ♥K, ♥J, ♥A, ♥8, ♥2 — just enough to beat 3NT.',
        },
      },
      'C3',
      { c: 'H3', hint: 'Our last heart.' },
      { c: 'HQ', why: 'Down comes the queen. Partner\'s last two hearts are winners too, and that makes **five tricks for us: 3NT is defeated.**' },
    ],
    ['H8', 'C4', 'C7', 'C2'],
    ['H2', 'S2', 'C8', 'C5'],
    ['CQ', 'C6', 'C9', 'CK'],
    ['DK', 'D8', 'D2', 'D4'],
    ['DQ', 'D9', 'D5', 'D7'],
    ['D3', 'DT', 'DJ', 'CT'],
    ['DA', 'S8', 'D6', 'CJ'],
    ['SQ', 'S9', 'S4', 'S3'],
    ['S7', 'ST', 'SA', 'S5'],
    ['SK', 'S6', 'CA', 'SJ'],
  ],
  autoFrom: 4,
  summary:
    'Our ♥K won the first trick, a heart went straight back, and partner took four more. Had declarer won the lead first, nine tricks were ready to take.\n\n' +
    '**Partner leads low, dummy plays low: third hand plays high — then returns partner\'s suit.** High means only as high as needed: with touching cards such as K-Q, the lower one does the same job.',
} satisfies Lesson;
