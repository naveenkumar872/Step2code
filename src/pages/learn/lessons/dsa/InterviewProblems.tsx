import { Callout, Quiz, Section } from '@/components/learn/LessonKit';
import { CheatSheet, Doubts, FillBlanks, Formula, StoryMode, type StoryPanel } from '@/components/learn/EasyKit';
import { BugHunt, FlashCards, PredictOutput, type Bug, type Flashcard, type PredictLevel } from '@/components/learn/ExtraKit';
import { AlgoGame, ComplexityCard, kadaneSteps } from '@/components/learn/DsaGames';
import { CodeLab } from '@/components/learn/CodeLab';
import { ProgramRunner } from '@/components/learn/ProgramRunner';
import { TraceTable } from '@/components/learn/TraceTable';
import type { LessonContentProps } from '../../LessonPage';

const STORY: StoryPanel[] = [
  {
    mood: 'talk',
    title: 'Four famous questions',
    text: (
      <>
        Placement tests love these: <b>maximum subarray sum</b>, <b>missing number</b>, <b>rotate an array</b>, <b>majority element</b>. Each has a slow
        answer and a smart O(n) answer.
      </>
    ),
  },
  {
    mood: 'think',
    title: "Kadane's idea",
    text: (
      <>
        Walk left to right keeping the best sum <b>ending here</b>. If the running sum becomes worse than starting fresh, start fresh:{' '}
        <b>cur = max(a[i], cur + a[i])</b>. Keep the best ever seen.
      </>
    ),
  },
  {
    mood: 'work',
    title: 'Try it',
    text: <>For each number: continue the old run, or start a new one?</>,
    visual: <AlgoGame id="dsa-kadane-story" title="Kadane" steps={kadaneSteps([-2, 3, -1, 4, -5, 2])} finish="Best sum 6, from the part 3, −1, 4." />,
  },
  {
    mood: 'think',
    title: 'Missing number with maths',
    text: <>Numbers 1…n with one missing: expected total is n(n + 1) / 2. Subtract the actual total, and what's left is the missing number. O(n), no sorting!</>,
  },
  {
    mood: 'happy',
    title: 'Rotate and majority',
    text: (
      <>
        <b>Rotate</b> right by k: reverse all, then reverse the first k, then the rest (3 reversals). <b>Majority</b> (appears more than n/2 times): Boyer–Moore
        voting. A matching value votes +1, a different one −1.
      </>
    ),
  },
  {
    mood: 'celebrate',
    title: 'You now think in patterns',
    text: <>Running best, maths formula, reversal trick, voting. Recognise the pattern and the O(n) answer follows.</>,
  },
];

const KADANE = [
  '#include <stdio.h>',
  '',
  'int main() {',
  '    int a[8] = {-2, 1, -3, 4, -1, 2, 1, -5};',
  '    int cur = a[0], best = a[0];',
  '    for (int i = 1; i < 8; i++) {',
  '        if (cur + a[i] > a[i]) cur = cur + a[i];',
  '        else cur = a[i];',
  '        if (cur > best) best = cur;',
  '    }',
  '    printf("maximum subarray sum = %d\\n", best);',
  '    return 0;',
  '}',
];

const MISSING = [
  '#include <stdio.h>',
  '',
  'int main() {',
  '    int a[6] = {1, 2, 4, 5, 6, 7};',
  '    int n = 7;',
  '    int expected = n * (n + 1) / 2;',
  '    int actual = 0;',
  '    for (int i = 0; i < 6; i++) actual += a[i];',
  '    printf("missing number = %d\\n", expected - actual);',
  '    return 0;',
  '}',
];

const ROTATE = [
  '#include <stdio.h>',
  '',
  'void rev(int a[], int L, int R) {',
  '    while (L < R) {',
  '        int t = a[L];',
  '        a[L] = a[R];',
  '        a[R] = t;',
  '        L++;',
  '        R--;',
  '    }',
  '}',
  '',
  'int main() {',
  '    int a[7] = {1, 2, 3, 4, 5, 6, 7};',
  '    int n = 7, k = 3;',
  '    rev(a, 0, n - 1);',
  '    rev(a, 0, k - 1);',
  '    rev(a, k, n - 1);',
  '    for (int i = 0; i < n; i++) printf("%d ", a[i]);',
  '    printf("\\n");',
  '    return 0;',
  '}',
];

const MAJORITY = [
  '#include <stdio.h>',
  '',
  'int main() {',
  '    int a[7] = {2, 2, 1, 1, 2, 3, 2};',
  '    int cand = 0, votes = 0;',
  '    for (int i = 0; i < 7; i++) {',
  '        if (votes == 0) cand = a[i];',
  '        if (a[i] == cand) votes++;',
  '        else votes--;',
  '    }',
  '    printf("majority = %d\\n", cand);',
  '    return 0;',
  '}',
];

const LAB = {
  starter: ['int maxSubarray(int a[], int n) {', "    // Kadane: return the largest sum of any continuous part", '    return 0;', '}'],
  sampleMain: ['int main() {', '    int a[6] = {-2, 3, -1, 4, -5, 2};', '    printf("%d\\n", maxSubarray(a, 6));', '    return 0;', '}'],
  tests: [
    { name: 'mixed', main: ['int main() {', '    int a[6] = {-2, 3, -1, 4, -5, 2};', '    printf("%d", maxSubarray(a, 6));', '    return 0;', '}'], expect: '6' },
    { name: 'classic', main: ['int main() {', '    int a[8] = {-2, 1, -3, 4, -1, 2, 1, -5};', '    printf("%d", maxSubarray(a, 8));', '    return 0;', '}'], expect: '6' },
    { name: 'all negative', main: ['int main() {', '    int a[4] = {-8, -3, -6, -2};', '    printf("%d", maxSubarray(a, 4));', '    return 0;', '}'], expect: '-2', hidden: true },
    { name: 'all positive', main: ['int main() {', '    int a[4] = {1, 2, 3, 4};', '    printf("%d", maxSubarray(a, 4));', '    return 0;', '}'], expect: '10', hidden: true },
    { name: 'one number', main: ['int main() {', '    int a[1] = {7};', '    printf("%d", maxSubarray(a, 1));', '    return 0;', '}'], expect: '7', hidden: true },
  ],
  hints: [
    'Start with cur = a[0] and best = a[0] (not 0: all numbers may be negative).',
    'For i from 1: if (cur + a[i] > a[i]) cur = cur + a[i]; else cur = a[i];',
    'Then if (cur > best) best = cur; Return best at the end.',
  ],
  solution: [
    'int maxSubarray(int a[], int n) {',
    '    int cur = a[0], best = a[0];',
    '    for (int i = 1; i < n; i++) {',
    '        if (cur + a[i] > a[i]) cur = cur + a[i];',
    '        else cur = a[i];',
    '        if (cur > best) best = cur;',
    '    }',
    '    return best;',
    '}',
  ],
};

const LAB2 = {
  starter: ['int missing(int a[], int n) {', '    // a has n - 1 numbers from 1..n, one is missing. Return it.', '    return 0;', '}'],
  sampleMain: ['int main() {', '    int a[4] = {1, 2, 4, 5};', '    printf("%d\\n", missing(a, 5));', '    return 0;', '}'],
  tests: [
    { name: 'middle missing', main: ['int main() {', '    int a[4] = {1, 2, 4, 5};', '    printf("%d", missing(a, 5));', '    return 0;', '}'], expect: '3' },
    { name: 'unsorted', main: ['int main() {', '    int a[5] = {6, 1, 4, 2, 5};', '    printf("%d", missing(a, 6));', '    return 0;', '}'], expect: '3' },
    { name: 'last missing', main: ['int main() {', '    int a[3] = {1, 2, 3};', '    printf("%d", missing(a, 4));', '    return 0;', '}'], expect: '4', hidden: true },
    { name: 'first missing', main: ['int main() {', '    int a[4] = {5, 3, 2, 4};', '    printf("%d", missing(a, 5));', '    return 0;', '}'], expect: '1', hidden: true },
  ],
  hints: ['Expected total of 1..n is n * (n + 1) / 2.', 'Add the n - 1 numbers in the array (loop i < n - 1).', 'Return expected - actual.'],
  solution: [
    'int missing(int a[], int n) {',
    '    int expected = n * (n + 1) / 2;',
    '    int actual = 0;',
    '    for (int i = 0; i < n - 1; i++) actual += a[i];',
    '    return expected - actual;',
    '}',
  ],
};

const PREDICT: PredictLevel[] = [
  { code: ['// Kadane on {5, -9, 6}', '// best?'], output: '6', explain: 'Starting fresh at 6 beats 5 − 9 + 6 = 2.' },
  { code: ['// 1..5 with {1, 2, 3, 5}', '// missing?'], output: '4', explain: '15 − 11.' },
  { code: ['// rotate {1,2,3,4,5} right by 2'], output: '4 5 1 2 3', explain: 'The last 2 move to the front.' },
  { code: ['// majority of {3, 3, 4, 3}?'], output: '3', explain: 'Appears 3 times, more than 4/2.' },
];

const BUGS: Bug[] = [
  {
    code: ['int cur = 0, best = 0;', '// Kadane …'],
    question: 'For {-3, -1, -2} it prints 0. Why?',
    options: ['Start cur and best at a[0]', 'Use >=', 'Loop from 0', 'Nothing wrong'],
    answer: 0,
    fix: ['int cur = a[0], best = a[0];'],
    explain: 'An empty part is not allowed. The answer must be a real sum, here −1.',
  },
  {
    code: ['// rotate right by k (k may be bigger than n)', 'rev(a, 0, n - 1); rev(a, 0, k - 1); rev(a, k, n - 1);'],
    options: ['First do k = k % n', 'Use k - 1', 'Reverse only once', 'Nothing wrong'],
    answer: 0,
    fix: ['k = k % n;', 'rev(a, 0, n - 1); rev(a, 0, k - 1); rev(a, k, n - 1);'],
    explain: 'Rotating by n gives the same array, so only k % n matters (and it keeps indexes in range).',
  },
];

const FLASH: Flashcard[] = [
  { front: "Kadane's rule?", back: 'cur = max(a[i], cur + a[i]); best = max(best, cur)' },
  { front: 'Missing number?', back: 'n(n+1)/2 − (sum of array)' },
  { front: 'Rotate right by k?', back: 'Reverse all, reverse first k, reverse the rest' },
  { front: 'Majority element?', back: 'Boyer–Moore voting: same +1, different −1, new candidate at 0' },
  { front: 'Time of all four?', back: 'O(n), extra space O(1)' },
];

export function InterviewProblems({ complete }: LessonContentProps) {
  return (
    <>
      <Section eyebrow="Start here" title="The easy version first">
        <StoryMode id="interview-problems" panels={STORY} />
        <Formula
          label="Kadane"
          code="cur = max(a[i], cur + a[i]);   best = max(best, cur);"
          parts={[
            { text: 'a[i]', explain: 'start fresh here', color: '#ff9e6b' },
            { text: 'cur + a[i]', explain: 'continue the run', color: '#8fe3b4' },
            { text: 'best', explain: 'best ever seen', color: '#7cb7ff' },
          ]}
        />
      </Section>

      <Section eyebrow="Be the algorithm" title="Continue or start fresh?">
        <AlgoGame id="dsa-kadane" title="Maximum subarray sum" steps={kadaneSteps([-2, 1, -3, 4, -1, 2, 1, -5, 4])} finish="Best sum 6 (4, −1, 2, 1), found in one pass." />
      </Section>

      <Section eyebrow="Trace it" title="1. Maximum subarray (Kadane)">
        <ProgramRunner id="dsa-kadane" file="kadane.c" goal="Largest sum of a continuous part." lines={KADANE} />
        <TraceTable id="dsa-kadane" lines={KADANE} loopLine={5} watch={['i', 'cur', 'best']} note="Whenever cur becomes worse than a[i] alone, Kadane starts fresh." />
      </Section>

      <Section eyebrow="See it in a real program" title="2. Missing number · 3. Rotate · 4. Majority">
        <ProgramRunner id="dsa-missing" file="missing.c" goal="Find the missing number from 1 to 7." lines={MISSING} />
        <ProgramRunner id="dsa-rotate" file="rotate.c" goal="Rotate right by 3 using three reversals." lines={ROTATE} />
        <ProgramRunner id="dsa-major" file="majority.c" goal="Boyer–Moore majority vote." lines={MAJORITY} />
        <TraceTable id="dsa-major" lines={MAJORITY} loopLine={5} watch={['i', 'cand', 'votes']} note="Different values cancel each other out. The majority survives because it has more votes than everyone else together." />
        <Callout kind="tip">Rotate: 1234567 → reverse all 7654321 → reverse first 3 5674321 → reverse the rest 5671234.</Callout>
      </Section>

      <Section eyebrow="Code it yourself" title="Two interview questions">
        <CodeLab id="dsa-kadane" title="maxSubarray (Kadane)" task={<>Write <code>maxSubarray(a, n)</code> that returns the <b>largest sum of any continuous part</b> of the array (at least one number). The hidden tests include all-negative arrays.</>} {...LAB} />
        <CodeLab id="dsa-missing" title="missing number" task={<>The array has <b>n − 1</b> different numbers from <b>1 to n</b>, in any order. Write <code>missing(a, n)</code> that returns the missing one, in O(n) without sorting.</>} {...LAB2} />
      </Section>

      <Section eyebrow="Complexity" title="How fast is it?">
        <ComplexityCard name="All four problems" best="O(n)" avg="O(n)" worst="O(n)" space="O(1)" note="Brute force for maximum subarray is O(n²) (every start and end). Kadane does it in one pass." />
      </Section>

      <Section eyebrow="Guided practice" title="Complete the program">
        <FillBlanks
          id="interview-problems"
          task={<>Complete Boyer–Moore voting.</>}
          lines={[
            ['for (int i = 0; i < n; i++) {'],
            ['    if (votes == ', { id: 'v1', options: ['0', '1', 'n', '-1'], answer: '0', hint: 'No current candidate.' }, ') cand = a[i];'],
            ['    if (a[i] == cand) ', { id: 'v2', options: ['votes++', 'votes--', 'cand++', 'votes = 0'], answer: 'votes++', hint: 'A supporter.' }, ';'],
            ['    else ', { id: 'v3', options: ['votes--', 'votes++', 'cand = a[i]', 'break'], answer: 'votes--', hint: 'An opponent cancels one vote.' }, ';'],
            ['}'],
          ]}
          output={'cand holds the majority element'}
        />
      </Section>

      <Section eyebrow="Think like the computer" title="Predict the output">
        <PredictOutput id="interview-problems" levels={PREDICT} />
      </Section>

      <Section eyebrow="Debugging" title="Bug hunt">
        <BugHunt id="interview-problems" bugs={BUGS} />
      </Section>

      <Section eyebrow="Remember it" title="Flashcards">
        <FlashCards id="interview-problems" cards={FLASH} />
      </Section>

      <Section eyebrow="Revise in 30 seconds" title="Cheat sheet and common doubts">
        <CheatSheet
          title="Interview patterns"
          rows={[
            { left: 'Max subarray', right: 'Kadane: continue or restart' },
            { left: 'Missing number', right: 'n(n+1)/2 − sum' },
            { left: 'Rotate right k', right: 'k %= n; 3 reversals' },
            { left: 'Majority', right: 'Boyer–Moore voting' },
            { left: 'All', right: 'O(n) time, O(1) space' },
          ]}
          trick={
            <>
              <b>"First the slow answer, then find the pattern".</b>
            </>
          }
        />
        <Doubts
          items={[
            { q: 'Does voting always give the majority?', a: <p>Only if a majority (more than n/2) really exists. If it might not, count the candidate once more to confirm.</p> },
            { q: 'Can the missing-number sum overflow?', a: <p>For very large n, yes. Then use XOR instead: XOR of 1…n XOR all array values leaves the missing number.</p> },
            { q: 'How do I practise more?', a: <p>Write the brute force first, then ask "what am I repeating?" That repeated work is what prefix sums, windows, two pointers and hashing remove.</p> },
          ]}
        />
      </Section>

      <Quiz
        onComplete={complete}
        questions={[
          { q: 'Kadane on {2, -1, 3}?', options: ['3', '4', '5', '2'], answer: 1, explain: '2 − 1 + 3.' },
          { q: '1..6 with sum of array 17. Missing?', options: ['3', '4', '5', '6'], answer: 1, explain: '21 − 17.' },
          { q: 'Rotate right by 7 on 7 items gives…', options: ['reversed', 'the same array', 'sorted', 'error'], answer: 1, explain: '7 % 7 = 0.' },
          { q: 'Time of Boyer–Moore voting?', options: ['O(n²)', 'O(n log n)', 'O(n)', 'O(1)'], answer: 2, explain: 'One pass.' },
        ]}
      />
    </>
  );
}
