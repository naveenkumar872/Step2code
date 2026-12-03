import { Callout, Quiz, Section, TryIt } from '@/components/learn/LessonKit';
import { CheatSheet, Doubts, FillBlanks, Formula, StoryMode, type StoryPanel } from '@/components/learn/EasyKit';
import { BugHunt, FlashCards, PredictOutput, type Bug, type Flashcard, type PredictLevel } from '@/components/learn/ExtraKit';
import { WalkScene } from '@/components/learn/ArrayScenes';
import { ProgramRunner } from '@/components/learn/ProgramRunner';
import { TraceQuiz, TraceTable } from '@/components/learn/TraceTable';
import type { LessonContentProps } from '../../LessonPage';

const STORY: StoryPanel[] = [
  {
    mood: 'talk',
    title: 'The class report card',
    text: (
      <>
        A teacher wants three things from the marks: the <b>total</b>, the <b>average</b>, and the <b>topper</b>. All three come from walking through the
        array once.
      </>
    ),
  },
  {
    mood: 'work',
    title: 'Try it: walk the array',
    text: <>Pick sum, max or min and run. The pointer i visits every box, and the result box updates as it goes.</>,
    visual: <WalkScene />,
  },
  {
    mood: 'think',
    title: 'Sum: start at 0, add every box',
    text: (
      <>
        <b>sum = 0</b>, then <b>sum += a[i]</b> for every i. Average = sum / n, but use <b>(float)sum / n</b> or you lose the decimals.
      </>
    ),
  },
  {
    mood: 'happy',
    title: 'Max: start with the first box',
    text: (
      <>
        Assume <b>max = a[0]</b>. Then for every other box: if a[i] is bigger, it becomes the new max. Min is the same with &lt;.
      </>
    ),
  },
  {
    mood: 'sad',
    title: 'Never start max at 0',
    text: <>If every mark is negative (like temperatures in Ladakh), max = 0 would be wrong. a[0] is always a real value from the array.</>,
  },
  {
    mood: 'celebrate',
    title: 'Remember where, not just what',
    text: <>Store the index too: pos = i when you find a new max. Then you can say "student 4 topped the class".</>,
  },
];

const SUMAVG = [
  '#include <stdio.h>',
  '',
  'int main() {',
  '    int a[5], sum = 0;',
  '    for (int i = 0; i < 5; i++) {',
  '        scanf("%d", &a[i]);',
  '    }',
  '    for (int i = 0; i < 5; i++) {',
  '        sum += a[i];',
  '    }',
  '    float avg = (float)sum / 5;',
  '    printf("Total = %d, Average = %.2f\\n", sum, avg);',
  '    return 0;',
  '}',
];

const MAXMIN = [
  '#include <stdio.h>',
  '',
  'int main() {',
  '    int a[6] = {67, 89, 45, 92, 38, 78};',
  '    int max = a[0], min = a[0], pos = 0;',
  '    for (int i = 1; i < 6; i++) {',
  '        if (a[i] > max) {',
  '            max = a[i];',
  '            pos = i;',
  '        }',
  '        if (a[i] < min) min = a[i];',
  '    }',
  '    printf("Topper: student %d with %d\\n", pos + 1, max);',
  '    printf("Lowest: %d\\n", min);',
  '    return 0;',
  '}',
];

const ABOVE = [
  '#include <stdio.h>',
  '',
  'int main() {',
  '    int a[6] = {67, 89, 45, 92, 38, 78};',
  '    int sum = 0, count = 0;',
  '    for (int i = 0; i < 6; i++) sum += a[i];',
  '    float avg = (float)sum / 6;',
  '    for (int i = 0; i < 6; i++) {',
  '        if (a[i] > avg) count++;',
  '    }',
  '    printf("Average %.2f, %d students above it\\n", avg, count);',
  '    return 0;',
  '}',
];

const Q = ['#include <stdio.h>', '', 'int main() {', '    int a[4] = {6, 2, 9, 4};', '    int m = a[0];', '    for (int i = 1; i < 4; i++) {', '        if (a[i] < m) m = a[i];', '    }', '    printf("%d\\n", m);', '    return 0;', '}'];

const PREDICT: PredictLevel[] = [
  { code: ['int a[4] = {2, 4, 6, 8};', 'int s = 0;', 'for (int i = 0; i < 4; i++) s += a[i];', 'printf("%d", s / 4);'], output: '5', explain: '20 / 4 = 5.' },
  { code: ['int a[3] = {5, 6, 6};', 'int s = 5 + 6 + 6;', 'printf("%d %.2f", s / 3, (float)s / 3);'], output: '5 5.67', explain: 'int division cuts decimals; the cast keeps them.' },
  { code: ['int a[5] = {-4, -9, -2, -7, -5};', 'int m = 0;', 'for (int i = 0; i < 5; i++) if (a[i] > m) m = a[i];', 'printf("%d", m);'], output: '0', explain: 'Wrong! 0 is not in the array. Start with m = a[0] to get -2.' },
  { code: ['int a[5] = {3, 9, 9, 1, 9};', 'int p = 0;', 'for (int i = 1; i < 5; i++) if (a[i] > a[p]) p = i;', 'printf("%d", p);'], output: '1', explain: '> keeps the FIRST 9. Use >= to get the last one (4).' },
];

const BUGS: Bug[] = [
  {
    code: ['int sum;', 'for (int i = 0; i < n; i++)', '    sum += a[i];'],
    options: ['sum starts with garbage: int sum = 0;', 'Use = instead of +=', 'Use i <= n', 'sum must be float'],
    answer: 0,
    fix: ['int sum = 0;', 'for (int i = 0; i < n; i++)', '    sum += a[i];'],
    explain: 'Totals must start at 0.',
  },
  {
    code: ['float avg = sum / n;   // sum = 17, n = 3'],
    question: 'avg prints 5.00 instead of 5.67. Why?',
    options: ['sum / n is int division; cast first: (float)sum / n', 'Use %d', 'avg must be double', 'Use n / sum'],
    answer: 0,
    fix: ['float avg = (float)sum / n;'],
    explain: 'Both are ints, so the decimals are cut BEFORE storing in avg.',
  },
  {
    code: ['int max = a[0];', 'for (int i = 0; i < n; i++)', '    if (a[i] > max) max = a[i];', '    pos = i;'],
    question: 'pos is always n. Why?',
    options: ['pos = i is outside the if (and the loop); use braces', 'Use >=', 'Start at i = 1', 'max must be 0'],
    answer: 0,
    fix: ['for (int i = 0; i < n; i++) {', '    if (a[i] > max) {', '        max = a[i];', '        pos = i;', '    }', '}'],
    explain: 'Without braces only one line belongs to the if.',
  },
];

const FLASH: Flashcard[] = [
  { front: 'Sum pattern?', back: <code>sum = 0; for … sum += a[i];</code> },
  { front: 'Average without losing decimals?', back: <code>(float)sum / n</code> },
  { front: 'Max pattern?', back: <code>max = a[0]; for (i = 1 …) if (a[i] &gt; max) max = a[i];</code> },
  { front: 'Min pattern?', back: 'Same as max with <' },
  { front: 'Why start max with a[0], not 0?', back: 'All values might be negative' },
  { front: 'Position of the max?', back: 'Save pos = i together with max = a[i]' },
  { front: 'Loops needed for sum, max and min?', back: 'Just one loop can do all three' },
];

export function SumMaxMin({ complete }: LessonContentProps) {
  return (
    <>
      <Section eyebrow="Start here" title="The easy version first">
        <StoryMode id="sum-max-min" panels={STORY} />
        <Formula
          label="Three patterns"
          code="sum += a[i];   if (a[i] > max) max = a[i];   if (a[i] < min) min = a[i];"
          parts={[
            { text: 'sum += a[i]', explain: 'start sum at 0', color: '#8fe3b4' },
            { text: 'a[i] > max', explain: 'start max at a[0]', color: '#ffd98f' },
            { text: 'a[i] < min', explain: 'start min at a[0]', color: '#7cb7ff' },
          ]}
        />
      </Section>

      <Section eyebrow="Play with it" title="Walk through the array">
        <TryIt title="Sum / max / min walker" hint="Run max: the green box moves only when a bigger number appears.">
          <WalkScene />
        </TryIt>
      </Section>

      <Section eyebrow="Program 1" title="Total and average">
        <ProgramRunner
          id="arr-sumavg"
          file="average.c"
          goal="Read 5 marks and print the total and average."
          lines={SUMAVG}
          input={'78 92 65 88 71\n'}
          inputPresets={[
            { label: '78 92 65 88 71', value: '78 92 65 88 71\n' },
            { label: '10 10 10 10 11', value: '10 10 10 10 11\n' },
            { label: '0 0 0 0 1', value: '0 0 0 0 1\n' },
          ]}
        />
        <TraceTable id="arr-sumavg" lines={SUMAVG} loopLine={7} watch={['i', 'sum']} input={'78 92 65 88 71\n'} />
        <Callout kind="tip">Try "10 10 10 10 11": the average is 10.20. Without (float) it would print 10.00.</Callout>
      </Section>

      <Section eyebrow="Program 2" title="Topper and lowest, with position">
        <ProgramRunner id="arr-maxmin" file="topper.c" goal="Find the highest mark, who got it, and the lowest mark." lines={MAXMIN} />
        <TraceTable id="arr-maxmin" lines={MAXMIN} loopLine={5} watch={['i', 'max', 'pos', 'min']} note="The loop starts at i = 1 because a[0] is already the starting max and min." />
      </Section>

      <Section eyebrow="Program 3" title="How many are above average?">
        <p>This needs <b>two</b> loops: you can't compare with the average until you've added everything.</p>
        <ProgramRunner id="arr-above" file="above.c" goal="Count students who scored above the class average." lines={ABOVE} />
      </Section>

      <Section eyebrow="Your turn" title="Trace it yourself">
        <TryIt title="Find the minimum" hint="m only changes when a[i] is smaller.">
          <TraceQuiz id="arr-minq" lines={Q} loopLine={5} watch={['i', 'm']} task="Fill i, m and T/F at every check." />
        </TryIt>
      </Section>

      <Section eyebrow="Guided practice" title="Complete the program">
        <FillBlanks
          id="sum-max-min"
          task={<>Find the largest of n numbers.</>}
          lines={[
            ['int max = ', { id: 's1', options: ['a[0]', '0', 'a[n]', '-1'], answer: 'a[0]', hint: 'Start with a real value from the array.' }, ';'],
            ['for (int i = 1; i < n; i++)'],
            ['    if (a[i] ', { id: 's2', options: ['>', '<', '==', '>='], answer: '>', hint: 'Bigger than the current max?' }, ' max)'],
            ['        ', { id: 's3', options: ['max = a[i]', 'a[i] = max', 'max++', 'i = max'], answer: 'max = a[i]', hint: 'Remember the new biggest.' }, ';'],
          ]}
          output={'(a = 4 9 2)  →  max = 9'}
        />
      </Section>

      <Section eyebrow="Think like the computer" title="Predict the output">
        <PredictOutput id="sum-max-min" levels={PREDICT} />
      </Section>

      <Section eyebrow="Debugging" title="Bug hunt">
        <BugHunt id="sum-max-min" bugs={BUGS} />
      </Section>

      <Section eyebrow="Remember it" title="Flashcards">
        <FlashCards id="sum-max-min" cards={FLASH} />
      </Section>

      <Section eyebrow="Revise in 30 seconds" title="Cheat sheet and common doubts">
        <CheatSheet
          title="Sum, average, max, min"
          rows={[
            { left: 'Sum', right: <code>sum = 0; sum += a[i];</code> },
            { left: 'Average', right: <code>(float)sum / n</code> },
            { left: 'Max', right: <code>max = a[0]; if (a[i] &gt; max)</code> },
            { left: 'Min', right: <code>min = a[0]; if (a[i] &lt; min)</code> },
            { left: 'Position', right: 'Save pos = i with the new max' },
            { left: 'Above average', right: 'Two loops: sum first, compare second' },
          ]}
          trick={
            <>
              <b>"Sum starts at 0, max starts at a[0]".</b>
            </>
          }
        />
        <Doubts
          items={[
            { q: 'Why does the max loop start at i = 1?', a: <p>a[0] is already the starting max, so comparing it with itself is wasted work. Starting at 0 also gives the right answer.</p> },
            { q: 'If two students tie for top, which pos do I get?', a: <p>With &gt; you get the first one. With &gt;= you get the last one.</p> },
            { q: 'Can I find the second largest?', a: <p>Yes. It's in the "Array programs" lesson: keep two variables, first and second.</p> },
          ]}
        />
      </Section>

      <Quiz
        onComplete={complete}
        questions={[
          { q: 'a = {4, 7, 1}. max starts at a[0]. After the loop?', options: ['4', '7', '1', '12'], answer: 1, explain: '7 is the largest.' },
          { q: 'Which gives 2.5 for sum = 5, n = 2?', options: ['sum / n', '(float)sum / n', '(float)(sum / n)', 'sum % n'], answer: 1, explain: 'Cast before dividing.' },
          { q: 'Why not start min at 0?', options: ['It is slower', 'If all values are > 0, min would wrongly stay 0', 'It causes an error', 'It is fine'], answer: 1, explain: '0 may not be in the array.' },
          { q: 'To count values above average, how many loops?', options: ['1', '2', '3', '0'], answer: 1, explain: 'Average first, then compare.' },
        ]}
      />
    </>
  );
}
