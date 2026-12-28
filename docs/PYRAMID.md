# Pyramid (easy) — rules and implementation spec

Rules match the reference site's "Pyramid Easy" panel. What makes it "easy": you only have to clear
the **pyramid** (leftover stock cards don't matter), the stock card and the waste card can pair with
each other, and you get three trips through the stock. The screen — the piles under the pyramid on a
phone, beside a bigger pyramid on a desktop — is laid out in docs/UX.md §5.

## Rules

- **Cards:** one deck, 52 cards. Values: Ace 1, 2–10 face value, Jack 11, Queen 12, King 13.
- **Deal:** 28 cards face up in a pyramid of 7 rows (1, 2, … 7 cards), each row overlapping the one
  above. The other 24 cards are the **stock**, top card face up. The waste starts empty.
- **Free cards:** a pyramid card with no card overlapping it; the top stock card; the top waste card.
- **Removing:** remove any two free cards whose values add up to 13, suits don't matter:
  A+Q, 2+J, 3+10, 4+9, 5+8, 6+7. All four combinations are allowed — pyramid+pyramid,
  stock+pyramid, waste+pyramid, stock+waste. A free **King** is removed on its own.
- **Stock:** `Next card` moves the top stock card onto the waste. When the stock is empty the waste
  is turned over to become the stock again, in the same order. Two turn-overs allowed
  (three passes in all).
- **Win:** the pyramid is empty.
- **Stuck:** stock empty, no turn-overs left, no pair available.

## State (`src/pyramid.ts`, pure)

```ts
interface Pyramid {
  pyr: (number | null)[];   // 28 slots, card index 0..51 or null; slot = row*(row+1)/2 + pos
  stock: number[];          // top = last element
  waste: number[];          // top = last element
  pass: number;             // 1..3
  moves: number;
}
```

Slot `(row, pos)` is covered by slots `(row+1, pos)` and `(row+1, pos+1)`.

Functions: `deal(seed)`, `cardAt(s, where)` (null if covered), `value(card)`, `canRemove(s, a, b?)`,
`remove(s, a, b?)`, `draw(s)`, `removals(s)`, `won(s)`, `stuck(s)`, `solve(s, limit)`, `hint(s)`,
`winnableSeed(base)`, `dailySeed(date)`.

## Solver

Depth-first search with a visited set.

- Moves tried in order: remove a free King; remove each available pair; draw / turn over.
- Position key: pyramid occupancy (28 bits) + which of the 24 stock-cycle cards are gone (24 bits)
  + how many are in the waste + pass number.
- Stops at a node limit and reports `unknown`.

Used for three things:

1. **Daily deals are guaranteed winnable.** `dailySeed(date)` tries seeds
   `"pyramid:<date>:0"`, `":1"`, … and takes the first the solver wins within the limit. Deterministic,
   so a date always yields the same deal. On a desktop the search takes about 30 ms on average and up to a quarter of a second
   (measured over 400 days); expect several times that on a phone. It is
   skipped when a game for that day is already saved (the save holds the seed).
2. **Hint** = first move of a solution from the current position. If the solver proves there is
   none: "This position can't be won any more — tap Undo." If it runs out of budget: any available
   pair, else draw — and the status line says it is not sure ("A possible move: …").
3. **Debug "Solve it"** plays the solution out, which is also how the end-to-end test wins a real game.

Practice deals are chosen the same way (`winnableSeed('practice:<time>')`), so every deal the app
offers can be won. An unfiltered practice deal defeated the hint too often: 43% of them were beyond
the solver's budget at the first move.

## Ideas, to-dos and resources (web research, 2026-12-27)

Nothing here is built yet. Strategy sites put classic Pyramid (no redeals, stock must be cleared too)
at roughly 0.5–5% winnable, uncited. That is why our "easy" rules plus a solver-checked daily deal
matter: every deal can be won.

### Things to teach (status-line tips, or the hint saying *why*)

- [ ] **Work from the bottom up, and keep both sides even.** Clearing one side can leave cards trapped on the other.
- [ ] **Before taking a pair, ask which cards it uncovers.** Two pairs can look equal while only one frees a card you need. The solver can tell: compare the two moves and explain the one that keeps the game winnable.
- [ ] **Remember what's in the stock.** On the second and third passes you know what's coming, so you can wait for it.
- [ ] **Hint with a reason**: "This frees the 6 that the 7 in the stock needs" rather than just outlining two cards.

### Rewards and the daily format

- [x] **Stars**: ★★★ solved without a hint, ★★☆ with one or two, ★☆☆ with more — or lost; ☆☆☆ started and not finished — the same rule as Spider (`src/daily.ts`, docs/UX.md §2).
- [x] **Lost is said at once**: after every move the solver looks at the game (`hopeless()` in `src/pyramidView.ts`); the move that makes it unwinnable opens the lost dialog, with Undo, Home and Try again. The best try of the day is kept; Undo stays free.
- [ ] **Stars by stock passes used** instead (first pass ★★★, second ★★, third ★) was the other candidate: it rewards planning, but a deal won entirely on hints would still earn three stars.
- [ ] **Par**: the solver can find the fewest moves or passes needed. Show "Won in 31 — par 27".
- [ ] **Perfect week / month**, and a month calendar of crowns, as in Spider.
- [ ] **Hard mode** (classic rules: also clear the stock, one pass) as a later option, with the daily deal still solver-checked.
- [ ] **Shareable result line**: `Pyramid #361 ✅ pass 1 ★★★`.

### Resources

- Blake & Gent, *The winnability of Klondike Solitaire and many other patience games* (JAIR 2026; arXiv 1906.12314): solver method and winnability tables for many games — <https://arxiv.org/abs/1906.12314>, <https://sites.cs.st-andrews.ac.uk/people/ipg1/Klondike/WinnabilityArxivVersion5-August2024.pdf>
- Strategy guides: Solitaire.com, solitairex — <https://solitaire.com/blog/pyramid-solitaire-tips-strategies/>, <https://solitairex.io/guides/how-to-play-pyramid-solitaire>
- Daily solitaire formats (same seed for everyone, guaranteed winnable, moves and time, replay) — <https://solitaire.com/daily-challenge/>, <https://solitaired.com/daily-solitaire>
