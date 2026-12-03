import { Callout, Quiz, Section, TryIt } from '@/components/learn/LessonKit';
import { CheatSheet, Doubts, FillBlanks, Formula, StoryMode, type StoryPanel } from '@/components/learn/EasyKit';
import { BugHunt, FlashCards, PredictOutput, type Bug, type Flashcard, type PredictLevel } from '@/components/learn/ExtraKit';
import { AlgoGame, bigOSteps } from '@/components/learn/DsaGames';
import { BigODoubling, BigOWatch } from '@/components/learn/BigOGrowth';
import { CodeLab } from '@/components/learn/CodeLab';
import { ProgramRunner } from '@/components/learn/ProgramRunner';
import { TraceTable } from '@/components/learn/TraceTable';
import { CodeBlock } from '@/components/ui/CodeBlock';
import type { LessonContentProps } from '../../LessonPage';

const STORY: StoryPanel[] = [
  {
    mood: 'talk',
    title: "Don't time it, count it",
    text: (
      <>
        Seconds depend on the computer. Instead, we count <b>how many steps</b> an algorithm takes for <b>n</b> items, and ask: what happens when n gets
        10 times bigger? That's <b>time complexity</b>.
      </>
    ),
  },
  {
    mood: 'think',
    title: 'Big-O = how it grows',
    text: (
      <>
        <b>O(1)</b>: same steps for any n. <b>O(n)</b>: double n → double the steps. <b>O(n²)</b>: double n → 4× the steps. <b>O(log n)</b>: double n → just one
        more step!
      </>
    ),
  },
  {
    mood: 'work',
    title: 'Try it: watch them grow',
    text: <>Press Play: each step doubles n. O(1) stays 1, O(log n) goes up by one, O(n) doubles, and O(n²) becomes 4 times bigger.</>,
    visual: <BigODoubling />,
  },
  {
    mood: 'happy',
    title: 'Read Big-O from the loops',
    text: (
      <>
        No loop → O(1). One loop to n → O(n). A loop inside a loop → O(n²). A loop that halves n each time → O(log n). Two loops one after the other → still
        O(n).
      </>
    ),
  },
  {
    mood: 'sad',
    title: 'Drop the small stuff',
    text: <>3n + 5 steps is O(n). n² + n is O(n²). Only the fastest-growing part matters when n is big; constants are ignored.</>,
  },
  {
    mood: 'celebrate',
    title: 'Space complexity too',
    text: <>The same idea for memory: an extra array of n boxes is O(n) space; a few variables is O(1) space.</>,
  },
];

const COUNT = [
  '#include <stdio.h>',
  '',
  'int main() {',
  '    int n, one = 0, lin = 0, quad = 0, lg = 0;',
  '    scanf("%d", &n);',
  '    one++;',
  '    for (int i = 0; i < n; i++) lin++;',
  '    for (int i = 0; i < n; i++)',
  '        for (int j = 0; j < n; j++) quad++;',
  '    for (int k = n; k > 1; k = k / 2) lg++;',
  '    printf("n = %d: O(1) %d, O(n) %d, O(n^2) %d, O(log n) %d\\n", n, one, lin, quad, lg);',
  '    return 0;',
  '}',
];

const HALF = [
  '#include <stdio.h>',
  '',
  'int main() {',
  '    int n = 64, steps = 0;',
  '    while (n > 1) {',
  '        n = n / 2;',
  '        steps++;',
  '    }',
  '    printf("64 can be halved %d times\\n", steps);',
  '    return 0;',
  '}',
];

const GAME = bigOSteps([
  { code: 'x = a[5] * 2;', answer: 'O(1)', why: 'No loop: one step, whatever n is.' },
  { code: 'for (i = 0; i < n; i++)\n    sum += a[i];', answer: 'O(n)', why: 'One loop, n rounds.' },
  { code: 'for (i = 0; i < n; i++)\n    for (j = 0; j < n; j++)\n        c++;', answer: 'O(n²)', why: 'n rounds × n rounds = n² steps.' },
  { code: 'while (n > 1)\n    n = n / 2;', answer: 'O(log n)', why: 'Halving: 1024 → 512 → … → 1 in only 10 steps.' },
  { code: 'for (i = 0; i < n; i++) s += a[i];\nfor (i = 0; i < n; i++) p *= a[i];', answer: 'O(n)', why: 'Two loops ONE AFTER the other: 2n steps, still O(n).' },
  { code: 'for (i = 0; i < 100; i++)\n    printf("hi");', answer: 'O(1)', why: 'Always 100 steps, no matter what n is: a constant.' },
  { code: 'binary search on n sorted items', answer: 'O(log n)', why: 'Each check throws away half.' },
  { code: 'bubble sort on n items', answer: 'O(n²)', why: 'A loop inside a loop over the array.' },
]);

const LAB = {
  starter: ['int halvings(int n) {', '    // how many times can n be halved (n = n / 2) until it becomes 1?', '    return 0;', '}'],
  sampleMain: ['int main() {', '    printf("%d\\n", halvings(16));', '    return 0;', '}'],
  tests: [
    { name: 'halvings(16)', main: ['int main() {', '    printf("%d", halvings(16));', '    return 0;', '}'], expect: '4' },
    { name: 'halvings(1)', main: ['int main() {', '    printf("%d", halvings(1));', '    return 0;', '}'], expect: '0' },
    { name: 'halvings(100)', main: ['int main() {', '    printf("%d", halvings(100));', '    return 0;', '}'], expect: '6', hidden: true },
    { name: 'halvings(1024)', main: ['int main() {', '    printf("%d", halvings(1024));', '    return 0;', '}'], expect: '10', hidden: true },
  ],
  hints: ['Use a counter that starts at 0.', 'Loop while n > 1: halve n and add 1 to the counter.', 'Return the counter. This is roughly log₂(n): why binary search is so fast.'],
  solution: ['int halvings(int n) {', '    int c = 0;', '    while (n > 1) {', '        n = n / 2;', '        c++;', '    }', '    return c;', '}'],
};

const PREDICT: PredictLevel[] = [
  { code: ['int c = 0;', 'for (int i = 0; i < 5; i++)', '    for (int j = 0; j < 5; j++) c++;', 'printf("%d", c);'], output: '25', explain: 'n² with n = 5.' },
  { code: ['int c = 0;', 'for (int k = 32; k > 1; k /= 2) c++;', 'printf("%d", c);'], output: '5', explain: 'log₂32 = 5.' },
  { code: ['// O(n) algorithm takes 2 seconds for n = 1000', '// about how long for n = 2000?'], output: '4 seconds', explain: 'Linear: double n, double time.' },
  { code: ['// O(n²) algorithm takes 2 seconds for n = 1000', '// about how long for n = 2000?'], output: '8 seconds', explain: 'Double n → 4× the time.' },
];

const BUGS: Bug[] = [
  {
    code: ['// "This is O(n²) because there are two loops"', 'for (i = 0; i < n; i++) sum += a[i];', 'for (i = 0; i < n; i++) cnt++;'],
    options: ['Wrong: separate loops add up (2n), so it is O(n)', 'Correct', 'It is O(log n)', 'It is O(1)'],
    answer: 0,
    fix: ['// O(n): n + n = 2n steps, constants are dropped'],
    explain: 'Only loops INSIDE loops multiply.',
  },
  {
    code: ['// "O(3n + 10)"'],
    options: ['Write it as O(n): drop constants and smaller terms', 'Keep it', 'It is O(10)', 'It is O(n³)'],
    answer: 0,
    fix: ['// O(n)'],
    explain: 'Big-O shows only how it grows for large n.',
  },
];

const FLASH: Flashcard[] = [
  { front: 'Time complexity?', back: 'How the number of steps grows as n grows' },
  { front: 'O(1)?', back: 'Constant: same steps for any n' },
  { front: 'O(n)?', back: 'Linear: one loop over the data' },
  { front: 'O(n²)?', back: 'Quadratic: a loop inside a loop' },
  { front: 'O(log n)?', back: 'Halving each step (binary search)' },
  { front: 'O(n log n)?', back: 'Good sorting: merge sort, quick sort (average)' },
  { front: 'Fastest to slowest?', back: 'O(1) < O(log n) < O(n) < O(n log n) < O(n²)' },
  { front: 'Space complexity?', back: 'How extra memory grows with n' },
];

export function BigO({ complete }: LessonContentProps) {
  return (
    <>
      <Section eyebrow="Start here" title="The easy version first">
        <StoryMode id="big-o" panels={STORY} />
        <Formula
          label="Growth order"
          code="O(1) < O(log n) < O(n) < O(n log n) < O(n²)"
          parts={[
            { text: 'O(1)', explain: 'instant', color: '#8fe3b4' },
            { text: 'O(log n)', explain: 'halving', color: '#7cb7ff' },
            { text: 'O(n)', explain: 'one loop', color: '#ffd98f' },
            { text: 'O(n²)', explain: 'loop in a loop', color: '#ff9e6b' },
          ]}
        />
      </Section>

      <Section eyebrow="Play with it" title="Count the steps in two parts">
        <TryIt title="Part 1: watch the work" hint="Pick one kind of code, press Play, and count the steps. Then switch n from 4 to 8 and play it again.">
          <BigOWatch />
        </TryIt>
        <TryIt title="Part 2: what happens when n doubles?" hint="Press Play: n goes 4 → 8 → 16 → 32. Which row stays the same, which goes up by one, which doubles, which becomes 4 times bigger?">
          <BigODoubling />
        </TryIt>
      </Section>

      <Section eyebrow="See it in a real program" title="Count the steps yourself">
        <ProgramRunner
          id="dsa-count"
          file="count.c"
          goal="Count the steps of four kinds of code for the same n."
          lines={COUNT}
          input={'8\n'}
          maxSteps={3000}
          inputPresets={[
            { label: 'n = 4', value: '4\n' },
            { label: 'n = 8', value: '8\n' },
            { label: 'n = 16', value: '16\n' },
          ]}
        />
        <Callout kind="tip">Use Skip to end with n = 4, 8 and 16. O(n) doubles, O(n²) becomes 4×, O(log n) grows by just 1.</Callout>
      </Section>

      <Section eyebrow="Trace it" title="Why halving is O(log n)">
        <TraceTable id="dsa-half" lines={HALF} loopLine={4} watch={['n', 'steps']} note="64 → 32 → 16 → 8 → 4 → 2 → 1: just 6 steps for 64 items. For a million items: about 20." />
      </Section>

      <Section eyebrow="Be the algorithm" title="Spot the Big-O">
        <AlgoGame id="dsa-bigo" title="Classify each piece of code" steps={GAME} finish="Count the nested loops, watch for halving, and ignore constants." />
      </Section>

      <Section eyebrow="Code it yourself" title="How many halvings?">
        <CodeLab
          id="dsa-halvings"
          title="halvings"
          task={
            <>
              Write <code>halvings(n)</code>: how many times can you do n = n / 2 until n becomes 1? (16 → 8 → 4 → 2 → 1 is <b>4</b>.) This number is about
              log₂(n).
            </>
          }
          {...LAB}
        />
      </Section>

      <Section eyebrow="Compare" title="Same task, different complexity">
        <div className="grid-2" style={{ gap: 12 }}>
          <CodeBlock lang="c" title="O(n): add 1 … n with a loop" lines={['int s = 0;', 'for (i = 1; i <= n; i++)', '    s += i;']} />
          <CodeBlock lang="c" title="O(1): Gauss's formula" lines={['int s = n * (n + 1) / 2;']} />
        </div>
        <p>Same answer. For n = 1,000,000 the loop does a million additions; the formula does one calculation. A better algorithm beats a faster computer.</p>
      </Section>

      <Section eyebrow="Guided practice" title="Complete the table">
        <FillBlanks
          id="big-o"
          task={<>Choose the Big-O of each piece of code.</>}
          lines={[
            ['Find the max with one loop:  ', { id: 'b1', options: ['O(n)', 'O(1)', 'O(n²)', 'O(log n)'], answer: 'O(n)', hint: 'One pass.' }],
            ['Compare every pair i, j:     ', { id: 'b2', options: ['O(n²)', 'O(n)', 'O(1)', 'O(log n)'], answer: 'O(n²)', hint: 'Loop in a loop.' }],
            ['Read a[n / 2]:               ', { id: 'b3', options: ['O(1)', 'O(n)', 'O(log n)', 'O(n²)'], answer: 'O(1)', hint: 'One step.' }],
          ]}
          output={'O(n), O(n²), O(1)'}
        />
      </Section>

      <Section eyebrow="Think like the computer" title="Predict the output">
        <PredictOutput id="big-o" levels={PREDICT} />
      </Section>

      <Section eyebrow="Debugging" title="Bug hunt">
        <BugHunt id="big-o" bugs={BUGS} />
      </Section>

      <Section eyebrow="Remember it" title="Flashcards">
        <FlashCards id="big-o" cards={FLASH} />
      </Section>

      <Section eyebrow="Revise in 30 seconds" title="Cheat sheet and common doubts">
        <CheatSheet
          title="Big-O"
          rows={[
            { left: 'No loop', right: 'O(1)' },
            { left: 'One loop to n', right: 'O(n)' },
            { left: 'Loop in a loop', right: 'O(n²)' },
            { left: 'Halving loop', right: 'O(log n)' },
            { left: 'Loops one after another', right: 'Add: still the bigger one' },
            { left: 'Constants', right: 'Drop them: O(2n) = O(n)' },
          ]}
          trick={
            <>
              <b>"Nested multiply, separate add, halving logs".</b>
            </>
          }
        />
        <Doubts
          items={[
            { q: 'Why ignore constants?', a: <p>For large n, the growth shape matters far more. 2n and 100n both grow in a straight line; n² grows much faster than either.</p> },
            { q: 'What are best, average and worst case?', a: <p>Linear search best case: the key is first (1 step). Worst: last or missing (n steps). We usually quote the worst case.</p> },
            { q: 'What is log n exactly?', a: <p>How many times you can halve n until you reach 1. log₂(1024) = 10, log₂(1,000,000) ≈ 20.</p> },
          ]}
        />
      </Section>

      <Quiz
        onComplete={complete}
        questions={[
          { q: 'A loop inside a loop, both to n, is…', options: ['O(n)', 'O(2n)', 'O(n²)', 'O(log n)'], answer: 2, explain: 'n × n.' },
          { q: 'Which grows slowest?', options: ['O(n)', 'O(log n)', 'O(n²)', 'O(n log n)'], answer: 1, explain: 'log n barely grows.' },
          { q: 'O(5n + 20) simplifies to…', options: ['O(5n)', 'O(n)', 'O(20)', 'O(n²)'], answer: 1, explain: 'Drop constants.' },
          { q: 'Doubling n for an O(n²) algorithm makes it about…', options: ['2× slower', '4× slower', 'the same', '1 step slower'], answer: 1, explain: '(2n)² = 4n².' },
        ]}
      />
    </>
  );
}
