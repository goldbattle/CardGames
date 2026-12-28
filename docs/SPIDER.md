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

A card can also be **dragged** (pointer events: mouse, finger, pen). The targets are those of a tap on
the same card; the column the card is let go over picks one of them, and any other place puts the
cards back. The drag only moves the cards on screen — the table is drawn again when they are let go.

## Hint

Score every legal move, suggest the highest; ties → leftmost.

| Situation | Score |
|---|---|
| completes a King→Ace run | 1000 |
| moves a whole run (from its first card) onto a card, uncovering a face-down card | 60 + joined length |
| … emptying the column | 50 + joined length (not suggested while every card already lies in a run and cards are still to be dealt: the column would only have to be filled again) |
| … uncovering a different face-up card | 20 + joined length |
| splits a run, but the joined run at the destination is longer than the run it left | 10 + gain |
| moves part of a column into an empty column, uncovering a face-down card | 5 |
| moves a whole run off a face-up card into an empty column | 2 |
| anything else (sideways shuffles, splitting for no gain, part of a run to an empty column) | not suggested |

Moves that would recreate a position already seen since the last deal are skipped (prevents the
hint from ping-ponging a run between two columns). If nothing scores: "Deal new cards" when
allowed. If a deal is waiting but a column is empty, the last card of the longest column goes to the
empty column — until every column has a card and the deal is allowed. Otherwise there is nothing to
suggest, and the game counts as lost: the lost dialog opens (`No useful moves left`, docs/UX.md §2)
after the move that brings it about, and instead of a hint asked then. It is the hint's judgement,
not a proof — Undo and playing on stay possible — but `tests/spider.test.ts` checks it: in sixty daily
games played by the hint, wherever it gives up a search of every legal move finds no win either.

Tapping the card a hint points at makes exactly the hinted move, without asking where to.

The hint is advice from a heuristic, not a solver; one-suit Spider is won roughly two games in
three by people and nearly always with Undo.

## Daily deal

`seed = "spider:" + YYYY-MM-DD`. A practice game uses a random seed. Results stored per date: the fewest
moves taken to win (`results.spider`) and the most stars earned (`results['spider.stars']`) — the
deal can be tried as often as the player likes, and the best try of the day is kept. Stars come
from the hints asked for on that try — ★★★ none, ★★☆ one or two, ★☆☆ more; a game played until no useful move is left
keeps ★☆☆ too, and one begun and not finished has ☆☆☆ and counts as played for the streak
(`src/daily.ts`, which also holds the welcome, solved and lost dialogs shared with Pyramid;
docs/UX.md §2). The hints used are saved with the game in progress, so closing the app does not
give a star back; a deal begun again is a new try.

## Ideas, to-dos and resources (web research, 2026-12-27)

Nothing here is built yet. The strategy tips come from solitaire sites, which disagree with each
other in places, so measure a tip against real deals before the hint or the coach relies on it.

### Things to teach (short tips in the status line, or a one-time "tip of the day")

- [ ] **An empty column is your strongest asset.** Don't fill it without a reason. A common rule: move a lone King into it only once you have more than one empty column. The exception is using it to free the last face-down card under a King.
- [ ] **You can't deal while a column is empty** (our rule too). Point this out at the moment the Deal button is refused.
- [ ] **"Flip the column with the fewest hidden cards" is often wrong.** Look at the whole board instead. Check this against the hint scores in the table above.
- [ ] **Change gear later in the game**: once most cards are face up, put the visible cards in order rather than hunting for hidden ones.
- [ ] **Plan before emptying a column**: know what goes there next (solitairebliss, "plan before vacating").

### Rewards and the daily format

- [ ] **Crown per daily win, trophy per month**: Flying Pan's Spider app gives a crown for each daily win and a trophy for each month's crowns. Our streak already exists; a month calendar of crowns is a small extra.
- [ ] **Perfect week / month**: Microsoft Solitaire Collection's daily challenges reward finishing every day of a week or month.
- [ ] **Par moves**: today we only store the moves it took to win. A par (from a solver, or the best score so far) would give the moves count a meaning ("Won in 142 — par 120").
- [x] **Undo stays free.** Sources disagree on undo penalties, and most daily challenges allow unlimited undo. It is free, and does not count against stars: only hints do.
- [ ] **Guarantee the daily deal can be won**, as Pyramid already does, with a solver. Solvitaire (Blake & Gent) handles Spider-family games and reports how often random deals can be won.
- [ ] **Two-suit Spider** as a harder option once one suit is mastered.
- [ ] **Shareable result line**: `Spider #361 ✅ 142 moves 🔥5`.

### Resources

- Blake & Gent, *The winnability of Klondike Solitaire and many other patience games* (JAIR 2026; arXiv 1906.12314) and the Solvitaire solver — <https://arxiv.org/abs/1906.12314>, <https://www.jair.org/index.php/jair/article/download/17167/27276>
- Strategy guides: solitairebliss (beginner, expert, advanced tips, plan before vacating), Coolmath, Arkadium, Solitaired — <https://solitairebliss.com/spider-expert-tips>, <https://solitairebliss.com/spider-plan-before-vacating>, <https://www.coolmathgames.com/blog/the-best-spider-solitaire-strategy-guide>, <https://arkadium.com/blog/spider-solitaire-tips-ak>, <https://embed.solitaired.com/guides/how-to-win-spider-solitaire>
- Daily-challenge rewards: Microsoft Solitaire Collection — <https://www.wikipedia.org/wiki/Microsoft_Solitaire_Collection>; Flying Pan's Spider (crowns and trophies) — <https://microsoft.com/en-us/p/spider-solitaire-free/9p6dlp4jz53f>
- Scoring examples (moves plus time, undo rules) — <https://support.arkadium.com/en/support/solutions/articles/44001955890--daily-solitaire-scoring>, <https://solitaire.com/blog/solitaire-scoring-system/>
