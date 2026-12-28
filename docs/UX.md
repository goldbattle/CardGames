# UX spec — simple taps, desktop and phone

Design target: **a 75-year-old on an iPhone or an iPad, or at a desktop with a mouse, can play every
game without being told how.** Everything below follows from that.

## 1. Ground rules (apply to all three games)

1. **One tap = one action.** Nothing needs drag-and-drop, a double-tap, a long-press, a swipe, a
   right-click, hover or a keyboard. (In Spider a card can also be dragged, for those who expect
   it: it does what the tap does.) A mouse click and a finger
   tap behave identically.
2. **Only things that can be tapped look tappable**, and things that can't legally be done are
   dimmed and ignore taps. (In bridge you cannot even tap a card that would break the follow-suit
   rule.)
3. **Nothing is lost by a wrong tap.** Solitaire has unlimited Undo. Bridge refuses a wrong card and
   explains. Anything that would clear moves already made asks first: `Restart`, and `New practice game` once a move has
   been made (going between the daily game and a practice game clears nothing: each has its own save). A shaky double-tap counts as one tap: a second tap
   within a quarter of a second is ignored — on cards, buttons, links and dialogs alike — so it cannot land on whatever appeared
   under the finger. (The one exception is the home title, whose five quick taps switch debug mode.)
4. **Words, not icons alone.** Every button has a text label (`Undo`, `Hint`, `Next card`); the small
   square buttons in a game's top line carry their word under the picture. No hidden gestures, no
   settings screen, and one menu only: `☰ Menu`, for what is seldom needed (§2).
5. **A status line always says what to do next**, in a fixed place (in bridge: the last line of the
   page on a phone or in one column, just above your cards on a desktop), in plain language: "Your turn — tap a card in your hand", "A 7 can only go on an 8 or an empty
   column", "9 selected — tap a 4 to make 13".
6. **No clock, no pressure, no way to lose.** No timers are shown or kept. Solitaire counts moves, and
   the hints asked for — they decide the day's stars (§2, *The daily score*). Undo is never counted.
7. **Big and legible.** Base text 18px, tutor text 18px (the stars rule in a popup is a size smaller, about
   16px, so that each of its lines fits a phone), buttons at least 48px high (44px on screens
   narrower than 900px), cards have a
   large rank + suit in the corner. Minimum touch target 44×44px, with these measured exceptions
   on phones, where the alternative would be scrolling: Spider cards (about 70px wide, two rows of
   five columns on a phone held upright) overlap to show a 30px strip, squeezed to no less than 16px
   in very long columns (after that the page scrolls), and the `Here` markers are as narrow as a column but 44px
   high (the whole outlined column is the real target); on a phone the bidding box has seven
   buttons across, each about 45px wide and 34–44px high depending on the height of the screen. On
   short phones only the top of your hand (rank and suit) shows during the bidding; the whole hand
   is in view once play starts. A phone can be held
   upright or on its side (§2, *A phone on its side*); on its side bridge's cards are flatter (30–56px
   high, as the height allows) and the bidding box's buttons are 30–44px high and, on a small phone,
   about 33px wide.
   Dark-green table, white cards, red ♥♦ / black ♠♣, WCAG-AA contrast. Pinch-zoom is not disabled.
8. **Gentle motion, and time to read.** Cards do not fly about: a move simply appears. The only
   motion is a new chat message popping in, the three dots while Coach is typing, the pulse on a
   hinted card and the shake of a refused one; `prefers-reduced-motion` turns them all off.
   Coach's messages arrive **one at a time**, as in any chat: three dots ("Coach is typing…"), then
   the message, then time to read it — about 200 words a minute at Coach's normal speed and never less than a
   second, so a long message gets proportionally longer — before the dots start again. Nothing automatic happens while a message
   is still being read: the other players' bids and cards (0.7s apart otherwise) and the clearing
   of a finished trick (1.2s on the table otherwise) all wait for it. Nothing can be tapped until
   Coach has finished; then it is the player's turn and nothing is timed. A quick reader **taps anywhere
   on the screen** — the conversation or the table — to hurry Coach along (the dots say "tap to
   hurry"): each tap brings whatever was being waited for. `☰ Menu` → `Coach's speed` sets the pace
   for good: `Relaxed` (everything 1.6 times as long), `Normal`, or `Quick` (half as long). Coach's replies to a wrong tap or to `Hint` come at once. The tutor chat keeps
   a written record of every trick.
9. **It remembers.** Closing the app mid-game and coming back the same day resumes where you were.
   Spider and Pyramid keep the daily game and one practice game side by side; either, left unfinished, is gone the next day, when the new daily game arrives. A bridge
   lesson resumes at the same step with the same record of the hand; Coach's replies to wrong taps
   and hints already given are not shown again. If the app is left open over midnight, the home
   screen shows the new day as soon as it is brought back.

## 2. Screens

### Home

```
┌──────────────────────────────┐
│ ▣ Daily Deal                 │
│   Sun, Dec 27 · Daily #361   │
│ ✓ ○ ○ ○ 1 of 4 done today    │   one tick per game, then how long until the next deals
│ ┌──────────────────────────┐ │
│ │ 🂮 Spider                ▶│ │   four tiles, always in this order; the whole
│ │   Eight runs, King …     │ │   tile is the button, so there is no "Play"
│ │   ✓ Done today — ★★★     │ │   on it, only an arrow. Under the name: what
│ └──────────────────────────┘ │   it is, today's state, the run of days in a row
│ ┌──────────────────────────┐ │
│ │ 🂦 Pyramid               ▶│ │
│ └──────────────────────────┘ │
│ ┌──────────────────────────┐ │
│ │ 🂡 Bridge Coach          ▶│ │
│ └──────────────────────────┘ │
│ ┌──────────────────────────┐ │
│ │ 🀄 Mahjong Coach         ▶│ │   the newest, last, and marked with a gold
│ │   BETA 3 questions a day │ │   "Beta" (also once it is done for the day)
│ └──────────────────────────┘ │
│ ┌──────────────────────────┐ │
│ │ Your stats              ▶│ │   streak, days played, the last 7 days
│ │ 5 days in a row · 15 …   │ │   → the stats screen
│ │ M T W T F S S            │ │
│ │ 1 ○ 2 2 ③ ③ ③            │ │
│ └──────────────────────────┘ │
└──────────────────────────────┘
```

On a phone the title, today's line and all four tiles fit on the first screen without scrolling,
down to a page area of 360×635 (an Android phone with the browser's bars showing); the stats panel follows.
There is nothing else to tap: the list of bridge lessons is in Bridge Coach's menu, and the page says nothing
about installing or working offline (§7). From 700px wide the tiles stand two by two (Spider and Pyramid
above, Bridge Coach and Mahjong Coach below) in a column 760px wide, centred. Each is a card about as tall
as it is wide: its picture on top, then its name and the two lines under it, centred. There is no `Play` on
a card: the whole card is the button, as on a phone. All four are on the first screen of a 1280×800 window;
the stats panel follows under them at the full width.

**Mahjong Coach is a beta.** It is the last tile and wears a gold `Beta`, on the home screen, on the stats
screen and beside its title. It is scored as the other games are: it has its tick in today's line, counts in
`N of 4 done today`, in the run of days and in the stats.

**The daily score.** Each of the four daily games earns up to three stars. There is no total for
the day: every game is out of three. A bridge lesson: ★★★ without a wrong bid or card and without
the answer shown, ★★☆ with one or two, ★☆☆ with more, ☆☆☆ started and not finished. A solitaire
game: ★★★ solved without a hint, ★★☆ solved with one or two hints, ★☆☆ solved with more — or played
until it was lost — and ☆☆☆ started and not finished. A hint asked twice at the same move is one
hint, Undo is free, and the debug bar's play-for-me buttons cost a hint for every move they make.
The rule is listed in every dialog that shows stars, and in `How to play`. **A daily game can be
played as often as the player likes, and the best try of the day is the one kept** (most stars; for
a solitaire game also its fewest moves), so playing again can only improve the day. A game begun
again is a new try: its hints start from none.

**Played, and done.** A daily game is *played* on a day from its first move (bridge: the first
`Continue`) and *done* once it is played to its end (a bridge lesson to its summary; a solitaire game solved, or
lost).
**The run of days is a playing streak**: a day counts as soon as one daily game was played, finished
or not, and only a day with nothing played ends it. Practice games and lessons other than today's do
not count. The home screen's line under the title reads `Today's four games are waiting.` before
anything is played, then `1 of 4 done today. Next games in 5 h 12 min.` (the countdown keeps itself
up to date), and `All four done today. Next games in …` after the last. A tile reads `Not played yet today`; `Started today — ☆☆☆`,
with `Continue` on its button; or, with the grey `Again` button of a game that owes
nothing more today, `✓ Done today — ★★☆` or `Lost today — ★☆☆`, and on its second line what it
still leads to:
`Play again, or practice` (bridge: `Play again, or more lessons`; Mahjong Coach, beside its `Beta`: `Again, or practice`).
Every line of a tile is short enough to stand on one line of a 360px phone (the title of the day's bridge lesson
may take two), and there the run of days — `13 days in a row` — has a line of its own under today's state.

**Stats** are worked out from the results the app already keeps, so they count from the first game
ever played. The home panel shows the current run of days with at least one daily game played, the
number of days played, and the last seven days as circles holding how many of the day's games were played
(gold = every game there was that day: three before Mahjong Coach arrived on 28 December 2026, four since). `Your stats` opens a screen of plain rows — what it is on the left, the number
on the right, all at the size of ordinary text: for all games together, days played, days in a row
now, the longest run, the days with every game played and the last seven days; and for each game,
today's stars (or `Not played yet`), days played, days in a row now, average stars out of 3, and for
Spider and Pyramid the fewest moves once one has been solved (a game solved before stars were kept
counts as one star). A run still counts while today's games are waiting, and ends when a whole day
is missed. Before anything has been played both places say so in a sentence instead of showing
zeros.

### Every game screen

```
Game title                              [ ↩ ]  [ 💡 ]  [ ☰ ]    ← one line; each square is 50px wide and
Daily game · Dec 27                      Undo   Hint    Menu        48px high (44px on a phone): a picture, its word under it
… table …
status line (one sentence)
```

`Undo` and `Hint` are in the top line in Spider and Pyramid, where they are used all the time; in Bridge
Coach and Mahjong Coach `Hint` is there too, next to `Menu`, greyed out when there is nothing to hint. `☰ Menu` holds what is seldom needed, as one big button under the
other: `← Home`, `How to play`, `Restart`, then `Practice game` (in a practice game: `New practice game` and `Daily game`; Spider, Pyramid) or
`All bridge lessons` and `Coach's speed` (Bridge Coach), or `Practice questions`, `All Mahjong lessons` and `Coach's speed` (Mahjong Coach: the same setting, kept for both), and `Close`. What is chosen behaves exactly as the button it replaced,
so `Restart` and `New practice game` still ask first. There is no second row of buttons: the room goes to the cards.

Spider and Pyramid have three dialogs of their own, so that nobody has to guess what the game is
for, whether it went well, or what to do when it did not. The words are the same everywhere: the
**daily game** is the one that counts for the day, a **practice game** is any other (the line under
the title says which: `Daily game · Dec 27`, or `Practice game · not counted for today`; a phone, with three square
buttons beside the title, has the room for `Practice game` only. Bridge Coach's line is `Daily lesson · ` and the
lesson's title, Mahjong Coach's `Lesson: ` and its title; on a phone the title alone).

- **Welcome** — on every arrival at the daily game, also with a game under way: `Spider: today's
  game`, the goal in two sentences, the stars rule as a list (one line for each number of stars;
  with a game under way the line this try is
  heading for is marked `← so far`), and *Play today's game as often as
  you like: your best try is kept. Undo is free, and there is no clock.* Buttons: `How to play` and,
  under it at the full width, `Play today's game` (`Continue today's game` with a game under way;
  also what closing the dialog does). No other game is started here by mistake: `Practice game`
  is in the menu, and stands in this dialog only when a practice game was left under way — as the way
  back into it, beside `How to play`. `How to play` → `Got it` comes back to this dialog, not into the game. With the
  solved game on the table the dialog is the day's result instead: `Spider: today's game is solved`,
  the best stars and the fewest moves of the day, that it can be played again, when tomorrow's game
  arrives, with `Play again` and `Home` side by side over `Practice game`.
- **Solved** — `🎉 Solved!` / `🎉 Pyramid cleared!`, the moves and the hints used, this try's stars
  in large, the rule as a list with the player's line marked `← you`, and that the game can be
  played again with the best try kept (or, after a weaker second try, `Your best today is still
  ★★★.`). Buttons: `Play again` and `Practice game` side by side and, under them at the full width,
  `Home`. After a practice game it says only that it does not count for the day, and that the daily game is
  in the menu. **Arriving at Spider or Pyramid is always arriving at today's game, with its
  dialog** — the welcome, the day's result, or the lost dialog — never at a bare table, and never
  in a practice game. A practice game left under way is kept beside the daily game for the day:
  `Practice game`, in these dialogs and in the menu, goes back into it, and deals a new one only when
  there is none (a solved one is not kept). Going from one game to the other asks nothing, because
  nothing is cleared; in a practice game the menu has `New practice game`, which asks first, and
  `Daily game`.
- **Lost** — `No moves left` when nothing can be moved, dealt or drawn any more; and in Pyramid
  `This game can't be won any more`, at the very move that makes it so (the solver looks at the game after every
  move). Spider has no solver: it says `No useful moves left` when its hint has nothing left to suggest
  and nothing can be dealt — after the move that brings it about, and instead of a hint asked then. It says
  *Better luck next time!* and that `Undo` takes back as many moves as wanted; for the daily game it shows one star
  in large — for getting that far — with the rule and the player's line marked. Buttons: `↩ Undo`
  and `Home` side by side and, under them at the full width, `Try again` (the same game from the
  start). Nothing is thrown away: Undo takes the losing move back, the game can be played on with
  the status line saying where it stands, and the dialog is there again on coming back to the game.

In every dialog the buttons stay in view: where the words are too many for the screen, the words
scroll. On a phone held upright, down to 360×635, they never are, but for `How to play`, which is a
guide: the welcome, the results of all four games and the lost dialog fit without scrolling (tested),
and say nothing that a button, the title or the screen behind them already says. Three buttons never
stand in three rows there: two are halves side by side over the main choice, a long label
(`Play the hand out`) on two lines; the two buttons of a question (`Keep playing` / `Start again`) are
halves as well. A title too long for one line is broken into two even ones, and a line of the stars
rule too long for the popup wraps under its own words, with `← you` beside it. Where the
screen is too low for a second row of buttons — a phone on its side — the main button stands last in
the one row.

While the daily game is being played, the stars this try would earn stand beside the move count
(`Moves: 12 ★★☆`; ★☆☆ once the game is lost); a practice game shows none. The guide is one list,
written once (`src/daily.ts`), so the welcome, `How to play`, the solved and the lost dialog cannot
differ; the stars in large, the marked line, the stars beside the moves and the home tile all come
from the same count. A bridge lesson ends on a dialog of the same kind
(§3). `How to play` in each game's menu ends with the same rules.

### A phone on its side

A screen at least 500px wide and at most 500px high is a phone on its side: little height, plenty of
width. There the words and the buttons go into a strip at one side and the cards get the whole height.
`e2e/landscape.spec.ts` tests it at 667×330 — a small phone with the browser's bar showing — where
none of these screens needs scrolling:

- **Home:** the four tiles side by side, each a small card with its picture on top; the stats panel
  follows under them.
- **Spider:** the ten columns at the left over the whole height (cards about 45px wide — wider than
  on the same phone held upright); the title, `Undo` `Hint` `Menu`, the pile, the score and the status
  line in a strip 190px wide at the right.
- **Pyramid:** the pyramid at the left over the whole height, with the title in the empty corner
  beside its top; at the right the three squares and under them the two piles, `Next card`, the score
  and the status line.
- **Bridge Coach:** two columns, as on a desktop: the title and Coach's conversation at the left, the
  table at the right over the whole height (§3).
- **Mahjong Coach:** the conversation with its tiles at the left, the question and its answers in a
  column at the right.
- **Menu and dialogs:** the menu's buttons stand two abreast; long help scrolls inside its dialog, with
  the button in view.

On a screen less than about 320px high the strip, or bridge's table, can be a little longer than the
screen; then that part scrolls.

### Mahjong Coach (beta)

Three questions a day on American mahjong ([MAHJONG.md](MAHJONG.md)). **Laid out as Bridge Coach**, with
the same pieces: the title bar with `☰ Menu` at the top right; Coach's conversation, in which Coach says the
rule in a sentence or two and then asks the question (its last message); and a table with the question's
tiles — the other players' groups and the hand you want at the top, what is thrown in the middle — the
line saying what to do, and your rack (or the tiles you must choose from) at the foot.
The answers are buttons under Coach's question, in the chat; the table only shows tiles. On a wide screen
the hand you want is drawn as tiles too, group by group; on a phone it is the line the card prints. Side by side from 900px wide and on a phone on its side; one column on a phone, the table
last, as in Bridge Coach. Tiles are as big and bold as the cards, up to 84px wide side by side (a
rack of 13 then takes two rows), seven to a row on a phone. Tiles are only ever on the table, never in the conversation, so it stays short on a phone.

- **A tile** shows the letter the card prints for it, large (a number, `N` `E` `W` `S`, `D` for a
  dragon, `F`, `J`), and the word for it small underneath (`Bam`, `Crak`, `Dot`, `North`, `Red`, `Soap`,
  `Flower`, `Joker`). Bams are green, Craks red, Dots blue; a dragon takes its suit's colour; a Joker
  is gold. A line of the card is printed in the same letters and colours: `FF 2222 4444 6666`.
- **One tap answers. A wrong answer is struck out** and Coach says `Not quite. Have another look and try
  again` (with a pointer to `Hint` if it has not been used), without giving the answer away; the
  explanation comes with `Right.`, and `Next question ▶` (gold) brings the next. Coach's messages
  arrive one at a time at a reading pace, with typing dots, as in Bridge Coach (`Coach's speed` applies);
  the question and its answers appear once Coach is done, and a tap on the conversation hurries it. The
  table changes to the next question's tiles when Coach starts that question, not before.
- **`Hint`**, at the top next to `Menu` (greyed out unless there is something to answer), adds a nudge from
  Coach to the conversation and costs nothing. `☰ Menu` holds `Restart`
  (asks first), `Practice questions` / `Today's questions`, `Coach's speed` (Relaxed, Normal, Quick: the
  same setting as in Bridge Coach), `How to play` (the tiles, the card's ten lines, the stars) and `Home`.
- **Stars:** one for each question right at the first try (the hint is free). After the third a dialog shows them with the rule;
  `Play again`, `Practice questions`, `Home`. The day keeps its best try. Practice questions do not
  count for the day.
- **Lessons**, as in Bridge Coach: `☰ Menu` → `All Mahjong lessons` (`#/mahjong/lessons`) lists one lesson
  for each kind of question, in three groups (`Your rack`, `The rules of play`, `The other players`), each
  with its title, a one-line idea and the best stars earned. A lesson (`#/mahjong/<kind>`) is three
  questions of that kind, dealt afresh each time; it ends with `Play again`, `All lessons` and
  `Next lesson`, and does not count for the day.
- **Debug:** `Answer it for me` gives the right answer, then moves to the next question.

## 3. Bridge Coach

**You are always South** (bottom of the screen). When South is declarer you also choose dummy's
cards (North, top). The tutor ("Coach") talks in a chat panel; you never type — you tap.

### Layout

Desktop / tablet landscape (≥ 900px wide), and a phone on its side: **chat on the left**, table on the right.
On a low window — a Chromebook's 1366×600, or less with the debug bar on — the cards and the bidding
box take their size from the height there is, so the player's own hand is never below the fold and
nothing scrolls (`e2e/bridge.spec.ts`).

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
└──────────────┴───────────────────────────────────────────┘
```

A phone on its side has the same two columns with the phone's compact table (described below): hands
in two rows of flatter cards and the trick in one row; during the bidding the auction stands beside the
bidding box, with your hand and then the status line under them. The title is above Coach, so the table has
the whole height. The answers to Coach's question stay at the foot of the conversation, in view, while a
long question scrolls behind them. Turning the phone redraws the screen with the newest message in view.

Upright phone / upright tablet (< 900px wide): **the whole screen is one conversation**, like a messaging app.
Coach's messages are bubbles on the page itself, with no box around them, and **the table is the
conversation's last item**, so your cards sit under your thumb. Everything under the title scrolls
together, and after every change the screen shows the end: the table and whatever is to be tapped
are in view, with Coach's newest message straight above them. Scrolling up is only for reading
back. The table takes only what the moment calls for. On a small phone with the browser's bars
showing (360×635, tested in `e2e/bridge-phone.spec.ts`; measured with animations off over the 332
moments of all 20 lessons at which the player acts): whenever a bid or a card is to be tapped the
whole table is in view, and at 9 of those moments a long message from Coach starts above the top of
the screen, by one line at most. At a question or the summary nothing on the table is waited for,
so Coach's words come first: where they would start above the top, the page is shown from their
start and the last rows of the table lie below the screen instead (14 moments).

- *Reading* (Coach explains, asks, or the others bid): just the auction so far and your hand. The
  bidding box is not on screen until it is your turn to bid.
- *Your turn to bid*: auction, your hand in one overlapped row (it is only for looking at), the
  bidding box — on a phone seven levels across and clubs up to no-trumps down, six rows instead
  of eight — and the status line with `Hint`.
- *Play*: dummy; the trick as one row of four named places (West, North, East, South — the order
  of the auction grid) with the contract to its left and the tricks won to its right; your hand;
  the status line with `Hint` as the last line, where it is during the bidding. Hands of 13 cards wrap onto two rows so every card is a full-width
  tap target (7 + 6 across). How many cards the opponents hold is not shown on a phone.
- *End*: the four hands closed up into a small compass, under the summary (and, for today's lesson,
  the day's score: §2, *Every game screen*).

`Restart`, `All bridge lessons` and `Home` are under `☰ Menu` in the header.

The page leaves room for the bar at the bottom of an iPhone only when it runs as the installed
app. In a browser tab the page already ends above the system's bar, and Firefox for Android
reports that bar as an inset all the same, which took 48px from every screen.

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
| Coach asks a question | The question with 2–4 big answer buttons straight under it, inside the conversation | An answer. Wrong → it is marked, Coach explains, try again. |
| Your turn to bid | Bidding box: 7 rows × 5 strains, plus Pass / Double / Redouble. Calls that are not legal are greyed out. | One call. Wrong → "Not that one" + why (if the lesson has a specific note) and you try again. |
| Your turn to play | The hand to play from glows; cards you may not play (must follow suit) are dimmed | One card — it is played immediately. Wrong → the card stays, Coach says why, try again. Any card that makes no difference to the result (e.g. the 3 instead of the 2) is accepted. |
| Others play | Cards appear in the trick area one at a time; Coach narrates | nothing |
| Stuck | `Hint` at the top next to `Menu`, greyed out except when it is your turn to bid or play and Hint still has something to say | First tap = a nudge in words. Second tap = the answer, and the right card / call pulses. |
| End | A dialog, as in Spider and Pyramid: `🎉 Lesson complete`, this run's stars in large, the stars rule with the player's line marked, and the idea to remember. Behind it the summary: result, the key idea, all four hands shown | `Play the hand out`, `Next lesson ▶` or `Home`. Closed without a choice, the same three stand under the summary, with `Play again` |

Stars: ★★★ no wrong bids or cards and no revealed answers; ★★☆ one or two; ★☆☆ more; ☆☆☆ started
and not finished (the day still counts as played). An answer shown by `Hint` always counts — also at
the few turns with no nudge written, where the first tap shows it. A bridge lesson has no welcome
dialog: the guide is in `How to play` and in the dialog at the end, from one list (`RULE` in
`src/bridge/view.ts`). Nudges are
free, and so are wrong answers to Coach's questions — those are for thinking aloud. The end of a
lesson shows the stars for that run; the lesson list and home screen keep your best.

`Restart` (in the menu) starts the lesson over (after confirmation). Once the instructive part is over, Coach says
"the rest is routine" and the remaining tricks play themselves. The status line is
always one short sentence ("Your turn: tap a card in dummy.") so the cards never shift.

**Playing the hand out.** After the lesson the same deal can be played freely, from the opening
lead, in the lesson's contract. Every card of the player's side is the player's own choice —
declarer's hand and dummy when their side declares (also when North is declarer), South's hand alone
when defending — and nothing is refused: cards that may not be played (follow suit) are dimmed as
always. Coach plays the other hands, and plays them as well as they can be played
(`src/bridge/robot.ts`: the double-dummy solver, which sees all four hands — a hard opponent, but
never a silly one). `Hint` marks the best card; the debug bar's `Play next step for me` plays it. At
the end a dialog says whether the contract was made, how many tricks the player's side took and how
many best play takes, with `Play it out again`, `Next lesson ▶` and `Home`. It is practice: the
lesson's stars do not change, and a hand left half played is not kept — coming back starts at the
lesson. The solver (about 500 kB) is loaded only when a hand is played out, and is kept for offline
use with the rest of the app.

## 4. Spider

Ten columns across the full width; stock and finished runs in a row above. Cards overlap downward;
face-down cards overlap tightly, face-up ones show their rank strip. Long columns compress so the
whole table — and the `Here` markers under it — fits the screen without scrolling, down to a 20px
strip per card.

**On a phone held upright** the columns stand in **two rows of five** (columns 1–5 above, 6–10
below), so every card is twice as wide. The rows share the height equally while both fit; a row that
cannot fit even with squeezed strips borrows whatever the other row does not use. The middle of
a run of five or more cards in order (K-Q-J-10-9) folds to a 3px edge, so only its first and last card show
their rank; face-down cards show a 6px edge; squeezed strips go down to 16px (the corner rank is a
little smaller there, so it still shows). On a short phone a few positions in a hundred still need
the page to scroll.

| You tap | What happens |
|---|---|
| A face-up card | That card **and everything on top of it** tries to move. If there is exactly **one** place it can go, it goes there. If there are **several**, the cards lift, every possible destination column shows a glowing `Here` marker, and you tap the one you want (a tap anywhere else on the table puts the cards down again and moves nothing). If there is **nowhere**, the card shakes and the status line says why. On a **folded run** (phone), a tap anywhere on the run offers every place that *any part* of it can go, and the place you pick decides where the run splits — onto an 8 takes the run from its 7 down; an empty column takes the card you tapped. A face-down card shakes too, and says it will turn over when the cards on it have moved. |
| The stock (`Deal 10 cards` button — it is also drawn as a pile) | One new card on every column. Disabled with an explanation while any column is empty. |
| `Undo` | Takes back the last move or deal. Unlimited. |
| `Hint` | Outlines a recommended card and its destination and says it in words ("Move the 7 onto the 8"). Tap the outlined card and it goes where the hint said, with no `Here` question. Or "Deal new cards", or "No useful move — try Undo". When cards are still to be dealt but a column is empty, the hint fills the columns one card at a time and says why ("every column needs a card before you can deal"). |
| `☰ Menu` → `Restart` | Same deal from the start (confirm first). |
| `☰ Menu` → `Practice game` | Back into the practice game left under way, or a random deal if there is none (it does not affect the daily result). It is kept beside the daily game until the end of the day. In a practice game the menu has `New practice game` (asks first if you have made moves) and `Daily game`. |

A completed King→Ace run is taken off automatically and counted. Eight runs = win.

**Dragging** makes the same moves, for those who would rather carry the card (mouse, finger or
pen). Press on a face-up card that may move; once the pointer has gone 8px, the card and everything
on top of it follow it, and the columns they fit are outlined. Let go over one of those and the move
is made. Let go anywhere else and the cards are back where they were: nothing is said, nothing is
counted. A tap that slips a little (under 30px, still over its own column) is still a tap. A finger
on a face-up card carries the card and does not scroll or zoom the page; in the few positions that
need scrolling on a short phone, the page scrolls from anywhere else.

Phone portrait: two rows of five columns at ~70px per card. Landscape and tablets keep one row of
ten and simply get bigger cards.

## 5. Pyramid

```
            pyramid (7 rows, 28 cards)

 [ stock card ]  [ waste card ]   [ Next card ▶ ]   Deal 1 of 3
 status line
```

On a phone or a tablet held upright the stock and waste sit **below** the pyramid (thumb reach). On a
desktop, or a tablet on its side — at least 900px wide, wider than high, more than 500px high — the
pyramid is as big as the height allows (it is about 0.8 as high as it is wide; at most 1200px wide):
cards about 100px wide in a Chromebook's browser window (1366×650), 127px at 1280×800. The two piles,
with cards of the pyramid's size, stand **beside** it at the right, with `Next card`, the score and
the status line under them; the status line keeps room for four lines, so the piles do not move when
the sentence changes. The size follows the room the page really has, so nothing scrolls on a low
window or with the debug bar on (`e2e/pyramid.spec.ts`: 1366×650, 1280×800, 1160×610 with the bar). A phone on its side: §2.

| You tap | What happens |
|---|---|
| A **King** that is free | It is removed at once (13 on its own). |
| Any other free card | It lifts and the status line says what it needs: "9 selected — tap a 4". |
| A second free card | If the two add up to 13 both are removed. If not, the second card becomes the selected one and the status line shows the sum ("9 + 5 = 14, need 13"). Tapping the selected card again puts it down. |
| A covered card | Nothing moves; status line: "That card is still covered." (covered cards are slightly dimmed) |
| `Next card ▶` | Moves the stock card to the waste and shows the next one. When the stock runs out the button reads `Turn pile over (2 left)`. |
| `Undo` / `Hint` / `Restart` / `Practice game` | As in Spider. A hint for a pair outlines both cards, and both stay outlined after you tap the first. The hint comes from a solver, so it is a move that keeps the game winnable — and if you have already made the game unwinnable it tells you to undo. Every deal, daily or practice, can be won. In the rare position too deep for the solver it says so ("Not sure this can still be won. A possible move: …") rather than pass a guess off as advice. |

"Free" cards are: pyramid cards with nothing overlapping them, the stock card, and the top waste card.

## 6. Feedback vocabulary (consistent everywhere)

| Signal | Meaning |
|---|---|
| Yellow outline + slight lift | selected |
| Green pulsing outline | suggested by a hint / legal destination |
| Short sideways shake | "can't do that" — always paired with a sentence in the status line |
| Dimmed | not available right now |
| Yellow bar at top | debug mode is on (one slim row for a tester, §8) |

## 7. Installing

The app itself does not show these steps (the home-screen button for them was taken out, 2026-12-27); they are
for whoever sets up the phone.

- **iPhone / iPad (Safari):** Share button → *Add to Home Screen* → Add.
- **Android (Chrome):** ⋮ menu → *Install app* (or *Add to Home screen*).
- **Desktop Chrome / Edge:** install icon at the right of the address bar.

After that it opens full-screen like an app and works with no connection.

## 8. The test log

For asking someone who knows the games to try the app and say what is wrong. Give them the address with
`?test=1` on the end. That is debug mode with one slim yellow row, so the screen they judge is the one players
get: `● Rec on`, `📝 Note`, `Send log`, and `Tools` (the full debug bar). The full bar (`?debug=1`, the `` ` `` key,
five taps on the home title) has the same buttons, plus `Clear log`, and records in the same way.

- **`● Rec on` / `○ Rec off`** switches the recording off and on. The choice is remembered on the device, the
  log gets a line where it was switched, and while it is off `Note` is dimmed. Switched on again, the log
  starts with the screen the tester is on.
- **`Clear log`** (full bar) empties the log after asking. Results and saved games are not touched.

- **What is written down, one line each:** every tap or click (what it landed on, where on the screen, and
  whether the double-tap guard threw it away — taps on switched-off buttons and on empty table too), every
  screen opened, every deal's seed, and everything the app answered: the status and score lines, Coach's
  messages, dialogs. Page errors as well. Typing is not recorded, only a saved note.
- **`📝 Note`** opens a box; what the tester writes goes into the log at that moment, between the taps around it.
- **`Send log`** hands over `daily-deal-log-<date>.txt`: the share sheet on a phone (Mail, Messages, AirDrop…),
  a download to the Downloads folder on a computer (no touch screen, even where the browser has a share sheet, as
  Mac Safari does: its "Save to Files" lands in a hidden temporary folder) or where the page is not on https.
- The log lives in the browser's storage (`dailydeal.log`), survives reloads, keeps the last 3000 lines, and
  goes nowhere until Send log is pressed. Outside debug mode nothing is recorded.

Reading one — the first word after the time says what the line is:

| Line | Meaning |
|---|---|
| `session` | once per page load: date, build time, screen size and pixel ratio, browser tab or installed app, browser |
| `screen` | a screen was opened: address, its title, window size |
| `deal` | Spider or Pyramid dealt this seed. Seed a save with it to get the same deal (`.claude/skills/test-headless`) |
| `tap` | the action name (`data-act`) and its details (`card=HA`, `c=2 i=5`, `p=stock`), the label, `at x,y` |
| `status` | the status line and scores after that tap |
| `coach` / `you` / `table` | new lines in the bridge conversation |
| `dialog` | a dialog opened, with its text |
| `NOTE` | the tester's own words |
| `ERROR` | the page threw an error |

The file ends with everything saved on the device (results and the games in progress, as JSON).
