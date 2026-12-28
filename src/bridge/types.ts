// The lesson file format. Documented for authors in docs/BRIDGE.md §2.

export type Seat = 'N' | 'E' | 'S' | 'W';
export type Strain = 'C' | 'D' | 'H' | 'S' | 'N';

export interface Question {
  q: string;
  options: string[];
  answer: number;
  explain: string;
}

export interface Step {
  say?: string;
  why?: string;
  hint?: string;
  wrong?: Record<string, string>;
  ask?: Question;
}
export interface CallStep extends Step {
  call: string;
}
export interface CardStep extends Step {
  c: string;
  exact?: boolean;
}

export interface Lesson {
  id: string;
  title: string;
  category: 'Declarer play' | 'Defence' | 'Bidding';
  level: 1 | 2 | 3;
  idea: string;
  dealer: Seat;
  hands: Record<Seat, string>;
  intro: string;
  auction: (string | CallStep)[];
  play?: (string | CardStep)[][];
  autoFrom?: number;
  summary: string;
}
