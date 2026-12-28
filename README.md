# Daily Deal

Four daily games in one web app for a phone or a computer: **Bridge Coach**, a tutor that walks you through
one bridge deal a day and teaches one idea with it; **Spider** (one suit); **Pyramid**; and, new and in beta,
**Mahjong Coach**, three questions a day on American mahjong. Every day brings a new
deal of each, the same for everyone, and each can be played again as often as you like. It installs on an iPhone
or Android home screen and then works offline. Everything is a single tap — no dragging needed, no typing, no account.
This entire app is vibe coded, the bridge lessons included: they were checked by a card-play solver and by AI
reviewers, not by a bridge teacher, so take the teaching as a friendly beginner's guide.

## Features

- **Bridge Coach**: 20 lessons on declarer play, defence and bidding. Coach talks in a chat panel, asks
  questions, and you tap your bid or card. A wrong card is refused with the reason; a card that is just as good
  is accepted. The chat keeps a record of the whole hand.
- **One lesson a day**, in rotation, with up to three stars for a clean run — and every lesson is also there to
  play at any time.
- **Spider, one suit**: a daily deal, and new games whenever you like. One tap moves a card; if there are several places it
  can go, they light up. Unlimited undo.
- **Pyramid**: pair cards that add up to 13. Every deal offered can be won — a solver checks it — and the hint
  says so when a position can no longer be won.
- **Mahjong Coach (beta)**: three questions a day on American mahjong, each with a short explanation — how far
  a rack is from a hand, where a Joker may go, whether a thrown tile may be called. The questions are dealt from
  the date and their answers worked out by the program, on the app's own card of hands. It is new, it does not
  play a game yet, and nobody who plays mahjong has read it.
- **Hints everywhere**, for players who do not know the games: a nudge in words first, then the answer.
- **Made for unhurried fingers**: big cards and buttons, a line that always says what to do next, a question
  before anything is cleared, and a shaky double-tap counts as one tap.
- **Stars for each daily game**: up to three, with a playing streak and a stats screen. Solved without a hint
  earns all three, a game played until it is lost keeps one, and a day counts for the streak from the first
  move; there is no clock, Undo is free, and a daily game can be played again — the best try of the day counts.
- **Remembers where you were**, keeps your results and streaks, and stores all of it on the device only.
- **Debug mode** for testing without being an expert: let a game play itself, play one step, solve it, show all
  four bridge hands, or move to another day.
- **A test log** for asking someone who knows the games to try it: every tap and everything the app answered is
  written down on their device, they add notes as they go, and one button sends the file back to you.

## Build and run

Needs Node 22.12 or later.

```sh
npm install && npx playwright install chromium webkit
npm run dev        # the app at http://localhost:5173, reloading as you edit
npm run build      # the finished site in dist/
npm run preview    # serves dist/ at http://localhost:4173, as a phone would get it
npm run share      # the same, but reachable from other devices on your network or tailnet
npm test           # type check, unit tests, and end-to-end tests in Chrome and in Safari's engine
npm run facts      # a solver fact sheet for every bridge lesson, in lesson-facts/
```

**Debug mode:** press the `` ` `` key, add `?debug=1` to the address, or tap the "Daily Deal" title five times.
A yellow bar appears; **▶ Auto-play** plays the game you are in by itself until it is over.

**Asking someone to test it:** send them the app's address with `?test=1` on the end. They play as usual; a slim
yellow bar has **📝 Note** (to write down what they noticed, at the moment they notice it) and **Send log**, which
hands over a text file — through the phone's share sheet, or as a download. The file lists every tap, what the app
said in reply, their notes, the screen size and browser, and the deals, so each remark can be traced to the exact
position. **● Rec on** switches the recording off and on again, and **Clear log** (in the full debug bar) empties
it. Nothing is recorded outside debug mode, and nothing leaves the device until they press Send log.
[How to read a log](docs/UX.md#8-the-test-log).

**On a phone:** put the `dist/` folder on any static host with https (GitHub Pages, Netlify, Cloudflare Pages…),
open it on the phone, then iPhone: Share → *Add to Home Screen*; Android: ⋮ → *Install app*. It needs a browser
from 2023 or later: iOS/iPadOS 16.4+, Chrome or Edge 111+, Firefox 114+.

The [docs overview](docs/README.md) gives the goals and a map of the pages, the [plan](docs/PLAN.md) describes how the app is put together, [testing](docs/TESTING.md) says how it is checked, the [interaction rules](docs/UX.md)
say what every tap does on a phone and on a desktop, and there is a spec for each game:
[bridge](docs/BRIDGE.md) (the bidding system taught, the lesson format, the writing rules),
[Spider](docs/SPIDER.md) and [Pyramid](docs/PYRAMID.md).

## Screenshots

<p align="center"><img src="docs/screenshots/home.png" width="24%" alt="The home screen: Spider, Pyramid, Bridge Coach and Mahjong Coach (beta)"> <img src="docs/screenshots/bridge.png" width="24%" alt="A bridge lesson on a phone: Coach's chat above the table"> <img src="docs/screenshots/spider.png" width="24%" alt="Spider on a phone"> <img src="docs/screenshots/pyramid.png" width="24%" alt="Pyramid on a phone"></p>

<p align="center"><img src="docs/screenshots/bridge-desktop.png" width="98%" alt="A bridge lesson on a desktop: Coach on the left, the table on the right"></p>

The pictures are re-taken with `node scripts/screens.mjs` while `npm run preview` is running.

## Third-party software

The bridge solver is Bo Haglund and Soren Hein's DDS, through the [bridge-dds](https://www.npmjs.com/package/bridge-dds)
package (Apache License 2.0). It is shipped inside the app to play the other hands when a lesson's hand is played out;
its licence travels with the app as `third-party/bridge-dds-LICENSE.txt` (in `public/third-party/`).
