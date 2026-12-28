// What Spider and Pyramid share as daily deals: the stars for a deal, and the dialogs before and after it (docs/UX.md §2).
import * as store from './store';
import { figures, modal, stars } from './ui';

type Game = 'spider' | 'pyramid';
const NAME = { spider: 'Spider', pyramid: 'Pyramid' };
const count = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;

/** This try's stars — the same steps as in bridge, where wrong taps and shown answers are counted. */
export const starsFor = (hints: number) => (hints === 0 ? 3 : hints <= 2 ? 2 : 1);

/** How a daily is scored, and that it cannot be lost: short enough for the welcome dialog on a small phone. */
const SCORING = `<p><b>Stars:</b> ★★★ for solving it without a hint, ★★ with one or two hints, ★ with more.</p>
<p><b>You cannot lose:</b> Undo is free, there is no clock, and the deal stays open until midnight.</p>`;
/** The same with the small print, for How to play. */
export const RULES = `<p><b>Today’s deal</b> is the same for everyone.</p>${SCORING}
<p>Your best try of the day is the one that counts, and fewer moves is better. A day left unsolved earns no stars and ends your run of days. Practice deals do not count.</p>`;

/** The player's numbers under a daily: that day's stars over all three games, and this game's run of days. */
function numbers(game: Game, date: string) {
  const s = store.stats(date);
  const g = s.games.find(x => x.game === game)!;
  const days = (n: number) => (n === 1 ? 'day' : 'days');
  return figures([[s.stars, `of 9 stars ${date === store.today() ? 'today' : 'that day'}`], [g.streak, `${days(g.streak)} in a row`], [g.longest, 'longest run'], [g.done, `${days(g.done)} solved`]]);
}

/** A game opened on today's deal, not begun or already solved: the goal and how the day is scored, or the day's result — and what to play. */
export function welcome(game: Game, goal: string, date: string): Promise<string> {
  const moves = store.result(game, date);
  return moves
    ? modal(
        `<h2>${NAME[game]}: solved today</h2><p data-testid="welcome">Your best today: <b class="stars">${stars(store.stars(game, date))}</b> in <b>${moves}</b> moves.</p>${numbers(game, date)}
        <p>Play it again to do better — the best try of the day counts. A practice deal does not count.</p>`,
        [{ label: 'Home', value: 'home' }, { label: 'Practice deal', value: 'new' }, { label: 'Play it again', value: 'again', primary: true }],
      )
    : modal(
        `<h2>${NAME[game]}: today’s deal</h2><p data-testid="welcome"><b>Goal:</b> ${goal}</p>${SCORING}`,
        [{ label: 'How to play', value: 'help' }, { label: 'Practice deal', value: 'new' }, { label: 'Play today’s deal', value: '', primary: true }],
      );
}

/** A deal is solved (`date`: the day of a daily deal). A daily's result is kept; the dialog shows this try, the day's best and the player's numbers. */
export function won(game: Game, title: string, what: string, date: string | undefined, moves: number, hints: number): Promise<string> {
  const earned = starsFor(hints);
  if (date) store.solved(game, date, moves, earned);
  const best = date && (store.stars(game, date) > earned || store.result(game, date)! < moves) ? ` Your best today: ${stars(store.stars(game, date))} in ${store.result(game, date)} moves.` : '';
  return modal(
    `<h2>🎉 ${title}</h2><p data-testid="win">${what} in <b>${moves}</b> moves${hints ? `, with ${count(hints, 'hint')}` : ', without a hint'}.</p>` +
      (date
        ? `<p class="stars big" data-testid="win-stars">${stars(earned)}</p>
          <p>${earned === 3 ? 'Three stars — the most a deal can earn.' : 'Three stars are for solving it without a hint: tap Play again to try.'}${best}</p>${numbers(game, date)}`
        : '<p>This was a practice deal: it does not count for today’s score.</p>'),
    [{ label: 'Home', value: 'home' }, { label: 'New deal', value: 'new' }, { label: 'Play again', value: 'again', primary: true }],
  );
}

/** No move is left. Nothing is lost by it: go back a move, or begin the deal again. */
export function stuck(game: Game, date: string | undefined): Promise<string> {
  const run = store.streak(game);
  return modal(
    `<h2>No moves left</h2><p data-testid="stuck">Better luck on the next try — nothing is lost. <b>Undo</b> takes back your last move, and as many before it as you like. Or start this deal again.</p>` +
      (date && !store.result(game, date) ? `<p>Today’s deal stays open until midnight${run ? `, and solving it keeps your run of ${count(run, 'day')} going` : ''}.</p>` : ''),
    [{ label: 'Start again', value: 'restart' }, { label: '↩ Undo', value: 'undo', primary: true }],
  );
}
