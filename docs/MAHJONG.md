# Mahjong Coach — research and ideas

**Status: a first beta is built** ([What the beta is](#what-the-beta-is)); the rest of this page is the
research behind it and the ideas not built yet. It collects what American mahjong is, what we may and
may not copy, what other apps already offer, and a list of daily lessons and teasers we could make. The facts
come from the pages listed under [Sources](#sources), read on 28 December 2026. Nobody on the project plays
mahjong, so the strategy advice below is "what the guides say", not our own judgment.

## What the beta is

**Mahjong Coach (beta)** is the fourth tile on the home screen, marked `Beta`. It asks **three questions a
day**, the same for everyone, and explains each answer; a wrong answer is struck out and tried again; one star for each right at the first try. It does not play a
game. It is scored as the other daily games are: a tick in today's line, `N of 4 done today`, the run of days and the stats. Each kind of question is also a **lesson** of its own (`☰ Menu` → `All Mahjong lessons`): three questions of
one kind, listed with a one-line idea as Bridge Coach lists its lessons.

- **The questions are dealt, not written.** Each is a small scene made from the date (`mahjong:<date>`), and
  its answer is worked out by the checker of §4. Only Coach's sentences are written by hand. One question
  comes from each of three groups:

  | Group | Kind | The question |
  |---|---|---|
  | Your own rack | `far` | How many tiles are you from Mah Jongg? |
  | | `closest` | Which hand is this rack closest to? |
  | | `pass` | Which three tiles would you pass? |
  | The rules of play | `joker` | You pick a Joker. Where can it go? |
  | | `swap` | One tile on your rack can win you a Joker. Which one? |
  | | `call` | This tile is thrown. May you call it? |
  | Counting, and the other players | `living` | Can this hand still be made? |
  | | `reading` | Which line of the card is this player making? |
  | | `safe` | Which of these is the safest to throw? |

- **The house card** is our own (§2), ten lines of 14 tiles, 62 hands once suits and numbers are filled in:

  | Family | Line | What is free |
  |---|---|---|
  | Evens | `FF 2222 4444 6666` | any one suit |
  | Evens | `222 444 6666 8888` | any one suit |
  | Odds | `11 333 5555 777 99` | any one suit |
  | Odds | `FF 5555 7777 9999` | any one suit |
  | Like numbers | `FF 1111 1111 1111` | any one number, in all three suits |
  | Runs | `11 222 333 444 555` | any five numbers in a row, in one suit |
  | Runs | `FF 1111 2222 3333` | any three numbers in a row, in one suit |
  | 369 | `333 666 9999 DDDD` | any one suit, with its own dragon |
  | Winds and dragons | `NNNN EEE WWW SSSS` | |
  | Winds and dragons | `FF DDDD DDDD DDDD` | all three dragons |

  Every line may be called for (no concealed hands), and none needs more than four of a tile.
- **Code:** `src/mahjong/engine.ts` (tiles, the card, `away`, `alive`, `fits`), `puzzles.ts` (the nine
  question makers), `view.ts` (the screen, [UX.md](UX.md) §2).
- **Checks:** `tests/mahjong.test.ts` proves the card (14 tiles a hand, nothing the set cannot supply), the
  checker on hand-worked cases, and then works out the answer of every question a second way: 300 of each
  kind and 400 days of dailies. `FACTS=8 npx vitest run tests/mahjong.test.ts --silent=false` prints sample
  questions with their answers for a reviewer to read. `e2e/mahjong.spec.ts` plays a day in the browser and
  checks every kind of question on a small phone, upright and on its side.
- **One independent read** (an AI reviewer, 28 December 2026) worked 72 sample questions by hand and found no
  wrong rule and no wrong answer; the explanations it found misleading were rewritten. It also noted that four
  of our lines (`NNNN EEE WWW SSSS`, `11 333 5555 777 99`, `222 444 6666 8888`, `FF 1111 2222 3333`) are staple
  patterns that, as far as it remembers, turn up on League cards in most years. They are the plainest members
  of their families and the card as a whole is ours, but they are worth a second look before the app is shown
  widely (§2).
- **Not built:** the written lessons of §6, the other teasers of §5, a game to play (§7), and a read
  by someone who plays.

## The short version

- **Start with a daily teaser, not a full game.** One partly played hand a day with three one-tap questions,
  such as "Which three tiles would you pass?", "Is this hand still alive?" or "Which tile is safe to throw?".
  It fits a phone, needs no robot opponents, and scores as stars out of three like the other games.
- **A computer can check every answer.** Mahjong questions come down to counting tiles against a list of
  winning hands. That is far simpler than the bridge solver, and it means teasers can be *generated* from the
  date instead of written by hand (§4).
- **We need our own card of hands.** The yearly card from the National Mah Jongg League is copyrighted, changes
  every spring, and several apps say they may not show it. The rules of the game are free to use (§2).
- **Coach lessons teach the rules and the strategy**, in the same chat style as Bridge Coach: about 25 short
  lessons, drawn from published guides and columns (§6).
- **A playable game comes last**, and the two-player form is the simplest: the official rule for two players
  drops the opening tile exchange altogether (§7).

Why now: American mahjong is growing fast. PBS reported that searches for mahjong clubs and lessons on Yelp
grew by about 4,000% in 2025.

## 1. American mahjong in one page

"Mahjong" in app stores often means the tile-matching solitaire. This page is about the four-player game
played with a card of winning hands.

**The tiles (152).**

| Kind | Tiles | Count |
|---|---|---|
| Three suits: **Bams**, **Craks**, **Dots** | numbers 1–9, four of each | 108 |
| Winds | North, East, West, South, four of each | 16 |
| Dragons | Red, Green, White (called **Soap**), four of each | 12 |
| Flowers | all eight count as the same tile | 8 |
| Jokers | wild, with limits (below) | 8 |

Each dragon belongs to a suit: Green with Bams, Red with Craks, Soap with Dots. Soap also stands for zero in
hands that spell a year.

**The card.** A winning hand is 14 tiles that match one line on a printed card exactly. A line looks like
`FF 2222 4444 6666`: a pair of flowers and four each of 2, 4 and 6. Colours on the card do not name a suit.
Tiles printed in one colour must come from one suit, and different colours mean different suits; which suits is
the player's choice. Each line is marked **X** (tiles may be shown during play) or **C** (concealed: the hand
must be built without calling), and carries a value, from 25 points up. The card groups its lines into
families that stay the same from year to year:

| Family | What its hands are made of |
|---|---|
| The year | the digits of the year, with Soap as zero |
| 2468 | even numbers only |
| 13579 | odd numbers only |
| Any like numbers | the same number in different suits |
| Consecutive run | numbers in a row |
| 369 | threes, sixes and nines |
| Winds and dragons | mostly winds and dragons |
| Quints | groups of five, which need jokers because there are only four of each tile (flowers aside) |
| Singles and pairs | no group bigger than two, so no jokers at all |

**Groups.** A pair is two of a tile, a **pung** three, a **kong** four, a **quint** five.

**The deal.** Four players. The dealer (East) takes 14 tiles and the others 13. That is 53 tiles dealt and 99
left in the wall, about 24 picks each if the wall is played out.

**The Charleston.** Before play, everyone trades unwanted tiles, three at a time, face down:

1. First Charleston, compulsory: pass three to the right, three across, three to the left.
2. Second Charleston, only if all four players agree: left, across, right.
3. Courtesy pass, optional: the players sitting opposite swap up to three tiles.

On the last pass of each Charleston a player may "blind pass": hand on some of the tiles just received without
looking at them. Jokers may never be passed.

**Play.** East discards first. After that a turn is: pick a tile from the wall, then discard one face up and
name it. When a tile is discarded, any player may **call** it if it completes a pung, kong or quint. The
caller lays that group face up (an **exposure**) and then discards. A tile may be called for a pair or a
single only when it is the last tile needed to win. A concealed hand may call only that last tile. A discard
that nobody calls at once is dead for the rest of the game.

**Jokers.** A joker can stand for any tile in a pung, kong or quint. It can never be part of a pair or stand
for a single tile. If an exposure on the table contains a joker, a player holding the real tile may, on their
own turn, swap it for the joker. A discarded joker can never be called.

**The end.** The first player to complete a line calls "Mah Jongg" and wins. A hand can be called **dead** when the table can
see that it cannot win (a wrong tile count, exposures that fit no line, or exposures whose needed tiles are
all on view); that player stops picking and the others carry on. A hand that only its owner knows to be
hopeless is not dead in this sense: its player keeps playing, and aims for another line or defends. If the wall runs out, the game is a draw. In payment, the player who threw
the winning tile pays double, and everyone pays double when the winner picked the tile themselves. A hand won
without jokers earns a bonus. The app would not keep a money score, as with bridge.

**Fewer than four players.** The League's own rule for two or three players is to deal as usual to the seats
in play and **skip the Charleston**, starting with the dealer's first discard. Many groups keep some kind of
exchange as a table rule. A separate two-player game, Siamese Mah Jongg, gives each player two racks of up to
17 tiles, and one Mah Jongg does not win it: the game is played for two. It has its own yearly card.

## 2. What we may copy and what we may not

This is what public sources say. It is not legal advice.

- **The game and its rules are free.** A law-firm article puts it as "copyright law does not protect games or
  their rules".
- **The League's yearly card is copyrighted.** The same article says the protection covers the card's layout
  and presentation. Apps handle it differently: the League's own app requires players to buy the card and a
  membership; at least one app says it is not allowed to show the card; others ask players to keep their own
  card beside them.
- **Other cards exist.** Marvelous Mah Jongg, The Mahjong Line's "Big Card", Oh My Mahjong's card and the
  Siamese card are issued each January. Four Friends Mahjong sells a fixed, never-expiring teaching set with 52
  hands, and I Love Mahj offers its own free card. A card of our own is a normal thing to have.
- **Tile pictures** are each maker's own artwork. We would draw our own.

**Proposal: a small house card.** About 12 to 16 lines of our own, in the usual families (evens, odds, like
numbers, runs, 369, winds and dragons), fixed rather than yearly, with no concealed hands and no year hands
at first. The line a puzzle is about is always shown on screen, so nothing has to be memorised. Example lines
in the usual notation, each 14 tiles: `FF 2222 4444 6666`, `111 333 5555 7777`, `11 222 333 444 555`,
`NNNN EEE WWW SSSS`. These only show the style. Designing the real card is a task of its own, and it needs a
player to review it.

**The cost of our own card.** Someone who plays with the League's card at their table cannot practise this
year's lines here. The skills do carry over, because every card uses the same families and the same joker,
calling and counting rules. A "bring your own card" mode would not work for checked puzzles: the checker must
know the lines.

## 3. What already exists

Taken from store listings and search results. None of these was tried.

| Product | What it offers |
|---|---|
| NMJL Online | The League's official game. Needs the printed card and a paid membership. |
| I Love Mahj | Online play with several cards, including its own free one. Supports Siamese for two. |
| Mahjong 4 Friends | Online play. A "Suggested hands" button shows how many tiles you are from each hand. |
| American Mahjong Practice | Solo practice including the Charleston. Ranks hands by how many of your tiles match. |
| The Mahj App | A daily challenge: one new hand a day, three difficulty levels, streaks. |
| Maylee | Daily challenge hands, hints, a "% to Mahj" figure. Two free games a day, then a subscription. |
| The Mahj Whisperer | A daily Charleston puzzle and a trainer that grades each pass (from a listing site, unconfirmed). |
| Tom Sloper's weekly column | Long-running "what would you pass?" exercises with step-by-step reasoning. |
| Mahjong Efficiency Trainer | For Japanese mahjong: scores every possible discard by how many draws would improve the hand. |

So a daily mahjong puzzle is not a new idea, and the Charleston is its usual subject. Japanese mahjong has a
long tradition of "what would you discard?" puzzles, and its trainers show that such questions can be scored
by counting. Room for us: free, offline, no account, large type, a Coach who explains why, and questions about
the middle of the game (is the hand alive, where is a free joker, what is safe to throw). I did not find a
daily that covers those.

## 4. What a computer can check

Bridge lessons need a double-dummy solver and are written by hand. Mahjong questions are counting questions,
so a small pure module (like `src/pyramid.ts`) can answer them exactly.

- **Tiles away.** Write out every line of the card in every suit and number it allows. For one such hand, the
  rack is `14 − (tiles of that hand held)` away, where a joker counts only towards a group of three or more.
  The smallest figure over all hands says how far the rack is from Mah Jongg.
- **Alive or dead.** A hand is dead if a pair or single it needs has too few copies left unseen, or if its
  bigger groups need more than the unseen copies plus the unseen jokers.
- **Live tiles.** The number of unseen tiles that would bring the rack one closer. This is the measure for
  "which rack is better?".
- **Legal moves.** Whether a call, a joker swap or a declared Mah Jongg is allowed.
- **Reading the table.** Which lines of the card contain a player's exposures. One exposure usually leaves a
  few lines, two usually leave one. The tiles those lines still need are the dangerous ones.
- **Chances.** Exact odds of picking a needed tile, as in the table below.

**Chance of picking at least one tile you need**, early in the game (139 tiles you cannot see; worked out for
this page):

| Tiles that would help | in 5 picks | in 10 | in 15 | in 20 |
|---|---|---|---|---|
| 1 (the last copy of a tile) | 4% | 7% | 11% | 14% |
| 2 | 7% | 14% | 20% | 27% |
| 4 (all four copies) | 14% | 26% | 37% | 47% |
| 8 (any joker) | 26% | 46% | 61% | 72% |
| 12 (four copies, or any joker) | 37% | 61% | 76% | 86% |

Compare the rows. A tile needed for a pair has three copies left at best, while a tile needed for a pung or
kong can also be any joker. That is the reason behind "build your pairs first". Two more figures: 48% of
dealt racks hold no joker, and 14% hold
two or more.

**What cannot be proved.** The best Charleston pass depends on tiles nobody has seen, and "should I call
now?" is judgment. For those, the app would use a stated measure (tiles away, number of hands kept open) and
offer a puzzle only when the best answer wins by a clear margin. The generator throws away close calls.

**Generated, not hand-written.** A teaser is a seeded random deal, played forward a little, with the answer
worked out by the checker and Coach's explanation filled in from the same numbers ("Both 4 Bams you still
need are in the discards"). One test can then confirm that each of the next 400 days has a puzzle with one
clear answer. Lessons (§6) are still written by hand and need the same independent review as bridge.

## 5. Daily teaser ideas

Each is one screen and one or a few taps. "Exact" means the checker settles it; "measure" means it is scored
by the stated measure with a clear margin.

| # | Teaser | You see | You tap | It teaches | Check |
|---|---|---|---|---|---|
| 1 | **Sort it out** | A rack of 13 | Which family it is closest to (three choices) | Seeing evens, odds, runs, winds | Exact |
| 2 | **How far away?** | A rack and one line of the card | 2, 3, 4 or 5 | Counting towards a hand; where jokers count | Exact |
| 3 | **Where can the joker go?** | A line with gaps | The gaps a joker may fill | Never in a pair or single | Exact |
| 4 | **What would you pass?** | A rack before the first pass | Three tiles | Pass what fits least; keep pairs and flowers | Measure |
| 5 | **Stop or go on?** | A rack after the first Charleston | "Stop" or "Go on" | Go on only with three clear throwaways | Measure |
| 6 | **May I call it?** | Your rack, your hand, a tile just thrown | "Call", "Not allowed" | Groups of three or more; pairs only to win | Exact |
| 7 | **Free joker** | Other players' exposures and your rack | The rack tile that wins a joker | The joker swap | Exact |
| 8 | **Alive or dead?** | Your hand, the discards, the exposures | "Alive" or "Dead" | Counting what is gone | Exact |
| 9 | **What is she playing?** | One or two exposures | Which of three lines fits | Reading the table | Exact |
| 10 | **Safe tile** | The table, and your rack once you have given up | A tile nobody can use | Defence; a thrown joker is always safe | Exact |
| 11 | **Which wait is better?** | Two racks, each one tile from winning, and the table | The rack with more live tiles | Which tiles are good to be waiting for | Exact |
| 12 | **Mah Jongg or not?** | 14 tiles and a line | "Yes" or "No" | Spotting a joker in a pair, a wrong suit | Exact |
| 13 | **Odds on** | Two situations | The likelier one | The chances table above | Exact |
| 14 | **Looking ahead** | Your rack and the next six tiles of the wall, face up | The tile to throw now | Planning a few picks ahead | Exact |

Teaser 14 is a puzzle liberty: in a real game the wall is hidden. It is the closest to "a partly played game,
and which tiles do I want in the next few turns", and a search can find the best line.

**Proposed daily: one table, three questions, one star each.** A worked example, with every count checked:

```
Your hand (Evens, in Bams):   FF 2222 4444 6666
Your rack (13):               Flower Flower · 2 Bam ×3 · Joker · 4 Bam ×3 · 6 Bam ×2 · 8 Dot · East
Thrown so far, among others:  one 4 Bam, one 6 Bam
Player on your left shows:    8 Dot, 8 Dot, Joker
Player opposite shows:        Red, Red, Red, Joker
```

1. *How many tiles are you from Mah Jongg?* **Three.** The flowers are done, the joker completes the 2s, and
   you need one more 4 and two more 6s.
2. *One tile on your rack can win you a joker. Which?* **The 8 Dot.** On your turn, swap it for the joker in
   the 8 Dots on your left. Now you are two away.
3. *All four 4 Bams are in your rack or thrown. Is your hand dead?* **No.** A group of four can be finished
   with a joker, and you just took one. For the 6s, one real 6 Bam and five jokers are still unseen. Had the
   missing tile been one of the flowers, the hand would be dead, because a pair cannot use a joker.

## 6. Coach lessons: the chat room, for mahjong

Bridge Coach walks one real hand, card by card, while Coach talks. A mahjong lesson would walk one hand of
mahjong the same way: Coach deals a rack, explains, and the player acts by tapping. These lessons are written
by hand. The teasers in §5 are then daily practice for what the lessons taught.

### 6.1 What a lesson is made of

| Scene | What the player taps | Closest thing in Bridge Coach |
|---|---|---|
| The deal | Nothing; Coach points things out | The opening message |
| A question | One of two to four answers | `ask` |
| A pass in the Charleston | Three tiles | A bid |
| A turn | The tile to throw | A card |
| A tile someone threw | "Call" or "Leave it" | A bid |
| A joker on show | The rack tile to swap for it | A card |

Every step can carry the fields a bridge step has: `say` (before), `why` (after), `hint`, and `wrong` (a
specific reply to a tempting wrong tile). Where several tiles are equally good, any of them is accepted, as
bridge accepts equivalent cards. A lesson file could look like this (a sketch, not a decided format):

```ts
export default {
  id: 'friends',
  title: 'Pairs and their friends',
  category: 'Charleston',             // 'The tiles' | 'Charleston' | 'Playing' | 'Defence'
  level: 1,
  idea: 'Start from your pairs. The tiles that go with them choose the hand.',
  rack: '2B 2B 4B 6B 6B F 7C 7C 1D 9D N W R',
  steps: [
    { ask: { q: 'How many pairs do you hold?', options: ['Two', 'Three', 'Four'], answer: 1, explain: '…' } },
    { pass: ['N', 'W', 'R'], say: '…', hint: '…', why: '…', wrong: { '2B': '…', F: '…' } },
    { receive: ['4B', 'F', '8D'], say: '…' },
  ],
  summary: '…',
} satisfies MahjongLesson;
```

### 6.2 Where the material comes from

| Source | What it gives us | Read? |
|---|---|---|
| **Tom Sloper**: strategy FAQ and a weekly column of over 800 issues | The largest free body of worked exercises: "what would you pass?", "what is she playing?", "what would you discard?". His four-step Charleston method and his "key tile" idea each make a lesson as they stand. | FAQ and eight columns read. The tiles are pictures, so only his reasoning was read. |
| **Elaine Sandberg**: two books and a 2010 newspaper column | She taught the game for many years. "Changing your hand" is a complete checklist for one lesson. "Table rules" lists house rules a new player will meet. | Two columns read. Books not read. |
| **I Love Mahj** strategy guide | Advice sorted by stage of the game, with the clearest numbers: about seven tiles before calling; a tile thrown twice is fairly safe. | Read |
| **Mahjong 4 Friends** guides (strategy, jokers, Charleston, hands, advanced) | The wall-count table, a ladder of risk by number of groups shown, joker advice. | Read |
| **Sloper's book**, *The Red Dragon & The West Wind* | American and Chinese strategy, table manners, what to do after a mistake. | Not read |
| **St. Louis Jewish Light**, "This Week in Mah Jongg" | A series whose titles already read like a course: strategic thinking, game strategy in four parts, reading opponents' hands and joker strategy. | Refused automated reading. Needs a person with a browser. |
| **Beginner class outlines** (colleges, arts centres) | The order teachers use: tiles, reading the card, the deal, the Charleston, recognising hands, jokers, calling, finishing a hand. | Summaries only |

Two cautions:

- **Much "mahjong strategy" online is about other games.** Two of the pages pulled for this research turned
  out to be about Japanese or Chinese-style mahjong. Only material that talks about the card, jokers and the
  Charleston applies.
- **Take the idea, write our own deal and words.** The project rule is hand-written lessons with nothing
  copied ([README.md](README.md)). The published examples are tied to one year of the League's card anyway.

### 6.3 The lessons

"From" names the source of the advice: **S** Sloper, **ES** Sandberg, **ILM** I Love Mahj, **M4F** Mahjong 4
Friends. "Check" says how an answer is verified: **Checker** means counting settles it, **Measure** means it
is scored by a stated measure with a clear margin (§4), **Review** means it is advice that needs a player's
review.

| # | Lesson | What Coach teaches | From | Check |
|---|---|---|---|---|
| | **The tiles and the card** | | | |
| 1 | Meet the tiles | Three suits, winds, dragons, flowers, jokers. Tap the tile Coach names. | class outlines | Checker |
| 2 | Read the card | What a line means. One colour is one suit. A zero is a Soap. | ILM, M4F | Checker |
| 3 | Pairs, pungs and kongs | Group sizes. A hand is always 14 tiles. | ILM | Checker |
| 4 | The joker | Fills a group of three or more, never a pair or a single. | ILM, M4F | Checker |
| | **The Charleston** | | | |
| 5 | Pairs first | Count your pairs before anything else. A joker cannot make a pair, so pairs are the hard part. | S, ILM | Checker |
| 6 | Friends | Find the tiles that go with each pair. Keep the pair with the most friends. A pair with none is a "red herring". | S | Measure |
| 7 | No pairs? | Count high against low, then odd against even. A clear majority points at runs, odds or evens. | S | Measure |
| 8 | Two hands, not five | Keep two possible hands, three at most. Prefer the one that needs no pair you lack. | S, ILM, M4F | Measure |
| 9 | What to pass | Pass what fits least. Keep flowers. Split a pair rather than pass it whole. Do not pass three tiles that go together. | ILM | Measure |
| 10 | What came back | Tiles that keep arriving are tiles nobody wants, so that family is open to you. | S, M4F | Review |
| 11 | Stop or go on | Go on only with three clear throwaways. A second round often brings the same tiles back. | ILM, M4F, S | Measure |
| | **Playing** | | | |
| 12 | Pick and throw | A turn. Three stages: build early, push in the middle, defend at the end. | S | Review |
| 13 | Calling a tile | When it is allowed and what you must show. | ILM, M4F | Checker |
| 14 | Don't call too soon | Wait for about seven tiles towards a hand. A call shows the table your plan, and a second call usually gives it away. | ILM, S | Review |
| 15 | Jokers: save, swap, spread | Hold jokers back early. Swap for a joker on show even if you do not need it. Put two jokers in two groups, not one. | S, ILM, M4F | Review |
| 16 | Count what's gone | When three copies of a tile are thrown, a group of four of it leans on jokers. When the tile for your pair is gone, the hand is dead. | M4F, S | Checker |
| 17 | Changing your hand | Change when your pair's tiles are gone, the hand has stopped improving, or you showed the wrong group. Look first in the same family. Past halfway it is too late: defend instead. | ES, ILM | Review |
| | **Defence** | | | |
| 18 | What is she playing? | Go through the card and cross off every family the shown tiles cannot fit. | S | Checker |
| 19 | Key tiles | The tiles a hand needs as a pair. When three copies are visible, that hand is dead and you can stop fearing it. | S | Checker |
| 20 | Throw it early | A tile another player may want is safest thrown early. It gets more dangerous every turn you hold it. | S, ILM | Review |
| 21 | Safe tiles | A tile whose twins are already thrown is safe, and a joker safest of all. One group on show is some risk, two a lot. Never throw to a third. | S, M4F, ILM | Checker |
| 22 | The last wall | With eight tiles left there are about two picks each. Do not throw a tile nobody has thrown before. | M4F, S | Review |
| 23 | Giving up well | When you cannot win, break up the hand and throw the safest tiles, jokers included. | S, ES, ILM | Review |
| 24 | Joker bait | Hold a spare pair and throw one tile. If another player calls it and shows the group with a joker, your second tile wins that joker. | ILM, M4F | Review |
| | **Putting it together** | | | |
| 25 | Mah Jongg! | One short hand from the deal to the win, using each earlier idea once. | | Checker |

A possible extra, "At a real table": name each tile you throw, a thrown tile can be called only until the next
player has taken their pick, and groups add house rules such as the "hot wall" (a bigger penalty for throwing
the winning tile late) or extra jokers.

Eleven lessons are settled by counting, five by a measure, and nine are advice. The advice lessons are the
ones to put in front of an experienced player before they ship.

### 6.4 What one would sound like

Lesson 6, "Friends", on the rack from the sketch above. The lines it mentions are the example lines from §2.

> **Coach:** Here are your thirteen tiles. Before you pass anything, find your pairs. How many do you see?
>
> *Two · **Three** · Four*
>
> **Coach:** Three: the 2 Bams, the 6 Bams and the 7 Craks. Pairs matter most, because a joker can never
> stand in a pair. Now look for each pair's friends, the tiles that belong in the same hand. Which pair has no
> friends?
>
> *2 Bam · 6 Bam · **7 Crak***
>
> **Coach:** Right. The 2s and 6s are both even Bams, and your 4 Bam and your Flower go with them. That is six
> tiles towards Evens. The 7s have nobody: your 1 and 9 are Dots, a different suit.
>
> **Coach:** Now pass three tiles to the right. Tap three that have no friends.
>
> *(the player taps a 2 Bam)* **Coach:** That breaks up a pair with friends. Keep it.
>
> *(the player taps North, West and Red)* **Coach:** Good. Those three fit nothing you hold. Keep both 7 Craks
> for one more pass. If nothing arrives for them, let one go at a time: a whole pair is a gift to a stranger.

## 7. A game to play (later)

In order of effort:

1. **Solo: race the wall.** One rack and a seeded wall. Pick, throw, and reach Mah Jongg in as few picks as
   you can. With no opponents the best line can be searched, so hints can follow it, as in Pyramid.
2. **Two players: you against one robot.** The official two-player rule has no Charleston: 14 tiles to the
   dealer, 13 to the other, pick and throw. The robot needs only "throw the tile that helps my closest hand
   least", which the checker already computes.
3. **Four players: you against three robots.** The real game, with the Charleston. Much more to show on a
   phone (three sets of exposures and a discard table) and much more robot behaviour to get right.

Siamese Mah Jongg is not a good fit: two racks of up to 17 tiles each is too much for a 360-pixel screen, and
it uses its own card.

## 8. The phone and the older player

- **Tile size.** Fourteen tiles in one row at 360 pixels are about 23 pixels wide, which is too small. Two
  rows of seven are about 45 pixels, the same answer Spider reached with two rows of five.
- **Tile faces.** Draw our own with large text: a big number, the suit as a word and a colour (Bam green,
  Crak red, Dot blue), winds as a letter with the word, "Joker" and "Flower" spelled out. The mahjong
  characters built into phone fonts are small at text size, differ between devices, and show Craks as Chinese
  numerals.
- **The line on screen.** Show the hand being played as a row of slots, filled in where the rack already has
  the tile. That turns "how far away" into something the player can see.
- **Show only what the question needs.** A teaser shows "the player on your left shows 8 Dot, 8 Dot, Joker",
  not a whole table.
- **Words.** Bam, Crak, Dot, Soap, Flower, Joker, pass, pick, throw, call, show. Explain pung and kong once
  and say "three of a kind" and "four of a kind" beside them.
- Single taps, no timer, and Hint working everywhere, as in [UX.md](UX.md).

## 9. How it would fit the code

- `src/mahjong/tiles.ts`, `card.ts` (the house card as data), `engine.ts` (the checker in §4, pure, with
  unit tests), `puzzles.ts` (the daily from a seed such as `mahjong:<date>`), `view.ts`.
- Results in the existing store under `mahjong`, stars 0 to 3, with the same welcome and result popups
  (`src/daily.ts`).
- A fourth game changes fixed wording: "N of 3 done today", "All three done today" and the stats rows in
  `src/main.ts`, and the tests that read them. (Done: `store.GAMES` holds four; a day before 28 December 2026
  is still full with three.)
- Checks: every line of the house card is 14 tiles and uses no tile more often than it exists; the engine's
  rules each have a test; every generated daily has one clear answer; lessons get a fact sheet and an
  independent review, as bridge lessons do ([TESTING.md](TESTING.md)).

**A sensible first slice:** tile faces, the house card, the checker, and a daily made of teasers 2, 7 and 8
(the worked example above). Then lessons 1–7, which need no strategy review beyond the measure. Then more
teaser kinds. A game last.

## 10. Open questions

1. Is a house card acceptable, knowing that players of the League's card cannot drill this year's lines here?
2. Teasers first or lessons first? Teasers are generated and checked; lessons explain the rules to someone
   who has never played.
3. Who reviews? The checker covers counting, but the house card and the strategy lessons need one experienced
   player to read them.
4. Does Mahjong become a fourth daily, or does it alternate with the bridge lesson?
5. Which table rules do we follow where groups differ? Proposal: the League's rules as described in §1.

## Sources

Rules
- [American mahjong (Wikipedia)](https://en.wikipedia.org/wiki/American_mahjong) — tiles, deal, Charleston,
  payment. The article carries an accuracy-dispute notice, so each fact was cross-checked with the two guides
  below where they cover it.
- [Beginner's guide (I Love Mahj)](https://ilovemahj.com/american-mahjong-getting-started) — dragons and suits,
  the card's families and colours, calling, jokers, dead hands.
- [How to play American Mah Jongg (Mahjong 4 Friends)](https://mahjong4friends.com/guides/how-to-play-american-mah-jongg)
- [American mah-jongg with three players (Sloper FAQ 13a)](https://sloperama.com/mjfaq/mjfaq13a.html) and
  [two players (FAQ 13b)](https://sloperama.com/mjfaq/mjfaq13b.html) — the official rule for fewer than four.
- [Siamese Mah Jongg on I Love Mahj](https://ilovemahj.com/kb/67000733531). The official Siamese rules page at
  mahjongg.org refused the request and was not read.

Strategy
- [The complete guide to American mahjong strategy (I Love Mahj)](https://ilovemahj.com/american-mahjong-strategy)
- [Advanced strategies (Mahjong 4 Friends)](https://mahjong4friends.com/guides/advanced-mah-jongg-strategies) —
  the wall count and the last-wall advice.
- [Tom Sloper's strategy FAQ](https://sloperama.com/mjfaq/mjfaq08.html). The page was cut short when read, so
  only the part read directly is used here.
- Tom Sloper's column. Charleston exercises:
  [764](https://sloperama.com/mahjongg/column2/column764.html),
  [770](https://sloperama.com/mahjongg/column2/column770.html). The four-step Charleston method:
  [630](http://sloperama.com/mahjongg/column2/column630.html),
  [631](http://sloperama.com/mahjongg/column2/column631.html). Key tiles:
  [607](https://sloperama.com/mahjongg/column2/column607.html). Defence exercises:
  [722](https://sloperama.com/mahjongg/column2/column722.html),
  [724](https://sloperama.com/mahjongg/column2/column724.html),
  [761](https://sloperama.com/mahjongg/column2/column761.html)
- Elaine Sandberg in the Jewish Journal: [Changing your hand](https://jewishjournal.com/?p=82936),
  [Table rules](https://jewishjournal.com/?p=82157)
- Mahjong 4 Friends guides: [strategy](https://mahjong4friends.com/guides/mah-jongg-strategy),
  [jokers](https://mahjong4friends.com/guides/mah-jongg-joker),
  [the Charleston](https://mahjong4friends.com/guides/american-mah-jongg-charleston-guide),
  [hands](https://mahjong4friends.com/guides/mah-jongg-hands)
- Books, not read: [The Red Dragon & The West Wind](https://www.barnesandnoble.com/w/red-dragon-and-the-west-wind-tom-sloper/1103808730)
  (Sloper), [Winning American Mah Jongg Strategies](https://www.booksamillion.com/p/9780804842341) (Sandberg)
- St. Louis Jewish Light, "This Week in Mah Jongg", not read (the site refused):
  [Strategic thinking](https://stljewishlight.org/?p=219334),
  [Game strategy, part 1](https://stljewishlight.org/?p=220143),
  [Mid- and end-game](https://stljewishlight.org/?p=222456),
  [Reading opponents' hands and joker strategy](https://stljewishlight.org/?p=224158)
- A beginner class outline: [Oklahoma State arts centre](https://artscenter.okstate.edu/adult-classes/mahjong)

Cards and copyright
- [Copyright issues in America's fast-growing Mah Jongg craze (Lerner David)](https://www.lernerdavid.com/news-successes/unscripted/copyright-issues-in-america-s-fast-growing-mah-jongg-craze) —
  a short blog post from July 2026, not a ruling.
- [Mah-jongg cards (Sloper FAQ 7i)](https://sloperama.com/mjfaq/cards.html) — the other publishers' cards.

Other products
- [NMJL Online](https://apps.apple.com/us/app/nmjl-online/id6476651173),
  [Mahjong 4 Friends: suggested hands](https://mahjong4friends.com/pages/faqs/american/suggested_hands/),
  [American Mahjong Practice](https://apps.apple.com/us/app/id1458051621),
  [The Mahj App](https://apps.apple.com/app/id6756587053),
  [Maylee](https://apps.apple.com/app/id6758261607),
  [Mahjong Efficiency Trainer](https://euophrys.itch.io/mahjong-efficiency-trainer)

Popularity
- [Mahjong thriving as players embrace community and connection (PBS)](https://pbs.org/newshour/show/mahjong-thriving-as-players-embrace-community-and-connection)
- [Why a century-old tile game is suddenly drawing younger players (NPR)](https://www.npr.org/2026/01/24/nx-s1-5678606/why-a-century-old-tile-game-is-suddenly-drawing-younger-players)
