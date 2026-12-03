import type { GameRow, GameStep } from './DsaGames';

// ===========================================================================
// "Be the algorithm" games for Module 11 (stacks and hashing), using the
// built-in array / stack rows of the game engine.
// ===========================================================================

const expr = (s: string, i: number, label = 'expression'): GameRow => ({ label, cells: s.split(''), ptrs: i >= 0 ? { [i]: 'i' } : undefined, marks: Object.fromEntries(s.split('').map((_, k) => [k, k < i ? 'done' : k === i ? 'reading' : ''])) as GameRow['marks'] });
const stk = (vals: (string | number)[], label = 'stack'): GameRow => ({ label, cells: vals.length ? vals : [''], vertical: true, index: false });

/** Lesson 1: evaluate 3 4 + 2 * */
export function postfixGameSteps(): GameStep[] {
  const s = '34+2*';
  return [
    { rows: [expr(s, 0), stk([])], prompt: <>Read the first character: <b>3</b>. What do we do with a number?</>, ask: { kind: 'choice', options: ['push 3', 'pop two numbers', 'skip it'], answer: 'push 3' }, why: 'Numbers always wait on the stack until an operator needs them.', code: 'if (c is a digit) push(c - \'0\');' },
    { rows: [expr(s, 2), stk([3, 4])], prompt: <>4 was pushed too. Now we read <b>+</b>. The FIRST pop gives b. What is b?</>, ask: { kind: 'choice', options: ['4', '3'], answer: '4' }, why: 'The top of the stack is the number pushed LAST: 4. It is the RIGHT side of the operator.', hint: 'Last in, first out.', code: 'int b = pop();  int a = pop();' },
    { rows: [expr(s, 2), stk([])], prompt: <>b = 4 and a = 3. What is pushed back?</>, ask: { kind: 'choice', options: ['7', '12', '1'], answer: '7' }, why: 'a + b = 3 + 4 = 7. The result goes back on the stack, ready for the next operator.', code: 'push(a + b);' },
    { rows: [expr(s, 3), stk([7])], prompt: <>Next character: <b>2</b>. What happens?</>, ask: { kind: 'choice', options: ['push 2', 'pop 7', 'print 7'], answer: 'push 2' }, why: 'Another number: push it. The stack is now 7, 2.', code: 'push(2);' },
    { rows: [expr(s, 4), stk([7, 2])], prompt: <>Last character: <b>*</b>. b = 2, a = 7. What is pushed?</>, ask: { kind: 'choice', options: ['14', '9', '49'], answer: '14' }, why: '7 × 2 = 14. The expression was (3 + 4) × 2.', code: 'push(a * b);' },
    { rows: [expr(s, 5), stk([14])], prompt: <>The string has ended. What is the answer?</>, ask: { kind: 'choice', options: ['14', '7', '2'], answer: '14' }, why: 'Exactly one number is left on the stack: the answer. return pop();', code: 'return pop();' },
  ];
}

/** Lesson 2: infix a+b*c to postfix */
export function infixGameSteps(): GameStep[] {
  const s = 'a+b*c';
  const out = (v: string): GameRow => ({ label: 'output', cells: v ? v.split('') : [''], index: false });
  return [
    { rows: [expr(s, 0, 'infix'), stk([], 'operators'), out('')], prompt: <>Read <b>a</b>. Where does a letter (an operand) go?</>, ask: { kind: 'choice', options: ['straight to the output', 'onto the operator stack', 'nowhere'], answer: 'straight to the output' }, why: 'Operands keep their order: they go straight to the output.', code: "if (isalpha(c)) out[k++] = c;" },
    { rows: [expr(s, 1, 'infix'), stk([], 'operators'), out('a')], prompt: <>Read <b>+</b>. The operator stack is empty. What happens?</>, ask: { kind: 'choice', options: ['push + on the stack', 'write + to the output', 'pop'], answer: 'push + on the stack' }, why: 'Operators wait on the stack until we know what comes next.', code: 'push(c);' },
    { rows: [expr(s, 3, 'infix'), stk(['+'], 'operators'), out('ab')], prompt: <>b went to the output. Now <b>*</b>. On top of the stack is +. Does + come off first?</>, ask: { kind: 'choice', options: ['No: * is stronger, push it on top', 'Yes: pop + first'], answer: 'No: * is stronger, push it on top' }, why: '* has HIGHER precedence than +, so * must be done first. It goes on top of +.', hint: 'Pop only operators that are at least as strong as the new one.', code: 'while (prec(top) >= prec(c)) pop to output;' },
    { rows: [expr(s, 5, 'infix'), stk(['+', '*'], 'operators'), out('abc')], prompt: <>c went to the output and the input has ended. In what order do the operators come off?</>, ask: { kind: 'choice', options: ['* then +', '+ then *'], answer: '* then +' }, why: 'Pop from the top: * first, then +. Output: a b c * +', code: 'while (top >= 0) out[k++] = pop();' },
    { rows: [{ label: 'postfix', cells: 'abc*+'.split(''), index: false }], prompt: <>a b c * + means…</>, ask: { kind: 'choice', options: ['a + (b * c)', '(a + b) * c'], answer: 'a + (b * c)' }, why: 'b c * is done first, then a is added: the same as a + b * c with normal precedence.', code: '// a+b*c  →  abc*+' },
  ];
}

/** Lesson 3: next greater element of [4, 2, 7, 3, 5], going right to left */
export function ngeGameSteps(): GameStep[] {
  const a = [4, 2, 7, 3, 5];
  const arr = (i: number): GameRow => ({ label: 'a', cells: a, ptrs: { [i]: 'i' }, marks: Object.fromEntries(a.map((_, k) => [k, k > i ? 'done' : k === i ? 'reading' : ''])) as GameRow['marks'] });
  const ans = (v: (number | string)[]): GameRow => ({ label: 'answer', cells: v });
  return [
    { rows: [arr(4), stk([]), ans(['', '', '', '', ''])], prompt: <>We go from RIGHT to left. i = 4 (value 5). The stack is empty. What is the next greater element of 5?</>, ask: { kind: 'choice', options: ['-1', '5', '7'], answer: '-1' }, why: 'Nothing is to its right, so there is no greater element: -1. Then push 5.', code: 'ans[i] = (top >= 0) ? st[top] : -1;' },
    { rows: [arr(3), stk([5]), ans(['', '', '', '', -1])], prompt: <>i = 3 (value 3). Top of the stack is 5. Is 5 popped?</>, ask: { kind: 'choice', options: ['No: 5 > 3, so 5 is the answer', 'Yes: pop it'], answer: 'No: 5 > 3, so 5 is the answer' }, why: 'We only pop values that are NOT greater (≤ 3). 5 stays and is the answer for 3. Then push 3.', code: 'while (top >= 0 && st[top] <= a[i]) top--;' },
    { rows: [arr(2), stk([5, 3]), ans(['', '', '', 5, -1])], prompt: <>i = 2 (value 7). The stack holds 5, 3. How many values are popped?</>, ask: { kind: 'choice', options: ['2 (both)', '1', '0'], answer: '2 (both)' }, why: '3 ≤ 7 and 5 ≤ 7: both are useless now, because 7 is bigger and closer for everything to its left. The stack is empty, so the answer is -1. Push 7.', code: 'while (st[top] <= a[i]) top--;' },
    { rows: [arr(1), stk([7]), ans(['', '', -1, 5, -1])], prompt: <>i = 1 (value 2). Top is 7. What is the answer for 2?</>, ask: { kind: 'choice', options: ['7', '-1', '3'], answer: '7' }, why: '7 > 2, nothing popped: the answer is 7. Push 2.', code: 'ans[i] = st[top];' },
    { rows: [arr(0), stk([7, 2]), ans(['', 7, -1, 5, -1])], prompt: <>i = 0 (value 4). The stack holds 7, 2. What is the answer for 4?</>, ask: { kind: 'choice', options: ['7', '2', '-1'], answer: '7' }, why: 'Pop 2 (≤ 4); then 7 > 4 is on top: the answer is 7. Final answers: 7 7 -1 5 -1.', code: 'pop 2, answer = 7' },
  ];
}

/** Lesson 4: hash table with chaining, SIZE 5 */
export function chainGameSteps(): GameStep[] {
  const table = (b: (string | number)[], hot?: number): GameRow => ({ label: 'table', cells: b, clickable: true, marks: hot !== undefined ? { [hot]: 'reading' } : undefined });
  return [
    { rows: [table(['', '', '', '', ''])], prompt: <>hash(key) = key % 5. Click the bucket where <b>12</b> goes.</>, ask: { kind: 'cell', answer: 2 }, why: '12 % 5 = 2: bucket 2.', hint: 'The remainder when 12 is divided by 5.', code: 'int h = key % SIZE;' },
    { rows: [table(['', '', '12', '', ''])], prompt: <>Click the bucket for <b>7</b>.</>, ask: { kind: 'cell', answer: 2 }, why: '7 % 5 = 2 as well: a COLLISION. With chaining, 7 joins the chain in bucket 2.', code: 'insert at the front of table[h]' },
    { rows: [table(['', '', '7→12', '', ''])], prompt: <>Click the bucket for <b>9</b>.</>, ask: { kind: 'cell', answer: 4 }, why: '9 % 5 = 4.', code: 'int h = 9 % 5;' },
    { rows: [table(['', '', '7→12', '', '9'])], prompt: <>To search for 12, which buckets do we look in?</>, ask: { kind: 'choice', options: ['only bucket 2', 'all 5 buckets', 'buckets 0 to 2'], answer: 'only bucket 2' }, why: 'hash(12) = 2, so 12 can only be in bucket 2. We walk that short chain: 7, then 12. Found.', code: 'for (p = table[hash(key)]; p; p = p->next)' },
    { rows: [table(['', '', '7→12', '', '9'])], prompt: <>Search for <b>17</b>. 17 % 5 = 2. Is it found?</>, ask: { kind: 'choice', options: ['No: chain 2 has only 7 and 12', 'Yes'], answer: 'No: chain 2 has only 7 and 12' }, why: 'We check every node in chain 2, none is 17, so search returns 0. Other buckets are never looked at.', code: 'return 0;' },
  ];
}

/** Lesson 5: linear probing, SIZE 7 */
export function probeGameSteps(): GameStep[] {
  const t = (cells: (string | number)[], h?: number): GameRow => ({ label: 'table', cells, clickable: true, ptrs: h !== undefined ? { [h]: 'h' } : undefined });
  return [
    { rows: [t(['', '', '', '', '', '', ''])], prompt: <>Linear probing, SIZE 7. Click where <b>10</b> goes (10 % 7).</>, ask: { kind: 'cell', answer: 3 }, why: '10 % 7 = 3, and slot 3 is empty.', code: 'int h = key % SIZE;' },
    { rows: [t(['', '', '', 10, '', '', ''], 3)], prompt: <><b>17</b> % 7 = 3, but slot 3 is taken. Click where 17 goes.</>, ask: { kind: 'cell', answer: 4 }, why: 'Slot 3 is full, so try the NEXT slot: 4 is empty.', hint: 'Step forward one slot at a time.', code: 'while (table[h] != -1) h = (h + 1) % SIZE;' },
    { rows: [t(['', '', '', 10, 17, '', ''], 3)], prompt: <><b>24</b> % 7 = 3 too. Click where 24 goes.</>, ask: { kind: 'cell', answer: 5 }, why: '3 full, 4 full, 5 empty. Keys that collide pile up next to each other: this is called CLUSTERING.', code: 'h = (h + 1) % SIZE;' },
    { rows: [t([20, '', '', 10, 17, 24, 13], 6)], prompt: <>Now <b>6</b>: 6 % 7 = 6, which is taken. Where does it go?</>, ask: { kind: 'cell', answer: 1 }, why: '6 is full, so wrap around with % SIZE: slot 0 is full (20), slot 1 is empty.', hint: '(h + 1) % SIZE wraps from the last slot back to 0.', code: '(6 + 1) % 7 = 0, (0 + 1) % 7 = 1' },
    { rows: [t([20, 6, '', 10, 17, 24, 13])], prompt: <>6 of 7 slots are full. The load factor (filled ÷ size) is about 0.86. What should a real hash table do?</>, ask: { kind: 'choice', options: ['Grow: make a bigger table and re-insert every key', 'Nothing', 'Delete some keys'], answer: 'Grow: make a bigger table and re-insert every key' }, why: 'With linear probing, searches get slow when the table is nearly full. Tables usually grow when the load factor passes about 0.7.', code: 'if (count > 0.7 * SIZE) rehash();' },
  ];
}

/** Lesson 6: two sum with "seen" */
export function hashInterviewGameSteps(): GameStep[] {
  const a = [8, 3, 11, 5];
  const arr = (i: number): GameRow => ({ label: 'a', cells: a, ptrs: { [i]: 'i' }, marks: Object.fromEntries(a.map((_, k) => [k, k < i ? 'done' : k === i ? 'reading' : ''])) as GameRow['marks'] });
  const seen = (pairs: string[]): GameRow => ({ label: 'seen (value→index)', cells: pairs.length ? pairs : [''], index: false });
  return [
    { rows: [arr(0), seen([])], prompt: <>Two sum: find two numbers that add up to <b>16</b>. i = 0, a[i] = 8. What number do we NEED?</>, ask: { kind: 'choice', options: ['8', '16', '0'], answer: '8' }, why: 'need = target − a[i] = 16 − 8 = 8. Have we seen 8 before? Not yet. Remember 8 → index 0.', code: 'int need = target - a[i];' },
    { rows: [arr(1), seen(['8→0'])], prompt: <>i = 1, a[i] = 3. need = 13. Is 13 in seen?</>, ask: { kind: 'choice', options: ['No: remember 3→1', 'Yes'], answer: 'No: remember 3→1' }, why: 'Only 8 is in seen. Store 3 → 1 and move on.', code: 'seen[a[i]] = i;' },
    { rows: [arr(3), seen(['8→0', '3→1', '11→2'])], prompt: <>i = 3, a[i] = 5. need = 11. Is it in seen?</>, ask: { kind: 'choice', options: ['Yes: answer is indexes 2 and 3', 'No'], answer: 'Yes: answer is indexes 2 and 3' }, why: '11 was seen at index 2: a[2] + a[3] = 11 + 5 = 16. One pass, each lookup O(1).', code: 'if (seen[need] != -1) return (seen[need], i);' },
    { rows: [{ label: 'count', cells: ['a:0', 'c:0', 'r:-1', 't:1'], index: false }], prompt: <>Anagram check: "cat" vs "car". We add 1 for each letter of cat and take 1 away for each letter of car. Anagram?</>, ask: { kind: 'choice', options: ['No', 'Yes'], answer: 'No' }, why: 't is +1 and r is −1. Any count that is not 0 means the two words have different letters.', code: 'for (i = 0; i < 26; i++) if (count[i] != 0) return 0;' },
    { rows: [{ label: 'word', cells: 'sweets'.split('') }, { label: 'count', cells: ['s:2', 'w:1', 'e:2', 't:1'], index: false }], prompt: <>First unique character in "sweets". The counts are ready. Scanning the word from the left, which letter is the first with count 1?</>, ask: { kind: 'choice', options: ['w', 't', 's'], answer: 'w' }, why: 's has 2, then w has 1: w (index 1) is the answer. Count first, then scan the WORD again (not the count array), so the earliest one wins.', code: "for (i = 0; s[i]; i++) if (count[s[i]-'a'] == 1) return i;" },
  ];
}
