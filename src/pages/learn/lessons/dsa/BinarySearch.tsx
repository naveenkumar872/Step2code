import { Callout, Quiz, Section, TryIt } from '@/components/learn/LessonKit';
import { CheatSheet, Doubts, FillBlanks, Formula, StoryMode, type StoryPanel } from '@/components/learn/EasyKit';
import { BugHunt, FlashCards, PredictOutput, type Bug, type Flashcard, type PredictLevel } from '@/components/learn/ExtraKit';
import { AlgoGame, binarySearchSteps, ComplexityCard, SearchRaceScene } from '@/components/learn/DsaGames';
import { CodeLab } from '@/components/learn/CodeLab';
import { ProgramRunner } from '@/components/learn/ProgramRunner';
import { CallTrace, TraceTable } from '@/components/learn/TraceTable';
import type { LessonContentProps } from '../../LessonPage';

const STORY: StoryPanel[] = [
  {
    mood: 'talk',
    title: 'Guess my number',
    text: (
      <>
        "I'm thinking of a number from 1 to 100." Smart guessers say 50 first. "Higher!" → 75. "Lower!" → 62… Every guess throws away <b>half</b> the
        numbers. That's <b>binary search</b>.
      </>
    ),
  },
  {
    mood: 'think',
    title: 'Only on SORTED data',
    text: (
      <>
        Binary search works only if the array is <b>sorted</b>. Then a[mid] tells you which half can contain the key: smaller keys are on the left, bigger on
        the right.
      </>
    ),
  },
  {
    mood: 'work',
    title: 'Try it: the race',
    text: <>Linear vs binary on the same sorted numbers. Binary finds anything in at most 5 checks for 31 items.</>,
    visual: <SearchRaceScene />,
  },
  {
    mood: 'happy',
    title: 'Three variables: low, high, mid',
    text: (
      <>
        low = 0, high = n − 1. Repeat while low ≤ high: mid = (low + high) / 2. Equal → found. Key smaller → high = mid − 1. Key bigger → low = mid + 1.
      </>
    ),
  },
  {
    mood: 'sad',
    title: 'Off-by-one traps',
    text: <>while (low &lt; high) misses the last box. high = mid (instead of mid − 1) can loop forever. Follow the pattern exactly.</>,
  },
  {
    mood: 'celebrate',
    title: 'O(log n): incredibly fast',
    text: <>1,000,000 sorted items need at most 20 checks. Linear search could need a million.</>,
  },
];

const BIN = [
  '#include <stdio.h>',
  '',
  'int main() {',
  '    int a[10] = {3, 8, 15, 21, 34, 42, 50, 67, 72, 91};',
  '    int key, low = 0, high = 9, mid, pos = -1;',
  '    scanf("%d", &key);',
  '    while (low <= high) {',
  '        mid = (low + high) / 2;',
  '        if (a[mid] == key) {',
  '            pos = mid;',
  '            break;',
  '        } else if (key < a[mid]) {',
  '            high = mid - 1;',
  '        } else {',
  '            low = mid + 1;',
  '        }',
  '    }',
  '    if (pos == -1) printf("%d not found\\n", key);',
  '    else printf("%d found at index %d\\n", key, pos);',
  '    return 0;',
  '}',
];

const REC = [
  '#include <stdio.h>',
  '',
  'int bs(int a[], int low, int high, int key) {',
  '    if (low > high) return -1;',
  '    int mid = (low + high) / 2;',
  '    if (a[mid] == key) return mid;',
  '    if (key < a[mid]) return bs(a, low, mid - 1, key);',
  '    return bs(a, mid + 1, high, key);',
  '}',
  '',
  'int main() {',
  '    int a[8] = {2, 5, 9, 14, 20, 27, 33, 40};',
  '    printf("27 is at %d\\n", bs(a, 0, 7, 27));',
  '    return 0;',
  '}',
];

const LAB = {
  starter: ['int binarySearch(int a[], int n, int key) {', '    // a is sorted. Return the index of key, or -1.', '    int low = 0, high = n - 1;', '    return -1;', '}'],
  sampleMain: ['int main() {', '    int a[7] = {3, 8, 15, 21, 34, 50, 72};', '    printf("%d\\n", binarySearch(a, 7, 34));', '    return 0;', '}'],
  tests: [
    { name: 'key in the right half', main: ['int main() {', '    int a[7] = {3, 8, 15, 21, 34, 50, 72};', '    printf("%d", binarySearch(a, 7, 34));', '    return 0;', '}'], expect: '4' },
    { name: 'first element', main: ['int main() {', '    int a[7] = {3, 8, 15, 21, 34, 50, 72};', '    printf("%d", binarySearch(a, 7, 3));', '    return 0;', '}'], expect: '0' },
    { name: 'last element', main: ['int main() {', '    int a[7] = {3, 8, 15, 21, 34, 50, 72};', '    printf("%d", binarySearch(a, 7, 72));', '    return 0;', '}'], expect: '6', hidden: true },
    { name: 'missing key', main: ['int main() {', '    int a[7] = {3, 8, 15, 21, 34, 50, 72};', '    printf("%d", binarySearch(a, 7, 40));', '    return 0;', '}'], expect: '-1', hidden: true },
    { name: 'one element', main: ['int main() {', '    int a[1] = {9};', '    printf("%d %d", binarySearch(a, 1, 9), binarySearch(a, 1, 4));', '    return 0;', '}'], expect: '0 -1', hidden: true },
  ],
  hints: ['Loop while (low <= high).', 'Inside: mid = (low + high) / 2; if a[mid] == key return mid;', 'If key < a[mid] set high = mid - 1, else low = mid + 1. After the loop return -1.'],
  solution: [
    'int binarySearch(int a[], int n, int key) {',
    '    int low = 0, high = n - 1;',
    '    while (low <= high) {',
    '        int mid = (low + high) / 2;',
    '        if (a[mid] == key) return mid;',
    '        if (key < a[mid]) high = mid - 1;',
    '        else low = mid + 1;',
    '    }',
    '    return -1;',
    '}',
  ],
};

const PREDICT: PredictLevel[] = [
  { code: ['// a = {1, 3, 5, 7, 9, 11, 13}, key = 11', '// first mid index?'], output: '3', explain: '(0 + 6) / 2 = 3, a[3] = 7.' },
  { code: ['// same array, key = 11', '// second mid index?'], output: '5', explain: '11 > 7 → low = 4; (4 + 6) / 2 = 5 → found.' },
  { code: ['// max checks for 1000 sorted items?'], output: '10', explain: '2¹⁰ = 1024.' },
  { code: ['// binary search on {9, 2, 7, 4} for 7?'], output: 'unreliable', explain: 'The array is not sorted, so binary search may miss it.' },
];

const BUGS: Bug[] = [
  {
    code: ['while (low < high) {', '    mid = (low + high) / 2;', '    …', '}'],
    question: 'It misses keys sitting at the last remaining box. Fix?',
    options: ['Use low <= high', 'Use mid + 1', 'Use high = n', 'Nothing wrong'],
    answer: 0,
    fix: ['while (low <= high) {'],
    explain: 'When low == high there is still one box to check.',
  },
  {
    code: ['if (key < a[mid]) high = mid;', 'else low = mid;'],
    options: ['Use mid − 1 and mid + 1, or it can loop forever', 'Use mid / 2', 'Swap them', 'Nothing wrong'],
    answer: 0,
    fix: ['if (key < a[mid]) high = mid - 1;', 'else low = mid + 1;'],
    explain: 'a[mid] was already checked: exclude it.',
  },
];

const FLASH: Flashcard[] = [
  { front: 'Binary search needs…', back: 'A SORTED array' },
  { front: 'mid = ?', back: '(low + high) / 2' },
  { front: 'key < a[mid] →', back: 'high = mid − 1' },
  { front: 'key > a[mid] →', back: 'low = mid + 1' },
  { front: 'Loop condition?', back: 'while (low <= high)' },
  { front: 'Time complexity?', back: 'O(log n)' },
  { front: 'Checks for 1,000,000 items?', back: 'At most about 20' },
];

export function BinarySearch({ complete }: LessonContentProps) {
  return (
    <>
      <Section eyebrow="Start here" title="The easy version first">
        <StoryMode id="binary-search" panels={STORY} />
        <Formula
          label="Binary search"
          code="mid = (low + high) / 2;   ==  found   <  high = mid − 1   >  low = mid + 1"
          parts={[
            { text: 'mid', explain: 'check the middle', color: '#ffd98f' },
            { text: 'high = mid − 1', explain: 'keep the left half', color: '#7cb7ff' },
            { text: 'low = mid + 1', explain: 'keep the right half', color: '#8fe3b4' },
          ]}
        />
      </Section>

      <Section eyebrow="Play with it" title="Linear vs binary">
        <TryIt title="Search race" hint="Try 50, which is not in the list.">
          <SearchRaceScene />
        </TryIt>
      </Section>

      <Section eyebrow="Be the algorithm" title="You are binary search">
        <AlgoGame id="dsa-bs-72" title="Find 72" steps={binarySearchSteps([3, 8, 15, 21, 34, 42, 50, 67, 72, 91], 72)} finish="Found in 3 checks out of 10 boxes." />
        <AlgoGame id="dsa-bs-10" title="Find 10 (it is missing!)" steps={binarySearchSteps([3, 8, 15, 21, 34, 42, 50, 67, 72, 91], 10)} finish="When low passes high, the key is not there." />
      </Section>

      <Section eyebrow="See it in a real program" title="Iterative binary search">
        <ProgramRunner
          id="dsa-bin"
          file="binary.c"
          goal="Search a sorted array of 10 numbers."
          lines={BIN}
          input={'67\n'}
          inputPresets={[
            { label: 'Find 67', value: '67\n' },
            { label: 'Find 3 (first)', value: '3\n' },
            { label: 'Find 91 (last)', value: '91\n' },
            { label: 'Find 40 (missing)', value: '40\n' },
          ]}
        />
        <TraceTable id="dsa-bin" lines={BIN} loopLine={6} watch={['low', 'high', 'mid']} input={'67\n'} note="Each row the range [low, high] is about half as wide as before." />
      </Section>

      <Section eyebrow="Recursive version" title="Binary search with recursion">
        <ProgramRunner id="dsa-binrec" file="binrec.c" goal="The same idea, calling itself on one half." lines={REC} />
        <CallTrace id="dsa-binrec" lines={REC} note="Each call works on a smaller range. The answer is passed straight back." />
      </Section>

      <Section eyebrow="Code it yourself" title="Write binary search">
        <CodeLab id="dsa-binsearch" title="binarySearch" task={<>Complete <code>binarySearch(a, n, key)</code> for a <b>sorted</b> array: return the index of key, or <b>-1</b>. Five tests check the first, last, missing and one-element cases.</>} {...LAB} />
      </Section>

      <Section eyebrow="Complexity" title="How fast is it?">
        <ComplexityCard name="Binary search" best="O(1)" avg="O(log n)" worst="O(log n)" space="O(1)" note="Best case: the key is the first middle. Recursive version uses O(log n) stack space." />
        <Callout kind="remember">Sorting first costs O(n log n). Binary search pays off when you search the same data many times.</Callout>
      </Section>

      <Section eyebrow="Guided practice" title="Complete the program">
        <FillBlanks
          id="binary-search"
          task={<>Fill in the binary search loop.</>}
          lines={[
            ['while (low ', { id: 'b1', options: ['<=', '<', '>', '!='], answer: '<=', hint: 'One box is still a valid range.' }, ' high) {'],
            ['    mid = (low + high) / 2;'],
            ['    if (a[mid] == key) return mid;'],
            ['    if (key < a[mid]) high = ', { id: 'b2', options: ['mid - 1', 'mid', 'mid + 1', 'low'], answer: 'mid - 1', hint: 'Exclude mid.' }, ';'],
            ['    else low = ', { id: 'b3', options: ['mid + 1', 'mid', 'mid - 1', 'high'], answer: 'mid + 1', hint: 'Exclude mid.' }, ';'],
            ['}'],
          ]}
          output={'return -1 after the loop'}
        />
      </Section>

      <Section eyebrow="Think like the computer" title="Predict the output">
        <PredictOutput id="binary-search" levels={PREDICT} />
      </Section>

      <Section eyebrow="Debugging" title="Bug hunt">
        <BugHunt id="binary-search" bugs={BUGS} />
      </Section>

      <Section eyebrow="Remember it" title="Flashcards">
        <FlashCards id="binary-search" cards={FLASH} />
      </Section>

      <Section eyebrow="Revise in 30 seconds" title="Cheat sheet and common doubts">
        <CheatSheet
          title="Binary search"
          rows={[
            { left: 'Needs', right: 'Sorted array' },
            { left: 'Start', right: 'low = 0, high = n − 1' },
            { left: 'Loop', right: 'while (low <= high)' },
            { left: 'mid', right: '(low + high) / 2' },
            { left: 'Move', right: 'high = mid − 1 / low = mid + 1' },
            { left: 'Time', right: 'O(log n)' },
          ]}
          trick={
            <>
              <b>"Check the middle, throw away half".</b>
            </>
          }
        />
        <Doubts
          items={[
            { q: 'What if the array has duplicates?', a: <p>Binary search finds one of them, not necessarily the first. Finding the first needs a small change: on a match, save it and keep searching left.</p> },
            { q: 'Why low + (high − low) / 2 in some books?', a: <p>For huge arrays, low + high can overflow an int. low + (high − low) / 2 gives the same mid safely.</p> },
            { q: 'Can I binary search a descending array?', a: <p>Yes, just flip the comparisons: if key &gt; a[mid] go left.</p> },
          ]}
        />
      </Section>

      <Quiz
        onComplete={complete}
        questions={[
          { q: 'Binary search requires the array to be…', options: ['small', 'sorted', 'of strings', 'even length'], answer: 1, explain: 'Otherwise the halves mean nothing.' },
          { q: 'low = 4, high = 9. mid = ?', options: ['6', '6.5', '7', '5'], answer: 0, explain: '13 / 2 = 6 (int division).' },
          { q: 'Key is bigger than a[mid]. Next…', options: ['high = mid − 1', 'low = mid + 1', 'mid++', 'stop'], answer: 1, explain: 'Keep the right half.' },
          { q: 'Time complexity?', options: ['O(n)', 'O(n²)', 'O(log n)', 'O(1)'], answer: 2, explain: 'Halving each step.' },
        ]}
      />
    </>
  );
}
