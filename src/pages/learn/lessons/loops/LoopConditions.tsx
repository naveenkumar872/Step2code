import { Callout, Quiz, Section, TryIt } from '@/components/learn/LessonKit';
import { CheatSheet, Doubts, FillBlanks, Formula, StoryMode, type StoryPanel } from '@/components/learn/EasyKit';
import { BugHunt, FlashCards, PredictOutput, type Bug, type Flashcard, type PredictLevel } from '@/components/learn/ExtraKit';
import { FilterScene } from '@/components/learn/LoopScenes';
import { ProgramRunner } from '@/components/learn/ProgramRunner';
import { TraceQuiz, TraceTable } from '@/components/learn/TraceTable';
import type { LessonContentProps } from '../../LessonPage';

const STORY: StoryPanel[] = [
  {
    mood: 'talk',
    title: 'Loop + if = superpower',
    text: (
      <>
        A loop visits <b>every</b> item. An <b>if</b> inside picks only the ones you want. Together they answer questions like "how many students
        passed?" or "what is the highest mark?".
      </>
    ),
    visual: <div className="mini-code">{'for (each item) {\n    if (item is what I want)\n        do something;\n}'}</div>,
  },
  {
    mood: 'work',
    title: 'Try it: the filter machine',
    text: (
      <>
        Numbers roll past one by one. The if checks each one: green ones go into the basket, red ones are ignored. Change the rule and watch.
      </>
    ),
    visual: <FilterScene />,
  },
  {
    mood: 'think',
    title: 'Three patterns you will use forever',
    text: (
      <>
        <b>Count</b>: count++ when the if is true. <b>Sum</b>: sum += x when true. <b>Max</b>: if (x &gt; max) max = x.
      </>
    ),
  },
  {
    mood: 'happy',
    title: 'Start values matter',
    text: (
      <>
        count = 0, sum = 0 before the loop. For max, start with the <b>first</b> value (or a very small number), never with a random value.
      </>
    ),
  },
  {
    mood: 'sad',
    title: "Don't reset inside the loop",
    text: (
      <>
        If you write <b>count = 0</b> inside the loop, it is wiped every round. Set start values <b>before</b> the loop.
      </>
    ),
  },
  {
    mood: 'celebrate',
    title: 'Real programs are made of this',
    text: <>Counting passes, finding toppers, adding bills: almost every lab program is a loop with an if inside.</>,
  },
];

const EVENS = [
  '#include <stdio.h>',
  '',
  'int main() {',
  '    int count = 0;',
  '    for (int i = 1; i <= 10; i++) {',
  '        if (i % 2 == 0) {',
  '            printf("%d ", i);',
  '            count++;',
  '        }',
  '    }',
  '    printf("\\nEven numbers: %d\\n", count);',
  '    return 0;',
  '}',
];

const PASS = [
  '#include <stdio.h>',
  '',
  'int main() {',
  '    int marks, pass = 0;',
  '    printf("Enter 5 marks: ");',
  '    for (int i = 1; i <= 5; i++) {',
  '        scanf("%d", &marks);',
  '        if (marks >= 35)',
  '            pass++;',
  '    }',
  '    printf("Passed: %d out of 5\\n", pass);',
  '    return 0;',
  '}',
];

const MAX = [
  '#include <stdio.h>',
  '',
  'int main() {',
  '    int x, max;',
  '    scanf("%d", &max);',
  '    for (int i = 2; i <= 5; i++) {',
  '        scanf("%d", &x);',
  '        if (x > max)',
  '            max = x;',
  '    }',
  '    printf("Highest = %d\\n", max);',
  '    return 0;',
  '}',
];

const SUMEVEN = [
  '#include <stdio.h>',
  '',
  'int main() {',
  '    int n, sumE = 0, sumO = 0;',
  '    scanf("%d", &n);',
  '    for (int i = 1; i <= n; i++) {',
  '        if (i % 2 == 0)',
  '            sumE += i;',
  '        else',
  '            sumO += i;',
  '    }',
  '    printf("Even sum = %d, Odd sum = %d\\n", sumE, sumO);',
  '    return 0;',
  '}',
];

const Q = ['#include <stdio.h>', '', 'int main() {', '    int c = 0;', '    for (int i = 1; i <= 6; i++) {', '        if (i % 3 == 0)', '            c++;', '    }', '    printf("%d\\n", c);', '    return 0;', '}'];

const PREDICT: PredictLevel[] = [
  { code: ['for (int i = 1; i <= 10; i++)', '    if (i % 5 == 0)', '        printf("%d ", i);'], output: '5 10 ', explain: 'Only multiples of 5 pass the if.' },
  { code: ['int c = 0;', 'for (int i = 1; i <= 20; i++)', '    if (i % 4 == 0)', '        c++;', 'printf("%d", c);'], output: '5', explain: '4, 8, 12, 16, 20.' },
  { code: ['int s = 0;', 'for (int i = 1; i <= 6; i++)', '    if (i % 2 == 1)', '        s += i;', 'printf("%d", s);'], output: '9', explain: '1 + 3 + 5 = 9.' },
  { code: ['int m = 0;', 'int a = 4, b = 9, c = 2;', 'if (a > m) m = a;', 'if (b > m) m = b;', 'if (c > m) m = c;', 'printf("%d", m);'], output: '9', explain: 'The max pattern, written out by hand.' },
  { code: ['for (int i = 1; i <= 5; i++) {', '    if (i % 2 == 0) printf("E");', '    else printf("O");', '}'], output: 'OEOEO', explain: 'if-else inside a loop: one letter every round.' },
];

const BUGS: Bug[] = [
  {
    code: ['for (int i = 1; i <= 5; i++) {', '    int count = 0;', '    scanf("%d", &m);', '    if (m >= 35) count++;', '}', 'printf("%d", count);'],
    question: 'count is always 0 or 1. Why?',
    options: ['count = 0 is inside the loop, so it resets every round', 'Use > 35', 'scanf is wrong', 'Use while'],
    answer: 0,
    fix: ['int count = 0;', 'for (int i = 1; i <= 5; i++) {', '    scanf("%d", &m);', '    if (m >= 35) count++;', '}'],
    explain: 'Start values go before the loop.',
  },
  {
    code: ['int max = 0;', '// marks can be negative here: -5 -2 -9', 'for (…) {', '    scanf("%d", &x);', '    if (x > max) max = x;', '}'],
    question: 'For -5 -2 -9 this prints 0. Fix?',
    options: ['Start max with the first value read', 'Use x < max', 'Use max = 100', 'Use if-else'],
    answer: 0,
    fix: ['scanf("%d", &max);   // first value', 'for (…) {', '    scanf("%d", &x);', '    if (x > max) max = x;', '}'],
    explain: '0 is bigger than all the inputs, so max never changes. Starting with the first value always works.',
  },
  {
    code: ['for (int i = 1; i <= 10; i++)', '    if (i % 2 == 0);', '        printf("%d ", i);'],
    question: 'This prints all numbers 1 to 10. Why?',
    options: ['The ; after if ( ) ends the if', 'Use i % 2 == 1', 'Need braces on for', 'Use while'],
    answer: 0,
    fix: ['for (int i = 1; i <= 10; i++)', '    if (i % 2 == 0)', '        printf("%d ", i);'],
    explain: 'The if controls nothing, so printf runs every round.',
  },
];

const FLASH: Flashcard[] = [
  { front: 'Count pattern?', back: <code>if (cond) count++;</code> },
  { front: 'Sum pattern?', back: <code>if (cond) sum += x;</code> },
  { front: 'Max pattern?', back: <code>if (x &gt; max) max = x;</code> },
  { front: 'Min pattern?', back: <code>if (x &lt; min) min = x;</code> },
  { front: 'Where do count = 0 and sum = 0 go?', back: 'Before the loop' },
  { front: 'Best start value for max?', back: 'The first input value' },
  { front: 'Even test?', back: <code>i % 2 == 0</code> },
];

export function LoopConditions({ complete }: LessonContentProps) {
  return (
    <>
      <Section eyebrow="Start here" title="The easy version first">
        <StoryMode id="loop-conditions" panels={STORY} />
        <Formula
          label="The pattern"
          code="start;  for (...) { if (test) action; }  result"
          parts={[
            { text: 'start', explain: 'count = 0 / sum = 0 / max = first', color: '#7cb7ff' },
            { text: 'if (test)', explain: 'pick the items you want', color: '#ffd98f' },
            { text: 'action', explain: 'count++ / sum += / max =', color: '#8fe3b4' },
          ]}
        />
      </Section>

      <Section eyebrow="Pattern 1: count" title="How many even numbers from 1 to 10?">
        <ProgramRunner id="lc-evens" file="evens.c" goal="Print and count the even numbers from 1 to 10." lines={EVENS} />
        <TraceTable id="lc-evens" lines={EVENS} loopLine={4} watch={['i', 'count']} note="Odd rounds print nothing: the if was false, so count stays the same." />
      </Section>

      <Section eyebrow="Pattern 1 in real life" title="How many students passed?">
        <p>Each round reads one mark. The if counts it only when it is 35 or more.</p>
        <ProgramRunner
          id="lc-pass"
          file="pass.c"
          goal="Count how many of 5 marks are 35 or more."
          lines={PASS}
          input={'45 30 80 22 61\n'}
          inputPresets={[
            { label: '45 30 80 22 61', value: '45 30 80 22 61\n' },
            { label: 'All pass', value: '90 75 60 50 35\n' },
            { label: 'All fail', value: '10 20 30 34 0\n' },
          ]}
        />
        <TraceTable id="lc-pass" lines={PASS} loopLine={5} watch={['i', 'marks', 'pass']} input={'45 30 80 22 61\n'} note="marks shows the value from the PREVIOUS round's scanf (each row is at the check, before the next scanf)." />
      </Section>

      <Section eyebrow="Pattern 2: max" title="Find the topper's mark">
        <p>Start with the first mark as the "best so far". Every new mark that beats it becomes the new best.</p>
        <ProgramRunner
          id="lc-max"
          file="max.c"
          goal="Find the highest of 5 numbers."
          lines={MAX}
          input={'67 89 45 92 78\n'}
          inputPresets={[
            { label: '67 89 45 92 78', value: '67 89 45 92 78\n' },
            { label: 'Negatives', value: '-5 -2 -9 -7 -3\n' },
            { label: 'First is max', value: '99 1 2 3 4\n' },
          ]}
        />
        <TraceTable id="lc-max" lines={MAX} loopLine={5} watch={['i', 'x', 'max']} input={'67 89 45 92 78\n'} />
      </Section>

      <Section eyebrow="Pattern 3: sum with if-else" title="Even sum and odd sum together">
        <ProgramRunner
          id="lc-sumeo"
          file="evenodd.c"
          goal="Add the even numbers and the odd numbers from 1 to n separately."
          lines={SUMEVEN}
          input={'6\n'}
          inputPresets={[
            { label: 'n = 6', value: '6\n' },
            { label: 'n = 10', value: '10\n' },
            { label: 'n = 1', value: '1\n' },
          ]}
        />
        <Callout kind="tip">With if-else, every round does exactly one of the two actions.</Callout>
      </Section>

      <Section eyebrow="Your turn" title="Trace it yourself">
        <TryIt title="Count the multiples of 3" hint="c only goes up when i % 3 == 0.">
          <TraceQuiz id="lc-q" lines={Q} loopLine={4} watch={['i', 'c']} task="Fill i, c and T/F at every check." />
        </TryIt>
      </Section>

      <Section eyebrow="Guided practice" title="Complete the program">
        <FillBlanks
          id="loop-conditions"
          task={<>Count how many numbers from 1 to 20 are divisible by 5.</>}
          lines={[
            ['int c = ', { id: 'c1', options: ['0', '1', '5', '20'], answer: '0', hint: 'A counter starts at 0.' }, ';'],
            ['for (int i = 1; i <= 20; i++) {'],
            ['    if (i % 5 ', { id: 'c2', options: ['== 0', '!= 0', '= 0', '> 0'], answer: '== 0', hint: 'Divisible means remainder 0.' }, ')'],
            ['        ', { id: 'c3', options: ['c++', 'c = 0', 'i++', 'c--'], answer: 'c++', hint: 'Count it.' }, ';'],
            ['}'],
            ['printf("%d", c);'],
          ]}
          output={'4'}
        />
      </Section>

      <Section eyebrow="Think like the computer" title="Predict the output">
        <PredictOutput id="loop-conditions" levels={PREDICT} />
      </Section>

      <Section eyebrow="Debugging" title="Bug hunt">
        <BugHunt id="loop-conditions" bugs={BUGS} />
      </Section>

      <Section eyebrow="Remember it" title="Flashcards">
        <FlashCards id="loop-conditions" cards={FLASH} />
      </Section>

      <Section eyebrow="Revise in 30 seconds" title="Cheat sheet and common doubts">
        <CheatSheet
          title="Loop + if patterns"
          rows={[
            { left: 'Count', right: <code>if (c) count++;</code> },
            { left: 'Sum', right: <code>if (c) sum += x;</code> },
            { left: 'Max', right: <code>if (x &gt; max) max = x;</code> },
            { left: 'Min', right: <code>if (x &lt; min) min = x;</code> },
            { left: 'Start', right: '0 for count/sum, first value for max/min' },
            { left: 'Where', right: 'Start values before the loop, result after it' },
          ]}
          trick={
            <>
              <b>"Before, Inside, After"</b>: set up before the loop, test and act inside, print after.
            </>
          }
        />
        <Doubts
          items={[
            { q: 'Can I use else-if inside a loop?', a: <p>Yes, any if, else-if or switch works inside a loop body.</p> },
            { q: 'Why print the result after the loop, not inside?', a: <p>Inside, it prints every round (a running total). After, it prints only the final answer.</p> },
            { q: 'How do I find the average?', a: <p>Sum in the loop, then after the loop: <code>avg = (float)sum / count;</code></p> },
          ]}
        />
      </Section>

      <Quiz
        onComplete={complete}
        questions={[
          { q: 'Where should sum = 0 be written?', options: ['Inside the loop', 'Before the loop', 'After the loop', 'Inside the if'], answer: 1, explain: 'Inside, it would reset every round.' },
          { q: 'How many numbers from 1 to 15 are divisible by 3?', options: ['3', '4', '5', '6'], answer: 2, explain: '3, 6, 9, 12, 15.' },
          { q: 'Which line updates the maximum?', options: ['if (x < max) max = x;', 'if (x > max) max = x;', 'max = x;', 'if (max > x) x = max;'], answer: 1, explain: 'A bigger x becomes the new max.' },
          { q: 'Inputs 5 −3 8 0 with "if (x > 0) c++". c = ?', options: ['1', '2', '3', '4'], answer: 1, explain: '5 and 8 are positive.' },
        ]}
      />
    </>
  );
}
