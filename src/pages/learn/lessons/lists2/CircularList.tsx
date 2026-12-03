import { Callout, Quiz, Section } from '@/components/learn/LessonKit';
import { withScenes } from '@/components/learn/StoryScene';
import { circularStory } from './listStories';
import { CheatSheet, Doubts, FillBlanks, Formula, StoryMode, type StoryPanel } from '@/components/learn/EasyKit';
import { BugHunt, FlashCards, PredictOutput, type Bug, type Flashcard, type PredictLevel } from '@/components/learn/ExtraKit';
import { AlgoGame, ComplexityCard } from '@/components/learn/DsaGames';
import { CodeLab } from '@/components/learn/CodeLab';
import { MemRunner } from '@/components/learn/MemRunner';
import { MemTrace } from '@/components/learn/MemTrace';
import { StepperChooser, type DStep } from '@/components/learn/DsaFlow';
import { circularGameSteps } from '@/components/learn/ListGames';
import { chain, cool, listStep, setNode } from '@/components/learn/listSteps';
import type { LNode, LPtr } from '@/components/learn/MemScene';
import type { LessonContentProps } from '../../LessonPage';

// ---------------------------------------------------------------------------
// Part 2: watch it (two examples)
// ---------------------------------------------------------------------------

const PRINT_CODE = [
  'void printList(struct node *head) {',
  '    if (head == NULL) return;      // empty list: nothing to print',
  '    struct node *p = head;',
  '    do {',
  '        printf("%d ", p->data);',
  '        p = p->next;',
  '    } while (p != head);           // stop when we are back at the start',
  '}',
];

const INSERT_CODE = [
  '// tail = the LAST node, so tail->next is the FIRST node',
  'struct node *insertEnd(struct node *tail, int x) {',
  '    struct node *n = malloc(sizeof(struct node));',
  '    n->data = x;',
  '    if (tail == NULL) {            // empty list: n points to itself',
  '        n->next = n;',
  '        return n;',
  '    }',
  '    n->next = tail->next;          // 1. n points to the first node',
  '    tail->next = n;                // 2. old last node points to n',
  '    return n;                      // 3. n is the new tail',
  '}',
];

const ring = () => chain([10, 20, 30], { circular: true });

function printSteps(): DStep[] {
  const ns: LNode[] = ring();
  const head: LPtr = { name: 'head', to: 'n10', fixed: 'left' };
  const S: DStep[] = [];
  S.push(listStep('A list with no end', ns, [head], -1, <>The last node (30) does not point to NULL. It points <b>back to the first node</b> (the arrow underneath). This is a <b>circular</b> linked list.</>, { kind: 'problem' }));
  S.push(
    listStep('The usual loop never stops', ns, [head], -1, <>The normal walk is <code>while (p != NULL)</code>. Think about what happens here before you press Next.</>, {
      kind: 'check',
      mood: 'think',
      ask: { q: <>What does <code>while (p != NULL) p = p-&gt;next;</code> do on this list?</>, options: ['Stops after 3 nodes', 'Runs forever', 'Crashes at once'], answer: 1, explain: <>It runs forever: no next box holds NULL, so p is never NULL. We need a different stopping rule.</> },
    }),
  );
  S.push(listStep('p starts at head', ns, [head, { name: 'p', to: 'n10', hot: true }], 2, <>New rule: stop when p comes <b>back to head</b>. We use a <b>do-while</b>, because at the start p already equals head and a normal while would stop before printing anything.</>, { mood: 'work' }));
  let out = '';
  ['n10', 'n20', 'n30'].forEach((id, k, arr) => {
    out += `${id.slice(1)} `;
    S.push(listStep(`Print ${id.slice(1)}`, setNode(cool(ns), id, { hot: ['data'] }), [head, { name: 'p', to: id }], 4, <>Print p-&gt;data: <b>{id.slice(1)}</b>.</>, { out }));
    const nx = arr[k + 1] ?? 'n10';
    S.push(
      listStep(k === 2 ? 'p = p->next: back at the start' : 'p moves on', setNode(cool(ns), id, { hot: ['next'] }), [head, { name: 'p', to: nx, hot: true }], 5, k === 2 ? <>30's next is the first node, so p is back at <b>10</b>.</> : <>p = p-&gt;next: p moves to {nx.slice(1)}.</>, { mood: 'work', out }),
    );
    S.push(listStep(k === 2 ? 'Check: p == head, stop' : 'Check: p != head', cool(ns), [head, { name: 'p', to: nx }], 6, k === 2 ? <>p == head: we have been all the way round. The loop stops after printing every node <b>exactly once</b>.</> : <>p is at {nx.slice(1)}, not head, so go round again.</>, { kind: 'check', mood: k === 2 ? 'celebrate' : 'think', out }));
  });
  return S;
}

function insertSteps(): DStep[] {
  let ns: LNode[] = ring();
  const tail = (to: string, hot = false): LPtr => ({ name: 'tail', to, hot });
  const nn: LNode = { id: 'n40', data: '?', next: '?', col: 3, row: 1, tone: 'new', addr: '0x1080' };
  const S: DStep[] = [];
  S.push(listStep('Keep a tail pointer', ns, [tail('n30')], -1, <>For a circular list we usually keep a pointer to the <b>last</b> node, called <b>tail</b>. Why the last and not the first? Because <code>tail-&gt;next</code> IS the first node, so with one pointer we can reach both ends.</>, { kind: 'problem' }));
  S.push(listStep('Make the new node', [...ns, nn], [tail('n30'), { name: 'n', to: 'n40', below: true, hot: true }], 2, <>Add <b>40</b> at the end. malloc a new node (orange): it is not in the ring yet.</>, { mood: 'work' }));
  ns = [...ns, { ...nn, data: '40', hot: ['data'] }];
  S.push(listStep('Fill in the data', ns, [tail('n30'), { name: 'n', to: 'n40', below: true }], 3, <>n-&gt;data = 40.</>));
  S.push(
    listStep('The list is not empty', cool(ns), [tail('n30'), { name: 'n', to: 'n40', below: true }], 4, <>tail is not NULL, so skip the "empty list" part.</>, {
      kind: 'check',
      mood: 'think',
      ask: { q: <>The next line is <code>n-&gt;next = tail-&gt;next;</code>. Which node will 40 point to?</>, options: ['30', '10', 'NULL'], answer: 1, explain: <>10: tail is 30, and 30's next is the first node, 10.</> },
    }),
  );
  ns = setNode(cool(ns), 'n40', { next: 'n10', hot: ['next'] });
  S.push(listStep('1. n points to the first node', ns, [tail('n30'), { name: 'n', to: 'n40', below: true }], 8, <><b>n-&gt;next = tail-&gt;next</b>: 40 now points to 10. Nothing is broken yet: 30 still points to 10 as well.</>, { kind: 'rewrite', mood: 'happy' }));
  ns = setNode(cool(ns), 'n30', { next: 'n40', hot: ['next'] });
  S.push(listStep('2. old last node points to n', ns, [tail('n30'), { name: 'n', to: 'n40', below: true }], 9, <><b>tail-&gt;next = n</b>: 30 now points to 40. The ring is 10 → 20 → 30 → 40 → back to 10.</>, { kind: 'rewrite', mood: 'happy' }));
  S.push(listStep('3. n is the new tail', cool(ns), [tail('n40', true), { name: 'n', to: 'n40', below: true }], 10, <><b>return n</b>: in main, <code>tail = insertEnd(tail, 40);</code>. Only 2 pointer changes and no walking: <b>O(1)</b>, thanks to tail.</>, { mood: 'happy' }));
  const final = chain([10, 20, 30, 40], { circular: true });
  S.push(listStep('Done: the ring has 4 nodes', final, [{ name: 'tail', to: 'n40' }], 10, <>Redrawn in a line: 10 → 20 → 30 → 40 → back to 10. Insert at the FRONT is almost the same: do steps 1 and 2, but keep tail where it is.</>, { kind: 'done', mood: 'celebrate' }));
  return S;
}

// ---------------------------------------------------------------------------
// Part 3: predict
// ---------------------------------------------------------------------------

const PREDICT: PredictLevel[] = [
  { code: ['// circular: 4 → 5 → 6 → back to 4', 'printList(head);'], output: '4 5 6', explain: 'The do-while prints each node once and stops when p is back at head.' },
  { code: ['// circular: 4 → 5 → 6 → back to 4', '// tail points to 6', 'printf("%d", tail->next->data);'], output: '4', explain: 'The last node points to the first: tail->next is the head.' },
  { code: ['// one node: 7, and 7->next == 7', 'printList(head);'], output: '7', explain: 'Print 7, p = p->next is 7 again, which equals head: stop.' },
  { code: ['// circular: 1 → 2 → 3 → back to 1', 'struct node *p = head;', 'for (int i = 0; i < 5; i++) p = p->next;', 'printf("%d", p->data);'], output: '3', explain: 'Five steps go 1 → 2 → 3 → 1 → 2 → 3. In a circle you can keep walking: position = steps % 3.' },
];

// ---------------------------------------------------------------------------
// Part 5: code it: count the nodes of a circular list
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
  'struct node *newNode(int x) {',
  '    struct node *n = malloc(sizeof(struct node));',
  '    n->data = x;',
  '    n->next = NULL;',
  '    return n;',
  '}',
  '',
];
const ringMain = (count: number) => {
  if (count === 0) return ['int main() {', '    printf("%d", countNodes(NULL));', '    return 0;', '}'];
  const names = ['a', 'b', 'c', 'd', 'e', 'f'].slice(0, count);
  return [
    'int main() {',
    ...names.map((n, k) => `    struct node *${n} = newNode(${k + 1});`),
    ...names.map((n, k) => `    ${n}->next = ${names[(k + 1) % count]};`),
    '    printf("%d", countNodes(a));',
    '    return 0;',
    '}',
  ];
};

const LAB = {
  prelude: PRELUDE,
  starter: ['int countNodes(struct node *head) {', '    // head is a CIRCULAR list (or NULL)', '    // return how many nodes it has', '    return 0;', '}'],
  sampleMain: ringMain(4),
  tests: [
    { name: '4 nodes in a ring', main: ringMain(4), expect: '4' },
    { name: '6 nodes in a ring', main: ringMain(6), expect: '6' },
    { name: 'one node pointing to itself', main: ringMain(1), expect: '1', hidden: true },
    { name: 'empty list', main: ringMain(0), expect: '0', hidden: true },
  ],
  hints: ['If head == NULL, return 0.', 'Walk with p = head and a counter, using do { … } while (p != head);', 'do { count++; p = p->next; } while (p != head);  then return count;'],
  solution: ['int countNodes(struct node *head) {', '    if (head == NULL) return 0;', '    int count = 0;', '    struct node *p = head;', '    do {', '        count++;', '        p = p->next;', '    } while (p != head);', '    return count;', '}'],
};

const STORY: StoryPanel[] = [
  { mood: 'talk', title: 'Passing the parcel', text: <>Children sit in a circle and pass a parcel. After the last child, it goes back to the first one. There is <b>no end</b>, it just goes round.</> },
  { mood: 'think', title: 'A list shaped like a ring', text: <>In a <b>circular linked list</b> the last node does not point to NULL. It points back to the <b>first</b> node.</> },
  { mood: 'sad', title: 'The old loop breaks', text: <><code>while (p != NULL)</code> never stops here, because no next box is NULL. We need a new rule: stop when we are <b>back at the start</b>.</> },
  { mood: 'work', title: 'do-while to the rescue', text: <>At the start p already equals head, so <code>while (p != head)</code> would stop before printing anything. A <b>do-while</b> runs the body once first, then checks.</> },
  { mood: 'happy', title: 'Keep the LAST node', text: <>We usually keep a pointer to the <b>last</b> node (tail). Its next IS the first node, so one pointer gives us both ends, and inserting at either end is O(1).</> },
  { mood: 'celebrate', title: 'Where rings are used', text: <>Turn-taking: players in a game, songs on repeat, and the operating system giving each program a short turn on the CPU (round robin).</> },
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
  'struct node *insertEnd(struct node *tail, int x) {',
  '    struct node *n = malloc(sizeof(struct node));',
  '    n->data = x;',
  '    if (tail == NULL) {',
  '        n->next = n;',
  '        return n;',
  '    }',
  '    n->next = tail->next;',
  '    tail->next = n;',
  '    return n;',
  '}',
  '',
  'int main() {',
  '    struct node *tail = NULL;',
  '    tail = insertEnd(tail, 10);',
  '    tail = insertEnd(tail, 20);',
  '    tail = insertEnd(tail, 30);',
  '    struct node *head = tail->next;',
  '    struct node *p = head;',
  '    do {',
  '        printf("%d ", p->data);',
  '        p = p->next;',
  '    } while (p != head);',
  '    printf("\\n");',
  '    return 0;',
  '}',
];

const BUGS: Bug[] = [
  {
    code: ['struct node *p = head;', 'while (p != NULL) {', '    printf("%d ", p->data);', '    p = p->next;', '}'],
    question: 'On a circular list this prints numbers forever. Why?',
    options: ['No next is NULL in a ring: stop when p is back at head (do-while)', 'p should start at NULL', 'printf is wrong', 'Nothing wrong'],
    answer: 0,
    fix: ['struct node *p = head;', 'do {', '    printf("%d ", p->data);', '    p = p->next;', '} while (p != head);'],
    explain: 'The ring has no NULL at the end, so the stopping rule must be "back at the start".',
  },
  {
    code: ['struct node *p = head;', 'while (p != head) {', '    printf("%d ", p->data);', '    p = p->next;', '}'],
    question: 'This prints nothing at all. Why?',
    options: ['p starts equal to head, so the condition is false at once: use do-while', 'The list is empty', 'head is wrong', 'Nothing wrong'],
    answer: 0,
    fix: ['struct node *p = head;', 'do {', '    printf("%d ", p->data);', '    p = p->next;', '} while (p != head);'],
    explain: 'do-while runs the body once before checking.',
  },
  {
    code: ['// insert n at the end, tail = last node', 'tail->next = n;', 'n->next = tail->next;'],
    question: 'After this, n points to itself and the ring is broken. Why?',
    options: ['Wrong order: n->next = tail->next must come FIRST', 'n is NULL', 'tail should be head', 'Nothing wrong'],
    answer: 0,
    fix: ['n->next = tail->next;', 'tail->next = n;', 'tail = n;'],
    explain: 'After tail->next = n, tail->next is n itself, so the first node is lost.',
  },
];

const FLASH: Flashcard[] = [
  { front: 'Last node points to…', back: 'the first node (not NULL)' },
  { front: 'Walk a ring', back: 'do { …; p = p->next; } while (p != head);' },
  { front: 'One node ring', back: 'n->next = n;' },
  { front: 'With tail, the first node is…', back: 'tail->next' },
  { front: 'Insert at end', back: 'n->next = tail->next; tail->next = n; tail = n;' },
  { front: 'Empty list check', back: 'if (head == NULL) …  first!' },
];

const PANELS = withScenes(STORY, circularStory());

export function CircularList({ complete }: LessonContentProps) {
  return (
    <>
      <Section eyebrow="Start here" title="The easy version first">
        <StoryMode id="circular-list" panels={PANELS} />
        <Formula
          label="Walk a ring once"
          code="do {  …  p = p->next;  } while (p != head);"
          parts={[
            { text: 'do { … }', explain: 'run the body at least once', color: '#8fe3b4' },
            { text: 'p = p->next', explain: 'step round the ring', color: '#7cb7ff' },
            { text: 'while (p != head)', explain: 'stop when back at the start', color: '#ff9e6b' },
          ]}
        />
      </Section>

      <Section eyebrow="Watch it" title="Watch the ring">
        <StepperChooser
          id="circular-list"
          width={960}
          height={420}
          examples={[
            { name: '1. Print every node once', code: PRINT_CODE, steps: printSteps() },
            { name: '2. Insert at the end', code: INSERT_CODE, steps: insertSteps() },
          ]}
        />
        <Callout kind="tip">The arrow that goes round underneath is the last node pointing back to the first: that one arrow is what makes the list circular.</Callout>
      </Section>

      <Section eyebrow="Be the algorithm" title="You walk the ring">
        <AlgoGame id="circular-list" title="Walk a ring and insert into it" steps={circularGameSteps()} finish="Stop when you are home again, and keep a tail pointer for O(1) inserts." />
      </Section>

      <Section eyebrow="See it in a real program" title="Build a ring and print it">
        <MemRunner id="circular-list" file="circular.c" goal="Build the ring 10 → 20 → 30 → back to 10 with insertEnd, then print it once." lines={PROG} maxSteps={2000} />
      </Section>

      <Section eyebrow="Trace it" title="p going round">
        <MemTrace lines={PROG} watch={['tail', 'p']} from={21} note="tail moves to each new node. p walks round the ring and the loop stops when p is back at head." />
      </Section>

      <Section eyebrow="Code it yourself" title="Count the nodes of a ring">
        <CodeLab mem id="circular-count" title="countNodes" task={<>Write <code>countNodes(head)</code> for a <b>circular</b> list: return how many nodes it has (0 for an empty list). A while (p != NULL) loop will never stop here!</>} {...LAB} />
      </Section>

      <Section eyebrow="Complexity" title="How fast is it?">
        <ComplexityCard name="Circular linked list" best="O(1) insert at either end" avg="O(n) to walk or search" worst="O(n)" space="O(1) extra" note="Keeping a tail pointer gives both ends in O(1): tail is the last node and tail->next is the first. Printing or counting still visits every node once." />
      </Section>

      <Section eyebrow="Guided practice" title="Complete the program">
        <FillBlanks
          id="circular-list"
          task={<>Print every node of a circular list exactly once.</>}
          lines={[
            ['void printList(struct node *head) {'],
            ['    if (head == ', { id: 'c1', options: ['NULL', 'head->next', '0x0', 'tail'], answer: 'NULL', hint: 'The empty list.' }, ') return;'],
            ['    struct node *p = head;'],
            ['    ', { id: 'c2', options: ['do', 'while (p != head)', 'for (;;)', 'if (p)'], answer: 'do', hint: 'Run the body before checking.' }, ' {'],
            ['        printf("%d ", p->data);'],
            ['        p = ', { id: 'c3', options: ['p->next', 'head', 'p->next->next', 'NULL'], answer: 'p->next', hint: 'Step round the ring.' }, ';'],
            ['    } while (p != ', { id: 'c4', options: ['head', 'NULL', 'p->next', 'tail->next->next'], answer: 'head', hint: 'Stop when back at the start.' }, ');'],
            ['}'],
          ]}
          output={'10 20 30'}
        />
      </Section>

      <Section eyebrow="Think like the computer" title="Predict the output">
        <PredictOutput id="circular-list" levels={PREDICT} />
      </Section>

      <Section eyebrow="Debugging" title="Bug hunt">
        <BugHunt id="circular-list" bugs={BUGS} />
      </Section>

      <Section eyebrow="Remember it" title="Flashcards">
        <FlashCards id="circular-list" cards={FLASH} />
      </Section>

      <Section eyebrow="Revise in 30 seconds" title="Cheat sheet and common doubts">
        <CheatSheet
          title="Circular list"
          rows={[
            { left: 'Last node', right: 'last->next = head;' },
            { left: 'Walk', right: 'do { …; p = p->next; } while (p != head);' },
            { left: 'One node', right: 'n->next = n;' },
            { left: 'Insert end', right: 'n->next = tail->next; tail->next = n; tail = n;' },
            { left: 'First node', right: 'tail->next' },
          ]}
          trick={<b>"Stop when you are home again."</b>}
        />
        <Doubts
          items={[
            { q: 'How do I insert at the FRONT?', a: <p>Exactly like insert at the end (n-&gt;next = tail-&gt;next; tail-&gt;next = n;), but do NOT move tail. The new node sits between the last node and the old first node, so it is the new first node.</p> },
            { q: 'What is a circular doubly linked list?', a: <p>Each node has prev and next, the last node's next is the first node, and the first node's prev is the last node. You can go round in both directions. Music players with "previous" and "next" on repeat work like this.</p> },
            { q: 'What is the Josephus problem?', a: <p>n people stand in a circle and every k-th person is removed until one is left. A circular list models it directly: walk k − 1 steps, unlink the next node, repeat. A classic interview puzzle.</p> },
          ]}
        />
      </Section>

      <Quiz
        onComplete={complete}
        questions={[
          { q: 'In a circular list, the last node points to…', options: ['NULL', 'itself', 'the first node', 'the middle'], answer: 2, explain: 'That closes the ring.' },
          { q: 'Why a do-while to print it?', options: ['It is faster', 'p starts equal to head, so while (p != head) would stop at once', 'To avoid malloc', 'There is no reason'], answer: 1, explain: 'do-while runs the body once before checking.' },
          { q: 'With a tail pointer, the first node is…', options: ['tail->next', 'tail', 'NULL', 'tail->next->next'], answer: 0, explain: 'The last node points to the first.' },
          { q: 'A circular list with one node: its next is…', options: ['NULL', 'itself', 'garbage', 'head->next->next'], answer: 1, explain: 'n->next = n;' },
        ]}
      />
    </>
  );
}
