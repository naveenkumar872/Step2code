import { Callout, Quiz, Section } from '@/components/learn/LessonKit';
import { CheatSheet, Doubts, FillBlanks, Formula, StoryMode, type StoryPanel } from '@/components/learn/EasyKit';
import { BugHunt, FlashCards, PredictOutput, type Bug, type Flashcard, type PredictLevel } from '@/components/learn/ExtraKit';
import { AlgoGame, ComplexityCard, insertionSteps } from '@/components/learn/DsaGames';
import { SortScene } from '@/components/learn/SortScenes';
import { CodeLab } from '@/components/learn/CodeLab';
import { ProgramRunner } from '@/components/learn/ProgramRunner';
import { TraceTable } from '@/components/learn/TraceTable';
import type { LessonContentProps } from '../../LessonPage';

const STORY: StoryPanel[] = [
  {
    mood: 'talk',
    title: 'Sorting cards in your hand',
    text: (
      <>
        Playing cards: you pick up one card at a time and slide it into the right place among the cards you already hold. The cards in your hand are always
        sorted. That's <b>insertion sort</b>.
      </>
    ),
  },
  {
    mood: 'work',
    title: 'Watch it: insert each card',
    text: <>Press Play. The purple card (key) is lifted out, bigger cards slide right to make a gap, and the key drops in. The code line that is running lights up.</>,
    visual: <SortScene kind="insertion" values={[12, 11, 13, 5, 6]} />,
  },
  {
    mood: 'think',
    title: 'Shift, then drop',
    text: (
      <>
        Save the card in <b>key</b>. Move every bigger card in the sorted part one step right (<b>a[j + 1] = a[j]</b>). Then drop key into the gap.
      </>
    ),
  },
  {
    mood: 'happy',
    title: 'Fast on nearly sorted data',
    text: <>If the array is already sorted, each card stays put after one comparison: only n steps! That's why insertion sort is used for small or almost-sorted data.</>,
  },
  {
    mood: 'sad',
    title: 'Slow on reversed data',
    text: <>Reverse order is the worst case: every card slides all the way to the front. About n²/2 shifts, so O(n²).</>,
  },
  {
    mood: 'celebrate',
    title: 'Stable and simple',
    text: <>Equal values keep their order, it sorts in place, and many real libraries use it for small arrays inside faster sorts.</>,
  },
];

const INS = [
  '#include <stdio.h>',
  '',
  'int main() {',
  '    int a[6] = {12, 11, 13, 5, 6, 7};',
  '    int n = 6, shifts = 0;',
  '    for (int i = 1; i < n; i++) {',
  '        int key = a[i];',
  '        int j = i - 1;',
  '        while (j >= 0 && a[j] > key) {',
  '            a[j + 1] = a[j];',
  '            j--;',
  '            shifts++;',
  '        }',
  '        a[j + 1] = key;',
  '    }',
  '    for (int i = 0; i < n; i++) printf("%d ", a[i]);',
  '    printf("\\n%d shifts\\n", shifts);',
  '    return 0;',
  '}',
];

const LAB = {
  starter: ['void insertionSort(int a[], int n) {', '    // sort a in ascending order using insertion sort', '}'],
  sampleMain: ['int main() {', '    int a[5] = {12, 11, 13, 5, 6};', '    insertionSort(a, 5);', '    for (int i = 0; i < 5; i++) printf("%d ", a[i]);', '    return 0;', '}'],
  tests: [
    { name: 'five numbers', main: ['int main() {', '    int a[5] = {12, 11, 13, 5, 6};', '    insertionSort(a, 5);', '    for (int i = 0; i < 5; i++) printf("%d ", a[i]);', '    return 0;', '}'], expect: '5 6 11 12 13' },
    { name: 'reverse order', main: ['int main() {', '    int a[4] = {8, 6, 4, 2};', '    insertionSort(a, 4);', '    for (int i = 0; i < 4; i++) printf("%d ", a[i]);', '    return 0;', '}'], expect: '2 4 6 8' },
    { name: 'one element', main: ['int main() {', '    int a[1] = {42};', '    insertionSort(a, 1);', '    printf("%d", a[0]);', '    return 0;', '}'], expect: '42', hidden: true },
    { name: 'duplicates and negatives', main: ['int main() {', '    int a[6] = {3, -1, 3, 0, -5, 3};', '    insertionSort(a, 6);', '    for (int i = 0; i < 6; i++) printf("%d ", a[i]);', '    return 0;', '}'], expect: '-5 -1 0 3 3 3', hidden: true },
  ],
  hints: ['for (i = 1; i < n; i++): save key = a[i] and set j = i - 1.', 'while (j >= 0 && a[j] > key) { a[j + 1] = a[j]; j--; }', 'After the while loop: a[j + 1] = key;'],
  solution: [
    'void insertionSort(int a[], int n) {',
    '    for (int i = 1; i < n; i++) {',
    '        int key = a[i];',
    '        int j = i - 1;',
    '        while (j >= 0 && a[j] > key) {',
    '            a[j + 1] = a[j];',
    '            j--;',
    '        }',
    '        a[j + 1] = key;',
    '    }',
    '}',
  ],
};

const PREDICT: PredictLevel[] = [
  { code: ['// insertion sort on {4, 3, 2, 1}', '// array after i = 1?'], output: '3 4 2 1', explain: '3 slides before 4.' },
  { code: ['// after i = 2?'], output: '2 3 4 1', explain: '2 slides to the front.' },
  { code: ['// shifts for an already sorted array of 6?'], output: '0', explain: 'No card moves.' },
  { code: ['// shifts for {6, 5, 4, 3, 2, 1}?'], output: '15', explain: '1 + 2 + 3 + 4 + 5.' },
];

const BUGS: Bug[] = [
  {
    code: ['while (a[j] > key && j >= 0) {', '    …', '}'],
    question: 'When j becomes -1, a[-1] is read first. Fix?',
    options: ['Check j >= 0 FIRST: while (j >= 0 && a[j] > key)', 'Use j > 0', 'Use ||', 'Nothing wrong'],
    answer: 0,
    fix: ['while (j >= 0 && a[j] > key) {'],
    explain: '&& stops at the first false part, so put the bounds check first.',
  },
  {
    code: ['while (j >= 0 && a[j] > a[i]) {', '    a[j + 1] = a[j];', '    j--;', '}'],
    options: ['Compare with the saved key: a[i] is overwritten by the first shift', 'Use a[j] < a[i]', 'Use i--', 'Nothing wrong'],
    answer: 0,
    fix: ['int key = a[i];', 'while (j >= 0 && a[j] > key) {'],
    explain: 'The first shift writes into a[i], losing the card. Save it in key first.',
  },
];

const FLASH: Flashcard[] = [
  { front: 'Insertion sort idea?', back: 'Take the next card and slide it into the sorted part' },
  { front: 'Why save key?', back: 'The first shift overwrites a[i]' },
  { front: 'Shift step?', back: 'a[j + 1] = a[j]; j--;' },
  { front: 'Best case?', back: 'O(n): already sorted' },
  { front: 'Worst case?', back: 'O(n²): reverse order' },
  { front: 'Stable?', back: 'Yes' },
];

export function InsertionSort({ complete }: LessonContentProps) {
  return (
    <>
      <Section eyebrow="Start here" title="The easy version first">
        <StoryMode id="insertion-sort" panels={STORY} />
        <Formula
          label="Insertion sort"
          code="key = a[i];  while (a[j] > key) a[j+1] = a[j--];  a[j+1] = key;"
          parts={[
            { text: 'key = a[i]', explain: 'pick up the card', color: '#ffd98f' },
            { text: 'a[j+1] = a[j]', explain: 'shift bigger cards right', color: '#7cb7ff' },
            { text: 'a[j+1] = key', explain: 'drop it in the gap', color: '#8fe3b4' },
          ]}
        />
      </Section>

      <Section eyebrow="Watch it sort" title="Insertion sort on 6 numbers">
        <SortScene kind="insertion" values={[5, 2, 4, 6, 1, 3]} />
      </Section>

      <Section eyebrow="Be the algorithm" title="Insert each card">
        <AlgoGame id="dsa-ins" title="Insertion sort: 6 numbers" steps={insertionSteps([12, 11, 13, 5, 6, 7])} finish="The sorted part grows by one card each round." />
      </Section>

      <Section eyebrow="See it in a real program" title="Insertion sort with a shift counter">
        <ProgramRunner id="dsa-ins" file="insertion.c" goal="Sort 6 numbers and count the shifts." lines={INS} maxSteps={3000} />
      </Section>

      <Section eyebrow="Trace it" title="The array after every insert">
        <TraceTable id="dsa-ins" lines={INS} loopLine={5} watch={['i', 'a', 'shifts']} maxSteps={3000} note="Before each row, a[0..i−1] is sorted. Watch which boxes turn green: the shifted cards and the inserted key." />
      </Section>

      <Section eyebrow="Code it yourself" title="Write insertion sort">
        <CodeLab id="dsa-insertion" title="insertionSort" task={<>Write <code>insertionSort(a, n)</code> that sorts the array in ascending order.</>} {...LAB} />
      </Section>

      <Section eyebrow="Complexity" title="How fast is it?">
        <ComplexityCard name="Insertion sort" best="O(n)" avg="O(n²)" worst="O(n²)" space="O(1)" note="Best case: already sorted, one comparison per card. Worst case: reverse order." />
        <Callout kind="tip">Compare the shift counter for {'{1, 2, 3, 4, 5}'} (0 shifts) and {'{5, 4, 3, 2, 1}'} (10 shifts).</Callout>
      </Section>

      <Section eyebrow="Guided practice" title="Complete the program">
        <FillBlanks
          id="insertion-sort"
          task={<>Complete the insertion step.</>}
          lines={[
            ['int key = a[i], j = ', { id: 'i1', options: ['i - 1', 'i', '0', 'i + 1'], answer: 'i - 1', hint: 'The last card of the sorted part.' }, ';'],
            ['while (j >= 0 && a[j] ', { id: 'i2', options: ['> key', '< key', '== key', '>= 0'], answer: '> key', hint: 'Shift only bigger cards.' }, ') {'],
            ['    a[j + 1] = a[j];'],
            ['    j--;'],
            ['}'],
            [{ id: 'i3', options: ['a[j + 1] = key', 'a[j] = key', 'a[i] = key', 'key = a[j]'], answer: 'a[j + 1] = key', hint: 'The gap is at j + 1.' }, ';'],
          ]}
          output={'one card inserted'}
        />
      </Section>

      <Section eyebrow="Think like the computer" title="Predict the output">
        <PredictOutput id="insertion-sort" levels={PREDICT} />
      </Section>

      <Section eyebrow="Debugging" title="Bug hunt">
        <BugHunt id="insertion-sort" bugs={BUGS} />
      </Section>

      <Section eyebrow="Remember it" title="Flashcards">
        <FlashCards id="insertion-sort" cards={FLASH} />
      </Section>

      <Section eyebrow="Revise in 30 seconds" title="Cheat sheet and common doubts">
        <CheatSheet
          title="Insertion sort"
          rows={[
            { left: 'Outer', right: 'i = 1 … n − 1' },
            { left: 'Save', right: 'key = a[i], j = i − 1' },
            { left: 'Shift', right: 'while (j ≥ 0 && a[j] > key)' },
            { left: 'Drop', right: 'a[j + 1] = key' },
            { left: 'Best / worst', right: 'O(n) / O(n²)' },
            { left: 'Stable', right: 'Yes' },
          ]}
          trick={
            <>
              <b>"Pick up, shift bigger, drop in".</b>
            </>
          }
        />
        <Doubts
          items={[
            { q: 'Why is it better than selection sort sometimes?', a: <p>On nearly sorted data it does almost no work (close to O(n)), while selection sort always does n²/2 comparisons.</p> },
            { q: 'Is it used in real life?', a: <p>Yes. Fast sorts like Timsort and introsort switch to insertion sort for small pieces (around 16 items or fewer).</p> },
            { q: 'Descending order?', a: <p>Shift while a[j] &lt; key instead.</p> },
          ]}
        />
      </Section>

      <Quiz
        onComplete={complete}
        questions={[
          { q: 'Insertion sort keeps which part sorted?', options: ['The right part', 'The left part a[0..i−1]', 'The middle', 'Nothing until the end'], answer: 1, explain: 'Like the cards in your hand.' },
          { q: 'Best case time?', options: ['O(1)', 'O(n)', 'O(n log n)', 'O(n²)'], answer: 1, explain: 'Already sorted.' },
          { q: 'Why save key = a[i]?', options: ['Speed', 'a[i] gets overwritten by shifting', 'To print it', 'Required by C'], answer: 1, explain: 'The first shift writes over it.' },
          { q: 'Worst input?', options: ['Sorted', 'Reverse sorted', 'All equal', 'One element'], answer: 1, explain: 'Every card goes to the front.' },
        ]}
      />
    </>
  );
}
