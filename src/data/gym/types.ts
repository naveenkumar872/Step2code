/** A small picture used in picture puzzles. */
export type Fig =
  | { k: 'dots'; n: number }
  | { k: 'arrow'; deg: number }
  | { k: 'shape'; s: 'circle' | 'square' | 'triangle'; fill?: boolean; n?: number };

/** One arc in a series explanation: from these terms to that term, with a label like "+3". */
export interface SeriesLink {
  from: number[];
  to: number;
  label: string;
  /** draw above (default) or below the boxes; used for two series mixed together */
  side?: 'top' | 'bottom';
  say?: string;
}

interface Base {
  id: string;
  level: 1 | 2 | 3 | 4 | 5;
  title: string;
  hints: string[];
  /** One line: the rule in plain words. */
  rule: string;
  /** The same idea written as C (shown after solving). */
  code?: string[];
}

export interface SeriesPuzzle extends Base {
  kind: 'series';
  terms: string[];
  answer: string;
  links: SeriesLink[];
}

export interface FigurePuzzle extends Base {
  kind: 'figure';
  prompt: string;
  /** rows of pictures; null is the missing one */
  grid: (Fig | null)[][];
  options: Fig[];
  answer: number;
  steps: { say: string; hl: [number, number][]; label?: string }[];
}

/**
 * A printed pattern (stars, numbers or letters) on a grid of rows × cols.
 * cell(r, c) uses 1-based row and column numbers and returns '' for a blank.
 */
export interface PatternSpec {
  rows: number;
  cols: number;
  cell: (r: number, c: number) => string;
  /** C code that prints it, and which line to light for spaces / for the printed cells */
  code: string[];
  lit: { space?: number; cell: number };
  /** columns of the table that builds up next to the grid */
  table: ('spaces' | 'stars' | 'count' | 'first' | 'last')[];
  /** optional words for each row in the animation */
  rowSay?: (r: number) => string;
  /** after the pattern is built: arrows and highlights that show WHY the rule works */
  relations?: RelFrame[];
}

/** One "why" step: labelled arrows between cells and/or highlighted cells with a tag. */
export interface RelFrame {
  say: string;
  arcs?: { from: [number, number]; to: [number, number]; label: string }[];
  cells?: [number, number][];
  tag?: string;
}

interface PatBase extends Base {
  spec: PatternSpec;
  /** rows shown in the question (the rest are hidden) */
  shown: number;
}

/** Click the cells to draw the missing rows. */
export interface DrawPuzzle extends PatBase {
  kind: 'pdraw';
}
/** Pick the general rule (a formula or a condition). */
export interface RulePuzzle extends PatBase {
  kind: 'prule';
  question: string;
  options: string[];
  answer: number;
}
/** What is printed at row r, column c? */
export interface ValuePuzzle extends PatBase {
  kind: 'pvalue';
  r: number;
  c: number;
}

/** A word problem solved with a thinking strategy; the explanation builds a table step by step. */
export interface ThinkPuzzle extends Base {
  kind: 'think';
  strategy: string;
  question: string;
  /** a typed answer, or options + index */
  answer: string | number;
  options?: string[];
  frames: { say: string; head?: string[]; rows?: string[][]; hl?: number; big?: string }[];
}

export type Puzzle = SeriesPuzzle | FigurePuzzle | DrawPuzzle | RulePuzzle | ValuePuzzle | ThinkPuzzle;

export type Skill = 'Pattern' | 'Strategy' | 'Compare' | 'Trace' | 'Sequence' | 'Deduce' | 'Number' | 'Aptitude';

export interface Track {
  id: string;
  title: string;
  blurb: string;
  skill: Skill;
  icon: string;
  /** Where this thinking shows up in C. */
  inC: { text: string; slug: string };
  /** How many puzzles the track has (public, for counts). */
  count?: number;
  /** Every puzzle id of this track starts with this. */
  prefix?: string;
  /** Downloads the puzzles (only when needed). */
  load?: () => Promise<Puzzle[]>;
}
