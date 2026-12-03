// FREE: item 1 of each list (everyone can download it).
// Generated from zoo.ts by the content split. Edit the items here.
import type { ZooBug } from './zoo';

const prog = (...body: string[]) => ['#include <stdio.h>', '', 'int main() {', ...body.map((l) => '    ' + l), '    return 0;', '}'];

export const ZOO_FREE: ZooBug[] = [
  {
    id: 'semicolon',
    name: 'Missing semicolon',
    kind: 'compile',
    symptom: "error: expected ';' before 'printf'",
    goal: 'Print the double of 21.',
    code: prog('int x = 21;', 'int d = x * 2', 'printf("%d\\n", d);'),
    input: '',
    expect: '42',
    fixes: [{ find: 'int d = x * 2', to: 'int d = x * 2;' }],
    why: 'Every statement in C ends with ;. Without it, the compiler reads straight into the next line and only gets confused there.',
    tips: ['The message names the NEXT word, but the fix is at the end of the line before.', 'No ; after if (…), for (…), while (…) or { }.'],
  },
];
