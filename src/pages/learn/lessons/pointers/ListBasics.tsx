import { Callout, Quiz, Section } from '@/components/learn/LessonKit';
import { CheatSheet, Doubts, FillBlanks, Formula, StoryMode, type StoryPanel } from '@/components/learn/EasyKit';
import { BugHunt, FlashCards, PredictOutput, type Bug, type Flashcard, type PredictLevel } from '@/components/learn/ExtraKit';
import { AlgoGame, ComplexityCard } from '@/components/learn/DsaGames';
import { ListBuildScene } from '@/components/learn/ListScenes';
import { traverseSteps } from '@/components/learn/PointerGames';
import { MemRunner } from '@/components/learn/MemRunner';
import { MemTrace } from '@/components/learn/MemTrace';
import { CodeLab } from '@/components/learn/CodeLab';
import type { LessonContentProps } from '../../LessonPage';

const STORY: StoryPanel[] = [
  {
    mood: 'talk',
    title: 'A treasure hunt',
    text: <>Each clue tells you where the next clue is hidden. You only need the FIRST clue to find them all. A <b>linked list</b> works exactly like that.</>,
  },
  {
    mood: 'think',
    title: 'The node',
    text: (
      <>
        Each <b>node</b> is a struct with two things: the <b>data</b>, and a pointer <b>next</b> holding the address of the next node. The last node's next is NULL.
      </>
    ),
    visual: <div className="mini-code">{'struct node {\n    int data;\n    struct node *next;\n};'}</div>,
  },
  {
    mood: 'work',
    title: 'head is the first clue',
    text: <>A pointer called <b>head</b> keeps the address of the first node. Lose head and the whole list is lost (and leaked).</>,
  },
  {
    mood: 'happy',
    title: 'Why not just an array?',
    text: <>An array has a fixed size and inserting in the middle shifts everything. A list grows one node at a time with malloc, and inserting only changes a couple of arrows.</>,
  },
  {
    mood: 'sad',
    title: 'The price',
    text: <>No a[i]! To reach the 50th node you follow 49 arrows. And every node uses extra memory for its next pointer.</>,
  },
  {
    mood: 'celebrate',
    title: 'Walking the list',
    text: <>The most important loop in this module: <code>p = head; while (p != NULL) {'{'} … p = p-&gt;next; {'}'}</code>. Every list function uses it.</>,
  },
];

const LIST = [
  '#include <stdio.h>',
  '#include <stdlib.h>',
  '',
  'struct node {',
  '    int data;',
  '    struct node *next;',
  '};',
  '',
  'struct node *createNode(int x) {',
  '    struct node *n = malloc(sizeof(struct node));',
  '    n->data = x;',
  '    n->next = NULL;',
  '    return n;',
  '}',
  '',
  'int main() {',
  '    struct node *head = createNode(10);',
  '    head->next = createNode(20);',
  '    head->next->next = createNode(30);',
  '    struct node *p = head;',
  '    int count = 0;',
  '    while (p != NULL) {',
  '        printf("%d -> ", p->data);',
  '        count++;',
  '        p = p->next;',
  '    }',
  '    printf("NULL\\ncount = %d\\n", count);',
  '    return 0;',
  '}',
];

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

const mk = (vals: number[], call: string) => ['int main() {', '    struct node *h = NULL;', ...vals.map((v) => `    h = push(h, ${v});`), `    printf("%d", ${call});`, '    return 0;', '}'];

const LAB = {
  prelude: PRELUDE,
  starter: ['int maxInList(struct node *head) {', '    // the list is not empty: return its biggest data value', '    return 0;', '}'],
  sampleMain: ['int main() {', '    struct node *h = NULL;', '    h = push(h, 4);', '    h = push(h, 17);', '    h = push(h, 9);', '    printf("%d\\n", maxInList(h));', '    return 0;', '}'],
  tests: [
    { name: 'max in the middle', main: mk([4, 17, 9], 'maxInList(h)'), expect: '17' },
    { name: 'max at the front', main: mk([1, 2, 30], 'maxInList(h)'), expect: '30' },
    { name: 'only negative numbers', main: mk([-8, -3, -12], 'maxInList(h)'), expect: '-3', hidden: true },
    { name: 'one node', main: mk([42], 'maxInList(h)'), expect: '42', hidden: true },
  ],
  hints: ['Start with best = head->data (not 0: the numbers might be negative).', 'Walk: struct node *p = head; while (p != NULL) { … p = p->next; }', 'Inside: if (p->data > best) best = p->data;  then return best;'],
  solution: ['int maxInList(struct node *head) {', '    int best = head->data;', '    struct node *p = head;', '    while (p != NULL) {', '        if (p->data > best) best = p->data;', '        p = p->next;', '    }', '    return best;', '}'],
};

const PREDICT: PredictLevel[] = [
  { code: ['// head → 4 → 8 → 15 → NULL', 'printf("%d", head->next->data);'], output: '8', explain: 'One arrow from the first node.' },
  { code: ['// head → 4 → 8 → 15 → NULL', 'printf("%d", head->next->next->data);'], output: '15', explain: 'Two arrows.' },
  { code: ['// head → 4 → 8 → 15 → NULL', 'int s = 0;', 'for (p = head; p != NULL; p = p->next) s += p->data;', 'printf("%d", s);'], output: '27', explain: '4 + 8 + 15.' },
];

const BUGS: Bug[] = [
  {
    code: ['while (head != NULL) {', '    printf("%d ", head->data);', '    head = head->next;', '}'],
    question: 'It prints the list once, but afterwards the list is gone. Why?',
    options: ['It walked with head itself: use a copy p = head', 'Use p++', 'The condition is wrong', 'Nothing wrong'],
    answer: 0,
    fix: ['struct node *p = head;', 'while (p != NULL) {', '    printf("%d ", p->data);', '    p = p->next;', '}'],
    explain: 'After the loop head is NULL and nobody remembers the first node.',
  },
  {
    code: ['struct node *p = head;', 'while (p->next != NULL) {', '    printf("%d ", p->data);', '    p = p->next;', '}'],
    question: 'The last node is never printed (and an empty list crashes). Why?',
    options: ['Test p != NULL, not p->next != NULL', 'Start at head->next', 'Use do-while', 'Nothing wrong'],
    answer: 0,
    fix: ['while (p != NULL) {'],
    explain: 'p->next != NULL stops ON the last node before printing it, and p->next crashes when p is NULL.',
  },
];

const FLASH: Flashcard[] = [
  { front: 'A node has…', back: 'data + a pointer next to the next node' },
  { front: 'End of the list?', back: 'The last node’s next is NULL' },
  { front: 'Empty list?', back: 'head == NULL' },
  { front: 'Walk the list?', back: 'p = head; while (p != NULL) { … p = p->next; }' },
  { front: 'Reach node i?', back: 'Follow i arrows from head: O(n), no a[i]' },
  { front: 'Why never walk with head?', back: 'You would lose the start of the list' },
];

export function ListBasics({ complete }: LessonContentProps) {
  return (
    <>
      <Section eyebrow="Start here" title="The easy version first">
        <StoryMode id="list-basics" panels={STORY} />
        <Formula
          label="Walking a list"
          code="struct node *p = head;   while (p != NULL) {   …   p = p->next;   }"
          parts={[
            { text: 'p = head', explain: 'start at the first node', color: '#7cb7ff' },
            { text: 'p != NULL', explain: 'stop after the last node', color: '#ff9e6b' },
            { text: 'p = p->next', explain: 'follow the arrow', color: '#8fe3b4' },
          ]}
        />
      </Section>

      <Section eyebrow="Watch it" title="Build a list, then walk it">
        <ListBuildScene />
      </Section>

      <Section eyebrow="Be the algorithm" title="Follow the next arrows">
        <AlgoGame id="list-basics" title="Where does p land?" steps={traverseSteps()} finish="p = p->next follows one arrow; NULL is the end; head never moves." />
      </Section>

      <Section eyebrow="See it in a real program" title="createNode, link, walk, count">
        <MemRunner id="list-basics" file="list.c" goal="Make three nodes with createNode, link them, then walk and count." lines={LIST} />
        <Callout kind="tip">Look at the heap: three separate blocks, connected only by the arrows from each next box. head-&gt;next-&gt;next = … follows two arrows before writing.</Callout>
      </Section>

      <Section eyebrow="Trace it" title="The walking loop">
        <MemTrace lines={LIST} watch={['p', 'count']} from={19} note="p jumps 0x1000 → 0x1010 → 0x1020 → NULL; count goes up once per node." />
      </Section>

      <Section eyebrow="Code it yourself" title="Biggest value in a list">
        <CodeLab mem id="list-max" title="maxInList" task={<>Write <code>maxInList(head)</code> that walks the list and returns the biggest data value. The list is never empty. The <code>struct node</code> and a <code>push()</code> helper are already written above your code.</>} {...LAB} />
      </Section>

      <Section eyebrow="Complexity" title="List vs array">
        <ComplexityCard name="Linked list" best="O(1) access to head" avg="O(n) to reach node i" worst="O(n) search" space="O(n) + one pointer per node" note="An array gives a[i] in O(1) but has a fixed size. A list grows freely but must be walked." />
      </Section>

      <Section eyebrow="Guided practice" title="Complete the program">
        <FillBlanks
          id="list-basics"
          task={<>Count the nodes of a list.</>}
          lines={[
            ['int count = 0;'],
            ['struct node *p = ', { id: 'l1', options: ['head', 'NULL', 'head->next', '&head'], answer: 'head', hint: 'Start at the first node.' }, ';'],
            ['while (', { id: 'l2', options: ['p != NULL', 'p->next != NULL', 'head != NULL', 'p == NULL'], answer: 'p != NULL', hint: 'Stop after the last node.' }, ') {'],
            ['    count++;'],
            ['    p = ', { id: 'l3', options: ['p->next', 'p + 1', 'head->next', 'p->data'], answer: 'p->next', hint: 'Follow the arrow.' }, ';'],
            ['}'],
          ]}
          output={'count = number of nodes'}
        />
      </Section>

      <Section eyebrow="Think like the computer" title="Predict the output">
        <PredictOutput id="list-basics" levels={PREDICT} />
      </Section>

      <Section eyebrow="Debugging" title="Bug hunt">
        <BugHunt id="list-basics" bugs={BUGS} />
      </Section>

      <Section eyebrow="Remember it" title="Flashcards">
        <FlashCards id="list-basics" cards={FLASH} />
      </Section>

      <Section eyebrow="Revise in 30 seconds" title="Cheat sheet and common doubts">
        <CheatSheet
          title="Linked list basics"
          rows={[
            { left: 'Node', right: 'struct node { int data; struct node *next; };' },
            { left: 'Empty list', right: 'struct node *head = NULL;' },
            { left: 'New node', right: 'malloc(sizeof(struct node))' },
            { left: 'Walk', right: 'for (p = head; p != NULL; p = p->next)' },
            { left: 'Last node', right: 'p->next == NULL' },
          ]}
          trick={
            <>
              <b>"Copy head, follow next, stop at NULL".</b>
            </>
          }
        />
        <Doubts
          items={[
            { q: 'Why is the struct name used inside itself?', a: <p>next points to ANOTHER node of the same type. A pointer is just 8 bytes, so C allows a struct to contain a pointer to its own type (not the struct itself).</p> },
            { q: 'Where do the nodes live?', a: <p>On the heap (malloc). That is why they survive when createNode returns, and why they must be freed at the end.</p> },
            { q: 'Array or list: which should I use?', a: <p>Array: you know the size, you need a[i] fast. List: the size changes a lot and you insert/delete in the middle often.</p> },
          ]}
        />
      </Section>

      <Quiz
        onComplete={complete}
        questions={[
          { q: 'What does the last node’s next hold?', options: ['0x0 garbage', 'NULL', 'head', 'its own address'], answer: 1, explain: 'NULL marks the end.' },
          { q: 'How do you move p to the next node?', options: ['p++', 'p = p->next', 'p = head->next', 'p = *p'], answer: 1, explain: 'Follow the arrow.' },
          { q: 'Time to reach the 100th node?', options: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'], answer: 2, explain: 'You follow the arrows one by one.' },
          { q: 'An empty list is…', options: ['head == NULL', 'head->next == NULL', 'head->data == 0', 'impossible'], answer: 0, explain: 'No first node at all.' },
        ]}
      />
    </>
  );
}
