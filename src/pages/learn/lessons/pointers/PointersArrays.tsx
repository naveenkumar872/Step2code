import { Callout, Quiz, Section } from '@/components/learn/LessonKit';
import { CheatSheet, Doubts, FillBlanks, Formula, StoryMode, type StoryPanel } from '@/components/learn/EasyKit';
import { BugHunt, FlashCards, PredictOutput, type Bug, type Flashcard, type PredictLevel } from '@/components/learn/ExtraKit';
import { AlgoGame } from '@/components/learn/DsaGames';
import { PtrArrayScene } from '@/components/learn/PointerScenes';
import { pointerArraySteps } from '@/components/learn/PointerGames';
import { MemRunner } from '@/components/learn/MemRunner';
import { MemTrace } from '@/components/learn/MemTrace';
import { CodeLab } from '@/components/learn/CodeLab';
import type { LessonContentProps } from '../../LessonPage';

const STORY: StoryPanel[] = [
  {
    mood: 'talk',
    title: 'Houses in a row',
    text: <>An array is a row of houses built <b>side by side</b>. If you know where the first house is, you can find any house: just walk forward.</>,
  },
  {
    mood: 'think',
    title: 'The array name is an address',
    text: (
      <>
        Writing <b>a</b> alone gives the address of the first box, &amp;a[0]. That is why <code>int *p = a;</code> works without &amp;.
      </>
    ),
  },
  {
    mood: 'work',
    title: 'Pointer + number',
    text: (
      <>
        p + 1 does not add 1 byte. It moves <b>one element</b> forward: 4 bytes for int, 1 for char, 8 for double. C multiplies for you.
      </>
    ),
    visual: <div className="mini-code">{'p + i   →   address + i × sizeof(element)\na[i]    ==  *(a + i)'}</div>,
  },
  {
    mood: 'happy',
    title: 'Why arrays are never copied into functions',
    text: <>When you pass an array to a function, C passes only the address of its first box. That is why the function can change your array (you saw this in Functions).</>,
  },
  {
    mood: 'sad',
    title: 'Careful at the edges',
    text: <>A pointer can walk past the end of an array without any warning. Reading there is out of bounds. Keep a count or an end marker like '\0'.</>,
  },
  {
    mood: 'celebrate',
    title: 'Strings are walked with pointers',
    text: <>A string is a char array ending in '\0'. Library functions like strlen just move a char pointer until they hit '\0'. You'll write one yourself.</>,
  },
];

const SUM = [
  '#include <stdio.h>',
  '',
  'int sum(int *p, int n) {',
  '    int s = 0;',
  '    for (int i = 0; i < n; i++) {',
  '        s += *(p + i);',
  '    }',
  '    return s;',
  '}',
  '',
  'int main() {',
  '    int marks[4] = {70, 85, 60, 90};',
  '    printf("total = %d\\n", sum(marks, 4));',
  '    return 0;',
  '}',
];

const WALK = [
  '#include <stdio.h>',
  '',
  'int main() {',
  '    char name[10] = "RAVI";',
  '    char *p = name;',
  '    int count = 0;',
  "    while (*p != '\\0') {",
  '        printf("%c ", *p);',
  '        count++;',
  '        p++;',
  '    }',
  '    printf("\\nlength = %d\\n", count);',
  '    return 0;',
  '}',
];

const LAB = {
  starter: ['void reverse(int *a, int n) {', '    // use two pointers: one at the start, one at the end', '}'],
  sampleMain: ['int main() {', '    int a[5] = {1, 2, 3, 4, 5};', '    reverse(a, 5);', '    for (int i = 0; i < 5; i++) printf("%d ", a[i]);', '    return 0;', '}'],
  tests: [
    { name: '5 numbers', main: ['int main() {', '    int a[5] = {1, 2, 3, 4, 5};', '    reverse(a, 5);', '    for (int i = 0; i < 5; i++) printf("%d ", a[i]);', '    return 0;', '}'], expect: '5 4 3 2 1' },
    { name: '4 numbers', main: ['int main() {', '    int a[4] = {9, 8, 7, 6};', '    reverse(a, 4);', '    for (int i = 0; i < 4; i++) printf("%d ", a[i]);', '    return 0;', '}'], expect: '6 7 8 9' },
    { name: 'one number', main: ['int main() {', '    int a[1] = {42};', '    reverse(a, 1);', '    printf("%d", a[0]);', '    return 0;', '}'], expect: '42', hidden: true },
    { name: 'part of an array', main: ['int main() {', '    int a[6] = {1, 2, 3, 4, 5, 6};', '    reverse(a + 1, 3);', '    for (int i = 0; i < 6; i++) printf("%d ", a[i]);', '    return 0;', '}'], expect: '1 4 3 2 5 6', hidden: true },
  ],
  hints: ['int *l = a;  int *r = a + n - 1;', 'while (l < r) { swap *l and *r using a temp }', 'After each swap: l++; r--;'],
  solution: ['void reverse(int *a, int n) {', '    int *l = a;', '    int *r = a + n - 1;', '    while (l < r) {', '        int t = *l;', '        *l = *r;', '        *r = t;', '        l++;', '        r--;', '    }', '}'],
};

const PREDICT: PredictLevel[] = [
  { code: ['int a[3] = {4, 8, 12};', 'int *p = a;', 'printf("%d", *(p + 1));'], output: '8', explain: 'p + 1 is a[1].' },
  { code: ['int a[3] = {4, 8, 12};', 'int *p = a;', 'printf("%d", *p + 1);'], output: '5', explain: '* first: *p is 4, then + 1.' },
  { code: ['int a[4] = {1, 2, 3, 4};', 'int *p = &a[3];', 'p--;', 'printf("%d", *p);'], output: '3', explain: 'p-- moves back one int to a[2].' },
  { code: ['char s[] = "CODE";', 'char *p = s + 2;', 'printf("%c", *p);'], output: 'D', explain: 's + 2 is s[2].' },
];

const BUGS: Bug[] = [
  {
    code: ['int a[3] = {1, 2, 3};', 'int *p = a;', 'for (int i = 0; i <= 3; i++) printf("%d", *(p + i));'],
    options: ['i <= 3 reads one box past the end: use i < 3', 'Use &a', 'p must be a[0]', 'Nothing wrong'],
    answer: 0,
    fix: ['for (int i = 0; i < 3; i++) printf("%d", *(p + i));'],
    explain: 'Valid boxes are 0, 1, 2. *(p + 3) is out of bounds.',
  },
  {
    code: ['int a[3] = {5, 6, 7};', 'printf("%d", *a + 2);   // wants a[2]'],
    options: ['Brackets: *(a + 2)', 'Use &a + 2', 'Use a + 2', 'Nothing wrong'],
    answer: 0,
    fix: ['printf("%d", *(a + 2));'],
    explain: '*a + 2 is a[0] + 2 = 7 by luck here, but it is not a[2]. Move first, then look inside.',
  },
];

const FLASH: Flashcard[] = [
  { front: 'Array name a means…', back: '&a[0], the address of the first box' },
  { front: 'p + 1 for an int pointer moves…', back: '4 bytes (one int)' },
  { front: 'a[i] is the same as…', back: '*(a + i)' },
  { front: 'p - q (two pointers in one array)?', back: 'The number of elements between them' },
  { front: 'Why can functions change arrays?', back: 'They receive the address, not a copy' },
  { front: 'Walk a string?', back: "char *p = s; while (*p != '\\0') p++;" },
];

export function PointersArrays({ complete }: LessonContentProps) {
  return (
    <>
      <Section eyebrow="Start here" title="The easy version first">
        <StoryMode id="ptr-arrays" panels={STORY} />
        <Formula
          label="Pointers and arrays"
          code="int *p = a;      *(p + i) == a[i]      p++;"
          parts={[
            { text: 'p = a', explain: 'start at a[0]', color: '#7cb7ff' },
            { text: '*(p + i)', explain: 'i boxes ahead', color: '#8fe3b4' },
            { text: 'p++', explain: 'move one element', color: '#ff9e6b' },
          ]}
        />
      </Section>

      <Section eyebrow="Watch it" title="A pointer walking an array">
        <PtrArrayScene />
      </Section>

      <Section eyebrow="Be the algorithm" title="Move the pointer">
        <AlgoGame id="ptr-arrays" title="Pointer arithmetic" steps={pointerArraySteps()} finish="p + k moves k elements, and a[i] is just *(a + i)." />
      </Section>

      <Section eyebrow="See it in a real program" title="An array passed as a pointer">
        <MemRunner id="ptr-sum" file="sum.c" goal="sum() gets the address of marks[0] and reads the boxes through the pointer." lines={SUM} />
        <Callout kind="tip">Step into sum(): p is a pointer in sum's frame, and its arrow goes back into main's array. No copy of the array is made.</Callout>
      </Section>

      <Section eyebrow="Trace it" title="Walk a string with a char pointer">
        <MemRunner id="ptr-walk" file="walk.c" goal="Move p letter by letter until '\0'." lines={WALK} />
        <MemTrace lines={WALK} watch={['p', 'count']} note="For a char pointer, p++ moves 1 byte: 0x100, 0x101, 0x102… The loop stops when *p is '\0'." />
      </Section>

      <Section eyebrow="Code it yourself" title="Reverse with two pointers">
        <CodeLab mem id="ptr-reverse" title="reverse" task={<>Write <code>reverse(a, n)</code> that reverses the array <b>in place</b> using two pointers: one starting at the first box and one at the last. The hidden test reverses only <b>part</b> of an array (you get a + 1).</>} {...LAB} />
      </Section>

      <Section eyebrow="Guided practice" title="Complete the program">
        <FillBlanks
          id="ptr-arrays"
          task={<>Print every element using only the pointer p.</>}
          lines={[
            ['int a[4] = {2, 4, 6, 8};'],
            ['int *p = ', { id: 'a1', options: ['a', '&a[1]', '*a', '&p'], answer: 'a', hint: 'Start at the first box.' }, ';'],
            ['for (int i = 0; i < 4; i++) printf("%d ", ', { id: 'a2', options: ['*(p + i)', '*p + i', 'p + i', '&p[i]'], answer: '*(p + i)', hint: 'Move i boxes, then look inside.' }, ');'],
          ]}
          output={'2 4 6 8'}
        />
      </Section>

      <Section eyebrow="Think like the computer" title="Predict the output">
        <PredictOutput id="ptr-arrays" levels={PREDICT} />
      </Section>

      <Section eyebrow="Debugging" title="Bug hunt">
        <BugHunt id="ptr-arrays" bugs={BUGS} />
      </Section>

      <Section eyebrow="Remember it" title="Flashcards">
        <FlashCards id="ptr-arrays" cards={FLASH} />
      </Section>

      <Section eyebrow="Revise in 30 seconds" title="Cheat sheet and common doubts">
        <CheatSheet
          title="Pointers and arrays"
          rows={[
            { left: 'Point to the start', right: 'int *p = a;' },
            { left: 'i-th element', right: 'a[i] == *(a + i) == p[i]' },
            { left: 'Next element', right: 'p++' },
            { left: 'Elements between', right: 'p - q' },
            { left: 'Array parameter', right: 'int a[]  ==  int *a' },
          ]}
          trick={
            <>
              <b>"Move, then look": *(p + i).</b>
            </>
          }
        />
        <Doubts
          items={[
            { q: 'Is an array the same as a pointer?', a: <p>No. The array owns its boxes and sizeof(a) is the whole array. A pointer is one 8-byte box holding an address. But an array NAME turns into a pointer to its first box in most expressions.</p> },
            { q: 'Can I do a++ on the array name?', a: <p>No. a is not a variable you can move; it always means the first box. Copy it into a pointer (p = a) and move p.</p> },
            { q: 'Why does p + 1 jump 4 bytes?', a: <p>Because p is an int pointer. The pointer's type tells C how big one step is.</p> },
          ]}
        />
      </Section>

      <Quiz
        onComplete={complete}
        questions={[
          { q: 'int a[5]; a means…', options: ['a[0]', '&a[0]', 'the size 5', 'garbage'], answer: 1, explain: 'The address of the first box.' },
          { q: 'int *p at 0x100; p + 3 is…', options: ['0x103', '0x10c', '0x130', '0x300'], answer: 1, explain: '3 ints × 4 bytes = 12 = 0xc.' },
          { q: 'a[2] is the same as…', options: ['*a + 2', '*(a + 2)', '&a + 2', 'a + 2'], answer: 1, explain: 'Move 2, look inside.' },
          { q: 'Passing an array to a function passes…', options: ['a copy of all boxes', 'the address of the first box', 'only the size', 'nothing'], answer: 1, explain: 'That is why the function can change it.' },
        ]}
      />
    </>
  );
}
