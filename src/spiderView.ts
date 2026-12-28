// Spider screen. Interaction spec: docs/UX.md §4.
import { backHtml, cardHtml, RANK_LABEL } from './cards';
import * as daily from './daily';
import * as G from './spider';
import { record } from './log';
import * as store from './store';
import { button, confirmRestart, debugAction, icon, modal, onAction, redrawing, shell, square, stars } from './ui';

type Step = G.SMove | 'deal';
interface Save {
  seed: string;
  steps: Step[];
  hints?: number;
}

const GOAL = 'build eight runs from King down to Ace. A finished run is taken away. Clear all eight to win.';
const HELP = `<h2>Spider — how to play</h2>
<p><b>Goal:</b> ${GOAL}</p>
<ul>
<li><b>Tap a card</b> to move it (and any cards in order on top of it) onto a card one higher — a 7 goes on an 8. Or <b>drag</b> it there yourself.</li>
<li>If it could go to more than one place, the choices are marked <b>Here</b>: tap the one you want.</li>
<li>Any card or run may go into an empty column.</li>
<li><b>Deal</b> puts a new card on every column. Every column must have a card first.</li>
<li><b>Undo</b> takes back as many moves as you like. <b>Hint</b> suggests a move.</li>
</ul>
<p><b>The daily game</b> is the same for everyone, one a day. Its stars:</p>${daily.rules()}<p>A <b>practice game</b> (in the Menu) is dealt at random and does not count for the day. It waits beside the daily game until the day is over: going to one never loses the other.</p>`;

const SOLVED = 'Solved! Tap Menu to play it again, or for a practice game.';
const PRACTICE = 'spider.practice'; // a practice game has its own save: going to the daily game and back loses neither
let practising = false; // which of the two was on the screen: the debug bar, drawing the screen again, comes back to it

export function mountSpider(root: HTMLElement) {
  const dailySeed = () => 'spider:' + store.today();
  let seed = '';
  let steps: Step[] = [];
  let hints = 0; // asked for on this try: they decide the stars (daily.starsFor)
  let hintAt = -1; // the move a hint was last counted at: asking twice about one position is one hint
  let states: G.Spider[] = []; // states[k] = position after k steps
  let sel: { c: number; i: number; to: Map<number, number> } | null = null; // to: destination column → first card moved
  let hinted: Step | null = null;
  let shake: { c: number; i: number } | null = null;
  let status = '';
  let lost = false; // no useful move is left: said once, when it happens

  const cur = () => states[states.length - 1];
  /** What this try stands to earn, shown beside the moves: a lost game keeps one star. */
  const earning = () => (lost ? 1 : daily.starsFor(hints));
  /** No card can move and none can be dealt. */
  const dead = (s: G.Spider) => !G.won(s) && !G.canDeal(s) && !s.cols.some((col, c) => col.some((_, i) => G.targets(s, c, i).length));
  /** The hint has nothing left to suggest — no move that gets anywhere, and nothing to deal: the game is as good as lost.
   *  Worked out after every move. (Spider has no solver: this is the hint's judgement, not a proof.) */
  const hopeless = (s: G.Spider) => !G.won(s) && (dead(s) || G.hint(s, new Set(states.map(G.key))) === null);
  const LOST = 'No useful moves left — tap Undo to go back, or start again.';
  const isDaily = () => seed.startsWith('spider:');
  const day = () => seed.split(':')[1]; // a daily belongs to the date it was dealt for, even when finished after midnight
  const TAP = 'Tap a card to move it.';
  // Phones fold the middle of every run of cards in order into thin slivers (style.css .tuck), so long columns fit
  const fold = () => matchMedia('(max-width: 599px)').matches;
  /** A tap on a run with folded cards in it moves whichever part of the run fits where you send it. */
  const folded = (s: G.Spider, c: number, i: number) => fold() && i >= G.runStart(s.cols[c]) && G.folds(s.cols[c]).some((f, k) => f && k >= G.runStart(s.cols[c]));

  /** `used`: the hints so far, kept by Undo and by a game that is resumed; a deal begun again starts without any. */
  function start(newSeed: string, replay: Step[] = [], used = 0) {
    if (newSeed !== seed) record('deal', newSeed); // the seed is all it takes to set the same deal up again
    seed = newSeed;
    steps = [];
    hints = used;
    hintAt = -1;
    states = [seed === 'nearwin' ? G.nearWin() : G.deal(seed)];
    for (const st of replay) push(st);
    sel = hinted = shake = null;
    lost = hopeless(cur());
    status = G.won(cur()) ? SOLVED : lost ? LOST : TAP;
    persist();
    render();
  }
  function push(st: Step) {
    const next = st === 'deal' ? G.dealRow(cur()) : G.move(cur(), st.from, st.index, st.to);
    if (next === cur()) return;
    steps.push(st);
    states.push(next);
  }
  /** A practice game solved needs no save: there is nothing to come back to. (A debug position is never kept.) */
  function persist() {
    practising = !isDaily();
    if (isDaily()) store.save('spider', 'game', { seed, steps, hints } satisfies Save);
    else if (seed.startsWith('practice:')) store.save(PRACTICE, 'game', G.won(cur()) ? undefined : ({ seed, steps, hints } satisfies Save));
  }
  /** Today's practice game as it was left, if there is one. */
  const left = () => {
    const p = store.load<Save>(PRACTICE, 'game');
    return p && typeof p.seed === 'string' && p.seed.startsWith('practice:') && store.isToday(+p.seed.split(':')[1]) ? p : undefined;
  };
  /** A practice game: back into the one left under way, or else a new one. */
  function practice() {
    const p = left();
    try {
      start(p?.seed ?? 'practice:' + Date.now(), p?.steps, p?.hints);
    } catch {
      start('practice:' + Date.now()); // a damaged save must never leave a blank screen
    }
    if (lost) void noMoves();
  }
  /** Today's game, as it was left. */
  function today() {
    const d = store.load<Save>('spider', 'game');
    if (d?.seed?.startsWith?.('practice:') && !left()) store.save(PRACTICE, 'game', d); // saved by the earlier version, which kept one game: it is not lost
    try {
      start(dailySeed(), d?.seed === dailySeed() ? d.steps : [], d?.seed === dailySeed() ? d.hints : 0);
    } catch {
      start(dailySeed());
    }
  }

  function act(st: Step) {
    if (G.won(cur())) return;
    const before = cur().done;
    push(st);
    if (isDaily()) store.played('spider', day()); // from the first move the day counts for the streak
    sel = hinted = null;
    const s = cur();
    status = s.done > before ? `A full run, King down to Ace — taken away. ${s.done} of 8 done.` : st === 'deal' ? 'Ten new cards dealt. ' + TAP : TAP;
    if (G.won(s)) return win();
    const [was, over] = [lost, dead(s)];
    lost = hopeless(s);
    if (lost) status = over ? 'No moves left — tap Undo to go back, or start again.' : LOST;
    persist();
    render();
    if (over || (lost && !was)) void noMoves(); // said once, at the move that makes it so
  }

  async function noMoves() {
    const choice = await daily.lost('spider', isDaily() ? day() : undefined, dead(cur()) ? 'No moves left' : 'No useful moves left');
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
   *  result; or, where it was left with no move to make, the ways out of that. */
  async function welcome(): Promise<void> {
    if (lost) return noMoves();
    const at = G.won(cur()) ? 'solved' : steps.length ? 'begun' : 'fresh';
    const choice = await daily.welcome('spider', GOAL, day(), at, hints, !!left());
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
    const choice = await daily.won('spider', 'Solved!', 'You cleared all eight runs', isDaily() ? day() : undefined, cur().moves, hints);
    if (choice === 'home') location.hash = '#/';
    else if (choice === 'new') practice();
    else if (choice === 'again') start(seed === 'nearwin' ? dailySeed() : seed);
  }

  function nope(c: number, i: number, why: string) {
    shake = { c, i };
    status = why;
    sel = null;
    render();
    shake = null;
  }

  function tapCard(c: number, i: number) {
    const s = cur();
    const h = hinted;
    hinted = null;
    if (sel) {
      const from = sel;
      sel = null;
      const index = from.to.get(c);
      if (index !== undefined) return act({ from: from.c, index, to: c });
      status = TAP; // a tap anywhere else just puts the cards down again
      return render();
    }
    const r = s.cols[c][i].r;
    if (!s.cols[c][i].up) return nope(c, i, 'That card is face down. It turns over when the cards on top of it have moved away.');
    if (!G.canPickUp(s, c, i)) return nope(c, i, 'Only cards in order (like 8-7-6) can move together. Try a card lower down.');
    const whole = folded(s, c, i);
    if (h && h !== 'deal' && h.from === c && (h.index === i || (whole && h.index >= G.runStart(s.cols[c])))) return act(h); // following the hint: no "where to?" question
    const to = G.choices(s, c, i, whole);
    if (!to.size) {
      const higher = r === 13 ? '' : `${r === 7 ? 'an' : 'a'} ${RANK_LABEL[r + 1]}`;
      // a whole column gains nothing by moving to an empty column, so that is not offered (i === 0)
      const why = r === 13 ? (i ? 'A King can only move to an empty column.' : 'This King is already at the top of its column — it can stay.') : `The ${RANK_LABEL[r]} needs ${higher}${i ? ' or an empty column' : ''}.`;
      return nope(c, i, why);
    }
    if (to.size === 1) {
      const [[d, index]] = to;
      return act({ from: c, index, to: d });
    }
    sel = { c, i: Math.min(...to.values()), to };
    status = 'Where to? Tap a column marked “Here”.';
    render();
  }

  function showHint() {
    if (G.won(cur())) return;
    if (lost) return void noMoves(); // nothing to suggest: the ways out instead, and no hint is counted
    helped();
    sel = null;
    hinted = G.hint(cur(), new Set(states.map(G.key)));
    const s = cur();
    if (hinted === 'deal') status = 'Hint: nothing useful to move — deal new cards.';
    else if (!hinted) status = 'Hint: no useful move — try Undo.';
    else {
      const dest = s.cols[hinted.to];
      const filling = !dest.length && hinted.index > G.runStart(s.cols[hinted.from]); // a run is split only to make a deal possible
      status = `Hint: move the ${RANK_LABEL[s.cols[hinted.from][hinted.index].r]} ${dest.length ? 'onto the ' + RANK_LABEL[dest[dest.length - 1].r] : 'to the empty column'}${filling ? ' — every column needs a card before you can deal' : ''}.`;
    }
    render();
  }

  function render() {
    const s = cur();
    const selTargets = sel ? [...sel.to.keys()] : [];
    const h = hinted && hinted !== 'deal' ? hinted : null;
    const cols = s.cols
      .map((col, c) => {
        const target = selTargets.includes(c);
        const thin = fold() ? G.folds(col) : [];
        const cards = col
          .map((card, i) => {
            if (!card.up) return backHtml(shake && shake.c === c && shake.i === i ? 'shake' : '', `data-act="card" data-c="${c}" data-i="${i}"`);
            const cls = [
              sel && sel.c === c && i >= sel.i ? 'sel' : '',
              h && ((h.from === c && i >= h.index) || (h.to === c && i === col.length - 1)) ? 'hint' : '',
              shake && shake.c === c && shake.i === i ? 'shake' : '',
              thin[i] ? 'tuck' : '',
            ].join(' ');
            return cardHtml(card.r, 'S', `data-act="card" data-c="${c}" data-i="${i}"`, cls);
          })
          .join('');
        const slot = col.length ? '' : `<span class="slot ${h?.to === c ? 'hint' : ''}"></span>`;
        return `<div class="col ${target ? 'target' : ''}" data-act="col" data-c="${c}" data-testid="col${c}">${slot}${cards}${target ? `<button type="button" class="here" data-act="col" data-c="${c}">Here</button>` : ''}</div>`;
      })
      .join('');
    root.innerHTML = shell({
      title: 'Spider',
      sub: isDaily() ? `Daily game · ${store.niceDate(day(), 'short', false)}` : seed === 'nearwin' ? 'Debug position' : 'Practice game<span class="roomy"> · not counted for today</span>',
      tools: square('undo', icon('undo'), 'Undo', { disabled: !steps.length }) + square('hint', icon('hint'), 'Hint'),
      menu: [{ label: `${icon('restart')} Restart`, value: 'restart', disabled: !steps.length }, ...(isDaily() ? [{ label: 'Practice game', value: 'new' }] : [{ label: 'New practice game', value: 'fresh' }, { label: 'Daily game', value: 'daily' }])],
      debugTools: button('dbg-auto', 'Play the hint') + button('dbg-near', 'Almost solved'),
      body: `<div class="spider-top">
          <button type="button" class="pile ${hinted === 'deal' ? 'hint' : ''}" data-act="deal" data-testid="stock" ${s.stock.length ? '' : 'disabled'}>
            ${backHtml()}<span>${s.stock.length ? `Deal 10 cards<small>${s.stock.length / 10} deal${s.stock.length === 10 ? '' : 's'} left</small>` : 'No cards left'}</span>
          </button>
          <div class="score"><span data-testid="runs">Runs finished: <b>${s.done}</b> of 8</span><span class="try"><span data-testid="moves">Moves: <b>${s.moves}</b></span>${isDaily() ? `<span class="stars" data-testid="stars" aria-label="Stars for this try so far: ${earning()} of 3">${stars(earning())}</span>` : ''}</span></div>
        </div>
        <p class="status" role="status" data-testid="status">${status}</p>
        <div class="spider" data-act="felt"><div class="cols">${cols}</div></div>`,
    });
    fit();
    draggable();
  }

  /** Squeeze long columns so the whole table fits on screen without scrolling. */
  function fit() {
    const area = root.querySelector<HTMLElement>('.spider')!;
    const grid = area.querySelector<HTMLElement>('.cols')!;
    const two = fold(); // phone held upright: two rows of five (style.css)
    const total = window.innerHeight - area.getBoundingClientRect().top - 12 - (two ? 10 : 0); // 10 = the row gap
    const mark = sel ? 48 : 0; // the "Here" markers go under the columns
    const least = two ? 16 : 20; // the thinnest strip a squeezed card gets
    const cols = [...area.querySelectorAll<HTMLElement>('.col')].map(col => {
      const cards = [...col.querySelectorAll<HTMLElement>('.card')];
      const ch = cards[0]?.offsetHeight ?? 0;
      const [up, dn, tk] = [Math.max(30, ch * 0.3), two ? 6 : Math.max(6, ch * 0.1), 3]; // same numbers as --up/--dn/--tk in style.css
      const downs = cards.filter(x => x.classList.contains('back')).length;
      const tucks = cards.filter(x => x.classList.contains('tuck')).length;
      const ups = cards.length - downs - tucks;
      const fixed = downs * dn + tucks * tk + ch;
      return { col, ups, fixed, up, need: (strip: number) => fixed + Math.max(0, ups - 1) * strip + mark };
    });
    let rooms = [total];
    if (two) {
      // equal rows while both fit; a row that cannot fit even squeezed borrows what the other row does not use
      const half = total / 2;
      const [t, b] = [cols.slice(0, 5), cols.slice(5)].map(r => Math.max(0, ...r.map(c => c.need(least))));
      const top = t > half && b < half ? Math.min(t, total - b) : b > half && t < half ? Math.max(total - b, t) : half;
      rooms = [top, total - top];
      grid.style.gridTemplateRows = `minmax(${top}px, auto) minmax(${total - top}px, auto)`;
    }
    cols.forEach((c, k) => {
      const room = rooms[two && k >= 5 ? 1 : 0] - mark;
      if (c.ups > 1 && c.need(c.up) - mark > room) c.col.style.setProperty('--up', Math.max(least, (room - c.fixed) / (c.ups - 1)) + 'px');
    });
  }

  // ---------- dragging: the same moves as a tap, for those who would rather carry the card (docs/UX.md §4) ----------
  // `to`: destination column → first card moved, as for a tap; `cards`: what is being carried, once the pointer has gone far enough
  let drag: { id: number; x: number; y: number; c: number; i: number; to: Map<number, number>; cards?: HTMLElement[] } | null = null;
  /** The column under a point. Anywhere below its top counts, so a short column is as easy to hit as a long one. */
  const colAt = (x: number, y: number) =>
    [...root.querySelectorAll<HTMLElement>('.col')].findLast(col => {
      const r = col.getBoundingClientRect();
      return x >= r.left && x <= r.right && y >= r.top;
    });
  /** The table just drawn listens for a card being carried. Nothing is drawn again until the card is let go. */
  function draggable() {
    const area = root.querySelector<HTMLElement>('.spider')!;
    area.onpointerdown = e => {
      const card = (e.target as HTMLElement).closest<HTMLElement>('.col .card');
      const [s, c, i] = [cur(), +(card?.dataset.c ?? -1), +(card?.dataset.i ?? -1)];
      drag = e.isPrimary && e.button === 0 && G.canPickUp(s, c, i) ? { id: e.pointerId, x: e.clientX, y: e.clientY, c, i, to: G.choices(s, c, i, folded(s, c, i)) } : null;
    };
    area.onpointermove = e => {
      const d = drag;
      if (!d || e.pointerId !== d.id) return;
      const [dx, dy] = [e.clientX - d.x, e.clientY - d.y];
      if (!d.cards) {
        if (Math.hypot(dx, dy) < 8) return; // less than that is a tap by an unsteady hand
        area.setPointerCapture(e.pointerId); // the cards keep following outside the table; let go there, they go back
        sel = null; // a choice of places on offer gives way: where the cards are put down decides
        area.querySelectorAll('.here').forEach(x => x.remove());
        area.querySelectorAll('.target, .sel').forEach(x => x.classList.remove('target', 'sel'));
        d.cards = [...area.querySelectorAll<HTMLElement>(`[data-testid="col${d.c}"] .card`)].slice(Math.min(d.i, ...d.to.values()));
        for (const x of d.cards) x.classList.add('drag');
        for (const to of d.to.keys()) area.querySelector(`[data-testid="col${to}"]`)!.classList.add('target');
      }
      for (const x of d.cards) x.style.transform = `translate(${dx}px, ${dy}px)`;
    };
    area.onpointerup = area.onpointercancel = e => {
      const d = drag;
      if (!d || e.pointerId !== d.id) return;
      drag = null;
      if (!d.cards) return; // carried nowhere: the click that follows is an ordinary tap
      // (no click follows a drag: the card the pointer went down on is gone once the table is drawn again, as it is on every path below)
      const box = d.cards[0].getBoundingClientRect();
      const to = e.type === 'pointerup' ? +(colAt(box.left + box.width / 2, e.clientY)?.dataset.c ?? -1) : -1;
      const index = d.to.get(to);
      if (index !== undefined) act({ from: d.c, index, to });
      else if (to === d.c && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 30) tapCard(d.c, d.i); // a tap that slipped a little is still a tap
      else render(); // put down anywhere else, the cards are back where they were: nothing is lost
    };
  }

  onAction(root, async (a, el) => {
    if (debugAction(a)) return;
    const s = cur();
    if (a === 'card') tapCard(+el.dataset.c!, +el.dataset.i!);
    else if (a === 'col' || a === 'felt') {
      const from = sel;
      sel = null;
      const index = a === 'col' ? from?.to.get(+el.dataset.c!) : undefined;
      if (from && index !== undefined) act({ from: from.c, index, to: +el.dataset.c! });
      else {
        if (from) status = TAP;
        render();
      }
    } else if (a === 'deal') {
      if (G.canDeal(s)) act('deal');
      else {
        status = 'Fill the empty column first: every column needs a card before you can deal.';
        render();
      }
    } else if (a === 'undo') undo();
    else if (a === 'hint') showHint();
    else if (a === 'restart') (await confirmRestart()) && start(seed);
    else if (a === 'new') practice(); // the daily game stays as it is, in its own save
    else if (a === 'daily') {
      today();
      if (G.won(cur()) || lost) void welcome(); // a game that is over is never just a table to look at
    } else if (a === 'fresh') {
      // one stray tap must not throw away a game in progress
      if (!steps.length || G.won(s) || (await confirmRestart('Start another practice game?', 'New practice game', 'The moves of this one will be cleared.'))) start('practice:' + Date.now());
    }
    else if (a === 'help') modal(HELP, [{ label: 'Got it', value: '', primary: true }]);
    else if (a === 'dbg-near') start('nearwin');
    else if (a === 'dbg-auto') {
      const h = G.hint(s, new Set(states.map(G.key)));
      helped();
      if (h) act(h);
      else showHint();
    }
  });
  window.onresize = render;

  // Arriving is arriving at today's game, with its dialog: the home screen promised it. A practice game left under way is one
  // tap from there. (Only the debug bar, drawing the screen again, comes back to whichever game was on it.)
  if (redrawing && practising && left()) practice();
  else today();
  if (!redrawing) void welcome();
}
