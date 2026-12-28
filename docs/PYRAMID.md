# Pyramid (easy) — rules and implementation spec

Rules match the reference site's "Pyramid Easy" panel. What makes it "easy": you only have to clear
the **pyramid** (leftover stock cards don't matter), the stock card and the waste card can pair with
each other, and you get three trips through the stock.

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
