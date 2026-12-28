// Renders every screen and popup of Daily Deal at one screen size, measures each for what a glance at a picture misses
// (text that wraps, scrolls, is cut off or too small; things too small to tap), and lays the pictures out on contact sheets.
// How to use what it writes: SKILL.md, beside this file.
//   node .claude/skills/ui-review/render.mjs [WxH] [only]      e.g.  … 360x635      … 667x330 pyramid
//   BASE (http://localhost:4173): where the built app is served.   OUT (/tmp/ui-review): where the results go, in a folder per size.
import { chromium } from '@playwright/test';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';

const [size = '360x635', only = ''] = process.argv.slice(2);
const [width, height] = size.split('x').map(Number);
const base = process.env.BASE ?? 'http://localhost:4173';
const out = `${process.env.OUT ?? '/tmp/ui-review'}/${size}`;

// Measured, and meant: each is left out of the report, for the reason given. Add to it only with a reason from docs/UX.md.
const BY_DESIGN = [
  ['taller', 'body:has(.home, .lessons)', 'home, stats and the lists of lessons are pages of rows: the first screen holds what matters, the rest follows'],
  ['scrolls', '.log, .bridge', 'a conversation scrolls, newest at the bottom'],
  ['scrolls', 'dialog:not(.welcome, .menu) > .dialog-body', 'How to play is a guide: it scrolls, with Got it always in view'],
  ['wraps', 'dialog h2', 'a popup\'s title may take two lines: they are made even (text-wrap: balance)'],
  ['wraps', '.rule li', 'a long line of the stars rule wraps under its own words, the stars and the marker beside it'],
  ['wraps', '[data-testid=tile-bridge] small:not(.tile-state)', 'the title of today\'s lesson is as long as it is'],
  ['wraps', '.panel:not(.stat) .tile-text > small', 'before anything is played the stats panel holds a sentence'],
  ['small', '[data-act=hurry], [data-act=title]', 'the whole screen hurries Coach; the home title is the debug switch'],
  ['small', '.card, .col, .here, .call, .pile, .slot', 'cards and the bidding box: the measured exceptions of docs/UX.md §1.7'],
  ['tiny', '.card *, .mt *, .tile-art *, .beta, .square small, .week small', 'part of a picture (a card\'s corner, a tile\'s name), a badge, or the word under a square button'],
];

/** Runs in the page: what is wrong with the screen as it stands, one sentence each. With a popup open, only the popup is judged. */
function audit(byDesign) {
  const found = [];
  const root = document.querySelector('dialog[open]') ?? document.body;
  const frame = root === document.body ? { left: 0, right: innerWidth, top: 0, bottom: innerHeight } : root.getBoundingClientRect();
  const say = (kind, el, text) => byDesign.some(([k, sel]) => k === kind && el.matches(sel)) || found.push(`${kind}: ${text}`);
  const what = el => `<${el.tagName.toLowerCase()}${typeof el.className === 'string' && el.className.trim() ? '.' + el.className.trim().replace(/\s+/g, '.') : ''}> “${(el.innerText ?? '').trim().replace(/\s+/g, ' ').slice(0, 60)}”`;
  /** Words set on more than one line (a picture over its word, or a title over its small print, is not that). */
  const wrapped = el => {
    const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    for (let n; (n = walk.nextNode()); ) {
      const range = document.createRange();
      range.selectNodeContents(n);
      if (new Set([...range.getClientRects()].filter(b => b.width > 1).map(b => Math.round(b.top))).size > 1) return true;
    }
    return false;
  };
  const off = el => (r => r.right > frame.right + 1 || r.left < frame.left - 1)(el.getBoundingClientRect());
  const page = document.scrollingElement;
  if (page.scrollWidth > innerWidth + 1) found.push(`sideways: the page is ${page.scrollWidth - innerWidth}px wider than the screen`);
  if (root === document.body && page.scrollHeight > innerHeight + 1) say('taller', document.body, `the page is ${page.scrollHeight - innerHeight}px taller than the screen, so it scrolls`);
  const tiny = new Map();
  /** A popup no wider than its words need could still grow: that much more room every line in it has. */
  const grow = root === document.body ? 0 : (was => ((root.style.width = '100vw'), (w => ((root.style.width = was), w))(root.getBoundingClientRect().width - frame.width)))(root.style.width);
  const LINES = 'h1, h2, h3, .tile-text > *, .rows > *, .stat > span:has(+ .week), .rule li, .score > *'; // what is meant to stand on one line (a button never wraps: it would show as cut or off)
  const TIGHT = 'h1, h2, .tile-text > *, .rule li'; // of those, the ones as wide as their box: how much of it is left can be measured
  const runs = []; // what was said to wrap: what is inside it is not said again
  for (const el of [root, ...root.querySelectorAll('*')]) {
    if (!el.checkVisibility({ visibilityProperty: true })) continue;
    const [s, r] = [getComputedStyle(el), el.getBoundingClientRect()];
    if (/auto|scroll/.test(s.overflowY) && el.scrollHeight > el.clientHeight + 1) say('scrolls', el, `${what(el)} holds ${el.scrollHeight - el.clientHeight}px more than it shows`);
    if (/hidden|clip/.test(s.overflowX) && el.scrollWidth > el.clientWidth + 1) say('cut', el, `${what(el)} is cut off sideways by ${el.scrollWidth - el.clientWidth}px`);
    if (/hidden|clip/.test(s.overflowY) && el.scrollHeight > el.clientHeight + 1) say('cut', el, `${what(el)} is cut off at the foot by ${el.scrollHeight - el.clientHeight}px`);
    if (off(el) && !(el.parentElement && off(el.parentElement))) say('off', el, `${what(el)} sticks out sideways`);
    if (el.matches(LINES) && !runs.some(p => p.contains(el))) {
      if (wrapped(el)) runs.push(el) && say('wraps', el, `${what(el)} runs onto a second line`);
      else if (el.matches(TIGHT) && !byDesign.some(([k, sel]) => k === 'wraps' && el.matches(sel))) {
        // this computer's font is not the phone's: what fits with little to spare here may not fit there
        const [room, was] = [r.width, el.style.cssText];
        el.style.cssText += '; flex: none; width: max-content;'; // as wide as its words want to be
        const spare = room + grow - el.getBoundingClientRect().width;
        el.style.cssText = was;
        if (spare >= 0 && spare < 0.06 * room) say('tight', el, `${what(el)} fits its line with only ${Math.round(spare)}px to spare: the phone's own font may break it`);
      }
    }
    if (el.matches('button, a[href], [data-act]') && !el.disabled && (r.width < 43.5 || r.height < 43.5)) say('small', el, `${what(el)} is ${Math.round(r.width)}×${Math.round(r.height)}px to tap (44 is the least)`);
    if (parseFloat(s.fontSize) < 13 && [...el.childNodes].some(n => n.nodeType === 3 && n.data.trim()) && !byDesign.some(([k, sel]) => k === 'tiny' && el.matches(sel))) tiny.set(`${el.tagName}.${el.className} ${s.fontSize}`, `${what(el)} is set at ${parseFloat(s.fontSize)}px`);
  }
  for (const t of tiny.values()) found.push(`tiny: ${t}`);
  if (root !== document.body) {
    const buttons = [...root.querySelectorAll('.dialog-buttons .btn')];
    for (const b of buttons) (r => r.bottom > innerHeight + 1 || r.top < -1)(b.getBoundingClientRect()) && found.push(`off: ${what(b)} is not on the screen`);
    const rows = new Set(buttons.map(b => Math.round(b.getBoundingClientRect().top))).size;
    const [words, spare] = [root.querySelector('.dialog-body'), innerHeight - 16 - frame.height]; // a popup may be 16px less high than the screen
    if (words && words.scrollHeight <= words.clientHeight + 1 && spare < 28) found.push(`tight: the popup fits the screen with only ${Math.round(spare)}px to spare, less than a line of words: one line more on the phone and it scrolls`);
    found.push(`info: popup ${Math.round(frame.height)}px of ${innerHeight}px high; ${buttons.length} button${buttons.length === 1 ? '' : 's'} in ${rows} row${rows === 1 ? '' : 's'}`);
  }
  return found;
}

rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
const shots = []; // { name, found }
const real = s => s.found.filter(f => !f.startsWith('info:'));
let failed = 0;

/** One visit: a fresh browser holding `data` as what the app remembers, opened at `hash`; `play(page, snap)` walks it and calls
 *  `snap(name)` at each state to look at. Debug mode is on with its bar hidden, so `dbg()` can press the debug buttons while
 *  the screen is laid out as players have it; automatic delays are off. */
async function flow(name, hash, data, play) {
  if (!name.includes(only)) return;
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2, isMobile: width < 700 || height < 500, hasTouch: true });
  const page = await context.newPage();
  page.setDefaultTimeout(6000);
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => m.type() === 'error' && errors.push(m.text()));
  await page.addInitScript(d => {
    if (!localStorage.getItem('dailydeal.v1')) localStorage.setItem('dailydeal.v1', JSON.stringify(d));
    addEventListener('DOMContentLoaded', () => {
      document.head.append(Object.assign(document.createElement('style'), { textContent: '.debugbar { display: none !important; }' }));
      dispatchEvent(new Event('resize')); // a screen that measured itself with the bar on it measures again
    });
  }, { pace: 0, debug: true, ...data });
  /** `ifFound`: one of many alike (every lesson's result), kept only when something was measured on it. */
  const snap = async (as, ifFound = false) => {
    await page.waitForTimeout(350); // a new message or popup has finished popping in
    const found = [...(await page.evaluate(audit, BY_DESIGN)), ...errors.splice(0).map(e => `error: ${e}`)];
    if (ifFound && !real({ found }).length) return;
    await page.screenshot({ path: `${out}/${as}.png` });
    shots.push({ name: as, found });
  };
  try {
    await page.goto(`${base}/${hash}`);
    await page.locator('h1').first().waitFor();
    await play(page, snap);
  } catch (e) {
    failed++;
    await snap(`${name}-STOPPED`);
    shots.at(-1).found.push(`error: this visit stopped here, so its later screens are missing — ${e.message.split('\n')[0]} (the app changed? bring the walk in render.mjs up to date)`);
  }
  await context.close();
}
/** Taps the button with these words: in the popup if one is open, else on the screen. */
const tap = async (page, name) => {
  await ((await page.locator('dialog[open]').count()) ? page.locator('dialog[open]') : page).getByRole('button', { name }).first().click();
  await page.waitForTimeout(120); // a popup's choice is acted on a moment after it closes
};
const shut = async page => {
  await page.keyboard.press('Escape');
  await page.locator('dialog').waitFor({ state: 'detached' });
};
/** Presses a debug-bar button (hidden, but there) or anything else by selector, up to `max` times or until `until` is on the page. */
const press = (page, selector, until = '', max = 1) =>
  page.evaluate(
    async ([selector, until, max]) => {
      for (let i = 0; i < max && !(until && document.querySelector(until)); i++) {
        document.querySelector(selector)?.click();
        await new Promise(r => setTimeout(r, 15)); // the app answers one tap before the next
      }
    },
    [selector, until, max],
  );
const dbg = (page, act, until, max) => press(page, `[data-act="${act}"]`, until, max);

// ---------- what the app remembers, for the screens that show days played ----------
const ago = n => (d => (d.setDate(d.getDate() - n), d.toLocaleDateString('en-CA')))(new Date()); // yyyy-mm-dd, local: as the app keeps days
const each = (days, value) => Object.fromEntries(days.map(n => [ago(n), value]));
const before = [...Array(12)].map((_, i) => i + 1); // the twelve days before today, every game played: a long run of days
const history = (today = {}) => {
  const results = {};
  for (const [game, value] of Object.entries({ bridge: 3, spider: 118, 'spider.stars': 3, pyramid: 31, 'pyramid.stars': 2 })) results[game] = each(before, value);
  for (const [game, value] of Object.entries(today)) (results[game] ??= {})[ago(0)] = value;
  return { results };
};

// ---------- the walks ----------
await flow('home-new', '#/', {}, async (page, snap) => {
  await snap('home-new');
  await page.goto(`${base}/#/stats`);
  await snap('stats-new');
});
await flow('home-some', '#/', history({ spider: 104, 'spider.stars': 3, 'pyramid.stars': 1, bridge: 0 }), (page, snap) => snap('home-some')); // one solved, one lost, one begun, one waiting
await flow('home-all', '#/', history({ spider: 104, 'spider.stars': 3, pyramid: 28, 'pyramid.stars': 2, bridge: 3, mahjong: 3, 'mahjong.stars': 1 }), async (page, snap) => {
  await snap('home-all');
  await page.evaluate(() => scrollTo(0, 1e5));
  await snap('home-all-end');
  await page.goto(`${base}/#/stats`);
  await snap('stats');
  await page.evaluate(() => scrollTo(0, 1e5));
  await snap('stats-end');
  await page.goto(`${base}/#/lessons`);
  await snap('bridge-lessons');
  await page.goto(`${base}/#/mahjong/lessons`);
  await snap('mahjong-lessons');
});

/** Spider and Pyramid share their popups (src/daily.ts) and their Menu: one walk for both. `moves`: how to make a few moves. */
const solitaire = game =>
  flow(game, `#/${game}`, {}, async (page, snap) => {
    const moves = n => dbg(page, 'dbg-auto', 'dialog', n);
    await snap(`${game}-welcome`);
    await tap(page, 'How to play');
    await snap(`${game}-help`);
    await tap(page, 'Got it');
    await tap(page, /Play today/);
    await snap(`${game}-table`);
    await tap(page, 'Hint');
    await snap(`${game}-hint`);
    await tap(page, 'Menu');
    await snap(`${game}-menu`);
    await shut(page);
    await moves(4);
    await tap(page, 'Menu');
    await tap(page, 'Restart');
    await snap(`${game}-restart`);
    await shut(page);
    await tap(page, 'Menu');
    await tap(page, 'Practice game');
    await moves(3);
    await snap(`${game}-practice`);
    await tap(page, 'Menu');
    await snap(`${game}-practice-menu`);
    await tap(page, 'New practice game');
    await snap(`${game}-practice-new`);
    await shut(page);
    await page.reload(); // arriving again: today's game under way, and a practice game left beside it
    await page.locator('dialog[open]').waitFor();
    await snap(`${game}-welcome-back`);
  });
await solitaire('spider');
await solitaire('pyramid');

/** How a daily game ends, solved and lost, and what coming back to it then shows. */
async function ending(game, name, data, play, title) {
  let got = false;
  await flow(`${game}-${name}`, `#/${game}`, data, async (page, snap) => {
    await shut(page);
    await play(page);
    if (!(await page.locator('dialog[open] h2').filter({ hasText: title }).count())) return;
    got = true;
    await snap(`${game}-${name}`);
    await page.reload();
    await page.locator('dialog[open]').waitFor();
    await snap(`${game}-${name}-back`);
    await shut(page);
    await snap(`${game}-${name}-table`);
  });
  return got;
}
// Spider played by its own hints is solved on some days and lost on others: the days from today on are tried for one of each.
for (const [name, title] of [['won', 'Solved'], ['lost', /No (useful )?moves left/]])
  for (let offset = 0; `spider-${name}`.includes(only) && offset < 30; offset++) if (await ending('spider', name, { offset }, page => dbg(page, 'dbg-auto', 'dialog', 900), title)) break;
await ending('pyramid', 'won', {}, page => dbg(page, 'dbg-solve'), 'cleared');
await ending('pyramid', 'lost', {}, page => press(page, '[data-act=draw]', 'dialog', 200), /./); // cards drawn from the pile and none used, until the game cannot be won
await flow('pyramid-practice-won', '#/pyramid', {}, async (page, snap) => {
  await shut(page);
  await tap(page, 'Menu');
  await tap(page, 'Practice game');
  await dbg(page, 'dbg-solve');
  await snap('pyramid-practice-won');
});

await flow('bridge', '#/bridge', {}, async (page, snap) => {
  await snap('bridge-start');
  await tap(page, 'Menu');
  await snap('bridge-menu');
  await tap(page, /Coach.s speed/);
  await snap('bridge-speed');
  await shut(page);
  await tap(page, 'Menu');
  await tap(page, 'How to play');
  await snap('bridge-help');
  await shut(page);
  // stepped through with the debug bar: the first sight of the bidding, of a question, and of the cards being played
  const seen = new Set(['other']);
  for (let i = 0; i < 150 && seen.size < 4; i++) {
    const at = await page.evaluate(() => (document.querySelector('.options') ? 'question' : !document.querySelector('[data-testid=status]')?.innerText.startsWith('Your turn') ? 'other' : document.querySelector('.is-bidding') ? 'bidding' : 'play'));
    if (!seen.has(at)) {
      seen.add(at);
      await snap(`bridge-${at}`);
      if (await page.getByRole('button', { name: 'Hint' }).isEnabled()) {
        await tap(page, 'Hint');
        await snap(`bridge-${at}-hint`);
      }
    }
    await dbg(page, 'dbg-next');
  }
  await dbg(page, 'dbg-end');
  await page.locator('dialog[open]').waitFor();
  await snap('bridge-done');
  await shut(page);
  await snap('bridge-end');
  await tap(page, 'Menu');
  await tap(page, 'Restart');
  await snap('bridge-restart');
  await shut(page);
  await tap(page, 'Play the hand out');
  await page.getByText('Playing the hand out').waitFor({ timeout: 20000 });
  await snap('bridge-out');
  await dbg(page, 'dbg-next', 'dialog', 400);
  await snap('bridge-out-done');
});

// every lesson ends in the same popup with its own words in it: all are measured, and one is pictured only if something is wrong with it
let ids = [];
await flow('bridge-results', '#/lessons', {}, async page => void (ids = await page.locator('a[href^="#/bridge/"]').evaluateAll(as => as.map(a => a.getAttribute('href')))));
for (const hash of ids)
  await flow('bridge-results', hash, {}, async (page, snap) => {
    await dbg(page, 'dbg-end');
    await page.locator('dialog[open]').waitFor();
    await snap(`bridge-done-${hash.split('/').pop()}`, true);
  });

await flow('mahjong', '#/mahjong', {}, async (page, snap) => {
  await snap('mahjong-question');
  await tap(page, 'Hint');
  await snap('mahjong-hint');
  // a wrong answer: the first one is tapped in each question until one is refused
  for (let q = 0; q < 3; q++) {
    await page.locator('[data-act=option]:enabled').first().click();
    if (await page.locator('[data-act=option]').count()) {
      await snap('mahjong-wrong');
      break;
    }
    if (q < 2) await tap(page, /Next question/);
  }
  if (await page.locator('[data-act=option]').count()) await dbg(page, 'dbg-next');
  await snap('mahjong-right');
  await dbg(page, 'dbg-next', 'dialog', 12);
  await snap('mahjong-done');
  await shut(page);
  await snap('mahjong-end');
  await tap(page, 'Menu');
  await snap('mahjong-menu');
  await tap(page, 'Restart');
  await snap('mahjong-restart');
  await shut(page);
  await tap(page, 'Menu');
  await tap(page, 'How to play');
  await snap('mahjong-help');
});
// each kind of question lays the table out differently: the first question of every lesson
let kinds = [];
await flow('mahjong-kinds', '#/mahjong/lessons', {}, async page => void (kinds = await page.locator('a[href^="#/mahjong/"]').evaluateAll(as => as.map(a => a.getAttribute('href')))));
for (const hash of kinds) await flow('mahjong-kinds', hash, {}, (page, snap) => snap(`mahjong-kind-${hash.split('/').pop()}`));

// ---------- the contact sheets, the page of everything, and the report ----------
const zoom = width > 800 ? 0.4 : 1; // a desktop screen is shown small on its sheet: the sheet is for the layout, the screen's own picture for the words
const [w, h] = [Math.round(width * zoom), Math.round(height * zoom)];
const cols = Math.max(1, Math.min(4, Math.floor(1560 / (w + 8))));
const per = cols * Math.max(1, Math.floor(1400 / (h + 50)));
const sheetOf = i => Math.floor(i / per) + 1;
const figure = s => `<figure><img src="${s.name}.png" width="${w}" height="${h}"><figcaption><b>${s.name}</b>${real(s).length ? ` <i>${real(s).length} to look at</i>` : ''}</figcaption></figure>`;
const sheets = [...Array(Math.ceil(shots.length / per))].map((_, i) => `<section>${shots.slice(i * per, (i + 1) * per).map(figure).join('')}</section>`);
writeFileSync(
  `${out}/index.html`,
  `<!doctype html><meta charset="utf-8"><title>Daily Deal at ${size}</title><style>
  body { margin: 0; background: #6b7280; font: 14px system-ui; } section { display: grid; grid-template-columns: repeat(${cols}, ${w}px); gap: 8px; width: max-content; padding: 8px; }
  figure { margin: 0; background: #fff; } img { display: block; } figcaption { padding: 6px; height: 30px; overflow: hidden; } i { color: #b91c1c; }</style>${sheets.join('')}`,
);
const sheet = await browser.newPage({ viewport: { width: cols * (w + 8) + 8, height: 800 } });
await sheet.goto(`file://${out}/index.html`);
for (let i = 0; i < sheets.length; i++) await sheet.locator('section').nth(i).screenshot({ path: `${out}/sheet-${i + 1}.png` });
await browser.close();

const kindsOf = {};
for (const s of shots) for (const f of real(s)) (kindsOf[f.split(':')[0]] ??= []).push(s.name);
const report = `# Daily Deal at ${size} — ${shots.length} screens from ${base}

Pictures: \`${out}/sheet-1.png\` … \`sheet-${sheets.length}.png\` (${per} to a sheet, in the order below), each screen alone as \`${out}/<name>.png\`, all of them on \`${out}/index.html\`.

## What was measured
${Object.entries(kindsOf).map(([k, names]) => `- **${k}** on ${new Set(names).size} screen${new Set(names).size === 1 ? '' : 's'}`).join('\n') || '- nothing to look at'}

## Screen by screen
${shots.map((s, i) => `### ${s.name} (sheet ${sheetOf(i)})\n${s.found.map(f => `- ${f}`).join('\n') || '- nothing measured'}`).join('\n')}
`;
writeFileSync(`${out}/report.md`, report);
console.log(report);
process.exit(failed ? 1 : 0); // a visit that stopped means the walk above no longer matches the app
