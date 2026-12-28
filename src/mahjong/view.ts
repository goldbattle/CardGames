// Mahjong Coach (beta): three questions a day on American mahjong, asked and explained by Coach in one conversation.
// What it teaches and why: docs/MAHJONG.md. The screen: docs/UX.md §2.
import * as store from '../store';
import { button, chooseSpeed, debugAction, fmt, icon, modal, onAction, shell, speedItem, square, starRule, stars } from '../ui';
import { CARD, glyph, name, type Hand, type Tile } from './engine';
import { LESSONS, lessonQuestions, questions, type Question, type Row } from './puzzles';

const RULE = [[3, 'three right at the first try'], [2, 'two right at the first try'], [1, 'one right at the first try'], [0, 'none at the first try, or not finished']] as const;
const WORD: Record<string, string> = { B: 'Bam', C: 'Crak', D: 'Dot', N: 'North', E: 'East', W: 'West', S: 'South', G: 'Green', R: 'Red', 0: 'Soap', F: 'Flower', J: 'Joker' };
/** The colour a tile is drawn in: its suit's — and a dragon takes the colour of the suit it goes with. */
const shade = (t: Tile) => (t.length === 2 ? t[1] : ({ G: 'B', R: 'C', 0: 'D' } as Record<string, string>)[t] ?? t);
/** A tile: the big letter is the one the card prints for it, the word under it says which tile it is. */
export const tileHtml = (t: Tile) => `<span class="mt mt-${shade(t)}" role="img" aria-label="${name(t)}"><b>${glyph(t)}</b><small>${WORD[t.at(-1)!]}</small></span>`;
const lineHtml = (h: Hand) => h.groups.map(([t, n]) => `<span class="mt-${shade(t)}">${glyph(t).repeat(n)}</span>`).join(' ');
/** The hand you want as tiles, group by group: on the table where there is room (CSS shows it or the printed line). */
const handTiles = (h: Hand) => `<div class="mj-hand">${h.groups.map(([t, n]) => `<span class="mj-group">${tileHtml(t).repeat(n)}</span>`).join('')}</div>`;
const rowHtml = (r: Row, onTable = false) =>
  `<div class="mj-row"><small>${r.label}</small>${
    r.hand
      ? `${onTable ? handTiles(r.hand) : ''}<div class="mj-line">${lineHtml(r.hand)}</div><small>${CARD[r.hand.line].family}${r.hand.where ? ' · ' + r.hand.where : ''}</small>`
      : `<div class="mj-tiles">${r.tiles!.map(tileHtml).join('')}</div>`
  }</div>`;

/** An answer that names a line of the card stands on three lines: the family, the line itself unbroken, and what it means. */
const optionHtml = (o: string) => {
  const m = /^(.+?): ([A-Z0-9 ]+\b)[, (]*(.*?)\)?$/.exec(o);
  return m ? `<span class="mj-opt"><b>${m[1]}</b><span class="mj-line">${m[2]}</span>${m[3] ? `<small>${m[3]}</small>` : ''}</span>` : fmt(o);
};

const HELP = `<h2>American mahjong — the basics</h2>
<p><b>Mahjong Coach is new: a beta.</b> It asks three questions a day and explains each answer. It does not play a whole game yet.</p>
<ul>
<li><b>The tiles.</b> Three suits numbered 1 to 9: <b>Bams</b>, <b>Craks</b> and <b>Dots</b>. Four <b>winds</b>: North, East, West, South. Three <b>dragons</b>: Green goes with Bams, Red with Craks, Soap (the White Dragon) with Dots. There are four of each of these, and then eight <b>Flowers</b> and eight <b>Jokers</b>.</li>
<li><b>The card.</b> You win with 14 tiles that match one line of the card exactly: that is <b>Mah Jongg</b>. A line reads like <b>FF 2222 4444 6666</b>: two Flowers and four each of 2, 4 and 6. The big letter on a tile is the one the card prints for it: a number, N E W S, D for a dragon, F for a Flower.</li>
<li><b>What is free.</b> Each line is printed as one example, and the words under it say what you may choose: <b>any one suit</b> means all Bams, all Craks or all Dots. The colours here are the tiles’ own: green Bams, red Craks, blue Dots. (On a printed card the colours do not name a suit: they only show which groups share one.)</li>
<li><b>Groups.</b> Two of a tile is a pair, three a <b>pung</b>, four a <b>kong</b>.</li>
<li><b>Jokers</b> stand in for any tile in a group of three or more. Never in a pair.</li>
<li><b>Play.</b> You hold 13 tiles on your <b>rack</b>. On your turn you pick a tile and throw one. A thrown tile you need may be <b>called</b> if it completes a group of three or more, or if it is the last tile you need to win. A called group is laid face up.</li>
</ul>
<p><b>Our card.</b> These ten lines are this app’s own. They are not the yearly card of the National Mah Jongg League, but the kinds of hands are the same.</p>
<ul class="mj-card">${CARD.map(l => `<li><span class="mj-line">${lineHtml(l.sample)}</span><small>${l.family}${l.note ? ' · ' + l.note : ''}</small></li>`).join('')}</ul>
<p><b>A wrong answer</b> is struck out and you try again; Coach explains once you have it right. <b>Stars:</b> one for each question right at the first try. <b>Hint</b>, at the top next to Menu, gives a nudge and costs nothing; it is greyed out when there is nothing to hint.</p>${starRule(RULE)}<p>Today’s questions count for the day, and your best try is the one kept.</p>`;

interface Msg {
  who: 'coach' | 'you' | 'table';
  html: string;
  tid?: string; // data-testid
  q?: number; // Coach starts question q here: from then on its tiles are on the table
}
/** Where a row of a question's tiles lies on the table: the other players and the card at the top, what is
 *  thrown in the middle, your own tiles at the bottom (as Bridge Coach puts you at the bottom of its table). */
const zone = (r: Row) => (/^Your rack|must throw/i.test(r.label) ? 'me' : /thrown|throws/i.test(r.label) ? 'mid' : 'them');
const zoneHtml = (q: Question, z: 'them' | 'mid' | 'me') => `<div class="mj-zone mj-${z}">${q.rows.filter(r => zone(r) === z).map(r => rowHtml(r, true)).join('')}</div>`;
/** Per question, what happened in order: an answer tapped (its number), or -1 for the hint. A question is done when its right answer is in it. */
interface Save {
  trail: number[][];
}
const HINT = -1;

/** `id`: one of LESSONS, three questions of that kind; none: today's three. */
export function mountMahjong(root: HTMLElement, id?: string) {
  const lesson = LESSONS.find(l => l.id === id);
  const day = store.today(); // fixed for this sitting: questions finished after midnight count for the day they were started
  const today = 'mahjong:' + day;
  let seed = today;
  let qs: Question[] = [];
  let trail: number[][] = [];
  let open = 1; // how many questions Coach has asked
  let drawn = 0; // messages on screen at the last tap: newer ones pop in
  let shown = 0; // messages Coach has "typed" so far; the rest wait their turn (deliver)
  let timer = 0;
  let due = 0; // when the newest message has had its reading time
  let then: (() => void) | undefined; // what happens once Coach has finished talking

  const daily = () => seed === today;
  const done = (i: number) => !!trail[i]?.includes(qs[i].answer);
  const now = () => (k => (k < 0 ? qs.length : k))(qs.findIndex((_, i) => !done(i))); // the question being answered (qs.length when all are done)
  const over = () => now() === qs.length;
  /** A star for each question right at the first try; the hint is free. */
  const right = () => qs.filter((q, i) => trail[i]?.find(k => k !== HINT) === q.answer).length;
  const hinted = (i: number) => !!trail[i]?.includes(HINT);
  const keep = () => daily() && store.save('mahjong', seed, { trail } satisfies Save);

  function start(next: string, saved?: Save) {
    seed = next;
    qs = lesson ? lessonQuestions(lesson.id, seed) : questions(seed);
    trail = saved?.trail ?? [];
    open = Math.min(qs.length, now() + 1);
    drawn = 0;
    shown = saved?.trail.length ? Infinity : 0; // a day taken up again is shown as it was left; a fresh one is told
    due = 0;
    deliver();
  }

  // ---------- pace: Coach's messages come one at a time, each after the one before has had time to be read (as in Bridge Coach) ----------
  function deliver(next?: () => void) {
    clearTimeout(timer);
    if (next) then = next;
    const msgs = log();
    if (!store.pace() || shown > msgs.length) shown = msgs.length;
    while (shown < msgs.length && msgs[shown].who !== 'coach') shown++; // your answer and the tiles need no wait
    render();
    if (shown < msgs.length) {
      timer = window.setTimeout(
        () => {
          due = performance.now() + Math.max(1000, 55 * msgs[shown++].html.replace(/<[^>]*>/g, '').length) * store.pace(); // ~200 words a minute
          deliver();
        },
        Math.max(0, due - performance.now()) + 500 * store.pace(),
      );
      return;
    }
    const fn = then;
    then = undefined;
    fn?.();
  }
  /** A tap on the conversation: everything Coach is still to say is shown at once. */
  function hurry() {
    if (shown >= log().length) return;
    shown = Infinity;
    due = 0;
    deliver();
  }

  /** The whole conversation so far. The question being asked is not in it: it stands over its answers (render). */
  function log(): Msg[] {
    const out: Msg[] = [];
    const coach = (text: string) => out.push({ who: 'coach', html: fmt(text) });
    coach(
      lesson
        ? `**${lesson.title}${/[?.]$/.test(lesson.title) ? '' : '.'}** ${lesson.idea} Three questions on it.`
        : daily()
        ? 'Welcome to **Mahjong Coach**. It is new, a **beta**: three questions a day on American mahjong, each with a short explanation. New to the game? **Menu**, then **How to play**, shows the tiles and the card.'
        : 'Three practice questions. They do not count for the day.',
    );
    qs.slice(0, open).forEach((q, i) => {
      out.push({ who: 'coach', html: fmt(q.say), q: i }); // its tiles are on the table, not in the conversation
      coach(`**Question ${i + 1} of ${qs.length}.** ${q.q}`);
      if (i === now()) out[out.length - 1].tid = 'mj-q';
      let misses = 0;
      for (const k of trail[i] ?? []) {
        if (k === HINT) {
          coach('**Hint.** ' + q.hint);
          continue;
        }
        out.push({ who: 'you', html: fmt(q.options[k]) });
        if (k === q.answer) coach(`**Right.** ${q.why}`);
        else coach(++misses > 1 ? '**Not that one either.** Try again.' : `**Not quite.** Have another look and try again${hinted(i) ? '' : ' — or tap **Hint** at the top for a nudge'}.`);
      }
    });
    if (over()) out.push({ who: 'table', html: `<b>${right()} of ${qs.length} right</b> <span class="stars">${stars(right())}</span>` });
    return out;
  }

  /** All three are answered: the stars, as Bridge Coach, Spider and Pyramid end. */
  async function celebrate() {
    const mine = right();
    if (daily()) store.solved('mahjong', day, qs.length, mine); // the day keeps its best try
    if (lesson) store.setResult('mahjong.lesson', lesson.id, Math.max(mine, store.result('mahjong.lesson', lesson.id) ?? 0)); // as Bridge Coach's lessons, the best is kept
    const best = daily() ? store.stars('mahjong', day)! : 0;
    const a = await modal(
      `<h2>${mine === qs.length ? '🎉 ' : ''}Three questions done</h2><p class="stars big" data-testid="mj-stars">${stars(mine)}</p>${starRule(RULE, mine)}
        <p>${lesson ? 'Lessons do not count for the day. Your best stars for each lesson are kept.' : !daily() ? 'Practice questions do not count for the day.' : best > mine ? `Your best today is still ${stars(best)}.` : 'Play it again as often as you like: your best try is kept.'}</p>`,
      lesson
        ? [{ label: 'Play again', value: 'again' }, { label: 'All lessons', value: '#/mahjong/lessons' }, { label: 'Next lesson', value: nextLesson(), primary: true }]
        : [{ label: 'Play again', value: 'again' }, { label: 'Practice questions', value: 'practice' }, { label: 'Home', value: '#/', primary: true }],
      'welcome',
    );
    if (a.startsWith('#')) location.hash = a;
    else if (a) on(a);
  }

  /** Laid out as Bridge Coach: Coach's conversation (the question last), and a table with the tiles, the answers to tap, what to
   *  do, and your rack at the foot. Side by side on a wide screen, one column on a phone (style.css). */
  function render() {
    const all = log();
    const msgs = all.slice(0, shown);
    const typing = shown < all.length;
    const i = now();
    const asking = i < open && !typing; // question i has been put, and Coach has finished putting it
    const tried = trail[i] ?? [];
    const q = qs[msgs.findLast(m => m.q !== undefined)?.q ?? 0]; // the table changes when Coach starts the next question, not before
    const actions = typing || i < open
      ? ''
      : !over()
        ? button('next', 'Next question ▶', { cls: 'primary' })
        : lesson
          ? button('again', 'Play again') + '<a class="btn" href="#/mahjong/lessons">All lessons</a>' + `<a class="btn primary" href="${nextLesson()}">Next lesson</a>`
          : button('again', 'Play again') + button('practice', 'Practice questions') + '<a class="btn primary" href="#/">Home</a>';
    const status = typing ? 'Coach is typing…' : asking ? (tried.some(k => k !== HINT) ? 'Not that one: try another answer.' : 'Your turn: answer Coach’s question.') : over() ? 'All three done.' : 'Right! Tap Next question.';
    const sub = lesson ? `<span class="roomy">Lesson: </span>${lesson.title}` : // on a phone the title alone, as in Bridge Coach: the longest would not fit beside the buttons
      daily() ? 'Today’s three questions' : 'Practice questions';
    root.innerHTML = shell({
      title: 'Mahjong Coach <span class="beta">Beta</span>',
      sub,
      tools: square('hint', icon('hint'), 'Hint', { disabled: !asking || hinted(i) }), // as in Bridge Coach: greyed out when there is nothing to hint
      menu: [
        { label: `${icon('restart')} Restart`, value: 'restart', disabled: !trail.length },
        lesson ? { label: 'Today’s questions', value: '#/mahjong' } : daily() ? { label: 'Practice questions', value: 'practice' } : { label: 'Today’s questions', value: 'daily' },
        { label: 'All Mahjong lessons', value: '#/mahjong/lessons' },
        speedItem(),
      ],
      debugTools: button('dbg-next', 'Answer it for me'),
      body: `<div class="bridge mahjong" data-act="hurry">
        <aside class="chat">
          <div class="coach-head"><span class="avatar">🀄</span><span><b>Coach</b><small>${sub}</small></span></div>
          <div class="log" data-testid="mj-log">
            ${msgs.map((m, k) => `<div class="msg ${m.who} ${k >= drawn ? 'new' : ''}" ${m.tid ? `data-testid="${m.tid}"` : ''}>${m.html}</div>`).join('')}
            ${
              typing
                ? '<div class="msg typing" data-testid="typing"><i></i><i></i><i></i><small>tap to hurry</small></div>'
                : asking // answers to Coach's question are given in the chat, as in Bridge Coach; the table is for the tiles
                  ? `<div class="options" data-testid="mj-options">${qs[i].options.map((o, k) => button('option', optionHtml(o), { attrs: `data-k="${k}"`, cls: tried.includes(k) ? 'no' : '', disabled: tried.includes(k) })).join('')}</div>`
                  : ''
            }
          </div>
          <div class="chat-actions" data-testid="actions">${actions}</div>
        </aside>
        <section class="felt mj-felt" data-testid="mj-table">
          ${zoneHtml(q, 'them')}${zoneHtml(q, 'mid')}
          <div class="prompt"><p class="status" role="status" data-testid="status">${status}</p></div>
          ${zoneHtml(q, 'me')}
        </section>
      </div>`,
    });
    drawn = shown;
    // As Bridge Coach: newest at the bottom. In one column the page scrolls as one and the table is its last item; side by
    // side the conversation scrolls alone. When the answers wait, Coach's question is kept in view from its start.
    const page = root.querySelector<HTMLElement>('.bridge')!;
    page.scrollTop = page.scrollHeight;
    const box = root.querySelector<HTMLElement>('.log')!;
    const last = [...box.querySelectorAll<HTMLElement>('.coach')].at(-1);
    box.scrollTop = last ? last.offsetTop - box.offsetTop - 8 : box.scrollHeight;
    if (last && asking) page.scrollTop = Math.min(page.scrollTop, last.offsetTop - page.offsetTop - 8);
  }

  /** A wrong answer is struck out and Coach asks for another try; the explanation comes with the right one. */
  function answer(k: number) {
    const i = now();
    if (i >= open || trail[i]?.includes(k)) return;
    if (daily()) store.played('mahjong', day); // from the first answer the day counts for the streak
    (trail[i] ??= []).push(k);
    keep();
    due = 0; // a tap says the last message has been read
    deliver(over() ? () => void celebrate() : undefined);
  }

  const on = async (a: string, el?: HTMLElement) => {
    if (debugAction(a)) return;
    if (a === 'hurry') hurry();
    else if (a === 'option') answer(+el!.dataset.k!);
    else if (a === 'next' && now() === open && !over()) {
      open++;
      due = 0;
      deliver();
    } else if (a === 'hint' && now() < open && !hinted(now())) {
      (trail[now()] ??= []).push(HINT);
      due = 0;
      keep();
      deliver();
    } else if (a === 'again') {
      start(seed);
      keep();
    } else if (a === 'practice') start('practice:' + Date.now());
    else if (a === 'daily') resume();
    else if (a === 'help') void modal(HELP, [{ label: 'Got it', value: '', primary: true }]);
    else if (a === 'speed') {
      await chooseSpeed();
      render();
    } else if (a === 'restart') {
      const yes = await modal('<h2>Start these questions again?</h2>', [
        { label: 'Keep going', value: '' },
        { label: 'Start again', value: 'yes', primary: true },
      ]);
      if (yes) on('again');
    } else if (a === 'dbg-next') {
      if (now() < open) answer(qs[now()].answer);
      else on('next');
    }
  };
  onAction(root, on);

  /** Today's questions, as far as they were answered. A damaged save must never leave a blank screen: it is ignored. */
  function resume() {
    const s = store.load<Save>('mahjong', today);
    const n = questions(today).map(q => q.options.length);
    const good = !!s && Array.isArray(s.trail) && s.trail.length <= n.length && s.trail.every((t, i) => Array.isArray(t) && t.every(k => Number.isInteger(k) && k >= HINT && k < n[i]));
    start(today, good ? { trail: s.trail.map(t => t.slice()) } : undefined);
  }
  const nextLesson = () => '#/mahjong/' + LESSONS[(LESSONS.indexOf(lesson!) + 1) % LESSONS.length].id;
  if (lesson) start(`lesson:${lesson.id}:${Date.now()}`); // a lesson is dealt afresh each time, and not saved
  else resume();
  return () => clearTimeout(timer); // leaving the screen: Coach stops talking
}
