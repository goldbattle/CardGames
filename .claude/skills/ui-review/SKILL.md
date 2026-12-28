---
name: ui-review
description: Review how every screen and popup of the Daily Deal app looks and reads. Renders them all at the owner's phone size (or a phone on its side, or a desktop), measures each for words that wrap, scroll, are cut off, are too small to read or too small to tap, and lays the pictures out to look at; then fix what is wrong and prove it. Use whenever asked to "check the screens", "review the UI / UX", "does it fit on the phone", "something wraps / runs over / is cut off / needs scrolling", or to "polish" or "refine" the look — and after any change to src/style.css, a popup, a home tile, a title, or any words a player reads.
---

# Reviewing the look of Daily Deal

The players are in their seventies, on a phone. The owner tests on an Android phone in Firefox, whose page area is **360×635**: that is the size to get right first. What good looks like is written down in `docs/UX.md`; this skill is how to see whether the app still is that.

Two things do the work: a script that renders and measures every screen, and your own eyes on the pictures. Neither is enough alone. The measurements only find what somebody thought to measure, and a picture hides a line that fits with one pixel to spare.

## 1. Render every screen

The script needs the built app being served. `npm run share` is normally running on :4173 and serves `dist/` from disk, so a build is enough:

```
npm run build
node .claude/skills/ui-review/render.mjs                    # 360x635, the owner's phone: about a minute
node .claude/skills/ui-review/render.mjs 667x330            # the same phone on its side
node .claude/skills/ui-review/render.mjs 1280x800 pyramid   # a desktop, and only the walks named "pyramid…"
```

Working in a scratch clone (several sessions share the live folder: see the memory notes), build and serve it on a port of its own and say where: `npx vite build --outDir /tmp/x --emptyOutDir`, `npx vite preview --outDir /tmp/x --port 4191 --strictPort --bypass-lock &`, then `BASE=http://localhost:4191 node …/render.mjs`.

It writes to `/tmp/ui-review/<size>/` (`OUT=` moves it):

| File | What it is |
|---|---|
| `report.md` (also printed) | every screen by name, and under it what was measured there |
| `sheet-1.png` … | contact sheets: eight phone screens to a picture, in the report's order, a red count under each screen with something measured |
| `<name>.png` | one screen at twice the size, for reading the small print |
| `index.html` | all of them on one page — the owner can open it too |

What it walks: the home screen (nothing played, some played, all played, with a long run of days), the stats and both lists of lessons; Spider and Pyramid from the welcome popup through How to play, the table, a hint, the Menu, Restart, a practice game, coming back with both games under way, solved, lost, and coming back to each; a Bridge lesson from its first screen through the bidding, a question, a hint, the result popup, the hand played out, and **every lesson's result popup** (pictured only if something is measured on it); Mahjong Coach through a hint, a wrong answer, a right one, the result, its Menu and How to play, and the first question of each kind. Debug mode plays the games (its bar is hidden, so the screens are laid out as players have them), and automatic delays are off.

## 2. Read the report, then look at every sheet

What the report's words mean:

| Word | What was measured | Usually means |
|---|---|---|
| `wraps` | a title, a tile's line, a stats row or a count runs onto a second line | shorten the words, or give the line its own row |
| `tight` | it fits its line with under 6% to spare, or a popup fits the screen with less than a line of height to spare | **this computer's font is not the phone's** (Roboto there): treat it as a wrap, or a scroll, waiting to happen |
| `scrolls` | a box holds more than it shows | words in a popup are out of sight |
| `cut` | words end in "…" or are clipped | shorten them |
| `off` | something sticks out of the screen or the popup | a button or a row too wide |
| `small` | something to tap is under 44×44px | make it bigger |
| `tiny` | words under 13px | make them bigger |
| `taller`, `sideways` | the page is bigger than the screen | a game screen must not scroll; sideways never |
| `error` | the page threw, or the walk stopped | see §4 |
| `info` | a popup's height and how its buttons stand | not a fault: it shows at a glance which popups are full |

Then `Read` each `sheet-N.png`. Look for what cannot be measured: a last word alone on its line, buttons of ragged widths, a pair stacked where it could stand side by side, uneven gaps, the same thing said twice, a sentence nobody needs, something that looks tappable and is not, the important thing not being the biggest. Read the words as a first-time player of seventy-five would. For anything doubtful open the screen's own picture.

## 3. Judge it against docs/UX.md

The rules that decide most cases:

- **A popup's buttons are always in view, and on an upright phone its words are too**: nothing but How to play scrolls at 360×635. Three buttons stand as two halves over the main choice, never in three rows.
- The home screen's title, today's line and all four tiles fit the first screen at 360×635.
- A game screen never scrolls (Spider only when a column is very long); Bridge and Mahjong Coach scroll their conversation, the table staying in view.
- Words 18px, never under 13px outside a picture; buttons 44px high at the least; one tap for everything.
- Words before pictures, plain ones, and the same word for the same thing everywhere.

When what you see is meant, and `docs/UX.md` says so, add it to `BY_DESIGN` at the top of `render.mjs` with its reason, so the report stays short enough to be read. Do not add something there merely to quiet it.

## 4. Fix what is wrong

- **Cut words before shrinking type.** A sentence that only repeats a button, a title, or what stands behind the popup can go. Words that teach (How to play, a lesson's idea, the stars rule) stay.
- Leave room: a line that fits here with a few pixels over will not fit on the phone. Aim for a tenth of the line to spare.
- Fix it where it is shared: the popups in `src/ui.ts` (`modal`, `starRule`) and `src/daily.ts`, their layout under `/* dialogs */` in `src/style.css`, the phone's own rules in the `@media (max-width: …)` blocks there.
- Wording a test or `docs/UX.md` quotes must change there too: `grep -rn "<the old words>" e2e tests docs`.
- A new screen or popup gets a `snap('<name>')` in the walk in `render.mjs`. If a walk ends in `…-STOPPED`, the app has changed under it (a button renamed, a popup gone): bring the walk up to date before trusting the rest of that visit.

## 5. Prove it

1. Build and render again: the fault is gone from the report **and** from the picture, and nothing nearby got worse. After a change to a shared rule, render `667x330` and `1280x800` as well.
2. The gates of the `test-headless` skill: `npm run typecheck`, `npm run unit`, `npm run e2e`. `e2e/bridge-phone.spec.ts` ("the popups fit a small phone") holds the popup rule at 360×635 in Chrome's and Safari's engines; a new rule worth keeping gets its own line there or beside the game's tests.
3. `docs/UX.md` says what the screens now do.
4. `npm run build` in the live folder, so that :4173 shows it. Tell the owner what changed, what was left alone and why, and that a browser which already has the app shows the new build on its second load.

## What this cannot see

The phone's own font and Firefox's own rendering (the renders are Chromium's, with this computer's font), colour contrast, how the timed messages feel, and a real thumb. Say so when reporting, and ask the owner to look at anything that was close.
