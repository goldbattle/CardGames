// The test log. In debug mode everything the tester does and everything the app answers is written down,
// one line each, and kept on the device until they press "Send log". Nothing is recorded outside debug mode.
// How to read one: docs/UX.md §8.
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

/** Adds one line (debug mode only). `kind` is the first word after the time: tap, status, coach, NOTE… */
export function record(kind: string, text: string) {
  if (!store.debug()) return;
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
  if (!store.debug()) return;
  const at = e.target as Element;
  const el = at.closest<HTMLElement>('[data-act], a, button');
  const what = el
    ? [
        el.dataset.act ?? (el.matches('a') ? 'link ' + el.getAttribute('href') : 'button'),
        ...Object.entries(el.dataset).filter(([k]) => k !== 'act' && k !== 'testid').map(([k, v]) => `${k}=${v}`),
        el.matches('a') ? '' : `"${clean(el.getAttribute('aria-label') ?? el.innerText, 40)}"`,
      ].filter(Boolean).join(' ')
    : `nothing (${at.tagName.toLowerCase()}${clean(at.getAttribute('class')) && '.' + clean(at.getAttribute('class')).replace(/ /g, '.')})`;
  said = ''; // what the app says next is written down even if it says the same thing again
  record('tap', `${what} at ${Math.round(e.clientX)},${Math.round(e.clientY)}${ignored ? ' — IGNORED, too soon after the last tap' : ''}`);
}

// What the app shows in answer: Coach's messages, dialogs, and the status and score lines of the game on screen.
const seen = new WeakSet<Element>();
let said = '';
new MutationObserver(() => {
  if (!store.debug()) return;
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

export const count = () => lines.length;
/** The whole log as a text file, ending with the saved games so the exact deals can be set up again. */
export const text = () =>
  [`Daily Deal test log · ${lines.length} lines · exported ${new Date().toISOString()}`, ...lines, '', 'Saved data when exported (results and the games in progress):', store.snapshot()].join('\n');
