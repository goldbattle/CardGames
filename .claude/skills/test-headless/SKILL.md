---
name: test-headless
description: Run, look at and verify the Daily Deal card games (Bridge Coach, Spider, Pyramid) headlessly — type check, unit tests, Playwright end-to-end tests, screenshots at phone and desktop sizes, and bridge-lesson fact sheets. Use after any change to src/, when adding a lesson or a test, or when asked to "test", "check", "screenshot" or "verify" the app.
---

# Testing Daily Deal headlessly

Everything runs without a visible browser. The browsers come from Playwright (`npx playwright install chromium webkit` once): Chromium, and WebKit, which is Safari's engine.

## The gates (run all three before calling work done)

| Command | What it checks | Time |
|---|---|---|
| `npm run typecheck` | `tsc --strict` over `src/`, `tests/`, `e2e/` | ~2 s |
| `npm run unit` | Spider and Pyramid rules, the Pyramid solver, and **every bridge lesson** (legal deal/auction/play, right result, double-dummy sound) | ~3 s |
| `npm run e2e` | builds, serves `dist/` on :4173, runs Playwright at phone (Pixel 7) and desktop (1280×800) sizes in Chromium and at iPhone 13 size (390×664) in WebKit, plus `e2e/phone.spec.ts` at a short phone (375×667) and `e2e/landscape.spec.ts` at a phone on its side (667×330): full flows for each game, debug mode, offline reload, installability | ~40 s |
| `npm test` | all three in order | |

One file or one test: `npx vitest run tests/pyramid.test.ts`, `npx playwright test e2e/bridge.spec.ts --project=phone -g "whole lesson"`.
A failing e2e test leaves a trace: `npx playwright show-trace test-results/<dir>/trace.zip`.

## Looking at a screen

Every screen and popup at once, measured for what wraps, scrolls or is cut off: the `ui-review` skill (`node .claude/skills/ui-review/render.mjs`). One screen:

```
npm run build && (npm run preview &)          # serves dist/ on http://localhost:4173
FAST=1 node scripts/shot.mjs '<url>' <outPrefix> [WxH] [step ...]
```

- Writes `<outPrefix>.png` (final state) and prints the page text; `shot:<name>` steps write `<outPrefix>-<name>.png` along the way. Then `Read` the PNG.
- Steps: `click:<visible text>`, `css:<selector>`, `xy:<x>,<y>`, `wait:<ms>`, `shot:<name>`, `text`.
- `FAST=1` turns off the bridge view's automatic delays. Add `?debug=1` before the `#` for the debug bar.
- Sizes worth checking: `390x844` (phone), `667x330` (phone on its side), `820x1180` (tablet portrait), `1280x800` (desktop).

Examples:
```
FAST=1 node scripts/shot.mjs 'http://localhost:4173/#/pyramid' /tmp/pyr 390x844 'css:[data-act=hint]'
FAST=1 node scripts/shot.mjs 'http://localhost:4173/?debug=1#/bridge/hold-up' /tmp/hu 1280x800 'click:Continue' 'click:Play next step for me' shot:step2
```

## Handles the tests rely on

- Routes: `#/` home, `#/lessons`, `#/bridge` (today), `#/bridge/<lesson-id>`, `#/spider`, `#/pyramid`.
- Every tappable thing has `data-act`; cards also carry `data-card` (bridge, e.g. `HA`), `data-c`/`data-i` (spider column/index), `data-p` (pyramid slot, `stock`, `waste`); bids carry `data-call` (`1N`, `P`).
- `data-testid`: `title`, `tile-bridge|spider|pyramid`, `home`, `status`, `moves`, `runs`, `stock`, `waste`, `col0`…`col9`, `pyramid`, `win`, `win-stars`, `stars` (today's stars so far, beside `moves`), `welcome`, `lost`, `lost-stars`, `lesson-stars`, `played-out`, `log`, `actions`, `bidbox`, `auction`, `info`, `ours`, `hand-N|S`, `seat-N|E|S|W`, `trick`, `typing`, `debugbar`, `lesson-<id>`.
- A game's top line is the title and small square buttons — *Undo* and *Hint* (Spider, Pyramid) and *☰ Menu* — each with its word under the picture, so `getByRole('button', { name: 'Undo' })` finds them. `☰ Menu` (`data-act="menu"`) opens a dialog holding *← Home*, *How to play*, *Restart*, *Practice game* / *Daily game* (Spider, Pyramid), *All bridge lessons* and *Coach's speed* (bridge) and *Close*: a test clicks `Menu` first, then the button by name; `goHome(page)` in `e2e/fixtures.ts` does that for Home. Only the lessons and stats pages have a `data-testid="home"` link.
- A phone on its side is `(min-width: 500px) and (max-height: 500px)`: the last block of `src/style.css`, and `layout()` in `src/main.ts`, which leaves `body.stacked` off there so that bridge is side by side.
- The status line (`data-testid="status"`) always states what just happened or what to do; assert on it.
- Spider and Pyramid open on a **welcome dialog** (`data-testid="welcome"`) on every arrival at the daily game: fresh (`Play today's game`), under way (`Continue today's game`) or solved (`Play again` / `Practice game`). A finished bridge lesson opens on a result dialog too: `pastResult(page)` closes it. `open()` presses Escape on it for you (`{ welcome: true }` leaves it up); after a `page.reload()` or a tap on a home tile call `pastWelcome(page)` from `e2e/fixtures.ts`; in `shot.mjs` make `click:Play today` the first step. The debug bar's own redraws (day buttons, Rec on/off) do not bring it back.
- The day's stars: `results.bridge[date]` is stars; Spider and Pyramid keep moves in `results.spider[date]` and stars in `results['spider.stars'][date]` (a day with moves but no stars counts as one). A solitaire try's hints are in its save (`saves.spider.state.hints`: 0 → ★★★, 1–2 → ★★☆, more → ★☆☆; a game lost keeps ★☆☆ with no moves result — done, shown as `Lost today`; one begun has 0 stars — played, not done); the day keeps its best try.
- State lives in `localStorage["dailydeal.v1"]` (`pace`, `debug`, `offset`, `results`, `saves`). `e2e/fixtures.ts → open(page, hash, { debug, save })` seeds it (pace 0 = no delays) and every test fails on any page error or console error.
- At pace 0 the double-tap guard is off too. With a real pace (`open(page, hash, { pace: 1 })`, or `shot.mjs` without `FAST=1`) a second click within 250 ms of the last one is ignored on purpose — leave a gap between clicks, or assert on it as `e2e/pyramid.spec.ts` does.
- Timing bugs (the 1.2 s pause after a bridge trick) only show at a real pace: see the `pace: 0.3` test in `e2e/bridge.spec.ts`. At a real pace Coach also types one message at a time (`data-testid="typing"`, status "Coach is typing…") and nothing can be tapped until the last one is out; a click anywhere on the bridge screen brings the next thing at once — `e2e/bridge-phone.spec.ts` drives a lesson that way at `pace: 5`. That file also checks the small-phone layout at 360×635: one conversation with the table as its last item, scrolled to the end, the whole table in view at every turn. Date bugs: `page.clock.setFixedTime(...)` before and after an action, as in `e2e/pyramid.spec.ts`.
- Saves: Spider and Pyramid keep the daily game (`saves.spider`, `saves.pyramid`, key `game`) and one practice game beside it (`saves['spider.practice']`, `saves['pyramid.practice']`; none once it is solved); bridge keeps one per lesson (`saves['bridge:<id>']`). Arriving is always at the daily game and its dialog; the dialog's `Practice game` button goes back into the practice game. A practice save counts only on the day it was started, so seed practice deals as `practice:<Date.now()>` — `open()` puts a save with such a seed in the practice slot and starts the test in it; after a `page.reload()` call `pastWelcome(page, true)`.
- e2e tests may import the pure logic (`src/spider.ts`, `src/pyramid.ts`) to find a deal with the property they need, then seed it as a save — see `e2e/spider.spec.ts`.

## Debug mode (for people and for tests)

On with the `` ` `` key, `?debug=1`, or five taps on the home title (`?test=1` = the same with only *Rec on*, *Note*, *Send log* and *Tools* showing, for an outside tester). Adds per-game buttons:
Every game — *▶ Auto-play* (keeps pressing the one-step button until the game ends). Bridge — *Play next step for me*, *Skip to end*, *Show all four hands*, *Layout* (side by side / one column). Spider — *Play the hint*, *Almost solved*. Pyramid — *Play the hint*, *Solve it*. All — *← Day* / *Day →*, *Reset all data*, *● Rec on / ○ Rec off* (the test log), *📝 Note*, *Send log*, *Clear log*, *Debug off*.

## A tester's log

In debug mode every tap and everything the app answered is recorded (`src/log.ts`, `localStorage["dailydeal.log"]`); *Send log* exports `daily-deal-log-<date>.txt`. When handed one:

1. `grep NOTE` first — the tester's remarks. Read the 10–20 lines before each: the `tap` lines say what they did, `status` / `coach` what the app answered.
2. The `session` line gives the build, screen size and browser: reproduce at that size (`scripts/shot.mjs … WxH`, or the `iphone` project).
3. To stand in the same position: for Spider and Pyramid take the `deal` seed and the taps since (or the `steps` in the JSON at the end of the file) and seed them as a save — `open(page, '#/spider', { save: { spider: { key: 'game', state: { seed, steps } } } })`; for bridge open `#/bridge/<lesson id>` (the `screen` line names the lesson) and replay the taps.
4. `ERROR` lines are page errors; `IGNORED` on a tap means the double-tap guard threw it away; `(switched off: nothing happens)` means they tapped a dimmed card or button.

Line format: `docs/UX.md` §8.

## Bridge lessons

- `npm run facts` (or `FACTS=1 npx vitest run tests/lessons.test.ts -t <id>`) writes `lesson-facts/<id>.txt`: hands with HCP and shape, double-dummy table, the play trick by trick, and for each of the player's decisions what every alternative leads to (`FAILS`, ok, or `accepted`). The lesson text must agree with it — see `docs/BRIDGE.md` §4.
- `FACTS=8 npx vitest run tests/mahjong.test.ts --silent=false` prints eight Mahjong Coach questions of every kind with the marked answer, hint and explanation, for a reviewer to read (`docs/MAHJONG.md`, "What the beta is").
- New lesson = one file in `src/bridge/lessons/`; it is picked up automatically, add its id to `ORDER` in `lessons/index.ts` to place it in the daily rotation. The e2e test "every lesson can be stepped through" covers it with no test changes.

## When something looks wrong

1. Reproduce with `scripts/shot.mjs` and read the PNG — do not guess at layout from CSS.
2. If it is a rules question, check the spec in `docs/` first; the pure modules have unit tests next to the rule they implement.
3. Add the failing case to the nearest test file before fixing.

## Two things that bite

- Vite refuses a second `vite preview` for the same project (unless given `--bypass-lock`). Stop any preview you started by hand before `npm run e2e` unless it is on :4173 (the tests reuse that one).
- A new test proves nothing until it has failed once: take the fix out, rebuild, and watch the test go red before trusting it.
