import type { Fix, TestCase } from '@/lib/cbugs';
import type { QuickCheck } from '@/data/worked';

/** Bit's 5-step debugging method. */
export const DEBUG_STEPS = [
  { name: 'See it', short: 'What did it print? What should it print?' },
  { name: 'Repeat it', short: 'Find the smallest input that shows the bug' },
  { name: 'Guess where', short: 'Which line looks suspicious?' },
  { name: 'Trace it', short: 'Step through. The first wrong value is the bug' },
  { name: 'Fix & retest', short: 'Change one thing, run every test again' },
];

export type DebugTrace =
  | { kind: 'diff'; input: string; watch: string[]; say: string }
  | { kind: 'tokens'; line: number; tokens: { t: string; say: string; bad?: boolean; line?: number }[] };

export interface DebugRound {
  guess: { line: number; why: string; wrong: Record<number, string> };
  trace: DebugTrace;
  fix: Fix & { why: string };
  /** Said after the retest (when bugs are left, what to do next). */
  after: string;
}

export interface DebugWorked {
  slug: string;
  level: 'Simple' | 'Medium' | 'Hard';
  title: string;
  tagline: string;
  skills: string[];
  goal: string;
  code: string[];
  tests: TestCase[];
  see: string;
  repeat: QuickCheck;
  rounds: DebugRound[];
  remember: string[];
}

/** Public titles only (for lists and counts). The full DEBUG_WORKED items are in worked.free.ts (item 1) and worked.paid.ts (the rest, sent only to students whose plan includes it). */
export type DebugWorkedMeta = Pick<DebugWorked, 'slug' | 'level' | 'title' | 'tagline' | 'skills'>;
export const DEBUG_WORKED: DebugWorkedMeta[] = [
  {
    slug: "shop-bill",
    level: "Simple",
    title: "The shop bill that will not compile",
    tagline: "A compile error: read the message, find the real line.",
    skills: [
      "compile errors",
      "reading gcc messages",
      "semicolons"
    ]
  },
  {
    slug: "average-marks",
    level: "Medium",
    title: "The average that is a little bit wrong",
    tagline: "A wrong answer: no error, no warning, just the wrong number.",
    skills: [
      "wrong output",
      "choosing a test input",
      "integer division"
    ]
  },
  {
    slug: "sum-to-n",
    level: "Hard",
    title: "Sum of 1 to n: two bugs hiding together",
    tagline: "Fix one bug, retest, and find the second one.",
    skills: [
      "garbage values",
      "warnings",
      "off-by-one",
      "loop trace"
    ]
  }
];

