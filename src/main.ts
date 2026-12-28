// Router and home screen.
import './style.css';
import { mountBridge, todaysLesson } from './bridge/view';
import { cardPicture } from './cards';
import { lessons } from './bridge/lessons';
import { mountPyramid } from './pyramidView';
import { mountSpider } from './spiderView';
import * as store from './store';
import { record } from './log';
import { button, debugAction, debugBar, esc, fmt, modal, onAction } from './ui';

const root = document.querySelector<HTMLElement>('#app')!;
let cleanup: (() => void) | void;
const stars = (n = 0) => (n ? '★'.repeat(n) + '☆'.repeat(3 - n) : '');

const INSTALL = `<h2>Put Daily Deal on your phone</h2>
<p>It then opens like an app and works without the internet.</p>
<ul>
<li><b>iPhone or iPad (Safari):</b> tap the Share button <span aria-hidden="true">⬆️</span>, then <b>Add to Home Screen</b>, then <b>Add</b>.</li>
<li><b>Android (Chrome):</b> tap the <b>⋮</b> menu, then <b>Install app</b> (or <b>Add to Home screen</b>).</li>
<li><b>Computer (Chrome or Edge):</b> click the install icon at the right-hand end of the address bar.</li>
</ul>`;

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
};

function home() {
  const date = store.today();
  const moves = (game: string) => (store.result(game, date) ? `${store.result(game, date)} moves` : '');
  const games = [
    { game: 'bridge', name: 'Bridge Coach', line: `Today: ${esc(todaysLesson().title)}`, score: stars(store.result('bridge', date)) },
    { game: 'spider', name: 'Spider', line: 'Build eight runs, King down to Ace', score: moves('spider') },
    { game: 'pyramid', name: 'Pyramid', line: 'Pair cards that add up to 13', score: moves('pyramid') },
  ];
  const tile = ({ game, name, line, score }: (typeof games)[number]) => {
    const n = store.streak(game);
    return `<a class="tile ${score ? 'done' : ''}" href="#/${game}" data-testid="tile-${game}">
      ${ART[game]}
      <span class="tile-text"><b>${name}</b><small>${line}</small>
        <small class="tile-state">${score ? `✓ Done today — ${score}` : 'Not played yet today'}${n > 1 ? ` · ${n} days in a row` : ''}</small></span>
      <span class="tile-go">${score ? 'Again' : 'Play'} ▶</span></a>`;
  };
  const done = games.filter(g => g.score).length;
  const hour = new Date().getHours();
  const learned = lessons.filter(l => store.result('lesson', l.id)).length;
  root.innerHTML = `${debugBar()}
    <div class="home">
      <header><img class="logo" src="./icon.svg" alt="" width="68" height="68">
        <div><h1 data-act="title" data-testid="title">Daily Deal</h1><p>${store.niceDate(date, 'long')} · Daily #${store.dayNumber(date)}</p></div></header>
      <p class="today" data-testid="today">${games.map(g => `<span class="tick ${g.score ? 'on' : ''}">${g.score ? '✓' : ''}</span>`).join('')}
        <span>${hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'}. ${
          done === 3 ? 'All three done today — new deals arrive at midnight.' : done ? `<b>${done} of 3</b> done today.` : 'Three fresh deals are waiting.'
        }</span></p>
      <div class="tiles">${games.map(tile).join('')}</div>
      <a class="panel" href="#/lessons" data-testid="all-lessons">
        <span class="tile-text"><b>All bridge lessons</b><small>${learned} of ${lessons.length} finished · play any lesson, any time</small>
          <span class="meter"><i style="width:${(100 * learned) / lessons.length}%"></i></span></span>
        <span class="tile-go">Open ▶</span></a>
      <p class="links">${button('install', 'Put this on your phone')} <small>Works without the internet once it has been opened.</small></p>
    </div>`;
  let taps = 0;
  onAction(root, a => {
    if (debugAction(a)) return;
    if (a === 'install') modal(INSTALL, [{ label: 'OK', value: '', primary: true }]);
    else if (a === 'title' && ++taps >= 5) {
      store.setDebug(!store.debug());
      route();
    }
  });
}

function lessonsPage() {
  root.innerHTML = `<header class="bar"><a class="btn" href="#/" data-testid="home">← Home</a><h1>Bridge lessons<small>Play any lesson, any time</small></h1></header>
    <div class="lessons">${lessonList()}</div>`;
  root.onclick = null;
}

/** One column (coach above the table) on narrow screens, or anywhere when the debug layout switch is on. */
const layout = () => document.body.classList.toggle('stacked', innerWidth < 900 || store.stacked());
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
  else if (page === 'lessons') lessonsPage();
  else home();
  window.scrollTo(0, 0);
  record('screen', `${location.hash || '#/'} "${document.querySelector('h1')?.innerText ?? ''}" ${innerWidth}x${innerHeight}`);
}

// An installed app is resumed, not reloaded: after midnight the home screen must show the new day.
document.addEventListener('visibilitychange', () => !document.hidden && document.body.dataset.page === 'home' && route());

// Debug mode: ?debug=1 / ?debug=0 in the address, or the ` key.
const flag = new URLSearchParams(location.search).get('debug');
if (flag) store.setDebug(flag === '1');
window.addEventListener('keydown', e => {
  if (e.key === '`') {
    store.setDebug(!store.debug());
    route();
  }
});
window.addEventListener('hashchange', route);
route();
