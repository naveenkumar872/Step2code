import { Callout, Quiz, Section } from '@/components/learn/LessonKit';
import { withScenes } from '@/components/learn/StoryScene';
import { listInterviewStory } from './listStories';
import { CheatSheet, Doubts, FillBlanks, Formula, StoryMode, type StoryPanel } from '@/components/learn/EasyKit';
import { BugHunt, FlashCards, PredictOutput, type Bug, type Flashcard, type PredictLevel } from '@/components/learn/ExtraKit';
import { AlgoGame, ComplexityCard } from '@/components/learn/DsaGames';
import { CodeLab } from '@/components/learn/CodeLab';
import { MemRunner } from '@/components/learn/MemRunner';
import { MemTrace } from '@/components/learn/MemTrace';
import { StepperChooser, type DStep } from '@/components/learn/DsaFlow';
import { interviewGameSteps } from '@/components/learn/ListGames';
import { chain, cool, listStep, setNode } from '@/components/learn/listSteps';
import type { LNode, LPtr } from '@/components/learn/MemScene';
import type { LessonContentProps } from '../../LessonPage';

// ---------------------------------------------------------------------------
// Problem A: remove the n-th node from the end
// ---------------------------------------------------------------------------

const REMOVE_CODE = [
  'struct node *removeNth(struct node *head, int n) {',
  '    struct node *fast = head, *slow = head;',
  '    for (int i = 0; i < n; i++) fast = fast->next;  // fast goes n nodes ahead',
  '    if (fast == NULL) {                // n = length: remove the first node',
  '        struct node *t = head->next;',
  '        free(head);',
  '        return t;',
  '    }',
  '    while (fast->next != NULL) {       // move both until fast is the last node',
  '        fast = fast->next;',
  '        slow = slow->next;',
  '    }',
  '    struct node *gone = slow->next;    // the node to remove',
  '    slow->next = gone->next;           // skip it',
  '    free(gone);',
  '    return head;',
  '}',
];

function removeSteps(): DStep[] {
  let ns: LNode[] = chain([10, 20, 30, 40, 50]);
  const head: LPtr = { name: 'head', to: 'n10', fixed: 'left' };
  const fastP = (to: string, hot = false): LPtr => ({ name: 'fast', to, hot });
  const slowP = (to: string, hot = false): LPtr => ({ name: 'slow', to, below: true, hot });
  const S: DStep[] = [];
  S.push(listStep('Remove the 2nd node from the end', ns, [head], -1, <>From the end, the 1st node is 50 and the 2nd is <b>40</b>. We do not know the length. Counting first and walking again would take two passes. A <b>gap</b> between two pointers does it in one.</>, { kind: 'problem' }));
  S.push(listStep('Both start at head', ns, [head, fastP('n10', true), slowP('n10', true)], 1, <><b>fast</b> (above) and <b>slow</b> (below) start at the first node.</>, { mood: 'work' }));
  S.push(listStep('fast goes 1 ahead', ns, [head, fastP('n20', true), slowP('n10')], 2, <>The for loop moves fast n = 2 times. First step: fast is at 20.</>, { mood: 'work' }));
  S.push(
    listStep('fast goes 2 ahead: a gap of 2', ns, [head, fastP('n30', true), slowP('n10')], 2, <>Second step: fast is at 30. Now there is a <b>gap of 2 nodes</b> between slow and fast. We will keep this gap while both walk.</>, {
      mood: 'happy',
      ask: { q: <>Both now move 1 step at a time until fast is the LAST node (50). Where will slow be?</>, options: ['20', '30', '40'], answer: 1, explain: <>30: the gap stays 2, so when fast is at 50, slow is 2 nodes behind, at 30, the node just BEFORE the one to remove.</> },
    }),
  );
  S.push(listStep('Check: fast is not NULL', ns, [head, fastP('n30'), slowP('n10')], 3, <>fast is not NULL, so we are not removing the first node.</>, { kind: 'check', mood: 'think' }));
  [['n40', 'n20'], ['n50', 'n30']].forEach(([f, s], k) => {
    S.push(listStep('Both move 1 step', setNode(cool(ns), k === 0 ? 'n30' : 'n40', { hot: ['next'] }), [head, fastP(f, true), slowP(s, true)], 9, <>fast-&gt;next is not NULL, so both step: fast to {f.slice(1)}, slow to {s.slice(1)}. The gap is still 2.</>, { mood: 'work' }));
  });
  S.push(listStep('fast is the last node: stop', setNode(cool(ns), 'n50', { hot: ['next'] }), [head, fastP('n50'), slowP('n30')], 8, <>fast-&gt;next is NULL: fast is the last node. slow is at 30, <b>right before</b> the node to remove (40).</>, { kind: 'check', mood: 'think' }));
  S.push(listStep('gone = slow->next', setNode(cool(ns), 'n40', { tone: 'lost' }), [head, slowP('n30'), { name: 'gone', to: 'n40', hot: true }], 12, <>Hold the node to remove in <b>gone</b> (40), so we can free it later.</>, { mood: 'work' }));
  ns = setNode(setNode(cool(ns), 'n40', { tone: 'lost' }), 'n30', { next: 'n50', hot: ['next'] });
  S.push(listStep('Skip it', ns, [head, slowP('n30'), { name: 'gone', to: 'n40' }], 13, <><b>slow-&gt;next = gone-&gt;next</b>: 30 now points straight to 50. Nothing points to 40 any more.</>, { kind: 'rewrite', mood: 'happy' }));
  ns = setNode(cool(ns), 'n40', { tone: 'freed', next: null });
  S.push(listStep('free(gone)', ns, [head, slowP('n30')], 14, <>free the removed node so its memory goes back to the heap.</>, { mood: 'work' }));
  S.push(listStep('Done: 10 → 20 → 30 → 50', chain([10, 20, 30, 50]), [head], 15, <>One pass, two pointers, and the special case (removing the head) handled by <code>if (fast == NULL)</code>.</>, { kind: 'done', mood: 'celebrate' }));
  return S;
}

// ---------------------------------------------------------------------------
// Problem B: is the list a palindrome?
// ---------------------------------------------------------------------------

const PAL_CODE = [
  'int isPalindrome(struct node *head) {',
  '    struct node *slow = head, *fast = head;',
  '    while (fast->next != NULL && fast->next->next != NULL) {',
  '        slow = slow->next;            // find the middle',
  '        fast = fast->next->next;',
  '    }',
  '    struct node *second = reverse(slow->next);   // lesson 1!',
  '    struct node *p1 = head, *p2 = second;',
  '    while (p2 != NULL) {',
  '        if (p1->data != p2->data) return 0;     // a mismatch',
  '        p1 = p1->next;',
  '        p2 = p2->next;',
  '    }',
  '    return 1;                                    // every pair matched',
  '}',
];

function palSteps(): DStep[] {
  const ids = ['a1', 'a2', 'a3', 'a4', 'a5'];
  let ns: LNode[] = chain([1, 2, 3, 2, 1], { ids });
  const head: LPtr = { name: 'head', to: 'a1', fixed: 'left' };
  const S: DStep[] = [];
  S.push(listStep('Same forwards and backwards?', ns, [head], -1, <>1 → 2 → 3 → 2 → 1 reads the same both ways: a <b>palindrome</b>. With an array we compare a[i] with a[n-1-i], but a list cannot walk backwards. Plan: find the middle, <b>reverse the second half</b>, then compare the two halves.</>, { kind: 'problem' }));
  S.push(listStep('Find the middle (lesson 2)', ns, [head, { name: 'slow', to: 'a1', below: true, hot: true }, { name: 'fast', to: 'a1', hot: true }], 1, <>slow and fast start at head. fast moves 2 steps, slow moves 1.</>, { mood: 'work' }));
  S.push(listStep('Round 1', ns, [head, { name: 'slow', to: 'a2', below: true, hot: true }, { name: 'fast', to: 'a3', hot: true }], 4, <>slow → 2nd node, fast → 3rd node.</>, { mood: 'work' }));
  S.push(listStep('Round 2', ns, [head, { name: 'slow', to: 'a3', below: true, hot: true }, { name: 'fast', to: 'a5', hot: true }], 4, <>slow → 3rd node (3), fast → 5th node. fast-&gt;next is NULL now, so the loop stops. slow is at the <b>middle</b>: 3.</>, { mood: 'work' }));
  ns = setNode(setNode(ns, 'a5', { next: 'a4', hot: ['next'] }), 'a4', { next: null, hot: ['next'] });
  S.push(
    listStep('Reverse the second half (lesson 1)', ns, [head, { name: 'slow', to: 'a3', below: true }, { name: 'second', to: 'a5', hot: true }], 6, <><b>reverse(slow-&gt;next)</b> turns 2 → 1 into 1 → 2. Now <b>second</b> points to the last 1, and that half reads backwards. (3 still points to the 2, which is fine.)</>, {
      kind: 'rewrite',
      mood: 'happy',
      ask: { q: <>p1 walks from head (1, 2, …) and p2 walks from second (1, 2, …). What is compared first?</>, options: ['1 with 1', '1 with 2', '3 with 3'], answer: 0, explain: <>The first node (1) with the last node (1): exactly a[0] with a[n-1], but on a list.</> },
    }),
  );
  ns = cool(ns);
  const pairs: [string, string][] = [
    ['a1', 'a5'],
    ['a2', 'a4'],
  ];
  pairs.forEach(([x, y], k) => {
    S.push(listStep(`Compare ${k === 0 ? '1 and 1' : '2 and 2'}`, setNode(setNode(ns, x, { hot: ['data'] }), y, { hot: ['data'] }), [head, { name: 'p1', to: x, hot: true }, { name: 'p2', to: y, below: true, hot: true }], 9, <>p1-&gt;data == p2-&gt;data ({k === 0 ? '1 == 1' : '2 == 2'}): they match, so move both on.</>, { kind: 'check', mood: 'think' }));
  });
  S.push(listStep('p2 is NULL: every pair matched', ns, [head, { name: 'p1', to: 'a3' }, { name: 'p2', to: null, below: true, col: 3 }], 13, <>The reversed half is used up and nothing was different: <b>return 1</b>, it IS a palindrome. (A polite program would reverse the second half back afterwards.)</>, { kind: 'done', mood: 'celebrate' }));
  return S;
}

// ---------------------------------------------------------------------------
// Part 3: predict
// ---------------------------------------------------------------------------

const PREDICT: PredictLevel[] = [
  { code: ['// head → 1 → 2 → 3 → 4 → 5', 'head = removeNth(head, 1);', '// list?'], output: '1 2 3 4', explain: 'The 1st from the end is the last node.' },
  { code: ['// head → 1 → 2 → 3', 'head = removeNth(head, 3);', '// list?'], output: '2 3', explain: 'n = length: fast walks off the end (NULL), so the first node is removed.' },
  { code: ['// head → 1 → 2 → 2 → 1', 'printf("%d", isPalindrome(head));'], output: '1', explain: 'Even length works too: halves 1 2 and (reversed) 1 2 match.' },
  { code: ['// head → 1 → 2 → 3', 'printf("%d", isPalindrome(head));'], output: '0', explain: 'The first node (1) and the last node (3) are different.' },
];

// ---------------------------------------------------------------------------
// Part 5: code it: remove the n-th node from the end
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
const run = (vals: number[], n: number) => [
  'int main() {',
  '    struct node *h = NULL;',
  ...[...vals].reverse().map((v) => `    h = push(h, ${v});`),
  `    h = removeNth(h, ${n});`,
  '    for (struct node *p = h; p != NULL; p = p->next) printf("%d ", p->data);',
  '    return 0;',
  '}',
];

const LAB = {
  prelude: PRELUDE,
  starter: ['struct node *removeNth(struct node *head, int n) {', '    // remove the n-th node from the END (n = 1 is the last node)', '    // n is always between 1 and the length', '    return head;', '}'],
  sampleMain: run([10, 20, 30, 40, 50], 2),
  tests: [
    { name: '2nd from the end', main: run([10, 20, 30, 40, 50], 2), expect: '10 20 30 50' },
    { name: 'the last node (n = 1)', main: run([1, 2, 3], 1), expect: '1 2' },
    { name: 'the first node (n = length)', main: run([1, 2, 3], 3), expect: '2 3', hidden: true },
    { name: 'only one node', main: run([9], 1), expect: '', hidden: true },
  ],
  hints: [
    'Move fast n steps ahead first. If fast is now NULL, n is the length: remove the first node and return head->next.',
    'Then move fast and slow together while fast->next != NULL. slow stops right BEFORE the node to remove.',
    'gone = slow->next; slow->next = gone->next; free(gone); return head;',
  ],
  solution: REMOVE_CODE.map((l) => l.replace(/\s+\/\/.*$/, '')),
};

const STORY: StoryPanel[] = [
  { mood: 'talk', title: 'Two famous questions', text: <>Interviewers love two list puzzles: <b>remove the n-th node from the END</b>, and <b>is this list a palindrome?</b> Both have a slow answer and a smart one-pass answer.</> },
  { mood: 'think', title: 'Counting from the end', text: <>We cannot walk backwards. Slow way: count all nodes, then walk again. Smart way: send <b>fast</b> n nodes ahead, then move both. When fast reaches the end, slow is n nodes from the end.</> },
  { mood: 'work', title: 'Like a measuring stick', text: <>Think of a stick n nodes long. Slide it along the list until its front touches the end: its back is exactly where we need to be. The <b>gap</b> never changes.</> },
  { mood: 'sad', title: 'The special case', text: <>If n equals the length, the node to remove is the <b>first</b> one. After the head start fast is already NULL: remove head and return head-&gt;next.</> },
  { mood: 'happy', title: 'Palindrome: read both ways', text: <>1 2 3 2 1 reads the same both ways. Find the middle (lesson 2), <b>reverse</b> the second half (lesson 1), then compare the two halves node by node.</> },
  { mood: 'celebrate', title: 'Old tools, new problems', text: <>No new tricks needed: a pointer gap, fast/slow and reverse. That is how most list interview questions are solved.</> },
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
  'struct node *removeNth(struct node *head, int n) {',
  '    struct node *fast = head, *slow = head;',
  '    for (int i = 0; i < n; i++) fast = fast->next;',
  '    if (fast == NULL) {',
  '        struct node *t = head->next;',
  '        free(head);',
  '        return t;',
  '    }',
  '    while (fast->next != NULL) {',
  '        fast = fast->next;',
  '        slow = slow->next;',
  '    }',
  '    struct node *gone = slow->next;',
  '    slow->next = gone->next;',
  '    free(gone);',
  '    return head;',
  '}',
  '',
  'int main() {',
  '    struct node *head = NULL;',
  '    head = push(head, 40);',
  '    head = push(head, 30);',
  '    head = push(head, 20);',
  '    head = push(head, 10);',
  '    head = removeNth(head, 2);',
  '    for (struct node *p = head; p != NULL; p = p->next)',
  '        printf("%d -> ", p->data);',
  '    printf("NULL\\n");',
  '    return 0;',
  '}',
];

const BUGS: Bug[] = [
  {
    code: ['for (int i = 0; i < n; i++) fast = fast->next;', 'while (fast != NULL) {', '    fast = fast->next;', '    slow = slow->next;', '}', '// remove slow->next'],
    question: 'This removes the node one place too far. Why?',
    options: ['Loop while fast->next != NULL, so slow stops BEFORE the target', 'fast should move n − 1 steps', 'slow should start at NULL', 'Nothing wrong'],
    answer: 0,
    fix: ['for (int i = 0; i < n; i++) fast = fast->next;', 'while (fast->next != NULL) {', '    fast = fast->next;', '    slow = slow->next;', '}', '// remove slow->next'],
    explain: 'With fast != NULL, slow ends ON the target, not before it. To unlink a node we need the node before it.',
  },
  {
    code: ['for (int i = 0; i < n; i++) fast = fast->next;', 'while (fast->next != NULL) { … }'],
    question: 'Removing the FIRST node (n = length) crashes. Why?',
    options: ['fast is NULL after the head start, so fast->next crashes: handle if (fast == NULL) first', 'n is wrong', 'push is wrong', 'Nothing wrong'],
    answer: 0,
    fix: ['for (int i = 0; i < n; i++) fast = fast->next;', 'if (fast == NULL) { struct node *t = head->next; free(head); return t; }', 'while (fast->next != NULL) { … }'],
    explain: 'Always think about the head as a special case.',
  },
  {
    code: ['struct node *gone = slow->next;', 'free(gone);', 'slow->next = gone->next;'],
    question: 'Sometimes this prints garbage or crashes. Why?',
    options: ['gone->next is read AFTER free: unlink first, then free', 'gone is NULL', 'slow is wrong', 'Nothing wrong'],
    answer: 0,
    fix: ['struct node *gone = slow->next;', 'slow->next = gone->next;', 'free(gone);'],
    explain: 'After free, the node\'s memory is not yours any more. Reading it is a use-after-free bug.',
  },
];

const FLASH: Flashcard[] = [
  { front: 'n-th from the end: step 1', back: 'move fast n nodes ahead' },
  { front: 'n-th from the end: step 2', back: 'move both while fast->next != NULL' },
  { front: 'Where does slow stop?', back: 'right BEFORE the node to remove' },
  { front: 'fast is NULL after the head start', back: 'n = length: remove the first node' },
  { front: 'Palindrome plan', back: 'middle → reverse second half → compare' },
  { front: 'Unlink and free', back: 'slow->next = gone->next; then free(gone);' },
];

const PANELS = withScenes(STORY, listInterviewStory());

export function ListInterview({ complete }: LessonContentProps) {
  return (
    <>
      <Section eyebrow="Start here" title="The easy version first">
        <StoryMode id="list-interview" panels={PANELS} />
        <Formula
          label="n-th node from the end"
          code="fast goes n ahead;   move both until fast->next == NULL;   slow->next = slow->next->next;"
          parts={[
            { text: 'fast goes n ahead', explain: 'make a gap of n', color: '#8fe3b4' },
            { text: 'move both', explain: 'the gap stays n', color: '#7cb7ff' },
            { text: 'slow->next = …', explain: 'skip the node after slow', color: '#ff9e6b' },
          ]}
        />
      </Section>

      <Section eyebrow="Watch it" title="Watch both solutions">
        <StepperChooser
          id="list-interview"
          width={1100}
          height={420}
          examples={[
            { name: 'A. Remove n-th from end', code: REMOVE_CODE, steps: removeSteps() },
            { name: 'B. Palindrome list', code: PAL_CODE, steps: palSteps() },
          ]}
        />
        <Callout kind="tip">In "A", count the nodes between slow and fast at every step: the gap stays 2 the whole time.</Callout>
      </Section>

      <Section eyebrow="Be the algorithm" title="You solve both">
        <AlgoGame id="list-interview" title="Remove the 3rd node from the end, then check palindromes" steps={interviewGameSteps()} finish="A gap of n finds the n-th from the end; middle + reverse + compare checks a palindrome." />
      </Section>

      <Section eyebrow="See it in a real program" title="Remove the 2nd node from the end">
        <MemRunner id="list-interview" file="remove_nth.c" goal="Build 10 → 20 → 30 → 40, remove the 2nd node from the end (30), and print 10 → 20 → 40." lines={PROG} maxSteps={2500} />
      </Section>

      <Section eyebrow="Trace it" title="fast, slow and the gap">
        <MemTrace lines={PROG} watch={['fast', 'slow', 'gone']} from={16} note="First fast moves alone (the head start), then fast and slow move together, then gone holds the removed node." />
      </Section>

      <Section eyebrow="Code it yourself" title="Remove the n-th node from the end">
        <CodeLab mem id="remove-nth" title="removeNth" task={<>Write <code>removeNth(head, n)</code>: remove the n-th node from the <b>end</b> (n = 1 is the last node) and return the head. The tests remove the last node, the first node, and the only node.</>} {...LAB} />
      </Section>

      <Section eyebrow="Complexity" title="How fast is it?">
        <ComplexityCard name="Remove n-th from end · Palindrome list" best="O(n)" avg="O(n)" worst="O(n)" space="O(1) extra" note="Remove: fast walks the list once, slow follows. Palindrome: find the middle (n/2), reverse half (n/2), compare (n/2): still O(n) with a few pointers. Copying the list into an array would also work, but uses O(n) memory." />
      </Section>

      <Section eyebrow="Guided practice" title="Complete the program">
        <FillBlanks
          id="list-interview"
          task={<>Complete removeNth.</>}
          lines={[
            ['for (int i = 0; i < ', { id: 'n1', options: ['n', 'n - 1', 'n + 1', 'length'], answer: 'n', hint: 'A gap of n nodes.' }, '; i++) fast = fast->next;'],
            ['if (fast == ', { id: 'n2', options: ['NULL', 'head', 'slow', 'fast->next'], answer: 'NULL', hint: 'n equals the length.' }, ') {'],
            ['    struct node *t = head->next;  free(head);  return t;'],
            ['}'],
            ['while (', { id: 'n3', options: ['fast->next != NULL', 'fast != NULL', 'slow != NULL', 'slow->next != NULL'], answer: 'fast->next != NULL', hint: 'Stop when fast is the LAST node.' }, ') {'],
            ['    fast = fast->next;  slow = slow->next;'],
            ['}'],
            ['struct node *gone = slow->next;'],
            ['slow->next = ', { id: 'n4', options: ['gone->next', 'NULL', 'gone', 'fast'], answer: 'gone->next', hint: 'Skip over gone.' }, ';'],
            ['free(gone);'],
          ]}
          output={'10 -> 20 -> 40 -> NULL'}
        />
      </Section>

      <Section eyebrow="Think like the computer" title="Predict the output">
        <PredictOutput id="list-interview" levels={PREDICT} />
      </Section>

      <Section eyebrow="Debugging" title="Bug hunt">
        <BugHunt id="list-interview" bugs={BUGS} />
      </Section>

      <Section eyebrow="Remember it" title="Flashcards">
        <FlashCards id="list-interview" cards={FLASH} />
      </Section>

      <Section eyebrow="Revise in 30 seconds" title="Cheat sheet and common doubts">
        <CheatSheet
          title="Interview patterns"
          rows={[
            { left: 'n-th from end', right: 'fast n ahead, then move both' },
            { left: 'Middle', right: 'slow 1 step, fast 2 steps' },
            { left: 'Loop', right: 'slow == fast' },
            { left: 'Palindrome', right: 'middle → reverse half → compare' },
            { left: 'Remove a node', right: 'prev->next = gone->next; free(gone);' },
          ]}
          trick={<b>"Two pointers solve most list puzzles."</b>}
        />
        <Doubts
          items={[
            { q: 'Can a dummy node remove the special case?', a: <p>Yes. Put a dummy before head and start slow at the dummy. Then removing the first node is no different from any other, and you return dummy.next. Same trick as in the merge lesson.</p> },
            { q: 'Does the palindrome check change the list?', a: <p>Yes, it reverses the second half. A polite function reverses it back before returning, so the caller gets the list unchanged. Mention this in an interview!</p> },
            { q: 'Other questions that use the same tricks?', a: <p>"Intersection point of two lists", "rotate a list by k", "reorder L0 → Ln → L1 → Ln-1" and "add two numbers stored as lists" all use gaps, fast/slow, reverse and merge.</p> },
          ]}
        />
      </Section>

      <Quiz
        onComplete={complete}
        questions={[
          { q: 'To remove the 3rd node from the end, how far ahead does fast start?', options: ['1 node', '2 nodes', '3 nodes', 'to the end'], answer: 2, explain: 'Move fast n = 3 steps first.' },
          { q: 'After the for loop, fast is NULL. That means…', options: ['the list is empty', 'n is the length: remove the first node', 'n is 1', 'error'], answer: 1, explain: 'fast walked off the end after exactly n steps.' },
          { q: 'Why reverse the second half for the palindrome check?', options: ['To sort it', 'Because a list cannot walk backwards', 'To free it', 'To find the middle'], answer: 1, explain: 'Reversing lets us walk the second half from the end.' },
          { q: 'Extra memory of both solutions?', options: ['O(n)', 'O(1)', 'O(log n)', 'O(n²)'], answer: 1, explain: 'Only a few pointers.' },
        ]}
      />
    </>
  );
}
