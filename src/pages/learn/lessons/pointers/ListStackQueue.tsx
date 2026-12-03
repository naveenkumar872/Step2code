import { Callout, Quiz, Section } from '@/components/learn/LessonKit';
import { CheatSheet, Doubts, FillBlanks, Formula, StoryMode, type StoryPanel } from '@/components/learn/EasyKit';
import { BugHunt, FlashCards, PredictOutput, type Bug, type Flashcard, type PredictLevel } from '@/components/learn/ExtraKit';
import { AlgoGame, ComplexityCard } from '@/components/learn/DsaGames';
import { ListStackQueueScene } from '@/components/learn/ListScenes';
import { listStackQueueSteps } from '@/components/learn/PointerGames';
import { MemRunner } from '@/components/learn/MemRunner';
import { MemTrace } from '@/components/learn/MemTrace';
import { CodeLab } from '@/components/learn/CodeLab';
import type { LessonContentProps } from '../../LessonPage';

const STORY: StoryPanel[] = [
  {
    mood: 'talk',
    title: 'The array versions had limits',
    text: <>In Module 8 the stack and the queue lived in arrays: a fixed size, "overflow", and % to wrap around. Nodes remove all of that.</>,
  },
  {
    mood: 'think',
    title: 'Stack = insert and delete at the front',
    text: <>Push is "insert at the front", pop is "delete the first node". top is just the head of the list. Both are O(1).</>,
  },
  {
    mood: 'work',
    title: 'Queue = two pointers',
    text: <>Join at the <b>rear</b> (insert after the last node), leave from the <b>front</b> (delete the first node). Keeping a rear pointer makes both O(1).</>,
  },
  {
    mood: 'happy',
    title: 'Doubly linked list',
    text: <>Give every node a <b>prev</b> pointer too. Now you can walk backwards and delete a node without hunting for the one before it.</>,
    visual: <div className="mini-code">{'struct dnode {\n    struct dnode *prev;\n    int data;\n    struct dnode *next;\n};'}</div>,
  },
  {
    mood: 'think',
    title: 'Where you meet them',
    text: <>Browser back/forward (doubly list), music playlists, undo history, OS task queues, and the adjacency lists of graphs.</>,
  },
  {
    mood: 'celebrate',
    title: 'You finished the module!',
    text: <>Pointers, structs, malloc and linked lists: the toolbox behind trees, graphs and hash tables in your DSA course.</>,
  },
];

const STACK = [
  '#include <stdio.h>',
  '#include <stdlib.h>',
  '',
  'struct node {',
  '    int data;',
  '    struct node *next;',
  '};',
  '',
  'struct node *top = NULL;',
  '',
  'void push(int x) {',
  '    struct node *n = malloc(sizeof(struct node));',
  '    n->data = x;',
  '    n->next = top;',
  '    top = n;',
  '}',
  '',
  'int pop() {',
  '    if (top == NULL) {',
  '        printf("Underflow!\\n");',
  '        return -1;',
  '    }',
  '    struct node *t = top;',
  '    int x = t->data;',
  '    top = top->next;',
  '    free(t);',
  '    return x;',
  '}',
  '',
  'int main() {',
  '    push(10);',
  '    push(20);',
  '    push(30);',
  '    printf("%d\\n", pop());',
  '    printf("%d\\n", pop());',
  '    push(40);',
  '    printf("%d\\n", pop());',
  '    return 0;',
  '}',
];

const QUEUE = [
  '#include <stdio.h>',
  '#include <stdlib.h>',
  '',
  'struct node {',
  '    int data;',
  '    struct node *next;',
  '};',
  '',
  'struct node *front = NULL;',
  'struct node *rear = NULL;',
  '',
  'void enqueue(int x) {',
  '    struct node *n = malloc(sizeof(struct node));',
  '    n->data = x;',
  '    n->next = NULL;',
  '    if (rear == NULL) {',
  '        front = n;',
  '        rear = n;',
  '    } else {',
  '        rear->next = n;',
  '        rear = n;',
  '    }',
  '}',
  '',
  'int dequeue() {',
  '    struct node *t = front;',
  '    int x = t->data;',
  '    front = front->next;',
  '    if (front == NULL) rear = NULL;',
  '    free(t);',
  '    return x;',
  '}',
  '',
  'int main() {',
  '    enqueue(10);',
  '    enqueue(20);',
  '    enqueue(30);',
  '    printf("served %d\\n", dequeue());',
  '    enqueue(40);',
  '    printf("served %d\\n", dequeue());',
  '    return 0;',
  '}',
];

const PRELUDE = ['#include <stdio.h>', '#include <stdlib.h>', '', 'struct node {', '    int data;', '    struct node *next;', '};', ''];

const LAB = {
  prelude: PRELUDE,
  starter: [
    'struct node *top = NULL;',
    '',
    'void push(int x) {',
    '    // add a node holding x on top',
    '}',
    '',
    'int pop() {',
    '    // remove the top node, free it, return its data; -1 if the stack is empty',
    '    return -1;',
    '}',
  ],
  sampleMain: ['int main() {', '    push(1);', '    push(2);', '    printf("%d ", pop());', '    printf("%d\\n", pop());', '    return 0;', '}'],
  tests: [
    { name: 'last in, first out', main: ['int main() {', '    push(1);', '    push(2);', '    push(3);', '    printf("%d ", pop());', '    printf("%d ", pop());', '    printf("%d", pop());', '    return 0;', '}'], expect: '3 2 1' },
    { name: 'empty stack', main: ['int main() {', '    printf("%d", pop());', '    return 0;', '}'], expect: '-1' },
    { name: 'push after pop', main: ['int main() {', '    push(5);', '    pop();', '    push(6);', '    push(7);', '    printf("%d ", pop());', '    printf("%d ", pop());', '    printf("%d", pop());', '    return 0;', '}'], expect: '7 6 -1', hidden: true },
    { name: 'many pushes', main: ['int main() {', '    for (int i = 1; i <= 5; i++) push(i * 10);', '    int s = 0;', '    for (int i = 0; i < 5; i++) s += pop();', '    printf("%d %d", s, pop());', '    return 0;', '}'], expect: '150 -1', hidden: true },
  ],
  hints: ['push: struct node *n = malloc(sizeof(struct node)); n->data = x; n->next = top; top = n;', 'pop: if (top == NULL) return -1;', 'Otherwise: t = top; x = t->data; top = top->next; free(t); return x;'],
  solution: [
    'struct node *top = NULL;',
    '',
    'void push(int x) {',
    '    struct node *n = malloc(sizeof(struct node));',
    '    n->data = x;',
    '    n->next = top;',
    '    top = n;',
    '}',
    '',
    'int pop() {',
    '    if (top == NULL) return -1;',
    '    struct node *t = top;',
    '    int x = t->data;',
    '    top = top->next;',
    '    free(t);',
    '    return x;',
    '}',
  ],
};

const PREDICT: PredictLevel[] = [
  { code: ['push(4); push(9); push(1);', 'printf("%d", pop());'], output: '1', explain: 'Last pushed comes out first.' },
  { code: ['enqueue(4); enqueue(9); enqueue(1);', 'printf("%d", dequeue());'], output: '4', explain: 'First in, first out.' },
  { code: ['// doubly list: 10 ⇄ 20 ⇄ 30, p on 30', 'printf("%d", p->prev->prev->data);'], output: '10', explain: 'Two steps back.' },
];

const BUGS: Bug[] = [
  {
    code: ['int pop() {', '    struct node *t = top;', '    top = top->next;', '    free(t);', '    return t->data;', '}'],
    options: ['Read t->data BEFORE free(t)', 'Free top instead', 'Return top->data', 'Nothing wrong'],
    answer: 0,
    fix: ['int pop() {', '    struct node *t = top;', '    int x = t->data;', '    top = top->next;', '    free(t);', '    return x;', '}'],
    explain: 'After free, t->data is a use-after-free.',
  },
  {
    code: ['int dequeue() {', '    struct node *t = front;', '    front = front->next;', '    free(t);', '    …', '}'],
    question: 'After the last item is removed, the next enqueue crashes. Why?',
    options: ['rear still points to the freed node: if (front == NULL) rear = NULL;', 'front must be freed', 'Use top', 'Nothing wrong'],
    answer: 0,
    fix: ['front = front->next;', 'if (front == NULL) rear = NULL;', 'free(t);'],
    explain: 'When the queue becomes empty, BOTH pointers must be NULL.',
  },
];

const FLASH: Flashcard[] = [
  { front: 'List stack: push', back: 'n->next = top; top = n;' },
  { front: 'List stack: pop', back: 't = top; x = t->data; top = top->next; free(t);' },
  { front: 'List queue pointers', back: 'front (leave) and rear (join)' },
  { front: 'Empty queue', back: 'front == NULL (and rear == NULL)' },
  { front: 'Doubly node', back: 'prev + data + next' },
  { front: 'Insert in doubly list', back: '4 pointer changes instead of 2' },
];

export function ListStackQueue({ complete }: LessonContentProps) {
  return (
    <>
      <Section eyebrow="Start here" title="The easy version first">
        <StoryMode id="list-sq" panels={STORY} />
        <Formula
          label="Stack with nodes"
          code="push: n->next = top; top = n;      pop: t = top; top = top->next; free(t);"
          parts={[
            { text: 'n->next = top', explain: 'new node on top of the old', color: '#8fe3b4' },
            { text: 'top = top->next', explain: 'the next node becomes the top', color: '#ff9e6b' },
            { text: 'free(t)', explain: 'give the old top back', color: '#7cb7ff' },
          ]}
        />
      </Section>

      <Section eyebrow="Watch it" title="Stack, queue and a doubly linked list">
        <ListStackQueueScene />
      </Section>

      <Section eyebrow="Be the algorithm" title="Top, front and rear">
        <AlgoGame id="list-sq" title="Stack and queue with nodes" steps={listStackQueueSteps()} finish="Stack: everything at top. Queue: join at rear, leave from front. All O(1)." />
      </Section>

      <Section eyebrow="See it in a real program" title="A stack of nodes">
        <MemRunner id="list-stack" file="stack.c" goal="push and pop on a linked-list stack (top is a global pointer)." lines={STACK} maxSteps={2000} />
        <Callout kind="tip">top is a global: it sits in its own "globals" card above the call stack, and its arrow always goes to the newest node.</Callout>
      </Section>

      <Section eyebrow="Trace it" title="A queue of nodes">
        <MemRunner id="list-queue" file="queue.c" goal="enqueue at rear, dequeue from front." lines={QUEUE} maxSteps={2000} />
        <MemTrace lines={QUEUE} watch={['front', 'rear']} note="front only moves on dequeue; rear only moves on enqueue." />
      </Section>

      <Section eyebrow="Code it yourself" title="Build the stack">
        <CodeLab mem id="list-stack-lab" title="push and pop" task={<>Complete a linked-list stack: <code>push(x)</code> adds a node on top; <code>pop()</code> removes the top node, <b>frees</b> it and returns its data, or <b>-1</b> if the stack is empty.</>} {...LAB} />
      </Section>

      <Section eyebrow="Complexity" title="Array vs linked list">
        <ComplexityCard name="Stack / queue with nodes" best="O(1)" avg="O(1)" worst="O(1)" space="O(n) + a pointer per item" note="No fixed size, no overflow, no %. Each item costs a malloc and an extra pointer." />
      </Section>

      <Section eyebrow="Guided practice" title="Complete the program">
        <FillBlanks
          id="list-sq"
          task={<>enqueue for a linked-list queue.</>}
          lines={[
            ['struct node *n = malloc(sizeof(struct node));'],
            ['n->data = x;  n->next = ', { id: 'q1', options: ['NULL', 'front', 'rear', 'n'], answer: 'NULL', hint: 'It will be the last node.' }, ';'],
            ['if (rear == NULL) front = rear = n;'],
            ['else { ', { id: 'q2', options: ['rear->next = n', 'front->next = n', 'n->next = rear', 'rear = NULL'], answer: 'rear->next = n', hint: 'Link the old last node.' }, ';  rear = n; }'],
          ]}
          output={'x joins at the rear'}
        />
      </Section>

      <Section eyebrow="Think like the computer" title="Predict the output">
        <PredictOutput id="list-sq" levels={PREDICT} />
      </Section>

      <Section eyebrow="Debugging" title="Bug hunt">
        <BugHunt id="list-sq" bugs={BUGS} />
      </Section>

      <Section eyebrow="Remember it" title="Flashcards">
        <FlashCards id="list-sq" cards={FLASH} />
      </Section>

      <Section eyebrow="Revise in 30 seconds" title="Cheat sheet and common doubts">
        <CheatSheet
          title="Stacks, queues, doubly lists"
          rows={[
            { left: 'Stack push', right: 'n->next = top; top = n;' },
            { left: 'Stack pop', right: 'top = top->next; free(old);' },
            { left: 'Enqueue', right: 'rear->next = n; rear = n;' },
            { left: 'Dequeue', right: 'front = front->next; free(old);' },
            { left: 'Doubly insert after cur', right: 'n->prev = cur; n->next = cur->next; cur->next->prev = n; cur->next = n;' },
          ]}
          trick={
            <>
              <b>"Stack: one door. Queue: in at the back, out at the front."</b>
            </>
          }
        />
        <Doubts
          items={[
            { q: 'Array stack or list stack?', a: <p>Array: faster and smaller when you know the maximum size. List: grows without limit. Both give O(1) push and pop.</p> },
            { q: 'What is a circular linked list?', a: <p>The last node's next points back to the first instead of NULL. Useful for round-robin turns (like players in a game).</p> },
            { q: 'What comes after this?', a: <p>Trees (each node has left and right pointers), graphs and hash tables. You now have every tool they need.</p> },
          ]}
        />
      </Section>

      <Quiz
        onComplete={complete}
        questions={[
          { q: 'A linked-list stack pushes at…', options: ['the end', 'the front (top)', 'the middle', 'random'], answer: 1, explain: 'top is the head.' },
          { q: 'A linked-list queue needs which pointers?', options: ['only head', 'front and rear', 'prev and next', 'top'], answer: 1, explain: 'Join at rear, leave at front.' },
          { q: 'Doubly linked list nodes have…', options: ['two data fields', 'prev and next pointers', 'no pointers', 'an index'], answer: 1, explain: 'Walk both ways.' },
          { q: 'Time of push/pop with nodes?', options: ['O(1)', 'O(n)', 'O(log n)', 'O(n²)'], answer: 0, explain: 'A few pointer changes.' },
        ]}
      />
    </>
  );
}
