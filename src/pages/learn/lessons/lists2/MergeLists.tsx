import { Callout, Quiz, Section } from '@/components/learn/LessonKit';
import { withScenes } from '@/components/learn/StoryScene';
import { mergeStory } from './listStories';
import { CheatSheet, Doubts, FillBlanks, Formula, StoryMode, type StoryPanel } from '@/components/learn/EasyKit';
import { BugHunt, FlashCards, PredictOutput, type Bug, type Flashcard, type PredictLevel } from '@/components/learn/ExtraKit';
import { AlgoGame, ComplexityCard } from '@/components/learn/DsaGames';
import { CodeLab } from '@/components/learn/CodeLab';
import { MemRunner } from '@/components/learn/MemRunner';
import { MemTrace } from '@/components/learn/MemTrace';
import { DsaStepper, type DStep } from '@/components/learn/DsaFlow';
import { mergeGameSteps } from '@/components/learn/ListGames';
import { chain, cool, listStep, setNode } from '@/components/learn/listSteps';
import type { LNode, LPtr } from '@/components/learn/MemScene';
import type { LessonContentProps } from '../../LessonPage';

// ---------------------------------------------------------------------------
// Part 2: watch it
// ---------------------------------------------------------------------------

const CODE = [
  'struct node *merge(struct node *a, struct node *b) {',
  '    struct node dummy;             // a helper node, not part of the answer',
  '    struct node *tail = &dummy;    // tail = last node of the result',
  '    dummy.next = NULL;',
  '    while (a != NULL && b != NULL) {',
  '        if (a->data <= b->data) {',
  '            tail->next = a;  a = a->next;   // take from a',
  '        } else {',
  '            tail->next = b;  b = b->next;   // take from b',
  '        }',
  '        tail = tail->next;',
  '    }',
  '    tail->next = (a != NULL) ? a : b;   // glue on what is left',
  '    return dummy.next;',
  '}',
];

function mergeSteps(): DStep[] {
  // list a on the top row, list b on the bottom row, the dummy node on the left
  const A = chain([10, 40, 60], { firstCol: 1, row: 0 });
  const B = chain([20, 30, 70], { firstCol: 1, row: 1 });
  const dummy: LNode = { id: 'dm', data: '–', next: null, col: 0, row: 0, tone: 'new', addr: 'dummy' };
  let ns: LNode[] = [...A, ...B];
  const pa = (to: string | null, hot = false): LPtr => ({ name: 'a', to, hot, col: to ? undefined : 4 });
  const pb = (to: string | null, hot = false): LPtr => ({ name: 'b', to, below: true, hot, col: to ? undefined : 4 });
  const pt = (to: string, hot = false): LPtr => ({ name: 'tail', to, below: to === 'dm' || ['n20', 'n30', 'n70'].includes(to) ? true : undefined, hot });
  const S: DStep[] = [];
  S.push(listStep('Two sorted lists', ns, [pa('n10'), pb('n20')], -1, <>List <b>a</b> = 10 → 40 → 60 and list <b>b</b> = 20 → 30 → 70. Both are already sorted. We want one sorted list, and we will <b>not</b> make any new nodes: we only change next arrows.</>, { kind: 'problem' }));
  ns = [dummy, ...ns];
  S.push(listStep('A helper node: dummy', ns, [pa('n10'), pb('n20')], 1, <>A <b>dummy</b> node is a trick: the answer will hang off dummy.next, so we never need a special case for "the result is still empty".</>, { mood: 'work' }));
  S.push(listStep('tail starts at dummy', ns, [pa('n10'), pb('n20'), pt('dm', true)], 2, <><b>tail</b> always points to the LAST node of the answer so far. Right now that is dummy.</>, { mood: 'work' }));

  // each round: [from list, node taken, a after, b after, question?]
  const rounds: { take: 'a' | 'b'; id: string; a: string | null; b: string | null; cmp: string }[] = [
    { take: 'a', id: 'n10', a: 'n40', b: 'n20', cmp: '10 <= 20' },
    { take: 'b', id: 'n20', a: 'n40', b: 'n30', cmp: '40 > 20' },
    { take: 'b', id: 'n30', a: 'n40', b: 'n70', cmp: '40 > 30' },
    { take: 'a', id: 'n40', a: 'n60', b: 'n70', cmp: '40 <= 70' },
    { take: 'a', id: 'n60', a: null, b: 'n70', cmp: '60 <= 70' },
  ];
  let tail = 'dm';
  let a: string | null = 'n10';
  let b: string | null = 'n20';
  rounds.forEach((r, k) => {
    const before = [pa(a), pb(b), pt(tail)];
    S.push(
      listStep(`Compare ${r.cmp.split(/ <=| >/)[0]} and ${r.cmp.split(/<= |> /)[1]}`, cool(ns), before, 5, <>Compare the first nodes left in each list: <b>{r.cmp}</b>, so the smaller one is <b>{r.id.slice(1)}</b> from list {r.take}.</>, {
        kind: 'check',
        mood: 'think',
        ask: k === 1 ? { q: <>a is at 40, b is at 20. Which node is linked to the answer next?</>, options: ['40', '20'], answer: 1, explain: <>20, the smaller one. 40 waits for its turn.</> } : undefined,
      }),
    );
    ns = setNode(cool(ns), tail, { next: r.id, hot: ['next'] });
    if (r.take === 'a') a = r.a;
    else b = r.b;
    S.push(
      listStep(`Link ${r.id.slice(1)}, move ${r.take}`, ns, [pa(a, r.take === 'a'), pb(b, r.take === 'b'), pt(tail)], r.take === 'a' ? 6 : 8, <><b>tail-&gt;next = {r.take}</b>: the {tail === 'dm' ? 'dummy' : tail.slice(1)} node now points to {r.id.slice(1)}. Then <b>{r.take} = {r.take}-&gt;next</b>: list {r.take} moves on{(r.take === 'a' ? r.a : r.b) ? '' : ' to NULL: it is finished'}.</>, {
        kind: 'rewrite',
        mood: 'work',
      }),
    );
    tail = r.id;
    S.push(listStep('tail moves to the new last node', cool(ns), [pa(a), pb(b), pt(tail, true)], 10, <><b>tail = tail-&gt;next</b>: tail moves to {r.id.slice(1)}, the new end of the answer.</>, { mood: 'work' }));
  });
  S.push(listStep('a is NULL: the loop stops', cool(ns), [pa(null), pb('n70'), pt('n60')], 4, <>List a is used up, so <code>a != NULL &amp;&amp; b != NULL</code> is FALSE. List b still has 70 left, and it is already sorted.</>, { kind: 'check', mood: 'think', ask: { q: <>What should 60's next point to now?</>, options: ['NULL', '70 (the rest of b)', 'dummy'], answer: 1, explain: <>The rest of b (70). Whatever is left is sorted and bigger than everything in the answer.</> } }));
  ns = setNode(cool(ns), 'n60', { next: 'n70', hot: ['next'] });
  S.push(listStep('Glue on the rest', ns, [pa(null), pb('n70'), pt('n60')], 12, <><b>tail-&gt;next = b</b>: 60 now points to 70. No loop needed: the whole rest is linked with ONE pointer change.</>, { kind: 'rewrite', mood: 'happy' }));
  S.push(listStep('Return dummy.next', ns, [{ name: 'result', to: 'n10', fixed: 'left', hot: true }], 13, <>The answer starts at <b>dummy.next</b>, which is 10. dummy itself is not part of the answer.</>, { mood: 'happy' }));
  const final: LNode[] = chain([10, 20, 30, 40, 60, 70]);
  S.push(listStep('Done: 10 → 20 → 30 → 40 → 60 → 70', final, [{ name: 'result', to: 'n10', fixed: 'left' }], 13, <>The same 6 nodes, redrawn in a line. Each node was looked at once, and no new node was made.</>, { kind: 'done', mood: 'celebrate' }));
  return S;
}

// ---------------------------------------------------------------------------
// Part 3: predict
// ---------------------------------------------------------------------------

const PREDICT: PredictLevel[] = [
  { code: ['// a: 1 → 4 → 9      b: 2 → 3', 'struct node *m = merge(a, b);', '// print the merged list'], output: '1 2 3 4 9', explain: 'Take the smaller first node each time; when b runs out, 4 → 9 is glued on.' },
  { code: ['// a: 5 → 6      b: NULL (empty)', 'struct node *m = merge(a, b);', '// print the merged list'], output: '5 6', explain: 'The loop never runs; tail->next = a glues the whole of a on.' },
  { code: ['// a: 2 → 8      b: 2 → 5', '// which 2 comes first in the answer?'], output: 'the 2 from a', explain: 'With a->data <= b->data, a wins ties. That keeps equal values in their original order (a "stable" merge).' },
  { code: ['// a has 3 nodes, b has 4 nodes', '// at most how many times does the while loop run?'], output: '6', explain: 'Each round links one node. The loop stops when one list is empty, so at most 3 + 4 − 1 = 6 rounds; the last node is glued on.' },
];

// ---------------------------------------------------------------------------
// Part 5: code it
// ---------------------------------------------------------------------------

const PRELUDE = [
  '#include <stdio.h>',
  '#include <stdlib.h>',
  '',
  'struct node {',
  '    int data;',
  '    struct node *next;',
  '};',
  '',
  '// adds x at the FRONT and returns the new head',
  'struct node *push(struct node *head, int x) {',
  '    struct node *n = malloc(sizeof(struct node));',
  '    n->data = x;',
  '    n->next = head;',
  '    return n;',
  '}',
  '',
];
/** Builds two sorted lists (pushing values in reverse) and prints merge(a, b). */
const run = (av: number[], bv: number[]) => [
  'int main() {',
  '    struct node *a = NULL, *b = NULL;',
  ...[...av].reverse().map((v) => `    a = push(a, ${v});`),
  ...[...bv].reverse().map((v) => `    b = push(b, ${v});`),
  '    for (struct node *p = merge(a, b); p != NULL; p = p->next) printf("%d ", p->data);',
  '    return 0;',
  '}',
];

const LAB = {
  prelude: PRELUDE,
  starter: ['struct node *merge(struct node *a, struct node *b) {', '    // a and b are sorted: return ONE sorted list', '    // re-use the nodes, do not malloc new ones', '    return a;', '}'],
  sampleMain: run([1, 4, 9], [2, 3]),
  tests: [
    { name: 'mixed', main: run([1, 4, 9], [2, 3]), expect: '1 2 3 4 9' },
    { name: 'b is empty', main: run([5, 6], []), expect: '5 6' },
    { name: 'a is empty', main: run([], [7, 8]), expect: '7 8', hidden: true },
    { name: 'all of a is smaller', main: run([1, 2], [10, 20, 30]), expect: '1 2 10 20 30', hidden: true },
    { name: 'equal values', main: run([2, 2, 5], [2, 4]), expect: '2 2 2 4 5', hidden: true },
  ],
  hints: [
    'Make a dummy node: struct node dummy; struct node *tail = &dummy; dummy.next = NULL;',
    'While both lists have nodes: link the smaller first node to tail->next, move that list on, then tail = tail->next.',
    'After the loop: tail->next = (a != NULL) ? a : b;  return dummy.next;',
  ],
  solution: CODE.map((l) => l.replace(/\s+\/\/.*$/, '')),
};

const STORY: StoryPanel[] = [
  { mood: 'talk', title: 'Two sorted queues', text: <>Two queues of students, each already sorted by roll number. The teacher wants ONE sorted queue. She looks only at the <b>front</b> of each queue and calls the smaller roll number. Again and again.</> },
  { mood: 'think', title: 'Only the fronts matter', text: <>Because both lists are sorted, the smallest remaining number is always at the front of one of them. We never need to look further.</> },
  { mood: 'work', title: 'No new nodes', text: <>We do not copy anything. We take the existing nodes and <b>re-link</b> their next arrows into one chain.</> },
  { mood: 'happy', title: 'A dummy to hang on to', text: <>A fake <b>dummy</b> node at the start means "add to the end" works the same way every time, even for the very first node. A <b>tail</b> pointer always marks the end of the answer.</> },
  { mood: 'think', title: 'When one queue is empty', text: <>Whatever is left in the other list is already sorted and bigger, so we glue it on with <b>one</b> pointer change. No loop needed.</> },
  { mood: 'celebrate', title: 'The answer', text: <>The real first node hangs off <code>dummy.next</code>. This same merge is the heart of <b>merge sort</b> for linked lists.</> },
];

const PROG = [
  '#include <stdio.h>',
  '#include <stdlib.h>',
  '',
  'struct node {',
  '    int data;',
  '    struct node *next;',
  '};',
  '',
  'struct node *push(struct node *head, int x) {',
  '    struct node *n = malloc(sizeof(struct node));',
  '    n->data = x;',
  '    n->next = head;',
  '    return n;',
  '}',
  '',
  'struct node *merge(struct node *a, struct node *b) {',
  '    struct node dummy;',
  '    struct node *tail = &dummy;',
  '    dummy.next = NULL;',
  '    while (a != NULL && b != NULL) {',
  '        if (a->data <= b->data) {',
  '            tail->next = a;  a = a->next;',
  '        } else {',
  '            tail->next = b;  b = b->next;',
  '        }',
  '        tail = tail->next;',
  '    }',
  '    tail->next = (a != NULL) ? a : b;',
  '    return dummy.next;',
  '}',
  '',
  'int main() {',
  '    struct node *a = NULL, *b = NULL;',
  '    a = push(a, 40);  a = push(a, 10);',
  '    b = push(b, 30);  b = push(b, 20);',
  '    struct node *m = merge(a, b);',
  '    for (struct node *p = m; p != NULL; p = p->next)',
  '        printf("%d -> ", p->data);',
  '    printf("NULL\\n");',
  '    return 0;',
  '}',
];

const BUGS: Bug[] = [
  {
    code: ['while (a != NULL && b != NULL) {', '    if (a->data <= b->data) { tail->next = a; a = a->next; }', '    else { tail->next = b; b = b->next; }', '}'],
    question: 'Only one node ends up in the answer. Why?',
    options: ['tail never moves: add tail = tail->next; at the end of each round', 'a should start at NULL', 'Use < instead of <=', 'Nothing wrong'],
    answer: 0,
    fix: ['while (a != NULL && b != NULL) {', '    if (a->data <= b->data) { tail->next = a; a = a->next; }', '    else { tail->next = b; b = b->next; }', '    tail = tail->next;', '}'],
    explain: 'Every round overwrites dummy.next, because tail stays on dummy.',
  },
  {
    code: ['…while loop…', 'return dummy.next;'],
    question: 'The last few numbers are missing from the answer. Why?',
    options: ['The rest of the non-empty list is never glued on: tail->next = (a != NULL) ? a : b;', 'dummy is wrong', 'The loop should use ||', 'Nothing wrong'],
    answer: 0,
    fix: ['…while loop…', 'tail->next = (a != NULL) ? a : b;', 'return dummy.next;'],
    explain: 'The loop stops as soon as ONE list is empty. The other may still have nodes.',
  },
  {
    code: ['struct node dummy;', 'struct node *tail = &dummy;', '…', 'return &dummy;'],
    question: 'The printed list starts with a strange number. Why?',
    options: ['It returns the dummy node itself: return dummy.next', 'tail is wrong', 'push is wrong', 'Nothing wrong'],
    answer: 0,
    fix: ['struct node dummy;', 'struct node *tail = &dummy;', '…', 'return dummy.next;'],
    explain: 'dummy is only a helper with garbage data. (And it lives on the stack, so returning its address is a dangling pointer too.)',
  },
];

const FLASH: Flashcard[] = [
  { front: 'Why a dummy node?', back: 'So adding the first node needs no special case' },
  { front: 'What does tail point to?', back: 'The last node of the answer so far' },
  { front: 'Each round', back: 'link the smaller front node, move that list on, tail = tail->next' },
  { front: 'When one list ends', back: 'tail->next = (a != NULL) ? a : b;' },
  { front: 'What is returned?', back: 'dummy.next' },
  { front: 'Cost', back: 'O(n + m) time, O(1) extra space, no new nodes' },
];

const PANELS = withScenes(STORY, mergeStory());

export function MergeLists({ complete }: LessonContentProps) {
  return (
    <>
      <Section eyebrow="Start here" title="The easy version first">
        <StoryMode id="merge-lists" panels={PANELS} />
        <Formula
          label="Each round"
          code="tail->next = smaller;   move that list on;   tail = tail->next;"
          parts={[
            { text: 'tail->next = smaller', explain: 'link the smaller front node', color: '#8fe3b4' },
            { text: 'move that list on', explain: 'a = a->next or b = b->next', color: '#7cb7ff' },
            { text: 'tail = tail->next', explain: 'tail moves to the new end', color: '#ff9e6b' },
          ]}
        />
      </Section>

      <Section eyebrow="Watch it" title="Watch the zip">
        <DsaStepper id="merge-lists" code={CODE} steps={mergeSteps()} width={960} height={420} />
        <Callout kind="tip">Watch the orange <b>tail</b>: it is always on the last node of the answer, and its next arrow is the one that changes each round.</Callout>
      </Section>

      <Section eyebrow="Be the algorithm" title="You pick the next node">
        <AlgoGame id="merge-lists" title="Merge 5 → 9 → 12 with 3 → 7 → 15" steps={mergeGameSteps()} finish="Smaller front node first, then move on. Glue the rest at the end and return dummy.next." />
      </Section>

      <Section eyebrow="See it in a real program" title="Merge two lists and print the result">
        <MemRunner id="merge-lists" file="merge.c" goal="Merge 10 → 40 with 20 → 30 and print 10 → 20 → 30 → 40." lines={PROG} maxSteps={2500} />
      </Section>

      <Section eyebrow="Trace it" title="a, b and tail, round by round">
        <MemTrace lines={PROG} watch={['a', 'b', 'tail']} from={16} note="Each round exactly one of a or b moves on, and tail follows the node that was just linked." />
      </Section>

      <Section eyebrow="Code it yourself" title="Write merge()">
        <CodeLab mem id="merge-lists" title="merge" task={<>Write <code>merge(a, b)</code>: both lists are sorted; return ONE sorted list that uses the same nodes. The tests include an empty list and equal values.</>} {...LAB} />
      </Section>

      <Section eyebrow="Complexity" title="How fast is it?">
        <ComplexityCard name="Merge two sorted lists" best="O(min(n, m)) rounds" avg="O(n + m)" worst="O(n + m)" space="O(1) extra" note="Each round links one node, and the rest of the longer list is glued on with one pointer change. No new nodes are made: only the dummy and tail." />
      </Section>

      <Section eyebrow="Guided practice" title="Complete the program">
        <FillBlanks
          id="merge-lists"
          task={<>Complete the merge loop and the ending.</>}
          lines={[
            ['while (a != NULL && b != NULL) {'],
            ['    if (', { id: 'm1', options: ['a->data <= b->data', 'a->data > b->data', 'a == b', 'tail == NULL'], answer: 'a->data <= b->data', hint: 'Take from a when its front is smaller (or equal).' }, ') {'],
            ['        tail->next = a;  a = ', { id: 'm2', options: ['a->next', 'b', 'tail', 'NULL'], answer: 'a->next', hint: 'a moves on.' }, ';'],
            ['    } else {'],
            ['        tail->next = b;  b = b->next;'],
            ['    }'],
            ['    tail = ', { id: 'm3', options: ['tail->next', 'a', 'b', '&dummy'], answer: 'tail->next', hint: 'Move to the node just linked.' }, ';'],
            ['}'],
            ['tail->next = ', { id: 'm4', options: ['(a != NULL) ? a : b', 'NULL', 'a', 'dummy.next'], answer: '(a != NULL) ? a : b', hint: 'Glue on whichever list is not empty.' }, ';'],
            ['return ', { id: 'm5', options: ['dummy.next', '&dummy', 'tail', 'a'], answer: 'dummy.next', hint: 'The first real node.' }, ';'],
          ]}
          output={'10 -> 20 -> 30 -> 40 -> NULL'}
        />
      </Section>

      <Section eyebrow="Think like the computer" title="Predict the output">
        <PredictOutput id="merge-lists" levels={PREDICT} />
      </Section>

      <Section eyebrow="Debugging" title="Bug hunt">
        <BugHunt id="merge-lists" bugs={BUGS} />
      </Section>

      <Section eyebrow="Remember it" title="Flashcards">
        <FlashCards id="merge-lists" cards={FLASH} />
      </Section>

      <Section eyebrow="Revise in 30 seconds" title="Cheat sheet and common doubts">
        <CheatSheet
          title="Merge"
          rows={[
            { left: 'Setup', right: 'struct node dummy; struct node *tail = &dummy;' },
            { left: 'Take a', right: 'tail->next = a; a = a->next;' },
            { left: 'Take b', right: 'tail->next = b; b = b->next;' },
            { left: 'Then', right: 'tail = tail->next;' },
            { left: 'Rest', right: 'tail->next = a ? a : b;  return dummy.next;' },
          ]}
          trick={<b>"Smaller first, then move on."</b>}
        />
        <Doubts
          items={[
            { q: 'Can I do it without a dummy node?', a: <p>Yes: first pick the smaller of the two first nodes as head, set tail = head, then loop. It works, but needs an extra if before the loop (and care when a list is empty). The dummy removes that special case.</p> },
            { q: 'Why <= and not < ?', a: <p>With &lt;=, equal values from a come first. That keeps equal items in their original order, which is called a <b>stable</b> merge. Merge sort needs this to be stable.</p> },
            { q: 'Is there a recursive version?', a: <p>Yes: <code>if (a-&gt;data &lt;= b-&gt;data) {'{'} a-&gt;next = merge(a-&gt;next, b); return a; {'}'}</code> and the same for b. Short, but it uses O(n + m) stack space.</p> },
          ]}
        />
      </Section>

      <Quiz
        onComplete={complete}
        questions={[
          { q: 'Why use a dummy node?', options: ['It stores the answer size', 'So linking the first node needs no special case', 'To free memory', 'It is faster'], answer: 1, explain: 'tail always has a node to hang the next node on.' },
          { q: 'What does merge return?', options: ['dummy', '&dummy', 'dummy.next', 'tail'], answer: 2, explain: 'The real first node hangs off dummy.next.' },
          { q: 'When b becomes NULL, what happens to the rest of a?', options: ['A loop copies it', 'It is lost', 'tail->next = a glues it on in one step', 'It is freed'], answer: 2, explain: 'The rest is already sorted.' },
          { q: 'How many new nodes does merge malloc?', options: ['n + m', 'n', '1', '0'], answer: 3, explain: 'It only re-links existing nodes (dummy lives on the stack).' },
        ]}
      />
    </>
  );
}
