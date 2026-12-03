// PAID: every item after the first. The live server sends this file only to students whose plan includes it.
// Generated from worked.ts by the content split. Edit the items here.
import type { DebugWorked } from './worked';

const prog = (...body: string[]) => ['#include <stdio.h>', '', 'int main() {', ...body.map((l) => '    ' + l), '    return 0;', '}'];

export const DEBUG_WORKED_PAID: DebugWorked[] = [
  {
    slug: 'average-marks',
    level: 'Medium',
    title: 'The average that is a little bit wrong',
    tagline: 'A wrong answer: no error, no warning, just the wrong number.',
    skills: ['wrong output', 'choosing a test input', 'integer division'],
    goal: 'Read 3 marks and print their average with 2 decimals, like: Average = 66.67',
    code: prog('int a, b, c;', 'scanf("%d %d %d", &a, &b, &c);', 'float avg = (a + b + c) / 3;', 'printf("Average = %.2f\\n", avg);'),
    tests: [
      { name: '60 70 70', input: '60 70 70', expect: 'Average = 66.67' },
      { name: '30 30 30', input: '30 30 30', expect: 'Average = 30.00' },
      { name: '1 1 2', input: '1 1 2', expect: 'Average = 1.33' },
      { name: '90 85 80', input: '90 85 80', expect: 'Average = 85.00' },
    ],
    see: 'It compiles with no errors and no warnings, and it runs. But 2 tests fail: it prints 66.00 instead of 66.67. The decimals are lost. The compiler cannot catch this kind of bug: only testing can.',
    repeat: {
      q: 'Which input is the BEST one to trace by hand?',
      options: ['30 30 30', '100 99 98', '1 1 2', '60 70 70'],
      answer: 2,
      why: '30 30 30 and 100 99 98 PASS (their averages are whole numbers), so they can never show the bug. 60 70 70 fails, but 1 1 2 also fails and the numbers are tiny: 1 + 1 + 2 = 4, and 4 / 3 should be 1.33.',
    },
    rounds: [
      {
        guess: {
          line: 5,
          why: 'Line 5 is where the average is calculated, and the average is the wrong number. a, b and c were read correctly, and the printf only shows what avg already holds.',
          wrong: {
            4: 'scanf reads the three marks. If they were read wrong, every test would fail, even 30 30 30.',
            6: 'printf prints avg with 2 decimals. It shows 66.00 because avg already holds 66.00.',
            3: 'int a, b, c; just creates the boxes.',
          },
        },
        trace: {
          kind: 'diff',
          input: '1 1 2',
          watch: ['a', 'b', 'c', 'avg'],
          say: 'a, b and c are all right. The first wrong value is avg on line 6: 1.00 instead of 1.33. (1 + 1 + 2) / 3 is int / int, so C does WHOLE-number division: 4 / 3 = 1, and only then puts 1 into the float box.',
        },
        fix: { find: 'float avg = (a + b + c) / 3;', to: 'float avg = (a + b + c) / 3.0;', why: 'Divide by 3.0 instead of 3. Now it is int / double, so C keeps the decimals: 4 / 3.0 = 1.333…' },
        after: 'All 4 tests pass, including the two that failed. Notice: the tests that passed before still pass. Always rerun EVERY test after a fix.',
      },
    ],
    remember: [
      'No error does not mean no bug. Wrong-answer bugs need tests.',
      'Pick the smallest input that FAILS. A passing input can never show the bug.',
      'int / int throws away the decimals. Use 3.0 (or a cast) when you need them.',
    ],
  },
  {
    slug: 'sum-to-n',
    level: 'Hard',
    title: 'Sum of 1 to n: two bugs hiding together',
    tagline: 'Fix one bug, retest, and find the second one.',
    skills: ['garbage values', 'warnings', 'off-by-one', 'loop trace'],
    goal: 'Read n and print 1 + 2 + … + n, like: Sum = 15 (for n = 5)',
    code: prog('int n, sum;', 'scanf("%d", &n);', 'for (int i = 1; i < n; i++) {', '    sum = sum + i;', '}', 'printf("Sum = %d\\n", sum);'),
    tests: [
      { name: 'n = 5', input: '5', expect: 'Sum = 15' },
      { name: 'n = 1', input: '1', expect: 'Sum = 1' },
      { name: 'n = 10', input: '10', expect: 'Sum = 55' },
      { name: 'n = 0', input: '0', expect: 'Sum = 0' },
    ],
    see: 'It compiles, but with a WARNING, and every test prints a strange big number. Warnings are not "just warnings": this one is telling us exactly where to look.',
    repeat: {
      q: 'Which n is the best to trace by hand?',
      options: ['n = 10', 'n = 100', 'n = 1', 'n = 5'],
      answer: 2,
      why: 'n = 1 fails too, and its answer is easy: Sum = 1. The loop should run only once, so the trace is very short.',
    },
    rounds: [
      {
        guess: {
          line: 3,
          why: 'The warning names sum, and every answer is a strange big number, not just a bit off. sum is created on line 4 with NO starting value.',
          wrong: {
            6: 'sum = sum + i adds correctly. The problem is the value sum had BEFORE the first add.',
            5: 'The loop could also be wrong (we will see!), but a wrong loop would give a small wrong number, not a huge strange one.',
            8: 'printf only shows what sum holds.',
          },
        },
        trace: {
          kind: 'diff',
          input: '1',
          watch: ['n', 'sum', 'i'],
          say: 'The very first difference: sum starts as ? (garbage) instead of 0. Every add after that adds to garbage.',
        },
        fix: { find: 'int n, sum;', to: 'int n, sum = 0;', why: 'Give sum a starting value: sum = 0. Now the adds start from 0.' },
        after: 'Better, but 3 tests still FAIL: n = 5 prints 10, not 15. A program can have more than one bug. Back to step 3: guess where, again.',
      },
      {
        guess: {
          line: 5,
          why: 'Every answer is now too small. 10 = 1 + 2 + 3 + 4: the 5 is missing. The loop stops one round too early: i < n stops before i reaches n.',
          wrong: {
            6: 'The adding is right now: 1 + 2 + 3 + 4 = 10 is correct for those numbers. The problem is that 5 never gets added.',
            3: 'We already fixed this line. sum starts at 0 now.',
            8: 'printf only shows what sum holds.',
          },
        },
        trace: {
          kind: 'diff',
          input: '1',
          watch: ['n', 'sum', 'i'],
          say: 'The first difference is the loop check: 1 < 1 is FALSE, so the loop never runs. It should check 1 <= 1, which is TRUE, and add 1.',
        },
        fix: { find: 'for (int i = 1; i < n; i++) {', to: 'for (int i = 1; i <= n; i++) {', why: 'Use <= so the loop also runs when i equals n.' },
        after: 'All 4 tests pass! Two bugs, found one at a time: fix one thing, retest everything, repeat.',
      },
    ],
    remember: [
      'Compile with warnings on (gcc -Wall) and read every warning.',
      'A strange huge number usually means a variable with no starting value (garbage).',
      'Answer too small by exactly one round? Check < vs <= in the loop.',
      'Fix ONE bug, then rerun EVERY test. There may be another.',
    ],
  },
];
