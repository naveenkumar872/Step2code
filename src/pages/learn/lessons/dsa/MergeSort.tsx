import { Callout, Quiz, Section, TryIt } from '@/components/learn/LessonKit';
import { CheatSheet, Doubts, FillBlanks, Formula, StoryMode, type StoryPanel } from '@/components/learn/EasyKit';
import { BugHunt, FlashCards, PredictOutput, type Bug, type Flashcard, type PredictLevel } from '@/components/learn/ExtraKit';
import { AlgoGame, ComplexityCard, mergeSteps, MergeTreeScene } from '@/components/learn/DsaGames';
import { CodeLab } from '@/components/learn/CodeLab';
import { ProgramRunner } from '@/components/learn/ProgramRunner';
import { CallTrace, TraceTable } from '@/components/learn/TraceTable';
import type { LessonContentProps } from '../../LessonPage';

const STORY: StoryPanel[] = [
  {
    mood: 'talk',
    title: 'Divide and conquer',
    text: (
      <>
        Sorting 1000 answer sheets alone is hard. Split them between two friends, who split theirs again… until everyone holds ONE sheet (already sorted!).
        Then everyone <b>merges</b> their sorted piles back together. That's <b>merge sort</b>.
      </>
    ),
  },
  {
    mood: 'work',
    title: 'Try it: split, then merge',
    text: <>Watch 8 numbers split down to single boxes, then merge back up into one sorted array.</>,
    visual: <MergeTreeScene />,
  },
  {
    mood: 'think',
    title: 'The magic is in merging',
    text: (
      <>
        Merging two <b>sorted</b> piles is easy: compare the two top cards, take the smaller, repeat. One pass, no going back.
      </>
    ),
  },
  {
    mood: 'happy',
    title: 'Recursion does the splitting',
    text: (
      <>
        mergeSort(a, l, r): if there's one item, stop. Otherwise sort the left half, sort the right half (both recursive calls), then merge them.
      </>
    ),
    visual: <div className="mini-code">{'void mergeSort(int a[], int l, int r) {\n    if (l >= r) return;\n    int m = (l + r) / 2;\n    mergeSort(a, l, m);\n    mergeSort(a, m + 1, r);\n    merge(a, l, m, r);\n}'}</div>,
  },
  {
    mood: 'sad',
    title: 'It needs extra space',
    text: <>Merging needs a temporary array to hold the result, so merge sort uses O(n) extra memory.</>,
  },
  {
    mood: 'celebrate',
    title: 'O(n log n), always',
    text: <>log n levels of splitting × n work per level. 1,000,000 items: about 20 million steps, instead of 1,000,000,000,000 for an O(n²) sort.</>,
  },
];

const MERGE2 = [
  '#include <stdio.h>',
  '',
  'int main() {',
  '    int A[4] = {3, 9, 14, 20};',
  '    int B[3] = {5, 9, 30};',
  '    int C[7];',
  '    int i = 0, j = 0, k = 0;',
  '    while (i < 4 && j < 3) {',
  '        if (A[i] <= B[j]) C[k++] = A[i++];',
  '        else C[k++] = B[j++];',
  '    }',
  '    while (i < 4) C[k++] = A[i++];',
  '    while (j < 3) C[k++] = B[j++];',
  '    for (int x = 0; x < 7; x++) printf("%d ", C[x]);',
  '    printf("\\n");',
  '    return 0;',
  '}',
];

const MSORT = [
  '#include <stdio.h>',
  '',
  'void merge(int a[], int l, int m, int r) {',
  '    int t[8];',
  '    int i = l, j = m + 1, k = 0;',
  '    while (i <= m && j <= r) {',
  '        if (a[i] <= a[j]) t[k++] = a[i++];',
  '        else t[k++] = a[j++];',
  '    }',
  '    while (i <= m) t[k++] = a[i++];',
  '    while (j <= r) t[k++] = a[j++];',
  '    for (int x = 0; x < k; x++) a[l + x] = t[x];',
  '}',
  '',
  'void mergeSort(int a[], int l, int r) {',
  '    if (l >= r) return;',
  '    int m = (l + r) / 2;',
  '    mergeSort(a, l, m);',
  '    mergeSort(a, m + 1, r);',
  '    merge(a, l, m, r);',
  '}',
  '',
  'int main() {',
  '    int a[6] = {38, 27, 43, 3, 9, 82};',
  '    mergeSort(a, 0, 5);',
  '    for (int i = 0; i < 6; i++) printf("%d ", a[i]);',
  '    printf("\\n");',
  '    return 0;',
  '}',
];

const LAB = {
  starter: ['void mergeArrays(int A[], int n, int B[], int m, int C[]) {', '    // A (n items) and B (m items) are sorted.', '    // Fill C with all n + m items in sorted order.', '}'],
  sampleMain: ['int main() {', '    int A[3] = {1, 4, 9}, B[3] = {2, 3, 10}, C[6];', '    mergeArrays(A, 3, B, 3, C);', '    for (int i = 0; i < 6; i++) printf("%d ", C[i]);', '    return 0;', '}'],
  tests: [
    { name: 'equal sizes', main: ['int main() {', '    int A[3] = {1, 4, 9}, B[3] = {2, 3, 10}, C[6];', '    mergeArrays(A, 3, B, 3, C);', '    for (int i = 0; i < 6; i++) printf("%d ", C[i]);', '    return 0;', '}'], expect: '1 2 3 4 9 10' },
    { name: 'B finishes first', main: ['int main() {', '    int A[4] = {5, 6, 7, 8}, B[2] = {1, 2}, C[6];', '    mergeArrays(A, 4, B, 2, C);', '    for (int i = 0; i < 6; i++) printf("%d ", C[i]);', '    return 0;', '}'], expect: '1 2 5 6 7 8' },
    { name: 'A finishes first', main: ['int main() {', '    int A[2] = {1, 2}, B[3] = {3, 4, 5}, C[5];', '    mergeArrays(A, 2, B, 3, C);', '    for (int i = 0; i < 5; i++) printf("%d ", C[i]);', '    return 0;', '}'], expect: '1 2 3 4 5', hidden: true },
    { name: 'duplicates', main: ['int main() {', '    int A[3] = {2, 2, 7}, B[2] = {2, 7}, C[5];', '    mergeArrays(A, 3, B, 2, C);', '    for (int i = 0; i < 5; i++) printf("%d ", C[i]);', '    return 0;', '}'], expect: '2 2 2 7 7', hidden: true },
  ],
  hints: ['Use three indexes: i for A, j for B, k for C, all starting at 0.', 'While both have items: copy the smaller of A[i] and B[j] into C[k], and move that index on.', "Then copy whatever is left in A, and whatever is left in B (only one of them has items)."],
  solution: [
    'void mergeArrays(int A[], int n, int B[], int m, int C[]) {',
    '    int i = 0, j = 0, k = 0;',
    '    while (i < n && j < m) {',
    '        if (A[i] <= B[j]) C[k++] = A[i++];',
    '        else C[k++] = B[j++];',
    '    }',
    '    while (i < n) C[k++] = A[i++];',
    '    while (j < m) C[k++] = B[j++];',
    '}',
  ],
};

const PREDICT: PredictLevel[] = [
  { code: ['// merge {2, 8} and {3, 5}'], output: '2 3 5 8', explain: '2 < 3, 3 < 8, 5 < 8, then 8.' },
  { code: ['// merge sort of 8 items:', '// how many levels of splitting?'], output: '3', explain: '8 → 4 → 2 → 1: log₂8.' },
  { code: ['// comparisons to merge two sorted piles of 4?'], output: 'at most 7', explain: 'Each comparison places one item; the last one is free.' },
];

const BUGS: Bug[] = [
  {
    code: ['void mergeSort(int a[], int l, int r) {', '    int m = (l + r) / 2;', '    mergeSort(a, l, m);', '    mergeSort(a, m + 1, r);', '    merge(a, l, m, r);', '}'],
    options: ['Missing base case: if (l >= r) return;', 'Use m - 1', 'Call merge first', 'Nothing wrong'],
    answer: 0,
    fix: ['void mergeSort(int a[], int l, int r) {', '    if (l >= r) return;', '    …', '}'],
    explain: 'Without it the recursion never stops (stack overflow).',
  },
  {
    code: ['while (i < n && j < m) { … }', '// done!'],
    question: 'Some numbers are missing from C. Why?',
    options: ['Copy the leftover items of A and B after the loop', 'Use ||', 'Start k at 1', 'Nothing wrong'],
    answer: 0,
    fix: ['while (i < n) C[k++] = A[i++];', 'while (j < m) C[k++] = B[j++];'],
    explain: 'When one pile runs out, the other still has items.',
  },
];

const FLASH: Flashcard[] = [
  { front: 'Merge sort idea?', back: 'Split in halves until size 1, then merge sorted halves' },
  { front: 'Merge step?', back: 'Take the smaller front item of two sorted piles' },
  { front: 'Base case?', back: 'l >= r (0 or 1 item)' },
  { front: 'Time complexity?', back: 'O(n log n) in every case' },
  { front: 'Extra memory?', back: 'O(n) for the temporary array' },
  { front: 'Stable?', back: 'Yes (use <= when comparing)' },
];

export function MergeSort({ complete }: LessonContentProps) {
  return (
    <>
      <Section eyebrow="Start here" title="The easy version first">
        <StoryMode id="merge-sort" panels={STORY} />
        <Formula
          label="Merge sort"
          code="mergeSort(left half);  mergeSort(right half);  merge(both);"
          parts={[
            { text: 'split', explain: 'recursion halves the range', color: '#7cb7ff' },
            { text: 'merge', explain: 'combine two sorted halves', color: '#8fe3b4' },
          ]}
        />
      </Section>

      <Section eyebrow="Play with it" title="The split-and-merge tree">
        <TryIt title="Merge sort on 8 numbers" hint="Use Next level to go one step at a time.">
          <MergeTreeScene />
        </TryIt>
      </Section>

      <Section eyebrow="Be the algorithm" title="You do the merging">
        <AlgoGame id="dsa-merge" title="Merge two sorted halves" steps={mergeSteps([3, 27, 38, 43], [9, 10, 82])} finish="7 items merged with at most 6 comparisons." />
      </Section>

      <Section eyebrow="The key step" title="Merge two sorted arrays">
        <ProgramRunner id="dsa-merge2" file="merge.c" goal="Merge A and B into one sorted array C." lines={MERGE2} />
        <TraceTable id="dsa-merge2" lines={MERGE2} loopLine={7} watch={['i', 'j', 'k', 'C']} note="Every round copies exactly one item into C: whichever front item is smaller." />
      </Section>

      <Section eyebrow="See it in a real program" title="Full merge sort with recursion">
        <ProgramRunner id="dsa-msort" file="mergesort.c" goal="Sort 6 numbers with recursive merge sort." lines={MSORT} maxSteps={4000} />
        <CallTrace id="dsa-msort" lines={MSORT} maxSteps={4000} note="mergeSort splits down to single items (deepest indent), and every merge happens on the way back up." />
        <Callout kind="tip">Watch the memory panel during a merge: the call stack shows which piece mergeSort is working on, and t[] fills as the halves merge.</Callout>
      </Section>

      <Section eyebrow="Code it yourself" title="Write the merge">
        <CodeLab id="dsa-mergearrays" title="mergeArrays" task={<>Write <code>mergeArrays(A, n, B, m, C)</code>: A and B are sorted; fill C with all n + m items in sorted order. This is the heart of merge sort.</>} {...LAB} />
      </Section>

      <Section eyebrow="Complexity" title="How fast is it?">
        <ComplexityCard name="Merge sort" best="O(n log n)" avg="O(n log n)" worst="O(n log n)" space="O(n)" note="Always the same speed, and stable. The price is the extra array." />
      </Section>

      <Section eyebrow="Guided practice" title="Complete the program">
        <FillBlanks
          id="merge-sort"
          task={<>Complete mergeSort.</>}
          lines={[
            ['void mergeSort(int a[], int l, int r) {'],
            ['    if (', { id: 'm1', options: ['l >= r', 'l < r', 'r == 0', 'l == 0'], answer: 'l >= r', hint: 'One item: nothing to do.' }, ') return;'],
            ['    int m = (l + r) / 2;'],
            ['    mergeSort(a, l, ', { id: 'm2', options: ['m', 'm - 1', 'r', 'm + 1'], answer: 'm', hint: 'Left half ends at m.' }, ');'],
            ['    mergeSort(a, ', { id: 'm3', options: ['m + 1', 'm', 'l', '0'], answer: 'm + 1', hint: 'Right half starts after m.' }, ', r);'],
            ['    merge(a, l, m, r);'],
            ['}'],
          ]}
          output={'sorted!'}
        />
      </Section>

      <Section eyebrow="Think like the computer" title="Predict the output">
        <PredictOutput id="merge-sort" levels={PREDICT} />
      </Section>

      <Section eyebrow="Debugging" title="Bug hunt">
        <BugHunt id="merge-sort" bugs={BUGS} />
      </Section>

      <Section eyebrow="Remember it" title="Flashcards">
        <FlashCards id="merge-sort" cards={FLASH} />
      </Section>

      <Section eyebrow="Revise in 30 seconds" title="Cheat sheet and common doubts">
        <CheatSheet
          title="Merge sort"
          rows={[
            { left: 'Base case', right: 'if (l >= r) return;' },
            { left: 'Split', right: 'm = (l + r) / 2' },
            { left: 'Recurse', right: '(l, m) and (m + 1, r)' },
            { left: 'Merge', right: 'smaller front first, then leftovers' },
            { left: 'Time', right: 'O(n log n) always' },
            { left: 'Space', right: 'O(n)' },
          ]}
          trick={
            <>
              <b>"Split till one, merge till done".</b>
            </>
          }
        />
        <Doubts
          items={[
            { q: 'Why is one item "already sorted"?', a: <p>There is nothing to compare it with, so it's in order by definition. That's the base case.</p> },
            { q: 'Merge sort or quick sort?', a: <p>Merge sort is always O(n log n) and stable but needs extra memory. Quick sort is usually faster in practice and in place. Next lesson!</p> },
            { q: 'Where is merge sort used?', a: <p>Sorting huge files that don't fit in memory (external sorting), and in languages like Python and Java (Timsort is based on it).</p> },
          ]}
        />
      </Section>

      <Quiz
        onComplete={complete}
        questions={[
          { q: 'Merge sort time complexity?', options: ['O(n²)', 'O(n log n)', 'O(n)', 'O(log n)'], answer: 1, explain: 'log n levels × n work.' },
          { q: 'Merging {1, 6} with {2, 3} gives…', options: ['1 6 2 3', '1 2 3 6', '6 3 2 1', '2 3 1 6'], answer: 1, explain: 'Smaller front item first.' },
          { q: 'Extra memory of merge sort?', options: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'], answer: 2, explain: 'The temporary array.' },
          { q: 'Base case of mergeSort(a, l, r)?', options: ['l == r + 1', 'l >= r', 'r == n', 'm == 0'], answer: 1, explain: 'One or zero items.' },
        ]}
      />
    </>
  );
}
