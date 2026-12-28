# Testing — how the app is checked

The owner is not a card-game expert, so nothing rests on anyone's bridge judgement alone.

| Check | What it covers |
|---|---|
| Double-dummy solver ([bridge-dds](https://www.npmjs.com/package/bridge-dds); the app uses the same one to play the other hands when a lesson's hand is played out) | Every card in every lesson, and every card the app accepts in its place, still reaches the lesson's goal against the best defence. Its fact sheet lists what every other card leads to, for the reviewers |
| The solver as a player | For every lesson, the solver alone plays the hand out from the opening lead: every card legal, and the tricks that best play by everyone gives |
| Lesson rules a machine can check | A complete deal, a legal auction, every card legal and played in turn, the contract made or defeated as the lesson says, no Coach message over 60 words |
| Independent reviews of every lesson | Two reads each, one as a bridge teacher and one checking each number and card against the solver's fact sheet |
| Pyramid solver | Every daily and practice deal can be won; a hint follows a winning line whenever one exists |
| Mahjong Coach (beta): a second count | Every hand of the house card is 14 tiles the set can supply. Every generated question has its answer worked out again in another way, and exactly one answer right: 300 of each kind and 400 days. One independent read of the rules and of sample questions; nobody who plays has read it ([MAHJONG.md](MAHJONG.md)) |
| End-to-end tests | Each game played in a headless browser at phone, short-phone and desktop sizes, in Chrome and in Safari's engine, including offline |
| A look at every screen | `.claude/skills/ui-review/render.mjs` renders every screen and popup at the owner's phone size (360×635), a phone on its side or a desktop, and measures each for words that wrap, scroll, are cut off, are too small to read or to tap |

The commands that run these checks, and exactly what each one proves, are in [PLAN.md](PLAN.md) § Quality gates.
How a lesson is verified, step by step, is in [BRIDGE.md](BRIDGE.md) §4.
