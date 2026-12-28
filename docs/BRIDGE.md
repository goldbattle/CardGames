# Bridge Coach — rules, lesson format, curriculum, verification

## 1. The rules of bridge, as the engine implements them

**Players and cards.** Four players sit North, East, South, West. North–South are partners against
East–West. A 52-card deck is dealt 13 each. Ranks high→low: A K Q J 10 9 8 7 6 5 4 3 2.
Turn order is always clockwise: N → E → S → W.

**The auction.** Starting with the *dealer*, each player in turn makes a **call**:

- a **bid** — a level 1–7 plus a strain. Strains rank ♣ < ♦ < ♥ < ♠ < NT. A bid must outrank the
  previous bid: a higher level, or the same level in a higher strain.
- **Pass**.
- **Double** (X) — only of the opponents' bid, when it is the last non-pass call.
- **Redouble** (XX) — only of the opponents' double of your side's bid, when it is the last non-pass call.

The auction ends when three passes in a row follow a bid. The last bid is the **contract**. A bid of
level *n* is a promise to win *6 + n* of the 13 tricks with that strain as trumps (NT = no trumps).
The **declarer** is the member of the winning side who *first* named the contract's strain;
declarer's partner is the **dummy**.

**The play.** The player on declarer's left makes the **opening lead**. Then dummy's cards are laid
face up and declarer chooses the cards from both hands. A **trick** is four cards, one from each
hand, clockwise from the leader. You **must follow suit** if you can; if you can't you may play
anything (a trump "ruffs", any other card is a discard). The trick is won by the highest trump in
it, or if there are none by the highest card of the suit led. The winner leads to the next trick.

**Result.** Declarer's side needs 6 + level tricks to **make** the contract; otherwise it is
**down** by the shortfall. Game contracts: 3NT (9 tricks), 4♥ / 4♠ (10), 5♣ / 5♦ (11).
The app does not keep a points score; a lesson ends with "made" or "down N".

**Hand evaluation used by the Coach.** High-card points (HCP): A = 4, K = 3, Q = 2, J = 1
(40 in the deck). *Balanced* = no void, no singleton, at most one doubleton (4-3-3-3, 4-4-3-2, 5-3-3-2).

**Bidding system for lesson auctions: basic Standard American.** Lessons use only these agreements
unless the lesson is *about* something else and explains it:

| Call | Meaning |
|---|---|
| Opening 1♥ / 1♠ | 12–21 points, five or more cards in the suit |
| Opening 1♣ / 1♦ | 12–21 points, no five-card major; longer minor (3+ cards) |
| Opening 1NT | 15–17 HCP, balanced |
| Opening 2NT | 20–21 HCP, balanced |
| 1NT – 2NT / 3NT | invitational 8–9 HCP / to play, 10–15 HCP, no interest in a major |
| 1♥ – 2♥, 1♠ – 2♠ | 6–9 points, three or more trumps |
| 1♥ – 3♥, 1♠ – 3♠ | invitational, 10–12 points, four trumps (usually) |
| New suit by responder at the one level | 6+ points, four or more cards, forcing for one round |
| 1NT response to one of a suit | 6–10 points, no fit, nothing to bid at the one level |
| 1♥ – 2♥ – 3♥ (opener raises again) | invitational, about 16–18: "bid game with the top of your 6–9" |
| 1♣/1♦ – 1♥/1♠ – 2♥/2♠ (opener raises responder) | four-card support, minimum opening (about 12–14) |
| 1 of a suit – 1 of a suit – 1NT (opener's rebid) | balanced minimum, 12–14 |
| Target for game | about 25 combined points for 3NT / 4♥ / 4♠ |
| Long trumps | once partner has raised, a strong six-card suit counts about 2 extra points (so 17 + six good spades may bid game over a single raise) |
| Minimum opening | "about 12–14" wherever a lesson says it |

Keep auctions short and natural (most lessons: `1NT – 3NT` or `1♠ – 2♠ – 4♠` style). No
conventions (Stayman, transfers, Blackwood…) in the first lesson set.

## 2. Lesson file format (`src/bridge/lessons/<id>.ts`)

The player is **always South**. If South declares, the player also plays dummy (North). In defence
lessons East or West declares and the other is dummy. North may be declarer only in bidding-only
lessons (no `play`), e.g. when South raises the suit partner opened.

```ts
import type { Lesson } from '../types';
export default {
  id: 'count-winners',                 // = file name
  title: 'Count your winners',
  category: 'Declarer play',           // 'Declarer play' | 'Defence' | 'Bidding'
  level: 1,                            // 1 beginner, 2 improver, 3 intermediate
  idea: 'In no-trumps, count the tricks you can take right now before you play a card.',
  dealer: 'S',
  hands: {                             // spades.hearts.diamonds.clubs, T = ten, empty = void
    N: 'K64.A92.9873.A85', E: '…', S: '…', W: '…',
  },
  intro: 'Coach\'s opening message.',
  auction: [                           // in order, starting with the dealer
    { call: '1N', say: 'prompt shown before South chooses', why: 'shown after', hint: 'nudge',
      wrong: { '1S': 'specific reply to a tempting wrong call' } },
    'P',
    { call: '3N', say: 'Coach explains partner\'s bid.' },
    'P', 'P', 'P',
  ],
  play: [                              // 13 tricks, 4 cards each, in the order played
    ['CK', { c: 'CA', say: '…', hint: '…', why: '…', wrong: { C5: '…' } }, 'C4', 'C2'],
    …
  ],
  autoFrom: 8,                         // optional: from trick 8 on the hand plays itself
  summary: 'Coach\'s closing message.',
} satisfies Lesson;
```

**Notation.** Calls: `P`, `X`, `XX`, or level + strain letter `C D H S N` (`1N`, `4S`). Cards: suit
letter + rank (`SA`, `HT`, `D2`).

**Step fields** (an auction entry or a card can be a plain string, or an object with):

| Field | On whose action | Shown |
|---|---|---|
| `say` | anyone | by Coach **before** the action. On South's own action it is the prompt/teaching. |
| `why` | anyone | by Coach **after** the action. |
| `hint` | player's actions only | first tap on Hint. (Second tap reveals the answer automatically. Without a `hint` the first tap reveals it. A revealed answer always counts against the stars.) |
| `wrong` | player's actions only | reply when the player picks that specific wrong call/card. Other wrong picks get a generic "not that one". |
| `ask` | anyone | a multiple-choice question asked before the action: `{ q, options: [2–4 strings], answer: index, explain }` |
| `exact` | player's cards only | `true` = accept only this exact card (use when the *choice of spot card* is the point, e.g. a signal). |

"Player's actions" = South's calls, South's cards, and North's cards when South is declarer.

**Equivalent cards are accepted automatically.** If the player picks a different card from the same
hand and substituting it for the scripted one leaves every one of the 13 tricks legal and won by
the same seat, it is accepted and the script silently swaps the two cards. So "any small club" just
works; authors do not list alternatives. A card is never accepted this way if the author wrote a
`wrong` reply for it, or marked either of the two cards `exact`.

After such a swap the app also swaps the two **card names** in everything Coach says from then on
("our ♦8" becomes "our ♦5" if the player kept the five), and `wrong` keys follow the swap. This
only works for cards written as symbol + rank (`♦8`). A rank written as a word ("the jack") is not
swapped — so do not name a card in words if another card is accepted in its place.
A listed holding ("♥K Q 5", "♠K-Q-J") is left as written: it names the same cards either way.
When a lesson is resumed after a reload, the player's swaps are re-made one at a time as the record
is rebuilt, so every earlier message names the cards it named when it was first shown.
The swap test only looks at the *scripted* defence; the checker (§4, rule 7) proves it against the
best defence, and tells you to add `exact: true` where an accepted card is really a losing play.

**Text markup** in `intro / say / why / hint / wrong / ask / summary`: `**bold**`, blank line = new
bubble paragraph, suit symbols typed directly (♠ ♥ ♦ ♣ — the app colours them), ranks written
`A K Q J 10 9 …` ("the ♦10", never "♦T").

## 3. Writing style (Coach's voice)

- Short. One idea per message, ≤ 60 words. A beginner reads every word; make each one count.
- Plain words; define a bridge term the first time it appears in a lesson ("a **finesse** — trying
  to win a trick with a card that isn't the highest").
- Say "we" and "our"; partner is "partner" or "dummy"; opponents are "West" and "East".
- Always teach the *reason*, then the action: count → plan → play.
- Every lesson has exactly one main idea (`idea`), stated in the intro, used at the key moment,
  and repeated in the summary.
- Put the thinking **before** the key card (`say`), and confirm **after** it (`why`).
- Give a `hint` on every decision that is not completely routine, and `wrong` replies for the one
  or two mistakes a beginner would actually make.
- One or two `ask` questions per lesson at the moments where counting matters
  ("How many tricks can we take right now?").
- Never state a number you have not checked against the fact sheet (points, winners, losers,
  cards outstanding, who holds what).
- Friendly, a little dry humour is welcome, never sarcastic about mistakes.
- All hands and all text must be original. Do not reproduce hands or wording from books or sites.

**Rules added after the first expert review** (every one of these was a real finding):

- **Timing.** `why` appears immediately after its own card — *before* the next player plays. Never
  describe in a `why` what a later player does to the same trick; put comments about the trick's
  outcome on the trick's last card.
- **No hidden information as fact.** The player sees only South and dummy. Coach may *infer*
  ("West led the queen, so West should have the jack too") or openly peek ("A peek at the cards we
  cannot see: …"), but must not state an unseen holding as plain fact — and that includes `wrong`
  replies ("East has four" is not something the player can know).
- **Partner's points come from partner's bid.** Do not say "partner has 12 points" before partner
  has bid or dummy is down. Explain what the bid *shows* in the `why` after it.
- **Define on first use, every lesson**: game (a contract that earns a big bonus: 3NT, 4♥, 4♠…),
  major suit (spades, hearts), honours (A K Q J 10), cash (simply play off a winner), stopper,
  entry, trumps, and the lesson's own theme word. Lessons are played in any order.
- **Do not over-generalise.** If the advice has a well-known limit a beginner will hit next week
  (top of a sequence needs three touching cards; "third hand high" means only as high as needed),
  say so in one sentence.
- **Say why the wrong play is wrong** in a `wrong` reply — the actual mechanism, not "let's not be
  clever". Every alternative the fact sheet marks FAILS at a point where a beginner might try it
  deserves a reply.
- **Ranges that do not overlap**: single raise 6–9, limit raise 10–12.

## 4. Verification (nobody on this project is a bridge expert, so the machine checks everything it can)

`npm run unit` runs `tests/lessons.test.ts` over every lesson:

1. **Deal**: 4 × 13 cards, all 52 distinct.
2. **Auction**: starts with the dealer, every call legal, ends with three passes after a bid,
   declarer is not North if the hand is played.
3. **Play**: 13 tricks × 4 cards; the opening lead comes from declarer's left; every card is in the
   hand of the seat whose turn it is; everyone follows suit when able; each trick's winner leads the next.
4. **Result**: `Declarer play` lessons must make the contract with the scripted play; `Defence`
   lessons must defeat it.
5. **Double-dummy soundness** (Bo Haglund's DDS solver — the one that also plays the other hands when a lesson's hand is played out, `src/bridge/robot.ts`): at *every* card
   played by the player's side, the scripted card still reaches the goal against perfect play by
   the other side. The lesson line therefore never relies on an opponent's mistake after the
   opening lead.
6. **Step hygiene**: `hint / wrong / exact` only on the player's actions; `wrong` keys are legal
   alternatives that are not the answer and not an accepted equivalent; questions have 2–4 options
   and a valid answer.
7. **Accepted cards are sound too**: for every card the app would accept as an equivalent, the
   swapped line is replayed and every card of the player's side must still reach the goal against
   perfect play, until both swapped cards have been played. Swaps are proved one at a time. The app
   also accepts a second swap on top of a first; all 824 such pairs in the 20 lessons were proved
   sound once by an independent review (December 2026), but the checker does not repeat that.
8. **Style a machine can check**: no Coach message over 60 words; "10", never "T".

`npm run facts` writes `lesson-facts/<id>.txt` for every lesson: each hand with HCP and shape,
the double-dummy table, the play trick by trick with winners and running score, and — for every
decision the player makes — what each alternative card would lead to with perfect play
(`FAILS` / ok / accepted-as-equivalent). **Every number and every claim in a lesson's text must agree
with its fact sheet.** The key decision of a lesson should have at least one natural alternative
marked `FAILS`, otherwise the lesson is not demonstrating anything on this layout.

Then two independent review agents read each lesson against its fact sheet, as a bridge teacher
would: is the bidding standard, is the stated reasoning right, would the advice mislead a beginner,
does the defence make sense, is the hand a fair illustration of the idea.

## 5. Curriculum — first set (12 lessons; daily order is the order below)

| # | id | Category | Lvl | Idea |
|---|---|---|---|---|
| 1 | `count-winners` | Declarer play | 1 | In no-trumps count your sure tricks first; with enough, just take them. |
| 2 | `open-1nt` | Bidding | 1 | 15–17 balanced opens 1NT; partner adds the points and bids game with 25 together. |
| 3 | `build-tricks` | Declarer play | 1 | Short of tricks in NT? Knock out their ace **first**, while you still stop their suit. |
| 4 | `lead-top-of-sequence` | Defence | 1 | Against no-trumps lead the top of a sequence from your long suit and keep going. |
| 5 | `draw-trumps` | Declarer play | 1 | In a suit contract, draw the opponents' trumps before cashing side winners. |
| 6 | `finesse` | Declarer play | 1 | Lead *towards* the A-Q, not away from it. |
| 7 | `raise-partner` | Bidding | 1 | An eight-card major fit: raise partner, and use points to decide how high. |
| 8 | `third-hand-high` | Defence | 1 | Partner leads low, dummy plays low — third hand plays high, then returns the suit. |
| 9 | `ruff-in-dummy` | Declarer play | 2 | Trump your losers in dummy **before** drawing all the trumps. |
| 10 | `hold-up` | Declarer play | 2 | Hold up your ace to cut the defenders' communications. |
| 11 | `discard-loser` | Declarer play | 2 | Throw a loser on dummy's spare winner before you give up the lead. |
| 12 | `unblock` | Declarer play | 2 | Play the high cards from the short hand first. |

### Second set (8 lessons, following on in the daily order)

| # | id | Category | Lvl | Idea |
|---|---|---|---|---|
| 13 | `support-partner` | Bidding | 1 | With three or more cards in the major partner opened, raise it — points choose the level. |
| 14 | `lead-towards-honours` | Declarer play | 1 | Lead **towards** your high cards, so the defender with the ace must play first. |
| 15 | `second-hand-low` | Defence | 1 | Playing second to a low card, play low — keep your honour to capture one of theirs. |
| 16 | `duck-a-round` | Declarer play | 2 | When dummy's long suit is the only way in, lose a round early and keep the top cards. |
| 17 | `respond-new-suit` | Bidding | 1 | No fit yet? Show a four-card major at the one level — a new suit by responder is forcing. |
| 18 | `set-up-long-suit` | Declarer play | 2 | Ruff dummy's long suit until its small cards are winners; keep dummy's trumps as entries. |
| 19 | `cover-an-honour` | Defence | 2 | Cover a led queen or jack with the next honour above it — it promotes a smaller card. |
| 20 | `safe-hand` | Declarer play | 3 | If you must lose the lead, lose it to the defender who cannot hurt you. |

Later sets (not built yet): opening leads against suits, Stayman, transfers,
counting the defenders' hands, safety plays, end-plays.

## 6. Ideas, to-dos and resources (web research, 2026-12-27)

Nothing here is built or checked yet. Every lesson idea still goes through §4 (fact sheet, a `FAILS`
alternative, two independent reviews) before it ships. Rules of thumb marked *(verify)* came from
club handouts or blogs, not a reference text.

### Lesson ideas not yet in the curriculum

- [ ] **Count your losers** (suit contracts): the partner of `count-winners`. Count the losers in the long trump hand, then pick which ones ruffing, discarding or a finesse will get rid of.
- [ ] **Plan before trick one**: a short question step (as in `count-winners`) asking *which technique* before the first card is played. Bridge Master's deals do not tell you the technique, so spotting it is the skill.
- [ ] **When to finesse for a queen**: "eight ever, nine never". With eight cards between the two hands, finesse; with nine, play for the drop *(verify with the solver on the actual layout)*.
- [ ] **Finesse into the safe hand**: when a finesse can go either way, take it so that losing it puts the safe defender on lead (this follows on from `safe-hand`).
- [ ] **Hold up: when not to**: a hand where holding up loses, because a second suit is open or the hold-up costs a trick. Pairs with `hold-up`.
- [ ] **Entries**: keep a way across to the hand with the winners. Pairs with `unblock` and `duck-a-round`.
- [ ] **Third hand only as high as needed**: with K-Q-x, play the queen, not the king. A follow-up to `third-hand-high`.
- [ ] **Signals: attitude and count**: a high card says "I like this suit" and a low card says "try something else". For count, high-low shows an even number of cards and low-high an odd number. Defence, level 2.
- [ ] **Cover an honour: the exceptions**: a follow-up to `cover-an-honour`.
- [ ] Already on the "later sets" list: opening leads against suit contracts, Stayman, transfers, counting the defenders' hands, safety plays, end-plays.

### Daily format and rewards

- [ ] **Daily "make the contract" puzzle**: after the lesson, one extra declarer problem on a hand built to test the same technique. Bridge Master and Bridge Exercises Plus both run on this kind of problem; BBO's Daily Challenge gives 8 new deals a day.
- [ ] **Five difficulty levels**, as Bridge Master has. Our `Lvl` column (1–3) could grow to 5 and the home screen could show the player's level.
- [ ] **Star for planning**: ★★★ already needs no mistakes. Consider saying in the summary when the planning question was answered right first time. The first play-tester answered 8 before 9 (`logs/daily-deal-log-2026-12-28.txt`).
- [ ] **Explain a wrong card**: "Not that card" says nothing about why. The tester played ♣K when it was time for spades and ♣2 instead of ♣A (same log). Give the reason after a wrong card, or after the second one.
- [ ] **Shareable result line** (as Wordle does): `Bridge Coach #361 ★★☆ — 3NT made`, with no hand details, so nothing about the deal is given away.

### Resources

- BBO **Bridge Master**: 5 levels of declarer-play deals, each with a full explanation; free with a BBO account — <https://bridge.com/en/?p=4661>, <https://news.bridgebase.com/?p=19875>
- Wikipedia, **list of play techniques**, a checklist for future lessons — <https://www.wikipedia.org/wiki/List_of_play_techniques_(bridge)>
- Wikibooks, **Bridge / Playing techniques** — <https://en.wikibooks.org/wiki/Bridge/Playing_Techniques>
- Bridgeworld, **Lesson 8: planning a no-trump contract** — <https://bridgeworld.com/pages/learn/elementary/lesson8.html>
- ACBL, **hold up or win the trick?** — <https://acbl.org/?p=14915>; Bridge Bites #24, hold-up play — <https://cdn.acbl.org/interactivebites/OLB024HoldupPlay.htm>
- ACBL lesson library — <https://www.acbl.org/cg-lessons/>
- Georgia Tech club pages on finesses and defender play — <https://bridgeclub.gtorg.gatech.edu/Class/Lessons/Finess.html>, <https://bridgeclub.gtorg.gatech.edu/Class/Lessons/DefenderPlay.html>
- Larry Cohen on second-hand and third-hand play — <https://larryco.com/bridge-articles/defense-2nd-hand-play>, <https://www.larryco.com/bridge-articles/defense-3rd-hand-play>
- Richard Pavlicek's lessons — <https://rpbridge.net/4n00.htm>
- Apps to compare against: Tricky Bridge, Audrey Grant's Better Bridge (daily column), Bridge Exercises Plus — <https://apps.apple.com/app/id1437652160>, <https://apps.apple.com/us/app/id545681248>, <https://apps.apple.com/app/id924914168>
