import { Callout, Quiz, Section } from '@/components/learn/LessonKit';
import { CheatSheet, Doubts, FillBlanks, Formula, StoryMode, type StoryPanel } from '@/components/learn/EasyKit';
import { BugHunt, FlashCards, PredictOutput, type Bug, type Flashcard, type PredictLevel } from '@/components/learn/ExtraKit';
import { AlgoGame, ComplexityCard } from '@/components/learn/DsaGames';
import { ListInsertScene } from '@/components/learn/ListScenes';
import { insertOrderSteps } from '@/components/learn/PointerGames';
import { MemRunner } from '@/components/learn/MemRunner';
import { MemTrace } from '@/components/learn/MemTrace';
import { CodeLab } from '@/components/learn/CodeLab';
import type { LessonContentProps } from '../../LessonPage';

const STORY: StoryPanel[] = [
  {
    mood: 'talk',
    title: 'Joining a human chain',
    text: <>Kids hold hands in a line. To join in the middle, you first grab the hand of the kid AFTER the gap, and only then does the kid BEFORE the gap let go and hold your other hand.</>,
  },
  {
    mood: 'think',
    title: 'Three places to insert',
    text: <>At the <b>beginning</b> (head changes), at the <b>end</b> (walk to the last node first), or <b>after a given node</b> (in the middle).</>,
  },
  {
    mood: 'work',
    title: 'Always the same 3 steps',
    text: (
      <>
        1. malloc a new node and fill its data. 2. Point the new node at the rest of the list. 3. Point the previous node (or head) at the new node.
      </>
    ),
  },
  {
    mood: 'sad',
    title: 'Order matters',
    text: <>Do step 3 before step 2 and the address of the rest of the list is overwritten: those nodes are lost forever. You'll watch it happen.</>,
  },
  {
    mood: 'happy',
    title: 'Functions that return the new head',
    text: <>Inserting at the beginning changes head. Our functions return the (maybe new) head: <code>head = insertFront(head, 5);</code></>,
  },
  {
    mood: 'celebrate',
    title: 'No shifting!',
    text: <>An array must shift every later element to make room. A list changes just 2 pointers, once you are at the right spot.</>,
  },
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
  'struct node *newNode(int x) {',
  '    struct node *n = malloc(sizeof(struct node));',
  '    n->data = x;',
  '    n->next = NULL;',
  '    return n;',
  '}',
  '',
  'struct node *insertFront(struct node *head, int x) {',
  '    struct node *n = newNode(x);',
  '    n->next = head;',
  '    return n;',
  '}',
  '',
  'struct node *insertEnd(struct node *head, int x) {',
  '    struct node *n = newNode(x);',
  '    if (head == NULL) return n;',
  '    struct node *t = head;',
  '    while (t->next != NULL) t = t->next;',
  '    t->next = n;',
  '    return head;',
  '}',
  '',
  'void insertAfter(struct node *prev, int x) {',
  '    struct node *n = newNode(x);',
  '    n->next = prev->next;',
  '    prev->next = n;',
  '}',
  '',
  'int main() {',
  '    struct node *head = NULL;',
  '    head = insertEnd(head, 10);',
  '    head = insertEnd(head, 20);',
  '    head = insertFront(head, 5);',
  '    insertAfter(head->next, 15);',
  '    for (struct node *p = head; p != NULL; p = p->next)',
  '        printf("%d -> ", p->data);',
  '    printf("NULL\\n");',
  '    return 0;',
  '}',
];

const PRELUDE = ['#include <stdio.h>', '#include <stdlib.h>', '', 'struct node {', '    int data;', '    struct node *next;', '};', ''];

const show = ['    for (struct node *p = h; p != NULL; p = p->next) printf("%d ", p->data);', '    return 0;', '}'];
const mk = (vals: number[]) => ['int main() {', '    struct node *h = NULL;', ...vals.map((v) => `    h = insertSorted(h, ${v});`), ...show];

const LAB = {
  prelude: PRELUDE,
  starter: ['struct node *insertSorted(struct node *head, int x) {', '    // the list is in ascending order: insert x so it stays sorted', '    // return the (maybe new) head', '    return head;', '}'],
  sampleMain: mk([30, 10, 20]),
  tests: [
    { name: 'mixed order', main: mk([30, 10, 20]), expect: '10 20 30' },
    { name: 'always the smallest (front)', main: mk([9, 7, 5, 3]), expect: '3 5 7 9' },
    { name: 'always the biggest (end)', main: mk([1, 2, 3, 4]), expect: '1 2 3 4', hidden: true },
    { name: 'duplicates', main: mk([5, 2, 5, 2]), expect: '2 2 5 5', hidden: true },
  ],
  hints: [
    'Make the node n first (malloc, data = x, next = NULL).',
    'If head == NULL or x <= head->data: n->next = head; return n;  (new front)',
    'Else walk t from head while t->next != NULL && t->next->data < x; then n->next = t->next; t->next = n; return head;',
  ],
  solution: [
    'struct node *insertSorted(struct node *head, int x) {',
    '    struct node *n = malloc(sizeof(struct node));',
    '    n->data = x;',
    '    n->next = NULL;',
    '    if (head == NULL || x <= head->data) {',
    '        n->next = head;',
    '        return n;',
    '    }',
    '    struct node *t = head;',
    '    while (t->next != NULL && t->next->data < x) t = t->next;',
    '    n->next = t->next;',
    '    t->next = n;',
    '    return head;',
    '}',
  ],
};

const PREDICT: PredictLevel[] = [
  { code: ['// head → 7 → 9', 'head = insertFront(head, 3);', '// list?'], output: '3 7 9', explain: 'The new node becomes the first.' },
  { code: ['// head → 7 → 9', 'insertAfter(head, 8);', '// list?'], output: '7 8 9', explain: 'After the first node.' },
  { code: ['// head → 1 → 2 → 3', 'head = insertEnd(head, 4);', '// how many arrows were followed to find the end?'], output: '2', explain: 'From 1 to 2, from 2 to 3.' },
];

const BUGS: Bug[] = [
  {
    code: ['prev->next = n;', 'n->next = prev->next;'],
    options: ['Swap the two lines: link n to the rest first', 'Use n->next = NULL', 'Use head = n', 'Nothing wrong'],
    answer: 0,
    fix: ['n->next = prev->next;', 'prev->next = n;'],
    explain: 'In this order the rest of the list is lost and n points to itself.',
  },
  {
    code: ['void insertFront(struct node *head, int x) {', '    struct node *n = newNode(x);', '    n->next = head;', '    head = n;', '}'],
    question: 'After insertFront(head, 5) in main, 5 is not in the list. Why?',
    options: ['head inside the function is a copy: return n and write head = insertFront(head, 5)', 'malloc failed', 'n->next is wrong', 'Nothing wrong'],
    answer: 0,
    fix: ['struct node *insertFront(struct node *head, int x) {', '    struct node *n = newNode(x);', '    n->next = head;', '    return n;', '}'],
    explain: 'Same lesson as swap(): changing a copy of a pointer does not change the caller’s pointer.',
  },
  {
    code: ['struct node *t = head;', 'while (t->next != NULL) t = t->next;', 't->next = n;   // insert at end'],
    question: 'This crashes when the list is empty. Why?',
    options: ['head is NULL, so t->next is a NULL dereference: handle head == NULL first', 'n is NULL', 'Use t != NULL', 'Nothing wrong'],
    answer: 0,
    fix: ['if (head == NULL) return n;', 'struct node *t = head;', 'while (t->next != NULL) t = t->next;', 't->next = n;'],
    explain: 'Always think about the empty list.',
  },
];

const FLASH: Flashcard[] = [
  { front: 'Insert at front', back: 'n->next = head; head = n;  O(1)' },
  { front: 'Insert at end', back: 'walk t to the last node; t->next = n;  O(n)' },
  { front: 'Insert after prev', back: 'n->next = prev->next; prev->next = n;' },
  { front: 'Which link first?', back: 'The new node’s next (hold the rest), then the old link' },
  { front: 'Special case?', back: 'Empty list (head == NULL)' },
  { front: 'Why return the head?', back: 'head may change, and the function only has a copy of it' },
];

export function ListInsert({ complete }: LessonContentProps) {
  return (
    <>
      <Section eyebrow="Start here" title="The easy version first">
        <StoryMode id="list-insert" panels={STORY} />
        <Formula
          label="Insert after a node"
          code="n->next = prev->next;     prev->next = n;"
          parts={[
            { text: 'n->next = prev->next', explain: '1st: hold on to the rest', color: '#8fe3b4' },
            { text: 'prev->next = n', explain: '2nd: link the new node in', color: '#ff9e6b' },
          ]}
        />
      </Section>

      <Section eyebrow="Watch it" title="Insert: beginning, end, middle, and the wrong order">
        <ListInsertScene />
        <Callout kind="tip">Try "✗ Wrong order" last: watch node 30 turn red when nothing points to it any more, and 25 point to itself.</Callout>
      </Section>

      <Section eyebrow="Be the algorithm" title="Which arrow first?">
        <AlgoGame id="list-insert" title="Insert 25 after 20" steps={insertOrderSteps()} finish="New node first, then the old link: two pointer changes, nothing lost." />
      </Section>

      <Section eyebrow="See it in a real program" title="insertFront, insertEnd, insertAfter">
        <MemRunner id="list-insert" file="insert.c" goal="Build 5 → 10 → 15 → 20 using all three kinds of insert." lines={PROG} maxSteps={2000} />
      </Section>

      <Section eyebrow="Trace it" title="Printing the final list">
        <MemTrace lines={PROG} watch={['head', 'p']} from={41} note="The for loop is the same walking loop: start at head, follow next, stop at NULL." />
      </Section>

      <Section eyebrow="Code it yourself" title="Insert in sorted order">
        <CodeLab mem id="list-sorted" title="insertSorted" task={<>Write <code>insertSorted(head, x)</code>: the list is in ascending order; insert x so it STAYS sorted and return the head. The tests build whole lists using only your function, so the front, the end and the empty list all get tested.</>} {...LAB} />
      </Section>

      <Section eyebrow="Complexity" title="How fast is insert?">
        <ComplexityCard name="Linked list insert" best="O(1) at the front" avg="O(n) at the end / sorted" worst="O(n)" space="O(1) extra" note="The pointer changes are O(1). The cost is walking to the right place. Arrays must shift elements: O(n) even when you know the spot." />
      </Section>

      <Section eyebrow="Guided practice" title="Complete the program">
        <FillBlanks
          id="list-insert"
          task={<>Insert x at the front and return the new head.</>}
          lines={[
            ['struct node *insertFront(struct node *head, int x) {'],
            ['    struct node *n = ', { id: 'i1', options: ['malloc(sizeof(struct node))', 'malloc(sizeof(n))', 'NULL', 'head'], answer: 'malloc(sizeof(struct node))', hint: 'A whole node.' }, ';'],
            ['    n->data = x;'],
            ['    n->next = ', { id: 'i2', options: ['head', 'NULL', 'n', 'head->next'], answer: 'head', hint: 'The old first node.' }, ';'],
            ['    return ', { id: 'i3', options: ['n', 'head', 'NULL', 'x'], answer: 'n', hint: 'The new first node.' }, ';'],
            ['}'],
          ]}
          output={'new head = the new node'}
        />
      </Section>

      <Section eyebrow="Think like the computer" title="Predict the output">
        <PredictOutput id="list-insert" levels={PREDICT} />
      </Section>

      <Section eyebrow="Debugging" title="Bug hunt">
        <BugHunt id="list-insert" bugs={BUGS} />
      </Section>

      <Section eyebrow="Remember it" title="Flashcards">
        <FlashCards id="list-insert" cards={FLASH} />
      </Section>

      <Section eyebrow="Revise in 30 seconds" title="Cheat sheet and common doubts">
        <CheatSheet
          title="Insert"
          rows={[
            { left: 'Front', right: 'n->next = head; head = n;' },
            { left: 'End', right: 'walk to last; last->next = n;' },
            { left: 'After prev', right: 'n->next = prev->next; prev->next = n;' },
            { left: 'Empty list', right: 'head = n;' },
            { left: 'Function style', right: 'head = insertX(head, value);' },
          ]}
          trick={
            <>
              <b>"Grab the next hand first, then let go".</b>
            </>
          }
        />
        <Doubts
          items={[
            { q: 'What is struct node **head?', a: <p>A pointer to the head pointer. Passing &amp;head lets a function change main's head directly (like swap with &amp;x). Returning the new head, as we do, is the easier way.</p> },
            { q: 'How can insert at the end be O(1)?', a: <p>Keep a second pointer, tail, to the last node. Then tail-&gt;next = n; tail = n; with no walking. That's exactly what the linked-list queue does.</p> },
          ]}
        />
      </Section>

      <Quiz
        onComplete={complete}
        questions={[
          { q: 'Insert after prev: which line first?', options: ['prev->next = n;', 'n->next = prev->next;'], answer: 1, explain: 'Hold on to the rest first.' },
          { q: 'Insert at the front takes…', options: ['O(1)', 'O(n)', 'O(log n)', 'O(n²)'], answer: 0, explain: 'Two pointer changes.' },
          { q: 'Why does insertFront return a pointer?', options: ['to free it', 'because head changes and the function only has a copy', 'for speed', 'it does not need to'], answer: 1, explain: 'head = insertFront(head, x);' },
          { q: 'Inserting at the end of an empty list…', options: ['crashes always', 'makes the new node the head', 'needs a loop', 'is impossible'], answer: 1, explain: 'Handle head == NULL.' },
        ]}
      />
    </>
  );
}
