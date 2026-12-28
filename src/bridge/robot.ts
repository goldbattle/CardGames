// The other hands when a lesson's hand is played out (docs/UX.md §3). They play "double dummy": the card that is best with
// all four hands in view, worked out by the DDS solver — C++ compiled to WebAssembly, half a megabyte, so it is loaded
// only when a hand is played out. The lesson tests check every lesson with this same function.
import { Dds, loadDds } from 'bridge-dds';
import { after, rankOf, RANKS, SEATS, simulate, SUITS, type Compiled } from './engine';

let dds: Dds | undefined;
export const ready = async () => void (dds ??= new Dds(await loadDds()));

/** After `cards` have been played: for each card the seat on turn may play, the tricks its side still takes with best play by everyone. */
export function options(c: Compiled, cards: string[]): Map<string, number> {
  const { declarer, strain } = c.contract!;
  const trick = cards.slice(cards.length - (cards.length % 4));
  const gone = new Set(cards);
  const pad = (xs: number[]) => [...xs, 0, 0, 0].slice(0, 3);
  const ft = dds!.SolveBoardPBN(
    {
      trump: 'SHDCN'.indexOf(strain),
      first: SEATS.indexOf(after(simulate(c.hands, cards, after(declarer), strain).turn, 4 - trick.length)),
      currentTrickSuit: pad(trick.map(x => SUITS.indexOf(x[0] as (typeof SUITS)[number]))),
      currentTrickRank: pad(trick.map(rankOf)),
      remainCards: 'N:' + SEATS.map(s => SUITS.map(su => c.hands[s].filter(x => x[0] === su && !gone.has(x)).map(x => x[1]).join('')).join('.')).join(' '),
    },
    -1,
    3,
    1,
  );
  const out = new Map<string, number>();
  for (let k = 0; k < ft.cards; k++)
    for (let r = 2; r <= 14; r++) if (r === ft.rank[k] || ft.equals[k] & (1 << r)) out.set(SUITS[ft.suit[k]] + RANKS[14 - r], ft.score[k]);
  return out;
}

/** The card to play: of those that give up nothing, the lowest — a trick is won as cheaply as it can be. */
export function best(c: Compiled, cards: string[]): string {
  const all = [...options(c, cards)];
  const most = Math.max(...all.map(([, n]) => n));
  return all.filter(([, n]) => n === most).sort((a, b) => rankOf(a[0]) - rankOf(b[0]))[0][0];
}
