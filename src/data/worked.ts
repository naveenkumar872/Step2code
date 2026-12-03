/**
 * Worked examples: one problem solved in front of the student with the 6-step method.
 * In `story`, [[words|in|why]] marks an input, [[words|out|why]] the output, [[words|no|why]] a detail we do not need.
 */
export interface QuickCheck {
  q: string;
  options: string[];
  answer: number;
  why: string;
}

export interface WorkedExample {
  slug: string;
  level: 'Simple' | 'Medium' | 'Hard';
  title: string;
  tagline: string;
  skills: string[];
  story: string;
  understandCheck: QuickCheck;
  hand: { intro: string; head: string[]; rows: string[][]; says: string[]; result: string };
  handCheck: QuickCheck;
  plan: { text: string; why: string }[];
  planCheck: QuickCheck;
  edges: { input: string; wrong: string; fix: string }[];
  edgeCheck: QuickCheck;
  code: string[];
  /** which code lines each plan step became */
  map: { step: string; lines: number[]; say: string }[];
  codeCheck: QuickCheck;
  tests: { name: string; input: string; expect: string }[];
  trace?: { loopLine: number; watch: string[]; input: string; note: string };
  /** Interview-style statement: worked examples and limits, shown before the story is taken apart. */
  problem?: { examples: { input: string; output: string; explain: string }[]; constraints: string[] };
  /** The slow idea and the smart idea, compared before the plan. */
  approaches?: { name: string; idea: string; time: string; space: string; pick?: boolean }[];
}

export const STEPS = [
  { name: 'Understand', short: 'Find the inputs and the output' },
  { name: 'Solve by hand', short: 'Work one example on paper' },
  { name: 'Plan in English', short: 'Write the steps in order' },
  { name: 'Edge cases', short: 'Ask what could break it' },
  { name: 'Write the C code', short: 'Turn each step into code' },
  { name: 'Test & dry run', short: 'Run it on every case' },
] as const;

/** Public titles only (for lists and counts). The full WORKED items are in worked.free.ts (item 1) and worked.paid.ts (the rest, sent only to students whose plan includes it). */
export type WorkedExampleMeta = Pick<WorkedExample, 'slug' | 'level' | 'title' | 'tagline' | 'skills'>;
export const WORKED: WorkedExampleMeta[] = [
  {
    slug: "canteen-bill",
    level: "Simple",
    title: "Split the canteen bill",
    tagline: "Straight-line steps: read, calculate, print.",
    skills: [
      "scanf",
      "arithmetic",
      "float division",
      "if"
    ]
  },
  {
    slug: "palindrome-number",
    level: "Medium",
    title: "Palindrome vehicle number",
    tagline: "A loop that peels off digits with % and /.",
    skills: [
      "while loop",
      "% 10 and / 10",
      "keeping a copy",
      "if-else"
    ]
  },
  {
    slug: "second-highest",
    level: "Hard",
    title: "Second-highest marks",
    tagline: "Two \"best so far\" values and tricky edge cases.",
    skills: [
      "arrays",
      "loops",
      "tracking two values",
      "else-if",
      "edge cases"
    ]
  },
  {
    slug: "missing-roll",
    level: "Simple",
    title: "Missing roll number",
    tagline: "Interview classic: one number is missing from 1 to n. Use a formula, not a search.",
    skills: ["arrays", "loops", "sum formula", "interview style"]
  },
  {
    slug: "budget-pair",
    level: "Medium",
    title: "Two items that fit the budget",
    tagline: "The famous \"two sum\": check every pair, and know the faster idea.",
    skills: ["arrays", "nested loops", "pairs", "interview style"]
  },
  {
    slug: "buy-low-sell-high",
    level: "Medium",
    title: "Buy low, sell high",
    tagline: "Best profit from one buy and one later sell: remember the lowest price so far.",
    skills: ["arrays", "one pass", "tracking a minimum", "interview style"]
  },
  {
    slug: "balanced-brackets",
    level: "Medium",
    title: "Balanced brackets",
    tagline: "Every opening bracket must be closed by the right kind, in the right order: a stack.",
    skills: ["strings", "stack", "char", "break", "interview style"]
  },
  {
    slug: "best-run",
    level: "Hard",
    title: "Best run of marks",
    tagline: "Maximum subarray: the best stretch of days in a row, in one pass (Kadane).",
    skills: ["arrays", "one pass", "running total", "restart rule", "interview style"]
  },
];

