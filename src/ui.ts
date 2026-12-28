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

export const button = (act: string, label: string, opts: { cls?: string; disabled?: boolean; attrs?: string } = {}) =>
  `<button type="button" class="btn ${opts.cls ?? ''}" data-act="${act}" ${opts.disabled ? 'disabled' : ''} ${opts.attrs ?? ''}>${label}</button>`;

/** The yellow debug bar: a screen's own tools first, then the tools every screen has. Empty outside debug mode. */
export const debugBar = (tools = '') =>
  store.debug()
    ? `<div class="debugbar" data-testid="debugbar"><b>Debug</b> ${tools}
        ${button('dbg-day-1', '← Day')} <span>${store.today()}</span> ${button('dbg-day+1', 'Day →')}
        ${button('dbg-reset', 'Reset all data')} ${button('dbg-note', '📝 Note')} ${button('dbg-log', `Send log (${log.count()})`)} ${button('dbg-off', 'Debug off')}</div>`
    : '';

/** The frame every game screen shares. `debugTools` are extra buttons for the debug bar. */
export function shell(o: { title: string; sub: string; tools: string; body: string; debugTools?: string }): string {
  return `${debugBar(button('dbg-play', playLabel()) + (o.debugTools ?? ''))}
    <header class="bar">
      <a class="btn" href="#/" data-testid="home">← Home</a>
      <h1>${o.title}<small>${o.sub}</small></h1>
      ${button('help', 'How to play')}
    </header>
    <nav class="tools">${o.tools}</nav>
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

/** Handles the debug-bar buttons every screen has. Returns true if it dealt with the action. */
export function debugAction(act: string): boolean {
  const again = () => window.dispatchEvent(new Event('hashchange')); // the router remounts the screen and stops its timers
  if (act === 'dbg-play') {
    autoPlay(!auto);
    return true;
  }
  if (act === 'dbg-note' || act === 'dbg-log') {
    void (act === 'dbg-note' ? addNote() : sendLog());
    return true;
  }
  if (act === 'dbg-day-1' || act === 'dbg-day+1') store.shiftDay(act === 'dbg-day+1' ? 1 : -1);
  else if (act === 'dbg-reset') {
    void confirmRestart('Erase everything?', 'Erase', 'All results, streaks and saved games will be cleared.').then(yes => yes && (store.resetAll(), again()));
    return true;
  } else if (act === 'dbg-off') store.setDebug(false);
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

/** Hands the log over as a text file: the phone's share sheet (Mail, Messages, AirDrop…) where there is one, a download elsewhere. */
function sendLog() {
  const file = new File([log.text()], `daily-deal-log-${new Date().toISOString().slice(0, 10)}.txt`, { type: 'text/plain' });
  const download = () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(file);
    a.download = file.name;
    a.click();
  };
  if (navigator.canShare?.({ files: [file] })) navigator.share({ files: [file], title: 'Daily Deal test log' }).catch((e: Error) => e.name === 'AbortError' || download());
  else download();
}

/** A modal dialog with big buttons. Resolves with the chosen button's value ('' if dismissed). */
export function modal(html: string, buttons: { label: string; value: string; primary?: boolean }[]): Promise<string> {
  document.querySelector('dialog')?.remove();
  const d = document.createElement('dialog');
  d.innerHTML = `<div class="dialog-body">${html}</div><form method="dialog" class="dialog-buttons">${buttons
    .map(b => `<button class="btn ${b.primary ? 'primary' : ''}" value="${b.value}">${b.label}</button>`)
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

export const confirmRestart = async (title = 'Start this deal again?', yes = 'Start again', detail = 'Your moves so far will be cleared.') =>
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
  root.onclick = e => {
    const el = (e.target as HTMLElement).closest<HTMLElement>('[data-act]');
    if (el && !(el as HTMLButtonElement).disabled) on(el.dataset.act!, el);
  };
}
