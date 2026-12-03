import { Callout, Quiz, Section } from '@/components/learn/LessonKit';
import { CheatSheet, Doubts, FillBlanks, Formula, StoryMode, type StoryPanel } from '@/components/learn/EasyKit';
import { BugHunt, FlashCards, PredictOutput, type Bug, type Flashcard, type PredictLevel } from '@/components/learn/ExtraKit';
import { AlgoGame, ComplexityCard, selectionSteps } from '@/components/learn/DsaGames';
import { SortScene } from '@/components/learn/SortScenes';
import { CodeLab } from '@/components/learn/CodeLab';
import { ProgramRunner } from '@/components/learn/ProgramRunner';
import { TraceTable } from '@/components/learn/TraceTable';
import type { LessonContentProps } from '../../LessonPage';

const STORY: StoryPanel[] = [
  {
    mood: 'talk',
    title: 'Picking the shortest student',
    text: (
      <>
        To line up a class by height: find the <b>shortest</b> student and bring them to the front. Then find the shortest of the rest and put them second.
        Repeat. That's <b>selection sort</b>: <b>select</b> the minimum, swap it into place.
      </>
    ),
  },
  {
    mood: 'work',
    title: 'Watch it: select the minimum, pass by pass',
    text: <>Press Play. The bars really move, the C code on the right lights up the line that is running, and the counters count every comparison and swap.</>,
    visual: <SortScene kind="selection" values={[29, 10, 14, 37, 13]} />,
  },
  {
    mood: 'think',
    title: 'Two loops',
    text: (
      <>
        Outer loop i = the position being filled. Inner loop j scans the rest and remembers the index of the smallest (<b>min</b>). After the scan, swap a[i] and
        a[min].
      </>
    ),
  },
  {
    mood: 'happy',
    title: 'Few swaps',
    text: <>Selection sort makes at most n − 1 swaps, far fewer than bubble sort. Useful when swapping (moving data) is expensive.</>,
  },
  {
    mood: 'sad',
    title: 'Always O(n²) comparisons',
    text: <>Even if the array is already sorted, it still scans everything: about n²/2 comparisons. It never finishes early.</>,
  },
  {
    mood: 'celebrate',
    title: 'Simple and predictable',
    text: <>Easy to write, easy to trace, and a favourite exam question. Let's code it.</>,
  },
];

const SEL = [
  '#include <stdio.h>',
  '',
  'int main() {',
  '    int a[6] = {29, 10, 14, 37, 13, 5};',
  '    int n = 6, comps = 0, swaps = 0;',
  '    for (int i = 0; i < n - 1; i++) {',
  '        int min = i;',
  '        for (int j = i + 1; j < n; j++) {',
  '            comps++;',
  '            if (a[j] < a[min]) min = j;',
  '        }',
  '        if (min != i) {',
  '            int t = a[i];',
  '            a[i] = a[min];',
  '            a[min] = t;',
  '            swaps++;',
  '        }',
  '    }',
  '    for (int i = 0; i < n; i++) printf("%d ", a[i]);',
  '    printf("\\n%d comparisons, %d swaps\\n", comps, swaps);',
  '    return 0;',
  '}',
];

const LAB = {
  starter: ['void selectionSort(int a[], int n) {', '    // sort a in ascending order using selection sort', '}'],
  sampleMain: ['int main() {', '    int a[5] = {29, 10, 14, 37, 13};', '    selectionSort(a, 5);', '    for (int i = 0; i < 5; i++) printf("%d ", a[i]);', '    return 0;', '}'],
  tests: [
    { name: 'five numbers', main: ['int main() {', '    int a[5] = {29, 10, 14, 37, 13};', '    selectionSort(a, 5);', '    for (int i = 0; i < 5; i++) printf("%d ", a[i]);', '    return 0;', '}'], expect: '10 13 14 29 37' },
    { name: 'reverse order', main: ['int main() {', '    int a[4] = {9, 7, 5, 3};', '    selectionSort(a, 4);', '    for (int i = 0; i < 4; i++) printf("%d ", a[i]);', '    return 0;', '}'], expect: '3 5 7 9' },
    { name: 'duplicates and negatives', main: ['int main() {', '    int a[6] = {4, -2, 4, 0, -2, 7};', '    selectionSort(a, 6);', '    for (int i = 0; i < 6; i++) printf("%d ", a[i]);', '    return 0;', '}'], expect: '-2 -2 0 4 4 7', hidden: true },
    { name: 'already sorted', main: ['int main() {', '    int a[3] = {1, 2, 3};', '    selectionSort(a, 3);', '    for (int i = 0; i < 3; i++) printf("%d ", a[i]);', '    return 0;', '}'], expect: '1 2 3', hidden: true },
  ],
  hints: ['Outer loop: for (i = 0; i < n - 1; i++), and set min = i.', 'Inner loop: for (j = i + 1; j < n; j++) if (a[j] < a[min]) min = j;', 'After the inner loop, swap a[i] and a[min] using a temp.'],
  solution: [
    'void selectionSort(int a[], int n) {',
    '    for (int i = 0; i < n - 1; i++) {',
    '        int min = i;',
    '        for (int j = i + 1; j < n; j++) {',
    '            if (a[j] < a[min]) min = j;',
    '        }',
    '        int t = a[i];',
    '        a[i] = a[min];',
    '        a[min] = t;',
    '    }',
    '}',
  ],
};

const PREDICT: PredictLevel[] = [
  { code: ['// selection sort on {5, 3, 8, 1}', '// array after pass 1?'], output: '1 3 8 5', explain: '1 is the minimum: swap with 5.' },
  { code: ['// after pass 2?'], output: '1 3 8 5', explain: '3 is already the minimum of the rest: no change.' },
  { code: ['// comparisons for n = 6?'], output: '15', explain: '5 + 4 + 3 + 2 + 1.' },
  { code: ['// maximum swaps for n = 6?'], output: '5', explain: 'At most one per pass: n − 1.' },
];

const BUGS: Bug[] = [
  {
    code: ['for (j = i + 1; j < n; j++)', '    if (a[j] < a[min]) {', '        min = j;', '        swap(a[i], a[min]);', '    }'],
    question: 'It sorts, but makes far too many swaps. Fix?',
    options: ['Swap once, AFTER the inner loop', 'Use j = i', 'Use >', 'Nothing wrong'],
    answer: 0,
    fix: ['for (j = i + 1; j < n; j++)', '    if (a[j] < a[min]) min = j;', 'swap(a[i], a[min]);'],
    explain: 'The inner loop only FINDS the minimum; one swap places it.',
  },
  {
    code: ['int min = 0;   // inside the outer loop'],
    options: ['min must start at i, not 0', 'Use min = n', 'Use min = a[0]', 'Nothing wrong'],
    answer: 0,
    fix: ['int min = i;'],
    explain: 'Index 0 is already sorted after pass 1; scanning must start at i.',
  },
];

const FLASH: Flashcard[] = [
  { front: 'Selection sort idea?', back: 'Find the minimum of the unsorted part, swap it to the front' },
  { front: 'Inner loop finds…', back: 'The INDEX of the minimum (min)' },
  { front: 'Swaps per pass?', back: 'At most one' },
  { front: 'Comparisons?', back: 'n(n−1)/2, always' },
  { front: 'Time complexity?', back: 'O(n²) in every case' },
  { front: 'Extra memory?', back: 'O(1)' },
];

export function SelectionSort({ complete }: LessonContentProps) {
  return (
    <>
      <Section eyebrow="Start here" title="The easy version first">
        <StoryMode id="selection-sort" panels={STORY} />
        <Formula
          label="Selection sort"
          code="for i: min = index of smallest in a[i..n−1];  swap(a[i], a[min])"
          parts={[
            { text: 'for i', explain: 'the box to fill next', color: '#7cb7ff' },
            { text: 'min', explain: 'smallest of the rest', color: '#ffd98f' },
            { text: 'swap', explain: 'one swap per pass', color: '#8fe3b4' },
          ]}
        />
      </Section>

      <Section eyebrow="Watch it sort" title="Selection sort on 6 numbers">
        <SortScene kind="selection" values={[64, 25, 12, 22, 11, 40]} />
      </Section>

      <Section eyebrow="Be the algorithm" title="Select the minimum, pass by pass">
        <AlgoGame id="dsa-sel" title="Selection sort: 6 numbers" steps={selectionSteps([29, 10, 14, 37, 13, 5])} finish="Each pass fixes one more box on the left." />
      </Section>

      <Section eyebrow="See it in a real program" title="Selection sort with counters">
        <ProgramRunner id="dsa-sel" file="selection.c" goal="Sort 6 numbers and count comparisons and swaps." lines={SEL} maxSteps={3000} />
      </Section>

      <Section eyebrow="Trace it" title="The array after every pass">
        <TraceTable id="dsa-sel" lines={SEL} loopLine={5} watch={['i', 'a', 'swaps']} maxSteps={3000} note="Each row is the start of a pass: one more number is in its final place on the left." />
      </Section>

      <Section eyebrow="Code it yourself" title="Write selection sort">
        <CodeLab id="dsa-selection" title="selectionSort" task={<>Write <code>selectionSort(a, n)</code> that sorts the array in ascending order. The tests print the array after your function runs.</>} {...LAB} />
      </Section>

      <Section eyebrow="Complexity" title="How fast is it?">
        <ComplexityCard name="Selection sort" best="O(n²)" avg="O(n²)" worst="O(n²)" space="O(1)" note="Comparisons are always n(n−1)/2; swaps are at most n − 1." />
        <Callout kind="remember">Not stable: equal values can change their order (a swap can jump over an equal value).</Callout>
      </Section>

      <Section eyebrow="Guided practice" title="Complete the program">
        <FillBlanks
          id="selection-sort"
          task={<>Complete the inner part of selection sort.</>}
          lines={[
            ['int min = ', { id: 's1', options: ['i', '0', 'j', 'n'], answer: 'i', hint: 'Start of the unsorted part.' }, ';'],
            ['for (int j = ', { id: 's2', options: ['i + 1', '0', 'i', '1'], answer: 'i + 1', hint: 'Compare the rest.' }, '; j < n; j++)'],
            ['    if (a[j] ', { id: 's3', options: ['<', '>', '==', '<='], answer: '<', hint: 'Looking for the smallest.' }, ' a[min]) min = j;'],
          ]}
          output={'then swap a[i] and a[min]'}
        />
      </Section>

      <Section eyebrow="Think like the computer" title="Predict the output">
        <PredictOutput id="selection-sort" levels={PREDICT} />
      </Section>

      <Section eyebrow="Debugging" title="Bug hunt">
        <BugHunt id="selection-sort" bugs={BUGS} />
      </Section>

      <Section eyebrow="Remember it" title="Flashcards">
        <FlashCards id="selection-sort" cards={FLASH} />
      </Section>

      <Section eyebrow="Revise in 30 seconds" title="Cheat sheet and common doubts">
        <CheatSheet
          title="Selection sort"
          rows={[
            { left: 'Outer', right: 'i = 0 … n − 2' },
            { left: 'Start', right: 'min = i' },
            { left: 'Inner', right: 'j = i + 1 … n − 1, update min' },
            { left: 'Then', right: 'swap(a[i], a[min])' },
            { left: 'Time', right: 'O(n²) always' },
            { left: 'Swaps', right: '≤ n − 1' },
          ]}
          trick={
            <>
              <b>"Scan for the smallest, then one swap".</b>
            </>
          }
        />
        <Doubts
          items={[
            { q: 'Selection vs bubble sort?', a: <p>Same O(n²) comparisons, but selection makes far fewer swaps. Bubble sort can stop early on sorted data; selection cannot.</p> },
            { q: 'How do I sort in descending order?', a: <p>Look for the maximum instead: if (a[j] &gt; a[max]) max = j.</p> },
            { q: 'What does "stable" mean?', a: <p>A stable sort keeps equal values in their original order. Insertion and merge sort are stable; selection sort is not.</p> },
          ]}
        />
      </Section>

      <Quiz
        onComplete={complete}
        questions={[
          { q: 'What does each pass of selection sort do?', options: ['Swaps all neighbours', 'Puts the smallest remaining value in place', 'Splits the array', 'Searches for a key'], answer: 1, explain: 'Select the minimum.' },
          { q: 'Selection sort on an already sorted array is…', options: ['O(1)', 'O(n)', 'O(n²)', 'O(log n)'], answer: 2, explain: 'It still scans everything.' },
          { q: 'Maximum swaps for 10 items?', options: ['9', '10', '45', '100'], answer: 0, explain: 'n − 1.' },
          { q: 'The inner loop remembers…', options: ['the smallest value', 'the index of the smallest value', 'the number of swaps', 'the largest value'], answer: 1, explain: 'The index, so we know where to swap from.' },
        ]}
      />
    </>
  );
}
