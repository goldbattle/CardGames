# Daily Deal — product plan

Three card games in one installable web app. One new puzzle per game per day (same idea as Wordle),
everything works offline, everything is playable with single taps.

| Game | What it is | Daily content | Replay |
|---|---|---|---|
| **Bridge Coach** | A guided bridge hand. A tutor chats you through the bidding and the play, one decision at a time. | One lesson per day, rotating through the lesson library. Every lesson is also available any time from the library ("presets"). | Any lesson can be restarted or replayed. |
| **Spider (one suit)** | Classic Spider solitaire, 104 cards, all spades. | One seeded deal per day. | Restart the same deal as often as you like, or play a random practice deal. |
| **Pyramid (easy)** | Remove pairs that add up to 13 until the pyramid is gone. | One seeded deal per day, **checked by a solver to be winnable**. | Same as Spider. |

Reference material studied (mechanics only — all hands, text, art and names here are our own):
BridgeBee's lesson player (tutor chat + bidding box + card-by-card play, "try a different card",
restart / skip to summary) and solitaire-web-app.com's *Spider One Suit* and *Pyramid Easy* rules panels.

## Specs

- [UX.md](UX.md) — how every interaction works on desktop and phone. Read this first.
- [BRIDGE.md](BRIDGE.md) — rules of bridge as the engine implements them, the lesson file format, the curriculum, and how lessons are verified.
- [SPIDER.md](SPIDER.md) — rules, state, tap behaviour, hint logic.
- [PYRAMID.md](PYRAMID.md) — rules, state, solver, hint logic.

## Architecture (deliberately small)

- **Vite + TypeScript, no UI framework.** Each game is a pure logic module (`src/<game>.ts`, no DOM,
  unit-tested) plus a view (`src/<game>View.ts`) that re-renders HTML from state and handles taps by
  event delegation on `data-*` attributes.
- **One card component** (`src/cards.ts` → `cardHtml`) used by all three games. Drawn in CSS with a big
  rank and suit symbol; no images.
- **Daily seed** = local calendar date. Deals come from a seeded shuffle, so a date always gives the
  same deal. Nothing needs a server.
- **Storage**: `localStorage` only — in-progress games (so a phone can close the app mid-game),
  results per day, streaks, debug flag.
- **PWA**: `vite-plugin-pwa` precaches the whole app; manifest + icons make it installable on
  iPhone (Share → Add to Home Screen) and Android (Install app). After the first visit it runs
  with no network.
- **Hash routes**: `#/` home, `#/bridge` (today), `#/bridge/<lesson-id>`, `#/spider`, `#/pyramid`.

```
src/
  main.ts          router + home screen
  ui.ts            shared shell: header, toolbar, status line, dialogs, debug panel
  cards.ts         card type, seeded shuffle, the one card renderer
  store.ts         localStorage: saves, results, streaks, debug flag, "today"
  spider.ts        spiderView.ts
  pyramid.ts       pyramidView.ts
  bridge/
    engine.ts      deal parsing, auction + trick rules, lesson validation
    lessons/       one file per lesson + index.ts
    view.ts        tutor chat + table
tests/             vitest: rules, solver, every lesson validated + double-dummy checked
e2e/               Playwright: full flows per game, phone + desktop sizes, offline
```

## Help for non-experts

- **How to play** button in every game (short rules in plain words).
- **Hint** button in every game: Bridge — a nudge, then the answer; Spider — highlights a sensible
  move; Pyramid — the solver's next move (or tells you the position is lost and to undo).
- **Undo** without limit in both solitaire games. Bridge never lets a wrong card stand.
- A **status line** always says in words what to do next or why a tap did nothing.

## Debug / admin mode

Off by default. Turn on with the **`` ` `` (backtick) key**, by adding **`?debug=1`** to the URL, or
by tapping the app title on the home screen **five times**. It stays on until turned off
(same key, `?debug=0`, or the "Debug off" button). When on, a yellow bar appears in each game:

- All games: **Day −/+** (play any date's puzzle), **Reset all data**.
- Every game: **▶ Auto-play** — presses the game's one-step button for you until the game is over, so you can just watch.
- Bridge: **Play next step for me**, **Skip to end**, **Show all four hands**, **Layout** (side by side ↔ one column on wide screens).
- Spider: **Play the hint**, **Almost solved** (jump to a one-move-from-winning position).
- Pyramid: **Play the hint**, **Solve it** (plays the solver's whole solution).

## Quality gates

| Gate | Command | What it proves |
|---|---|---|
| Types | `npm run typecheck` | `tsc --strict` over app, tests and e2e |
| Unit | `npm run unit` | rules of each game; Pyramid solver; **every bridge lesson is a legal deal, legal auction, legal play, ends with the stated result, and the taught line survives double-dummy analysis** |
| End-to-end | `npm run e2e` | headless Chromium at phone and desktop sizes and WebKit (Safari's engine) at iPhone size: a bridge lesson and Pyramid played through to the end (Spider is won from a debug near-win position), a short-phone size (375×667) for the layout, hints, undo, restart, debug mode, offline reload, installability |
| All | `npm test` | the three above in order |

Bridge content additionally gets an independent expert-style review pass by separate agents
(see BRIDGE.md § Verification) because the owner is not a bridge expert.
