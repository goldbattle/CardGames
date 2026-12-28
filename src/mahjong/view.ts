// Mahjong Coach (beta): three questions a day on American mahjong, asked and explained by Coach in one conversation.
// What it teaches and why: docs/MAHJONG.md. The screen: docs/UX.md §2.
import * as store from '../store';
import { button, debugAction, fmt, icon, modal, onAction, shell, square, starRule, stars } from '../ui';
import { CARD, glyph, name, type Hand, type Tile } from './engine';
import { questions, type Question, type Row } from './puzzles';

const RULE = [[3, 'three right'], [2, 'two right'], [1, 'one right'], [0, 'none right, or not finished']] as const;
const WORD: Record<string, string> = { B: 'Bam', C: 'Crak', D: 'Dot', N: 'North', E: 'East', W: 'West', S: 'South', G: 'Green', R: 'Red', 0: 'Soap', F: 'Flower', J: 'Joker' };
/** The colour a tile is drawn in: its suit's — and a dragon takes the colour of the suit it goes with. */
const shade = (t: Tile) => (t.length === 2 ? t[1] : ({ G: 'B', R: 'C', 0: 'D' } as Record<string, string>)[t] ?? t);
/** A tile: the big letter is the one the card prints for it, the word under it says which tile it is. */
export const tileHtml = (t: Tile) => `<span class="mt mt-${shade(t)}" role="img" aria-label="${name(t)}"><b>${glyph(t)}</b><small>${WORD[t.at(-1)!]}</small></span>`;
const lineHtml = (h: Hand) => h.groups.map(([t, n]) => `<span class="mt-${shade(t)}">${glyph(t).repeat(n)}</span>`).join(' ');
const rowHtml = (r: Row) =>
  `<div class="mj-row"><small>${r.label}</small>${
    r.hand
      ? `<div class="mj-line">${lineHtml(r.hand)}</div><small>${CARD[r.hand.line].family}${r.hand.where ? ' · ' + r.hand.where : ''}</small>`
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
<p><b>Stars:</b> one for each question answered right. <b>Hint</b> gives a nudge and costs nothing.</p>${starRule(RULE)}<p>Today’s questions count for the day, and your best try is the one kept.</p>`;

interface Msg {
  who: 'coach' | 'you' | 'table' | 'scene';
  html: string;
}
interface Save {
  picked: number[];
  hinted: number[];
}

export function mountMahjong(root: HTMLElement) {
  const day = store.today(); // fixed for this sitting: questions finished after midnight count for the day they were started
  const today = 'mahjong:' + day;
  let seed = today;
  let qs: Question[] = [];
  let picked: number[] = []; // the answer tapped for each question so far
  let hinted: number[] = []; // the questions Coach gave a nudge for
  let open = 1; // how many questions Coach has asked
  let drawn = 0; // messages on screen at the last tap: newer ones pop in

  const daily = () => seed === today;
  const right = () => picked.filter((k, i) => k === qs[i].answer).length;
  const over = () => picked.length === qs.length;
  const keep = () => daily() && store.save('mahjong', seed, { picked, hinted } satisfies Save);

  function start(next: string, saved?: Save) {
    seed = next;
    qs = questions(seed);
    picked = saved?.picked ?? [];
    hinted = saved?.hinted ?? [];
    open = Math.min(qs.length, picked.length + 1);
    drawn = 0;
    render();
  }

  /** The whole conversation so far. The question being asked is not in it: it stands over its answers (render). */
  function log(): Msg[] {
    const out: Msg[] = [];
    const coach = (text: string) => out.push({ who: 'coach', html: fmt(text) });
    coach(
      daily()
        ? 'Welcome to **Mahjong Coach**. It is new, a **beta**: three questions a day on American mahjong, each with a short explanation. New to the game? **Menu**, then **How to play**, shows the tiles and the card.'
        : 'Three practice questions. They do not count for the day.',
    );
    qs.slice(0, open).forEach((q, i) => {
      coach(q.say);
      out.push({ who: 'scene', html: q.rows.map(rowHtml).join('') });
      if (hinted.includes(i)) coach('**Hint.** ' + q.hint);
      if (i >= picked.length) return;
      coach(`**Question ${i + 1} of ${qs.length}.** ${q.q}`);
      out.push({ who: 'you', html: fmt(q.options[picked[i]]) });
      coach(picked[i] === q.answer ? `**Right.** ${q.why}` : `**Not this time.** The answer is **${q.options[q.answer]}**. ${q.why}`);
    });
    if (over()) out.push({ who: 'table', html: `<b>${right()} of ${qs.length} right</b> <span class="stars">${stars(right())}</span>` });
    return out;
  }

  /** All three are answered: the stars, as Bridge Coach, Spider and Pyramid end. */
  async function celebrate() {
    const mine = right();
    if (daily()) store.solved('mahjong', day, qs.length, mine); // the day keeps its best try
    const best = daily() ? store.stars('mahjong', day)! : 0;
    const a = await modal(
      `<h2>${mine === qs.length ? '🎉 ' : ''}Three questions done</h2><p class="stars big" data-testid="mj-stars">${stars(mine)}</p>${starRule(RULE, mine)}
        <p>${!daily() ? 'Practice questions do not count for the day.' : best > mine ? `Your best today is still ${stars(best)}.` : 'That is today’s Mahjong Coach done. Play it again as often as you like: your best try is kept.'}</p>`,
      [{ label: 'Play again', value: 'again' }, { label: 'Practice questions', value: 'practice' }, { label: 'Home', value: '#/', primary: true }],
      'welcome',
    );
    if (a.startsWith('#')) location.hash = a;
    else if (a) on(a);
  }

  function render() {
    const msgs = log();
    const i = picked.length;
    const asking = i < open; // question i has been put and waits for its answer
    const was = root.querySelector('.mj')?.scrollTop ?? 0;
    const foot = asking
      ? `<p class="mj-q" data-testid="mj-q">${fmt(`**Question ${i + 1} of ${qs.length}.** ${qs[i].q}`)}</p>
        <div class="options" data-testid="mj-options">${qs[i].options.map((o, k) => button('option', optionHtml(o), { attrs: `data-k="${k}"` })).join('')}</div>`
      : `<div class="chat-actions" data-testid="actions">${
          over() ? button('again', 'Play again') + button('practice', 'Practice questions') + '<a class="btn primary" href="#/">Home</a>' : button('next', 'Next question ▶', { cls: 'primary' })
        }</div>`;
    root.innerHTML = shell({
      title: 'Mahjong Coach <span class="beta">Beta</span>',
      sub: daily() ? 'Today’s three questions' : 'Practice questions',
      tools: square('hint', icon('hint'), 'Hint', { disabled: !asking || hinted.includes(i) }),
      menu: [
        { label: `${icon('restart')} Restart`, value: 'restart', disabled: !picked.length },
        daily() ? { label: 'Practice questions', value: 'practice' } : { label: 'Today’s questions', value: 'daily' },
      ],
      debugTools: button('dbg-next', 'Answer it for me'),
      body: `<div class="mj" data-testid="mj-log">${msgs.map((m, k) => `<div class="msg ${m.who} ${k >= drawn ? 'new' : ''}">${m.html}</div>`).join('')}</div>
        <div class="mj-foot">${foot}</div>`,
    });
    // A new question is shown with its tiles in view, and as much of Coach's words over them as there is room for.
    // Anything else new is shown from its start. (The browser stops at the end, so what is short rests at the bottom.)
    const page = root.querySelector<HTMLElement>('.mj')!;
    const news = ([...page.children] as HTMLElement[]).slice(drawn);
    const scene = asking ? news.filter(m => m.classList.contains('scene')).pop() : undefined;
    page.scrollTop = scene ? scene.offsetTop - 8 : !news.length ? was : drawn ? news[0].offsetTop - 8 : page.scrollHeight;
    drawn = msgs.length;
  }

  function answer(k: number) {
    if (picked.length >= open) return;
    if (daily()) store.played('mahjong', day); // from the first answer the day counts for the streak
    picked.push(k);
    keep();
    render();
    if (over()) void celebrate();
  }

  const on = async (a: string, el?: HTMLElement) => {
    if (debugAction(a)) return;
    if (a === 'option') answer(+el!.dataset.k!);
    else if (a === 'next' && picked.length === open && !over()) {
      open++;
      render();
    } else if (a === 'hint' && picked.length < open && !hinted.includes(picked.length)) {
      hinted.push(picked.length);
      keep();
      render();
    } else if (a === 'again') {
      start(seed);
      keep();
    } else if (a === 'practice') start('practice:' + Date.now());
    else if (a === 'daily') resume();
    else if (a === 'help') void modal(HELP, [{ label: 'Got it', value: '', primary: true }]);
    else if (a === 'restart') {
      const yes = await modal('<h2>Start these questions again?</h2>', [
        { label: 'Keep going', value: '' },
        { label: 'Start again', value: 'yes', primary: true },
      ]);
      if (yes) on('again');
    } else if (a === 'dbg-next') {
      if (picked.length < open) answer(qs[picked.length].answer);
      else on('next');
    }
  };
  onAction(root, on);

  /** Today's questions, as far as they were answered. A damaged save must never leave a blank screen: it is ignored. */
  function resume() {
    const s = store.load<Save>('mahjong', today);
    const n = questions(today).map(q => q.options.length);
    const good = !!s && Array.isArray(s.picked) && Array.isArray(s.hinted) && s.picked.length <= n.length && s.picked.every((k, i) => Number.isInteger(k) && k >= 0 && k < n[i]);
    start(today, good ? { picked: s.picked.slice(), hinted: s.hinted.filter(Number.isInteger) } : undefined);
  }
  resume();
}
