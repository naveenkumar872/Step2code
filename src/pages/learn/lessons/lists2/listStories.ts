import type { LNode, LPtr, SBox, SGroup, SText } from '@/components/learn/MemScene';
import { chain, listStep, setNode } from '@/components/learn/listSteps';
import { label, row } from '@/components/learn/boxSteps';
import type { StoryFrame } from '@/components/learn/StoryScene';

/**
 * Small looping pictures for the Module 10 story pages (one list of frames per page).
 * Same node boxes and arrows as the lessons' big animations.
 */

type Pic = { boxes: SBox[]; groups?: SGroup[]; texts?: SText[]; arrows?: StoryFrame['arrows'] };
/** A list picture, made the same way as a lesson step (loops go round underneath). */
function lp(nodes: LNode[], ptrs: LPtr[] = [], texts: SText[] = []): Pic {
  const s = listStep('', nodes, ptrs, -1, '', { texts });
  return { boxes: s.boxes, groups: s.groups, arrows: s.arrows, texts: s.texts ?? [] };
}
const F = (pic: Pic, cap: string): StoryFrame => ({ ...pic, cap });
const note = (text: string, tone: SText['tone'] = 'note', y = 214): SText => label('note', 150, y, text, tone);
const head = (to: string | null): LPtr => ({ name: 'head', to, fixed: 'left' });
const tone = (nodes: LNode[], ids: string[], t: LNode['tone']) => nodes.map((n) => (ids.includes(n.id) ? { ...n, tone: t } : n));
const hot = (nodes: LNode[], ids: string[], part: 'data' | 'next' = 'next') => nodes.map((n) => (ids.includes(n.id) ? { ...n, hot: [part] } : n));

// ---------------------------------------------------------------------------
// Lesson 1: reverse a list
// ---------------------------------------------------------------------------
export function reverseStory(): StoryFrame[][] {
  const L4 = chain([1, 2, 3, 4]);
  const R4 = L4.map((n, k) => ({ ...n, next: k === 0 ? null : L4[k - 1].id }));
  const step = (k: number) => L4.map((n, i) => (i < k ? { ...n, next: i === 0 ? null : L4[i - 1].id, tone: 'found' as const } : n));
  const ptr3 = (prev: string | null, cur: string | null, next: string | null, col?: number): LPtr[] => [
    { name: 'prev', to: prev, col: col ?? 0, below: true },
    { name: 'cur', to: cur, col: 4, below: true },
    { name: 'next', to: next, col: 4, below: true },
  ];
  const lost = setNode(L4, 'n1', { next: null, hot: ['next'] });
  return [
    [
      F(lp(L4, [head('n1')]), 'Each friend holds the hand in FRONT'),
      F(lp(hot(R4, ['n1', 'n2', 'n3', 'n4']), [head('n4')]), 'Turn every hand round: the line faces the other way'),
    ],
    [
      F({ boxes: row('a', [1, 2, 3, 4], 20, 60, { hot: [0, 3], tone: (i) => (i === 0 || i === 3 ? 'new' : 'val') }), texts: [label('n', 20, 124, 'array: swap values from both ends', 'muted')] }, 'An array swaps values'),
      F(lp(R4, [head('n4')], [note('the nodes never move: only the arrows turn')]), 'A list just turns its arrows'),
    ],
    [
      F(lp(L4, [{ name: 'prev', to: null, col: 0, below: true }], [note('prev: the reversed part (empty so far)', 'muted', 330)]), 'prev holds the reversed part'),
      F(lp(L4, [{ name: 'prev', to: null, col: 0, below: true }, { name: 'cur', to: 'n1', below: true, hot: true }], [note('cur: the node we work on', 'muted', 330)]), 'cur is the node we work on'),
      F(lp(L4, [{ name: 'prev', to: null, col: 0, below: true }, { name: 'cur', to: 'n1', below: true }, { name: 'next', to: 'n2', below: true, hot: true }], [note('next: remembers the rest', 'muted', 330)]), 'next remembers the rest'),
    ],
    [
      F(lp(L4, [{ name: 'cur', to: 'n1', below: true }]), 'cur is on 1, nothing saved yet…'),
      F(lp(tone(lost, ['n2', 'n3', 'n4'], 'lost'), [{ name: 'cur', to: 'n1', below: true }], [note('2, 3, 4 are lost forever!', 'bad', 300)]), 'Turn the arrow first and the rest is LOST'),
      F(lp(lost, [{ name: 'cur', to: 'n1', below: true }, { name: 'next', to: 'n2', below: true, hot: true }], [note('save next FIRST: the rest is safe', 'good', 300)]), 'So we always save next first'),
    ],
    [
      F(lp(L4, [{ name: 'prev', to: null, col: 0, below: true }, { name: 'cur', to: 'n1', below: true }, { name: 'next', to: 'n2', below: true, hot: true }]), '1. next = cur->next'),
      F(lp(setNode(L4, 'n1', { next: null, hot: ['next'] }), [{ name: 'prev', to: null, col: 0, below: true }, { name: 'cur', to: 'n1', below: true }, { name: 'next', to: 'n2', below: true }]), '2. cur->next = prev'),
      F(lp(setNode(L4, 'n1', { next: null, tone: 'found' }), [{ name: 'prev', to: 'n1', below: true, hot: true }, { name: 'next', to: 'n2', below: true }]), '3. prev = cur'),
      F(lp(setNode(L4, 'n1', { next: null, tone: 'found' }), [{ name: 'prev', to: 'n1', below: true }, { name: 'cur', to: 'n2', below: true, hot: true }, { name: 'next', to: 'n2', below: true }]), '4. cur = next, and repeat'),
    ],
    [
      F(lp(step(3), ptr3('n3', 'n4', null).slice(0, 2).map((p) => (p.name === 'cur' ? { ...p, to: 'n4', col: undefined } : { ...p, col: undefined })), [note('one node left to turn')]), 'The last node…'),
      F(lp(step(4), [{ name: 'prev', to: 'n4', below: true }, { name: 'cur', to: null, col: 4, below: true }]), 'cur falls off the end: prev is on 4'),
      F(lp(step(4), [head('n4')], [note('head = prev: 4 3 2 1', 'good')]), 'prev is the new head: 4 3 2 1'),
    ],
  ];
}

// ---------------------------------------------------------------------------
// Lesson 2: fast and slow pointers
// ---------------------------------------------------------------------------
export function fastSlowStory(): StoryFrame[][] {
  const L5 = chain([1, 2, 3, 4, 5]);
  const run = (s: string | null, f: string | null, nodes = L5, texts: SText[] = []) =>
    lp(nodes, [
      { name: 'slow', to: s, col: 0, below: true },
      { name: 'fast', to: f, col: 5, hot: true },
    ], texts);
  const loop = setNode(L5, 'n5', { next: 'n3' });
  const L4 = chain([1, 2, 3, 4]);
  return [
    [F(run('n1', 'n1'), 'Both start at the head'), F(run('n2', 'n3'), 'slow takes 1 step, fast takes 2'), F(run('n3', 'n5'), 'Again: fast is twice as far')],
    [
      F(run('n3', 'n5'), 'fast reaches the end…'),
      F(run('n3', 'n5', tone(L5, ['n3'], 'found'), [note('slow is on the middle: 3', 'good', 330)]), '…slow went half as far: the MIDDLE'),
    ],
    [
      F(lp(hot(loop, ['n5']), [{ name: 'p', to: 'n4', below: true }]), '5 points BACK to 3: a loop'),
      F(lp(loop, [{ name: 'p', to: 'n5', below: true, hot: true }]), 'p walks on…'),
      F(lp(loop, [{ name: 'p', to: 'n3', below: true, hot: true }], [note('round and round: never NULL', 'bad', 330)]), '…and comes back to 3 forever'),
    ],
    [
      F(run('n1', 'n1', loop), 'Same two runners on the loop'),
      F(run('n2', 'n3', loop), 'slow 2, fast 3'),
      F(run('n3', 'n5', loop), 'slow 3, fast 5'),
      F(run('n4', 'n4', tone(loop, ['n4'], 'found'), [note('slow == fast: there IS a loop', 'good', 330)]), 'fast laps slow: they meet on 4'),
    ],
    [
      F(lp(L4, [{ name: 'fast', to: 'n3', hot: true }], [note('fast->next exists: safe to jump 2', 'good')]), 'fast and fast->next are not NULL: jump'),
      F(lp(L4, [{ name: 'fast', to: null, col: 4, hot: true }], [note('fast is NULL: stop before reading fast->next', 'bad')]), 'NULL? stop at once (no crash)'),
    ],
    [
      F(run('n3', 'n5'), 'Middle: one walk, two pointers'),
      F(run('n4', 'n4', loop, [note('O(n) time, O(1) extra memory', 'good', 330)]), 'Loop check: the same two pointers'),
    ],
  ];
}

// ---------------------------------------------------------------------------
// Lesson 3: merge two sorted lists
// ---------------------------------------------------------------------------
export function mergeStory(): StoryFrame[][] {
  const A = chain([1, 4, 7], { row: 0, ids: ['a1', 'a4', 'a7'] });
  const B = chain([2, 3, 9], { row: 1, ids: ['b2', 'b3', 'b9'] });
  const AB = [...A, ...B];
  const two = (nodes: LNode[], ptrs: LPtr[] = [], texts: SText[] = []) => lp(nodes, ptrs, texts);
  const ha = (to: string | null): LPtr => ({ name: 'a', to, fixed: 'left' });
  const hb = (to: string | null): LPtr => ({ name: 'b', to, fixed: 'left' });
  /** links of the finished merge 1 → 2 → 3 → 4 → 7 → 9 */
  const LINKS: Record<string, string | null> = { a1: 'b2', b2: 'b3', b3: 'a4', a4: 'a7', a7: 'b9', b9: null };
  const merged = (upto: string[]) => AB.map((n) => (upto.includes(n.id) ? { ...n, next: LINKS[n.id], tone: 'found' as const } : n));
  const t = (to: string): LPtr => ({ name: 'tail', to, below: true, hot: true });
  return [
    [
      F(two(hot(AB, ['a1', 'b2'], 'data'), [ha('a1'), hb('b2')]), 'Compare the two fronts: 1 and 2'),
      F(two(tone(AB, ['a1'], 'found'), [ha('a4'), hb('b2')]), '1 is smaller: it goes first'),
      F(two(tone(AB, ['a1', 'b2'], 'found'), [ha('a4'), hb('b3')]), 'Then 4 vs 2: 2 goes next'),
    ],
    [
      F(two(hot(AB, ['a4', 'b3'], 'data'), [ha('a4'), hb('b3')], [note('7 and 9 are bigger: never needed yet', 'muted', 360)]), 'The smallest left is always at a FRONT'),
    ],
    [
      F(two(merged(['a1']), [ha('a1')]), '1->next now points to 2'),
      F(two(merged(['a1', 'b2', 'b3']), [ha('a1')]), '2 → 3 → 4: arrows re-linked'),
      F(two(merged(['a1', 'b2', 'b3', 'a4', 'a7', 'b9']), [ha('a1')], [note('no node was copied', 'good', 360)]), 'Same nodes, one chain'),
    ],
    [
      F(lp([{ id: 'dm', data: 'D', next: null, col: 0, tone: 'new' }, ...chain([1, 4], { ids: ['a1', 'a4'], firstCol: 1 })], [t('dm')], [note('dummy node: tail starts here', 'note', 330)]), 'A dummy node to hang on to'),
      F(lp([{ id: 'dm', data: 'D', next: 'a1', col: 0, tone: 'new', hot: ['next'] }, ...chain([1, 4], { ids: ['a1', 'a4'], firstCol: 1 })], [t('dm')]), 'tail->next = 1 (same code as every other step)'),
      F(lp([{ id: 'dm', data: 'D', next: 'a1', col: 0, tone: 'new' }, ...chain([1, 4], { ids: ['a1', 'a4'], firstCol: 1 })], [t('a1')]), 'tail moves to 1'),
    ],
    [
      F(two(merged(['a1', 'b2', 'b3', 'a4']).map((n) => (n.id === 'a7' ? { ...n, tone: 'found' as const, next: null } : n)), [ha(null), hb('b9'), t('a7')], [note('list a is empty', 'muted', 400)]), 'One list ran out…'),
      F(two(merged(['a1', 'b2', 'b3', 'a4', 'a7']).map((n) => (n.id === 'a7' ? { ...n, hot: ['next'] as LNode['hot'] } : n)), [hb('b9'), t('a7')], [note('tail->next = b: one pointer change', 'good', 400)]), '…glue the rest on in one step'),
    ],
    [
      F(two(merged(['a1', 'b2', 'b3', 'a4', 'a7', 'b9']), [{ name: 'head', to: 'a1', fixed: 'left' }], [note('head = dummy.next: 1 2 3 4 7 9', 'good', 360)]), 'The answer starts at dummy.next'),
    ],
  ];
}

// ---------------------------------------------------------------------------
// Lesson 4: circular list
// ---------------------------------------------------------------------------
export function circularStory(): StoryFrame[][] {
  const C4 = chain([1, 2, 3, 4], { circular: true });
  const L4 = chain([1, 2, 3, 4]);
  const at = (id: string, name = 'p', texts: SText[] = []) => lp(C4, [{ name, to: id, below: true, hot: true }], texts);
  const kids = chain(['A', 'B', 'C', 'D'], { circular: true, ids: ['kA', 'kB', 'kC', 'kD'] });
  const turn = (id: string) => lp(kids, [{ name: 'turn', to: id, below: true, hot: true }]);
  return [
    [F(at('n1', 'parcel'), 'The parcel starts with child 1…'), F(at('n3', 'parcel'), '…goes round…'), F(at('n4', 'parcel'), '…reaches the last child…'), F(at('n1', 'parcel'), '…and comes back to the first')],
    [F(lp(hot(L4, ['n4']), [head('n1')]), 'A normal list ends in NULL'), F(lp(hot(C4, ['n4']), [head('n1')]), 'A circular list: the last node points to the FIRST')],
    [F(at('n3'), 'while (p != NULL) walks…'), F(at('n4'), '…no next is ever NULL…'), F(at('n1', 'p', [note('back at the start: it never stops', 'bad', 330)]), '…so it loops forever')],
    [
      F(lp(C4, [head('n1'), { name: 'p', to: 'n1', below: true, hot: true }], [note('while (p != head) is false at once!', 'bad', 330)]), 'p == head before we start'),
      F(lp(C4, [head('n1'), { name: 'p', to: 'n2', below: true, hot: true }], [note('do { print } … printed: 1', 'good', 330)]), 'do-while prints first, then checks'),
      F(lp(C4, [head('n1'), { name: 'p', to: 'n1', below: true, hot: true }], [note('printed 1 2 3 4, back at head: stop', 'good', 330)]), 'Back at head: stop'),
    ],
    [
      F(lp(C4, [{ name: 'tail', to: 'n4', below: true, hot: true }]), 'Keep a pointer to the LAST node'),
      F(lp(hot(C4, ['n4']), [{ name: 'tail', to: 'n4', below: true }], [note('tail->next is the first node', 'good', 330)]), 'tail->next is the first: both ends in one pointer'),
    ],
    [F(turn('kA'), 'Players take turns: A…'), F(turn('kB'), '…B…'), F(turn('kD'), '…D…'), F(turn('kA'), '…and A again: round robin')],
  ];
}

// ---------------------------------------------------------------------------
// Lesson 5: list interview questions
// ---------------------------------------------------------------------------
export function listInterviewStory(): StoryFrame[][] {
  const L5 = chain([1, 2, 3, 4, 5]);
  const P5 = chain([1, 2, 3, 2, 1], { ids: ['p1', 'p2', 'p3', 'p4', 'p5'] });
  const gap = (s: string, f: string | null, texts: SText[] = [], nodes = L5) =>
    lp(nodes, [
      { name: 'slow', to: s, below: true },
      { name: 'fast', to: f, col: 5, hot: true },
    ], texts);
  const revHalf = P5.map((n) => (n.id === 'p5' ? { ...n, next: 'p4' } : n.id === 'p4' ? { ...n, next: null } : n));
  return [
    [
      F(lp(tone(L5, ['n4'], 'lost'), [head('n1')], [note('remove the 2nd node from the END', 'note', 214)]), 'Puzzle 1: remove the n-th from the end'),
      F(lp(tone(P5, ['p1', 'p5'], 'found'), [head('p1')], [note('1 2 3 2 1: same both ways?', 'note', 214)]), 'Puzzle 2: is it a palindrome?'),
    ],
    [
      F(gap('n1', 'n3', [note('fast gets a head start of n = 2', 'note', 330)]), 'Send fast n nodes ahead'),
      F(gap('n2', 'n4'), 'Now move both together…'),
      F(gap('n3', 'n5', [note('fast at the end: slow->next (4) is 2nd from the end', 'good', 330)], tone(L5, ['n4'], 'lost')), '…fast at the end: slow is just before the target'),
    ],
    [
      F(gap('n1', 'n3', [note('gap = 2 nodes', 'note', 330)]), 'A stick n nodes long…'),
      F(gap('n2', 'n4', [note('gap = 2 nodes', 'note', 330)]), '…slides along…'),
      F(gap('n3', 'n5', [note('gap = 2 nodes', 'good', 330)]), '…the gap never changes'),
    ],
    [
      F(gap('n1', null, [note('n = 5 = length: fast is already NULL', 'bad', 330)]), 'n equals the length…'),
      F(lp(tone(L5, ['n1'], 'freed'), [head('n2')], [note('remove the head: return head->next', 'good', 214)]), '…so remove the FIRST node'),
    ],
    [
      F(lp(P5, [{ name: 'slow', to: 'p3', below: true, hot: true }]), '1. Find the middle (fast/slow)'),
      F(lp(hot(revHalf, ['p5']), [{ name: 'slow', to: 'p3', below: true }]), '2. Reverse the second half'),
      F(lp(tone(revHalf, ['p1', 'p5'], 'found'), [{ name: 'L', to: 'p1', below: true, hot: true }, { name: 'R', to: 'p5', below: true, hot: true }]), '3. Compare: 1 = 1…'),
      F(lp(tone(revHalf, ['p1', 'p5', 'p2', 'p4'], 'found'), [{ name: 'L', to: 'p2', below: true, hot: true }, { name: 'R', to: 'p4', below: true, hot: true }], [note('every pair matches: a palindrome', 'good', 330)]), '…2 = 2: a palindrome!'),
    ],
    [
      F(gap('n2', 'n4', [note('tool 1: a gap', 'note', 330)]), 'A pointer gap'),
      F(lp(L5, [{ name: 'slow', to: 'n3', below: true }, { name: 'fast', to: 'n5', col: 5, hot: true }], [note('tool 2: fast / slow', 'note', 330)]), 'Fast and slow'),
      F(lp(L5.map((n, k) => ({ ...n, next: k === 0 ? null : L5[k - 1].id })), [head('n5')], [note('tool 3: reverse', 'note', 214)]), 'Reverse: no new tricks needed'),
    ],
  ];
}
