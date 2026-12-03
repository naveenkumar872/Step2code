import { Callout, Quiz, Section } from '@/components/learn/LessonKit';
import { CheatSheet, Doubts, FillBlanks, Formula, StoryMode, type StoryPanel } from '@/components/learn/EasyKit';
import { BugHunt, FlashCards, PredictOutput, type Bug, type Flashcard, type PredictLevel } from '@/components/learn/ExtraKit';
import { BoxRow } from '@/components/learn/ArrayScenes';
import { ProgramRunner } from '@/components/learn/ProgramRunner';
import { TraceTable } from '@/components/learn/TraceTable';
import { CodeBlock } from '@/components/ui/CodeBlock';
import type { LessonContentProps } from '../../LessonPage';

const STORY: StoryPanel[] = [
  {
    mood: 'talk',
    title: 'Declaring = booking the boxes',
    text: (
      <>
        <b>int a[5];</b> books 5 int boxes in a row. Like booking 5 seats in a cinema: the seats are yours, but nobody is sitting in them yet.
      </>
    ),
    visual: <BoxRow vals={[null, null, null, null, null]} state={{ 0: 'garbage', 1: 'garbage', 2: 'garbage', 3: 'garbage', 4: 'garbage' }} />,
  },
  {
    mood: 'sad',
    title: 'Empty boxes hold garbage',
    text: (
      <>
        Without values, the boxes contain <b>garbage</b>: leftover numbers from whatever used that memory before. Never read a box before you put a value
        in it.
      </>
    ),
  },
  {
    mood: 'happy',
    title: 'Fill them at the start with { }',
    text: (
      <>
        <b>int a[5] = {'{'}10, 20, 30, 40, 50{'}'};</b> creates the boxes AND fills them, left to right. This is called <b>initialising</b>.
      </>
    ),
    visual: <BoxRow vals={[10, 20, 30, 40, 50]} state={{ 0: 'done', 1: 'done', 2: 'done', 3: 'done', 4: 'done' }} />,
  },
  {
    mood: 'think',
    title: 'Short list? The rest become 0',
    text: (
      <>
        <b>int a[5] = {'{'}7, 3{'}'};</b> fills a[0] = 7, a[1] = 3, and sets the other boxes to <b>0</b>. So <b>{'{'}0{'}'}</b> is the quick way to make every
        box 0.
      </>
    ),
    visual: <BoxRow vals={[7, 3, 0, 0, 0]} state={{ 0: 'done', 1: 'done', 2: 'dim', 3: 'dim', 4: 'dim' }} />,
  },
  {
    mood: 'work',
    title: 'Or let C count for you',
    text: (
      <>
        <b>int a[] = {'{'}4, 8, 15{'}'};</b> with empty brackets: C counts the list and makes exactly 3 boxes.
      </>
    ),
  },
  {
    mood: 'celebrate',
    title: 'Four ways to start an array',
    text: <>Empty (garbage), full list, short list (rest 0), or no size (C counts). Let's run all four.</>,
  },
];

const GARBAGE = ['#include <stdio.h>', '', 'int main() {', '    int a[4];', '    printf("%d %d\\n", a[0], a[1]);', '    a[0] = 5;', '    printf("%d\\n", a[0]);', '    return 0;', '}'];

const PARTIAL = [
  '#include <stdio.h>',
  '',
  'int main() {',
  '    int a[5] = {7, 3};',
  '    for (int i = 0; i < 5; i++) {',
  '        printf("a[%d] = %d\\n", i, a[i]);',
  '    }',
  '    return 0;',
  '}',
];

const INFER = [
  '#include <stdio.h>',
  '',
  'int main() {',
  '    float price[] = {12.5, 20, 7.25};',
  '    int n = sizeof(price) / sizeof(price[0]);',
  '    printf("%d prices\\n", n);',
  '    printf("Last: %.2f\\n", price[n - 1]);',
  '    return 0;',
  '}',
];

const SQUARES = [
  '#include <stdio.h>',
  '',
  'int main() {',
  '    int sq[6];',
  '    for (int i = 0; i < 6; i++) {',
  '        sq[i] = i * i;',
  '    }',
  '    printf("%d %d\\n", sq[3], sq[5]);',
  '    return 0;',
  '}',
];

const PREDICT: PredictLevel[] = [
  { code: ['int a[4] = {9, 8};', 'printf("%d %d", a[1], a[3]);'], output: '8 0', explain: 'The short list fills the rest with 0.' },
  { code: ['int a[] = {2, 4, 6, 8, 10};', 'printf("%d", sizeof(a) / sizeof(a[0]));'], output: '5', explain: 'C counted 5 values.' },
  { code: ['int z[3] = {0};', 'printf("%d%d%d", z[0], z[1], z[2]);'], output: '000', explain: '{0} makes every box 0.' },
  { code: ['int a[5];', 'for (int i = 0; i < 5; i++)', '    a[i] = 10 * i;', 'printf("%d", a[4]);'], output: '40', explain: 'A loop can fill the boxes: 0 10 20 30 40.' },
];

const BUGS: Bug[] = [
  {
    code: ['int a[3] = {1, 2, 3, 4};'],
    options: ['Too many values for 3 boxes', 'Use ( ) not { }', 'Missing size', 'Nothing wrong'],
    answer: 0,
    fix: ['int a[4] = {1, 2, 3, 4};'],
    explain: 'The list cannot be longer than the size.',
  },
  {
    code: ['int a[];'],
    options: ['Give a size or a list so C knows how many boxes', 'Use int a()', 'Use a[0]', 'Nothing wrong'],
    answer: 0,
    fix: ['int a[10];'],
    explain: 'Empty brackets only work with a list: int a[] = {1, 2};',
  },
  {
    code: ['int total[5];', 'for (int i = 0; i < 5; i++)', '    total[i] += 10;'],
    question: 'The totals come out as huge strange numbers. Why?',
    options: ['The boxes start with garbage; use int total[5] = {0};', 'Use = instead of +=', 'i must start at 1', 'Use float'],
    answer: 0,
    fix: ['int total[5] = {0};', 'for (int i = 0; i < 5; i++)', '    total[i] += 10;'],
    explain: '+= adds to whatever is already there. Start counters and totals at 0.',
  },
  {
    code: ['int a[5];', 'a = {1, 2, 3, 4, 5};'],
    options: ['A { } list only works when the array is created', 'Use a[] =', 'Missing ;', 'Use a[5] ='],
    answer: 0,
    fix: ['int a[5] = {1, 2, 3, 4, 5};'],
    explain: 'After creation, fill boxes one by one (a[0] = 1; …) or with a loop.',
  },
];

const FLASH: Flashcard[] = [
  { front: <code>int a[5];</code>, back: '5 boxes, all garbage' },
  { front: <code>int a[5] = {'{1, 2, 3, 4, 5}'};</code>, back: 'All 5 boxes filled' },
  { front: <code>int a[5] = {'{1, 2}'};</code>, back: '1, 2, then 0, 0, 0' },
  { front: <code>int a[5] = {'{0}'};</code>, back: 'All boxes 0' },
  { front: <code>int a[] = {'{4, 5, 6}'};</code>, back: 'C makes exactly 3 boxes' },
  { front: 'Can you assign a whole list later?', back: 'No: a = {…} is an error. Fill box by box.' },
  { front: 'What is initialising?', back: 'Giving values at the moment of creation' },
];

export function DeclareInit({ complete }: LessonContentProps) {
  return (
    <>
      <Section eyebrow="Start here" title="The easy version first">
        <StoryMode id="declare-init" panels={STORY} />
        <Formula
          label="The pattern"
          code="type name[size] = { v0, v1, v2, … };"
          parts={[
            { text: 'type name[size]', explain: 'book the boxes', color: '#7cb7ff' },
            { text: '= { … }', explain: 'optional: fill them now', color: '#8fe3b4' },
            { text: 'v0, v1 …', explain: 'go into a[0], a[1] … in order', color: '#ffd98f' },
          ]}
        />
      </Section>

      <Section eyebrow="Way 1" title="No values: garbage">
        <ProgramRunner id="arr-garbage" file="garbage.c" goal="Read boxes before filling them. What do you get?" lines={GARBAGE} />
        <Callout kind="mistake">Garbage changes from run to run. If your output has strange huge numbers, look for a box you forgot to fill.</Callout>
      </Section>

      <Section eyebrow="Way 2 and 3" title="A short list fills the rest with 0">
        <ProgramRunner id="arr-partial" file="partial.c" goal="Only 2 values for 5 boxes." lines={PARTIAL} />
        <TraceTable id="arr-partial" lines={PARTIAL} loopLine={4} watch={['i', 'a']} />
      </Section>

      <Section eyebrow="Way 4" title="Let C count the boxes">
        <ProgramRunner id="arr-infer" file="prices.c" goal="Empty [ ]: the list decides the size." lines={INFER} />
      </Section>

      <Section eyebrow="Side by side" title="All four, at a glance">
        <div className="grid-2" style={{ gap: 12 }}>
          <CodeBlock lang="c" title="declare" lines={['int a[5];          // ? ? ? ? ?', 'int b[5] = {1,2,3,4,5}; // 1 2 3 4 5']} />
          <CodeBlock lang="c" title="initialise" lines={['int c[5] = {7, 3};  // 7 3 0 0 0', 'int d[] = {4, 8};   // 4 8  (size 2)']} />
        </div>
      </Section>

      <Section eyebrow="Trace it" title="Fill an array with a loop">
        <p>Often the values follow a rule. Then a loop fills the boxes: sq[i] = i × i.</p>
        <ProgramRunner id="arr-squares" file="squares.c" goal="Fill 6 boxes with square numbers." lines={SQUARES} />
        <TraceTable id="arr-squares" lines={SQUARES} loopLine={4} watch={['i', 'sq']} note="? means garbage. Each round replaces one ? with a real value." />
      </Section>

      <Section eyebrow="Guided practice" title="Complete the program">
        <FillBlanks
          id="declare-init"
          task={<>Make an array of 4 counters, all starting at 0, then add 1 to the third counter.</>}
          lines={[
            ['int count[4] = ', { id: 'd1', options: ['{0}', '0', '[0]', '(0)'], answer: '{0}', hint: 'A list with one 0 makes every box 0.' }, ';'],
            ['count', { id: 'd2', options: ['[2]', '[3]', '[1]', '(2)'], answer: '[2]', hint: 'Third box = index 2.' }, '++;'],
            ['printf("%d %d %d %d", count[0], count[1], count[2], count[3]);'],
          ]}
          output={'0 0 1 0'}
        />
      </Section>

      <Section eyebrow="Think like the computer" title="Predict the output">
        <PredictOutput id="declare-init" levels={PREDICT} />
      </Section>

      <Section eyebrow="Debugging" title="Bug hunt">
        <BugHunt id="declare-init" bugs={BUGS} />
      </Section>

      <Section eyebrow="Remember it" title="Flashcards">
        <FlashCards id="declare-init" cards={FLASH} />
      </Section>

      <Section eyebrow="Revise in 30 seconds" title="Cheat sheet and common doubts">
        <CheatSheet
          title="Creating arrays"
          rows={[
            { left: <code>int a[5];</code>, right: 'Garbage in every box' },
            { left: <code>= {'{1, 2, 3, 4, 5}'}</code>, right: 'Fill every box' },
            { left: <code>= {'{7, 3}'}</code>, right: 'Rest become 0' },
            { left: <code>= {'{0}'}</code>, right: 'All zeros' },
            { left: <code>a[] = {'{…}'}</code>, right: 'Size = list length' },
            { left: 'Later', right: 'Fill box by box or with a loop' },
          ]}
          trick={
            <>
              <b>"Counters and totals start at {'{0}'}"</b>. Do it every time.
            </>
          }
        />
        <Doubts
          items={[
            { q: 'Can the size be a variable, like int a[n]?', a: <p>Modern C (C99) allows it after you know n, but many lab compilers and exams expect a fixed size. Safe habit: <code>int a[100];</code> and use the first n boxes.</p> },
            { q: 'What is #define N 50?', a: <p>A named constant: <code>#define N 50</code> then <code>int a[N];</code>. Change the size in one place.</p> },
            { q: 'Does {0} work with float arrays too?', a: <p>Yes, every box becomes 0.0.</p> },
          ]}
        />
      </Section>

      <Quiz
        onComplete={complete}
        questions={[
          { q: 'int a[4] = {6}; What is a[2]?', options: ['6', '0', 'Garbage', 'Error'], answer: 1, explain: 'Missing values become 0.' },
          { q: 'int a[] = {1, 1, 2, 3, 5}; How many boxes?', options: ['0', '4', '5', 'Error'], answer: 2, explain: 'C counts the list.' },
          { q: 'int a[3]; What is in a[0]?', options: ['0', 'Garbage', '3', 'Error'], answer: 1, explain: 'No list, no values.' },
          { q: 'Which is an error?', options: ['int a[3] = {1};', 'int a[] = {1, 2};', 'int a[2] = {1, 2, 3};', 'int a[5];'], answer: 2, explain: 'Too many values.' },
        ]}
      />
    </>
  );
}
