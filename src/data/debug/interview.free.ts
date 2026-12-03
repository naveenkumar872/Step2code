// FREE: item 1 of each list (everyone can download it).
// Generated from interview.ts by the content split. Edit the items here.
import type { OutputQ, AutoFix } from './interview';

const prog = (...body: string[]) => ['#include <stdio.h>', '', 'int main() {', ...body.map((l) => '    ' + l), '    return 0;', '}'];
const arr = (name: string, vals: number[]) => `int ${name}[] = {${vals.join(', ')}};`;
const show = (call: string) => `printf("%d", ${call});`;

export const OUTPUT_FREE: OutputQ[] = [
  {
    id: 'int-div-mod',
    topic: 'Integer division',
    level: 'Easy',
    code: prog('int a = 7, b = 2;', 'printf("%d %d", a / b, a % b);'),
    options: ['3.5 1', '3 1', '3 0', '4 1'],
    answer: 1,
    trap: 'int / int never gives decimals.',
    why: '7 / 2 with two ints is 3 (the .5 is cut off, not rounded). 7 % 2 is the remainder: 1.',
  },
];

export const AUTO_FREE: AutoFix[] = [
  {
    id: 'find-max',
    title: 'Largest element',
    level: 'Easy',
    minutes: 8,
    bugs: 1,
    task: 'findMax(arr, n) must return the largest of the n numbers in arr.',
    code: ['int findMax(int arr[], int n) {', '    int max = 0;', '    for (int i = 0; i < n; i++) {', '        if (arr[i] > max) {', '            max = arr[i];', '        }', '    }', '    return max;', '}'],
    tests: [
      { name: '{3, 9, 2}', main: [arr('a', [3, 9, 2]), show('findMax(a, 3)')], expect: '9' },
      { name: '{7}', main: [arr('a', [7]), show('findMax(a, 1)')], expect: '7' },
      { name: 'hidden 1', main: [arr('a', [-5, -2, -9]), show('findMax(a, 3)')], expect: '-2', hidden: true },
      { name: 'hidden 2', main: [arr('a', [1, 2, 3, 40]), show('findMax(a, 4)')], expect: '40', hidden: true },
    ],
    fixes: [{ find: 'int max = 0;', to: 'int max = arr[0];' }],
    hints: ['The visible tests pass. What kind of numbers could break this?', 'If every number is negative, is any of them bigger than 0?'],
  },
];
