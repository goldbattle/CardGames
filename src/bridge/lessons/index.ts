import type { Lesson } from '../types';

// Curriculum order (docs/BRIDGE.md §5) = the daily rotation. Files not listed are appended.
const ORDER = [
  'count-winners',
  'open-1nt',
  'build-tricks',
  'lead-top-of-sequence',
  'draw-trumps',
  'finesse',
  'raise-partner',
  'third-hand-high',
  'ruff-in-dummy',
  'hold-up',
  'discard-loser',
  'unblock',
  // second set
  'support-partner',
  'lead-towards-honours',
  'second-hand-low',
  'duck-a-round',
  'respond-new-suit',
  'set-up-long-suit',
  'cover-an-honour',
  'safe-hand',
];

const files = import.meta.glob<{ default: Lesson }>('./*.ts', { eager: true });
const all = Object.values(files)
  .map(m => m.default)
  .filter(l => l?.id);
const rank = (l: Lesson) => (ORDER.indexOf(l.id) + 1 || ORDER.length + 1);

export const lessons: Lesson[] = all.sort((a, b) => rank(a) - rank(b) || a.id.localeCompare(b.id));
