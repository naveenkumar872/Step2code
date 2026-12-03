import { Callout, Quiz, Section } from '@/components/learn/LessonKit';
import { CheatSheet, Doubts, FillBlanks, Formula, StoryMode, type StoryPanel } from '@/components/learn/EasyKit';
import { BugHunt, FlashCards, PredictOutput, type Bug, type Flashcard, type PredictLevel } from '@/components/learn/ExtraKit';
import { AlgoGame, ComplexityCard, partitionSteps } from '@/components/learn/DsaGames';
import { SortScene } from '@/components/learn/SortScenes';
import { CodeLab } from '@/components/learn/CodeLab';
import { ProgramRunner } from '@/components/learn/ProgramRunner';
import { CallTrace, TraceTable } from '@/components/learn/TraceTable';
import type { LessonContentProps } from '../../LessonPage';

const STORY: StoryPanel[] = [
  {
    mood: 'talk',
    title: 'Pick a pivot',
    text: (
      <>
        A teacher says: "Everyone shorter than Ravi stand on the left, everyone taller on the right." Now Ravi is in his <b>final</b> place. Do the same
        inside each group. That's <b>quick sort</b>, and Ravi is the <b>pivot</b>.
      </>
    ),
  },
  {
    mood: 'work',
    title: 'Watch it: pivot, partition, repeat',
    text: <>Press Play. The striped orange bar is the pivot. Smaller numbers gather in the green zone, bigger ones in the purple zone, then the pivot jumps between them into its final place.</>,
    visual: <SortScene kind="quick" values={[10, 80, 30, 90, 40, 50, 70]} />,
  },
  {
    mood: 'think',
    title: 'Partition with two indexes',
    text: (
      <>
        i marks the end of the "smaller" zone (starts at low − 1). j walks through the array. When a[j] &lt; pivot: i++ and swap a[i], a[j]. Finally swap the
        pivot into a[i + 1].
      </>
    ),
  },
  {
    mood: 'happy',
    title: 'Then recurse on both sides',
    text: <>quickSort(left part) and quickSort(right part). No merging needed: once both sides are sorted, the whole array is sorted.</>,
  },
  {
    mood: 'sad',
    title: 'The bad pivot problem',
    text: <>If the array is already sorted and we always pick the last item, every partition is lopsided (n − 1 and 0). That's the O(n²) worst case.</>,
  },
  {
    mood: 'celebrate',
    title: 'Usually the fastest',
    text: <>On average O(n log n), sorts in place, and is very fast in practice. C's own qsort() is based on it.</>,
  },
];

const QS = [
  '#include <stdio.h>',
  '',
  'int partition(int a[], int low, int high) {',
  '    int pivot = a[high];',
  '    int i = low - 1;',
  '    for (int j = low; j < high; j++) {',
  '        if (a[j] < pivot) {',
  '            i++;',
  '            int t = a[i];',
  '            a[i] = a[j];',
  '            a[j] = t;',
  '        }',
  '    }',
  '    int t = a[i + 1];',
  '    a[i + 1] = a[high];',
  '    a[high] = t;',
  '    return i + 1;',
  '}',
  '',
  'void quickSort(int a[], int low, int high) {',
  '    if (low < high) {',
  '        int p = partition(a, low, high);',
  '        quickSort(a, low, p - 1);',
  '        quickSort(a, p + 1, high);',
  '    }',
  '}',
  '',
  'int main() {',
  '    int a[7] = {10, 80, 30, 90, 40, 50, 70};',
  '    quickSort(a, 0, 6);',
  '    for (int i = 0; i < 7; i++) printf("%d ", a[i]);',
  '    printf("\\n");',
  '    return 0;',
  '}',
];

const PART = [
  '#include <stdio.h>',
  '',
  'int main() {',
  '    int a[7] = {10, 80, 30, 90, 40, 50, 70};',
  '    int pivot = a[6], i = -1, t;',
  '    for (int j = 0; j < 6; j++) {',
  '        if (a[j] < pivot) {',
  '            i++;',
  '            t = a[i];',
  '            a[i] = a[j];',
  '            a[j] = t;',
  '        }',
  '    }',
  '    t = a[i + 1];',
  '    a[i + 1] = a[6];',
  '    a[6] = t;',
  '    printf("pivot 70 is now at index %d\\n", i + 1);',
  '    return 0;',
  '}',
];

const LAB = {
  starter: ['int partition(int a[], int low, int high) {', '    // pivot = a[high]. Move smaller values to the left,', '    // put the pivot right after them, and return its index.', '    return high;', '}'],
  sampleMain: ['int main() {', '    int a[5] = {7, 2, 9, 1, 5};', '    int p = partition(a, 0, 4);', '    printf("%d: ", p);', '    for (int i = 0; i < 5; i++) printf("%d ", a[i]);', '    return 0;', '}'],
  tests: [
    { name: 'pivot 5', main: ['int main() {', '    int a[5] = {7, 2, 9, 1, 5};', '    int p = partition(a, 0, 4);', '    printf("%d: ", p);', '    for (int i = 0; i < 5; i++) printf("%d ", a[i]);', '    return 0;', '}'], expect: '2: 2 1 5 7 9' },
    { name: 'pivot is the largest', main: ['int main() {', '    int a[4] = {3, 1, 2, 9};', '    int p = partition(a, 0, 3);', '    printf("%d: ", p);', '    for (int i = 0; i < 4; i++) printf("%d ", a[i]);', '    return 0;', '}'], expect: '3: 3 1 2 9' },
    { name: 'pivot is the smallest', main: ['int main() {', '    int a[4] = {6, 8, 7, 1};', '    int p = partition(a, 0, 3);', '    printf("%d: ", p);', '    for (int i = 0; i < 4; i++) printf("%d ", a[i]);', '    return 0;', '}'], expect: '0: 1 8 7 6', hidden: true },
    { name: 'sub-range only', main: ['int main() {', '    int a[6] = {100, 4, 8, 2, 6, 0};', '    int p = partition(a, 1, 4);', '    printf("%d: ", p);', '    for (int i = 0; i < 6; i++) printf("%d ", a[i]);', '    return 0;', '}'], expect: '3: 100 4 2 6 8 0', hidden: true },
  ],
  hints: ['pivot = a[high]; i = low - 1;', 'for (j = low; j < high; j++): if (a[j] < pivot) { i++; swap a[i] and a[j]; }', 'After the loop swap a[i + 1] and a[high], then return i + 1.'],
  solution: [
    'int partition(int a[], int low, int high) {',
    '    int pivot = a[high];',
    '    int i = low - 1, t;',
    '    for (int j = low; j < high; j++) {',
    '        if (a[j] < pivot) {',
    '            i++;',
    '            t = a[i];',
    '            a[i] = a[j];',
    '            a[j] = t;',
    '        }',
    '    }',
    '    t = a[i + 1];',
    '    a[i + 1] = a[high];',
    '    a[high] = t;',
    '    return i + 1;',
    '}',
  ],
};

const PREDICT: PredictLevel[] = [
  { code: ['// partition {4, 9, 2, 6} with pivot 6 (last)', '// final index of 6?'], output: '2', explain: '4 and 2 are smaller: 6 lands at index 2.' },
  { code: ['// quick sort on sorted {1, 2, 3, 4, 5}, pivot = last', '// how big is the left part each time?'], output: 'n − 1', explain: 'Very lopsided: the O(n²) worst case.' },
  { code: ['// average time of quick sort?'], output: 'O(n log n)', explain: 'Balanced partitions on average.' },
];

const BUGS: Bug[] = [
  {
    code: ['quickSort(a, low, p);', 'quickSort(a, p, high);'],
    options: ['Exclude the pivot: (low, p − 1) and (p + 1, high)', 'Use p / 2', 'Swap the calls', 'Nothing wrong'],
    answer: 0,
    fix: ['quickSort(a, low, p - 1);', 'quickSort(a, p + 1, high);'],
    explain: 'The pivot is already in place; including it can loop forever.',
  },
  {
    code: ['void quickSort(int a[], int low, int high) {', '    int p = partition(a, low, high);', '    …', '}'],
    options: ['Wrap it in if (low < high)', 'Use while', 'Return p', 'Nothing wrong'],
    answer: 0,
    fix: ['void quickSort(int a[], int low, int high) {', '    if (low < high) {', '        int p = partition(a, low, high);', '        …', '    }', '}'],
    explain: 'A range of 0 or 1 items must stop the recursion.',
  },
];

const FLASH: Flashcard[] = [
  { front: 'Quick sort idea?', back: 'Partition around a pivot, then sort both sides recursively' },
  { front: 'After partition, the pivot is…', back: 'In its final sorted position' },
  { front: 'Partition rule (Lomuto)?', back: 'if a[j] < pivot: i++, swap a[i], a[j]; finally swap a[i+1], a[high]' },
  { front: 'Average time?', back: 'O(n log n)' },
  { front: 'Worst time?', back: 'O(n²): bad pivots, e.g. sorted input with the last item as pivot' },
  { front: 'Extra memory?', back: 'O(log n) for the recursion (in place, no extra array)' },
];

export function QuickSort({ complete }: LessonContentProps) {
  return (
    <>
      <Section eyebrow="Start here" title="The easy version first">
        <StoryMode id="quick-sort" panels={STORY} />
        <Formula
          label="Quick sort"
          code="p = partition(a, low, high);  quickSort(low, p − 1);  quickSort(p + 1, high);"
          parts={[
            { text: 'partition', explain: 'pivot to its final place', color: '#ff9e6b' },
            { text: 'low … p − 1', explain: 'smaller side', color: '#7cb7ff' },
            { text: 'p + 1 … high', explain: 'bigger side', color: '#8fe3b4' },
          ]}
        />
      </Section>

      <Section eyebrow="Watch it sort" title="Full quick sort, every partition">
        <SortScene kind="quick" values={[38, 81, 22, 48, 13, 69, 93, 14, 45]} />
      </Section>

      <Section eyebrow="Be the algorithm" title="You partition the array">
        <AlgoGame id="dsa-part" title="Partition around 50" steps={partitionSteps([70, 20, 90, 10, 60, 30, 50])} finish="Smaller numbers on the left of 50, bigger on the right." />
      </Section>

      <Section eyebrow="Trace it" title="One partition, step by step">
        <ProgramRunner id="dsa-part" file="partition.c" goal="Partition the array around the last number (70)." lines={PART} />
        <TraceTable id="dsa-part" lines={PART} loopLine={5} watch={['j', 'i', 'a']} note="i is the end of the 'smaller than 70' zone. Only numbers smaller than 70 cause a swap." />
      </Section>

      <Section eyebrow="See it in a real program" title="Full quick sort">
        <ProgramRunner id="dsa-qs" file="quicksort.c" goal="Recursive quick sort with the Lomuto partition." lines={QS} maxSteps={4000} />
        <CallTrace id="dsa-qs" lines={QS} maxSteps={4000} note="Each partition returns where the pivot landed; quickSort then works on the two sides." />
      </Section>

      <Section eyebrow="Code it yourself" title="Write partition">
        <CodeLab id="dsa-partition" title="partition" task={<>Write <code>partition(a, low, high)</code>: use <code>a[high]</code> as the pivot, move smaller values to its left, put the pivot right after them, and <b>return the pivot's index</b>. The tests print the index and the array.</>} {...LAB} />
        <Callout kind="tip">The hidden test uses a sub-range (low = 1, high = 4). Make sure i starts at low − 1, not at −1.</Callout>
      </Section>

      <Section eyebrow="Complexity" title="How fast is it?">
        <ComplexityCard name="Quick sort" best="O(n log n)" avg="O(n log n)" worst="O(n²)" space="O(log n)" note="Worst case happens with very bad pivots. Choosing a random or middle pivot makes it very rare." />
      </Section>

      <Section eyebrow="Guided practice" title="Complete the program">
        <FillBlanks
          id="quick-sort"
          task={<>Complete quickSort.</>}
          lines={[
            ['void quickSort(int a[], int low, int high) {'],
            ['    if (', { id: 'q1', options: ['low < high', 'low > high', 'low == high', 'high > 0'], answer: 'low < high', hint: 'At least 2 items.' }, ') {'],
            ['        int p = partition(a, low, high);'],
            ['        quickSort(a, low, ', { id: 'q2', options: ['p - 1', 'p', 'p + 1', 'high'], answer: 'p - 1', hint: 'Left of the pivot.' }, ');'],
            ['        quickSort(a, ', { id: 'q3', options: ['p + 1', 'p', 'p - 1', 'low'], answer: 'p + 1', hint: 'Right of the pivot.' }, ', high);'],
            ['    }'],
            ['}'],
          ]}
          output={'sorted in place'}
        />
      </Section>

      <Section eyebrow="Think like the computer" title="Predict the output">
        <PredictOutput id="quick-sort" levels={PREDICT} />
      </Section>

      <Section eyebrow="Debugging" title="Bug hunt">
        <BugHunt id="quick-sort" bugs={BUGS} />
      </Section>

      <Section eyebrow="Remember it" title="Flashcards">
        <FlashCards id="quick-sort" cards={FLASH} />
      </Section>

      <Section eyebrow="Revise in 30 seconds" title="Cheat sheet and common doubts">
        <CheatSheet
          title="Quick sort"
          rows={[
            { left: 'Pivot', right: 'a[high] (Lomuto)' },
            { left: 'Zone', right: 'i = low − 1' },
            { left: 'Rule', right: 'a[j] < pivot → i++, swap' },
            { left: 'Finish', right: 'swap(a[i+1], a[high]), return i+1' },
            { left: 'Recurse', right: '(low, p−1) and (p+1, high)' },
            { left: 'Time', right: 'avg O(n log n), worst O(n²)' },
          ]}
          trick={
            <>
              <b>"Small left, pivot middle, big right, repeat".</b>
            </>
          }
        />
        <Doubts
          items={[
            { q: 'Quick sort or merge sort?', a: <p>Quick sort: in place, usually faster, but O(n²) worst case and not stable. Merge sort: always O(n log n) and stable, but needs O(n) extra memory.</p> },
            { q: 'How do I avoid the worst case?', a: <p>Pick a random pivot, or the middle element, or the median of the first, middle and last.</p> },
            { q: 'What is qsort?', a: <p>C's library sort in stdlib.h. You'll be able to use it after the pointers module (it needs a comparison function).</p> },
          ]}
        />
      </Section>

      <Quiz
        onComplete={complete}
        questions={[
          { q: 'After one partition, which element is in its final place?', options: ['The first', 'The pivot', 'The smallest', 'None'], answer: 1, explain: 'Smaller left, bigger right.' },
          { q: 'Quick sort average time?', options: ['O(n)', 'O(n log n)', 'O(n²)', 'O(log n)'], answer: 1, explain: 'Balanced splits.' },
          { q: 'Worst case happens when…', options: ['pivots split evenly', 'pivots are always the smallest or largest', 'n is even', 'there are duplicates'], answer: 1, explain: 'Lopsided partitions.' },
          { q: 'Does quick sort need a merge step?', options: ['Yes', 'No', 'Only for odd n', 'Only for strings'], answer: 1, explain: 'Partitioning already puts things on the correct side.' },
        ]}
      />
    </>
  );
}
