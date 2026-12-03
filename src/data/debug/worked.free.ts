// FREE: item 1 of each list (everyone can download it).
// Generated from worked.ts by the content split. Edit the items here.
import type { DebugWorked } from './worked';

const prog = (...body: string[]) => ['#include <stdio.h>', '', 'int main() {', ...body.map((l) => '    ' + l), '    return 0;', '}'];

export const DEBUG_WORKED_FREE: DebugWorked[] = [
  {
    slug: 'shop-bill',
    level: 'Simple',
    title: 'The shop bill that will not compile',
    tagline: 'A compile error: read the message, find the real line.',
    skills: ['compile errors', 'reading gcc messages', 'semicolons'],
    goal: 'Read the price of one item and how many were bought. Print the total, like: Total = 120',
    code: prog('int price, qty;', 'scanf("%d %d", &price, &qty);', 'int total = price * qty', 'printf("Total = %d\\n", total);'),
    tests: [
      { name: '40 × 3', input: '40 3', expect: 'Total = 120' },
      { name: '15 × 2', input: '15 2', expect: 'Total = 30' },
      { name: 'zero items', input: '99 0', expect: 'Total = 0' },
    ],
    see: 'Nothing printed! The program did not even start, because the compiler stopped with an error. Read the message from left to right: FILE : LINE : COLUMN : error : WHAT IS WRONG.',
    repeat: {
      q: 'The compiler stopped. Which input makes this bug appear?',
      options: ['Only 40 3', 'Only big numbers', 'Every input: compile errors happen before the program runs', 'Only 0 items'],
      answer: 2,
      why: 'A compile error has nothing to do with the input. The program never runs, so you do not need to find a special input. Just compile again after each fix.',
    },
    rounds: [
      {
        guess: {
          line: 5,
          why: 'The message says main.c:6:28, the END of line 6: int total = price * qty. That statement has no ; so the compiler kept reading into line 7 and got confused at printf. The fix is on line 6.',
          wrong: {
            6: 'printf is the word the compiler saw NEXT, so it is named in the message. But line 7 is correct. The mistake is at the end of the line before it.',
            4: 'Line 5 (scanf) ends with ; and is fine.',
            3: 'Line 4 ends with ; and is fine.',
          },
        },
        trace: {
          kind: 'tokens',
          line: 5,
          tokens: [
            { t: 'int', say: 'int: a new whole-number box is coming.' },
            { t: 'total', say: 'total: its name.' },
            { t: '=', say: '= : store something in it.' },
            { t: 'price', say: 'price: a value…' },
            { t: '*', say: '* : times…' },
            { t: 'qty', say: 'qty: another value. Now I expect either another operator (+ - * /) or a ; to end the statement.' },
            { t: 'printf', say: "printf?! That is not an operator and not a ;. I'm confused, so I stop: expected ';' before 'printf'.", bad: true, line: 6 },
          ],
        },
        fix: { find: 'int total = price * qty', to: 'int total = price * qty;', why: 'Add the missing ; at the end of line 6. One character!' },
        after: 'It compiles and every test passes. Notice the method: we read the message, went to the line it named, then looked one line UP.',
      },
    ],
    remember: [
      'Read a compiler message left to right: file : line : column : error : what is wrong.',
      'Always fix the FIRST error first. One missing ; can cause many errors after it.',
      'For "expected ;" look at the end of the line named, and the line just before.',
    ],
  },
];
