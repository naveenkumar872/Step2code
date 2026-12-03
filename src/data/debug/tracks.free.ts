// FREE: item 1 of each list (everyone can download it).
// Generated from tracks.ts by the content split. Edit the items here.
import type { SpotItem, TraceItem, ReadItem, FixItem } from './tracks';

const prog = (...body: string[]) => ['#include <stdio.h>', '', 'int main() {', ...body.map((l) => '    ' + l), '    return 0;', '}'];

export const SPOT_FREE: SpotItem[] = [
  {
    id: 'square',
    title: 'Square of a number',
    goal: 'Read n and print n squared.',
    code: prog('int n;', 'scanf("%d", &n);', 'int sq = n + n;', 'printf("%d\\n", sq);'),
    input: '5',
    expect: '25',
    fixes: [{ find: 'int sq = n + n;', to: 'int sq = n * n;' }],
    why: 'Square means n × n. n + n is double, not square: 5 + 5 = 10.',
  },
];

export const TRACE_FREE: TraceItem[] = [
  {
    id: 'sum-short',
    title: 'Sum of 1 to n',
    goal: 'Read n and print 1 + 2 + … + n.',
    code: prog('int n, sum = 0;', 'scanf("%d", &n);', 'for (int i = 1; i < n; i++) {', '    sum = sum + i;', '}', 'printf("Sum = %d\\n", sum);'),
    input: '3',
    expect: 'Sum = 6',
    watch: ['n', 'i', 'sum'],
    fixes: [{ find: 'for (int i = 1; i < n; i++) {', to: 'for (int i = 1; i <= n; i++) {' }],
    why: 'With n = 3 the loop must also run for i = 3. But 3 < 3 is FALSE, so it stops one round early.',
  },
];

export const READ_FREE: ReadItem[] = [
  {
    id: 'semi',
    title: 'Missing ;',
    code: prog('int a = 10, b = 20;', 'int s = a + b', 'printf("Sum = %d\\n", s);'),
    line: 4,
    q: 'What does the message mean?',
    options: ['printf is spelled wrong', 'A statement did not end with ;', 'The variable s is not declared', 'You need a new line \\n'],
    answer: 1,
    why: "\"expected ';' before 'printf'\" means: I was still reading the previous statement and expected it to end, but found printf. Line 5 needs a ; at the end.",
    fixes: [{ find: 'int s = a + b', to: 'int s = a + b;' }],
  },
];

export const FIX_FREE: FixItem[] = [
  {
    id: 'perimeter',
    title: 'Perimeter of a rectangle',
    level: 'Easy',
    bugs: 1,
    goal: 'Read length and breadth. Print: Perimeter = <2 × (l + b)>',
    code: prog('int l, b;', 'scanf("%d %d", &l, &b);', 'int p = 2 * l + b;', 'printf("Perimeter = %d\\n", p);'),
    tests: [
      { name: '4 3', input: '4 3', expect: 'Perimeter = 14' },
      { name: '5 5', input: '5 5', expect: 'Perimeter = 20' },
      { name: '10 1', input: '10 1', expect: 'Perimeter = 22' },
    ],
    fixes: [{ find: 'int p = 2 * l + b;', to: 'int p = 2 * (l + b);' }],
    hints: ['For 4 3 it prints 11. Do the maths by hand: what does 2 * 4 + 3 give?', '* happens before +. Brackets change the order.'],
  },
];
