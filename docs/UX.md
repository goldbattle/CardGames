# UX spec — simple taps, desktop and phone

Design target: **a 75-year-old on an iPhone or an iPad, or at a desktop with a mouse, can play every
game without being told how.** Everything below follows from that.

## 1. Ground rules (apply to all three games)

1. **One tap = one action.** There is no drag-and-drop, no double-tap, no long-press, no swipe, no
   right-click, no hover-only information and no keyboard requirement. A mouse click and a finger
   tap behave identically.
2. **Only things that can be tapped look tappable**, and things that can't legally be done are
   dimmed and ignore taps. (In bridge you cannot even tap a card that would break the follow-suit
   rule.)
3. **Nothing is lost by a wrong tap.** Solitaire has unlimited Undo. Bridge refuses a wrong card and
   explains. Anything that would clear moves already made asks first: `Restart`, and `New deal` /
   `Today's deal` once a move has been made. A shaky double-tap counts as one tap: a second tap
   within a quarter of a second is ignored — on cards, buttons, links and dialogs alike — so it cannot land on whatever appeared
   under the finger. (The one exception is the home title, whose five quick taps switch debug mode.)
4. **Words, not icons alone.** Every button has a text label (`Undo`, `Hint`, `Next card`). No
   hamburger menus, no hidden gestures, no settings screen.
5. **A status line always says what to do next**, in a fixed place just above the player's cards,
   in plain language: "Your turn — tap a card in your hand", "A 7 can only go on an 8 or an empty
   column", "9 selected — tap a 4 to make 13".
6. **No clock, no pressure.** No timers are shown or kept. Solitaire counts moves only.
7. **Big and legible.** Base text 18px, tutor text 18px, buttons at least 48px high (44px on screens
   narrower than 900px), cards have a
   large rank + suit in the corner. Minimum touch target 44×44px, with these measured exceptions
   on phones, where the alternative would be scrolling: Spider cards are about 35px wide (ten
   columns must fit) and overlap to show a 30px strip, squeezed to no less than 20px in very long
   columns (after that the page scrolls), and the `Here` markers are as narrow as a column but 44px
   high (the whole outlined column is the real target); bidding-box buttons are 70px wide and 34–44px high
   depending on the height of the screen. On short phones only the top of your hand (rank and
   suit) shows during the bidding; the whole hand is in view once play starts. Phones are meant
   to be held upright — landscape works but the cards are small.
   Dark-green table, white cards, red ♥♦ / black ♠♣, WCAG-AA contrast. Pinch-zoom is not disabled.
8. **Gentle motion.** Cards do not fly about: a move simply appears. The only motion is a new chat
   message popping in, the pulse on a hinted card and the shake of a refused one;
   `prefers-reduced-motion` turns all three off.
   Automatic plays by the other bridge players arrive ~0.9s apart, and a finished trick stays on
   the table ~1.5s before it is cleared, so nobody has to rush to see what happened. The tutor chat
   keeps a written record of every trick.
9. **It remembers.** Closing the app mid-game and coming back the same day resumes where you were.
   A daily or practice deal left unfinished is replaced by the new daily the next day. A bridge
   lesson resumes at the same step with the same record of the hand; Coach's replies to wrong taps
   and hints already given are not shown again. If the app is left open over midnight, the home
   screen shows the new day as soon as it is brought back.

## 2. Screens

### Home

```
┌──────────────────────────────┐
│  Daily Deal        Sun 27 Dec│
│                              │
│ ┌──────────────────────────┐ │
│ │ ♠ Bridge Coach           │ │   three big tiles, whole tile is the button
│ │ Today: Count your winners│ │   shows today's status: "Not played" / "Done ★★★"
│ │ ▶ Play          ★★★      │ │   and the current streak
│ └──────────────────────────┘ │
│ ┌──────────────────────────┐ │
│ │ 🕷 Spider (one suit)      │ │
│ └──────────────────────────┘ │
│ ┌──────────────────────────┐ │
│ │ △ Pyramid                │ │
│ └──────────────────────────┘ │
│  All bridge lessons ▸        │   the lesson library, grouped by topic
│  Put this on your phone ▸    │   install instructions (iPhone / Android)
└──────────────────────────────┘
```

Desktop shows the same tiles in a row, centred, max width 1000px.

### Every game screen

```
[← Home]   Game title · Daily #361            [How to play]
[ Undo ] [ Hint ] [ Restart ] [ game-specific button ]      ← labelled buttons, 48px high
… table …
status line (one sentence)
```

Winning a solitaire game opens a dialog: the number of moves and three buttons — `Home`, `New deal`,
`Play again`. A bridge lesson has no dialog: it ends with a summary in the chat (see §3).

## 3. Bridge Coach

**You are always South** (bottom of the screen). When South is declarer you also choose dummy's
cards (North, top). The tutor ("Coach") talks in a chat panel; you never type — you tap.

### Layout

Desktop / tablet landscape (≥ 900px wide): **chat on the left**, table on the right.

```
┌──────────────┬───────────────────────────────────────────┐
│ Coach        │  3NT by South · NS 4  EW 1        [Home]  │
│ ──────────── │                 NORTH (dummy)             │
│ (messages,   │        ♠K64 ♥A92 ♦9873 ♣A85  (cards)      │
│  newest at   │                                           │
│  bottom,     │   WEST          ┌──N──┐          EAST     │
│  scrolls)    │   13 cards      │W   E│        13 cards   │
│              │                 └──S──┘                   │
│ ┌──────────┐ │  Your turn — tap a card in your hand      │
│ │ answers  │ │                 SOUTH (you)               │
│ └──────────┘ │        ♠A97 ♥K103 ♦AKQJ ♣632 (cards)      │
│ [Hint] [Restart] [How to play]                           │
└──────────────┴───────────────────────────────────────────┘
```

Phone / upright tablet (< 900px): the same two blocks stacked — **coach on top**, **table below** so
your cards sit under your thumb. The chat always gets at least 30% of the screen's height, enough
for a whole message from Coach; it shows the newest message, and never scrolls past the start of
Coach's last one. On a tall phone header + coach + table fill one screen; on a short one (or with
the browser's bars showing) the page is a little taller than the screen and scrolls — reading is
never squeezed to make the table fit. `Restart` and `All lessons` sit below the table. On a phone, hands of 13 cards wrap onto two rows so every card is a
full-width tap target (7 + 6 across); during the bidding, when the hand is only for looking at, it
is one overlapped row so the bidding box and the hand both fit.

During the auction the centre of the table shows the **bidding box** and the **auction so far**
(a W N E S grid). After the auction it is replaced by the trick area.

**The conversation is the record of the hand.** Besides Coach's messages it contains: your hand when
it is dealt, each call, the contract, dummy's hand when it is put down, every card you choose (as
your own reply bubble), and every finished trick as four mini-cards with the winner. Scrolling back
shows the whole hand; nothing has to be remembered from the table.

*Open question for the owner:* on a wide screen, side by side (default) or one chat-style column
(coach above the table, exactly like the phone)? Debug mode has a **Layout** button that switches
between the two so they can be compared on a real desktop; the loser will be removed.

### What you tap

| Moment | What you see | What you tap |
|---|---|---|
| Coach explains something | A message and a big `Continue ▶` button under it | `Continue ▶` |
| Coach asks a question | The question with 2–4 big answer buttons in the chat | An answer. Wrong → it is marked, Coach explains, try again. |
| Your turn to bid | Bidding box: 7 rows × 5 strains, plus Pass / Double / Redouble. Calls that are not legal are greyed out. | One call. Wrong → "Not that one" + why (if the lesson has a specific note) and you try again. |
| Your turn to play | The hand to play from glows; cards you may not play (must follow suit) are dimmed | One card — it is played immediately. Wrong → the card stays, Coach says why, try again. Any card that makes no difference to the result (e.g. the 3 instead of the 2) is accepted. |
| Others play | Cards appear in the trick area one at a time; Coach narrates | nothing |
| Stuck | A `💡 Hint` button under Coach's last message whenever it is your turn to bid or play | First tap = a nudge in words. Second tap = the answer, and the right card / call pulses. |
| End | Summary: result, the key idea, all four hands shown, this run's stars | `Play again` / `Next lesson` (`Home` stays in the header) |

Stars: ★★★ no wrong bids or cards and no revealed answers; ★★ up to two; ★ finished. Nudges are
free, and so are wrong answers to Coach's questions — those are for thinking aloud. The end of a
lesson shows the stars for that run; the lesson list and home screen keep your best.

`Restart` starts the lesson over (after confirmation). Once the instructive part is over, Coach says
"the rest is routine" and the remaining tricks play themselves. The status line above your hand is
always one short sentence ("Your turn: tap a card in dummy.") so the cards never shift.

## 4. Spider

Ten columns across the full width; stock and finished runs in a row above. Cards overlap downward;
face-down cards overlap tightly, face-up ones show their rank strip. Long columns compress so the
whole table — and the `Here` markers under it — fits the screen without scrolling, down to a 20px
strip per card.

| You tap | What happens |
|---|---|
| A face-up card | That card **and everything on top of it** tries to move. If there is exactly **one** place it can go, it goes there. If there are **several**, the cards lift, every possible destination column shows a glowing `Here` marker, and you tap the one you want (a tap anywhere else on the table puts the cards down again and moves nothing). If there is **nowhere**, the card shakes and the status line says why. A face-down card shakes too, and says it will turn over when the cards on it have moved. |
| The stock (`Deal 10 cards` button — it is also drawn as a pile) | One new card on every column. Disabled with an explanation while any column is empty. |
| `Undo` | Takes back the last move or deal. Unlimited. |
| `Hint` | Outlines a recommended card and its destination and says it in words ("Move the 7 onto the 8"). Or "Deal new cards", or "No moves — try Undo". |
| `Restart` | Same deal from the start (confirm first). |
| `New deal` | A random practice deal (does not affect the daily result). Asks first if you have made moves. A practice deal is kept until the end of the day; next day the app opens on the new daily. |

A completed King→Ace run is taken off automatically and counted. Eight runs = win.

Phone portrait: ten columns fit at ~36px per card; rank + suit stay readable because the card corner
is drawn at a fixed large size. Landscape and tablets simply get bigger cards.

## 5. Pyramid

```
            pyramid (7 rows, 28 cards)

 [ stock card ]  [ waste card ]   [ Next card ▶ ]   Deal 1 of 3
 status line
```

The stock and waste sit **below** the pyramid at every size (thumb reach on phones).

| You tap | What happens |
|---|---|
| A **King** that is free | It is removed at once (13 on its own). |
| Any other free card | It lifts and the status line says what it needs: "9 selected — tap a 4". |
| A second free card | If the two add up to 13 both are removed. If not, the second card becomes the selected one and the status line shows the sum ("9 + 5 = 14, need 13"). Tapping the selected card again puts it down. |
| A covered card | Nothing moves; status line: "That card is still covered." (covered cards are slightly dimmed) |
| `Next card ▶` | Moves the stock card to the waste and shows the next one. When the stock runs out the button reads `Turn pile over (2 left)`. |
| `Undo` / `Hint` / `Restart` / `New deal` | As in Spider. The hint comes from a solver, so it is a move that keeps the game winnable — and if you have already made the game unwinnable it tells you to undo. Every deal, daily or practice, can be won. In the rare position too deep for the solver it says so ("Not sure this can still be won. A possible move: …") rather than pass a guess off as advice. |

"Free" cards are: pyramid cards with nothing overlapping them, the stock card, and the top waste card.

## 6. Feedback vocabulary (consistent everywhere)

| Signal | Meaning |
|---|---|
| Yellow outline + slight lift | selected |
| Green pulsing outline | suggested by a hint / legal destination |
| Short sideways shake | "can't do that" — always paired with a sentence in the status line |
| Dimmed | not available right now |
| Yellow bar at top | debug mode is on |

## 7. Installing (shown under "Put this on your phone")

- **iPhone / iPad (Safari):** Share button → *Add to Home Screen* → Add.
- **Android (Chrome):** ⋮ menu → *Install app* (or *Add to Home screen*).
- **Desktop Chrome / Edge:** install icon at the right of the address bar.

After that it opens full-screen like an app and works with no connection.
