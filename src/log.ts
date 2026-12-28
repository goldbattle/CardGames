// The test log. In debug mode everything the tester does and everything the app answers is written down,
// one line each, and kept on the device until they press "Send log". Nothing is recorded outside debug mode.
// How to read one: docs/PLAN.md, "Test log".
import * as store from './store';

declare const __BUILD__: string; // when this copy of the app was built (vite.config.ts)

const KEY = 'dailydeal.log';
const MAX = 3000; // lines kept; the oldest are dropped first
let lines: string[] = [];
try {
  const kept: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]');
  if (Array.isArray(kept)) lines = kept.map(String);
} catch {
  // a damaged log is simply started again
}

const clean = (text: string | null | undefined, max = 600) => (text ?? '').replace(/\s+/g, ' ').trim().slice(0, max);
let started = false;
let unsaved = false;

// Recording can be paused from the debug bar ("Rec on" / "Rec off"); the choice is remembered on the device.
const OFF = KEY + '.off';
let paused = false;
try {
  paused = localStorage.getItem(OFF) !== null;
} catch {
  // storage blocked: recording is simply on for this visit
}
export const recording = () => store.debug() && !paused;

/** Adds one line (only in debug mode, and only while recording is on). `kind` is the first word after the time: tap, status, coach, NOTE… */
export function record(kind: string, text: string) {
  if (!recording()) return;
  if (!started) {
    started = true; // each page load begins with the facts needed to reproduce what the tester saw
    const installed = matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true; // the second is iOS
    record('session', `${new Date().toISOString()} · built ${__BUILD__} · ${innerWidth}x${innerHeight} @${devicePixelRatio}x · ${installed ? 'installed app' : 'browser tab'} · touch points ${navigator.maxTouchPoints} · ${navigator.language} · ${navigator.userAgent}`);
  }
  lines.push(`${new Date().toISOString().slice(11, 23)} ${kind.padEnd(7)} ${clean(text, 2000)}`);
  if (lines.length > MAX) lines.splice(0, lines.length - MAX);
  if (unsaved) return;
  unsaved = true; // one write for everything recorded in the same moment
  queueMicrotask(() => {
    unsaved = false;
    try {
      localStorage.setItem(KEY, JSON.stringify(lines));
    } catch {
      // storage full or blocked: the log then lasts only until the page is closed
    }
  });
}

/** One tap or click: what it landed on, where on the screen, and whether the double-tap guard threw it away. */
export function tapped(e: MouseEvent, ignored: boolean) {
  if (!recording()) return;
  const at = e.target as Element;
  const hit = at.closest<HTMLElement>('[data-act], a, button');
  // a tap falls through anything switched off (style.css), so that is found by position: the last one drawn under the finger
  const under = (b: HTMLElement, r = b.getBoundingClientRect()) => e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
  // (the bridge screen as a whole hurries Coach along: a switched-off card or bid under the finger says more than that)
  const off = (hit && hit.dataset.act !== 'hurry') || at.closest('dialog') ? undefined : [...document.querySelectorAll<HTMLElement>('button:disabled')].reverse().find(b => under(b));
  const el = off ?? hit;
  const what = el
    ? [
        el.dataset.act ?? (el.matches('a') ? 'link ' + el.getAttribute('href') : 'button'),
        ...Object.entries(el.dataset).filter(([k]) => k !== 'act' && k !== 'testid').map(([k, v]) => `${k}=${v}`),
        el.matches('a') ? '' : `"${clean(el.getAttribute('aria-label') ?? el.innerText, 40)}"`,
        off ? '(switched off: nothing happens)' : '',
      ].filter(Boolean).join(' ')
    : `nothing (${at.tagName.toLowerCase()}${clean(at.getAttribute('class')) && '.' + clean(at.getAttribute('class')).replace(/ /g, '.')})`;
  said = ''; // what the app says next is written down even if it says the same thing again
  record('tap', `${what} at ${Math.round(e.clientX)},${Math.round(e.clientY)}${ignored ? ' — IGNORED, too soon after the last tap' : ''}`);
}

// What the app shows in answer: Coach's messages, dialogs, and the status and score lines of the game on screen.
const seen = new WeakSet<Element>();
let said = '';
new MutationObserver(() => {
  if (!recording()) return;
  for (const el of document.querySelectorAll<HTMLElement>('.msg.new, dialog')) {
    if (seen.has(el)) continue;
    seen.add(el);
    record(el.matches('dialog') ? 'dialog' : el.classList[1], el.innerText); // .msg coach | you | table
  }
  const now = ['status', 'info', 'runs', 'moves'].map(id => clean(document.querySelector<HTMLElement>(`[data-testid="${id}"]`)?.innerText)).filter(Boolean).join(' · ');
  if (now && now !== said) record('status', (said = now));
}).observe(document.body, { childList: true, subtree: true });

addEventListener('error', e => record('ERROR', `${e.message} (${e.filename}:${e.lineno})`));
addEventListener('unhandledrejection', e => record('ERROR', String((e.reason as Error | undefined)?.stack ?? e.reason)));

/** Pauses or resumes recording. The log itself says where the gap is. */
export function setRecording(on: boolean) {
  if (!on) record('log', 'recording switched off');
  paused = !on;
  try {
    if (on) localStorage.removeItem(OFF);
    else localStorage.setItem(OFF, '1');
  } catch {
    // not remembered for next time, that is all
  }
  if (on) record('log', 'recording switched on');
}

/** Empties the log. The next line recorded begins it again with a session heading. */
export function clear() {
  lines = [];
  started = false;
  said = '';
  try {
    localStorage.removeItem(KEY);
  } catch {
    // nothing was stored
  }
}

export const count = () => lines.length;
/** The whole log as a text file, ending with the saved games so the exact deals can be set up again. */
export const text = () =>
  [`Daily Deal test log · ${lines.length} lines · exported ${new Date().toISOString()}`, ...lines, '', 'Saved data when exported (results and the games in progress):', store.snapshot()].join('\n');
