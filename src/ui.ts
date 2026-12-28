// Shared page furniture: the game shell, dialogs, text formatting, debug bar.
import * as log from './log';
import * as store from './store';

export const esc = (s: string) => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

/** Lesson/help text → HTML: **bold**, coloured suit symbols, line breaks. */
export const fmt = (text: string) =>
  esc(text)
    .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')
    .replace(/[♥♦]/g, '<span class="red">$&</span>')
    .replace(/[♠♣]/g, '<span class="black">$&</span>')
    .replace(/\n/g, '<br>');

export const stars = (n?: number) => (n === undefined ? '' : '★'.repeat(n) + '☆'.repeat(3 - n)); // nothing while there is no result; ☆☆☆ is one
/** How stars are earned, a line for each number of them; `mine` marks the line the player is on (`who`: "you" for a result,
 *  "so far" for a game still under way, whose line is only where it is heading). */
export const starRule = (lines: readonly (readonly [number, string])[], mine?: number, who = 'you') =>
  `<ul class="rule">${lines.map(([n, label]) => `<li class="${mine === n ? 'mine' : ''}"><span class="stars">${stars(n)}</span> ${label}${mine === n ? ` <span class="who">← ${who}</span>` : ''}</li>`).join('')}</ul>`;
export const button = (act: string, label: string, opts: { cls?: string; disabled?: boolean; attrs?: string } = {}) =>
  `<button type="button" class="btn ${opts.cls ?? ''}" data-act="${act}" ${opts.disabled ? 'disabled' : ''} ${opts.attrs ?? ''}>${label}</button>`;

/** The yellow debug bar: a screen's own tools first, then the tools every screen has. Empty outside debug mode.
 *  A tester (?test=1) gets one slim row, so the screen they judge is the one players see. */
export function debugBar(tools = '') {
  if (!store.debug()) return '';
  const rec = log.recording();
  // the test log: switch it on or off, add a remark, hand it over (the slim row has no room for the line count)
  const logging = `${button('dbg-rec', rec ? '● Rec on' : '○ Rec off')} ${button('dbg-note', '📝 Note', { disabled: !rec })} ${button('dbg-log', store.slim() ? 'Send log' : `Send log (${log.count()})`)}`;
  return `<div class="debugbar" data-testid="debugbar">${
    store.slim()
      ? `${logging} ${button('dbg-tools', 'Tools')}`
      : `<b>Debug</b> ${tools}
        ${button('dbg-day-1', '← Day')} <span>${store.today()}</span> ${button('dbg-day+1', 'Day →')}
        ${button('dbg-reset', 'Reset all data')} ${logging} ${button('dbg-clear', 'Clear log')} ${button('dbg-off', 'Debug off')}`
  }</div>`;
}

let menu: Choice[] = []; // what "☰ Menu" offers on the screen on show

// Line icons drawn in the text colour, so they sit with the words beside them (an emoji or an arrow character
// takes the font's own size and colour). 24×24 grid, 2px round strokes.
const ICONS = {
  back: 'M19 12H5M11 18l-6-6 6-6',
  undo: 'M9 14L4 9l5-5M4 9h10.5a5.5 5.5 0 0 1 0 11H11',
  restart: 'M3 12a9 9 0 1 0 2.6-6.4L3 8M3 3v5h5',
  hint: 'M9 18h6M10 21.5h4M12 2.5a6.5 6.5 0 0 0-3.8 11.8c.6.5.8 1.1.8 1.9V16h6v-.8c0-.8.2-1.4.8-1.9A6.5 6.5 0 0 0 12 2.5z',
  menu: 'M4 6h16M4 12h16M4 18h16',
};
export const icon = (name: keyof typeof ICONS) => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONS[name]}"/></svg>`;

/** A small square button: a picture with its word under it. */
export const square = (act: string, picture: string, word: string, opts: { disabled?: boolean } = {}) =>
  button(act, `<span aria-hidden="true">${picture}</span><small>${word}</small>`, { ...opts, cls: 'square' });

/** The frame every game screen shares, one line: the title, the buttons used all the time (`tools`, squares), and
 *  ☰ Menu for what is seldom needed, Home first (`menu`: each value is one of the screen's actions, or a #/ address
 *  to go to). `debugTools` are extra buttons for the debug bar. */
export function shell(o: { title: string; sub: string; tools?: string; menu: Choice[]; body: string; debugTools?: string }): string {
  menu = [{ label: `${icon('back')} Home`, value: '#/' }, { label: 'How to play', value: 'help' }, ...o.menu, { label: 'Close', value: '' }];
  return `${debugBar(button('dbg-play', playLabel()) + (o.debugTools ?? ''))}
    <header class="bar">
      <h1>${o.title}<small>${o.sub}</small></h1>
      ${o.tools ?? ''}
      ${square('menu', icon('menu'), 'Menu')}
    </header>
    ${o.body}`;
}

// Debug auto-play: presses the screen's own one-step debug button ("Play next step for me" / "Play the hint")
// again and again, until the game is over, a dialog opens, or nothing changes any more.
let auto = 0;
const playLabel = () => (auto ? '■ Stop auto-play' : '▶ Auto-play');
const oneStep = () => document.querySelector<HTMLElement>('[data-act="dbg-next"], [data-act="dbg-auto"]');
function autoPlay(on: boolean) {
  clearInterval(auto);
  let [seen, idle] = ['', 0];
  auto = on
    ? window.setInterval(
        () => {
          const now = document.getElementById('app')!.innerText;
          idle = now === seen ? idle + 1 : 0;
          seen = now;
          if (!oneStep() || document.querySelector('dialog') || idle > 6) autoPlay(false);
          else oneStep()!.click();
        },
        Math.max(30, (oneStep()?.dataset.act === 'dbg-next' ? 1500 : 500) * store.pace()), // a bridge step needs time to be read
      )
    : 0;
  const label = document.querySelector('[data-act="dbg-play"]');
  if (label) label.textContent = playLabel();
}

/** True while the debug bar has the screen drawn again: the player has not just arrived, so nothing greets them. */
export let redrawing = false;

/** Handles the debug-bar buttons every screen has. Returns true if it dealt with the action. */
export function debugAction(act: string): boolean {
  const again = () => {
    redrawing = true;
    window.dispatchEvent(new Event('hashchange')); // the router remounts the screen and stops its timers
    redrawing = false;
  };
  if (act === 'dbg-play') {
    autoPlay(!auto);
    return true;
  }
  if (act === 'dbg-note' || act === 'dbg-log') {
    void (act === 'dbg-note' ? addNote() : sendLog());
    return true;
  }
  if (act === 'dbg-rec') log.setRecording(!log.recording()); // the screen is then drawn again, so a log switched on starts with where the tester is
  else if (act === 'dbg-clear') {
    void confirmRestart('Clear the log?', 'Clear', `${log.count()} lines will be erased. Results and saved games are kept.`).then(yes => yes && (log.clear(), again()));
    return true;
  } else if (act === 'dbg-day-1' || act === 'dbg-day+1') store.shiftDay(act === 'dbg-day+1' ? 1 : -1);
  else if (act === 'dbg-reset') {
    void confirmRestart('Erase everything?', 'Erase', 'All results, streaks and saved games will be cleared.').then(yes => yes && (store.resetAll(), again()));
    return true;
  } else if (act === 'dbg-off' || act === 'dbg-tools') store.setDebug(act === 'dbg-tools');
  else return false;
  again();
  return true;
}

/** The tester's own words, written into the log at the moment they noticed something. */
async function addNote() {
  const asked = modal('<h2>Add a note to the log</h2><p>What did you notice? What did you expect instead?</p><textarea rows="5" aria-label="Your note"></textarea>', [
    { label: 'Cancel', value: '' },
    { label: 'Save note', value: 'yes', primary: true },
  ]);
  const box = document.querySelector<HTMLTextAreaElement>('dialog textarea')!;
  box.focus();
  if ((await asked) && box.value.trim()) log.record('NOTE', box.value.trim().replace(/\s*\n\s*/g, ' / '));
}

/** Hands the log over as a text file: the share sheet (Mail, Messages, AirDrop…) on a phone or tablet, a download to the Downloads folder on a computer. */
function sendLog() {
  const file = new File([log.text()], `daily-deal-log-${new Date().toISOString().slice(0, 10)}.txt`, { type: 'text/plain' });
  const download = () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(file);
    a.download = file.name;
    a.click();
  };
  // Mac Safari has a share sheet too, but "Save to Files" there lands in a hidden temp folder: computers (no touch) download.
  if (navigator.maxTouchPoints > 0 && navigator.canShare?.({ files: [file] })) navigator.share({ files: [file], title: 'Daily Deal test log' }).catch((e: Error) => e.name === 'AbortError' || download());
  else download();
}

/** A modal dialog with big buttons. Resolves with the chosen button's value ('' if dismissed). */
export type Choice = { label: string; value: string; primary?: boolean; disabled?: boolean };
/** Coach's speed: what the automatic delays are multiplied by (store.pace). Bridge Coach and Mahjong Coach both have it in their Menu. */
const SPEEDS = [['Relaxed', 1.6], ['Normal', 1], ['Quick', 0.5]] as const;
export const speedItem = () => ({ label: `Coach’s speed: ${(SPEEDS.find(([, x]) => x === store.pace()) ?? SPEEDS[1])[0]}`, value: 'speed' });
/** The Menu's `speed`: asks how fast Coach should talk, and keeps the answer. `also`: what else the speed sets in this game. */
export async function chooseSpeed(also = '') {
  const speed = await modal(
    `<h2>Coach’s speed</h2><p>How long Coach leaves you to read each message${also}. A tap anywhere always hurries Coach along.</p>`,
    SPEEDS.map(([label, x]) => ({ label, value: String(x), primary: x === store.pace() })),
    'menu',
  );
  if (speed) store.setPace(+speed);
}

export function modal(html: string, buttons: Choice[], cls = ''): Promise<string> {
  document.querySelector('dialog')?.remove();
  const d = document.createElement('dialog');
  d.className = cls;
  d.innerHTML = `<div class="dialog-body">${html}</div><form method="dialog" class="dialog-buttons">${buttons
    .map(b => `<button class="btn ${b.primary ? 'primary' : ''}" value="${b.value}" ${b.disabled ? 'disabled' : ''}>${b.label}</button>`)
    .join('')}</form>`;
  document.body.append(d);
  d.showModal();
  return new Promise(resolve =>
    d.addEventListener('close', () => {
      d.remove();
      resolve(d.returnValue);
    }),
  );
}

export const confirmRestart = async (title = 'Start this game again?', yes = 'Start again', detail = 'Your moves so far will be cleared.') =>
  (await modal(`<h2>${title}</h2><p>${detail}</p>`, [
    { label: 'Keep playing', value: '' },
    { label: yes, value: 'yes', primary: true },
  ])) === 'yes';

// A shaky double-tap must not also hit whatever appears under the finger: a card, a link or a dialog button.
// Tests run at pace 0, without the guard; the home title's five-tap debug switch is let through.
let lastTap = -1e9; // event time stamps count from page load, so 0 would swallow a tap in the first quarter second
document.addEventListener(
  'click',
  e => {
    const guarded = store.pace() && !(e.target as Element).closest('[data-act="title"]');
    const ignored = !!guarded && e.timeStamp - lastTap < 250;
    log.tapped(e, ignored);
    if (ignored) {
      e.preventDefault();
      e.stopPropagation();
    } else if (guarded) lastTap = e.timeStamp;
  },
  true,
);

/** Click delegation: calls `on(action, element)` for the nearest [data-act] ancestor of a click. */
export function onAction(root: HTMLElement, on: (act: string, el: HTMLElement) => void) {
  root.onclick = async e => {
    const el = (e.target as HTMLElement).closest<HTMLElement>('[data-act]');
    if (!el || (el as HTMLButtonElement).disabled) return;
    // ☰ Menu: what is chosen there is then handled like any other button of the screen
    const act = el.dataset.act === 'menu' ? await modal('<h2>Menu</h2>', menu, 'menu') : el.dataset.act!;
    if (act.startsWith('#')) location.hash = act;
    else if (act) on(act, el);
  };
}
