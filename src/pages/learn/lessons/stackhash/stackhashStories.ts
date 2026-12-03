import type { SBox, SGroup, SText, Tone } from '@/components/learn/MemScene';
import { chainPic, frame, label, row, stack, type Chains } from '@/components/learn/boxSteps';
import type { StoryFrame } from '@/components/learn/StoryScene';

/**
 * Small looping pictures for the Module 11 story pages (one list of frames per page).
 * Same boxes as the lessons' big animations: rows, stacks and hash tables.
 */

type Pic = { boxes: SBox[]; groups?: SGroup[]; texts?: SText[]; arrows?: StoryFrame['arrows'] };
const F = (pic: Pic, cap: string): StoryFrame => ({ ...pic, cap });
const join = (...ps: Pic[]): Pic => ({
  boxes: ps.flatMap((p) => p.boxes),
  groups: ps.flatMap((p) => p.groups ?? []),
  texts: ps.flatMap((p) => p.texts ?? []),
  arrows: ps.flatMap((p) => p.arrows ?? []),
});
const txt = (id: string, x: number, y: number, text: string, tone: SText['tone'] = 'note'): Pic => ({ boxes: [], texts: [label(id, x, y, text, tone)] });

/** Input tokens on top, a stack on the left, the output (or answer) on the right. */
function machine(o: { tokens: string[]; at?: number; st: (string | number)[]; stHot?: number[]; out?: (string | number)[]; outLabel?: string; outTone?: Tone; note?: string; noteTone?: SText['tone'] }): Pic {
  const at = o.at ?? -1;
  const boxes: SBox[] = [
    ...row('in', o.tokens, 20, 40, { hot: at >= 0 ? [at] : [], tone: (i) => (at >= 0 && i < at ? 'freed' : 'val') }),
    ...stack('st', o.st.map(String), 40, 330, { slots: 4, hot: o.stHot ?? (o.st.length ? [o.st.length - 1] : []) }),
  ];
  const texts: SText[] = [label('inl', 20, 16, 'read left to right', 'muted')];
  if (o.out) {
    boxes.push(...row('out', o.out.map(String), 160, 210, { tone: () => o.outTone ?? 'good' }));
    texts.push(label('outl', 160, 186, o.outLabel ?? 'output', 'muted'));
  }
  if (o.note) texts.push(label('note', 160, 280, o.note, o.noteTone ?? 'note'));
  return { boxes, groups: [frame('stf', 28, 118, 90, 222, 'stack')], texts };
}

const tok = (s: string) => s.split(' ');

// ---------------------------------------------------------------------------
// Lesson 1: postfix evaluation
// ---------------------------------------------------------------------------
export function postfixStory(): StoryFrame[][] {
  const expr = tok('8 - 2 * 3');
  const e = (hot: number[], tone?: (i: number) => Tone | undefined) => ({ boxes: row('e', expr, 20, 40, { hot, tone }) });
  const pf = tok('8 2 3 * -');
  return [
    [
      F(e([]), 'You type 8 - 2 * 3'),
      F(join(e([2, 3, 4], (i) => (i >= 2 ? 'new' : 'val')), txt('t', 148, 100, '2 * 3 = 6 first', 'note')), 'You KNOW to do × first…'),
      F(join(e([], (i) => (i >= 2 ? 'freed' : 'val')), txt('t', 20, 100, '8 - 6 = 2', 'good')), '…but how does a program know?'),
    ],
    [
      F(join({ boxes: row('a', tok('8 - 2'), 20, 50, { hot: [1] }) }, txt('al', 20, 26, 'infix: operator between', 'muted')), 'Infix: 8 - 2'),
      F(join({ boxes: row('a', tok('8 2 -'), 20, 50, { hot: [2], tone: (i) => (i === 2 ? 'new' : 'val') }) }, txt('al', 20, 26, 'postfix: operator after', 'muted')), 'Postfix: 8 2 -  (no brackets, no rules)'),
    ],
    [
      F(machine({ tokens: tok('4 5 +'), at: 0, st: [4] }), 'A number: push it'),
      F(machine({ tokens: tok('4 5 +'), at: 1, st: [4, 5] }), 'Another number: push it'),
      F(machine({ tokens: tok('4 5 +'), at: 2, st: [9], note: 'pop 5, pop 4, push 4 + 5' }), 'An operator: pop two, push the answer'),
    ],
    [
      F(machine({ tokens: tok('8 2 -'), at: 2, st: [8, 2] }), 'Reading -: the stack holds 8, 2'),
      F(machine({ tokens: tok('8 2 -'), at: 2, st: [8], note: 'first pop: b = 2 (RIGHT)' }), 'The first pop is the RIGHT number'),
      F(machine({ tokens: tok('8 2 -'), at: 2, st: [], note: 'second pop: a = 8 (LEFT)' }), 'The second pop is the LEFT number'),
      F(machine({ tokens: tok('8 2 -'), at: 2, st: [6], note: 'a - b = 8 - 2 = 6', noteTone: 'good' }), 'a - b = 6 (not 2 - 8!)'),
    ],
    [
      F(machine({ tokens: pf, at: 2, st: [8, 2, 3] }), '8 2 3: three numbers wait'),
      F(machine({ tokens: pf, at: 3, st: [8, 6], note: '2 * 3 = 6' }), '*: 2 × 3 = 6'),
      F(machine({ tokens: pf, at: 4, st: [2], note: '8 - 6 = 2' }), '-: 8 − 6 = 2'),
      F(machine({ tokens: pf, st: [2], stHot: [0], out: [2], outLabel: 'answer' }), 'One number left: the answer is 2'),
    ],
    [
      F(machine({ tokens: tok('3 4 + 2 *'), at: 1, st: [3, 4] }), 'A calculator reads 3 4 + 2 *'),
      F(machine({ tokens: tok('3 4 + 2 *'), at: 2, st: [7] }), '+ gives 7'),
      F(machine({ tokens: tok('3 4 + 2 *'), at: 4, st: [14], out: [14], outLabel: 'answer' }), '× gives 14: compilers work the same way'),
    ],
  ];
}

// ---------------------------------------------------------------------------
// Lesson 2: infix to postfix
// ---------------------------------------------------------------------------
export function infixStory(): StoryFrame[][] {
  const two = (top: string[], bottom: string[], hotTop: number[], hotBottom: number[]) =>
    join({ boxes: [...row('a', top, 20, 50, { hot: hotTop }), ...row('b', bottom, 20, 150, { hot: hotBottom, tone: () => 'good' })] }, txt('al', 20, 26, 'infix', 'muted'), txt('bl', 20, 126, 'postfix', 'muted'));
  const ex = tok('a + b * c');
  const pf = tok('a b c * +');
  return [
    [
      F({ boxes: row('a', ex, 20, 50) }, 'We write a + b * c'),
      F(join({ boxes: row('a', ex, 20, 50, { hot: [2, 3, 4], tone: (i) => (i >= 2 ? 'new' : 'val') }) }, txt('t', 148, 110, '× is stronger: first')), 'Precedence: × before +'),
      F(two(ex, pf, [], []), 'Postfix has the order built in'),
    ],
    [
      F(two(ex, pf, [0, 2, 4], [0, 1, 2]), 'Letters keep their order: a, b, c'),
      F(two(ex, pf, [1, 3], [3, 4]), 'Only the operators move'),
    ],
    [
      F(machine({ tokens: tok('a + b'), at: 0, st: [], out: ['a'] }), 'A letter goes straight out'),
      F(machine({ tokens: tok('a + b'), at: 1, st: ['+'], out: ['a'] }), 'An operator waits on the stack'),
      F(machine({ tokens: tok('a + b'), at: 2, st: ['+'], out: ['a', 'b'] }), 'b goes straight out too'),
      F(machine({ tokens: tok('a + b'), st: [], out: ['a', 'b', '+'] }), 'At the end the stack empties out: a b +'),
    ],
    [
      F(machine({ tokens: tok('a * b + c'), at: 3, st: ['*'], out: ['a', 'b'], note: '+ arrives; * on top is stronger' }), '+ arrives: who is on top?'),
      F(machine({ tokens: tok('a * b + c'), at: 3, st: [], out: ['a', 'b', '*'] }), '* is stronger: pop it to the output'),
      F(machine({ tokens: tok('a * b + c'), at: 3, st: ['+'], out: ['a', 'b', '*'] }), 'Then push +'),
    ],
    [
      F(machine({ tokens: tok('( a + b ) * c'), at: 0, st: ['('] }), '( is pushed: a wall'),
      F(machine({ tokens: tok('( a + b ) * c'), at: 3, st: ['(', '+'], out: ['a', 'b'] }), 'Inside the brackets: a b out, + waits'),
      F(machine({ tokens: tok('( a + b ) * c'), at: 4, st: [], out: ['a', 'b', '+'] }), ') pops down to ( and both brackets vanish'),
      F(machine({ tokens: tok('( a + b ) * c'), st: [], out: ['a', 'b', '+', 'c', '*'] }), 'Result: a b + c *  (no brackets needed)'),
    ],
    [
      F(machine({ tokens: ex, at: 1, st: ['+'], out: ['a'] }), 'Operators wait on a side track…'),
      F(machine({ tokens: ex, at: 4, st: ['+', '*'], out: ['a', 'b', 'c'] }), '…like wagons in a shunting yard…'),
      F(machine({ tokens: ex, st: [], out: pf }), '…and leave in the right order: a b c * +'),
    ],
  ];
}

// ---------------------------------------------------------------------------
// Lesson 3: next greater element
// ---------------------------------------------------------------------------
export function nextGreaterStory(): StoryFrame[][] {
  const A = [4, 5, 2, 10, 8];
  const NGE = [5, 10, 10, -1, -1];
  /** people as bars: taller number, taller box */
  const people = (hot: number[], tone: (i: number) => Tone | undefined = () => undefined, x0 = 20): SBox[] =>
    A.map((v, i) => ({ id: `p.${i}`, x: x0 + i * 64, y: 260 - (40 + v * 14), w: 56, h: 40 + v * 14, text: String(v), tone: tone(i) ?? 'val', hot: hot.includes(i) }));
  const arr = (o: { at?: number; done?: number; st: number[]; ans?: (number | string)[]; note?: string; drop?: number[] }): Pic => {
    const at = o.at ?? -1;
    const ans = o.ans ?? A.map(() => '');
    return {
      boxes: [
        ...row('a', A, 20, 40, { hot: at >= 0 ? [at] : [], name: (i) => `[${i}]`, tone: (i) => (o.done !== undefined && i > o.done ? 'freed' : 'val') }),
        ...row('ans', ans.map(String), 20, 120, { tone: (i) => (ans[i] === '' ? 'ghost' : 'good') }),
        ...stack('st', o.st.map(String), 400, 330, { slots: 4, hot: o.st.length ? [o.st.length - 1] : [], tone: (i) => (o.drop?.includes(i) ? 'bad' : 'val') }),
      ],
      groups: [frame('stf', 388, 118, 90, 222, 'stack')],
      texts: [label('al', 20, 172, 'answers', 'muted'), ...(o.note ? [label('n', 20, 220, o.note, 'note')] : [])],
    };
  };
  return [
    [
      F({ boxes: people([0]) }, 'Who is the first TALLER person to my right?'),
      F({ boxes: people([0, 1], (i) => (i === 1 ? 'good' : undefined)) }, 'For 4 it is 5'),
      F({ boxes: people([2, 3], (i) => (i === 3 ? 'good' : undefined)) }, 'For 2 it is 10'),
      F({ boxes: people([4], (i) => (i === 4 ? 'bad' : undefined)) }, 'Nobody taller after 8: −1'),
    ],
    [
      F(join({ boxes: people([0, 1]) }, txt('n', 20, 280, 'check 1', 'muted')), 'For each person, look right one by one…'),
      F(join({ boxes: people([2, 3]) }, txt('n', 20, 280, 'checks so far: 4', 'muted')), '…again for the next person…'),
      F(join({ boxes: people([4]) }, txt('n', 20, 280, 'up to n × n checks', 'bad')), '…about n × n checks: O(n²)'),
    ],
    [
      F(arr({ at: 4, done: 4, st: [] }), 'Start from the RIGHT end'),
      F(arr({ at: 4, done: 3, st: [8], ans: ['', '', '', '', -1] }), '8: no candidates → −1, push 8'),
      F(arr({ at: 3, done: 2, st: [10], ans: ['', '', '', -1, -1] }), '10: pop 8 (smaller), −1, push 10'),
    ],
    [
      F(arr({ at: 1, st: [10, 2], drop: [1], ans: ['', '', 10, -1, -1], note: '2 ≤ 5: it can never be an answer again' }), '5 arrives; 2 is smaller and farther'),
      F(arr({ at: 1, st: [10], ans: ['', '', 10, -1, -1] }), 'Pop it: useless now'),
      F(arr({ at: 1, st: [10, 5], ans: ['', 10, 10, -1, -1] }), 'Top is 10 → answer for 5; push 5'),
    ],
    [
      F(arr({ at: 0, st: [10, 5], ans: ['', 10, 10, -1, -1], note: '4 < 5: nothing to pop' }), '4 arrives: the top (5) is bigger'),
      F(arr({ at: 0, st: [10, 5], ans: NGE, note: 'answer = top = 5' }), 'The top is the answer: 5'),
      F(arr({ st: [10, 5, 4], ans: NGE }), 'Push 4: done in one pass'),
    ],
    [
      F(join({ boxes: stack('st', ['10'], 40, 330, { slots: 4, hot: [0] }), groups: [frame('stf', 28, 118, 90, 222, 'stack')] }, txt('n', 150, 290, 'bottom: biggest', 'muted')), 'The stack…'),
      F(join({ boxes: stack('st', ['10', '5'], 40, 330, { slots: 4, hot: [1] }), groups: [frame('stf', 28, 118, 90, 222, 'stack')] }, txt('n', 150, 290, 'smaller on top', 'muted')), '…always gets smaller upward…'),
      F(join({ boxes: stack('st', ['10', '5', '4'], 40, 330, { slots: 4, hot: [2] }), groups: [frame('stf', 28, 118, 90, 222, 'stack')] }, txt('n', 150, 290, 'a monotonic stack', 'good')), '…a monotonic stack'),
    ],
  ];
}

// ---------------------------------------------------------------------------
// Lesson 4: hash table with chaining
// ---------------------------------------------------------------------------
export function chainingStory(): StoryFrame[][] {
  const pic = (chains: Chains, o: Parameters<typeof chainPic>[2] = {}, note?: string, tone: SText['tone'] = 'note'): Pic => {
    const p = chainPic(5, chains, o);
    return note ? join(p, txt('n', 30, 360, note, tone)) : p;
  };
  const names = [17, 42, 8, 31, 25, 12, 9, 50];
  const scan = (k: number) => ({ boxes: row('s', names, 20, 60, { hot: [k], tone: (i) => (i < k ? 'freed' : 'val') }), texts: [label('sl', 20, 120, `${k + 1} checks so far`, 'muted')] });
  return [
    [F(scan(1), 'A list: check names one by one…'), F(scan(5), '…12 is found only after 6 checks'), F(pic({ 0: [25, 50], 1: [31], 2: [17, 42, 12], 3: [8], 4: [9] }, { hotBucket: 2, foundKey: 12 }, '12 % 5 = 2: jump to section 2'), 'A hash table jumps straight to one section')],
    [F(pic({}, { hotBucket: 2 }, 'hash(12) = 12 % 5 = 2'), 'The hash function picks bucket 2'), F(pic({ 2: [12] }, { hotBucket: 2, newKey: 12 }, '12 lives in bucket 2'), '12 goes into bucket 2')],
    [
      F(pic({ 0: [10], 2: [12], 3: [8] }, {}, 'find 8'), 'Find 8…'),
      F(pic({ 0: [10], 2: [12], 3: [8] }, { hotBucket: 3, foundKey: 8 }, '8 % 5 = 3: go straight there', 'good'), '…8 % 5 = 3: no other bucket is touched'),
    ],
    [F(pic({ 2: [12] }, { hotBucket: 2 }, '12 % 5 = 2'), '12 is in bucket 2'), F(pic({ 2: [12] }, { hotBucket: 2 }, '7 % 5 = 2 too: a collision!', 'bad'), '7 wants the SAME bucket')],
    [
      F(pic({ 2: [12] }, { hotBucket: 2 }, 'insert 7'), 'Each bucket holds a chain'),
      F(pic({ 2: [7, 12] }, { hotBucket: 2, newKey: 7 }, '7 joins at the FRONT: O(1)', 'good'), '7 joins the chain at the front'),
    ],
    [
      F(pic({ 0: [10], 2: [12], 4: [9] }), 'Keys spread out…'),
      F(pic({ 0: [10], 1: [6], 2: [7, 12], 3: [8], 4: [9] }, {}, 'every chain is short', 'good'), '…every chain stays short: about O(1)'),
    ],
  ];
}

// ---------------------------------------------------------------------------
// Lesson 5: linear probing
// ---------------------------------------------------------------------------
export function probingStory(): StoryFrame[][] {
  const tbl = (vals: (number | '')[], o: { hot?: number; tone?: (i: number) => Tone | undefined; note?: string; noteTone?: SText['tone']; x0?: number; w?: number } = {}): Pic => ({
    boxes: row('t', vals.map(String), o.x0 ?? 20, 60, { w: o.w, name: (i) => `[${i}]`, hot: o.hot !== undefined ? [o.hot] : [], tone: (i) => o.tone?.(i) ?? (vals[i] === '' ? 'ghost' : 'val') }),
    texts: o.note ? [label('n', o.x0 ?? 20, 124, o.note, o.noteTone ?? 'note')] : [],
  });
  const E = '' as const;
  const base: (number | '')[] = [E, E, E, 17, E, E, E];
  return [
    [
      F(tbl(base, { hot: 3, tone: (i) => (i === 3 ? 'bad' : undefined), note: '10 % 7 = 3: slot 3 is taken', noteTone: 'bad' }), 'Your ticket says slot 3: someone is there'),
      F(tbl(base, { hot: 4, note: 'try the next slot: 4 is free' }), 'Try the next slot'),
      F(tbl([E, E, E, 17, 10, E, E], { hot: 4, tone: (i) => (i === 4 ? 'new' : undefined), note: '10 parks in slot 4', noteTone: 'good' }), 'Park there: linear probing'),
    ],
    [
      F(chainPic(3, { 1: [4, 7] }), 'Chaining: each bucket has a list'),
      F(tbl([E, 4, 7], { tone: (i) => (i === 2 ? 'new' : undefined), note: 'probing: one key per slot, 7 moved on', noteTone: 'note' }), 'Probing: a plain array, one key per slot'),
    ],
    [
      F(tbl([E, E, E, E, E, E, 20], { hot: 6, tone: (i) => (i === 6 ? 'bad' : undefined), note: '13 % 7 = 6: taken, and it is the last slot', noteTone: 'bad' }), 'The last slot is taken…'),
      F(tbl([13, E, E, E, E, E, 20], { hot: 0, tone: (i) => (i === 0 ? 'new' : undefined), note: '(6 + 1) % 7 = 0: back to the start', noteTone: 'good' }), '…wrap round to slot 0'),
    ],
    [
      F(tbl([E, E, E, 17, 10, E, E], { hot: 3, note: 'find 10: start at 10 % 7 = 3 (17, no)' }), 'Search starts at the home slot'),
      F(tbl([E, E, E, 17, 10, E, E], { hot: 4, tone: (i) => (i === 4 ? 'good' : undefined), note: 'next slot: 10, found!', noteTone: 'good' }), 'Walk forward the same way: found'),
      F(tbl([E, E, E, 17, 10, E, E], { hot: 5, note: 'find 24: 3, 4, then 5 is EMPTY → not here', noteTone: 'bad' }), 'An empty slot means "not here"'),
    ],
    [
      F(tbl([E, E, 9, 16, 23, 30, E], { tone: (i) => (i >= 2 && i <= 5 ? 'heap' : undefined), note: 'a cluster: 4 keys in a block' }), 'Colliding keys park in a block'),
      F(tbl([E, E, 9, 16, 23, 30, E], { hot: 2, note: '2 % 7 = 2: walk 2, 3, 4, 5…', noteTone: 'bad' }), 'A new key landing in it must walk past…'),
      F(tbl([E, E, 9, 16, 23, 30, 2], { hot: 6, tone: (i) => (i === 6 ? 'new' : i >= 2 && i <= 5 ? 'heap' : undefined), note: '5 steps for one insert: slow', noteTone: 'bad' }), '…all of it: searches get slow'),
    ],
    [
      F(tbl([E, 8, E, 17, E, 12, E], { note: 'load = 3 / 7 = 0.43: fine', noteTone: 'good' }), 'Load factor = filled ÷ size'),
      F(tbl([20, 8, E, 17, 4, 12, E], { note: 'load = 5 / 7 = 0.71: too full', noteTone: 'bad' }), 'Above about 0.7: too crowded'),
      F(tbl([E, 8, E, 17, 4, 20, E, E, E, E, E, E, 12, E], { w: 34, note: 'rehash into 14 slots: load 0.36', noteTone: 'good' }), 'Make a bigger table and re-insert (rehash)'),
    ],
  ];
}

// ---------------------------------------------------------------------------
// Lesson 6: hashing interview questions
// ---------------------------------------------------------------------------
export function hashInterviewStory(): StoryFrame[][] {
  const arr = (vals: (number | string)[], hot: number[], tone?: (i: number) => Tone | undefined, x0 = 20, y = 60, id = 'a') => row(id, vals.map(String), x0, y, { hot, tone, name: (i) => `[${i}]` });
  const seen = (vals: (number | string)[], hotV?: number | string, tone: Tone = 'heap'): Pic => ({
    boxes: vals.length ? row('s', vals.map(String), 20, 170, { tone: (i) => (vals[i] === hotV ? 'good' : tone) }) : [{ id: 's.empty', x: 20, y: 170, w: 120, h: 42, text: '(empty)', tone: 'ghost' }],
    texts: [label('sl', 20, 146, 'seen (hash table)', 'muted')],
  });
  const A = [3, 8, 5, 2];
  const counts = (letters: string[], vals: number[], hot: number[] = [], y = 60, id = 'c', tone?: (i: number) => Tone | undefined) =>
    letters.map((L, i) => ({ id: `${id}.${i}`, x: 20 + i * 64, y, w: 56, h: 42, name: L, text: String(vals[i]), tone: tone?.(i) ?? 'val', hot: hot.includes(i) }) as SBox);
  return [
    [
      F({ boxes: arr(A, [0, 1]), texts: [label('n', 20, 120, 'compare 3 with 8', 'muted')] }, 'Slow: compare every pair…'),
      F({ boxes: arr(A, [1, 3]), texts: [label('n', 20, 120, 'compare 8 with 2', 'muted')] }, '…and another pair…'),
      F({ boxes: arr(A, []), texts: [label('n', 20, 120, 'n × n comparisons: O(n²)', 'bad')] }, '…that is O(n²)'),
    ],
    [
      F(join({ boxes: arr(A, [0]) }, seen([3])), 'Remember 3'),
      F(join({ boxes: arr(A, [1]) }, seen([3, 8])), 'Remember 8'),
      F(join({ boxes: arr(A, [2]), texts: [label('q', 20, 240, 'seen 5 before? one O(1) look: no', 'note')] }, seen([3, 8])), '"Have I seen it?" costs about O(1)'),
    ],
    [
      F(join({ boxes: arr([2, 7, 11, 15], [0]), texts: [label('q', 20, 240, 'need 9 − 2 = 7: not seen → remember 2', 'note')] }, seen([])), 'Target 9. At 2 we need 7'),
      F(join({ boxes: arr([2, 7, 11, 15], [1]), texts: [label('q', 20, 240, 'need 9 − 7 = 2: seen!', 'good')] }, seen([2], 2)), 'At 7 we need 2: it is in the table'),
      F(join({ boxes: arr([2, 7, 11, 15], [0, 1], (i) => (i < 2 ? 'good' : undefined)) }, seen([2], 2)), 'Found 2 + 7 in ONE pass'),
    ],
    [
      F({ boxes: counts(['e', 'i', 'l', 'n', 's', 't'], [1, 1, 1, 1, 1, 1]), texts: [label('w', 20, 16, 'listen → count[c - \'a\']', 'muted')] }, 'Count the letters of "listen"'),
      F({ boxes: [...counts(['e', 'i', 'l', 'n', 's', 't'], [1, 1, 1, 1, 1, 1]), ...counts(['e', 'i', 'l', 'n', 's', 't'], [1, 1, 1, 1, 1, 1], [], 150, 'd', () => 'good')], texts: [label('w', 20, 16, 'listen', 'muted'), label('w2', 20, 106, 'silent', 'muted')] }, '"silent" gives the same counts: anagrams!'),
    ],
    [
      F({ boxes: counts(['s', 'w', 'i'], [3, 1, 1]), texts: [label('w', 20, 16, 'swiss: count first', 'muted')] }, 'First count every letter'),
      F({ boxes: [...arr(['s', 'w', 'i', 's', 's'], [0], (i) => (i === 0 ? 'bad' : undefined), 20, 140, 'w')], texts: [label('n', 20, 200, 's: count 3', 'bad')] }, 'Scan again: s appears 3 times'),
      F({ boxes: [...arr(['s', 'w', 'i', 's', 's'], [1], (i) => (i === 1 ? 'good' : undefined), 20, 140, 'w')], texts: [label('n', 20, 200, 'w: count 1 → the answer', 'good')] }, 'w has count 1: first unique'),
    ],
    [
      F({ boxes: arr(A, []), texts: [label('n', 20, 120, 'no table: n × n steps', 'bad')] }, 'No extra memory: slow'),
      F(join({ boxes: arr(A, []), texts: [label('n', 20, 120, 'a small table: just n steps', 'good')] }, seen([3, 8, 5, 2])), 'A little memory buys a lot of speed'),
    ],
  ];
}
