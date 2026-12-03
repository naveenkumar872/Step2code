import type { Fix } from '@/lib/cbugs';

/** How the bug shows itself. */
export type BugKind = 'compile' | 'warning' | 'silent' | 'crash' | 'loop';
export const BUG_KIND: Record<BugKind, { label: string; hint: string }> = {
  compile: { label: 'Compile error', hint: 'The program does not build at all.' },
  warning: { label: 'Warning', hint: 'It builds, but gcc -Wall warns you. Wrong result.' },
  silent: { label: 'Silent bug', hint: 'No error, no warning. Only a test can catch it.' },
  crash: { label: 'Crash', hint: 'It builds, starts, then crashes.' },
  loop: { label: 'Loop bug', hint: 'The loop runs too often, too few times, or forever.' },
};

export interface ZooBug {
  id: string;
  name: string;
  kind: BugKind;
  /** One line: what the student sees. */
  symptom: string;
  goal: string;
  code: string[];
  input: string;
  expect: string;
  fixes: Fix[];
  why: string;
  tips: string[];
}

/** Public titles only (for lists and counts). The full ZOO items are in zoo.free.ts (item 1) and zoo.paid.ts (the rest, sent only to students whose plan includes it). */
export type ZooBugMeta = Pick<ZooBug, 'id' | 'name' | 'kind' | 'symptom'>;
export const ZOO: ZooBugMeta[] = [
  {
    id: "semicolon",
    name: "Missing semicolon",
    kind: "compile",
    symptom: "error: expected ';' before 'printf'"
  },
  {
    id: "brace",
    name: "Missing closing brace }",
    kind: "compile",
    symptom: "error: expected declaration or statement at end of input"
  },
  {
    id: "undeclared",
    name: "Misspelled variable name",
    kind: "compile",
    symptom: "error: 'totl' undeclared; did you mean 'total'?"
  },
  {
    id: "ampersand",
    name: "Missing & in scanf",
    kind: "crash",
    symptom: "Segmentation fault (core dumped)"
  },
  {
    id: "assign-compare",
    name: "= instead of ==",
    kind: "warning",
    symptom: "Says \"You are 18\" for every age"
  },
  {
    id: "int-division",
    name: "Whole-number division",
    kind: "silent",
    symptom: "Average = 3.00 (should be 3.50)"
  },
  {
    id: "format",
    name: "%d used for a float",
    kind: "warning",
    symptom: "Prints a crazy number like 515832959"
  },
  {
    id: "no-break",
    name: "Missing break in switch",
    kind: "warning",
    symptom: "Prints \"MonTueWed\" instead of \"Mon\""
  },
  {
    id: "if-semicolon",
    name: "Semicolon after if (…)",
    kind: "warning",
    symptom: "Prints \"Pass\" even for 20 marks"
  },
  {
    id: "no-braces",
    name: "Missing { } around two lines",
    kind: "warning",
    symptom: "Prints \"Well done\" even when you fail"
  },
  {
    id: "garbage",
    name: "Variable with no starting value",
    kind: "warning",
    symptom: "Sum = 32770 (should be 6)"
  },
  {
    id: "off-by-one",
    name: "Off by one: < instead of <=",
    kind: "loop",
    symptom: "Prints 1 2 3 4 (the 5 is missing)"
  },
  {
    id: "out-of-range",
    name: "Array index out of range",
    kind: "crash",
    symptom: "Reads a[5], a box that does not exist"
  },
  {
    id: "forever",
    name: "Infinite loop: forgot i++",
    kind: "loop",
    symptom: "Prints 0 0 0 0 0 … forever"
  },
  {
    id: "wrong-way",
    name: "Loop going the wrong way",
    kind: "loop",
    symptom: "Countdown prints 5 6 7 8 … and never stops"
  },
  {
    id: "no-base-case",
    name: "Recursion with no base case",
    kind: "crash",
    symptom: "Stack overflow: the function calls itself forever"
  },
  {
    id: "result-ignored",
    name: "Function result thrown away",
    kind: "silent",
    symptom: "Prints 4 instead of 16"
  },
  {
    id: "missing-return",
    name: "Function with no return",
    kind: "warning",
    symptom: "Prints a garbage number"
  },
  {
    id: "overflow",
    name: "Integer overflow",
    kind: "silent",
    symptom: "13! prints 1932053504 (wrong!)"
  },
  {
    id: "string-equals",
    name: "Comparing strings with ==",
    kind: "warning",
    symptom: "Says \"different\" for \"hi\" and \"hi\""
  },
  {
    id: "rows-cols",
    name: "Rows and columns swapped",
    kind: "crash",
    symptom: "Reads m[2][0], a row that does not exist"
  },
  {
    id: "float-compare",
    name: "Comparing decimals with ==",
    kind: "silent",
    symptom: "0.1 + 0.2 is not 0.3?!"
  },
  {
    id: "break-inner",
    name: "break only leaves the inner loop",
    kind: "silent",
    symptom: "Prints two answers instead of one"
  },
  {
    id: "percent-zero",
    name: "Percentage is always 0",
    kind: "silent",
    symptom: "Prints 0% for 45 out of 50"
  },
  {
    id: "no-prototype",
    name: "Function used before it is declared",
    kind: "compile",
    symptom: "error: implicit declaration of function 'cube'"
  }
];
