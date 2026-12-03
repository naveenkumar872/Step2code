import { Callout, Quiz, Section } from '@/components/learn/LessonKit';
import { CheatSheet, Doubts, FillBlanks, Formula, StoryMode, type StoryPanel } from '@/components/learn/EasyKit';
import { BugHunt, FlashCards, PredictOutput, type Bug, type Flashcard, type PredictLevel } from '@/components/learn/ExtraKit';
import { AlgoGame, ComplexityCard } from '@/components/learn/DsaGames';
import { ListDeleteScene } from '@/components/learn/ListScenes';
import { deleteSteps } from '@/components/learn/PointerGames';
import { MemRunner } from '@/components/learn/MemRunner';
import { MemTrace } from '@/components/learn/MemTrace';
import { CodeLab } from '@/components/learn/CodeLab';
import type { LessonContentProps } from '../../LessonPage';

const STORY: StoryPanel[] = [
  {
    mood: 'talk',
    title: 'Leaving the chain',
    text: <>When a kid leaves the human chain, the two neighbours just hold hands with each other. Deleting a node is the same: <b>skip over it</b>, then free it.</>,
  },
  {
    mood: 'think',
    title: 'You need the node BEFORE',
    text: <>To skip node X, the node before X must change its next. So we walk with two pointers: <b>prev</b> one step behind <b>cur</b>.</>,
  },
  {
    mood: 'work',
    title: 'Three cases',
    text: <>Deleting the <b>first</b> node changes head. Deleting from the <b>middle or end</b> changes prev-&gt;next. And the value might <b>not be there</b> at all.</>,
  },
  {
    mood: 'sad',
    title: 'Free it, but at the right time',
    text: <>Free the node AFTER it is out of the chain. Free it too early and you can't read its next any more; forget to free it and you leak memory.</>,
  },
  {
    mood: 'happy',
    title: 'Search is the same walk',
    text: <>Searching walks from head and stops at the first node with the value, or at NULL if it is not there.</>,
  },
  {
    mood: 'celebrate',
    title: 'Free the whole list',
    text: <>Before the program ends, walk the list and free every node: save next, free the current one, move on.</>,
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
  'struct node *push(struct node *head, int x) {',
  '    struct node *n = malloc(sizeof(struct node));',
  '    n->data = x;',
  '    n->next = head;',
  '    return n;',
  '}',
  '',
  'int search(struct node *head, int x) {',
  '    int pos = 1;',
  '    for (struct node *p = head; p != NULL; p = p->next) {',
  '        if (p->data == x) return pos;',
  '        pos++;',
  '    }',
  '    return -1;',
  '}',
  '',
  'struct node *deleteValue(struct node *head, int x) {',
  '    if (head == NULL) return NULL;',
  '    if (head->data == x) {',
  '        struct node *t = head;',
  '        head = head->next;',
  '        free(t);',
  '        return head;',
  '    }',
  '    struct node *prev = head;',
  '    struct node *cur = head->next;',
  '    while (cur != NULL && cur->data != x) {',
  '        prev = cur;',
  '        cur = cur->next;',
  '    }',
  '    if (cur != NULL) {',
  '        prev->next = cur->next;',
  '        free(cur);',
  '    }',
  '    return head;',
  '}',
  '',
  'int main() {',
  '    struct node *head = NULL;',
  '    head = push(head, 40);',
  '    head = push(head, 30);',
  '    head = push(head, 20);',
  '    head = push(head, 10);',
  '    printf("30 is at position %d\\n", search(head, 30));',
  '    head = deleteValue(head, 30);',
  '    head = deleteValue(head, 10);',
  '    for (struct node *p = head; p != NULL; p = p->next)',
  '        printf("%d -> ", p->data);',
  '    printf("NULL\\n");',
  '    return 0;',
  '}',
];

const FREEALL = [
  '#include <stdio.h>',
  '#include <stdlib.h>',
  '',
  'struct node {',
  '    int data;',
  '    struct node *next;',
  '};',
  '',
  'int main() {',
  '    struct node *head = NULL;',
  '    for (int i = 3; i >= 1; i--) {',
  '        struct node *n = malloc(sizeof(struct node));',
  '        n->data = i * 10;',
  '        n->next = head;',
  '        head = n;',
  '    }',
  '    while (head != NULL) {',
  '        struct node *next = head->next;',
  '        printf("free %d\\n", head->data);',
  '        free(head);',
  '        head = next;',
  '    }',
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
  'struct node *push(struct node *head, int x) {',
  '    struct node *n = malloc(sizeof(struct node));',
  '    n->data = x;',
  '    n->next = head;',
  '    return n;',
  '}',
  '',
];
const mk = (vals: number[], del: number) => [
  'int main() {',
  '    struct node *h = NULL;',
  ...[...vals].reverse().map((v) => `    h = push(h, ${v});`),
  `    h = deleteValue(h, ${del});`,
  '    for (struct node *p = h; p != NULL; p = p->next) printf("%d ", p->data);',
  '    printf("|");',
  '    return 0;',
  '}',
];

const LAB = {
  prelude: PRELUDE,
  starter: ['struct node *deleteValue(struct node *head, int x) {', '    // delete the FIRST node holding x (if any), free it, return the head', '    return head;', '}'],
  sampleMain: mk([10, 20, 30, 40], 30),
  tests: [
    { name: 'delete from the middle', main: mk([10, 20, 30, 40], 30), expect: '10 20 40 |' },
    { name: 'delete the first node', main: mk([10, 20, 30], 10), expect: '20 30 |' },
    { name: 'delete the last node', main: mk([10, 20, 30], 30), expect: '10 20 |', hidden: true },
    { name: 'value not in the list', main: mk([10, 20], 99), expect: '10 20 |', hidden: true },
    { name: 'only node', main: mk([7], 7), expect: '|', hidden: true },
  ],
  hints: [
    'Case 1: if (head == NULL) return NULL;  if (head->data == x) { t = head; head = head->next; free(t); return head; }',
    'Case 2: prev = head, cur = head->next; walk while (cur != NULL && cur->data != x) { prev = cur; cur = cur->next; }',
    'If cur != NULL: prev->next = cur->next; free(cur);  Finally return head;',
  ],
  solution: [
    'struct node *deleteValue(struct node *head, int x) {',
    '    if (head == NULL) return NULL;',
    '    if (head->data == x) {',
    '        struct node *t = head;',
    '        head = head->next;',
    '        free(t);',
    '        return head;',
    '    }',
    '    struct node *prev = head;',
    '    struct node *cur = head->next;',
    '    while (cur != NULL && cur->data != x) {',
    '        prev = cur;',
    '        cur = cur->next;',
    '    }',
    '    if (cur != NULL) {',
    '        prev->next = cur->next;',
    '        free(cur);',
    '    }',
    '    return head;',
    '}',
  ],
};

const PREDICT: PredictLevel[] = [
  { code: ['// head → 5 → 6 → 7', 'head = deleteValue(head, 6);', '// list?'], output: '5 7', explain: '5 now points to 7.' },
  { code: ['// head → 5 → 6 → 7', 'head = deleteValue(head, 5);', '// head->data?'], output: '6', explain: 'head moved to the second node.' },
  { code: ['// head → 5 → 6 → 7', 'printf("%d", search(head, 9));'], output: '-1', explain: 'Not found.' },
];

const BUGS: Bug[] = [
  {
    code: ['free(cur);', 'prev->next = cur->next;'],
    options: ['Unlink first, then free: cur->next is read after free here', 'Free prev instead', 'Use cur = NULL', 'Nothing wrong'],
    answer: 0,
    fix: ['prev->next = cur->next;', 'free(cur);'],
    explain: 'After free(cur), reading cur->next is a use-after-free.',
  },
  {
    code: ['while (head != NULL) {', '    free(head);', '    head = head->next;', '}'],
    options: ['Save next before freeing: struct node *n = head->next; free(head); head = n;', 'Free at the end', 'Use head++', 'Nothing wrong'],
    answer: 0,
    fix: ['while (head != NULL) {', '    struct node *n = head->next;', '    free(head);', '    head = n;', '}'],
    explain: 'head->next is read from memory that was just freed.',
  },
  {
    code: ['struct node *prev = head, *cur = head->next;', 'while (cur->data != x) { prev = cur; cur = cur->next; }'],
    question: 'It crashes when x is not in the list. Why?',
    options: ['cur becomes NULL: test cur != NULL first', 'prev is wrong', 'x must be positive', 'Nothing wrong'],
    answer: 0,
    fix: ['while (cur != NULL && cur->data != x) { prev = cur; cur = cur->next; }'],
    explain: '&& stops before cur->data when cur is NULL (short-circuit).',
  },
];

const FLASH: Flashcard[] = [
  { front: 'Delete first node', back: 't = head; head = head->next; free(t);' },
  { front: 'Delete after prev', back: 'prev->next = cur->next; free(cur);' },
  { front: 'Why prev?', back: 'Only the node before can skip over cur' },
  { front: 'Unlink or free first?', back: 'Unlink first, then free' },
  { front: 'Search result if missing?', back: 'Return -1 (or NULL)' },
  { front: 'Free a whole list', back: 'save next, free current, move to next' },
];

export function ListDelete({ complete }: LessonContentProps) {
  return (
    <>
      <Section eyebrow="Start here" title="The easy version first">
        <StoryMode id="list-delete" panels={STORY} />
        <Formula
          label="Delete cur"
          code="prev->next = cur->next;     free(cur);"
          parts={[
            { text: 'prev->next = cur->next', explain: 'skip over cur', color: '#ff9e6b' },
            { text: 'free(cur)', explain: 'then give it back', color: '#8fe3b4' },
          ]}
        />
      </Section>

      <Section eyebrow="Watch it" title="Delete the first node, delete from the middle, search">
        <ListDeleteScene />
      </Section>

      <Section eyebrow="Be the algorithm" title="Skip and free">
        <AlgoGame id="list-delete" title="Deleting nodes" steps={deleteSteps()} finish="Unlink with one pointer change, then free. For the first node, move head first." />
      </Section>

      <Section eyebrow="See it in a real program" title="search and deleteValue">
        <MemRunner id="list-delete" file="delete.c" goal="Build 10 → 20 → 30 → 40, search for 30, then delete 30 and 10." lines={PROG} maxSteps={2500} />
        <Callout kind="tip">Watch the heap: a deleted node turns grey ("freed"), and the arrow from the node before it jumps over it.</Callout>
      </Section>

      <Section eyebrow="Trace it" title="Free every node">
        <MemRunner id="list-freeall" file="free_all.c" goal="Build a list, then free it node by node." lines={FREEALL} />
        <MemTrace lines={FREEALL} watch={['head', 'next']} from={16} note="next is saved BEFORE free(head); otherwise we could not reach the rest." />
      </Section>

      <Section eyebrow="Code it yourself" title="Delete a value">
        <CodeLab mem id="list-delete-lab" title="deleteValue" task={<>Write <code>deleteValue(head, x)</code>: delete the FIRST node holding x, <b>free</b> it, and return the (maybe new) head. If x is not there, change nothing. Hidden tests: the last node, a missing value, and a one-node list.</>} {...LAB} />
      </Section>

      <Section eyebrow="Complexity" title="How fast is delete?">
        <ComplexityCard name="Linked list delete / search" best="O(1) (first node)" avg="O(n)" worst="O(n)" space="O(1)" note="The unlink itself is one pointer change. Finding the node is the slow part." />
      </Section>

      <Section eyebrow="Guided practice" title="Complete the program">
        <FillBlanks
          id="list-delete"
          task={<>Delete the first node of a non-empty list.</>}
          lines={[
            ['struct node *t = ', { id: 'd1', options: ['head', 'head->next', 'NULL', '&head'], answer: 'head', hint: 'Remember the node.' }, ';'],
            ['head = ', { id: 'd2', options: ['head->next', 't', 'NULL', 't->data'], answer: 'head->next', hint: 'Move head forward.' }, ';'],
            [{ id: 'd3', options: ['free(t)', 'free(head)', 't = NULL', 'delete t'], answer: 'free(t)', hint: 'Give the old node back.' }, ';'],
          ]}
          output={'head now points to the second node'}
        />
      </Section>

      <Section eyebrow="Think like the computer" title="Predict the output">
        <PredictOutput id="list-delete" levels={PREDICT} />
      </Section>

      <Section eyebrow="Debugging" title="Bug hunt">
        <BugHunt id="list-delete" bugs={BUGS} />
      </Section>

      <Section eyebrow="Remember it" title="Flashcards">
        <FlashCards id="list-delete" cards={FLASH} />
      </Section>

      <Section eyebrow="Revise in 30 seconds" title="Cheat sheet and common doubts">
        <CheatSheet
          title="Delete and search"
          rows={[
            { left: 'First node', right: 't = head; head = head->next; free(t);' },
            { left: 'Find with prev', right: 'while (cur && cur->data != x) { prev = cur; cur = cur->next; }' },
            { left: 'Unlink', right: 'prev->next = cur->next; free(cur);' },
            { left: 'Search', right: 'walk; return position or -1' },
            { left: 'Free all', right: 'n = head->next; free(head); head = n;' },
          ]}
          trick={
            <>
              <b>"Skip it, then free it".</b>
            </>
          }
        />
        <Doubts
          items={[
            { q: 'Why does deleteValue return the head?', a: <p>Deleting the first node changes head. The function only has a copy of head, so it gives the new one back: head = deleteValue(head, x);</p> },
            { q: 'Can I delete without prev?', a: <p>In a doubly linked list, yes: cur-&gt;prev is the node before. That's one of its advantages (next lesson).</p> },
          ]}
        />
      </Section>

      <Quiz
        onComplete={complete}
        questions={[
          { q: 'To delete cur, which pointer changes?', options: ['cur->next', 'prev->next', 'head always', 'none'], answer: 1, explain: 'The node before skips over cur.' },
          { q: 'Correct order?', options: ['free, then unlink', 'unlink, then free'], answer: 1, explain: 'Never read freed memory.' },
          { q: 'Deleting the first node…', options: ['changes head', 'needs prev', 'is O(n)', 'is impossible'], answer: 0, explain: 'head = head->next.' },
          { q: 'while (cur != NULL && cur->data != x) is safe because…', options: ['&& short-circuits', 'cur is never NULL', 'x is positive', 'C checks for us'], answer: 0, explain: 'The right side runs only if cur != NULL.' },
        ]}
      />
    </>
  );
}
