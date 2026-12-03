// FREE: item 1 of each list (everyone can download it).
// Generated from practice.ts by the content split. Edit the items here.
import type { Practice } from './practice';

const skel = (plan: string[]) => ['#include <stdio.h>', '', 'int main() {', ...plan.map((p, k) => `    // ${k + 1}. ${p}`), '', '    return 0;', '}'];

export const PRACTICE_FREE: Practice[] = [
  {
    slug: 'temperature',
    n: 1,
    level: 'Easy',
    title: 'Weather app: °C to °F',
    minutes: 10,
    skills: ['float', 'formula', 'scanf / printf'],
    story:
      'A [[weather app made in Pune|no|Where the app was made does not change the conversion.]] shows the [[temperature in Celsius|in|The answer depends on this number.]]. Foreign tourists want it in Fahrenheit. Write a program that prints the [[temperature in Fahrenheit|out|This is what we must print.]]. The app also shows [[a sun or cloud icon|no|The icon has nothing to do with the formula.]].',
    format: 'Fahrenheit = 98.60   (2 digits after the point)',
    hand: {
      question: 'The formula is F = C × 9 / 5 + 32. What is F for C = 37?',
      answer: '98.6',
      traps: { '69': 'That is 37 + 32: you forgot × 9 / 5.', '66.6': 'You did 37 × 9 / 5 but forgot + 32.', '69.0': 'That is 37 + 32: you forgot × 9 / 5.', '98': 'Close! Keep the decimal: 66.6 + 32 = 98.6.' },
      head: ['step', 'working', 'value'],
      rows: [
        ['× 9', '37 × 9', '333'],
        ['÷ 5', '333 ÷ 5', '66.6'],
        ['+ 32', '66.6 + 32', '98.6'],
      ],
      says: ['Multiply by 9: 333.', 'Divide by 5: 66.6. Keep the decimal!', 'Add 32: 98.6 °F, normal body temperature.'],
      result: '37 °C = 98.6 °F.',
    },
    plan: ['Read the temperature c (a decimal number)', 'f = c × 9 / 5 + 32 (as decimals)', 'Print f with 2 digits after the point'],
    edges: [
      { q: 'In C, what is 9 / 5?', options: ['1', '1.8', '2'], answer: 0, why: 'int / int drops the decimal part: 9 / 5 = 1. Write 9.0 / 5 (= 1.8) so the formula works.' },
      { q: 'Can the input be negative (like −40)?', options: ['Yes, so use float and do not reject negatives', 'No, temperatures are never negative', 'Only in Fahrenheit'], answer: 0, why: 'Cold places go below 0 °C. −40 °C is even exactly −40 °F!' },
    ],
    starter: skel(['Read the temperature c (a decimal number)', 'f = c × 9 / 5 + 32 (as decimals)', 'Print f with 2 digits after the point']),
    solution: ['#include <stdio.h>', '', 'int main() {', '    float c;', '    scanf("%f", &c);', '    float f = c * 9.0 / 5 + 32;', '    printf("Fahrenheit = %.2f\\n", f);', '    return 0;', '}'],
    tests: [
      { name: 'body temperature', input: '37', expect: 'Fahrenheit = 98.60' },
      { name: 'freezing point', input: '0', expect: 'Fahrenheit = 32.00' },
      { name: 'boiling point', input: '100', expect: 'Fahrenheit = 212.00', hidden: true },
      { name: 'very cold (−40)', input: '-40', expect: 'Fahrenheit = -40.00', hidden: true },
      { name: 'a decimal input', input: '36.6', expect: 'Fahrenheit = 97.88', hidden: true },
    ],
    hints: [
      ['An input is something the answer depends on.', 'Does the icon change the Fahrenheit value?', 'One input (Celsius), one output (Fahrenheit).'],
      ['Do it in order: × 9, then ÷ 5, then + 32.', '37 × 9 = 333, 333 ÷ 5 = 66.6.', '66.6 + 32 = ?'],
      ['You must have c before you can calculate.', 'Printing is always last.'],
      ['Try 9 / 5 in C with whole numbers.', 'Can it be cold enough to go below zero?'],
      ['Declare float c; and read it with scanf("%f", &c);', 'Use 9.0 / 5, not 9 / 5.', 'printf("Fahrenheit = %.2f\\n", f);'],
    ],
  },
];
