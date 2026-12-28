# Daily Deal

Three daily card games in one web app for a phone or a computer: **Bridge Coach**, a tutor that walks you through
one bridge deal a day and teaches one idea with it; **Spider** (one suit); and **Pyramid**. Every day brings a new
deal of each, the same for everyone, and each can be played again as often as you like. It installs on an iPhone
or Android home screen and then works offline. Everything is a single tap — no dragging, no typing, no account.
This entire app is vibe coded, the bridge lessons included: they were checked by a card-play solver and by AI
reviewers, not by a bridge teacher, so take the teaching as a friendly beginner's guide.

## Features

- **Bridge Coach**: 20 lessons on declarer play, defence and bidding. Coach talks in a chat panel, asks
  questions, and you tap your bid or card. A wrong card is refused with the reason; a card that is just as good
  is accepted. The chat keeps a record of the whole hand.
- **One lesson a day**, in rotation, with up to three stars for a clean run — and every lesson is also there to
  play at any time.
- **Spider, one suit**: a daily deal and practice deals. One tap moves a card; if there are several places it
  can go, they light up. Unlimited undo.
- **Pyramid**: pair cards that add up to 13. Every deal offered can be won — a solver checks it — and the hint
  says so when a position can no longer be won.
- **Hints everywhere**, for players who do not know the games: a nudge in words first, then the answer.
- **Made for unhurried fingers**: big cards and buttons, a line that always says what to do next, a question
  before anything is cleared, and a shaky double-tap counts as one tap.
- **Remembers where you were**, keeps your results and streaks, and stores all of it on the device only.
- **Debug mode** for testing without being an expert: let a game play itself, play one step, solve it, show all
  four bridge hands, or move to another day.

## Build and run

Needs Node 20.19 or later (or 22.12 and up).

```sh
npm install && npx playwright install chromium webkit
npm run dev        # the app at http://localhost:5173, reloading as you edit
npm run build      # the finished site in dist/
npm run preview    # serves dist/ at http://localhost:4173, as a phone would get it
npm test           # type check, unit tests, and end-to-end tests in Chrome and in Safari's engine
npm run facts      # a solver fact sheet for every bridge lesson, in lesson-facts/
```

**Debug mode:** press the `` ` `` key, add `?debug=1` to the address, or tap the "Daily Deal" title five times.
A yellow bar appears; **▶ Auto-play** plays the game you are in by itself until it is over.

**On a phone:** put the `dist/` folder on any static host with https (GitHub Pages, Netlify, Cloudflare Pages…),
open it on the phone, then iPhone: Share → *Add to Home Screen*; Android: ⋮ → *Install app*. It needs a browser
from 2023 or later: iOS/iPadOS 16.4+, Chrome or Edge 111+, Firefox 114+.

The [docs overview](docs/README.md) gives the goals and a map of the pages, the [plan](docs/PLAN.md) describes how the app is put together and tested, the [interaction rules](docs/UX.md)
say what every tap does on a phone and on a desktop, and there is a spec for each game:
[bridge](docs/BRIDGE.md) (the bidding system taught, the lesson format, the writing rules),
[Spider](docs/SPIDER.md) and [Pyramid](docs/PYRAMID.md).

## How it is checked

The owner is not a card-game expert, so nothing rests on anyone's bridge judgement alone.

| Check | What it covers |
|---|---|
| Double-dummy solver ([bridge-dds](https://www.npmjs.com/package/bridge-dds), used in tests only) | Every card in every lesson, and every card the app accepts in its place, still reaches the lesson's goal against the best defence. Its fact sheet lists what every other card leads to, for the reviewers |
| Lesson rules a machine can check | A complete deal, a legal auction, every card legal and played in turn, the contract made or defeated as the lesson says, no Coach message over 60 words |
| Independent reviews of every lesson | Two reads each, one as a bridge teacher and one checking each number and card against the solver's fact sheet |
| Pyramid solver | Every daily and practice deal can be won; a hint follows a winning line whenever one exists |
| End-to-end tests | Each game played in a headless browser at phone, short-phone and desktop sizes, in Chrome and in Safari's engine, including offline |

Nothing is sent anywhere: no account, no analytics, no requests after the app has loaded. Results and games in
progress live in the browser's own storage on the device.

## Credits

The lesson player was inspired by [BridgeBee](https://bridgebee.app)'s guided hands, and the daily solitaire
deals by [Solitaire Web App](https://www.solitaire-web-app.com). All deals, lesson text and artwork here are
original.

## Screenshots

<p align="center"><img src="docs/screenshots/home.png" width="24%" alt="The home screen with the three daily games"> <img src="docs/screenshots/bridge.png" width="24%" alt="A bridge lesson on a phone: Coach's chat above the table"> <img src="docs/screenshots/spider.png" width="24%" alt="Spider on a phone"> <img src="docs/screenshots/pyramid.png" width="24%" alt="Pyramid on a phone"></p>

<p align="center"><img src="docs/screenshots/bridge-desktop.png" width="98%" alt="A bridge lesson on a desktop: Coach on the left, the table on the right"></p>

The pictures are re-taken with `node scripts/screens.mjs` while `npm run preview` is running.
