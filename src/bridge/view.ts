// Bridge Coach screen: tutor chat + table. Interaction spec: docs/UX.md §3.
import { cardHtml, SUIT, type SuitLetter } from '../cards';
import * as store from '../store';
import { button, debugAction, esc, fmt, modal, onAction, shell } from '../ui';
import { accepts, after, compile, legalCall, playable, relabel as renamed, sameSide, SEAT_NAME, SEATS, SUITS } from './engine';
import { lessons } from './lessons';
import type { Question, Seat, Step } from './types';

type Ref =
  | { t: 'intro' }
  | { t: 'ask'; q: Question }
  | { t: 'call'; i: number }
  | { t: 'contract' }
  | { t: 'card'; i: number }
  | { t: 'end' };
interface Msg {
  who: 'coach' | 'you' | 'table';
  html: string;
}
interface Save {
  pos: number;
  order: string[];
  slips: number;
}

const HELP = `<h2>Bridge — the basics</h2>
<ul>
<li>Four players; you are <b>South</b> and North is your partner. Everyone gets 13 cards.</li>
<li><b>Tricks:</b> each player plays one card in turn. You must play the same suit as the first card if you can. The highest card of that suit wins the trick — unless someone plays a <b>trump</b>, which beats every other suit.</li>
<li><b>Bidding:</b> before play, the players bid to decide the <b>contract</b>: how many tricks one side promises (6 + the number bid) and which suit is trumps (NT = no trumps).</li>
<li>The side that wins the bidding has a <b>declarer</b>, who plays both their own cards and partner's hand, the <b>dummy</b>, which is laid face up.</li>
<li><b>Points:</b> Ace 4, King 3, Queen 2, Jack 1 — a quick way to judge how strong a hand is.</li>
</ul>
<p><b>Words Coach uses:</b> <b>major suits</b> are spades and hearts, <b>minor suits</b> diamonds and clubs. <b>Game</b> is a contract big enough to earn a bonus: 3NT (9 tricks), 4♥ or 4♠ (10 tricks). <b>Honours</b> are the A, K, Q, J and 10. To <b>cash</b> a card is simply to play a winner. A <b>stopper</b> is a card that stops the opponents running their suit. An <b>entry</b> is a card that gets the lead into a hand.</p>
<p><b>Here:</b> Coach talks you through one hand. Tap a bid or a card when it is your turn. A wrong choice is never played — Coach explains and you try again. <b>Hint</b> gives a nudge, then the answer.</p>`;

const callText = (call: string) =>
  call === 'P' ? 'Pass' : call === 'X' ? 'Double' : call === 'XX' ? 'Redouble' : call[0] + (call[1] === 'N' ? 'NT' : fmt(SUIT[call[1] as SuitLetter].symbol));
const rankText = (card: string) => (card[1] === 'T' ? '10' : card[1]);
const cardText = (card: string) => fmt(SUIT[card[0] as SuitLetter].symbol) + rankText(card);
const rankNumber = (card: string) => ({ A: 1, K: 13, Q: 12, J: 11, T: 10 })[card[1]] ?? +card[1];
const chip = (card: string) => `<span class="chip">${cardText(card)}</span>`;
const stars = (n: number) => '★'.repeat(n) + '☆'.repeat(3 - n);

export const todaysLesson = (date = store.today()) => lessons[(((store.dayNumber(date) - 1) % lessons.length) + lessons.length) % lessons.length];

export function mountBridge(root: HTMLElement, id?: string): () => void {
  const lesson = lessons.find(l => l.id === id) ?? todaysLesson();
  const c = compile(lesson);
  const day = store.today(); // fixed for this sitting: a lesson finished after midnight counts for the day it was started
  const isDaily = lesson.id === todaysLesson(day).id;
  const contract = c.contract!;
  const dummy = after(contract.declarer, 2);
  const need = contract.level + 6;

  const steps: Ref[] = [{ t: 'intro' }];
  const withAsk = (s: Step, ref: Ref) => steps.push(...(s.ask ? [{ t: 'ask', q: s.ask } as Ref] : []), ref);
  c.calls.forEach((s, i) => withAsk(s, { t: 'call', i }));
  steps.push({ t: 'contract' });
  c.cards.forEach((s, i) => withAsk(s, { t: 'card', i }));
  steps.push({ t: 'end' });

  let pos = 0;
  const mark = c.order.join('') + steps.length; // a save made by an older version of this lesson is ignored
  let order = c.order.slice(); // scripted cards; equivalent cards the player chooses are swapped in
  let slips = 0;
  let log: Msg[] = [];
  let shown = 0; // messages already on screen (newer ones animate in)
  let hold = false; // a finished trick is still on the table
  let nudged = false;
  let revealed = false;
  let shake = '';
  let showAll = false;
  let timer = 0;
  const wrongOptions = new Set<number>();

  const relabel = (text: string) => renamed(c, order, text);
  /** The player chose `card` where the script has another: the two change places. */
  const swap = (i: number, card: string) => {
    const j = order.indexOf(card);
    if (j > i) [order[i], order[j]] = [order[j], order[i]];
  };
  const coach = (text: string) => relabel(text).split(/\n\n+/).forEach(p => log.push({ who: 'coach', html: fmt(p) }));
  const say = (who: Msg['who'], html: string) => log.push({ who, html });
  const count = (t: Ref['t'], upTo = pos) => steps.slice(0, upTo).filter(s => s.t === t).length;
  const callSeat = (i: number) => after(lesson.dealer, i);
  const trickNo = (i: number) => (i >> 2) + 1;

  /** Does this step wait for the player? */
  function waiting(s: Ref): boolean {
    if (s.t === 'call') return callSeat(s.i) === 'S';
    if (s.t === 'card') return c.player.includes(c.seats[s.i]) && trickNo(s.i) < (lesson.autoFrom ?? 14);
    return s.t !== 'contract';
  }

  /** Coach's words before the action of step k. */
  function enter(k: number) {
    const s = steps[k];
    if (s.t === 'intro') {
      coach(lesson.intro);
      say('table', handMsg('Your hand (South)', c.hands.S));
    }
    else if (s.t === 'ask') coach(s.q.q);
    else if (s.t === 'call' && c.calls[s.i].say) coach(c.calls[s.i].say!);
    else if (s.t === 'card') {
      if (s.i === (lesson.autoFrom ?? 14) * 4 - 4) say('table', 'The rest is routine — watch it play out.');
      if (c.cards[s.i].say) coach(c.cards[s.i].say!);
    } else if (s.t === 'end') {
      const made = c.made - need;
      const result = !lesson.play ? '' : made >= 0 ? `made${made ? ' with ' + made + ' extra' : ''} — ${c.made} tricks` : `down ${-made}`;
      if (result) say('table', `<b>${callText(contract.level + contract.strain)} by ${SEAT_NAME[contract.declarer]}: ${result}.</b>`);
      coach(lesson.summary);
      say('table', `<b>Remember:</b> ${fmt(lesson.idea)}`);
    }
  }

  /** The action of step k has happened: record it and add Coach's follow-up. */
  function complete(k: number) {
    const s = steps[k];
    if (s.t === 'ask') {
      say('you', fmt(relabel(s.q.options[s.q.answer])));
      coach(s.q.explain);
    } else if (s.t === 'call') {
      const seat = callSeat(s.i);
      if (seat === 'S') say('you', callText(c.calls[s.i].call));
      else say('table', `${SEAT_NAME[seat]}: <b>${callText(c.calls[s.i].call)}</b>`);
      if (c.calls[s.i].why) coach(c.calls[s.i].why!);
    } else if (s.t === 'contract') {
      const leader = after(contract.declarer);
      const us = contract.declarer === 'S';
      say(
        'table',
        `Contract: <b>${callText(contract.level + contract.strain)}</b> by ${SEAT_NAME[contract.declarer]}. ` +
          (lesson.play ? `${us ? 'We need' : 'They need'} ${need} tricks. ${leader === 'S' ? 'You lead' : SEAT_NAME[leader] + ' leads'}.` : ''),
      );
    } else if (s.t === 'card') {
      if (waiting(s)) say('you', chip(order[s.i]) + (c.seats[s.i] === 'N' ? ' from dummy' : ''));
      if (c.cards[s.i].why) coach(c.cards[s.i].why!);
      if (s.i === 0) say('table', handMsg(`${SEAT_NAME[dummy]} is dummy and puts these down`, c.hands[dummy]));
      if (s.i % 4 === 3) {
        const cards = [3, 2, 1, 0].map(k => `${c.seats[s.i - k]} ${chip(order[s.i - k])}`).join(' ');
        say('table', `Trick ${trickNo(s.i)}: ${cards} — <b>${SEAT_NAME[c.winners[s.i >> 2]]} wins</b>`);
      }
    }
  }

  const score = () => (slips === 0 ? 3 : slips <= 2 ? 2 : 1); // this run's stars

  /** Arrive at steps[pos]. */
  function run() {
    clearTimeout(timer);
    nudged = revealed = false;
    wrongOptions.clear();
    enter(pos);
    store.save('bridge:' + lesson.id, mark, { pos, order, slips } satisfies Save);
    const s = steps[pos];
    if (s.t === 'end') {
      store.setResult('lesson', lesson.id, Math.max(score(), store.result('lesson', lesson.id) ?? 0));
      if (isDaily) store.setResult('bridge', day, Math.max(score(), store.result('bridge', day) ?? 0));
    } else if (!waiting(s)) timer = window.setTimeout(done, (s.t === 'contract' ? 1200 : 900) * store.pace());
    render();
  }

  /** The action at steps[pos] has happened. */
  function done() {
    const s = steps[pos];
    complete(pos);
    pos++;
    if (s.t === 'card' && s.i % 4 === 3) {
      hold = true;
      render();
      timer = window.setTimeout(() => {
        hold = false;
        run();
      }, 1500 * store.pace());
    } else run();
  }

  function replay(to: number) {
    clearTimeout(timer);
    log = [];
    hold = false;
    const played = order; // the player's swaps are re-made one by one, so each old message names the cards it named then
    order = c.order.slice();
    for (let k = 0; k < to; k++) {
      const s = steps[k];
      enter(k);
      if (s.t === 'card') swap(s.i, played[s.i]);
      complete(k);
    }
    shown = log.length;
    pos = to;
    run();
  }

  function restart() {
    order = c.order.slice();
    slips = 0;
    replay(0);
  }

  function wrong(text: string | undefined, generic: string) {
    slips++;
    coach(text ?? (revealed ? 'Not that one — tap the one marked in green.' : generic));
    render();
    shake = '';
  }

  function tapCall(call: string) {
    const s = steps[pos];
    if (s.t !== 'call' || !waiting(s)) return;
    if (call === c.calls[s.i].call) return done();
    shake = call;
    wrong(c.calls[s.i].wrong?.[call], 'Not that one — have another think about what your hand is worth. Tap Hint if you would like a nudge.');
  }

  function tapCard(card: string) {
    const s = steps[pos];
    if (s.t !== 'card' || !waiting(s) || hold) return;
    if (accepts(c, order, s.i, card)) {
      swap(s.i, card);
      return done();
    }
    shake = card;
    // `wrong` replies are keyed by the scripted card names: look up the name of the role this card now plays
    wrong(c.cards[s.i].wrong?.[c.order[order.indexOf(card)]], 'Not that card — try a different one. Tap Hint if you would like a nudge.');
  }

  function tapOption(k: number) {
    const s = steps[pos];
    if (s.t !== 'ask' || hold) return;
    if (k === s.q.answer) return done();
    wrongOptions.add(k);
    coach('Not quite — have another look and try again.');
    render();
  }

  function hint() {
    const s = steps[pos];
    if ((s.t !== 'call' && s.t !== 'card') || !waiting(s) || hold) return;
    const meta = s.t === 'call' ? c.calls[s.i] : c.cards[s.i];
    if (!nudged && meta.hint) {
      nudged = true;
      coach('💡 ' + meta.hint);
    } else if (!revealed) {
      revealed = true;
      if (meta.hint) slips++; // where no hint was written, showing the card is the hint
      log.push({
        who: 'coach',
        html:
          s.t === 'call'
            ? `The answer is <b>${callText(c.calls[s.i].call)}</b> — it is highlighted in the bidding box.`
            : `Play the <b>${cardText(order[s.i])}</b>${c.seats[s.i] === 'N' ? ' from dummy' : ''} — it is highlighted.`,
      });
    }
    render();
  }

  // ---------- rendering ----------

  const sortHand = (cards: string[]) =>
    cards.slice().sort((a, b) => 'SHCD'.indexOf(a[0]) - 'SHCD'.indexOf(b[0]) || rankNumberHigh(b) - rankNumberHigh(a));
  const rankNumberHigh = (card: string) => 'AKQJT98765432'.length - 'AKQJT98765432'.indexOf(card[1]);
  const handMsg = (title: string, cards: string[]) => `${title}<br><span class="dg">${diagram(cards)}</span>`;
  const diagram = (cards: string[]) =>
    SUITS.map(su => `<div>${fmt(SUIT[su].symbol)} ${sortHand(cards.filter(x => x[0] === su)).map(rankText).join(' ') || '—'}</div>`).join('');

  function render() {
    const s = steps[pos];
    const played = count('card');
    const callsDone = count('call');
    const inPlay = pos > steps.findIndex(x => x.t === 'contract');
    const ended = s.t === 'end' && !hold; // the last trick stays on the table first, like every other
    const gone = new Set(order.slice(0, played));
    const left = (seat: Seat) => c.hands[seat].filter(x => !gone.has(x));
    const myTurn = waiting(s) && !hold;
    const turnSeat = s.t === 'card' ? c.seats[s.i] : null; // whose cards are live (nobody's during the bidding)
    const canPlay = s.t === 'card' && myTurn ? playable(c, order, s.i) : [];
    const answer = revealed && s.t === 'card' ? order[s.i] : revealed && s.t === 'call' ? c.calls[s.i].call : '';

    const role = (seat: Seat) =>
      seat === 'S' ? ' (you)' : !inPlay ? (seat === 'N' ? ' (partner)' : '') : seat === dummy ? ' (dummy)' : seat === contract.declarer ? ' (declarer)' : seat === 'N' ? ' (partner)' : '';
    const visible = (seat: Seat) => seat === 'S' || showAll || (seat === dummy && played > 0);
    const cardsRow = (seat: Seat) =>
      `<div class="hand" data-testid="hand-${seat}">${sortHand(left(seat))
        .map(card =>
          cardHtml(
            rankNumber(card),
            card[0] as SuitLetter,
            `data-act="play" data-card="${card}" ${turnSeat === seat && canPlay.includes(card) ? '' : 'disabled'}`,
            [myTurn && s.t === 'card' && !(turnSeat === seat && canPlay.includes(card)) ? 'dim' : '', answer === card ? 'hint' : '', shake === card ? 'shake' : ''].join(' '),
          ),
        )
        .join('')}</div>`;
    const seatBox = (seat: Seat) => {
      const cards = left(seat);
      const asCards = seat === 'S' || (seat === 'N' && visible('N'));
      return `<div class="seat seat-${seat} ${turnSeat === seat && !hold && !ended ? 'turn' : ''}" data-testid="seat-${seat}">
        <div class="seat-name">${SEAT_NAME[seat]}${role(seat)}</div>
        ${asCards ? cardsRow(seat) : visible(seat) ? `<div class="dg">${diagram(cards)}</div>` : `<div class="hidden-hand">${cards.length} cards</div>`}
      </div>`;
    };

    // centre of the table: bidding box, trick, or the full deal at the end
    let centre: string;
    if (ended) {
      centre = `<div class="deal">${SEATS.map(seat => `<div class="deal-${seat}"><b>${SEAT_NAME[seat]}</b><div class="dg">${diagram(c.hands[seat])}</div></div>`).join('')}</div>`;
    } else if (!inPlay) {
      const cols: Seat[] = ['W', 'N', 'E', 'S'];
      const cells = [...Array(cols.indexOf(lesson.dealer)).fill(''), ...c.calls.slice(0, callsDone).map(x => callText(x.call)), s.t === 'call' ? '?' : ''];
      const bid = (call: string, label: string) =>
        `<button type="button" class="call ${answer === call ? 'hint' : ''} ${shake === call ? 'shake' : ''}" data-act="call" data-call="${call}" ${
          s.t === 'call' && myTurn && legalCall(c.calls.slice(0, callsDone).map(x => x.call), call) ? '' : 'disabled'
        }>${label}</button>`;
      centre = `<div class="auction">
          <div class="calls" data-testid="auction">${cols.map(x => `<b>${x}</b>`).join('')}${cells.map(x => `<span>${x}</span>`).join('')}</div>
          <div class="bidbox" data-testid="bidbox">${bid('P', 'Pass')}${bid('X', 'Double')}${bid('XX', 'Redouble')}
            ${[1, 2, 3, 4, 5, 6, 7].map(l => [...'CDHSN'].map(st => bid(l + st, callText(l + st))).join('')).join('')}</div>
        </div>`;
    } else {
      const from = hold ? played - 4 : played - (played % 4);
      const winner = hold ? c.winners[(played >> 2) - 1] : null;
      centre = `<div class="trick" data-testid="trick">${SEATS.map(seat => {
        const i = c.seats.findIndex((x, k) => k >= from && k < played && x === seat);
        return `<div class="trick-${seat} ${winner === seat ? 'won' : ''}">${
          i < 0 ? `<span class="slot"><small>${seat}</small></span>` : cardHtml(rankNumber(order[i]), order[i][0] as SuitLetter, 'disabled')
        }</div>`;
      }).join('')}</div>`;
    }

    const tricks = c.winners.slice(0, played >> 2);
    const ours = tricks.filter(w => sameSide(w, 'S')).length;
    const info = !inPlay
      ? `Dealer: ${SEAT_NAME[lesson.dealer]}`
      : `<b>${callText(contract.level + contract.strain)}</b> by ${SEAT_NAME[contract.declarer]}` +
        (lesson.play ? ` · Tricks — we: <b data-testid="ours">${ours}</b> they: <b>${tricks.length - ours}</b>` : '');
    const status = ended
      ? `Lesson complete ${stars(score())}`
      : hold
        ? `${SEAT_NAME[c.winners[(played >> 2) - 1]]} wins the trick.`
        : s.t === 'intro' || s.t === 'ask'
          ? s.t === 'intro' ? 'Tap Continue when you are ready.' : 'Tap your answer to the question.'
          : s.t === 'call'
            ? myTurn ? 'Your turn to bid: tap a call.' : `${SEAT_NAME[callSeat(s.i)]} is bidding…`
            : s.t === 'card'
              ? myTurn ? (c.seats[s.i] === 'N' ? 'Your turn: tap a card in dummy.' : 'Your turn: tap a card in your hand.') : `${SEAT_NAME[c.seats[s.i]]} to play…`
              : 'The bidding is over.';

    const actions = hold
      ? '' // nothing to tap until the finished trick has cleared
      : ended
      ? button('again', 'Play again') + button('next', 'Next lesson ▶', { cls: 'primary' })
      : s.t === 'intro'
        ? button('continue', 'Continue ▶', { cls: 'primary' })
        : s.t === 'ask'
          ? s.q.options.map((o, k) => button('option', fmt(relabel(o)), { cls: 'option ' + (wrongOptions.has(k) ? 'no' : ''), disabled: wrongOptions.has(k), attrs: `data-k="${k}"` })).join('')
          : myTurn
            ? button('hint', '💡 Hint')
            : '';

    root.innerHTML = shell({
      title: 'Bridge Coach',
      sub: (isDaily ? `Daily #${store.dayNumber(day)} · ` : '') + esc(lesson.title),
      tools:
        button('restart', '⟲ Restart', { disabled: pos === 0 }) +
        `<a class="btn" href="#/lessons">All lessons</a>`,
      debugTools: button('dbg-next', 'Play next step for me') + button('dbg-end', 'Skip to end') + button('dbg-all', showAll ? 'Hide hands' : 'Show all four hands') + button('dbg-layout', store.stacked() ? 'Layout: one column' : 'Layout: side by side'),
      body: `<div class="bridge is-${ended ? 'ended' : inPlay ? 'playing' : 'bidding'}">
        <aside class="chat">
          <div class="coach-head"><span class="avatar">♠</span><span><b>Coach</b><small>${esc(lesson.category)} · ${esc(lesson.title)}</small></span></div>
          <div class="log" data-testid="log">${log.map((m, k) => `<div class="msg ${m.who} ${k >= shown ? 'new' : ''}">${m.html}</div>`).join('')}</div>
          <div class="chat-actions" data-testid="actions">${actions}</div>
        </aside>
        <section class="felt ${ended ? 'ended' : inPlay ? 'playing' : 'bidding'}">
          <div class="info" data-testid="info">${info}</div>
          ${ended || !inPlay ? '' : seatBox('N')}
          <div class="mid">${ended || !inPlay ? '' : seatBox('W')}${centre}${ended || !inPlay ? '' : seatBox('E')}</div>
          <p class="status" role="status" data-testid="status">${status}</p>
          ${ended ? '' : seatBox('S')}
        </section>
      </div>`,
    });
    shown = log.length;
    // newest at the bottom, like any chat — but never past the start of Coach's last bubble (the browser stops at the end if it fits)
    const box = root.querySelector<HTMLElement>('.log')!;
    const last = [...box.querySelectorAll<HTMLElement>('.coach')].at(-1);
    box.scrollTop = last ? last.offsetTop - box.offsetTop - 8 : box.scrollHeight;
  }

  onAction(root, async (a, el) => {
    if (debugAction(a)) return;
    if (a === 'play') tapCard(el.dataset.card!);
    else if (a === 'call') tapCall(el.dataset.call!);
    else if (a === 'option') tapOption(+el.dataset.k!);
    else if (a === 'continue' && steps[pos].t === 'intro') done();
    else if (a === 'hint') hint();
    else if (a === 'again') restart();
    else if (a === 'next') location.hash = '#/bridge/' + lessons[(lessons.indexOf(lesson) + 1) % lessons.length].id;
    else if (a === 'help') modal(HELP, [{ label: 'Got it', value: '', primary: true }]);
    else if (a === 'restart') {
      const yes = await modal('<h2>Start this lesson again?</h2>', [
        { label: 'Keep going', value: '' },
        { label: 'Start again', value: 'yes', primary: true },
      ]);
      if (yes) restart();
    } else if (a === 'dbg-next') {
      if (!hold && steps[pos].t !== 'end') {
        clearTimeout(timer);
        done();
      }
    } else if (a === 'dbg-end') replay(steps.length - 1);
    else if (a === 'dbg-layout') {
      store.setStacked(!store.stacked());
      document.body.classList.toggle('stacked', innerWidth < 900 || store.stacked());
      render();
    } else if (a === 'dbg-all') {
      showAll = !showAll;
      render();
    }
  });
  window.onresize = null;

  const saved = store.load<Save>('bridge:' + lesson.id, mark);
  if (saved && saved.pos < steps.length - 1) {
    // a finished lesson starts afresh, so reopening it never counts as playing it again
    try {
      order = saved.order;
      slips = saved.slips;
      replay(saved.pos);
    } catch {
      restart(); // a damaged save must never leave a blank screen
    }
  } else run();

  return () => clearTimeout(timer);
}
