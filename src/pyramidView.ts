// Pyramid screen. Interaction spec: docs/UX.md §5.
import { cardHtml, RANK_LABEL } from './cards';
import * as daily from './daily';
import * as G from './pyramid';
import { record } from './log';
import * as store from './store';
import { button, confirmRestart, debugAction, icon, modal, onAction, redrawing, shell, square, stars } from './ui';

interface Save {
  seed: string;
  steps: G.PMove[];
  hints?: number;
}

const GOAL = 'clear the pyramid by removing pairs of cards that add up to <b>13</b>. A King goes on its own.';
const HELP = `<h2>Pyramid — how to play</h2>
<p><b>Goal:</b> clear the pyramid by removing pairs of cards that add up to <b>13</b>.</p>
<ul>
<li>Ace = 1, Jack = 11, Queen = 12. So: A+Q, 2+J, 3+10, 4+9, 5+8, 6+7.</li>
<li>A <b>King</b> is 13 on its own — just tap it.</li>
<li>You can only use cards with nothing lying on top of them, plus the two cards below the pyramid.</li>
<li><b>Tap one card, then its partner.</b></li>
<li><b>Next card</b> turns up a new card. You may go through the pile three times.</li>
<li>Cards left in the pile don't matter — only the pyramid has to go.</li>
<li><b>Undo</b> takes back as many moves as you like. <b>Hint</b> shows a move that keeps the game winnable. Every deal can be won.</li>
</ul>
<p><b>The daily game</b> is the same for everyone, one a day. Its stars:</p>${daily.rules()}<p>A <b>practice game</b> (in the Menu) is dealt at random and does not count for the day. It waits beside the daily game until the day is over: going to one never loses the other.</p>`;

const name = (card: number) => RANK_LABEL[G.value(card)];
const PRACTICE = 'pyramid.practice'; // a practice game has its own save: going to the daily game and back loses neither
let practising = false; // which of the two was on the screen: the debug bar, drawing the screen again, comes back to it

export function mountPyramid(root: HTMLElement) {
  let seed = '';
  let steps: G.PMove[] = [];
  let hints = 0; // asked for on this try: they decide the stars (daily.starsFor)
  let hintAt = -1; // the move a hint was last counted at: asking twice about one position is one hint
  let states: G.Pyramid[] = [];
  let sel: G.Place | null = null;
  let hinted: G.PMove | null = null;
  let shake: G.Place | null = null;
  let status = '';
  let lost = false; // the position cannot be won any more: said once, when it happens

  const cur = () => states[states.length - 1];
  /** What this try stands to earn, shown beside the moves: a lost game keeps one star. */
  const earning = () => (lost ? 1 : daily.starsFor(hints));
  /** Worked out after every move, so a game that cannot be won is not played on in vain. `undefined` (the search ran out of
   *  budget) counts as still open. */
  const hopeless = (s: G.Pyramid) => !G.won(s) && (G.stuck(s) || G.solve(s) === null);
  const isDaily = () => seed.startsWith('pyramid:');
  const day = () => seed.split(':')[1]; // a daily belongs to the date it was dealt for, even when finished after midnight
  const SOLVED = 'Solved! Tap Menu to play it again, or for a practice game.';
  const LOST = 'This game can’t be won any more — tap Undo to go back, or start again.';
  const START = 'Tap two cards that add up to 13. A King goes on its own.';

  /** `used`: the hints so far, kept by Undo and by a game that is resumed; a deal begun again starts without any. */
  function start(newSeed: string, replay: G.PMove[] = [], used = 0) {
    if (newSeed !== seed) record('deal', newSeed); // the seed is all it takes to set the same deal up again
    seed = newSeed;
    steps = [];
    hints = used;
    hintAt = -1;
    states = [G.deal(seed)];
    for (const m of replay) push(m);
    sel = hinted = shake = null;
    lost = hopeless(cur());
    status = G.won(cur()) ? SOLVED : lost ? LOST : START;
    persist();
    render();
  }
  function push(m: G.PMove) {
    const next = G.apply(cur(), m);
    if (next === cur()) return;
    steps.push(m);
    states.push(next);
  }
  /** A practice game solved needs no save: there is nothing to come back to. */
  function persist() {
    practising = !isDaily();
    if (isDaily()) store.save('pyramid', 'game', { seed, steps, hints } satisfies Save);
    else store.save(PRACTICE, 'game', G.won(cur()) ? undefined : ({ seed, steps, hints } satisfies Save));
  }
  const fresh = () => G.winnableSeed('practice:' + Date.now());
  /** Today's practice game as it was left, if there is one. */
  const left = () => {
    const p = store.load<Save>(PRACTICE, 'game');
    return p && typeof p.seed === 'string' && p.seed.startsWith('practice:') && store.isToday(+p.seed.split(':')[1]) ? p : undefined;
  };
  /** A practice game: back into the one left under way, or else a new one. */
  function practice() {
    const p = left();
    try {
      start(p?.seed ?? fresh(), p?.steps, p?.hints);
    } catch {
      start(fresh()); // a damaged save must never leave a blank screen
    }
    if (lost) void noMoves();
  }
  /** Today's game, as it was left (its saved seed also spares the search for the day's deal). */
  function today() {
    const d = store.load<Save>('pyramid', 'game');
    if (d?.seed?.startsWith?.('practice:') && !left()) store.save(PRACTICE, 'game', d); // saved by the earlier version, which kept one game: it is not lost
    try {
      if (d?.seed.startsWith(`pyramid:${store.today()}:`)) start(d.seed, d.steps, d.hints);
      else start(G.dailySeed(store.today()));
    } catch {
      start(G.dailySeed(store.today()));
    }
  }

  function act(m: G.PMove) {
    if (G.won(cur())) return;
    push(m);
    if (isDaily()) store.played('pyramid', day()); // from the first move the day counts for the streak
    sel = hinted = null;
    const s = cur();
    if (G.won(s)) return win();
    const [was, over] = [lost, G.stuck(s)];
    lost = hopeless(s);
    status = over ? 'No moves left — tap Undo to go back, or start again.' : lost ? LOST : START;
    persist();
    render();
    if (over || (lost && !was)) void noMoves();
  }

  async function noMoves() {
    const choice = await daily.lost('pyramid', isDaily() ? day() : undefined, G.stuck(cur()) ? 'No moves left' : 'This game can’t be won any more');
    if (choice === 'undo') undo();
    else if (choice === 'restart') start(seed);
    else if (choice === 'home') location.hash = '#/';
  }
  const undo = () => start(seed, steps.slice(0, -1), hints);
  /** Hint, or the debug bar playing for the player: counted once for each position. */
  function helped() {
    if (hintAt !== steps.length) hints++;
    hintAt = steps.length;
    persist(); // at once: closing the app must not give the star back
  }

  /** Arriving at the daily game: the goal and how it is scored first — or, with the solved game on the table, the day's
   *  result; or, where it was left in a position that cannot be won, the ways out of that. */
  async function welcome(): Promise<void> {
    if (lost) return noMoves();
    const at = G.won(cur()) ? 'solved' : steps.length ? 'begun' : 'fresh';
    const choice = await daily.welcome('pyramid', GOAL, day(), at, hints, !!left());
    if (choice === 'help') {
      await modal(HELP, [{ label: 'Got it', value: '', primary: true }]);
      return welcome(); // back to where How to play was asked for
    }
    if (choice === 'again') start(seed);
    else if (choice === 'home') location.hash = '#/';
    else if (choice === 'new') practice();
  }

  async function win() {
    status = SOLVED;
    persist();
    render();
    const choice = await daily.won('pyramid', 'Pyramid cleared!', 'You cleared the pyramid', isDaily() ? day() : undefined, cur().moves, hints);
    if (choice === 'home') location.hash = '#/';
    else if (choice === 'new') practice();
    else if (choice === 'again') start(seed);
  }

  function tap(where: G.Place) {
    const s = cur();
    if (!(hinted && hinted !== 'draw' && (hinted.a === where || hinted.b === where))) hinted = null; // the partner stays marked
    const card = G.cardAt(s, where);
    if (card === null) {
      shake = where;
      status = 'That card is still covered by the cards below it.';
      sel = null;
    } else if (G.canRemove(s, where)) return act({ a: where });
    else if (sel === where) {
      sel = null;
      status = START;
    } else if (sel !== null && G.canRemove(s, sel, where)) return act({ a: sel, b: where });
    else {
      const prev = sel === null ? null : G.cardAt(s, sel);
      const need = RANK_LABEL[13 - G.value(card)];
      status =
        (prev === null ? '' : `${name(prev)} + ${name(card)} = ${G.value(prev) + G.value(card)}, not 13. `) +
        `${name(card)} selected — tap ${need === 'A' || need === '8' ? 'an' : 'a'} ${need} to make 13.`;
      sel = where;
    }
    render();
    shake = null;
  }

  function showHint() {
    if (G.won(cur())) return;
    helped();
    sel = null;
    const h = G.hint(cur());
    const m = h === 'lost' ? null : h.move;
    hinted = m;
    // the search has a budget; when it runs out, say so rather than pass a guess off as advice
    const lead = h !== 'lost' && !h.sure ? 'Not sure this can still be won. A possible move: ' : 'Hint: ';
    if (h === 'lost') status = 'Hint: this position can’t be won any more — tap Undo and try another way.';
    else if (m === null) status = 'Hint: no moves left — tap Undo or Restart.';
    else if (m === 'draw') status = lead + (cur().stock.length ? 'tap Next card.' : 'turn the pile over.');
    else {
      const [a, b] = [G.cardAt(cur(), m.a)!, m.b === undefined ? null : G.cardAt(cur(), m.b)];
      status = lead + (b === null ? 'remove the King.' : `${name(a)} + ${name(b)} = 13.`);
    }
    render();
  }

  function render() {
    const s = cur();
    const marks = (p: G.Place) =>
      [sel === p ? 'sel' : '', hinted && hinted !== 'draw' && (hinted.a === p || hinted.b === p) ? 'hint' : '', shake === p ? 'shake' : ''].join(' ');
    const pyramid = s.pyr
      .map((card, slot) => {
        if (card === null) return '';
        const row = G.rowOf(slot);
        const col = 7 - row + 2 * (slot - (row * (row + 1)) / 2);
        return cardHtml(
          G.value(card),
          G.suitOf(card),
          `data-act="tap" data-p="${slot}" style="grid-row:${row + 1}/span 2;grid-column:${col}/span 2;z-index:${row + 1}"`,
          (G.covered(s, slot) ? 'covered ' : '') + marks(slot),
        );
      })
      .join('');
    const pile = (p: 'stock' | 'waste', label: string) => {
      const card = G.cardAt(s, p);
      return `<div class="pilebox" data-testid="${p}"><small>${label}</small>${
        card === null ? '<span class="slot"></span>' : cardHtml(G.value(card), G.suitOf(card), `data-act="tap" data-p="${p}"`, marks(p))
      }</div>`;
    };
    const left = G.PASSES - s.pass;
    const drawLabel = s.stock.length ? 'Next card ▶' : left > 0 ? `Turn pile over (${left} left)` : 'Pile finished';
    root.innerHTML = shell({
      title: 'Pyramid',
      sub: isDaily() ? `Daily game · ${store.niceDate(day(), 'short', false)}` : 'Practice game<span class="roomy"> · not counted for today</span>',
      tools: square('undo', icon('undo'), 'Undo', { disabled: !steps.length }) + square('hint', icon('hint'), 'Hint'),
      menu: [{ label: `${icon('restart')} Restart`, value: 'restart', disabled: !steps.length }, ...(isDaily() ? [{ label: 'Practice game', value: 'new' }] : [{ label: 'New practice game', value: 'fresh' }, { label: 'Daily game', value: 'daily' }])],
      debugTools: button('dbg-auto', 'Play the hint') + button('dbg-solve', 'Solve it'),
      body: `<div class="pyramid-wrap">
          <div class="pyramid"><div class="pyr-grid" data-testid="pyramid">${pyramid || `<p class="cleared">🎉<br>Pyramid cleared<br>in ${s.moves} moves</p>`}</div></div>
          <div class="pyr-side">
            <div class="piles">
              ${pile('stock', `Pile (${s.stock.length})`)}
              ${pile('waste', 'Put aside')}
              ${button('draw', drawLabel, { cls: 'primary ' + (hinted === 'draw' ? 'hint' : ''), disabled: !G.canDraw(s) })}
            </div>
            <div class="score"><span>Time through the pile: <b>${s.pass}</b> of ${G.PASSES}</span><span class="try"><span data-testid="moves">Moves: <b>${s.moves}</b></span>${isDaily() ? `<span class="stars" data-testid="stars" aria-label="Stars for this try so far: ${earning()} of 3">${stars(earning())}</span>` : ''}</span></div>
            <p class="status" role="status" data-testid="status">${status}</p>
          </div>
        </div>`,
    });
  }

  onAction(root, async (a, el) => {
    if (debugAction(a)) return;
    if (a === 'tap') tap(el.dataset.p === 'stock' || el.dataset.p === 'waste' ? el.dataset.p : +el.dataset.p!);
    else if (a === 'draw') act('draw');
    else if (a === 'undo') undo();
    else if (a === 'hint') showHint();
    else if (a === 'restart') (await confirmRestart()) && start(seed);
    else if (a === 'new') practice(); // the daily game stays as it is, in its own save
    else if (a === 'daily') {
      today();
      if (G.won(cur()) || lost) void welcome(); // a game that is over is never just a table to look at
    } else if (a === 'fresh') {
      // one stray tap must not throw away a game in progress
      if (!steps.length || G.won(cur()) || (await confirmRestart('Start another practice game?', 'New practice game', 'The moves of this one will be cleared.'))) start(fresh());
    }
    else if (a === 'help') modal(HELP, [{ label: 'Got it', value: '', primary: true }]);
    else if (a === 'dbg-auto' || a === 'dbg-solve') {
      const line = G.solve(cur()) ?? [];
      if (!line.length) return showHint();
      helped();
      for (const m of a === 'dbg-solve' ? line.slice(0, -1) : []) push(m);
      act(a === 'dbg-solve' ? line[line.length - 1] : line[0]);
    }
  });
  window.onresize = null;

  // Arriving is arriving at today's game, with its dialog: the home screen promised it. A practice game left under way is one
  // tap from there. (Only the debug bar, drawing the screen again, comes back to whichever game was on it.)
  if (redrawing && practising && left()) practice();
  else today();
  if (!redrawing) void welcome();
}
