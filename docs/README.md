# Daily Deal — project docs

The [top-level README](../README.md) says what the app is and how to run it. These pages are for anyone who
wants to understand, change or extend it.

## Goals

1. **Easy for anyone to pick up.** The design target is an older player on a phone, tablet or desktop who has
   never been taught the games. Every action is a single tap, every button has words on it, and a line on
   screen always says what to do next ([UX.md](UX.md)).
2. **A small daily habit.** One bridge lesson and two solitaire deals a day, the same for everyone, worked out
   from the date. Every game can also be replayed or practised at any time.
3. **Teach bridge honestly.** The lessons show basic declarer play, defence and bidding through real hands.
   Nobody on the project is a bridge teacher, so every lesson is checked by a double-dummy solver and reviewed
   independently, and the README says so ([BRIDGE.md](BRIDGE.md) §4).
4. **Fair solitaire.** Every Pyramid deal offered can be won (a solver checks it), and the hints follow a
   winning line.
5. **Private and offline.** No account, no server, no analytics. After the first visit the app runs with no
   network. Everything it remembers stays in the browser's storage on the device.
6. **Small and easy to keep up.** Plain TypeScript and Vite with no UI framework, a pure logic module per game,
   and tests for every rule.

## Non-goals

- Multiplayer, chat, accounts, leaderboards or sync between devices.
- Bridge scoring, a full bidding system or playing against a computer opponent. Bridge Coach is a guided
  lesson, not a bridge program.
- Timers, ads, in-app purchases, or anything else that hurries or nags the player.
- Drag-and-drop or other gestures (see the tap rules in [UX.md](UX.md) §1).

## The pages

| Page | What it covers |
|---|---|
| [PLAN.md](PLAN.md) | The product in one table, the architecture and code map, debug mode, quality gates, deployment |
| [UX.md](UX.md) | What every tap does on a phone and a desktop, the screens, the wording used everywhere |
| [BRIDGE.md](BRIDGE.md) | The rules as the engine implements them, the lesson file format, Coach's writing style, how lessons are verified, the curriculum |
| [TESTING.md](TESTING.md) | What is checked and how: the bridge solver, lesson rules, independent reviews, the Pyramid solver, end-to-end tests |
| [SPIDER.md](SPIDER.md) | Spider (one suit): rules, state, tap handling, hints, the daily deal |
| [PYRAMID.md](PYRAMID.md) | Pyramid (easy): rules, state, solver, hints |
| [MAHJONG.md](MAHJONG.md) | Mahjong Coach (beta): what is built and how it is checked, the house card, and the research behind it — American mahjong rules, what may be copied, ideas for lessons and teasers |

## Contributing a change

- Run `npm test` before sending a change. It runs the type check, the unit tests and the end-to-end tests.
- **A new bridge lesson** is one file in `src/bridge/lessons/`; it is picked up automatically, and its place in the daily order is set in `index.ts`. Follow the format
  and writing rules in [BRIDGE.md](BRIDGE.md) §2–3. The unit tests check it automatically, and
  `npm run facts` writes a solver fact sheet for reviewers.
- **Game rules** live in the pure modules (`src/spider.ts`, `src/pyramid.ts`, `src/bridge/engine.ts`). Change
  the spec page together with the code.
- Hand-written lessons and art only. Don't copy deals, text or images from other bridge or solitaire products.
