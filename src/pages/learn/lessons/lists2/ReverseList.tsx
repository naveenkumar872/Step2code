import { Callout, Quiz, Section } from '@/components/learn/LessonKit';
import { withScenes } from '@/components/learn/StoryScene';
import { reverseStory } from './listStories';
import { CheatSheet, Doubts, FillBlanks, Formula, StoryMode, type StoryPanel } from '@/components/learn/EasyKit';
import { BugHunt, FlashCards, PredictOutput, type Bug, type Flashcard, type PredictLevel } from '@/components/learn/ExtraKit';
import { AlgoGame, ComplexityCard } from '@/components/learn/DsaGames';
import { CodeLab } from '@/components/learn/CodeLab';
import { MemRunner } from '@/components/learn/MemRunner';
import { MemTrace } from '@/components/learn/MemTrace';
import { DsaStepper, type DStep } from '@/components/learn/DsaFlow';
import { reverseGameSteps } from '@/components/learn/ListGames';
import { chain, cool, listStep, setNode } from '@/components/learn/listSteps';
import type { LNode, LPtr } from '@/components/learn/MemScene';
import type { LessonContentProps } from '../../LessonPage';

// ---------------------------------------------------------------------------
// Part 2: watch it
// ---------------------------------------------------------------------------

const CODE = [
  'struct node *reverse(struct node *head) {',
  '    struct node *prev = NULL;',
  '    struct node *cur = head;',
  '    while (cur != NULL) {',
  '        struct node *next = cur->next;   // 1. remember the rest',
  '        cur->next = prev;                // 2. turn the arrow round',
  '        prev = cur;                      // 3. prev steps forward',
  '        cur = next;                      // 4. cur steps forward',
  '    }',
  '    return prev;                         // prev is the new head',
  '}',
];

function reverseSteps(): DStep[] {
  const vals = [10, 20, 30, 40];
  let ns: LNode[] = chain(vals);
  const head: LPtr = { name: 'head', to: 'n10', fixed: 'left' };
  const ptr = (name: string, to: string | null, o: Partial<LPtr> = {}): LPtr => ({ name, to, ...o });
  const S: DStep[] = [];
  S.push(listStep('The list', ns, [head], -1, <>The list is 10 → 20 → 30 → 40. We want 40 → 30 → 20 → 10. The nodes will <b>not move</b>: we only turn every <b>next</b> arrow round.</>, { kind: 'problem', mood: 'talk' }));
  S.push(listStep('prev starts at NULL', ns, [head, ptr('prev', null, { col: 0, below: true, hot: true })], 1, <><b>prev</b> remembers the part we have already reversed. At the start nothing is reversed, so prev = NULL.</>, { mood: 'work' }));
  S.push(listStep('cur starts at head', ns, [head, ptr('prev', null, { col: 0, below: true }), ptr('cur', 'n10', { hot: true })], 2, <><b>cur</b> is the node we are working on now. It starts at the first node, 10.</>));

  let prev: string | null = null;
  vals.forEach((v, k) => {
    const id = `n${v}`;
    const nextId = k + 1 < vals.length ? `n${vals[k + 1]}` : null;
    const prevP = () => ptr('prev', prev, prev ? { below: true } : { col: 0, below: true });
    const first = k === 0;
    if (first) S.push(listStep('Check: cur is not NULL', cool(ns), [head, prevP(), ptr('cur', id)], 3, <>cur points to 10, so <code>cur != NULL</code> is TRUE. Run the loop body.</>, { kind: 'check', mood: 'think' }));
    S.push(
      listStep(
        `Remember the rest${first ? '' : ` (cur = ${v})`}`,
        setNode(cool(ns), id, { hot: ['next'] }),
        [head, prevP(), ptr('cur', id), ptr('next', nextId, nextId ? { hot: true } : { col: k + 1, hot: true })],
        4,
        nextId ? (
          <>
            <b>next = cur-&gt;next</b>: save the address of {vals[k + 1]} before we change anything. Without this, turning the arrow round would lose the rest of the list.
          </>
        ) : (
          <>cur is the last node, so next = NULL. Nothing left after it.</>
        ),
        first
          ? { mood: 'think', ask: { q: <>The next line is <code>cur-&gt;next = prev;</code>. What will 10's next box hold after it?</>, options: ['NULL', 'address of 20', 'address of 10'], answer: 0, explain: <>Yes: prev is NULL, so 10's next becomes NULL. 10 will be the last node. Press Next to see it.</> } }
          : { mood: 'think' },
      ),
    );
    ns = setNode(cool(ns), id, { next: prev, hot: ['next'] });
    S.push(
      listStep(
        'Turn the arrow round',
        ns,
        [head, prevP(), ptr('cur', id), ptr('next', nextId, nextId ? {} : { col: k + 1 })],
        5,
        prev ? (
          <>
            <b>cur-&gt;next = prev</b>: {v} now points BACK to {prev.slice(1)}. The part from {v} back to 10 is reversed, and next still holds on to the rest.
          </>
        ) : (
          <>
            <b>cur-&gt;next = prev</b>: 10 now points to NULL, because 10 will be the LAST node. The rest is safe: next still holds 20.
          </>
        ),
        { kind: 'rewrite', mood: 'happy' },
      ),
    );
    if (first) {
      S.push(listStep('prev steps forward', cool(ns), [head, ptr('prev', id, { below: true, hot: true }), ptr('cur', id), ptr('next', nextId)], 6, <><b>prev = cur</b>: prev moves to 10, the newest node of the reversed part.</>, { mood: 'work' }));
      prev = id;
      S.push(
        listStep('cur steps forward', cool(ns), [head, prevP(), ptr('cur', nextId, { hot: true }), ptr('next', nextId)], 7, <><b>cur = next</b>: cur moves on to 20. One node done, three to go.</>, {
          mood: 'work',
          ask: { q: <>The loop runs again. After <code>next = cur-&gt;next;</code> where will next point?</>, options: ['10', '30', 'NULL'], answer: 1, explain: <>Right: cur is 20, and 20's next box still holds the address of 30.</> },
        }),
      );
    } else {
      prev = id;
      S.push(
        listStep(
          'Both step forward',
          cool(ns),
          [head, prevP(), ptr('cur', nextId, nextId ? { hot: true } : { col: k + 1, hot: true })],
          7,
          nextId ? (
            <>
              <b>prev = cur; cur = next</b>: prev moves to {v}, cur moves to {vals[k + 1]}.
            </>
          ) : (
            <>prev = cur (40) and cur = next, which is NULL. Every arrow has been turned.</>
          ),
          { mood: 'work' },
        ),
      );
    }
  });
  S.push(
    listStep('Check: cur is NULL, stop', cool(ns), [head, { name: 'prev', to: 'n40', below: true }, { name: 'cur', to: null, col: 4 }], 3, <>cur is NULL, so the loop stops. Notice: <b>head still points to 10</b>, which is now the last node!</>, {
      kind: 'check',
      mood: 'think',
      ask: { q: <>Which pointer holds the new first node?</>, options: ['head', 'prev', 'cur'], answer: 1, explain: <>prev, at 40. head still points to 10 (now the last node), and cur is NULL.</> },
    }),
  );
  S.push(listStep('Return prev', cool(ns), [head, { name: 'prev', to: 'n40', below: true, hot: true }], 9, <><b>return prev</b>: prev is at 40, the new first node. In main we write <code>head = reverse(head);</code></>, { mood: 'happy' }));
  const final: LNode[] = [40, 30, 20, 10].map((v, k, a) => ({ id: `n${v}`, data: String(v), next: k + 1 < a.length ? `n${a[k + 1]}` : null, col: k }));
  S.push(listStep('Done: 40 → 30 → 20 → 10', final, [{ name: 'head', to: 'n40', fixed: 'left', hot: true }], 9, <>The same 4 nodes, redrawn in a line: 40 → 30 → 20 → 10 → NULL. Each node was visited <b>once</b> and only one arrow per node changed.</>, { kind: 'done', mood: 'celebrate' }));
  return S;
}

// ---------------------------------------------------------------------------
// Part 3: predict
// ---------------------------------------------------------------------------

const PREDICT: PredictLevel[] = [
  { code: ['// head → 5 → 6 → 7 → NULL', 'head = reverse(head);', 'printf("%d", head->data);'], output: '7', explain: 'After reversing, the old last node (7) is the first.' },
  { code: ['// head → 5 → 6 → 7 → NULL', 'struct node *old = head;', 'head = reverse(head);', 'printf("%d", old->next == NULL);'], output: '1', explain: 'old is still node 5, which is now the last node, so its next is NULL (true = 1).' },
  { code: ['// head → 9 → NULL', 'head = reverse(head);', 'printf("%d", head->data);'], output: '9', explain: 'A list with one node is already reversed. The loop runs once and returns the same node.' },
  { code: ['// head → 1 → 2 → 3 → 4 → NULL', '// how many times does the while loop body run?'], output: '4', explain: 'Once per node: the loop stops when cur becomes NULL.' },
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
const run = (pushes: number[]) => ['int main() {', '    struct node *h = NULL;', ...pushes.map((v) => `    h = push(h, ${v});`), '    h = reverse(h);', '    for (struct node *p = h; p != NULL; p = p->next) printf("%d ", p->data);', '    return 0;', '}'];

const LAB = {
  prelude: PRELUDE,
  starter: ['struct node *reverse(struct node *head) {', '    // turn every next arrow round', '    // and return the new first node', '    return head;', '}'],
  sampleMain: run([4, 3, 2, 1]),
  tests: [
    { name: '1 2 3 4 → 4 3 2 1', main: run([4, 3, 2, 1]), expect: '4 3 2 1' },
    { name: 'two nodes', main: run([8, 5]), expect: '8 5' },
    { name: 'one node', main: run([7]), expect: '7', hidden: true },
    { name: 'empty list (head is NULL)', main: run([]), expect: '', hidden: true },
  ],
  hints: ['Keep three pointers: prev = NULL, cur = head, and next (inside the loop).', 'Inside while (cur != NULL): next = cur->next; cur->next = prev; prev = cur; cur = next;', 'After the loop, prev is the new head: return prev;'],
  solution: CODE.map((l) => l.replace(/\s+\/\/.*$/, '')),
};

// ---------------------------------------------------------------------------
// Start here: the easy version
// ---------------------------------------------------------------------------

const STORY: StoryPanel[] = [
  { mood: 'talk', title: 'A line of people holding hands', text: <>Four friends stand in a line, each holding the hand of the friend in FRONT of them. We want the whole line to face the other way, without anyone walking anywhere.</> },
  { mood: 'think', title: 'Nobody moves', text: <>With an array we would swap values from both ends. In a linked list the nodes can <b>stay exactly where they are</b>: only the arrows (the next pointers) need to turn round.</> },
  { mood: 'work', title: 'Three helpers', text: <><b>prev</b> holds the part that is already reversed, <b>cur</b> is the node we are working on, and <b>next</b> remembers the rest of the list.</> },
  { mood: 'sad', title: 'The danger', text: <>If cur's arrow turns round before we save the rest, nothing points to the rest any more: those nodes are <b>lost forever</b>. So we always save next first.</> },
  { mood: 'happy', title: 'Save, turn, step, step', text: <>For every node: save next, turn cur's arrow to prev, move prev up, move cur up. Four short lines, repeated until cur is NULL.</> },
  { mood: 'celebrate', title: 'The new head', text: <>When cur falls off the end, prev is on the old LAST node: that is the new first node. <code>head = reverse(head);</code></> },
];

// ---------------------------------------------------------------------------
// See it in a real program
// ---------------------------------------------------------------------------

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
  'struct node *reverse(struct node *head) {',
  '    struct node *prev = NULL;',
  '    struct node *cur = head;',
  '    while (cur != NULL) {',
  '        struct node *next = cur->next;',
  '        cur->next = prev;',
  '        prev = cur;',
  '        cur = next;',
  '    }',
  '    return prev;',
  '}',
  '',
  'int main() {',
  '    struct node *head = NULL;',
  '    head = push(head, 30);',
  '    head = push(head, 20);',
  '    head = push(head, 10);',
  '    head = reverse(head);',
  '    for (struct node *p = head; p != NULL; p = p->next)',
  '        printf("%d -> ", p->data);',
  '    printf("NULL\\n");',
  '    return 0;',
  '}',
];

// ---------------------------------------------------------------------------
// Bug hunt + flashcards
// ---------------------------------------------------------------------------

const BUGS: Bug[] = [
  {
    code: ['while (cur != NULL) {', '    cur->next = prev;', '    struct node *next = cur->next;', '    prev = cur;', '    cur = next;', '}'],
    options: ['next is saved AFTER the arrow turned: save it first', 'prev should start at head', 'The loop should be while (cur->next != NULL)', 'Nothing wrong'],
    answer: 0,
    fix: ['while (cur != NULL) {', '    struct node *next = cur->next;', '    cur->next = prev;', '    prev = cur;', '    cur = next;', '}'],
    explain: 'After cur->next = prev, cur->next IS prev. Saving it then makes cur jump backwards and the rest of the list is lost.',
  },
  {
    code: ['struct node *reverse(struct node *head) {', '    …same loop…', '    return head;', '}'],
    question: 'After head = reverse(head); the list prints only one number. Why?',
    options: ['It returns head (the old first node, now the LAST): return prev instead', 'malloc failed', 'The loop is wrong', 'Nothing wrong'],
    answer: 0,
    fix: ['struct node *reverse(struct node *head) {', '    …same loop…', '    return prev;', '}'],
    explain: 'The old head now points to NULL, so printing from it shows just one node.',
  },
  {
    code: ['void reverse(struct node *head) {', '    …same loop…', '    head = prev;', '}'],
    question: 'main still prints the old order (from the old head). Why?',
    options: ['head inside the function is a copy: return prev and write head = reverse(head);', 'prev is NULL', 'The arrows did not turn', 'Nothing wrong'],
    answer: 0,
    fix: ['struct node *reverse(struct node *head) {', '    …same loop…', '    return prev;', '}'],
    explain: 'Same lesson as swap(): changing a copy of a pointer does not change main\'s pointer.',
  },
];

const FLASH: Flashcard[] = [
  { front: 'The three pointers', back: 'prev (reversed part), cur (now), next (the rest)' },
  { front: 'Line 1 inside the loop', back: 'next = cur->next;  (save the rest)' },
  { front: 'Line 2', back: 'cur->next = prev;  (turn the arrow)' },
  { front: 'Lines 3 and 4', back: 'prev = cur;  cur = next;' },
  { front: 'What is returned?', back: 'prev: the new first node' },
  { front: 'Time and space', back: 'O(n) time, O(1) extra space' },
];

const PANELS = withScenes(STORY, reverseStory());

export function ReverseList({ complete }: LessonContentProps) {
  return (
    <>
      <Section eyebrow="Start here" title="The easy version first">
        <StoryMode id="reverse-list" panels={PANELS} />
        <Formula
          label="Inside the loop, in this order"
          code="next = cur->next;   cur->next = prev;   prev = cur;   cur = next;"
          parts={[
            { text: 'next = cur->next', explain: '1. save the rest', color: '#8fe3b4' },
            { text: 'cur->next = prev', explain: '2. turn the arrow round', color: '#ff9e6b' },
            { text: 'prev = cur', explain: '3. prev steps forward', color: '#7cb7ff' },
            { text: 'cur = next', explain: '4. cur steps forward', color: '#e3a4f0' },
          ]}
        />
      </Section>

      <Section eyebrow="Watch it" title="Watch the arrows turn">
        <DsaStepper id="reverse-list" code={CODE} steps={reverseSteps()} width={960} height={420} />
        <Callout kind="tip">Answer the small questions inside the steps: you predict first, then press Next to see if you were right.</Callout>
      </Section>

      <Section eyebrow="Be the algorithm" title="You turn the arrows">
        <AlgoGame id="reverse-list" title="Reverse 10 → 20 → 30 → 40" steps={reverseGameSteps()} finish="Save, turn, step, step: four lines, once per node, and prev is the new head." />
      </Section>

      <Section eyebrow="See it in a real program" title="Build a list, reverse it, print it">
        <MemRunner id="reverse-list" file="reverse.c" goal="Build 10 → 20 → 30 with push, reverse it, and print 30 → 20 → 10." lines={PROG} maxSteps={2000} />
      </Section>

      <Section eyebrow="Trace it" title="prev, cur and next, line by line">
        <MemTrace lines={PROG} watch={['prev', 'cur', 'next']} from={16} note="Watch the three pointers walk along together: next is always one node ahead of cur, and prev one node behind." />
      </Section>

      <Section eyebrow="Code it yourself" title="Write reverse()">
        <CodeLab mem id="reverse-list" title="reverse" task={<>Write <code>reverse(head)</code>: turn every next arrow round and return the new first node. The tests also try a list with one node and an empty list.</>} {...LAB} />
      </Section>

      <Section eyebrow="Complexity" title="How fast is it?">
        <ComplexityCard name="Reverse a linked list" best="O(n)" avg="O(n)" worst="O(n)" space="O(1) extra" note="Every node is visited once, and only three extra pointers are used, however long the list is. (A recursive version also works, but it uses O(n) stack space.)" />
      </Section>

      <Section eyebrow="Guided practice" title="Complete the program">
        <FillBlanks
          id="reverse-list"
          task={<>Fill in the four lines inside the loop, in the right order.</>}
          lines={[
            ['while (cur != NULL) {'],
            ['    struct node *next = ', { id: 'r1', options: ['cur->next', 'prev', 'head', 'NULL'], answer: 'cur->next', hint: 'Save the rest of the list.' }, ';'],
            ['    cur->next = ', { id: 'r2', options: ['prev', 'next', 'NULL', 'head'], answer: 'prev', hint: 'Point back at the reversed part.' }, ';'],
            ['    prev = ', { id: 'r3', options: ['cur', 'next', 'NULL', 'prev->next'], answer: 'cur', hint: 'prev moves up to the node we just turned.' }, ';'],
            ['    cur = ', { id: 'r4', options: ['next', 'cur->next', 'prev', 'head'], answer: 'next', hint: 'Use the saved rest (cur->next was changed!).' }, ';'],
            ['}'],
            ['return ', { id: 'r5', options: ['prev', 'head', 'cur', 'next'], answer: 'prev', hint: 'The new first node.' }, ';'],
          ]}
          output={'40 -> 30 -> 20 -> 10 -> NULL'}
        />
      </Section>

      <Section eyebrow="Think like the computer" title="Predict the output">
        <PredictOutput id="reverse-list" levels={PREDICT} />
      </Section>

      <Section eyebrow="Debugging" title="Bug hunt">
        <BugHunt id="reverse-list" bugs={BUGS} />
      </Section>

      <Section eyebrow="Remember it" title="Flashcards">
        <FlashCards id="reverse-list" cards={FLASH} />
      </Section>

      <Section eyebrow="Revise in 30 seconds" title="Cheat sheet and common doubts">
        <CheatSheet
          title="Reverse in 4 lines"
          rows={[
            { left: 'Start', right: 'prev = NULL;  cur = head;' },
            { left: 'Save', right: 'next = cur->next;' },
            { left: 'Turn', right: 'cur->next = prev;' },
            { left: 'Step', right: 'prev = cur;  cur = next;' },
            { left: 'New head', right: 'return prev;   head = reverse(head);' },
          ]}
          trick={<b>"Save, turn, step, step".</b>}
        />
        <Doubts
          items={[
            { q: 'Can I reverse with recursion?', a: <p>Yes: reverse the rest, then make the next node point back to you: <code>rest = reverse(head-&gt;next); head-&gt;next-&gt;next = head; head-&gt;next = NULL; return rest;</code> It is shorter but uses O(n) stack space, and a very long list can overflow the stack. The loop is safer.</p> },
            { q: 'Why not swap the data values instead?', a: <p>For an array that is fine. For a list you cannot jump to the last node (no a[i]), and in real programs a node can hold big data, so moving 1 pointer per node is cheaper than copying data.</p> },
            { q: 'What about a doubly linked list?', a: <p>Swap prev and next inside every node, then the old tail is the new head. Same idea: nodes stay, only pointers change.</p> },
          ]}
        />
      </Section>

      <Quiz
        onComplete={complete}
        questions={[
          { q: 'Why do we save next = cur->next first?', options: ['To print it', 'Because turning cur->next would lose the rest of the list', 'To free it', 'It is not needed'], answer: 1, explain: 'Once cur->next points back, the only way to reach the rest is the saved next.' },
          { q: 'What does reverse() return?', options: ['head', 'cur', 'prev', 'NULL'], answer: 2, explain: 'When cur becomes NULL, prev is at the old last node: the new head.' },
          { q: 'After reversing, the old head node…', options: ['is freed', 'points to NULL', 'points to itself', 'is the middle'], answer: 1, explain: 'It is the last node now, so its next is NULL.' },
          { q: 'Time and extra space of the loop version?', options: ['O(n²) and O(1)', 'O(n) and O(n)', 'O(n) and O(1)', 'O(log n) and O(1)'], answer: 2, explain: 'One pass, three pointers.' },
        ]}
      />
    </>
  );
}
