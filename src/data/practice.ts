import type { QuickCheck } from './worked';

/**
 * Practice problems: the student does all 6 steps. In `story`, [[words|in|why]] is an input,
 * [[words|out|why]] the output and [[words|no|why]] a detail that is not needed.
 * Tests pass when the program's output CONTAINS `expect`.
 */
export interface Practice {
  slug: string;
  n: number;
  level: 'Easy' | 'Medium' | 'Hard';
  title: string;
  minutes: number;
  skills: string[];
  story: string;
  /** exactly what to print, shown in the code step */
  format: string;
  hand: { question: string; answer: string; traps: Record<string, string>; head: string[]; rows: string[][]; says: string[]; result: string };
  plan: string[];
  edges: QuickCheck[];
  starter: string[];
  solution: string[];
  tests: { name: string; input: string; expect: string; hidden?: boolean }[];
  /** 2–3 hints for each of steps 1–5 */
  hints: string[][];
}

/** Public titles only (for lists and counts). The full PRACTICE items are in practice.free.ts (item 1) and practice.paid.ts (the rest, sent only to students whose plan includes it). */
export type PracticeMeta = Pick<Practice, 'slug' | 'n' | 'level' | 'title' | 'minutes' | 'skills'>;
export const PRACTICE: PracticeMeta[] = [
  {
    slug: "temperature",
    n: 1,
    level: "Easy",
    title: "Weather app: °C to °F",
    minutes: 10,
    skills: [
      "float",
      "formula",
      "scanf / printf"
    ]
  },
  {
    slug: "even-odd",
    n: 2,
    level: "Easy",
    title: "Even or odd token",
    minutes: 10,
    skills: [
      "%",
      "if-else"
    ]
  },
  {
    slug: "grade",
    n: 3,
    level: "Easy",
    title: "Marks to grade",
    minutes: 12,
    skills: [
      "else-if ladder",
      "boundaries",
      "input checking"
    ]
  },
  {
    slug: "leap-year",
    n: 4,
    level: "Medium",
    title: "Leap year checker",
    minutes: 15,
    skills: [
      "&&",
      "||",
      "tricky boundaries"
    ]
  },
  {
    slug: "electricity",
    n: 5,
    level: "Medium",
    title: "Electricity bill with slabs",
    minutes: 15,
    skills: [
      "slabs",
      "else-if",
      "careful arithmetic"
    ]
  },
  {
    slug: "digit-sum",
    n: 6,
    level: "Medium",
    title: "Sum of digits of a roll number",
    minutes: 15,
    skills: [
      "while loop",
      "% 10 and / 10"
    ]
  },
  {
    slug: "prime",
    n: 7,
    level: "Medium",
    title: "Is it a prime number?",
    minutes: 18,
    skills: [
      "loop with early stop",
      "divisibility",
      "special cases 0, 1, 2"
    ]
  },
  {
    slug: "vowels",
    n: 8,
    level: "Hard",
    title: "Count vowels in a name",
    minutes: 18,
    skills: [
      "strings",
      "characters",
      "loop until \\0",
      "||"
    ]
  },
  {
    slug: "max-min",
    n: 9,
    level: "Hard",
    title: "Highest and lowest marks",
    minutes: 20,
    skills: [
      "arrays",
      "max and min",
      "starting values"
    ]
  },
  {
    slug: "most-common",
    n: 10,
    level: "Hard",
    title: "Most common quiz score",
    minutes: 25,
    skills: [
      "counting array",
      "frequency",
      "ties"
    ]
  }
];

