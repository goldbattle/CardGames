// What Spider and Pyramid share as daily deals: the stars for a try, and the dialogs before and after it (docs/UX.md §2).
import * as store from './store';
import { modal, stars } from './ui';

type Game = 'spider' | 'pyramid';
const NAME = { spider: 'Spider', pyramid: 'Pyramid' };

/** Stars for the hints used on a try: enough of them and the deal is solved, but for no star. */
export const starsFor = (hints: number) => (hints === 0 ? 3 : hints <= 2 ? 2 : hints <= 5 ? 1 : 0);

/** The stars rule, laid out; with `used`, the line the player is on is marked. */
const rule = (used?: number) =>
  `<ul class="rule">${([[3, 'no hints'], [2, '1 or 2 hints'], [1, '3 to 5 hints'], [0, '6 or more hints']] as const)
    .map(([n, label]) => {
      const mine = used !== undefined && starsFor(used) === n;
      return `<li class="${mine ? 'mine' : ''}"><span class="stars">${stars(n)}</span> ${label}${mine ? ' ← you' : ''}</li>`;
    })
    .join('')}</ul>`;
const AGAIN = 'Try today’s deal as often as you like: your best try is kept.';
/** How today's deal is scored: in the welcome dialog and in How to play. */
export const rules = (used?: number) => `${rule(used)}<p>${AGAIN} Undo is free, and there is no clock.</p>`;

/** Arriving at today's deal. Before it is solved: the goal, how it is scored, and what to play — gives 'help', 'new', or '' for today's deal.
 *  With the solved deal on the table: the day's result — gives 'again', 'new', or '' when just closed. */
export const welcome = (game: Game, goal: string, date: string, at: 'fresh' | 'begun' | 'solved', used: number) =>
  at === 'solved'
    ? modal(
        `<h2>${NAME[game]}: solved today</h2><p class="stars big">${stars(store.stars(game, date))}</p>
        <p data-testid="welcome">Your best today, in <b>${store.result(game, date)}</b> moves. ${AGAIN}</p>
        <p>Tomorrow’s deal arrives in ${store.untilTomorrow()}.</p>`,
        [{ label: 'Try again', value: 'again' }, { label: 'New game', value: 'new', primary: true }],
        'welcome',
      )
    : modal(
        `<h2>${NAME[game]}: today’s deal</h2><p data-testid="welcome"><b>Goal:</b> ${goal}</p>${rules(at === 'begun' ? used : undefined)}`,
        [{ label: 'How to play', value: 'help' }, { label: 'New game', value: 'new' }, { label: at === 'begun' ? 'Continue today’s deal' : 'Play today’s deal', value: '', primary: true }],
        'welcome',
      );

/** A deal is solved (`date`: the day of a daily deal, whose best try is kept). Gives 'again', 'new', 'home', or '' when just closed. */
export function won(game: Game, title: string, what: string, date: string | undefined, moves: number, used: number): Promise<string> {
  const mine = starsFor(used);
  if (date) store.solved(game, date, moves, mine);
  const best = date ? store.stars(game, date)! : 0;
  return modal(
    `<h2>🎉 ${title}</h2><p data-testid="win">${what} in <b>${moves}</b> moves${date ? (used ? `, with ${used} hint${used === 1 ? '' : 's'}` : ', without a hint') : ''}.</p>` +
      (date
        ? `<p class="stars big" data-testid="win-stars">${stars(mine)}</p>${rule(used)}<p>${best > mine ? `Your best today is still ${stars(best)}.` : AGAIN}</p>`
        : '<p>A new game like this one does not count for today.</p>'),
    [{ label: 'Try again', value: 'again' }, { label: 'New game', value: 'new' }, { label: 'Home', value: 'home', primary: true }],
    'welcome',
  );
}

/** No move is left. Nothing is lost by it: go back a move, or begin the deal again. */
export const stuck = (daily: boolean) =>
  modal(
    `<h2>No moves left</h2><p data-testid="stuck">Better luck on the next try — nothing is lost. <b>Undo</b> takes back your last move, and as many before it as you like. Or start this deal again.</p>${daily ? `<p>${AGAIN}</p>` : ''}`,
    [{ label: 'Start again', value: 'restart' }, { label: '↩ Undo', value: 'undo', primary: true }],
  );
