// Router and home screen.
import './style.css';
import { mountBridge, todaysLesson } from './bridge/view';
import { cardPicture } from './cards';
import { lessons } from './bridge/lessons';
import { LESSONS } from './mahjong/puzzles';
import { mountMahjong, tileHtml } from './mahjong/view';
import { mountPyramid } from './pyramidView';
import { mountSpider } from './spiderView';
import * as store from './store';
import { record } from './log';
import { debugAction, debugBar, esc, fmt, icon, onAction, stars } from './ui';

const root = document.querySelector<HTMLElement>('#app')!;
let cleanup: (() => void) | void;

function lessonList() {
  const groups = ['Declarer play', 'Defence', 'Bidding'] as const;
  return groups
    .map(
      g => `<h3>${g}</h3>` +
        lessons
          .filter(l => l.category === g)
          .map(
            l => `<a class="row" href="#/bridge/${l.id}" data-testid="lesson-${l.id}"><span><b>${esc(l.title)}</b><small>${['', 'Beginner', 'Improver', 'Intermediate'][l.level]} · ${fmt(l.idea)}</small></span><span class="stars">${stars(store.result('lesson', l.id))}</span></a>`,
          )
          .join(''),
    )
    .join('');
}

// Each game's picture on the home screen is made of the same cards the games use.
const ART: Record<string, string> = {
  bridge: `<span class="tile-art art-fan">${cardPicture(1, 'S')}${cardPicture(13, 'H')}${cardPicture(12, 'D')}${cardPicture(11, 'C')}</span>`,
  spider: `<span class="tile-art art-run">${cardPicture(13, 'S')}${cardPicture(12, 'S')}${cardPicture(11, 'S')}</span>`,
  pyramid: `<span class="tile-art art-pyr">${cardPicture(9, 'C', 'covered')}${cardPicture(6, 'H')}${cardPicture(7, 'S')}</span>`,
  mahjong: `<span class="tile-art art-mj" aria-hidden="true">${['2B', 'R', 'J'].map(tileHtml).join('')}</span>`,
};

const NAME = { bridge: 'Bridge Coach', spider: 'Spider', pyramid: 'Pyramid', mahjong: 'Mahjong Coach' };
const BETA = '<span class="beta">Beta</span>'; // Mahjong Coach is new: marked so wherever its name stands
const days = (n: number) => `${n} day${n === 1 ? '' : 's'}`;
/** Where a tile or panel leads. On a phone only the arrow shows (style.css): the whole tile is the button. */
const go = (word: string) => `<span class="tile-go"><span>${word} </span>▶</span>`;
/** The last seven days, today last: how many of the day's games were played on each. */
const week = (s: ReturnType<typeof store.stats>) =>
  `<span class="week">${s.week
    .map(
      d => `<span title="${store.niceDate(d.date)}: ${d.done} of ${d.of}"><small>${new Date(d.date + 'T12:00').toLocaleDateString(undefined, { weekday: 'narrow' })}</small><span class="tick ${d.done === d.of ? 'on' : d.done ? 'some' : ''}">${d.done || ''}</span></span>`,
    )
    .join('')}</span>`;

function home() {
  const date = store.today();
  // `more`: once the daily game is done, what its tile still leads to
  const state = <G extends { game: string }>(g: G) => ({ ...g, score: stars(store.stars(g.game, date)), done: store.finished(g.game, date), lost: store.endedLost(g.game, date) }); // the day's stars, out of three: there from the first move, for the streak
  const games = [
    { game: 'spider', name: NAME.spider, line: 'Eight runs, King down to Ace', more: 'Play it again, or a practice game' },
    { game: 'pyramid', name: NAME.pyramid, line: 'Pairs that add up to 13', more: 'Play it again, or a practice game' },
    { game: 'bridge', name: NAME.bridge, line: `Today: ${esc(todaysLesson().title)}`, more: 'Play it again, or another lesson' },
    { game: 'mahjong', name: NAME.mahjong, line: `${BETA} 3 questions a day`, more: `${BETA} Play it again, or practice` }, // the newest, last; scored as the others are
  ].map(state);
  const tile = ({ game, name, line, more, score, done, lost }: (typeof games)[number]) => {
    const n = store.streak(game);
    return `<a class="tile ${done ? 'done' : ''} ${lost ? 'lost' : ''}" href="#/${game}" data-testid="tile-${game}">
      ${ART[game]}
      <span class="tile-text"><b>${name}</b><small>${done ? more : line}</small>
        <small class="tile-state">${lost ? `Lost today — ${score}` : done ? `✓ Done today — ${score}` : score ? `Played today, not finished — ${score}` : 'Not played yet today'}${n > 1 ? ` · ${n} days in a row` : ''}</small></span>
      ${go(done ? 'Again' : score ? 'Continue' : 'Play')}</a>`;
  };
  const next = `Next games in <b data-next>${store.untilTomorrow()}</b>.`;
  const s = store.stats(date);
  const done = games.filter(g => g.done).length;
  const hour = new Date().getHours();
  root.innerHTML = `${debugBar()}
    <div class="home">
      <header><img class="logo" src="./icon.svg" alt="" width="68" height="68">
        <div><h1 data-act="title" data-testid="title">Daily Deal</h1><p>${store.niceDate(date)} · Daily #${store.dayNumber(date)}</p></div></header>
      <p class="today" data-testid="today">${games.map(g => `<span class="tick ${g.done ? 'on' : g.score ? 'some' : ''}">${g.done ? '✓' : ''}</span>`).join('')}
        <span><span class="hello">${hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'}. </span>${
          done === 4 ? `All four done today. ${next}` : games.some(g => g.score) ? `<b>${done} of 4</b> done today. ${next}` : 'Today’s four games are waiting.'
        }</span></p>
      <div class="tiles">${games.map(tile).join('')}</div>
      <div class="tiles">
        <a class="panel" href="#/stats" data-testid="stats">
          <span class="tile-text"><b>Your stats</b>${
            s.played
              ? `<small>${s.streak ? days(s.streak) + ' in a row' : 'Play today to start a new run'} · ${days(s.played)} played</small>${week(s)}`
              : '<small>Play any of today’s games and your streak starts here.</small>'
          }</span>
          ${go('Open')}</a>
      </div>
    </div>`;
  // the countdown to the next deals; at midnight the screen becomes the new day's
  const tick = window.setInterval(() => {
    if (store.today() !== date) return route();
    const el = root.querySelector('[data-next]');
    if (el) el.textContent = store.untilTomorrow();
  }, 20_000);
  cleanup = () => clearInterval(tick);
  let taps = 0;
  onAction(root, a => {
    if (debugAction(a)) return;
    if (a === 'title' && ++taps >= 5) {
      store.setDebug(!store.debug());
      route();
    }
  });
}

/** Mahjong Coach's lessons, listed as the bridge lessons are: one for each kind of question. */
function mahjongLessonsPage() {
  const done = LESSONS.filter(l => store.result('mahjong.lesson', l.id) !== undefined).length;
  root.innerHTML = `<header class="bar"><a class="btn" href="#/" data-testid="home">${icon('back')} Home</a><h1>Mahjong lessons<small>${done} of ${LESSONS.length} played · tap one to play</small></h1></header>
    <div class="lessons">${[...new Set(LESSONS.map(l => l.group))]
      .map(
        g => `<h3>${g}</h3>` +
          LESSONS.filter(l => l.group === g)
            .map(l => `<a class="row" href="#/mahjong/${l.id}" data-testid="mjlesson-${l.id}"><span><b>${esc(l.title)}</b><small>${fmt(l.idea)}</small></span><span class="stars">${stars(store.result('mahjong.lesson', l.id))}</span></a>`)
            .join(''),
      )
      .join('')}</div>`;
  root.onclick = null;
}

function lessonsPage() {
  root.innerHTML = `<header class="bar"><a class="btn" href="#/" data-testid="home">${icon('back')} Home</a><h1>Bridge lessons<small>${lessons.filter(l => store.result('lesson', l.id)).length} of ${lessons.length} finished · tap one to play</small></h1></header>
    <div class="lessons">${lessonList()}</div>`;
  root.onclick = null;
}

function statsPage() {
  const date = store.today();
  const s = store.stats(date);
  /** One fact to a line, at the size of ordinary text: what it is on the left, the number on the right. */
  const rows = (items: [string, string | number][]) => `<dl class="rows">${items.map(([what, n]) => `<dt>${what}</dt><dd>${n}</dd>`).join('')}</dl>`;
  const average = (xs: number[]) => (xs.reduce((a, b) => a + b, 0) / xs.length).toFixed(1);
  root.innerHTML = `<header class="bar"><a class="btn" href="#/" data-testid="home">${icon('back')} Home</a><h1>Your stats<small>The daily games you have played</small></h1></header>
    <div class="lessons">${
      s.played
        ? `<div class="panel stat" data-testid="stats-all"><b>All four games</b>
            ${rows([['Days played', s.played], ['Days in a row now', s.streak], ['Longest run of days', s.longest], ['Days with every game played', s.perfect]])}
            <span>The last 7 days — games played each day</span>${week(s)}</div>` +
          s.games
            .map(
              g => `<div class="panel stat" data-testid="stats-${g.game}"><b>${NAME[g.game]}${g.game === 'mahjong' ? ' ' + BETA : ''}</b>${rows([
                ['Today', store.stars(g.game, date) !== undefined ? `<span class="stars">${stars(store.stars(g.game, date))}</span>` : 'Not played yet'],
                ...(g.done
                  ? ([['Days played', g.done], ['Days in a row now', g.streak], ['Average stars', `${average(g.stars)} of 3`]] as [string, string | number][]).concat((g.game === 'spider' || g.game === 'pyramid') && g.scores.length ? [['Fewest moves', g.lowest]] : [])
                  : []),
              ])}</div>`,
            )
            .join('')
        : `<div class="panel stat"><b>Nothing to show yet</b><span>Play any of today’s four games and your streak starts here.</span></div>`
    }</div>`;
  root.onclick = null;
}

/** Bridge as one column — the screen is one conversation — on a narrow upright screen, or anywhere when the debug layout
 *  switch is on. A phone on its side is narrow too, but short: there Coach and the table stand side by side (style.css
 *  has the same two numbers). */
const layout = () =>
  document.body.classList.toggle('stacked', (innerWidth < 900 && !matchMedia('(min-width: 500px) and (max-height: 500px)').matches) || store.stacked());
window.addEventListener('resize', layout);

function route() {
  layout();
  cleanup?.();
  cleanup = undefined;
  window.onresize = null;
  document.querySelector('dialog')?.remove();
  const [, page, arg] = location.hash.split('/');
  document.body.dataset.page = page || 'home'; // before mounting: Spider measures the page to fit its columns
  if (page === 'bridge') cleanup = mountBridge(root, arg);
  else if (page === 'spider') mountSpider(root);
  else if (page === 'pyramid') mountPyramid(root);
  else if (page === 'mahjong' && arg === 'lessons') mahjongLessonsPage();
  else if (page === 'mahjong') cleanup = mountMahjong(root, arg);
  else if (page === 'lessons') lessonsPage();
  else if (page === 'stats') statsPage();
  else home();
  window.scrollTo(0, 0);
  record('screen', `${location.hash || '#/'} "${document.querySelector('h1')?.innerText ?? ''}" ${innerWidth}x${innerHeight}`);
}

// An installed app is resumed, not reloaded: after midnight the home screen must show the new day.
document.addEventListener('visibilitychange', () => !document.hidden && document.body.dataset.page === 'home' && route());

// Debug mode: ?debug=1 / ?debug=0 in the address, or the ` key. ?test=1 is debug mode as a tester gets it:
// everything is recorded, and only the Note and Send log buttons show.
const query = new URLSearchParams(location.search);
const flag = query.get('test') ?? query.get('debug');
if (flag) store.setDebug(flag === '1', query.has('test'));
window.addEventListener('keydown', e => {
  if (e.key === '`') {
    store.setDebug(!store.debug());
    route();
  }
});
window.addEventListener('hashchange', route);
route();
