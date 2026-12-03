import { Callout, Quiz, Section } from '@/components/learn/LessonKit';
import { CheatSheet, Doubts, FillBlanks, Formula, StoryMode, type StoryPanel } from '@/components/learn/EasyKit';
import { BugHunt, FlashCards, PredictOutput, type Bug, type Flashcard, type PredictLevel } from '@/components/learn/ExtraKit';
import { AlgoGame, ComplexityCard, pairSumSteps, windowSteps } from '@/components/learn/DsaGames';
import { SlidingWindowScene, TwoPointerScene } from '@/components/learn/DsaVisuals';
import { CodeLab } from '@/components/learn/CodeLab';
import { ProgramRunner } from '@/components/learn/ProgramRunner';
import { TraceTable } from '@/components/learn/TraceTable';
import type { LessonContentProps } from '../../LessonPage';

const STORY: StoryPanel[] = [
  {
    mood: 'talk',
    title: 'Find two numbers that add to 15',
    text: (
      <>
        The slow way: try every pair, which is two nested loops, O(n²). But if the array is <b>sorted</b>, there is a clever trick that needs only one pass.
      </>
    ),
  },
  {
    mood: 'think',
    title: 'Two pointers from both ends',
    text: (
      <>
        Put L at the start and R at the end. If a[L] + a[R] is <b>too small</b>, move L right (bigger number). If it is <b>too big</b>, move R left
        (smaller number). If it is equal, found!
      </>
    ),
  },
  {
    mood: 'work',
    title: 'Watch L and R move',
    text: <>Pick a target and press Play. Try 25 too: there is no pair, and the pointers prove it by meeting in the middle.</>,
    visual: <TwoPointerScene />,
  },
  {
    mood: 'think',
    title: 'Sliding window',
    text: (
      <>
        Best total of any <b>k</b> neighbouring numbers? Don't add k numbers again for every position. Slide the window: <b>add the new number on the right,
        subtract the one that left on the left</b>.
      </>
    ),
    visual: <SlidingWindowScene />,
  },
  {
    mood: 'happy',
    title: 'Why it is fast',
    text: <>Each pointer only moves forward (or backward) and never comes back. So the total work is about n steps: O(n) instead of O(n²) or O(n·k).</>,
  },
  {
    mood: 'celebrate',
    title: 'Interview favourites',
    text: <>Pair sum, reversing an array, removing duplicates, best k-day sales, longest substring… all use two pointers or a window.</>,
  },
];

const PAIR = [
  '#include <stdio.h>',
  '',
  'int main() {',
  '    int a[6] = {1, 3, 5, 7, 10, 12};',
  '    int target = 15;',
  '    int L = 0, R = 5, found = 0;',
  '    while (L < R) {',
  '        int s = a[L] + a[R];',
  '        if (s == target) {',
  '            found = 1;',
  '            break;',
  '        } else if (s < target) {',
  '            L++;',
  '        } else {',
  '            R--;',
  '        }',
  '    }',
  '    if (found) printf("%d + %d = %d\\n", a[L], a[R], target);',
  '    else printf("no pair\\n");',
  '    return 0;',
  '}',
];

const REV = [
  '#include <stdio.h>',
  '',
  'int main() {',
  '    int a[6] = {1, 2, 3, 4, 5, 6};',
  '    int L = 0, R = 5;',
  '    while (L < R) {',
  '        int t = a[L];',
  '        a[L] = a[R];',
  '        a[R] = t;',
  '        L++;',
  '        R--;',
  '    }',
  '    for (int i = 0; i < 6; i++) printf("%d ", a[i]);',
  '    printf("\\n");',
  '    return 0;',
  '}',
];

const WIN = [
  '#include <stdio.h>',
  '',
  'int main() {',
  '    int a[8] = {2, 1, 5, 1, 3, 2, 6, 1};',
  '    int k = 3, sum = 0;',
  '    for (int i = 0; i < k; i++) sum += a[i];',
  '    int best = sum;',
  '    for (int i = k; i < 8; i++) {',
  '        sum = sum + a[i] - a[i - k];',
  '        if (sum > best) best = sum;',
  '    }',
  '    printf("best sum of %d in a row = %d\\n", k, best);',
  '    return 0;',
  '}',
];

const LAB = {
  starter: ['int maxWindow(int a[], int n, int k) {', '    // return the largest sum of k neighbouring numbers', '    return 0;', '}'],
  sampleMain: ['int main() {', '    int a[6] = {4, 2, 7, 1, 8, 3};', '    printf("%d\\n", maxWindow(a, 6, 2));', '    return 0;', '}'],
  tests: [
    { name: 'k = 2', main: ['int main() {', '    int a[6] = {4, 2, 7, 1, 8, 3};', '    printf("%d", maxWindow(a, 6, 2));', '    return 0;', '}'], expect: '11' },
    { name: 'k = 3', main: ['int main() {', '    int a[8] = {2, 1, 5, 1, 3, 2, 6, 1};', '    printf("%d", maxWindow(a, 8, 3));', '    return 0;', '}'], expect: '11' },
    { name: 'best window is the first', main: ['int main() {', '    int a[5] = {9, 9, 1, 1, 1};', '    printf("%d", maxWindow(a, 5, 2));', '    return 0;', '}'], expect: '18', hidden: true },
    { name: 'negative numbers', main: ['int main() {', '    int a[5] = {-5, -2, -8, -1, -3};', '    printf("%d", maxWindow(a, 5, 2));', '    return 0;', '}'], expect: '-4', hidden: true },
    { name: 'k = n', main: ['int main() {', '    int a[4] = {1, 2, 3, 4};', '    printf("%d", maxWindow(a, 4, 4));', '    return 0;', '}'], expect: '10', hidden: true },
  ],
  hints: [
    'First add a[0] … a[k-1] into sum. Set best = sum (not 0, the numbers may be negative!).',
    'Then for i = k to n-1: sum = sum + a[i] - a[i - k];',
    'After each slide: if (sum > best) best = sum; Finally return best.',
  ],
  solution: [
    'int maxWindow(int a[], int n, int k) {',
    '    int sum = 0;',
    '    for (int i = 0; i < k; i++) sum += a[i];',
    '    int best = sum;',
    '    for (int i = k; i < n; i++) {',
    '        sum = sum + a[i] - a[i - k];',
    '        if (sum > best) best = sum;',
    '    }',
    '    return best;',
    '}',
  ],
};

const PREDICT: PredictLevel[] = [
  { code: ['// sorted {2, 4, 6, 9}, target 13', '// L=0 R=3: 2+9 = 11 < 13 → which pointer moves?'], output: 'L', explain: 'Too small: we need a bigger number.' },
  { code: ['// window k = 2 over {3, 1, 4, 1}', '// window sums?'], output: '4 5 5', explain: '3+1, 1+4, 4+1.' },
  { code: ['// sum = 10, the window drops 2 and adds 7', '// new sum?'], output: '15', explain: '10 − 2 + 7.' },
];

const BUGS: Bug[] = [
  {
    code: ['int best = 0;', 'for (...) { sum = sum + a[i] - a[i - k]; if (sum > best) best = sum; }'],
    question: 'All numbers are negative and it prints 0. Why?',
    options: ['Start best at the first window sum', 'Use >=', 'Start sum at 1', 'Nothing wrong'],
    answer: 0,
    fix: ['int best = sum;   // sum of the first k numbers'],
    explain: 'No window may have sum 0. Start with a real window.',
  },
  {
    code: ['while (L <= R) {', '    if (a[L] + a[R] == target) …'],
    options: ['Use L < R: a pair needs two different positions', 'Use L > R', 'Start R at n', 'Nothing wrong'],
    answer: 0,
    fix: ['while (L < R) {'],
    explain: 'When L == R it would use the same number twice.',
  },
];

const FLASH: Flashcard[] = [
  { front: 'Two pointers needs…', back: 'Usually a sorted array (for pair sum)' },
  { front: 'Sum too small?', back: 'Move L right' },
  { front: 'Sum too big?', back: 'Move R left' },
  { front: 'Sliding window update?', back: 'sum = sum + a[i] - a[i - k]' },
  { front: 'Time of both tricks?', back: 'O(n)' },
  { front: 'Reverse in place?', back: 'Swap a[L], a[R]; L++, R-- while L < R' },
];

export function TwoPointers({ complete }: LessonContentProps) {
  return (
    <>
      <Section eyebrow="Start here" title="The easy version first">
        <StoryMode id="two-pointers" panels={STORY} />
        <Formula
          label="Two patterns"
          code="while (L < R) move L or R;      sum = sum + a[i] − a[i − k];"
          parts={[
            { text: 'L < R', explain: 'pointers walk toward each other', color: '#7cb7ff' },
            { text: '+ a[i]', explain: 'new number enters the window', color: '#8fe3b4' },
            { text: '− a[i − k]', explain: 'old number leaves', color: '#ff9e6b' },
          ]}
        />
      </Section>

      <Section eyebrow="Be the algorithm" title="Move the pointers">
        <AlgoGame id="dsa-pair" title="Pair with sum 21 in a sorted array" steps={pairSumSteps([2, 5, 6, 9, 12, 14, 17], 21)} finish="Each step throws away one number for good. That's why one pass is enough." />
        <AlgoGame id="dsa-window" title="Best window of size 3" steps={windowSteps([2, 1, 5, 1, 3, 2, 6, 1], 3)} finish="Each slide costs one add and one subtract, whatever k is." />
      </Section>

      <Section eyebrow="Trace it" title="Pair sum with two pointers">
        <ProgramRunner id="dsa-pair" file="pairsum.c" goal="Find two numbers that add to 15 in a sorted array." lines={PAIR} />
        <TraceTable id="dsa-pair" lines={PAIR} loopLine={6} watch={['L', 'R', 's']} note="Only 2 checks instead of trying all 15 pairs." />
      </Section>

      <Section eyebrow="See it in a real program" title="Reverse in place, then the sliding window">
        <ProgramRunner id="dsa-rev2" file="reverse.c" goal="Swap from both ends toward the middle." lines={REV} />
        <ProgramRunner id="dsa-win" file="window.c" goal="Largest sum of 3 numbers in a row." lines={WIN} />
        <TraceTable id="dsa-win" lines={WIN} loopLine={7} watch={['i', 'sum', 'best']} note="sum changes by (new number − old number) each time." />
        <Callout kind="tip">Reversing swaps only n / 2 times: L and R meet in the middle.</Callout>
      </Section>

      <Section eyebrow="Code it yourself" title="Best window">
        <CodeLab id="dsa-window" title="maxWindow" task={<>Write <code>maxWindow(a, n, k)</code> that returns the <b>largest sum of k neighbouring numbers</b>. Use the sliding window (one pass). The hidden tests include all-negative numbers.</>} {...LAB} />
      </Section>

      <Section eyebrow="Complexity" title="How fast is it?">
        <ComplexityCard name="Two pointers / sliding window" best="O(n)" avg="O(n)" worst="O(n)" space="O(1)" note="Versus O(n²) for checking every pair, or O(n·k) for re-adding every window." />
      </Section>

      <Section eyebrow="Guided practice" title="Complete the program">
        <FillBlanks
          id="two-pointers"
          task={<>Complete pair sum on a sorted array.</>}
          lines={[
            ['while (', { id: 't1', options: ['L < R', 'L <= R', 'L > R', 'R < n'], answer: 'L < R', hint: 'Two different positions.' }, ') {'],
            ['    int s = a[L] + a[R];'],
            ['    if (s == target) break;'],
            ['    else if (s < target) ', { id: 't2', options: ['L++', 'R--', 'L--', 'R++'], answer: 'L++', hint: 'Need bigger.' }, ';'],
            ['    else ', { id: 't3', options: ['R--', 'L++', 'R++', 'L--'], answer: 'R--', hint: 'Need smaller.' }, ';'],
            ['}'],
          ]}
          output={'finds the pair in one pass'}
        />
      </Section>

      <Section eyebrow="Think like the computer" title="Predict the output">
        <PredictOutput id="two-pointers" levels={PREDICT} />
      </Section>

      <Section eyebrow="Debugging" title="Bug hunt">
        <BugHunt id="two-pointers" bugs={BUGS} />
      </Section>

      <Section eyebrow="Remember it" title="Flashcards">
        <FlashCards id="two-pointers" cards={FLASH} />
      </Section>

      <Section eyebrow="Revise in 30 seconds" title="Cheat sheet and common doubts">
        <CheatSheet
          title="Two pointers and windows"
          rows={[
            { left: 'Pair sum', right: 'sorted, L = 0, R = n − 1' },
            { left: 'Too small', right: 'L++' },
            { left: 'Too big', right: 'R--' },
            { left: 'Reverse', right: 'swap, L++, R--' },
            { left: 'Window', right: 'sum += a[i] − a[i−k]' },
            { left: 'Time', right: 'O(n), space O(1)' },
          ]}
          trick={
            <>
              <b>"Squeeze from both ends, or slide a frame".</b>
            </>
          }
        />
        <Doubts
          items={[
            { q: 'What if the array is not sorted?', a: <p>Sort it first (O(n log n)), or use hashing (next lesson) to find pairs in O(n).</p> },
            { q: 'Fixed vs variable window?', a: <p>Here k is fixed. In a variable window, the left end moves only when a condition breaks (e.g. longest part with sum ≤ S). Same idea, slightly more logic.</p> },
          ]}
        />
      </Section>

      <Quiz
        onComplete={complete}
        questions={[
          { q: 'Pair sum with two pointers needs the array to be…', options: ['sorted', 'reversed', 'small', 'all positive'], answer: 0, explain: 'So moving L/R makes the sum bigger/smaller.' },
          { q: 'a[L] + a[R] > target. Move…', options: ['L right', 'R left', 'both', 'neither'], answer: 1, explain: 'Need a smaller sum.' },
          { q: 'Sliding window update?', options: ['sum = a[i]', 'sum += a[i] − a[i − k]', 'sum *= k', 'sum = 0'], answer: 1, explain: 'Add new, drop old.' },
          { q: 'Time of the sliding window?', options: ['O(n·k)', 'O(n)', 'O(n²)', 'O(log n)'], answer: 1, explain: 'One pass.' },
        ]}
      />
    </>
  );
}
