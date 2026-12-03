import { Callout, Quiz, Section } from '@/components/learn/LessonKit';
import { withScenes } from '@/components/learn/StoryScene';
import { fastSlowStory } from './listStories';
import { CheatSheet, Doubts, FillBlanks, Formula, StoryMode, type StoryPanel } from '@/components/learn/EasyKit';
import { BugHunt, FlashCards, PredictOutput, type Bug, type Flashcard, type PredictLevel } from '@/components/learn/ExtraKit';
import { AlgoGame, ComplexityCard } from '@/components/learn/DsaGames';
import { CodeLab } from '@/components/learn/CodeLab';
import { MemRunner } from '@/components/learn/MemRunner';
import { MemTrace } from '@/components/learn/MemTrace';
import { StepperChooser, type DStep } from '@/components/learn/DsaFlow';
import { fastSlowGameSteps } from '@/components/learn/ListGames';
import { chain, cool, listStep, setNode } from '@/components/learn/listSteps';
import type { LNode, LPtr } from '@/components/learn/MemScene';
import type { LessonContentProps } from '../../LessonPage';

// ---------------------------------------------------------------------------
// Part 2: watch it (two examples)
// ---------------------------------------------------------------------------

const MIDDLE_CODE = [
  'struct node *middle(struct node *head) {',
  '    struct node *slow = head, *fast = head;',
  '    while (fast != NULL && fast->next != NULL) {',
  '        slow = slow->next;          // 1 step',
  '        fast = fast->next->next;    // 2 steps',
  '    }',
  '    return slow;                    // slow is in the middle',
  '}',
];

const CYCLE_CODE = [
  'int hasCycle(struct node *head) {',
  '    struct node *slow = head, *fast = head;',
  '    while (fast != NULL && fast->next != NULL) {',
  '        slow = slow->next;          // 1 step',
  '        fast = fast->next->next;    // 2 steps',
  '        if (slow == fast) return 1; // they met: a loop!',
  '    }',
  '    return 0;                       // fast reached the end: no loop',
  '}',
];

const head: LPtr = { name: 'head', to: 'n10', fixed: 'left' };
const slowP = (to: string | null, hot = false, col?: number): LPtr => ({ name: 'slow', to, below: true, hot, col });
const fastP = (to: string | null, hot = false, col?: number): LPtr => ({ name: 'fast', to, hot, col });

function middleSteps(): DStep[] {
  const ns: LNode[] = chain([10, 20, 30, 40, 50]);
  const S: DStep[] = [];
  S.push(listStep('The list', ns, [head], -1, <>Five nodes. Which one is in the middle? With an array: a[n/2]. A list has no index and we do not even know n. One idea: count all nodes, then walk again to n/2. That is <b>two</b> passes. Can we do it in one?</>, { kind: 'problem' }));
  S.push(listStep('Two walkers start at head', ns, [head, slowP('n10', true), fastP('n10', true)], 1, <><b>slow</b> (below) will take 1 step at a time. <b>fast</b> (above) will take 2 steps. Both start at the first node.</>, { mood: 'work' }));
  const moves: [string, string][] = [
    ['n20', 'n30'],
    ['n30', 'n50'],
  ];
  let s = 'n10';
  let f = 'n10';
  moves.forEach(([s2, f2], k) => {
    S.push(listStep('Check: can fast take 2 steps?', setNode(cool(ns), f, { hot: ['next'] }), [head, slowP(s), fastP(f)], 2, <>fast is at {f.slice(1)} and fast-&gt;next is not NULL, so the loop runs.</>, { kind: 'check', mood: 'think' }));
    S.push(listStep('slow takes 1 step', cool(ns), [head, slowP(s2, true), fastP(f)], 3, <><b>slow = slow-&gt;next</b>: slow moves from {s.slice(1)} to {s2.slice(1)}.</>, { mood: 'work' }));
    S.push(
      listStep('fast takes 2 steps', cool(ns), [head, slowP(s2), fastP(f2, true)], 4, <><b>fast = fast-&gt;next-&gt;next</b>: fast jumps from {f.slice(1)} over {k === 0 ? '20' : '40'} to {f2.slice(1)}. It is always twice as far from the start as slow.</>, {
        mood: 'work',
        ask: k === 1 ? { q: <>fast is at 50 and 50's next is NULL. Does the loop run again?</>, options: ['Yes', 'No'], answer: 1, explain: <>No: fast-&gt;next is NULL, so fast cannot take 2 more steps. The loop stops.</> } : undefined,
      }),
    );
    s = s2;
    f = f2;
  });
  S.push(listStep('Check: fast->next is NULL, stop', setNode(cool(ns), 'n50', { hot: ['next'] }), [head, slowP('n30'), fastP('n50')], 2, <>fast-&gt;next is NULL: fast has reached the end. When fast has walked the whole list, slow has walked <b>half</b> of it.</>, { kind: 'check', mood: 'think' }));
  S.push(listStep('slow is the middle: 30', setNode(cool(ns), 'n30', { tone: 'found' }), [head, slowP('n30', true)], 6, <><b>return slow</b>: 30 is the middle node. One pass, no counting. (With an even number of nodes, like 10 20 30 40, this loop returns the second middle, 30.)</>, { kind: 'done', mood: 'celebrate' }));
  return S;
}

function cycleSteps(): DStep[] {
  // 10 → 20 → 30 → 40 → 50 → back to 30
  const ns: LNode[] = setNode(chain([10, 20, 30, 40, 50]), 'n50', { next: 'n30' });
  const S: DStep[] = [];
  S.push(listStep('A list with a loop', ns, [head], -1, <>Here 50's next points <b>back</b> to 30 (the arrow underneath). A normal walk <code>while (p != NULL)</code> would go round 30 → 40 → 50 → 30 … <b>forever</b>, because it never reaches NULL.</>, { kind: 'problem', mood: 'sad' }));
  S.push(listStep('Two walkers start at head', ns, [head, slowP('n10', true), fastP('n10', true)], 1, <>The same trick: slow takes 1 step, fast takes 2. If there is <b>no</b> loop, fast reaches NULL. If there <b>is</b> a loop, fast goes round and round and must catch up with slow, like a faster runner lapping a slower one on a track.</>, { mood: 'work' }));
  const moves: [string, string, string][] = [
    ['n20', 'n30', 'Fast is one node ahead in the race.'],
    ['n30', 'n50', 'Both are inside the loop now.'],
    ['n40', 'n40', 'fast went 50 → 30 → 40, slow went 30 → 40.'],
  ];
  let s = 'n10';
  let f = 'n10';
  moves.forEach(([s2, f2, note], k) => {
    S.push(listStep('slow takes 1 step', cool(ns), [head, slowP(s2, true), fastP(f)], 3, <>slow moves from {s.slice(1)} to {s2.slice(1)}.</>, { mood: 'work' }));
    S.push(
      listStep(k === 2 ? 'fast takes 2 steps, round the loop' : 'fast takes 2 steps', cool(ns), [head, slowP(s2), fastP(f2, true)], 4, <>fast moves from {f.slice(1)} to {f2.slice(1)}. {note}</>, {
        mood: 'work',
        ask: k === 1 ? { q: <>slow is at 30, fast is at 50. After one more round (slow 1 step, fast 2 steps), where are they?</>, options: ['slow 40, fast 40', 'slow 40, fast NULL', 'slow 40, fast 30'], answer: 0, explain: <>Both at 40: fast goes 50 → 30 → 40 (round the loop), slow goes 30 → 40. They meet!</> } : undefined,
      }),
    );
    S.push(
      listStep(
        k === 2 ? 'slow == fast: a loop!' : 'Check: slow == fast?',
        k === 2 ? setNode(cool(ns), 'n40', { tone: 'found' }) : cool(ns),
        [head, slowP(s2, k === 2), fastP(f2, k === 2)],
        5,
        k === 2 ? <>slow and fast point to the <b>same node</b> (40): <b>return 1</b>. There is a loop. Without a loop this could never happen, because fast would always stay ahead and finally hit NULL.</> : <>slow is at {s2.slice(1)}, fast is at {f2.slice(1)}: not the same node, keep going.</>,
        { kind: k === 2 ? 'done' : 'check', mood: k === 2 ? 'celebrate' : 'think' },
      ),
    );
    s = s2;
    f = f2;
  });
  return S;
}

// ---------------------------------------------------------------------------
// Part 3: predict
// ---------------------------------------------------------------------------

const PREDICT: PredictLevel[] = [
  { code: ['// head → 1 → 2 → 3 → 4 → 5 → 6 → 7 → NULL', 'printf("%d", middle(head)->data);'], output: '4', explain: 'Seven nodes: the middle is the 4th. fast stops at 7 (its next is NULL), slow is at 4.' },
  { code: ['// head → 1 → 2 → 3 → 4 → NULL', 'printf("%d", middle(head)->data);'], output: '3', explain: 'Even length: this loop returns the SECOND middle. fast goes 1 → 3 → NULL, slow goes 1 → 2 → 3.' },
  { code: ['// head → 1 → 2 → 3 → NULL (no loop)', 'printf("%d", hasCycle(head));'], output: '0', explain: 'fast reaches the end, so the loop stops and returns 0.' },
  { code: ['// head → 5 → back to 5 (its next is itself)', 'printf("%d", hasCycle(head));'], output: '1', explain: 'A node that points to itself is a loop of length 1. slow and fast both land on 5 again.' },
];

// ---------------------------------------------------------------------------
// Part 5: code it: detect a loop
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
/** Builds a → b → c → d and links d back to the node at `back` (-1 = no loop). */
const build = (count: number, back: number) => {
  const names = ['a', 'b', 'c', 'd', 'e'].slice(0, count);
  return [
    'int main() {',
    ...names.map((n, k) => `    struct node *${n} = newNode(${(k + 1) * 10});`),
    ...names.slice(0, -1).map((n, k) => `    ${n}->next = ${names[k + 1]};`),
    ...(back >= 0 ? [`    ${names[count - 1]}->next = ${names[back]};`] : []),
    `    printf("%d", hasCycle(a));`,
    '    return 0;',
    '}',
  ];
};
const emptyMain = ['int main() {', '    printf("%d", hasCycle(NULL));', '    return 0;', '}'];

const LAB = {
  prelude: PRELUDE,
  starter: ['int hasCycle(struct node *head) {', '    // return 1 if the list has a loop, 0 if it ends with NULL', '    // use a slow pointer (1 step) and a fast pointer (2 steps)', '    return 0;', '}'],
  sampleMain: build(4, 1),
  tests: [
    { name: 'loop back to the 2nd node', main: build(4, 1), expect: '1' },
    { name: 'no loop', main: build(4, -1), expect: '0' },
    { name: 'last node points to itself', main: build(3, 2), expect: '1', hidden: true },
    { name: 'loop back to the first node', main: build(5, 0), expect: '1', hidden: true },
    { name: 'empty list', main: emptyMain, expect: '0', hidden: true },
  ],
  hints: ['Start slow = head and fast = head.', 'Loop while (fast != NULL && fast->next != NULL): move slow 1 step and fast 2 steps.', 'Inside the loop, after moving: if (slow == fast) return 1;  After the loop: return 0;'],
  solution: CYCLE_CODE.map((l) => l.replace(/\s+\/\/.*$/, '')),
};

const STORY: StoryPanel[] = [
  { mood: 'talk', title: 'Two runners on a track', text: <>A tortoise and a hare start together. The tortoise takes <b>1 step</b> at a time, the hare takes <b>2</b>. We put the same two runners on a linked list: <b>slow</b> and <b>fast</b>.</> },
  { mood: 'think', title: 'Where is the middle?', text: <>A list has no a[n/2] and we do not know n. But when the hare reaches the end, the tortoise has gone exactly <b>half</b> as far: it is standing on the middle node.</> },
  { mood: 'sad', title: 'A list with a loop', text: <>Sometimes a bug makes a node point BACK to an earlier node. Walking with <code>while (p != NULL)</code> then goes round and round <b>forever</b>.</> },
  { mood: 'work', title: 'The hare laps the tortoise', text: <>On a straight road the hare simply reaches the end. On a circular track the faster runner must come round and <b>catch up</b> with the slower one. So: if slow ever equals fast, there is a loop.</> },
  { mood: 'happy', title: 'The safe loop condition', text: <>fast jumps two nodes: <code>fast-&gt;next-&gt;next</code>. That is only safe if fast AND fast-&gt;next are not NULL: <code>while (fast != NULL &amp;&amp; fast-&gt;next != NULL)</code>.</> },
  { mood: 'celebrate', title: 'One pass, no extra memory', text: <>Both questions are answered in one walk with just two pointers: O(n) time, O(1) space. This is called <b>Floyd's tortoise and hare</b>.</> },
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
  'struct node *middle(struct node *head) {',
  '    struct node *slow = head, *fast = head;',
  '    while (fast != NULL && fast->next != NULL) {',
  '        slow = slow->next;',
  '        fast = fast->next->next;',
  '    }',
  '    return slow;',
  '}',
  '',
  'int main() {',
  '    struct node *head = NULL;',
  '    head = push(head, 50);',
  '    head = push(head, 40);',
  '    head = push(head, 30);',
  '    head = push(head, 20);',
  '    head = push(head, 10);',
  '    struct node *m = middle(head);',
  '    printf("middle = %d\\n", m->data);',
  '    return 0;',
  '}',
];

const BUGS: Bug[] = [
  {
    code: ['while (fast->next != NULL) {', '    slow = slow->next;', '    fast = fast->next->next;', '}'],
    question: 'This crashes on a list with an even number of nodes. Why?',
    options: ['fast can become NULL, and then fast->next is a NULL dereference: check fast != NULL too', 'slow should move 2 steps', 'It should be while (slow != NULL)', 'Nothing wrong'],
    answer: 0,
    fix: ['while (fast != NULL && fast->next != NULL) {', '    slow = slow->next;', '    fast = fast->next->next;', '}'],
    explain: 'With 4 nodes fast goes 1 → 3 → NULL. The next check reads NULL->next and the program crashes.',
  },
  {
    code: ['struct node *slow = head, *fast = head;', 'if (slow == fast) return 1;', 'while (fast != NULL && fast->next != NULL) {', '    slow = slow->next;', '    fast = fast->next->next;', '}', 'return 0;'],
    question: 'hasCycle says EVERY list has a loop. Why?',
    options: ['slow == fast is checked before moving: both start at head, so it is always true', 'fast moves too fast', 'Use while (slow != NULL)', 'Nothing wrong'],
    answer: 0,
    fix: ['struct node *slow = head, *fast = head;', 'while (fast != NULL && fast->next != NULL) {', '    slow = slow->next;', '    fast = fast->next->next;', '    if (slow == fast) return 1;', '}', 'return 0;'],
    explain: 'Compare only AFTER both have moved.',
  },
  {
    code: ['while (fast != NULL && fast->next != NULL) {', '    slow = slow->next;', '    fast = fast->next;', '    if (slow == fast) return 1;', '}'],
    question: 'On a list with a loop this never returns 1. Why?',
    options: ['fast moves only 1 step, the same speed as slow: they never meet', 'slow should start at NULL', 'The check is in the wrong place', 'Nothing wrong'],
    answer: 0,
    fix: ['while (fast != NULL && fast->next != NULL) {', '    slow = slow->next;', '    fast = fast->next->next;', '    if (slow == fast) return 1;', '}'],
    explain: 'Two runners at the same speed stay the same distance apart forever.',
  },
];

const FLASH: Flashcard[] = [
  { front: 'slow moves…', back: '1 node per round: slow = slow->next;' },
  { front: 'fast moves…', back: '2 nodes per round: fast = fast->next->next;' },
  { front: 'Safe loop condition', back: 'fast != NULL && fast->next != NULL' },
  { front: 'Middle node', back: 'slow, when the loop ends' },
  { front: 'Loop found when…', back: 'slow == fast (checked after moving)' },
  { front: 'Cost', back: 'O(n) time, O(1) extra space' },
];

const PANELS = withScenes(STORY, fastSlowStory());

export function FastSlow({ complete }: LessonContentProps) {
  return (
    <>
      <Section eyebrow="Start here" title="The easy version first">
        <StoryMode id="fast-slow" panels={PANELS} />
        <Formula
          label="Every round"
          code="slow = slow->next;     fast = fast->next->next;"
          parts={[
            { text: 'slow = slow->next', explain: '1 step', color: '#8fe3b4' },
            { text: 'fast = fast->next->next', explain: '2 steps', color: '#ff9e6b' },
          ]}
        />
      </Section>

      <Section eyebrow="Watch it" title="Watch the two walkers">
        <StepperChooser
          id="fast-slow"
          width={1100}
          height={420}
          examples={[
            { name: '1. Find the middle', code: MIDDLE_CODE, steps: middleSteps() },
            { name: '2. Find a loop', code: CYCLE_CODE, steps: cycleSteps() },
          ]}
        />
        <Callout kind="tip">In "Find a loop", watch the arrow from 50 that goes round underneath back to 30. fast keeps going round it until it lands on the same node as slow.</Callout>
      </Section>

      <Section eyebrow="Be the algorithm" title="You move slow and fast">
        <AlgoGame id="fast-slow" title="Find the middle of 7 nodes, then spot a loop" steps={fastSlowGameSteps()} finish="1 step and 2 steps: the middle when fast reaches the end, a loop when they meet." />
      </Section>

      <Section eyebrow="See it in a real program" title="Build a list and find its middle">
        <MemRunner id="fast-slow" file="middle.c" goal="Build 10 → 20 → 30 → 40 → 50 and print the middle node (30)." lines={PROG} maxSteps={2000} />
      </Section>

      <Section eyebrow="Trace it" title="slow and fast, round by round">
        <MemTrace lines={PROG} watch={['slow', 'fast']} from={16} note="fast always points twice as far down the list as slow. When fast stops, slow is halfway." />
      </Section>

      <Section eyebrow="Code it yourself" title="Detect a loop">
        <CodeLab mem id="has-cycle" title="hasCycle" task={<>Write <code>hasCycle(head)</code>: return <b>1</b> if the list has a loop and <b>0</b> if it ends with NULL. The tests build lists with a loop back to different nodes, a list without a loop, and an empty list.</>} {...LAB} />
      </Section>

      <Section eyebrow="Complexity" title="How fast is it?">
        <ComplexityCard name="Fast and slow pointers" best="O(n)" avg="O(n)" worst="O(n)" space="O(1) extra" note="Middle: fast walks the list once, about n/2 rounds. Loop check: once both are inside the loop, fast gains 1 node on slow every round, so they meet within one lap. Storing every visited address would also find a loop, but needs O(n) memory." />
      </Section>

      <Section eyebrow="Guided practice" title="Complete the program">
        <FillBlanks
          id="fast-slow"
          task={<>Complete hasCycle.</>}
          lines={[
            ['int hasCycle(struct node *head) {'],
            ['    struct node *slow = head, *fast = head;'],
            ['    while (fast != NULL && ', { id: 'f1', options: ['fast->next != NULL', 'slow != NULL', 'fast->next->next != NULL', 'head != NULL'], answer: 'fast->next != NULL', hint: 'fast is about to jump 2 nodes.' }, ') {'],
            ['        slow = ', { id: 'f2', options: ['slow->next', 'slow->next->next', 'fast', 'head'], answer: 'slow->next', hint: '1 step.' }, ';'],
            ['        fast = ', { id: 'f3', options: ['fast->next->next', 'fast->next', 'slow->next', 'NULL'], answer: 'fast->next->next', hint: '2 steps.' }, ';'],
            ['        if (', { id: 'f4', options: ['slow == fast', 'fast == NULL', 'slow->data == fast->data', 'slow == head'], answer: 'slow == fast', hint: 'Same NODE, not same value.' }, ') return 1;'],
            ['    }'],
            ['    return 0;'],
            ['}'],
          ]}
          output={'1 for a list with a loop, 0 otherwise'}
        />
      </Section>

      <Section eyebrow="Think like the computer" title="Predict the output">
        <PredictOutput id="fast-slow" levels={PREDICT} />
      </Section>

      <Section eyebrow="Debugging" title="Bug hunt">
        <BugHunt id="fast-slow" bugs={BUGS} />
      </Section>

      <Section eyebrow="Remember it" title="Flashcards">
        <FlashCards id="fast-slow" cards={FLASH} />
      </Section>

      <Section eyebrow="Revise in 30 seconds" title="Cheat sheet and common doubts">
        <CheatSheet
          title="Fast and slow"
          rows={[
            { left: 'Start', right: 'slow = fast = head;' },
            { left: 'Loop while', right: 'fast != NULL && fast->next != NULL' },
            { left: 'Move', right: 'slow = slow->next;  fast = fast->next->next;' },
            { left: 'Middle', right: 'return slow;  (after the loop)' },
            { left: 'Loop found', right: 'if (slow == fast) return 1;' },
          ]}
          trick={<b>"The hare laps the tortoise only on a circular track."</b>}
        />
        <Doubts
          items={[
            { q: 'Why compare slow == fast and not slow->data == fast->data?', a: <p>Two different nodes can hold the same value. We need the SAME node (the same address), which only happens when fast has gone round a loop.</p> },
            { q: 'Can fast skip over slow without landing on it?', a: <p>No. Inside the loop, every round fast gets exactly 1 node closer to slow (it moves 2, slow moves 1). The gap goes 3, 2, 1, 0: it cannot jump from 1 to below 0.</p> },
            { q: 'How do I find WHERE the loop starts?', a: <p>After they meet, put one pointer back at head and move both 1 step at a time. The node where they meet again is the start of the loop. It is a famous follow-up interview question.</p> },
          ]}
        />
      </Section>

      <Quiz
        onComplete={complete}
        questions={[
          { q: 'How many nodes does fast move in each round?', options: ['1', '2', 'n', 'it depends'], answer: 1, explain: 'fast = fast->next->next.' },
          { q: 'Why check fast->next != NULL too?', options: ['for speed', 'because fast->next->next would crash when fast->next is NULL', 'to find the middle', 'it is not needed'], answer: 1, explain: 'You cannot read the next of NULL.' },
          { q: 'In hasCycle, slow == fast means…', options: ['the list is empty', 'there is a loop', 'slow is in the middle', 'the list is sorted'], answer: 1, explain: 'Without a loop fast stays ahead until it hits NULL.' },
          { q: 'Extra memory used?', options: ['O(n)', 'O(1)', 'O(log n)', 'O(n²)'], answer: 1, explain: 'Just two pointers.' },
        ]}
      />
    </>
  );
}
