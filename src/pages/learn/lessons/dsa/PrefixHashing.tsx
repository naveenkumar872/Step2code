import { Callout, Quiz, Section } from '@/components/learn/LessonKit';
import { CheatSheet, Doubts, FillBlanks, Formula, StoryMode, type StoryPanel } from '@/components/learn/EasyKit';
import { BugHunt, FlashCards, PredictOutput, type Bug, type Flashcard, type PredictLevel } from '@/components/learn/ExtraKit';
import { AlgoGame, ComplexityCard, prefixSteps } from '@/components/learn/DsaGames';
import { CodeLab } from '@/components/learn/CodeLab';
import { ProgramRunner } from '@/components/learn/ProgramRunner';
import { TraceTable } from '@/components/learn/TraceTable';
import type { LessonContentProps } from '../../LessonPage';

const STORY: StoryPanel[] = [
  {
    mood: 'talk',
    title: 'Running totals',
    text: (
      <>
        A shopkeeper writes the <b>total so far</b> after every sale: 5, 8, 15, 17… To know what he earned between sale 2 and sale 4 he doesn't add again.
        He subtracts two totals!
      </>
    ),
  },
  {
    mood: 'think',
    title: 'Prefix sum array',
    text: (
      <>
        p[i] = a[0] + … + a[i]. Build it once: p[i] = p[i − 1] + a[i]. Then the sum from l to r is <b>p[r] − p[l − 1]</b> (or just p[r] when l = 0). One
        subtraction, O(1)!
      </>
    ),
  },
  {
    mood: 'work',
    title: 'Try it',
    text: <>Build the prefix array, then answer a range question.</>,
    visual: <AlgoGame id="dsa-prefix-story" title="Prefix sums" steps={prefixSteps([3, 1, 4, 1, 5], 1, 3)} finish="Any range sum is now one subtraction." />,
  },
  {
    mood: 'think',
    title: 'Hashing with a count array',
    text: (
      <>
        "How many times does 7 appear?" Instead of searching, keep a <b>count array</b>: cnt[x]++ for each x. Then cnt[7] answers instantly. The value itself
        is the index: that's the simplest kind of <b>hashing</b>.
      </>
    ),
    visual: <div className="mini-code">{'int cnt[100] = {0};\nfor (...) cnt[a[i]]++;'}</div>,
  },
  {
    mood: 'sad',
    title: 'The catch',
    text: <>A count array needs values in a small known range (like 0–99). For huge or negative values, real hash tables use a hash function and handle collisions.</>,
  },
  {
    mood: 'celebrate',
    title: 'Trade memory for speed',
    text: <>Both tricks use extra memory (the p[] or cnt[] array) to turn O(n) questions into O(1) answers. That's a core DSA idea.</>,
  },
];

const PREFIX = [
  '#include <stdio.h>',
  '',
  'int main() {',
  '    int a[6] = {3, 1, 4, 1, 5, 9};',
  '    int p[6];',
  '    p[0] = a[0];',
  '    for (int i = 1; i < 6; i++) {',
  '        p[i] = p[i - 1] + a[i];',
  '    }',
  '    int l = 2, r = 4;',
  '    printf("sum of a[%d..%d] = %d\\n", l, r, p[r] - p[l - 1]);',
  '    printf("sum of all = %d\\n", p[5]);',
  '    return 0;',
  '}',
];

const COUNT = [
  '#include <stdio.h>',
  '',
  'int main() {',
  '    int a[8] = {4, 2, 7, 2, 4, 4, 9, 7};',
  '    int cnt[10] = {0};',
  '    for (int i = 0; i < 8; i++) {',
  '        cnt[a[i]]++;',
  '    }',
  '    for (int v = 0; v < 10; v++) {',
  '        if (cnt[v] > 0) printf("%d appears %d time(s)\\n", v, cnt[v]);',
  '    }',
  '    return 0;',
  '}',
];

const LAB = {
  starter: ['int firstRepeat(int a[], int n) {', '    // values are 0..99. Return the first value seen a second time, or -1', '    return -1;', '}'],
  sampleMain: ['int main() {', '    int a[6] = {5, 3, 8, 3, 5, 1};', '    printf("%d\\n", firstRepeat(a, 6));', '    return 0;', '}'],
  tests: [
    { name: '3 repeats first', main: ['int main() {', '    int a[6] = {5, 3, 8, 3, 5, 1};', '    printf("%d", firstRepeat(a, 6));', '    return 0;', '}'], expect: '3' },
    { name: 'no repeats', main: ['int main() {', '    int a[4] = {1, 2, 3, 4};', '    printf("%d", firstRepeat(a, 4));', '    return 0;', '}'], expect: '-1' },
    { name: 'repeat at the very end', main: ['int main() {', '    int a[5] = {10, 20, 30, 40, 10};', '    printf("%d", firstRepeat(a, 5));', '    return 0;', '}'], expect: '10', hidden: true },
    { name: 'zero and 99', main: ['int main() {', '    int a[5] = {99, 0, 7, 0, 99};', '    printf("%d", firstRepeat(a, 5));', '    return 0;', '}'], expect: '0', hidden: true },
  ],
  hints: ['Make int seen[100] = {0};', 'Walk the array: if (seen[a[i]] == 1) return a[i];', 'Otherwise mark it: seen[a[i]] = 1; After the loop return -1.'],
  solution: [
    'int firstRepeat(int a[], int n) {',
    '    int seen[100] = {0};',
    '    for (int i = 0; i < n; i++) {',
    '        if (seen[a[i]] == 1) return a[i];',
    '        seen[a[i]] = 1;',
    '    }',
    '    return -1;',
    '}',
  ],
};

const PREDICT: PredictLevel[] = [
  { code: ['// a = {2, 4, 6, 8}', '// prefix array?'], output: '2 6 12 20', explain: 'Running totals.' },
  { code: ['// p = {2, 6, 12, 20}', '// sum of a[1..3]?'], output: '18', explain: 'p[3] − p[0] = 20 − 2.' },
  { code: ['// a = {1, 1, 2, 1}', '// cnt[1] after counting?'], output: '3', explain: 'Three 1s.' },
];

const BUGS: Bug[] = [
  {
    code: ['int sum = p[r] - p[l];   // sum of a[l..r]'],
    options: ['Use p[l − 1]: a[l] itself must stay in the sum', 'Use p[r + 1]', 'Add a[r]', 'Nothing wrong'],
    answer: 0,
    fix: ['int sum = p[r] - p[l - 1];   // (when l > 0)'],
    explain: 'p[l] already includes a[l], so subtracting it removes a[l] from the answer.',
  },
  {
    code: ['int cnt[10];', 'for (...) cnt[a[i]]++;'],
    options: ['Initialise: int cnt[10] = {0};', 'Use cnt[i]', 'Use --', 'Nothing wrong'],
    answer: 0,
    fix: ['int cnt[10] = {0};'],
    explain: 'A local array starts with garbage. Counters must start at 0.',
  },
];

const FLASH: Flashcard[] = [
  { front: 'Prefix sum rule?', back: 'p[i] = p[i − 1] + a[i]' },
  { front: 'Sum of a[l..r]?', back: 'p[r] − p[l − 1]  (p[r] when l = 0)' },
  { front: 'Range query time after building?', back: 'O(1)' },
  { front: 'Count array idea?', back: 'cnt[value]++: the value is the index' },
  { front: 'Count array limit?', back: 'Values must be small, non-negative integers' },
  { front: 'Trade-off?', back: 'Extra memory for faster answers' },
];

export function PrefixHashing({ complete }: LessonContentProps) {
  return (
    <>
      <Section eyebrow="Start here" title="The easy version first">
        <StoryMode id="prefix-hashing" panels={STORY} />
        <Formula
          label="Two tools"
          code="sum(l..r) = p[r] − p[l − 1];      cnt[a[i]]++;"
          parts={[
            { text: 'p[r]', explain: 'total up to r', color: '#8fe3b4' },
            { text: 'p[l − 1]', explain: 'total before l', color: '#ff9e6b' },
            { text: 'cnt[a[i]]', explain: 'value used as an index', color: '#7cb7ff' },
          ]}
        />
      </Section>

      <Section eyebrow="Be the algorithm" title="Build and use a prefix array">
        <AlgoGame id="dsa-prefix" title="Prefix sums: sum of a[2..5]" steps={prefixSteps([2, 7, 1, 8, 2, 8, 1], 2, 5)} finish="Built once in O(n), every range answered in O(1)." />
      </Section>

      <Section eyebrow="Trace it" title="Build the prefix array">
        <ProgramRunner id="dsa-prefix" file="prefix.c" goal="Build p[] and answer a range sum." lines={PREFIX} />
        <TraceTable id="dsa-prefix" lines={PREFIX} loopLine={6} watch={['i', 'p']} note="Each p[i] uses the previous total plus one number." />
      </Section>

      <Section eyebrow="See it in a real program" title="Count with a count array">
        <ProgramRunner id="dsa-count" file="count.c" goal="Count how many times each value appears." lines={COUNT} />
        <TraceTable id="dsa-count" lines={COUNT} loopLine={5} watch={['i', 'cnt']} note="The value a[i] decides WHICH box is increased." />
        <Callout kind="tip">Counting all values took one pass: O(n). With nested loops it would be O(n²).</Callout>
      </Section>

      <Section eyebrow="Code it yourself" title="First repeating value">
        <CodeLab id="dsa-firstrepeat" title="firstRepeat" task={<>Write <code>firstRepeat(a, n)</code>. Values are between <b>0 and 99</b>. Return the <b>first value that appears for the second time</b> while reading left to right, or <b>-1</b> if nothing repeats. Use a "seen" array, one pass.</>} {...LAB} />
      </Section>

      <Section eyebrow="Complexity" title="How fast is it?">
        <ComplexityCard name="Prefix sums / count array" best="O(1) per query" avg="O(n) to build" worst="O(n) to build" space="O(n) or O(range)" note="Build once, then each question is instant." />
      </Section>

      <Section eyebrow="Guided practice" title="Complete the program">
        <FillBlanks
          id="prefix-hashing"
          task={<>Build the prefix array and print the sum of a[1..3].</>}
          lines={[
            ['p[0] = ', { id: 'h1', options: ['a[0]', '0', 'a[1]', 'p[1]'], answer: 'a[0]', hint: 'Total of just the first.' }, ';'],
            ['for (int i = 1; i < n; i++) p[i] = ', { id: 'h2', options: ['p[i - 1] + a[i]', 'p[i] + a[i]', 'a[i - 1]', 'p[i - 1]'], answer: 'p[i - 1] + a[i]', hint: 'Previous total plus this.' }, ';'],
            ['printf("%d", p[3] - ', { id: 'h3', options: ['p[0]', 'p[1]', 'a[0]', 'p[3]'], answer: 'p[0]', hint: 'p[l − 1] with l = 1.' }, ');'],
          ]}
          output={'sum of a[1] + a[2] + a[3]'}
        />
      </Section>

      <Section eyebrow="Think like the computer" title="Predict the output">
        <PredictOutput id="prefix-hashing" levels={PREDICT} />
      </Section>

      <Section eyebrow="Debugging" title="Bug hunt">
        <BugHunt id="prefix-hashing" bugs={BUGS} />
      </Section>

      <Section eyebrow="Remember it" title="Flashcards">
        <FlashCards id="prefix-hashing" cards={FLASH} />
      </Section>

      <Section eyebrow="Revise in 30 seconds" title="Cheat sheet and common doubts">
        <CheatSheet
          title="Prefix sums and hashing"
          rows={[
            { left: 'Build', right: 'p[0] = a[0]; p[i] = p[i−1] + a[i]' },
            { left: 'Range sum', right: 'p[r] − p[l−1]' },
            { left: 'Count', right: 'int cnt[R] = {0}; cnt[a[i]]++' },
            { left: 'Seen before?', right: 'if (seen[x]) …; seen[x] = 1' },
            { left: 'Time', right: 'O(n) build, O(1) query' },
          ]}
          trick={
            <>
              <b>"Pre-compute once, answer many times".</b>
            </>
          }
        />
        <Doubts
          items={[
            { q: 'What if values are negative?', a: <p>Shift them: cnt[x + 50] for values from −50 to 49. For very large values you need a real hash table (hash function + collisions), a topic for later.</p> },
            { q: 'Can prefix sums do other things?', a: <p>Yes: counting how many even numbers lie in a range, 2-D prefix sums for grids, and finding subarrays with a given sum.</p> },
          ]}
        />
      </Section>

      <Quiz
        onComplete={complete}
        questions={[
          { q: 'p = {1, 4, 9, 16}. Sum of a[2..3]?', options: ['12', '25', '7', '15'], answer: 0, explain: '16 − 4.' },
          { q: 'Range query time with prefix sums?', options: ['O(n)', 'O(1)', 'O(log n)', 'O(n²)'], answer: 1, explain: 'One subtraction.' },
          { q: 'cnt[a[i]]++ uses the value as…', options: ['a loop limit', 'an index', 'a pointer', 'a pivot'], answer: 1, explain: 'That is the hashing idea.' },
          { q: 'A count array needs values that are…', options: ['sorted', 'small and non-negative', 'unique', 'floats'], answer: 1, explain: 'They must be valid indexes.' },
        ]}
      />
    </>
  );
}
