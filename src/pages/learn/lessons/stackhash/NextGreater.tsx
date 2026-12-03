import { Callout, Quiz, Section } from '@/components/learn/LessonKit';
import { withScenes } from '@/components/learn/StoryScene';
import { nextGreaterStory } from './stackhashStories';
import { CheatSheet, Doubts, FillBlanks, Formula, StoryMode, type StoryPanel } from '@/components/learn/EasyKit';
import { BugHunt, FlashCards, PredictOutput, type Bug, type Flashcard, type PredictLevel } from '@/components/learn/ExtraKit';
import { AlgoGame, ComplexityCard } from '@/components/learn/DsaGames';
import { CodeLab } from '@/components/learn/CodeLab';
import { MemRunner } from '@/components/learn/MemRunner';
import { MemTrace } from '@/components/learn/MemTrace';
import { DsaStepper, type DStep } from '@/components/learn/DsaFlow';
import { ngeGameSteps } from '@/components/learn/StackHashGames';
import { boxStep, frame, label, row, stack } from '@/components/learn/boxSteps';
import type { LessonContentProps } from '../../LessonPage';

const STORY: StoryPanel[] = [
  { mood: 'talk', title: 'Who blocks my view?', text: <>People stand in a line, facing right. For each person: who is the first TALLER person in front of them? That person is their <b>next greater element</b>. If nobody is taller, the answer is −1.</> },
  { mood: 'think', title: 'The slow way', text: <>For each number, look at every number to its right until you find a bigger one. With n numbers that can be about n × n checks: <b>O(n²)</b>. Too slow for a big list.</> },
  { mood: 'work', title: 'Walk from the right', text: <>Go from RIGHT to left and keep a stack of "candidates": numbers that could still be someone's answer.</> },
  { mood: 'sad', title: 'Throw away the useless ones', text: <>When a new number arrives, every candidate that is <b>smaller or equal</b> can never be an answer again: the new number is bigger AND closer for everyone to its left. Pop them.</> },
  { mood: 'happy', title: 'The top is the answer', text: <>After popping, the top of the stack is the next greater element (or −1 if the stack is empty). Then push the new number: it is a candidate now.</> },
  { mood: 'celebrate', title: 'A monotonic stack', text: <>The stack is always in decreasing order from bottom to top. This is called a <b>monotonic stack</b>, and it solves many interview problems: stock span, daily temperatures, largest rectangle.</> },
];

const CODE = [
  'void nextGreater(int a[], int n, int ans[]) {',
  '    int st[100];',
  '    int top = -1;',
  '    for (int i = n - 1; i >= 0; i--) {                 // right to left',
  '        while (top >= 0 && st[top] <= a[i]) top--;      // pop the useless ones',
  '        ans[i] = (top >= 0) ? st[top] : -1;             // the top is the answer',
  '        st[++top] = a[i];                               // a[i] is a candidate now',
  '    }',
  '}',
];

function ngeSteps(a = [6, 8, 3, 5, 2, 9]): DStep[] {
  const n = a.length;
  const ans: (number | string)[] = a.map(() => '');
  const pic = (i: number, st: number[], o: { hotStack?: boolean; hotAns?: boolean; popped?: number[] } = {}) => ({
    boxes: [
      ...row('a', a, 40, 60, { name: (k) => `a[${k}]`, hot: i >= 0 && i < n ? [i] : [], tone: (k) => (k > i ? 'ghost' : 'val') }),
      ...row('ans', ans, 40, 250, { name: (k) => `ans[${k}]`, hot: o.hotAns ? [i] : [], tone: (k) => (ans[k] === '' ? 'ghost' : 'good') }),
      ...stack('st', st, 560, 340, { slots: 4, hot: o.hotStack && st.length ? [st.length - 1] : [] }),
    ],
    groups: [frame('stf', 546, 134, 94, 220, 'stack')],
    texts: o.popped?.length ? [label('pp', 40, 160, `popped: ${o.popped.join(', ')} (not bigger than ${a[i]})`, 'big')] : [],
  });
  const S: DStep[] = [];
  const st: number[] = [];
  S.push(boxStep('The array', pic(n, []), -1, <>For every number, find the first BIGGER number to its right. We walk from right to left with a stack of candidates.</>, { kind: 'problem' }));
  for (let i = n - 1; i >= 0; i--) {
    const popped: number[] = [];
    while (st.length && st[st.length - 1] <= a[i]) popped.push(st.pop()!);
    if (popped.length)
      S.push(
        boxStep(`a[${i}] = ${a[i]}: pop ${popped.join(' and ')}`, pic(i, [...st], { popped }), 4, <>{popped.join(' and ')} {popped.length > 1 ? 'are' : 'is'} not bigger than {a[i]}. For every number to the left, {a[i]} is bigger AND closer, so {popped.length > 1 ? 'they' : 'it'} can never be an answer again: pop.</>, {
          kind: 'rewrite',
          mood: 'think',
        }),
      );
    ans[i] = st.length ? st[st.length - 1] : -1;
    S.push(
      boxStep(
        `a[${i}] = ${a[i]}: answer ${ans[i]}`,
        pic(i, [...st], { hotAns: true }),
        5,
        st.length ? <>The top of the stack is <b>{st[st.length - 1]}</b>, bigger than {a[i]}: that is its next greater element.</> : <>The stack is empty: nothing to the right is bigger, so the answer is <b>−1</b>.</>,
        {
          kind: 'check',
          mood: 'work',
        },
      ),
    );
    st.push(a[i]);
    S.push(
      boxStep(`Push ${a[i]}`, pic(i, [...st], { hotStack: true }), 6, <>{a[i]} could be the answer for numbers further left, so push it. The stack stays in decreasing order from bottom to top.</>, {
        mood: 'work',
        ask: i === 2 ? { q: <>Next is a[1] = 8. The stack (top first) is 3, 5, 9. After popping everything ≤ 8, what will be on top?</>, options: ['9', '5', 'empty'], answer: 0, explain: <>3 and 5 will be popped (both ≤ 8), leaving 9 on top: the answer for 8 is 9.</> } : undefined,
      }),
    );
  }
  S.push(boxStep('Done', pic(-1, []), 7, <>Answers: <b>{ans.join(' ')}</b>. Each number was pushed once and popped at most once: <b>O(n)</b>, not O(n²).</>, { kind: 'done', mood: 'celebrate', out: ans.join(' ') }));
  return S;
}

const PROG = [
  '#include <stdio.h>',
  '',
  'int main() {',
  '    int a[] = {4, 2, 7, 3, 5};',
  '    int n = 5;',
  '    int ans[5];',
  '    int st[5];',
  '    int top = -1;',
  '    for (int i = n - 1; i >= 0; i--) {',
  '        while (top >= 0 && st[top] <= a[i]) top--;',
  '        ans[i] = (top >= 0) ? st[top] : -1;',
  '        st[++top] = a[i];',
  '    }',
  '    for (int i = 0; i < n; i++) printf("%d ", ans[i]);',
  '    printf("\\n");',
  '    return 0;',
  '}',
];

const PRELUDE = ['#include <stdio.h>', ''];
const call = (vals: number[]) => [
  'int main() {',
  `    int a[] = {${vals.join(', ')}};`,
  `    int ans[${vals.length}];`,
  `    nextGreater(a, ${vals.length}, ans);`,
  `    for (int i = 0; i < ${vals.length}; i++) printf("%d ", ans[i]);`,
  '    return 0;',
  '}',
];
const LAB = {
  prelude: PRELUDE,
  starter: ['void nextGreater(int a[], int n, int ans[]) {', '    // ans[i] = the first number to the RIGHT of a[i] that is bigger, or -1', '    // use a stack and walk from right to left', '}'],
  sampleMain: call([4, 2, 7, 3, 5]),
  tests: [
    { name: '4 2 7 3 5', main: call([4, 2, 7, 3, 5]), expect: '7 7 -1 5 -1' },
    { name: 'increasing', main: call([1, 2, 3, 4]), expect: '2 3 4 -1' },
    { name: 'decreasing', main: call([9, 6, 3]), expect: '-1 -1 -1', hidden: true },
    { name: 'equal values', main: call([5, 5, 6]), expect: '6 6 -1', hidden: true },
    { name: 'one number', main: call([8]), expect: '-1', hidden: true },
  ],
  hints: ['int st[100]; int top = -1; then for (int i = n - 1; i >= 0; i--).', 'Pop while the top is <= a[i]: while (top >= 0 && st[top] <= a[i]) top--;', 'ans[i] = (top >= 0) ? st[top] : -1;  then push a[i]: st[++top] = a[i];'],
  solution: CODE.map((l) => l.replace(/\s+\/\/.*$/, '')),
};

const PREDICT: PredictLevel[] = [
  { code: ['// a = {3, 1, 4}', 'nextGreater(a, 3, ans);  // print ans'], output: '4 4 -1', explain: 'Both 3 and 1 see 4 first; nothing is right of 4.' },
  { code: ['// a = {5, 4, 3, 2}', '// print ans'], output: '-1 -1 -1 -1', explain: 'Decreasing: no number has a bigger one to its right.' },
  { code: ['// a = {2, 2, 3}', '// print ans'], output: '3 3 -1', explain: 'The first 2 needs something BIGGER, not equal: 3.' },
  { code: ['// a has 1000 numbers', '// at most how many pops in total?'], output: '1000', explain: 'Each number is pushed once, so it can be popped at most once.' },
];

const BUGS: Bug[] = [
  {
    code: ['for (int i = 0; i < n; i++) {', '    while (top >= 0 && st[top] <= a[i]) top--;', '    ans[i] = (top >= 0) ? st[top] : -1;', '    st[++top] = a[i];', '}'],
    question: 'The answers are the previous greater numbers, not the next. Why?',
    options: ['It walks left to right: go from i = n - 1 down to 0', 'Use < instead of <=', 'ans is wrong', 'Nothing wrong'],
    answer: 0,
    fix: ['for (int i = n - 1; i >= 0; i--) {', '    while (top >= 0 && st[top] <= a[i]) top--;', '    ans[i] = (top >= 0) ? st[top] : -1;', '    st[++top] = a[i];', '}'],
    explain: 'The candidates must come from the RIGHT side, so walk from the right.',
  },
  {
    code: ['while (top >= 0 && st[top] < a[i]) top--;'],
    question: 'For {5, 5, 6} the first 5 gets the answer 5. Why?',
    options: ['Equal values must be popped too: use <=', 'top should start at 0', 'Use a queue', 'Nothing wrong'],
    answer: 0,
    fix: ['while (top >= 0 && st[top] <= a[i]) top--;'],
    explain: 'The next greater element must be strictly bigger, so an equal value is not an answer.',
  },
  {
    code: ['ans[i] = (top >= 0) ? st[top] : -1;', 'while (top >= 0 && st[top] <= a[i]) top--;', 'st[++top] = a[i];'],
    question: 'Some answers are smaller than the number itself. Why?',
    options: ['Pop the useless ones BEFORE reading the top', 'Push first', 'Use -1 always', 'Nothing wrong'],
    answer: 0,
    fix: ['while (top >= 0 && st[top] <= a[i]) top--;', 'ans[i] = (top >= 0) ? st[top] : -1;', 'st[++top] = a[i];'],
    explain: 'Before popping, the top may be smaller than a[i].',
  },
];

const FLASH: Flashcard[] = [
  { front: 'Next greater element', back: 'the first number to the RIGHT that is bigger (else −1)' },
  { front: 'Walk direction', back: 'right to left' },
  { front: 'Pop when…', back: 'st[top] <= a[i]  (never useful again)' },
  { front: 'The answer is…', back: 'the top after popping, or −1 if empty' },
  { front: 'Then', back: 'push a[i]' },
  { front: 'Cost', back: 'O(n): each number pushed and popped at most once' },
];

const PANELS = withScenes(STORY, nextGreaterStory());

export function NextGreater({ complete }: LessonContentProps) {
  return (
    <>
      <Section eyebrow="Start here" title="The easy version first">
        <StoryMode id="next-greater" panels={PANELS} />
        <Formula
          label="For each a[i], right to left"
          code="pop while top <= a[i];     ans[i] = top or -1;     push(a[i]);"
          parts={[
            { text: 'pop while top <= a[i]', explain: 'drop the useless candidates', color: '#ff9e6b' },
            { text: 'ans[i] = top or -1', explain: 'the top is the answer', color: '#8fe3b4' },
            { text: 'push(a[i])', explain: 'a[i] is a candidate now', color: '#7cb7ff' },
          ]}
        />
      </Section>

      <Section eyebrow="Watch it" title="Watch the candidates">
        <DsaStepper id="next-greater" code={CODE} steps={ngeSteps()} width={680} height={360} />
        <Callout kind="tip">When 8 arrives, 3 and 5 are popped together: 8 is bigger and closer than both, so nobody further left will ever need them.</Callout>
      </Section>

      <Section eyebrow="Be the algorithm" title="You keep the stack">
        <AlgoGame id="next-greater" title="Next greater elements of 4 2 7 3 5" steps={ngeGameSteps()} finish="Pop the useless, read the top, push yourself: 7 7 −1 5 −1." />
      </Section>

      <Section eyebrow="See it in a real program" title="Next greater for 4 2 7 3 5">
        <MemRunner id="next-greater" file="nge.c" goal="Fill ans with the next greater elements and print 7 7 -1 5 -1." lines={PROG} maxSteps={2500} />
      </Section>

      <Section eyebrow="Trace it" title="i, top and ans">
        <MemTrace lines={PROG} watch={['i', 'top', 'ans']} from={8} note="ans fills in from the right end. top jumps down when several values are popped at once." />
      </Section>

      <Section eyebrow="Code it yourself" title="Write nextGreater()">
        <CodeLab mem id="next-greater" title="nextGreater" task={<>Write <code>nextGreater(a, n, ans)</code>: fill ans[i] with the first bigger number to the right of a[i], or −1. Use a stack, O(n). The tests include equal values.</>} {...LAB} />
      </Section>

      <Section eyebrow="Complexity" title="How fast is it?">
        <ComplexityCard name="Next greater element (monotonic stack)" best="O(n)" avg="O(n)" worst="O(n)" space="O(n) for the stack" note="The inner while loop looks slow, but over the whole run each number is pushed once and popped at most once: at most 2n stack operations. The brute force is O(n²)." />
      </Section>

      <Section eyebrow="Guided practice" title="Complete the program">
        <FillBlanks
          id="next-greater"
          task={<>Complete the loop.</>}
          lines={[
            ['for (int i = ', { id: 'g1', options: ['n - 1', '0', 'n', '1'], answer: 'n - 1', hint: 'Start at the right end.' }, '; i >= 0; i--) {'],
            ['    while (top >= 0 && st[top] ', { id: 'g2', options: ['<=', '<', '>=', '=='], answer: '<=', hint: 'Not bigger = useless.' }, ' a[i]) top--;'],
            ['    ans[i] = (top >= 0) ? ', { id: 'g3', options: ['st[top]', 'a[i]', '-1', 'top'], answer: 'st[top]', hint: 'The candidate on top.' }, ' : -1;'],
            ['    st[++top] = ', { id: 'g4', options: ['a[i]', 'ans[i]', 'i', '-1'], answer: 'a[i]', hint: 'a[i] becomes a candidate.' }, ';'],
            ['}'],
          ]}
          output={'7 7 -1 5 -1'}
        />
      </Section>

      <Section eyebrow="Think like the computer" title="Predict the output">
        <PredictOutput id="next-greater" levels={PREDICT} />
      </Section>

      <Section eyebrow="Debugging" title="Bug hunt">
        <BugHunt id="next-greater" bugs={BUGS} />
      </Section>

      <Section eyebrow="Remember it" title="Flashcards">
        <FlashCards id="next-greater" cards={FLASH} />
      </Section>

      <Section eyebrow="Revise in 30 seconds" title="Cheat sheet and common doubts">
        <CheatSheet
          title="Monotonic stack"
          rows={[
            { left: 'Direction', right: 'for (i = n - 1; i >= 0; i--)' },
            { left: 'Pop', right: 'while (top >= 0 && st[top] <= a[i]) top--;' },
            { left: 'Answer', right: 'ans[i] = top >= 0 ? st[top] : -1;' },
            { left: 'Push', right: 'st[++top] = a[i];' },
          ]}
          trick={<b>"Pop the useless, read the top, push yourself."</b>}
        />
        <Doubts
          items={[
            { q: 'Why is it O(n) when there is a loop inside a loop?', a: <p>Count stack operations, not loops: every number is pushed exactly once and popped at most once, so the total work over the whole run is at most 2n. This counting trick is called <b>amortised</b> analysis.</p> },
            { q: 'What about the next SMALLER element?', a: <p>Same code with the comparison flipped: pop while <code>st[top] &gt;= a[i]</code>. The stack then increases from bottom to top.</p> },
            { q: 'Where else is this used?', a: <p>"Daily temperatures" (how many days until a warmer day: store indexes instead of values), "stock span" and "largest rectangle in a histogram" are all monotonic-stack interview questions.</p> },
          ]}
        />
      </Section>

      <Quiz
        onComplete={complete}
        questions={[
          { q: 'We walk the array…', options: ['left to right', 'right to left', 'from the middle'], answer: 1, explain: 'The answer comes from the right side.' },
          { q: 'Which stack values are popped?', options: ['bigger than a[i]', 'smaller or equal to a[i]', 'all of them'], answer: 1, explain: 'They can never be an answer again.' },
          { q: 'Next greater of 5 in {5, 3, 8}?', options: ['3', '8', '-1'], answer: 1, explain: '3 is smaller; 8 is the first bigger.' },
          { q: 'Total time?', options: ['O(n²)', 'O(n log n)', 'O(n)'], answer: 2, explain: 'Each value is pushed and popped at most once.' },
        ]}
      />
    </>
  );
}
