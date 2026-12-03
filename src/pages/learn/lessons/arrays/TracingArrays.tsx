import { Callout, Quiz, Section, TryIt } from '@/components/learn/LessonKit';
import { CheatSheet, Doubts, FillBlanks, Formula, StoryMode, type StoryPanel } from '@/components/learn/EasyKit';
import { BugHunt, FlashCards, PredictOutput, type Bug, type Flashcard, type PredictLevel } from '@/components/learn/ExtraKit';
import { BoxRow, IndexScene } from '@/components/learn/ArrayScenes';
import { ProgramRunner } from '@/components/learn/ProgramRunner';
import { TraceQuiz, TraceTable } from '@/components/learn/TraceTable';
import type { LessonContentProps } from '../../LessonPage';

const STORY: StoryPanel[] = [
  {
    mood: 'talk',
    title: 'Draw the boxes, not just the numbers',
    text: (
      <>
        Tracing an array program is like tracing a loop, with one extra column: the <b>whole array</b>. Write all the boxes in every row, and change
        only the box the code writes to.
      </>
    ),
    visual: <BoxRow vals={[2, 4, 6, 8, 10]} />,
  },
  {
    mood: 'think',
    title: 'First, work out the index',
    text: (
      <>
        In <b>a[i + 1] = a[i] * 2</b>, first find the numbers: if i = 1, it is <b>a[2] = a[1] * 2</b>. Then read a[1], multiply, and write into a[2].
      </>
    ),
  },
  {
    mood: 'work',
    title: 'Try it: index or out of bounds?',
    text: <>Before reading a box, always check: is the index between 0 and size − 1? Try the out-of-bounds indexes.</>,
    visual: <IndexScene />,
  },
  {
    mood: 'happy',
    title: 'Watch out: a box can change mid-loop',
    text: (
      <>
        If round 2 changes a[1], then round 3 reads the <b>new</b> a[1], not the old one. That's why we rewrite the array in every row of the table.
      </>
    ),
  },
  {
    mood: 'sad',
    title: 'The <= trap',
    text: (
      <>
        <b>for (i = 0; i &lt;= n; i++)</b> goes one box too far. It's the most common array bug in exams. Check the last row of your trace: is the index
        still inside?
      </>
    ),
  },
  {
    mood: 'celebrate',
    title: 'Trace, then trust',
    text: <>Once your table matches the program's output, you truly understand it. Let's practise.</>,
  },
];

const PREFIX = [
  '#include <stdio.h>',
  '',
  'int main() {',
  '    int a[5] = {2, 4, 6, 8, 10};',
  '    for (int i = 1; i < 5; i++) {',
  '        a[i] = a[i] + a[i - 1];',
  '    }',
  '    printf("%d %d %d %d %d\\n", a[0], a[1], a[2], a[3], a[4]);',
  '    return 0;',
  '}',
];

const ROTATE = [
  '#include <stdio.h>',
  '',
  'int main() {',
  '    int a[5] = {1, 2, 3, 4, 5};',
  '    int first = a[0];',
  '    for (int i = 0; i < 4; i++) {',
  '        a[i] = a[i + 1];',
  '    }',
  '    a[4] = first;',
  '    printf("%d %d %d %d %d\\n", a[0], a[1], a[2], a[3], a[4]);',
  '    return 0;',
  '}',
];

const OOB = [
  '#include <stdio.h>',
  '',
  'int main() {',
  '    int a[3] = {5, 6, 7};',
  '    int sum = 0;',
  '    for (int i = 0; i <= 3; i++) {',
  '        sum += a[i];',
  '    }',
  '    printf("sum = %d\\n", sum);',
  '    return 0;',
  '}',
];

const Q1 = ['#include <stdio.h>', '', 'int main() {', '    int a[4] = {3, 1, 4, 1};', '    int s = 0;', '    for (int i = 0; i < 4; i++) {', '        s = s * 10 + a[i];', '    }', '    printf("%d\\n", s);', '    return 0;', '}'];

const Q2 = ['#include <stdio.h>', '', 'int main() {', '    int a[5] = {5, 1, 7, 2, 9};', '    int c = 0;', '    for (int i = 0; i < 5; i++) {', '        if (a[i] > 4) c++;', '    }', '    printf("%d\\n", c);', '    return 0;', '}'];

const PREDICT: PredictLevel[] = [
  { code: ['int a[4] = {1, 2, 3, 4};', 'for (int i = 1; i < 4; i++)', '    a[i] = a[i - 1] * 2;', 'printf("%d", a[3]);'], output: '8', explain: 'a becomes 1 2 4 8: each box uses the NEW value before it.' },
  { code: ['int a[4] = {1, 2, 3, 4};', 'for (int i = 0; i < 3; i++)', '    a[i] = a[i + 1];', 'printf("%d %d", a[0], a[3]);'], output: '2 4', explain: 'Everything shifts left: 2 3 4 4.' },
  { code: ['int a[3] = {4, 5, 6};', 'int i = 0;', 'a[i++] = 9;', 'printf("%d %d", a[0], i);'], output: '9 1', explain: 'a[i++] writes into a[0], then i becomes 1.' },
  { code: ['int a[5] = {0};', 'for (int i = 0; i < 5; i++)', '    a[i] = 5 - i;', 'printf("%d %d", a[0], a[4]);'], output: '5 1', explain: 'a = 5 4 3 2 1.' },
];

const BUGS: Bug[] = [
  {
    code: ['int a[3] = {5, 6, 7};', 'for (int i = 0; i <= 3; i++)', '    sum += a[i];'],
    options: ['i <= 3 reads a[3], outside the array', 'sum must start at 1', 'Use i++ first', 'Missing braces'],
    answer: 0,
    fix: ['for (int i = 0; i < 3; i++)', '    sum += a[i];'],
    explain: 'The trace shows it: the last round uses i = 3, but the last box is a[2].',
  },
  {
    code: ['int a[5] = {1, 2, 3, 4, 5};', '// shift RIGHT by one', 'for (int i = 0; i < 4; i++)', '    a[i + 1] = a[i];'],
    question: 'Result is 1 1 1 1 1 instead of 1 1 2 3 4. Why?',
    options: ['Going left-to-right copies a[0] into every box; go from the END instead', 'Use i <= 4', 'Use a[i - 1]', 'Start at i = 1'],
    answer: 0,
    fix: ['for (int i = 3; i >= 0; i--)', '    a[i + 1] = a[i];'],
    explain: 'Round 1 overwrites a[1] before round 2 reads it. Shifting right must start from the end.',
  },
];

const FLASH: Flashcard[] = [
  { front: 'Extra column when tracing arrays?', back: 'The whole array, rewritten every row' },
  { front: 'First step for a[i + 1]?', back: 'Work out the index number using i' },
  { front: 'Does a box change affect later rounds?', back: 'Yes, later rounds read the NEW value' },
  { front: 'Last valid index of a[n]?', back: 'n − 1' },
  { front: 'Shift right safely?', back: 'Loop from the END down to the start' },
  { front: 'How to spot out of bounds in a trace?', back: 'Check the index in the last round' },
];

export function TracingArrays({ complete }: LessonContentProps) {
  return (
    <>
      <Section eyebrow="Start here" title="The easy version first">
        <StoryMode id="tracing-arrays" panels={STORY} />
        <Formula
          label="Tracing a line"
          code="a[i + 1] = a[i] * 2;"
          parts={[
            { text: 'a[i + 1]', explain: '1. work out the index, e.g. a[2]', color: '#ff9e6b' },
            { text: 'a[i]', explain: '2. read that box', color: '#ffd98f' },
            { text: '* 2', explain: '3. calculate, then store', color: '#8fe3b4' },
          ]}
        />
      </Section>

      <Section eyebrow="Watch me trace" title="Running total: each box adds the one before it">
        <ProgramRunner id="arr-prefix" file="running.c" goal="Turn 2 4 6 8 10 into running totals." lines={PREFIX} />
        <TraceTable id="arr-prefix" lines={PREFIX} loopLine={4} watch={['i', 'a']} note="Round 2 uses the NEW a[1] (6) that round 1 just wrote. That's why the totals keep growing." />
      </Section>

      <Section eyebrow="Trace with a helper variable" title="Rotate left by one">
        <p>
          Save a[0] first, slide everything left, then put the saved value at the end. Without <code>first</code>, the value 1 would be lost.
        </p>
        <ProgramRunner id="arr-rotate" file="rotate.c" goal="1 2 3 4 5 becomes 2 3 4 5 1." lines={ROTATE} />
        <TraceTable id="arr-rotate" lines={ROTATE} loopLine={5} watch={['i', 'a', 'first']} />
      </Section>

      <Section eyebrow="Catch the bug" title="What a trace shows about i <= n">
        <ProgramRunner id="arr-oob" file="oob.c" goal="This program has an out-of-bounds bug. Run it to the end." lines={OOB} />
        <TraceTable id="arr-oob" lines={OOB} loopLine={5} watch={['i', 'sum']} note="The 4th row has i = 3 and the condition is TRUE, so the body reads a[3]. There is no a[3]!" />
        <Callout kind="mistake">Real C would just add a random number and print a wrong sum. Our simulator stops and tells you, so you learn to spot it.</Callout>
      </Section>

      <Section eyebrow="Your turn" title="Fill the trace tables yourself">
        <TryIt title="Trace 1: digits into a number" hint="s = s × 10 + a[i]. i goes 0, 1, 2, 3.">
          <TraceQuiz id="arr-q1" lines={Q1} loopLine={5} watch={['i', 's']} task="Fill i, s and T/F at every check." />
        </TryIt>
        <TryIt title="Trace 2: count boxes bigger than 4" hint="c only grows when a[i] > 4.">
          <TraceQuiz id="arr-q2" lines={Q2} loopLine={5} watch={['i', 'c']} task="Fill i, c and T/F at every check." />
        </TryIt>
      </Section>

      <Section eyebrow="Guided practice" title="Complete the trace">
        <FillBlanks
          id="tracing-arrays"
          task={<>int a[4] = {'{1, 1, 1, 1}'}; for (i = 1; i &lt; 4; i++) a[i] = a[i − 1] + a[i]; What is a after each round?</>}
          lines={[
            ['start:    1 1 1 1'],
            ['i = 1:    1 ', { id: 't1', options: ['2', '1', '3'], answer: '2', hint: 'a[1] = a[0] + a[1] = 1 + 1' }, ' 1 1'],
            ['i = 2:    1 2 ', { id: 't2', options: ['3', '2', '4'], answer: '3', hint: 'a[2] = a[1] + a[2] = 2 + 1' }, ' 1'],
            ['i = 3:    1 2 3 ', { id: 't3', options: ['4', '3', '2'], answer: '4', hint: 'a[3] = 3 + 1' }],
          ]}
          output={'1 2 3 4'}
        />
      </Section>

      <Section eyebrow="Think like the computer" title="Predict the output">
        <PredictOutput id="tracing-arrays" levels={PREDICT} />
      </Section>

      <Section eyebrow="Debugging" title="Bug hunt">
        <BugHunt id="tracing-arrays" bugs={BUGS} />
      </Section>

      <Section eyebrow="Remember it" title="Flashcards">
        <FlashCards id="tracing-arrays" cards={FLASH} />
      </Section>

      <Section eyebrow="Revise in 30 seconds" title="Cheat sheet and common doubts">
        <CheatSheet
          title="Tracing arrays"
          rows={[
            { left: 'Columns', right: 'i, the whole array, other variables' },
            { left: 'Each row', right: 'Copy the array, change only the written box' },
            { left: 'a[expr]', right: 'Work out expr first' },
            { left: 'Order matters', right: 'Later rounds see new values' },
            { left: 'Last round', right: 'Is the index still < size?' },
            { left: 'Shift right', right: 'Go from the end' },
          ]}
          trick={
            <>
              <b>"Index first, then value".</b>
            </>
          }
        />
        <Doubts
          items={[
            { q: 'The array is 100 boxes. Do I write all of them?', a: <p>Only the boxes the loop touches. Write "…" for the rest.</p> },
            { q: 'Why did the real program print a wrong sum and not crash?', a: <p>C read whatever was in memory after the array. Sometimes it crashes, sometimes it prints garbage. Both are bugs.</p> },
            { q: 'What is a[i++]?', a: <p>Use box i, then increase i. Handy, but trace it carefully: the index is the OLD i.</p> },
          ]}
        />
      </Section>

      <Quiz
        onComplete={complete}
        questions={[
          { q: 'int a[3] = {1, 2, 3}; for (i = 1; i < 3; i++) a[i] = a[i - 1]; Final a?', options: ['1 2 3', '1 1 1', '1 1 2', '2 3 3'], answer: 1, explain: 'a[1] = 1, then a[2] = a[1] = 1.' },
          { q: 'Which loop is out of bounds for int a[4]?', options: ['i = 0; i < 4', 'i = 3; i >= 0', 'i = 0; i <= 4', 'i = 1; i < 4'], answer: 2, explain: 'i = 4 is outside.' },
          { q: 'When tracing a[i + 1] = 5 with i = 2, which box changes?', options: ['a[2]', 'a[3]', 'a[1]', 'a[5]'], answer: 1, explain: 'Index i + 1 = 3.' },
          { q: 'To shift right without losing values, loop…', options: ['from the start', 'from the end', 'twice', 'it is impossible'], answer: 1, explain: 'Copy into the empty end first.' },
        ]}
      />
    </>
  );
}
