# Spider (one suit) — rules and implementation spec

Rules match the reference site's "Spider One Suit" panel.

## Rules

- **Cards:** two decks, 104 cards, all treated as one suit (spades): eight each of A,2,…,K.
- **Deal:** ten columns. Columns 1–4 get six cards, columns 5–10 get five (54 cards). Only the last
  card of each column is face up. The other 50 cards are the **stock**.
- **Building:** a card may be placed on a card exactly one rank higher (a 5 on a 6). Nothing goes on
  an Ace. Any card or run may be placed in an empty column.
- **Runs:** a face-up sequence that descends by one (8-7-6) can be moved as a unit, whole or in
  part — i.e. you may pick it up from any card in the run.
- **Flip:** when a face-down card becomes the last card of a column it turns face up.
- **Completed run:** when K,Q,J,…,A lie in order at the end of a column, those 13 cards are removed.
- **Stock:** dealing puts one face-up card on every column (5 deals of 10). **Not allowed while any
  column is empty** (exception so the game cannot dead-lock: allowed if fewer than 10 cards remain on
  the table). No redeal.
- **Win:** all eight runs removed.

## State (`src/spider.ts`, pure)

```ts
interface SCard { r: number; up: boolean }          // r: 1 (Ace) … 13 (King)
interface Spider { cols: SCard[][]; stock: number[]; done: number; moves: number }
```

Functions: `deal(seed)`, `runStart(col)`, `canPickUp(s, c, i)`, `targets(s, c, i)`,
`move(s, c, i, d)`, `canDeal(s)`, `dealRow(s)`, `won(s)`, `hint(s)`, `nearWin()` (debug).
All return new states; the view keeps a history stack for Undo and saves it to `localStorage`.

## Tap resolution (see UX.md §4)

`tap(c, i)`:
1. card face down, or `cols[c][i..]` not a descending run → shake, "Only cards in order (like 8-7-6) move together."
2. `T = targets(s, c, i)` (columns `d ≠ c` that are empty or whose last card is one higher).
   Moving a whole column into an empty column is excluded (pointless).
3. `T` empty → shake, "The 7 needs an 8 or an empty column."
4. one target → move. Several → selection mode; tapping a marked column moves, anything else cancels.

## Hint

Score every legal move, suggest the highest; ties → leftmost.

| Situation | Score |
|---|---|
| completes a King→Ace run | 1000 |
| moves a whole run (from its first card) onto a card, uncovering a face-down card | 60 + joined length |
| … emptying the column | 50 + joined length |
| … uncovering a different face-up card | 20 + joined length |
| splits a run, but the joined run at the destination is longer than the run it left | 10 + gain |
| moves part of a column into an empty column, uncovering a face-down card | 5 |
| moves a whole run off a face-up card into an empty column | 2 |
| anything else (sideways shuffles, splitting for no gain, part of a run to an empty column) | not suggested |

Moves that would recreate a position already seen since the last deal are skipped (prevents the
hint from ping-ponging a run between two columns). If nothing scores: "Deal new cards" when
allowed, else "No useful move — try Undo".

The hint is advice from a heuristic, not a solver; one-suit Spider is won roughly two games in
three by people and nearly always with Undo.

## Daily deal

`seed = "spider:" + YYYY-MM-DD`. Practice deals use a random seed. Results stored per date:
moves taken to win.
