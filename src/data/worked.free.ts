// FREE: item 1 of each list (everyone can download it).
// Generated from worked.ts by the content split. Edit the items here.
import type { WorkedExample } from './worked';


export const WORKED_FREE: WorkedExample[] = [
  {
    slug: 'canteen-bill',
    level: 'Simple',
    title: 'Split the canteen bill',
    tagline: 'Straight-line steps: read, calculate, print.',
    skills: ['scanf', 'arithmetic', 'float division', 'if'],
    story:
      'After class, a group of [[friends|in|The share depends on how many people split the bill.]] go to the [[college canteen near the library|no|Where the canteen is does not change the bill.]]. They order some [[cups of chai (₹10 each)|in|How many chai cups they had changes the total.]] and some [[samosas (₹15 each)|in|How many samosas they had changes the total.]]. It is [[4:30 pm|no|The time does not change the bill.]]. Write a program that tells [[how much each person should pay|out|This is what the question asks us to print.]].',
    understandCheck: {
      q: 'Which of these is NOT an input?',
      options: ['The canteen is near the library', 'The number of friends', 'The number of samosas'],
      answer: 0,
      why: 'An input is something the answer depends on. Move the canteen anywhere, the bill stays the same.',
    },
    hand: {
      intro: 'Pick small, easy numbers: 5 chai, 5 samosas, 5 friends. Do it on paper first.',
      head: ['step', 'working', 'value'],
      rows: [
        ['chai cost', '5 × ₹10', '₹50'],
        ['samosa cost', '5 × ₹15', '₹75'],
        ['total', '50 + 75', '₹125'],
        ['each pays', '125 ÷ 5', '₹25'],
      ],
      says: ['First the chai: 5 cups × ₹10 = ₹50.', 'Then the samosas: 5 × ₹15 = ₹75.', 'Add them: the whole bill is ₹125.', 'Share it equally: 125 ÷ 5 = ₹25 each.'],
      result: 'Each friend pays ₹25. Remember HOW you got it: those steps become the program.',
    },
    handCheck: {
      q: '7 chai, 0 samosas, 3 friends. How much does each pay?',
      options: ['₹23.33', '₹23', '₹70'],
      answer: 0,
      why: '7 × 10 = 70, and 70 ÷ 3 = 23.33… Not a whole number! (₹70 is the total, not one share.)',
    },
    plan: [
      { text: 'Read the number of chai, samosas and friends', why: 'We can only calculate after we have the inputs.' },
      { text: 'total = chai × 10 + samosas × 15', why: 'Exactly what we did by hand in the first three rows.' },
      { text: 'share = total ÷ friends', why: 'Needs the total, so it must come after it.' },
      { text: 'Print the total and the share', why: 'Printing is always last: the answer must exist first.' },
    ],
    planCheck: {
      q: 'Why can "share = total ÷ friends" NOT be the first step?',
      options: ['The total is not known yet', 'Division is slow', 'It must come after printing'],
      answer: 0,
      why: 'A step can only use values that earlier steps already made.',
    },
    edges: [
      { input: 'friends = 0', wrong: 'total ÷ 0: dividing by zero crashes the program (or prints nonsense).', fix: 'Add a step: if friends ≤ 0, print "Need at least 1 person" and stop.' },
      { input: '7 chai, 0 samosas, 3 friends', wrong: 'With int division, 70 / 3 gives 23: each person pays too little, 1 rupee is lost.', fix: 'Divide as a decimal: (float)total / friends = 23.33.' },
      { input: '0 chai, 0 samosas, 4 friends', wrong: 'Nothing breaks: total 0, each pays 0.00. Fine.', fix: 'No change needed. Checking a case and finding it is OK is also useful!' },
    ],
    edgeCheck: {
      q: 'What should the program do when friends is 0?',
      options: ['Print a clear message and stop', 'Divide by 1 instead', 'Print 0'],
      answer: 0,
      why: 'Quietly changing the input hides the problem. Tell the user exactly what is wrong.',
    },
    code: [
      '#include <stdio.h>',
      '',
      'int main() {',
      '    int chai, samosa, friends;',
      '    printf("Chai, samosas, friends: ");',
      '    scanf("%d %d %d", &chai, &samosa, &friends);',
      '    if (friends <= 0) {',
      '        printf("Need at least 1 person\\n");',
      '        return 0;',
      '    }',
      '    int total = chai * 10 + samosa * 15;',
      '    float share = (float)total / friends;',
      '    printf("Total = %d, each pays %.2f\\n", total, share);',
      '    return 0;',
      '}',
    ],
    map: [
      { step: 'Read chai, samosas, friends', lines: [3, 4, 5], say: 'Three int boxes, a prompt, and one scanf that reads all three numbers.' },
      { step: 'Edge case: friends ≤ 0 → message, stop', lines: [6, 7, 8, 9], say: 'The edge case we found becomes an if, BEFORE the division can happen.' },
      { step: 'total = chai × 10 + samosas × 15', lines: [10], say: 'The hand-calculation, written as one C expression.' },
      { step: 'share = total ÷ friends (decimal)', lines: [11], say: '(float) makes it a decimal division, so 70 / 3 = 23.33, not 23.' },
      { step: 'Print the total and the share', lines: [12], say: '%.2f prints the share with 2 digits after the point, like money.' },
    ],
    codeCheck: {
      q: 'What would printf print for 70 / 3 WITHOUT (float)?',
      options: ['23', '23.33', '24'],
      answer: 0,
      why: 'int / int throws away the decimal part. That is exactly the bug our edge case found.',
    },
    tests: [
      { name: 'the hand example', input: '5 5 5', expect: 'each pays 25.00' },
      { name: 'not a whole number', input: '7 0 3', expect: 'each pays 23.33' },
      { name: 'zero friends', input: '3 2 0', expect: 'Need at least 1 person' },
      { name: 'nothing ordered', input: '0 0 4', expect: 'each pays 0.00' },
    ],
  },
];
