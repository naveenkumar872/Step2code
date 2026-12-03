import type { CMsg, Fix, TestCase } from '@/lib/cbugs';

export type TrackId = 'spot' | 'read' | 'trace' | 'fix';
export const DEBUG_TRACKS: { id: TrackId; name: string; blurb: string; how: string; xp: number }[] = [
  { id: 'spot', name: 'Spot the bug', blurb: 'Read the program and what it printed. Click the wrong line.', how: 'Compare what it should print with what it printed. Then read each line and ask: does this line do what the goal says?', xp: 10 },
  { id: 'read', name: 'Read the error', blurb: 'A gcc message: find the real line, then say what it means.', how: 'Read the message left to right: file : line : column : error or warning : what is wrong. Then look at that line AND the line before it.', xp: 10 },
  { id: 'trace', name: 'Expected vs actual', blurb: 'A step-by-step trace. Click the first value that is wrong.', how: 'Work out by hand what each value SHOULD be. Go down the table. The first row that does not match is where the bug is.', xp: 15 },
  { id: 'fix', name: 'Fix it', blurb: 'Edit the code until every test passes.', how: 'Run the tests, pick a failing one, guess where, trace it, then change ONE thing and run all tests again.', xp: 20 },
];

export interface SpotItem {
  id: string;
  title: string;
  goal: string;
  code: string[];
  input: string;
  expect: string;
  fixes: Fix[];
  why: string;
}
export interface TraceItem extends SpotItem {
  watch: string[];
}
export interface ReadItem {
  id: string;
  title: string;
  code: string[];
  /** Hand-written messages, for errors the checker does not produce itself. */
  msgs?: CMsg[];
  /** 0-based: the line with the real mistake. */
  line: number;
  q: string;
  options: string[];
  answer: number;
  why: string;
  fixes: Fix[];
}
export interface FixItem {
  id: string;
  title: string;
  level: 'Easy' | 'Medium' | 'Hard';
  bugs: number;
  goal: string;
  code: string[];
  tests: TestCase[];
  fixes: Fix[];
  hints: string[];
}

/** Public titles only (for lists and counts). The full SPOT items are in tracks.free.ts (item 1) and tracks.paid.ts (the rest, sent only to students whose plan includes it). */
export type SpotItemMeta = Pick<SpotItem, 'id' | 'title'>;
export const SPOT: SpotItemMeta[] = [
  {
    id: "square",
    title: "Square of a number"
  },
  {
    id: "pass-mark",
    title: "Pass mark is 40"
  },
  {
    id: "rectangle",
    title: "Area of a rectangle"
  },
  {
    id: "avg-two",
    title: "Average of two numbers"
  },
  {
    id: "even-odd",
    title: "Even or odd"
  },
  {
    id: "age-18",
    title: "Is it your 18th birthday?"
  },
  {
    id: "countdown",
    title: "Countdown"
  },
  {
    id: "one-to-n",
    title: "Print 1 to n"
  },
  {
    id: "bigger",
    title: "The bigger number"
  },
  {
    id: "bill-format",
    title: "Bill total"
  },
  {
    id: "array-sum",
    title: "Sum of an array"
  },
  {
    id: "factorial",
    title: "Factorial"
  },
  {
    id: "count-digits",
    title: "Count the digits"
  },
  {
    id: "reverse",
    title: "Reverse a number"
  },
  {
    id: "max-negative",
    title: "Largest of negative numbers"
  }
];

/** Public titles only (for lists and counts). The full TRACE items are in tracks.free.ts (item 1) and tracks.paid.ts (the rest, sent only to students whose plan includes it). */
export type TraceItemMeta = Pick<TraceItem, 'id' | 'title'>;
export const TRACE: TraceItemMeta[] = [
  {
    id: "sum-short",
    title: "Sum of 1 to n"
  },
  {
    id: "fact-zero",
    title: "Factorial"
  },
  {
    id: "reverse-add",
    title: "Reverse a number"
  },
  {
    id: "count-even",
    title: "Count the even numbers"
  },
  {
    id: "power",
    title: "Power"
  },
  {
    id: "digit-sum",
    title: "Sum of digits"
  },
  {
    id: "fibonacci",
    title: "Fibonacci"
  },
  {
    id: "largest-digit",
    title: "Largest digit"
  },
  {
    id: "extra-zero",
    title: "Countdown to 1"
  },
  {
    id: "count-pass",
    title: "How many passed?"
  }
];

/** Public titles only (for lists and counts). The full READ items are in tracks.free.ts (item 1) and tracks.paid.ts (the rest, sent only to students whose plan includes it). */
export type ReadItemMeta = Pick<ReadItem, 'id' | 'title'>;
export const READ: ReadItemMeta[] = [
  {
    id: "semi",
    title: "Missing ;"
  },
  {
    id: "undeclared",
    title: "Name not found"
  },
  {
    id: "brace",
    title: "End of input"
  },
  {
    id: "pritnf",
    title: "Implicit declaration"
  },
  {
    id: "ampersand",
    title: "Format expects int *"
  },
  {
    id: "assign",
    title: "Assignment used as truth value"
  },
  {
    id: "else",
    title: "else without a previous if"
  },
  {
    id: "paren",
    title: "expected ')'"
  },
  {
    id: "char-string",
    title: "Integer from pointer"
  },
  {
    id: "quote",
    title: "Missing terminating \""
  }
];

/** Public titles only (for lists and counts). The full FIX items are in tracks.free.ts (item 1) and tracks.paid.ts (the rest, sent only to students whose plan includes it). */
export type FixItemMeta = Pick<FixItem, 'id' | 'title' | 'level'>;
export const FIX: FixItemMeta[] = [
  {
    id: "perimeter",
    title: "Perimeter of a rectangle",
    level: "Easy"
  },
  {
    id: "fahrenheit",
    title: "Celsius to Fahrenheit",
    level: "Easy"
  },
  {
    id: "grade",
    title: "Grade from marks",
    level: "Easy"
  },
  {
    id: "sign",
    title: "Positive, negative or zero",
    level: "Easy"
  },
  {
    id: "table",
    title: "Multiplication table",
    level: "Medium"
  },
  {
    id: "digits",
    title: "Count the digits",
    level: "Medium"
  },
  {
    id: "days",
    title: "Day of the week",
    level: "Medium"
  },
  {
    id: "max3",
    title: "Largest of three",
    level: "Medium"
  },
  {
    id: "array-average",
    title: "Average of 5 marks",
    level: "Hard"
  },
  {
    id: "palindrome",
    title: "Palindrome number",
    level: "Hard"
  }
];

// ---------------------------------------------------------------------------
// Fix it: 10
// ---------------------------------------------------------------------------
