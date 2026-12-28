// What Spider and Pyramid share as daily games: the stars for a try, and the dialogs before and after it (docs/UX.md §2).
import * as store from './store';
import { icon, modal, starRule, stars } from './ui';

type Game = 'spider' | 'pyramid';
const NAME = { spider: 'Spider', pyramid: 'Pyramid' };

/** Stars for a game solved with this many hints. A game played until it was lost earns one as well (store.lost),
 *  and one begun and not finished has none yet (store.played). */
export const starsFor = (hints: number) => (hints === 0 ? 3 : hints <= 2 ? 2 : 1);

/** The stars rule, laid out; `mine` marks the line the player is on. */
const rule = (mine?: number, who?: string) => starRule([[3, 'solved, no hints'], [2, 'solved, 1 or 2 hints'], [1, 'more hints, or lost'], [0, 'started, not finished']], mine, who);
const AGAIN = 'Play today’s game as often as you like: your best try is kept.';
/** How the daily game is scored: in the welcome dialog and in How to play. */
export const rules = (soFar?: number) => `${rule(soFar, 'so far')}<p>${AGAIN} Undo is free, and there is no clock.</p>`;
const best = (game: Game, date: string, mine: number) => (store.stars(game, date)! > mine ? `Your best today is still ${stars(store.stars(game, date))}.` : AGAIN);

/** Arriving at the daily game. Before it is solved: the goal and how it is scored — gives 'help', or '' to play.
 *  With the solved game on the table: the day's result — gives 'again', 'home', 'new' (a practice game), or '' when just closed.
 *  `practice`: a practice game was left under way, so the way back to it ('new') is offered beside today's game. */
export const welcome = (game: Game, goal: string, date: string, at: 'fresh' | 'begun' | 'solved', used: number, practice = false) =>
  at === 'solved'
    ? modal(
        `<h2>${NAME[game]}: today’s game is solved</h2><p class="stars big">${stars(store.stars(game, date))}</p>
        <p data-testid="welcome">Your best today, in <b>${store.result(game, date)}</b> moves. ${AGAIN}</p>
        <p>Tomorrow’s game arrives in ${store.untilTomorrow()}. A practice game does not count for the day.</p>`,
        [{ label: 'Play again', value: 'again' }, { label: 'Home', value: 'home' }, { label: 'Practice game', value: 'new', primary: true }],
        'welcome',
      )
    : modal(
        `<h2>${NAME[game]}: today’s game</h2><p data-testid="welcome"><b>Goal:</b> ${goal}</p>${rules(at === 'begun' ? starsFor(used) : undefined)}`,
        [{ label: 'How to play', value: 'help' }, ...(practice ? [{ label: 'Practice game', value: 'new' }] : []), { label: at === 'begun' ? 'Continue today’s game' : 'Play today’s game', value: '', primary: true }],
        'welcome',
      );

/** A game is solved (`date`: the day of a daily game, whose best try is kept). Gives 'again', 'new', 'home', or '' when just closed. */
export function won(game: Game, title: string, what: string, date: string | undefined, moves: number, used: number): Promise<string> {
  const mine = starsFor(used);
  if (date) store.solved(game, date, moves, mine);
  return modal(
    `<h2>🎉 ${title}</h2><p data-testid="win">${what} in <b>${moves}</b> moves${date ? (used ? `, with ${used} hint${used === 1 ? '' : 's'}` : ', without a hint') : ''}.</p>` +
      (date
        ? `<p class="stars big" data-testid="win-stars">${stars(mine)}</p>${rule(mine)}<p>${best(game, date, mine)}</p>`
        : '<p>A practice game does not count for the day. Today’s game is in the Menu: <b>Daily game</b>.</p>'),
    [{ label: 'Play again', value: 'again' }, { label: 'Practice game', value: 'new' }, { label: 'Home', value: 'home', primary: true }],
    'welcome',
  );
}

/** The game is lost (`title` says how: no move left, no useful one, or none that can still win). Nothing is thrown away
 *  by it, and a daily game played this far keeps a star. Gives 'undo', 'restart', 'home', or '' when just closed. */
export function lost(game: Game, date: string | undefined, title: string): Promise<string> {
  if (date) store.lost(game, date);
  return modal(
    `<h2>${title}</h2>
      <p data-testid="lost">Better luck next time! <b>Try again</b> starts this game afresh. <b>Undo</b> takes back your last move, and as many before it as you like.</p>` +
      (date ? `<p class="stars big" data-testid="lost-stars">${stars(1)}</p>${rule(1)}<p>${best(game, date, 1)}</p>` : ''),
    [{ label: `${icon('undo')} Undo`, value: 'undo' }, { label: 'Home', value: 'home' }, { label: 'Try again', value: 'restart', primary: true }],
    'welcome',
  );
}
