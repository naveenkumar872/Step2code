import { Callout, Quiz, Section, TryIt } from '@/components/learn/LessonKit';
import { CheatSheet, Doubts, FillBlanks, Formula, StoryMode, type StoryPanel } from '@/components/learn/EasyKit';
import { BugHunt, FlashCards, PredictOutput, type Bug, type Flashcard, type PredictLevel } from '@/components/learn/ExtraKit';
import { BubbleScene } from '@/components/learn/ArrayScenes';
import { ProgramRunner } from '@/components/learn/ProgramRunner';
import { TraceTable } from '@/components/learn/TraceTable';
import { CodeBlock } from '@/components/ui/CodeBlock';
import type { LessonContentProps } from '../../LessonPage';

const STORY: StoryPanel[] = [
  {
    mood: 'talk',
    title: 'Line up by height',
    text: (
      <>
        PT sir says "line up by height!". Students compare with the person next to them and <b>swap</b> if they're taller. Do this down the line again
        and again, and the tallest ends up at the back. That's <b>bubble sort</b>.
      </>
    ),
  },
  {
    mood: 'work',
    title: 'Try it: watch the big numbers bubble up',
    text: <>Yellow = being compared. Green flash = swapped. Green at the end = already in its final place.</>,
    visual: <BubbleScene />,
  },
  {
    mood: 'think',
    title: 'One pass = one number settled',
    text: (
      <>
        After pass 1, the biggest is at the end. After pass 2, the second biggest is before it. So n numbers need <b>n − 1 passes</b>, and each pass can
        skip the boxes already settled.
      </>
    ),
  },
  {
    mood: 'happy',
    title: 'Two loops',
    text: (
      <>
        Outer loop <b>i</b> = which pass. Inner loop <b>j</b> = walk along the unsettled part, comparing <b>a[j]</b> and <b>a[j + 1]</b>.
      </>
    ),
    visual: <div className="mini-code">{'for (i = 0; i < n - 1; i++)\n    for (j = 0; j < n - 1 - i; j++)\n        if (a[j] > a[j + 1]) swap;'}</div>,
  },
  {
    mood: 'sad',
    title: 'Careful with j + 1',
    text: <>j must stop at n − 2, so that j + 1 is still a real box. j &lt; n would read a[n]: out of bounds.</>,
  },
  {
    mood: 'celebrate',
    title: 'Flip one sign for descending',
    text: <>a[j] &gt; a[j + 1] sorts small to big. a[j] &lt; a[j + 1] sorts big to small. That's the only change.</>,
  },
];

const BUBBLE = [
  '#include <stdio.h>',
  '',
  'int main() {',
  '    int a[5], n = 5, t;',
  '    for (int i = 0; i < n; i++) scanf("%d", &a[i]);',
  '    for (int i = 0; i < n - 1; i++) {',
  '        for (int j = 0; j < n - 1 - i; j++) {',
  '            if (a[j] > a[j + 1]) {',
  '                t = a[j];',
  '                a[j] = a[j + 1];',
  '                a[j + 1] = t;',
  '            }',
  '        }',
  '    }',
  '    for (int i = 0; i < n; i++) printf("%d ", a[i]);',
  '    printf("\\n");',
  '    return 0;',
  '}',
];

const DESC = [
  '#include <stdio.h>',
  '',
  'int main() {',
  '    int marks[6] = {67, 89, 45, 92, 38, 78};',
  '    int n = 6, t;',
  '    for (int i = 0; i < n - 1; i++) {',
  '        for (int j = 0; j < n - 1 - i; j++) {',
  '            if (marks[j] < marks[j + 1]) {',
  '                t = marks[j];',
  '                marks[j] = marks[j + 1];',
  '                marks[j + 1] = t;',
  '            }',
  '        }',
  '    }',
  '    printf("Top 3: %d %d %d\\n", marks[0], marks[1], marks[2]);',
  '    return 0;',
  '}',
];

const EARLY = [
  '#include <stdio.h>',
  '',
  'int main() {',
  '    int a[6] = {1, 2, 3, 5, 4, 6};',
  '    int n = 6, t, passes = 0;',
  '    for (int i = 0; i < n - 1; i++) {',
  '        int swapped = 0;',
  '        for (int j = 0; j < n - 1 - i; j++) {',
  '            if (a[j] > a[j + 1]) {',
  '                t = a[j];',
  '                a[j] = a[j + 1];',
  '                a[j + 1] = t;',
  '                swapped = 1;',
  '            }',
  '        }',
  '        passes++;',
  '        if (!swapped) break;',
  '    }',
  '    printf("Sorted after %d passes\\n", passes);',
  '    return 0;',
  '}',
];

const PREDICT: PredictLevel[] = [
  { code: ['// a = 4 3 2 1', '// after ONE bubble pass (ascending)?'], output: '3 2 1 4', explain: 'The 4 bubbles all the way to the end.' },
  { code: ['// a = 5 1 4 2 8', '// after pass 1?'], output: '1 4 2 5 8', explain: '5 moves right until it meets 8.' },
  { code: ['// n = 6', '// passes needed (worst case)?'], output: '5', explain: 'n − 1 passes.' },
  { code: ['// comparisons in pass 1 for n = 6?'], output: '5', explain: 'j = 0 … 4: five neighbour pairs.' },
];

const BUGS: Bug[] = [
  {
    code: ['for (j = 0; j < n; j++)', '    if (a[j] > a[j + 1]) swap;'],
    options: ['j + 1 reaches a[n]; use j < n - 1 - i', 'Use j <= n', 'Use a[j - 1]', 'Swap needs no temp'],
    answer: 0,
    fix: ['for (j = 0; j < n - 1 - i; j++)', '    if (a[j] > a[j + 1]) swap;'],
    explain: 'The last pair is (n − 2, n − 1). Going further reads outside the array.',
  },
  {
    code: ['if (a[j] > a[j + 1]) {', '    a[j] = a[j + 1];', '    a[j + 1] = a[j];', '}'],
    question: 'Numbers get duplicated and lost. Why?',
    options: ['The swap needs a temp variable', 'Use <', 'Use j - 1', 'Needs break'],
    answer: 0,
    fix: ['if (a[j] > a[j + 1]) {', '    t = a[j];', '    a[j] = a[j + 1];', '    a[j + 1] = t;', '}'],
    explain: 'The first line destroys a[j] before it is saved.',
  },
  {
    code: ['for (i = 0; i < n - 1; i++)', '    for (j = 0; j < n - 1 - i; j++)', '        if (a[j] < a[j + 1]) swap;', '// wanted smallest first'],
    options: ['< sorts descending; use > for ascending', 'Use j < n', 'Start i at 1', 'Nothing wrong'],
    answer: 0,
    fix: ['        if (a[j] > a[j + 1]) swap;'],
    explain: 'Swap when the LEFT one is bigger to push big numbers right.',
  },
];

const FLASH: Flashcard[] = [
  { front: 'Bubble sort idea?', back: 'Compare neighbours, swap if out of order, repeat' },
  { front: 'Passes for n numbers?', back: 'n − 1' },
  { front: 'Inner loop limit?', back: <code>j &lt; n - 1 - i</code> },
  { front: 'After pass k, which boxes are final?', back: 'The last k boxes' },
  { front: 'Ascending condition?', back: <code>a[j] &gt; a[j + 1]</code> },
  { front: 'Descending condition?', back: <code>a[j] &lt; a[j + 1]</code> },
  { front: 'Stop early?', back: 'If a whole pass makes no swap, it is sorted: break' },
];

export function Sorting({ complete }: LessonContentProps) {
  return (
    <>
      <Section eyebrow="Start here" title="The easy version first">
        <StoryMode id="sorting" panels={STORY} />
        <Formula
          label="Bubble sort"
          code="for (i…n-1) for (j…n-1-i) if (a[j] > a[j+1]) swap(a[j], a[j+1]);"
          parts={[
            { text: 'i', explain: 'pass number', color: '#7cb7ff' },
            { text: 'n-1-i', explain: 'skip the settled end', color: '#ffd98f' },
            { text: 'a[j] > a[j+1]', explain: 'out of order?', color: '#ff9e6b' },
            { text: 'swap', explain: 'fix this pair', color: '#8fe3b4' },
          ]}
        />
      </Section>

      <Section eyebrow="Play with it" title="Bubble sort, step by step">
        <TryIt title="Bubble sort animation" hint="Press New numbers a few times. Count the passes: always n − 1 (or fewer).">
          <BubbleScene />
        </TryIt>
      </Section>

      <Section eyebrow="See it in a real program" title="Sort 5 numbers (smallest first)">
        <ProgramRunner
          id="arr-bubble"
          file="bubble.c"
          goal="Read 5 numbers and sort them in ascending order."
          lines={BUBBLE}
          input={'5 1 4 2 8\n'}
          inputPresets={[
            { label: '5 1 4 2 8', value: '5 1 4 2 8\n' },
            { label: 'Reverse order', value: '9 7 5 3 1\n' },
            { label: 'Already sorted', value: '1 2 3 4 5\n' },
          ]}
        />
        <Callout kind="tip">Use the Fast speed: sorting has many small steps. Watch the memory panel: green boxes are the ones being swapped.</Callout>
      </Section>

      <Section eyebrow="Trace it" title="The array after every pass">
        <TraceTable id="arr-bubble-pass" lines={BUBBLE} loopLine={5} watch={['i', 'a']} input={'5 1 4 2 8\n'} note="Each row is the start of a pass. The biggest unsorted number has moved to the end." />
        <TraceTable id="arr-bubble-inner" lines={BUBBLE} loopLine={6} watch={['i', 'j', 'a']} input={'5 1 4 2 8\n'} note="Every comparison. The inner loop gets one shorter each pass (4, 3, 2, 1 comparisons)." />
      </Section>

      <Section eyebrow="Variation" title="Descending: rank the toppers">
        <ProgramRunner id="arr-desc" file="rank.c" goal="Sort marks from highest to lowest and print the top 3." lines={DESC} />
      </Section>

      <Section eyebrow="Smarter" title="Stop early when nothing swaps">
        <p>
          If a whole pass makes no swap, the array is already sorted. A flag lets us break out early. This array needs just 2 passes instead of 5.
        </p>
        <ProgramRunner id="arr-early" file="early.c" goal="Bubble sort that stops as soon as the array is sorted." lines={EARLY} />
        <TraceTable id="arr-early" lines={EARLY} loopLine={5} watch={['i', 'passes', 'a']} />
      </Section>

      <Section eyebrow="Compare" title="Selection sort (another simple sort)">
        <div className="grid-2" style={{ gap: 12 }}>
          <CodeBlock
            lang="c"
            title="selection.c"
            lines={['for (i = 0; i < n - 1; i++) {', '    min = i;', '    for (j = i + 1; j < n; j++)', '        if (a[j] < a[min]) min = j;', '    t = a[i]; a[i] = a[min]; a[min] = t;', '}']}
          />
          <div className="stack-sm">
            <p>
              Selection sort finds the <b>smallest</b> remaining number and puts it at the front, one swap per pass.
            </p>
            <p>Bubble sort swaps neighbours many times per pass. Both need about n × n comparisons.</p>
          </div>
        </div>
      </Section>

      <Section eyebrow="Guided practice" title="Complete the program">
        <FillBlanks
          id="sorting"
          task={<>Complete bubble sort (ascending).</>}
          lines={[
            ['for (int i = 0; i < n - 1; i++)'],
            ['    for (int j = 0; j < ', { id: 'b1', options: ['n - 1 - i', 'n', 'n - i', 'i'], answer: 'n - 1 - i', hint: 'Skip the settled end, and keep j + 1 inside.' }, '; j++)'],
            ['        if (a[j] ', { id: 'b2', options: ['>', '<', '==', '!='], answer: '>', hint: 'Left bigger = wrong order for ascending.' }, ' a[j + 1]) {'],
            ['            t = a[j]; a[j] = a[j + 1]; a[j + 1] = ', { id: 'b3', options: ['t', 'a[j]', 'j', 'a[i]'], answer: 't', hint: 'The saved value.' }, ';'],
            ['        }'],
          ]}
          output={'(3 1 2)  →  1 2 3'}
        />
      </Section>

      <Section eyebrow="Think like the computer" title="Predict the output">
        <PredictOutput id="sorting" levels={PREDICT} />
      </Section>

      <Section eyebrow="Debugging" title="Bug hunt">
        <BugHunt id="sorting" bugs={BUGS} />
      </Section>

      <Section eyebrow="Remember it" title="Flashcards">
        <FlashCards id="sorting" cards={FLASH} />
      </Section>

      <Section eyebrow="Revise in 30 seconds" title="Cheat sheet and common doubts">
        <CheatSheet
          title="Bubble sort"
          rows={[
            { left: 'Outer', right: <code>i = 0; i &lt; n - 1</code> },
            { left: 'Inner', right: <code>j = 0; j &lt; n - 1 - i</code> },
            { left: 'Ascending', right: <><code>if (a[j] &gt; a[j+1])</code> swap</> },
            { left: 'Descending', right: <><code>if (a[j] &lt; a[j+1])</code> swap</> },
            { left: 'Early stop', right: 'swapped flag, break if 0' },
            { left: 'Cost', right: 'About n × n / 2 comparisons' },
          ]}
          trick={
            <>
              <b>"Big ones bubble to the back".</b>
            </>
          }
        />
        <Doubts
          items={[
            { q: 'Is bubble sort used in real software?', a: <p>Rarely, it's slow for big data. Real programs use faster sorts (like C's qsort). Bubble sort is for learning how sorting works.</p> },
            { q: 'Why n − 1 − i?', a: <p>n − 1 keeps j + 1 inside the array. − i skips the i boxes already settled at the end.</p> },
            { q: 'Can I sort floats or chars the same way?', a: <p>Yes. Just change the array type (and the temp's type).</p> },
          ]}
        />
      </Section>

      <Quiz
        onComplete={complete}
        questions={[
          { q: 'a = 3 1 2. After pass 1 (ascending)?', options: ['1 2 3', '1 3 2', '3 2 1', '2 1 3'], answer: 0, explain: '3 swaps with 1, then with 2.' },
          { q: 'Passes needed for 10 numbers (worst case)?', options: ['10', '9', '5', '100'], answer: 1, explain: 'n − 1.' },
          { q: 'Which line makes it descending?', options: ['if (a[j] > a[j+1])', 'if (a[j] < a[j+1])', 'if (a[j] == a[j+1])', 'j--'], answer: 1, explain: 'Swap when the left one is smaller.' },
          { q: 'Why is the inner limit n − 1 − i?', options: ['Style', 'Keep j + 1 inside and skip settled boxes', 'Speed only', 'Required by C'], answer: 1, explain: 'Both reasons.' },
        ]}
      />
    </>
  );
}
