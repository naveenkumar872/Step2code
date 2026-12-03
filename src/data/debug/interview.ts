import type { Fix } from '@/lib/cbugs';

// ---------------------------------------------------------------------------
// Predict the output: 25 placement-style questions
// ---------------------------------------------------------------------------

export interface OutputQ {
  id: string;
  topic: string;
  level: 'Easy' | 'Medium' | 'Hard';
  code: string[];
  options: string[];
  answer: number;
  /** The trick in one line. */
  trap: string;
  why: string;
  /** false: the program cannot be run to show the answer (e.g. undefined behaviour). */
  run?: boolean;
}

/** Public titles only (for lists and counts). The full OUTPUT items are in interview.free.ts (item 1) and interview.paid.ts (the rest, sent only to students whose plan includes it). */
export type OutputQMeta = Pick<OutputQ, 'id' | 'topic' | 'level'>;
export const OUTPUT: OutputQMeta[] = [
  {
    id: "int-div-mod",
    topic: "Integer division",
    level: "Easy"
  },
  {
    id: "float-too-late",
    topic: "Integer division",
    level: "Easy"
  },
  {
    id: "post-inc",
    topic: "Increment",
    level: "Easy"
  },
  {
    id: "pre-inc",
    topic: "Increment",
    level: "Easy"
  },
  {
    id: "char-math",
    topic: "Char and ASCII",
    level: "Easy"
  },
  {
    id: "for-semicolon",
    topic: "Loops",
    level: "Easy"
  },
  {
    id: "neg-mod",
    topic: "Integer division",
    level: "Easy"
  },
  {
    id: "precedence",
    topic: "Precedence",
    level: "Medium"
  },
  {
    id: "short-circuit-or",
    topic: "Short-circuit",
    level: "Medium"
  },
  {
    id: "short-circuit-and",
    topic: "Short-circuit",
    level: "Medium"
  },
  {
    id: "while-n-minus",
    topic: "Loops",
    level: "Medium"
  },
  {
    id: "switch-default-first",
    topic: "Switch",
    level: "Medium"
  },
  {
    id: "switch-fallthrough",
    topic: "Switch",
    level: "Medium"
  },
  {
    id: "int-overflow",
    topic: "Overflow",
    level: "Medium"
  },
  {
    id: "static-count",
    topic: "Functions",
    level: "Medium"
  },
  {
    id: "swap-by-value",
    topic: "Functions",
    level: "Medium"
  },
  {
    id: "array-by-ref",
    topic: "Functions",
    level: "Hard"
  },
  {
    id: "recursion-skip",
    topic: "Recursion",
    level: "Hard"
  },
  {
    id: "bitwise",
    topic: "Bitwise",
    level: "Hard"
  },
  {
    id: "bit-precedence",
    topic: "Bitwise",
    level: "Hard"
  },
  {
    id: "shift-or",
    topic: "Bitwise",
    level: "Hard"
  },
  {
    id: "float-equal",
    topic: "Floating point",
    level: "Hard"
  },
  {
    id: "strlen-sizeof",
    topic: "Strings",
    level: "Hard"
  },
  {
    id: "char-step",
    topic: "Char and ASCII",
    level: "Hard"
  },
  {
    id: "undefined",
    topic: "Undefined behaviour",
    level: "Hard"
  }
];

/** Public titles only (for lists and counts). The full AUTO items are in interview.free.ts (item 1) and interview.paid.ts (the rest, sent only to students whose plan includes it). */
export type AutoFixMeta = Pick<AutoFix, 'id' | 'title' | 'level' | 'minutes'>;
export const AUTO: AutoFixMeta[] = [
  {
    id: "find-max",
    title: "Largest element",
    level: "Easy",
    minutes: 8
  },
  {
    id: "count-even",
    title: "Count even numbers",
    level: "Easy",
    minutes: 8
  },
  {
    id: "power",
    title: "Power",
    level: "Easy",
    minutes: 8
  },
  {
    id: "stars",
    title: "Star triangle",
    level: "Easy",
    minutes: 8
  },
  {
    id: "digit-sum",
    title: "Sum of digits",
    level: "Easy",
    minutes: 8
  },
  {
    id: "factorial",
    title: "Factorial",
    level: "Medium",
    minutes: 10
  },
  {
    id: "gcd",
    title: "Greatest common divisor",
    level: "Medium",
    minutes: 10
  },
  {
    id: "reverse-array",
    title: "Reverse an array",
    level: "Medium",
    minutes: 10
  },
  {
    id: "count-occ",
    title: "Count how often a number appears",
    level: "Medium",
    minutes: 10
  },
  {
    id: "is-prime",
    title: "Prime check",
    level: "Medium",
    minutes: 12
  },
  {
    id: "vowels",
    title: "Count vowels",
    level: "Medium",
    minutes: 10
  },
  {
    id: "palindrome",
    title: "Palindrome string",
    level: "Hard",
    minutes: 12
  },
  {
    id: "second-largest",
    title: "Second largest",
    level: "Hard",
    minutes: 15
  },
  {
    id: "binary-search",
    title: "Binary search",
    level: "Hard",
    minutes: 15
  },
  {
    id: "bubble-sort",
    title: "Bubble sort",
    level: "Hard",
    minutes: 15
  }
];

// ---------------------------------------------------------------------------
// Automata Fix: fix one function, like AMCAT / Cocubes
// ---------------------------------------------------------------------------

export interface AutoTest {
  name: string;
  /** Lines inside main() that set up and call the function, and print the result. */
  main: string[];
  expect: string;
  hidden?: boolean;
}

export interface AutoFix {
  id: string;
  title: string;
  level: 'Easy' | 'Medium' | 'Hard';
  minutes: number;
  bugs: number;
  task: string;
  /** Only the function the student edits. */
  code: string[];
  tests: AutoTest[];
  fixes: Fix[];
  hints: string[];
  /** Extra #include lines the harness needs. */
  includes?: string[];
}

/** The whole program for one test: includes, the student's function, then main(). */
export function assemble(p: AutoFix, code: string[], t: AutoTest): { lines: string[]; offset: number } {
  const head = ['#include <stdio.h>', ...(p.includes ?? []), ''];
  return { lines: [...head, ...code, '', 'int main() {', ...t.main.map((l) => '    ' + l), '    return 0;', '}'], offset: head.length };
}
