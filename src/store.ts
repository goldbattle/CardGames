// Everything the app remembers lives in one localStorage entry.
const KEY = 'dailydeal.v1';

interface Data {
  debug: boolean;
  slim: boolean; // debug for a tester: recording, with only the Note and Send log buttons showing
  offset: number; // debug: days added to today's date
  pace: number; // multiplier for automatic delays (tests set 0)
  stacked: boolean; // debug: bridge as one chat-style column even on a wide screen
  results: Record<string, Record<string, number>>; // game → date or lesson id → score ('spider.stars', 'pyramid.stars': date → stars)
  saves: Record<string, { key: string; state: unknown }>; // one in-progress game per solitaire game and per bridge lesson
}
const fresh = (): Data => ({ debug: false, slim: false, offset: 0, pace: 1, stacked: false, results: {}, saves: {} });

const plain = (x: unknown): x is object => !!x && typeof x === 'object' && !Array.isArray(x);
const table = (x: unknown) => plain(x) && Object.values(x).every(plain);
function read(): Data {
  try {
    const d: Data = { ...fresh(), ...JSON.parse(localStorage.getItem(KEY) ?? '{}') };
    // a damaged entry must never leave a blank screen: the parts every screen relies on are checked
    if (!table(d.results)) d.results = {};
    if (!table(d.saves)) d.saves = {};
    if (!Number.isInteger(d.offset) || Math.abs(d.offset) > 40_000) d.offset = 0;
    return d;
  } catch {
    return fresh();
  }
}
let data = read();
function write() {
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
  } catch {
    // storage blocked or full: keep playing, just without saving
  }
}

const iso = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const noon = (date: string) => new Date(date + 'T12:00:00');

/** Today's date (local), shifted by the debug day offset. */
export function today(): string {
  const d = new Date();
  d.setDate(d.getDate() + data.offset);
  return iso(d);
}
/** 1 on 1 January 2026, counting up. */
export const dayNumber = (date: string) => Math.round((noon(date).getTime() - noon('2026-01-01').getTime()) / 86_400_000) + 1;
export const isToday = (ms: number) => iso(new Date(ms)) === iso(new Date());
export const niceDate = (date: string, names: 'short' | 'long' = 'short', weekday = true) =>
  noon(date).toLocaleDateString(undefined, { weekday: weekday ? names : undefined, day: 'numeric', month: names });

export const debug = () => data.debug;
/** Everything saved, as text (for the test log). */
export const snapshot = () => JSON.stringify(data);
export const pace = () => data.pace;
export function setPace(pace: number) {
  data.pace = pace;
  write();
}
export const stacked = () => data.stacked;
export function setStacked(on: boolean) {
  data.stacked = on;
  write();
}
export const slim = () => data.slim;
export function setDebug(on: boolean, slim = false) {
  data.debug = on;
  data.slim = slim;
  if (!on) data.offset = 0;
  write();
}
export function shiftDay(by: number) {
  data.offset += by;
  write();
}
export function resetAll() {
  data = { ...fresh(), debug: data.debug, slim: data.slim, pace: data.pace, stacked: data.stacked };
  write();
}

export const result = (game: string, key: string): number | undefined => data.results[game]?.[key];
export function setResult(game: string, key: string, score: number) {
  (data.results[game] ??= {})[key] = score;
  write();
}
/** Stars (0–3) for a day's game, undefined while it is not played. A game begun and not finished has none (0), and so has one
 *  solved with too many hints. Bridge keeps its stars as the result; Spider and Pyramid keep their moves as the result and the
 *  stars beside it — a deal solved before stars were kept counts as one. */
const starsIn = (results: Data['results'], game: string, date: string): number | undefined =>
  game === 'bridge' ? results.bridge?.[date] : (results[game + '.stars']?.[date] ?? (Number.isFinite(results[game]?.[date]) ? 1 : undefined));
export const stars = (game: string, date: string) => starsIn(data.results, game, date);
/** The day's game was begun: the day counts as played, for the streak, with no stars until the game is finished. */
export function played(game: string, date: string) {
  if (stars(game, date) === undefined) setResult(game === 'bridge' ? game : game + '.stars', date, 0);
}
/** The day's game was played until it could not be won: one star for getting that far, unless the day has more already. */
export const lost = (game: string, date: string) => setResult(game + '.stars', date, Math.max(1, stars(game, date) ?? 0));
/** Played to its end, not only begun: a bridge lesson to its summary, a solitaire game solved — or lost. Each earns a star
 *  (a game solved under the old rule could have none: it has its moves). */
export const finished = (game: string, date: string) => (stars(game, date) ?? 0) > 0 || !!result(game, date);
/** A solitaire game that ended lost and has not been solved since: it has its star, and no moves to show. */
export const endedLost = (game: string, date: string) => game !== 'bridge' && finished(game, date) && !result(game, date);
/** A solitaire daily solved: the day keeps its fewest moves and its most stars. */
export function solved(game: string, date: string, moves: number, earned: number) {
  setResult(game + '.stars', date, Math.max(earned, stars(game, date) ?? 0));
  setResult(game, date, Math.min(moves, result(game, date) ?? Infinity));
}
/** How long until the next day's deals, in words: "5 h 12 min". */
export function untilTomorrow(now = new Date()) {
  const min = Math.ceil((new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1).getTime() - now.getTime()) / 60_000);
  return (min >= 60 ? `${Math.floor(min / 60)} h ` : '') + `${min % 60} min`;
}
/** Days in a row the game was played, finished or not, ending today (or yesterday if today is not played yet). */
export function streak(game: string): number {
  const d = noon(today());
  const on = () => stars(game, iso(d)) !== undefined;
  if (!on()) d.setDate(d.getDate() - 1);
  let n = 0;
  for (; on(); d.setDate(d.getDate() - 1)) n++;
  return n;
}

export const GAMES = ['bridge', 'spider', 'pyramid', 'mahjong'] as const;
/** The day a game joined the dailies. A day before it was full without it: the days already played keep their gold. */
const SINCE: Record<string, string> = { mahjong: '2026-12-28' };
/** How many daily games there were to play on a day. */
export const gamesOn = (date: string) => GAMES.filter(g => !(SINCE[g] > date)).length;
/** `days` are day numbers, oldest first: the longest run of days in a row, and the run that reaches today (or yesterday, while today is still to play). */
function runs(days: number[], now: number) {
  let [run, longest, streak] = [0, 0, 0];
  days.forEach((d, i) => {
    run = i && d === days[i - 1] + 1 ? run + 1 : 1;
    longest = Math.max(longest, run);
    if (d >= now - 1) streak = run;
  });
  return { streak, longest };
}
/**
 * The numbers on the home and stats screens, all worked out from the stored results: a game is played (`done`) on a day it has
 * stars for — none, if it was begun and not finished. `scores` are those of the finished ones: stars in bridge, moves in the others.
 * Days after `day` are left out (the debug day buttons can leave some), and so are the stars kept per lesson.
 */
export function stats(day = today(), results = data.results) {
  const now = dayNumber(day);
  const each = new Map<string, number>(); // date → how many of the games were done
  const games = GAMES.map(game => {
    const of = results[game] ?? {};
    const dates = [...new Set([...Object.keys(of), ...Object.keys(results[game + '.stars'] ?? {})])]
      .filter(d => /^\d{4}-\d\d-\d\d$/.test(d) && d <= day && Number.isFinite(starsIn(results, game, d)))
      .sort();
    const scores = dates.map(d => of[d]).filter(n => Number.isFinite(n) && n > 0);
    const days = dates.map(dayNumber);
    for (const d of dates) each.set(d, (each.get(d) ?? 0) + 1);
    return {
      game,
      done: days.length,
      ...runs(days, now),
      rate: days.length / (now - (days[0] ?? now) + 1), // of all the days since the first one done
      average: scores.reduce((a, b) => a + b, 0) / (scores.length || 1),
      lowest: Math.min(...scores),
      scores,
      stars: dates.map(d => starsIn(results, game, d) ?? 0),
    };
  });
  const played = [...each.keys()].sort();
  const week = Array.from({ length: 7 }, (_, i) => {
    const d = noon(day);
    d.setDate(d.getDate() - 6 + i);
    return { date: iso(d), done: each.get(iso(d)) ?? 0, of: gamesOn(iso(d)) };
  });
  return { games, played: played.length, perfect: played.filter(d => each.get(d) === gamesOn(d)).length, ...runs(played.map(dayNumber), now), week };
}

export function load<T>(game: string, key: string): T | undefined {
  const s = data.saves[game];
  return s?.key === key ? (s.state as T) : undefined;
}
export function save(game: string, key: string, state: unknown) {
  data.saves[game] = { key, state };
  write();
}
