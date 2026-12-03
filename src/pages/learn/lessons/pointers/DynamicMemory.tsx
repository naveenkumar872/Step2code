import { Callout, Quiz, Section } from '@/components/learn/LessonKit';
import { CheatSheet, Doubts, FillBlanks, Formula, StoryMode, type StoryPanel } from '@/components/learn/EasyKit';
import { BugHunt, FlashCards, PredictOutput, type Bug, type Flashcard, type PredictLevel } from '@/components/learn/ExtraKit';
import { AlgoGame } from '@/components/learn/DsaGames';
import { HeapScene } from '@/components/learn/PointerScenes';
import { heapSteps } from '@/components/learn/PointerGames';
import { MemRunner } from '@/components/learn/MemRunner';
import { MemTrace } from '@/components/learn/MemTrace';
import { CodeLab } from '@/components/learn/CodeLab';
import type { LessonContentProps } from '../../LessonPage';

const STORY: StoryPanel[] = [
  {
    mood: 'talk',
    title: 'Fixed-size arrays are a guess',
    text: <>int marks[100]; wastes space for 30 students and fails for 120. What if the program could ask for exactly as much memory as it needs, <b>while it runs</b>?</>,
  },
  {
    mood: 'think',
    title: 'Two kinds of memory',
    text: (
      <>
        The <b>stack</b> holds local variables: automatic, but they vanish when the function returns. The <b>heap</b> is a big free area: you ask for a block with
        malloc, and it stays until <b>you</b> free it.
      </>
    ),
  },
  {
    mood: 'work',
    title: 'malloc: "please give me N bytes"',
    text: (
      <>
        malloc(n * sizeof(int)) reserves room for n ints and returns the <b>address</b> of the block. Keep it in a pointer and use it like an array.
      </>
    ),
    visual: <div className="mini-code">{'int *a = malloc(n * sizeof(int));\nif (a == NULL) { /* no memory */ }\na[0] = 5;\nfree(a);'}</div>,
  },
  {
    mood: 'sad',
    title: 'Two classic mistakes',
    text: <>Forgetting free → <b>memory leak</b>. Using memory after free → <b>dangling pointer</b>. Both are real bugs in real software.</>,
  },
  {
    mood: 'happy',
    title: 'calloc and sizeof',
    text: <>calloc(n, size) is like malloc but fills the block with zeros. Always use sizeof instead of guessing byte counts.</>,
  },
  {
    mood: 'celebrate',
    title: 'Ready for linked lists',
    text: <>A linked list makes one small heap block (node) every time you add something. malloc is how a list can grow forever.</>,
  },
];

const AVG = [
  '#include <stdio.h>',
  '#include <stdlib.h>',
  '',
  'int main() {',
  '    int n;',
  '    printf("How many marks? ");',
  '    scanf("%d", &n);',
  '    int *marks = (int *)malloc(n * sizeof(int));',
  '    if (marks == NULL) {',
  '        printf("No memory!\\n");',
  '        return 1;',
  '    }',
  '    int sum = 0;',
  '    for (int i = 0; i < n; i++) {',
  '        scanf("%d", &marks[i]);',
  '        sum += marks[i];',
  '    }',
  '    printf("\\naverage = %.2f\\n", (float)sum / n);',
  '    free(marks);',
  '    marks = NULL;',
  '    return 0;',
  '}',
];

const POINT = [
  '#include <stdio.h>',
  '#include <stdlib.h>',
  '',
  'struct point {',
  '    int x;',
  '    int y;',
  '};',
  '',
  'struct point *makePoint(int x, int y) {',
  '    struct point *p = malloc(sizeof(struct point));',
  '    p->x = x;',
  '    p->y = y;',
  '    return p;',
  '}',
  '',
  'int main() {',
  '    struct point *a = makePoint(3, 4);',
  '    printf("(%d, %d)\\n", a->x, a->y);',
  '    free(a);',
  '    return 0;',
  '}',
];

const DANGLE = [
  '#include <stdio.h>',
  '#include <stdlib.h>',
  '',
  'int main() {',
  '    int *p = malloc(sizeof(int));',
  '    *p = 42;',
  '    free(p);',
  '    printf("%d\\n", *p);',
  '    return 0;',
  '}',
];

const LAB = {
  starter: ['int *copyArray(int *a, int n) {', '    // make a NEW array on the heap with the same n values, return its address', '    return NULL;', '}'],
  sampleMain: ['int main() {', '    int a[3] = {4, 5, 6};', '    int *b = copyArray(a, 3);', '    a[0] = 99;', '    for (int i = 0; i < 3; i++) printf("%d ", b[i]);', '    free(b);', '    return 0;', '}'],
  tests: [
    { name: 'copy of 3', main: ['int main() {', '    int a[3] = {4, 5, 6};', '    int *b = copyArray(a, 3);', '    for (int i = 0; i < 3; i++) printf("%d ", b[i]);', '    free(b);', '    return 0;', '}'], expect: '4 5 6' },
    { name: 'it is a separate copy', main: ['int main() {', '    int a[2] = {1, 2};', '    int *b = copyArray(a, 2);', '    a[0] = 50;', '    printf("%d %d", b[0], a[0]);', '    free(b);', '    return 0;', '}'], expect: '1 50' },
    { name: 'one element', main: ['int main() {', '    int a[1] = {7};', '    int *b = copyArray(a, 1);', '    printf("%d", b[0]);', '    free(b);', '    return 0;', '}'], expect: '7', hidden: true },
    { name: 'five elements', main: ['int main() {', '    int a[5] = {9, 8, 7, 6, 5};', '    int *b = copyArray(a, 5);', '    for (int i = 0; i < 5; i++) printf("%d", b[i]);', '    free(b);', '    return 0;', '}'], expect: '98765', hidden: true },
  ],
  hints: ['int *b = malloc(n * sizeof(int));', 'for (int i = 0; i < n; i++) b[i] = a[i];', 'return b;  (the heap block survives after the function returns)'],
  solution: ['int *copyArray(int *a, int n) {', '    int *b = malloc(n * sizeof(int));', '    for (int i = 0; i < n; i++) {', '        b[i] = a[i];', '    }', '    return b;', '}'],
};

const PREDICT: PredictLevel[] = [
  { code: ['int *p = malloc(3 * sizeof(int));', '// how many bytes?'], output: '12', explain: '3 × 4.' },
  { code: ['int *p = calloc(4, sizeof(int));', 'printf("%d", p[2]);'], output: '0', explain: 'calloc fills with zeros.' },
  { code: ['int *p = malloc(sizeof(int));', '*p = 8;', 'int *q = p;', '*q = *q + 1;', 'printf("%d", *p);'], output: '9', explain: 'Both point to the same heap box.' },
];

const BUGS: Bug[] = [
  {
    code: ['int *a = malloc(n);', '// room for n ints?'],
    options: ['malloc counts bytes: malloc(n * sizeof(int))', 'Use calloc(n)', 'Use int a[n]', 'Nothing wrong'],
    answer: 0,
    fix: ['int *a = malloc(n * sizeof(int));'],
    explain: 'malloc(n) gives n BYTES, which is room for only n / 4 ints.',
  },
  {
    code: ['free(p);', 'printf("%d", *p);'],
    options: ['Use after free: p is dangling', 'Need two frees', 'Use %p', 'Nothing wrong'],
    answer: 0,
    fix: ['printf("%d", *p);', 'free(p);', 'p = NULL;'],
    explain: 'Use the memory first, free it last, then set p = NULL.',
  },
  {
    code: ['for (int i = 0; i < 1000; i++) {', '    int *p = malloc(100 * sizeof(int));', '    // … use p …', '}'],
    question: 'The program gets slower and uses more and more memory. Why?',
    options: ['Every round leaks a block: add free(p) at the end of the loop', 'The loop is too long', 'malloc is slow', 'Nothing wrong'],
    answer: 0,
    fix: ['for (int i = 0; i < 1000; i++) {', '    int *p = malloc(100 * sizeof(int));', '    // … use p …', '    free(p);', '}'],
    explain: 'Each malloc needs its own free.',
  },
];

const FLASH: Flashcard[] = [
  { front: 'Stack vs heap?', back: 'Stack: locals, freed automatically. Heap: malloc, lives until free' },
  { front: 'malloc returns…', back: 'The address of the block (or NULL if no memory)' },
  { front: 'Room for n ints?', back: 'malloc(n * sizeof(int))' },
  { front: 'calloc vs malloc?', back: 'calloc fills the block with 0' },
  { front: 'Memory leak?', back: 'Losing the address of a block that was never freed' },
  { front: 'Dangling pointer?', back: 'A pointer to memory that was already freed' },
  { front: 'After free(p)…', back: 'p = NULL;' },
];

export function DynamicMemory({ complete }: LessonContentProps) {
  return (
    <>
      <Section eyebrow="Start here" title="The easy version first">
        <StoryMode id="dyn-mem" panels={STORY} />
        <Formula
          label="Heap memory"
          code="int *a = malloc(n * sizeof(int));   …   free(a);   a = NULL;"
          parts={[
            { text: 'malloc', explain: 'reserve bytes on the heap', color: '#8fe3b4' },
            { text: 'n * sizeof(int)', explain: 'exactly the bytes you need', color: '#7cb7ff' },
            { text: 'free', explain: 'give them back', color: '#ff9e6b' },
          ]}
        />
      </Section>

      <Section eyebrow="Watch it" title="The heap: malloc, free, and a leak">
        <HeapScene />
      </Section>

      <Section eyebrow="Be the algorithm" title="Heap rules">
        <AlgoGame id="dyn-mem" title="malloc and free" steps={heapSteps()} finish="Ask with malloc (in bytes), check for NULL, free exactly once, then set the pointer to NULL." />
      </Section>

      <Section eyebrow="See it in a real program" title="An array whose size you choose at run time">
        <MemRunner
          id="dyn-avg"
          file="average.c"
          goal="Read n, malloc room for n marks, read them, print the average, free."
          lines={AVG}
          input={'4\n70 80 90 60'}
          inputPresets={[
            { label: '4 marks', value: '4\n70 80 90 60' },
            { label: '2 marks', value: '2\n55 65' },
            { label: '6 marks', value: '6\n10 20 30 40 50 60' },
          ]}
        />
      </Section>

      <Section eyebrow="See it in a real program" title="A struct made by a function">
        <MemRunner id="dyn-point" file="point.c" goal="makePoint() mallocs a struct and returns its address. The block outlives the function." lines={POINT} />
        <Callout kind="tip">Watch the step when makePoint returns: its frame (p, x, y) disappears from the stack, but the heap block stays, and main's a points to it.</Callout>
      </Section>

      <Section eyebrow="Trace it" title="See the crash: use after free">
        <MemTrace lines={AVG} input={'3\n4 5 6'} watch={['n', 'marks', 'i', 'sum']} from={6} note="marks holds the heap address the whole time; after free it is set to NULL." />
        <MemRunner id="dyn-dangle" file="dangling.c" goal="This program has a bug. Run it to the end and read the message." lines={DANGLE} />
      </Section>

      <Section eyebrow="Code it yourself" title="Copy an array onto the heap">
        <CodeLab mem id="dyn-copy" title="copyArray" task={<>Write <code>copyArray(a, n)</code> that mallocs a <b>new</b> array of n ints, copies the values, and returns its address. The tests change the original afterwards: your copy must not change.</>} {...LAB} />
      </Section>

      <Section eyebrow="Guided practice" title="Complete the program">
        <FillBlanks
          id="dyn-mem"
          task={<>Make room for 5 floats, check it, and give it back.</>}
          lines={[
            ['float *f = malloc(5 * ', { id: 'd1', options: ['sizeof(float)', 'sizeof(int)', '5', 'sizeof(f)'], answer: 'sizeof(float)', hint: 'Size of ONE float.' }, ');'],
            ['if (f == ', { id: 'd2', options: ['NULL', '0x1000', '-1', '5'], answer: 'NULL', hint: 'malloc failed.' }, ') return 1;'],
            ['f[0] = 2.5;'],
            [{ id: 'd3', options: ['free(f)', 'free(*f)', 'delete f', 'f = 0'], answer: 'free(f)', hint: 'Give it back.' }, ';'],
            ['f = NULL;'],
          ]}
          output={'(no output)'}
        />
      </Section>

      <Section eyebrow="Think like the computer" title="Predict the output">
        <PredictOutput id="dyn-mem" levels={PREDICT} />
      </Section>

      <Section eyebrow="Debugging" title="Bug hunt">
        <BugHunt id="dyn-mem" bugs={BUGS} />
      </Section>

      <Section eyebrow="Remember it" title="Flashcards">
        <FlashCards id="dyn-mem" cards={FLASH} />
      </Section>

      <Section eyebrow="Revise in 30 seconds" title="Cheat sheet and common doubts">
        <CheatSheet
          title="malloc and free"
          rows={[
            { left: 'Header', right: '#include <stdlib.h>' },
            { left: 'n ints', right: 'int *a = malloc(n * sizeof(int));' },
            { left: 'Zeroed', right: 'calloc(n, sizeof(int))' },
            { left: 'Check', right: 'if (a == NULL) …' },
            { left: 'Give back', right: 'free(a);  a = NULL;' },
            { left: 'Lifetime', right: 'until free (not until the function ends)' },
          ]}
          trick={
            <>
              <b>"Every malloc needs exactly one free".</b>
            </>
          }
        />
        <Doubts
          items={[
            { q: 'Why the (int *) before malloc?', a: <p>malloc returns void * (an address of no particular type). In C the conversion is automatic, so (int *) is optional; many teachers write it to show the intent.</p> },
            { q: 'What is realloc?', a: <p>realloc(p, newSize) grows or shrinks a heap block, copying the old values if it has to move. Useful for arrays that keep growing.</p> },
            { q: 'Does the OS free everything at the end?', a: <p>Yes, when the program exits. But servers, games and apps run for hours, so leaks pile up. Free as soon as you are done.</p> },
          ]}
        />
      </Section>

      <Quiz
        onComplete={complete}
        questions={[
          { q: 'Where does malloc take memory from?', options: ['stack', 'heap', 'registers', 'the disk'], answer: 1, explain: 'The heap.' },
          { q: 'malloc(5 * sizeof(int)) gives…', options: ['5 bytes', '20 bytes', '5 ints worth of garbage values', 'both b and c'], answer: 3, explain: '20 bytes holding garbage.' },
          { q: 'A pointer to freed memory is…', options: ['NULL', 'dangling', 'wild', 'fine'], answer: 1, explain: 'It still holds the old address.' },
          { q: 'Losing the only pointer to an unfreed block causes…', options: ['a memory leak', 'a syntax error', 'a faster program', 'nothing'], answer: 0, explain: 'It can never be freed now.' },
        ]}
      />
    </>
  );
}
