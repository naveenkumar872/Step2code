import { Callout, Quiz, Section } from '@/components/learn/LessonKit';
import { CheatSheet, Doubts, FillBlanks, Formula, StoryMode, type StoryPanel } from '@/components/learn/EasyKit';
import { BugHunt, FlashCards, PredictOutput, type Bug, type Flashcard, type PredictLevel } from '@/components/learn/ExtraKit';
import { AlgoGame } from '@/components/learn/DsaGames';
import { AddressScene, SwapScene } from '@/components/learn/PointerScenes';
import { pointerBasicsSteps } from '@/components/learn/PointerGames';
import { MemRunner } from '@/components/learn/MemRunner';
import { MemTrace } from '@/components/learn/MemTrace';
import { CodeLab } from '@/components/learn/CodeLab';
import type { LessonContentProps } from '../../LessonPage';

const STORY: StoryPanel[] = [
  {
    mood: 'talk',
    title: 'Every box has an address',
    text: (
      <>
        Think of memory as a long street of houses. Each house (box) holds a value and has a <b>house number</b>: its <b>address</b>. Until now we only used the
        names (x, marks). Today we use the addresses.
      </>
    ),
  },
  {
    mood: 'think',
    title: 'A pointer stores an address',
    text: (
      <>
        A normal variable stores a value like 10. A <b>pointer</b> stores an <b>address</b>, like a note that says "the value you want is in house 0x100". We
        draw it as an <b>arrow</b>.
      </>
    ),
    visual: <div className="mini-code">{'int x = 10;\nint *p = &x;   // p holds the address of x'}</div>,
  },
  {
    mood: 'work',
    title: 'Two new symbols',
    text: (
      <>
        <b>&amp;x</b> = "the address of x". <b>*p</b> = "the box that p points to". So if p = &amp;x, then *p and x are the <b>same box</b>.
      </>
    ),
  },
  {
    mood: 'sad',
    title: 'Remember the swap that did not swap?',
    text: <>In the functions module, swap(x, y) only swapped its own copies. With pointers we pass the ADDRESSES, and the function can change the real boxes.</>,
  },
  {
    mood: 'happy',
    title: 'You already used one!',
    text: (
      <>
        <code>scanf("%d", &amp;n)</code>: the &amp; gives scanf the address of n, so it can write the number into your box. Now you know why the &amp; is needed.
      </>
    ),
  },
  {
    mood: 'celebrate',
    title: 'Why pointers matter',
    text: <>Functions that change your variables, arrays, strings, malloc, linked lists, trees… all of them are built on pointers. This lesson is the key that opens them.</>,
  },
];

const BASICS = [
  '#include <stdio.h>',
  '',
  'int main() {',
  '    int x = 10;',
  '    int *p = &x;',
  '    printf("x = %d\\n", x);',
  '    printf("&x = %p, p = %p\\n", &x, p);',
  '    printf("*p = %d\\n", *p);',
  '    *p = 25;',
  '    printf("now x = %d\\n", x);',
  '    return 0;',
  '}',
];

const SWAP = [
  '#include <stdio.h>',
  '',
  'void swap(int *a, int *b) {',
  '    int t = *a;',
  '    *a = *b;',
  '    *b = t;',
  '}',
  '',
  'int main() {',
  '    int x = 5, y = 9;',
  '    printf("before: x = %d, y = %d\\n", x, y);',
  '    swap(&x, &y);',
  '    printf("after:  x = %d, y = %d\\n", x, y);',
  '    return 0;',
  '}',
];

const TWO = [
  '#include <stdio.h>',
  '',
  'int main() {',
  '    int a = 3, b = 8;',
  '    int *p = &a;',
  '    int *q = &b;',
  '    *p = *p + *q;',
  '    p = q;',
  '    *p = 1;',
  '    printf("%d %d\\n", a, b);',
  '    return 0;',
  '}',
];

const LAB = {
  starter: ['void minMax(int a, int b, int *mn, int *mx) {', '    // put the smaller number in *mn and the bigger one in *mx', '}'],
  sampleMain: ['int main() {', '    int lo, hi;', '    minMax(7, 3, &lo, &hi);', '    printf("%d %d\\n", lo, hi);', '    return 0;', '}'],
  tests: [
    { name: 'minMax(7, 3)', main: ['int main() {', '    int lo, hi;', '    minMax(7, 3, &lo, &hi);', '    printf("%d %d", lo, hi);', '    return 0;', '}'], expect: '3 7' },
    { name: 'minMax(2, 9)', main: ['int main() {', '    int lo, hi;', '    minMax(2, 9, &lo, &hi);', '    printf("%d %d", lo, hi);', '    return 0;', '}'], expect: '2 9' },
    { name: 'equal numbers', main: ['int main() {', '    int lo, hi;', '    minMax(4, 4, &lo, &hi);', '    printf("%d %d", lo, hi);', '    return 0;', '}'], expect: '4 4', hidden: true },
    { name: 'negative numbers', main: ['int main() {', '    int lo, hi;', '    minMax(-5, -12, &lo, &hi);', '    printf("%d %d", lo, hi);', '    return 0;', '}'], expect: '-12 -5', hidden: true },
  ],
  hints: ['mn and mx hold ADDRESSES of the caller’s boxes. Write into them with *mn = … and *mx = …', 'if (a < b) { *mn = a; *mx = b; }', 'else { *mn = b; *mx = a; }'],
  solution: ['void minMax(int a, int b, int *mn, int *mx) {', '    if (a < b) {', '        *mn = a;', '        *mx = b;', '    } else {', '        *mn = b;', '        *mx = a;', '    }', '}'],
};

const PREDICT: PredictLevel[] = [
  { code: ['int x = 4;', 'int *p = &x;', '*p = *p * 3;', 'printf("%d", x);'], output: '12', explain: '*p is x: 4 × 3 = 12.' },
  { code: ['int a = 1, b = 2;', 'int *p = &a;', 'p = &b;', '*p = 9;', 'printf("%d %d", a, b);'], output: '1 9', explain: 'p was moved to b before writing.' },
  { code: ['int x = 5;', 'int *p = &x, *q = p;', '*q = 0;', 'printf("%d", *p);'], output: '0', explain: 'p and q both point to x.' },
];

const BUGS: Bug[] = [
  {
    code: ['int *p;', '*p = 10;'],
    question: 'This crashes. Why?',
    options: ['p holds garbage: it points nowhere valid', 'int can’t be 10', 'Missing &', 'Nothing wrong'],
    answer: 0,
    fix: ['int x;', 'int *p = &x;', '*p = 10;'],
    explain: 'An uninitialised pointer is a WILD pointer. Give it an address before using *p.',
  },
  {
    code: ['void addOne(int *n) {', '    n = n + 1;', '}'],
    question: 'addOne(&x) does not change x. Why?',
    options: ['It moves the pointer instead of changing the value: use *n = *n + 1', 'Use &n', 'Return n', 'Nothing wrong'],
    answer: 0,
    fix: ['void addOne(int *n) {', '    *n = *n + 1;', '}'],
    explain: 'Without *, you change the address in n, not the box it points to.',
  },
  {
    code: ['int n;', 'scanf("%d", n);'],
    options: ['scanf needs the address: &n', 'Use %f', 'n must be 0 first', 'Nothing wrong'],
    answer: 0,
    fix: ['int n;', 'scanf("%d", &n);'],
    explain: 'scanf writes into your box, so it needs its address.',
  },
];

const FLASH: Flashcard[] = [
  { front: 'What is an address?', back: 'The location (house number) of a box in memory, e.g. 0x100' },
  { front: '&x means…', back: 'The address of x' },
  { front: 'int *p; means…', back: 'p is a pointer that can hold the address of an int' },
  { front: '*p means…', back: 'The box p points to (its value)' },
  { front: 'Why does swap need pointers?', back: 'Functions get copies; with addresses they can change the caller’s real boxes' },
  { front: 'Wild pointer?', back: 'A pointer never given an address (garbage). Never use *p on it' },
  { front: 'Printing an address?', back: 'printf("%p", p)' },
];

export function PointerBasics({ complete }: LessonContentProps) {
  return (
    <>
      <Section eyebrow="Start here" title="The easy version first">
        <StoryMode id="ptr-basics" panels={STORY} />
        <Formula
          label="Pointer basics"
          code="int *p = &x;      *p = 20;"
          parts={[
            { text: 'int *p', explain: 'p can hold an address of an int', color: '#c9a7ff' },
            { text: '&x', explain: 'the address of x', color: '#7cb7ff' },
            { text: '*p', explain: 'the box p points to', color: '#8fe3b4' },
          ]}
        />
      </Section>

      <Section eyebrow="Watch it" title="Addresses, & and * as arrows">
        <AddressScene />
      </Section>

      <Section eyebrow="Be the algorithm" title="Follow the arrows">
        <AlgoGame id="ptr-basics" title="What does each line do?" steps={pointerBasicsSteps()} finish="You can read pointer code: & gives an address, * follows the arrow." />
      </Section>

      <Section eyebrow="See it in a real program" title="A pointer to x">
        <MemRunner id="ptr-basics" file="pointer.c" goal="Make a pointer to x, read x through it, and change x through it." lines={BASICS} />
        <Callout kind="tip">Real addresses look like 0x7ffd5e8c and change every run. We use small, simple addresses so you can follow them.</Callout>
      </Section>

      <Section eyebrow="Watch it" title="The swap that finally works">
        <SwapScene />
        <MemRunner id="ptr-swap" file="swap.c" goal="swap() gets the addresses of x and y, so it can change them." lines={SWAP} />
      </Section>

      <Section eyebrow="Trace it" title="Two pointers, step by step">
        <MemTrace lines={TWO} watch={['a', 'b', 'p', 'q']} note="Pointer columns show the address and the box it points to. After p = q, both point to b." />
      </Section>

      <Section eyebrow="Code it yourself" title="Two answers from one function">
        <CodeLab mem id="ptr-minmax" title="minMax" task={<>A function can only <b>return</b> one value. Write <code>minMax(a, b, mn, mx)</code> that gives back TWO answers through pointers: the smaller number in <code>*mn</code> and the bigger in <code>*mx</code>.</>} {...LAB} />
      </Section>

      <Section eyebrow="Guided practice" title="Complete the program">
        <FillBlanks
          id="ptr-basics"
          task={<>Make p point to n, then double n using only p.</>}
          lines={[
            ['int n = 6;'],
            ['int ', { id: 'b1', options: ['*p', 'p', '&p', '**p'], answer: '*p', hint: 'Declare a pointer.' }, ' = ', { id: 'b2', options: ['&n', 'n', '*n', 'p'], answer: '&n', hint: 'The address of n.' }, ';'],
            [{ id: 'b3', options: ['*p', 'p', '&p', 'n'], answer: '*p', hint: 'The box p points to.' }, ' = *p * 2;'],
            ['printf("%d", n);'],
          ]}
          output={'12'}
        />
      </Section>

      <Section eyebrow="Think like the computer" title="Predict the output">
        <PredictOutput id="ptr-basics" levels={PREDICT} />
      </Section>

      <Section eyebrow="Debugging" title="Bug hunt">
        <BugHunt id="ptr-basics" bugs={BUGS} />
      </Section>

      <Section eyebrow="Remember it" title="Flashcards">
        <FlashCards id="ptr-basics" cards={FLASH} />
      </Section>

      <Section eyebrow="Revise in 30 seconds" title="Cheat sheet and common doubts">
        <CheatSheet
          title="Pointers"
          rows={[
            { left: 'Declare', right: 'int *p;' },
            { left: 'Address of', right: '&x' },
            { left: 'Point to x', right: 'p = &x;' },
            { left: 'Read / write through p', right: '*p   /   *p = 5;' },
            { left: 'Print address', right: 'printf("%p", p);' },
            { left: 'Change caller’s variable', right: 'f(&x)  with  void f(int *p)' },
          ]}
          trick={
            <>
              <b>"& takes you to the address, * takes you into the box".</b>
            </>
          }
        />
        <Doubts
          items={[
            { q: 'Why is * used in two ways?', a: <p>In a declaration (int *p) it means "p is a pointer". In an expression (*p = 5) it means "the box p points to". Same symbol, two jobs.</p> },
            { q: 'How big is a pointer?', a: <p>On today’s 64-bit computers, 8 bytes, whatever it points to (int *, char *, struct node *). The type tells C how to read the box at the end of the arrow.</p> },
            { q: 'Can I print an address with %d?', a: <p>Use %p. %d may cut a big address and gives compiler warnings.</p> },
            { q: 'What is NULL?', a: <p>A special address (0) that means "points to nothing". It is the safe starting value for a pointer: int *p = NULL;</p> },
          ]}
        />
      </Section>

      <Quiz
        onComplete={complete}
        questions={[
          { q: 'int x = 7; int *p = &x; What is *p?', options: ['7', 'the address of x', 'the address of p', 'garbage'], answer: 0, explain: '*p is the box p points to: x.' },
          { q: '&x gives…', options: ['the value of x', 'the address of x', 'a copy of x', 'x squared'], answer: 1, explain: '& is "address of".' },
          { q: 'Why does swap(int *a, int *b) work?', options: ['It returns two values', 'It gets addresses, so it changes the real boxes', 'It uses globals', 'C copies back automatically'], answer: 1, explain: 'Through the addresses it writes into main’s x and y.' },
          { q: 'int *p; *p = 3; is…', options: ['fine', 'a wild pointer bug', 'a syntax error', 'the same as p = 3'], answer: 1, explain: 'p was never given an address.' },
        ]}
      />
    </>
  );
}
