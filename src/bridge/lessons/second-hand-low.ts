import type { Lesson } from '../types';

export default {
  id: 'second-hand-low',
  title: 'Second hand low',
  category: 'Defence',
  level: 1,
  idea: 'When declarer or dummy leads a low card and you play second, play low — keep your honour to capture one of theirs.',
  dealer: 'W',
  hands: {
    N: 'T5.AKQ6.JT94.T83',
    E: 'QJ94.J82.Q73.KQJ',
    S: '72.T953.A85.9742',
    W: 'AK863.74.K62.A65',
  },
  intro:
    'In defence our **honours** — the top cards, A K Q J 10 — have a job: to **capture** the opponents\' honours.\n\n' +
    'So when declarer or dummy leads a **low** card and we are **second hand** (second to play to the trick), we usually play low too, and keep our honour for something worth catching.',
  auction: [
    { call: '1S', why: 'West deals and opens **1♠**: five or more spades.' },
    'P',
    { call: '3S', why: 'East jumps to **3♠**: four spades and 10–12 points. It invites **game** — a contract that earns a big bonus, here 4♠.' },
    { call: 'P', say: 'We have 4 points. Nothing to say.', hint: 'Pass.' },
    { call: '4S', why: 'West accepts and bids game. If nobody bids higher, spades will be **trumps**: the suit that beats all the others.' },
    'P',
    'P',
    {
      call: 'P',
      say: 'West bid spades first, so West is **declarer**. Partner leads, and East\'s hand goes face up as **dummy**. Pass to end the auction.',
      hint: 'Pass.',
    },
  ],
  play: [
    [
      { c: 'HA', why: 'Partner leads the **♥A**. An ace lead usually promises the king as well.' },
      'H2',
      { c: 'H3', hint: 'Follow with a small heart.' },
      'H4',
    ],
    [
      'HK',
      'H8',
      { c: 'H5', hint: 'Follow with another heart.' },
      { c: 'H7', why: 'Two tricks for us already.' },
    ],
    [
      {
        c: 'HQ',
        ask: {
          q: 'Declarer needs 10 of the 13 tricks, and we have just taken two. How many more do we need to defeat 4♠?',
          options: ['One', 'Two', 'Three'],
          answer: 1,
          explain: '**Two more.** Four tricks for us leave declarer with only nine. Our ♦A should be one of them — but where is the other?',
        },
      },
      'HJ',
      { c: 'H9', hint: 'Follow with a heart.' },
      { c: 'S3', why: 'Declarer has no hearts left and **ruffs**: plays a trump, which beats any heart.' },
    ],
    ['SA', 'S5', 'S4', { c: 'S2', hint: 'Follow with a small trump.' }],
    [
      'S6',
      'ST',
      'SQ',
      { c: 'S7', hint: 'Our last trump.', why: 'Our hand has no trumps left now, and dummy has won the trick.' },
    ],
    [
      { c: 'D3', why: 'Dummy leads a low diamond, and we are next to play: **second hand**.' },
      {
        c: 'D5',
        ask: {
          q: 'If we put the ♦A on this low card, what will our ace capture?',
          options: ['Dummy\'s ♦Q', 'Only small cards', 'Declarer\'s best diamond'],
          answer: 1,
          explain: '**Only small cards**: the ♦3 and whatever little one declarer adds. Dummy\'s ♦Q would still be there — and if declarer has the ♦K, both would win tricks later.',
        },
        say: 'We need two more tricks and the ♦A alone is only one. Dummy has to play before we do, so our ace can wait for dummy\'s queen and capture her. **Second hand low.**',
        hint: 'Play a small diamond and keep the ace.',
        wrong: {
          DA: 'Tempting, but the ace would capture only small cards. Dummy led towards declarer, so declarer probably holds the ♦K: king and queen would then both win, and we would finish one trick short. Play low.',
        },
      },
      'DK',
      { c: 'D4', why: 'Declarer\'s ♦K wins the trick. No harm done: our ace is still waiting for dummy\'s queen.' },
    ],
    [
      'D2',
      'D9',
      { c: 'D7', why: 'Declarer plays low from both hands, hoping our ace is now alone and must fall on small cards.' },
      {
        c: 'D8',
        say: 'Partner\'s ♦9 is winning this trick, so there is nothing for our ace to do yet. It still has a queen to catch.',
        hint: 'Play low again — partner has this one.',
        why: 'Partner\'s ♦9 wins. Three tricks for us.',
        wrong: {
          DA: 'Partner\'s ♦9 was already winning! If our ace takes this trick instead, dummy\'s queen becomes the highest diamond left and gives declarer a tenth trick. Play low.',
        },
      },
    ],
    [
      { c: 'DJ', why: 'Partner leads another diamond. Look at dummy: the queen is the only diamond left there.' },
      'DQ',
      { c: 'DA', say: 'Now there is something worth catching.', hint: 'Capture the queen.' },
      { c: 'D6', why: '**Ace takes queen. That is our fourth trick, and 4♠ is defeated.**' },
    ],
    ['C2', 'CA', 'C3', 'CJ'],
    ['C5', 'C8', 'CK', 'C4'],
    ['CQ', 'C7', 'C6', 'CT'],
    ['S9', 'HT', 'S8', 'H6'],
    ['SJ', 'C9', 'SK', 'DT'],
  ],
  autoFrom: 9,
  summary:
    'Declarer won only one diamond trick, because our ace waited for the queen. Had it jumped on that first low card, king and queen would both have scored — and 4♠ would have made.\n\n' +
    '**Second hand low** — unless an honour is led, or our card is the one that defeats the contract.',
} satisfies Lesson;
