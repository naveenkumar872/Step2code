import { Callout, Quiz, Section, TryIt } from '@/components/learn/LessonKit';
import { CheatSheet, Doubts, FillBlanks, Formula, StoryMode, type StoryPanel } from '@/components/learn/EasyKit';
import { BugHunt, FlashCards, PredictOutput, type Bug, type Flashcard, type PredictLevel } from '@/components/learn/ExtraKit';
import { StackScene } from '@/components/learn/FunctionScenes';
import { ProgramRunner } from '@/components/learn/ProgramRunner';
import { CallTrace } from '@/components/learn/TraceTable';
import { CodeBlock } from '@/components/ui/CodeBlock';
import type { LessonContentProps } from '../../LessonPage';

const STORY: StoryPanel[] = [
  {
    mood: 'talk',
    title: 'A function that calls itself',
    text: (
      <>
        <b>Recursion</b> means a function calls <b>itself</b> with a smaller problem. Like Russian dolls: open a doll, find a smaller doll, keep going until
        the tiniest one that doesn't open.
      </>
    ),
  },
  {
    mood: 'think',
    title: 'Two parts, always',
    text: (
      <>
        <b>1. Base case</b>: the smallest problem, answered directly (fact(1) = 1). <b>2. Recursive case</b>: solve a smaller problem and use it (fact(n) = n ×
        fact(n − 1)).
      </>
    ),
    visual: <div className="mini-code">{'int fact(int n) {\n    if (n <= 1) return 1;        // 1. base case\n    return n * fact(n - 1);      // 2. smaller problem\n}'}</div>,
  },
  {
    mood: 'work',
    title: 'Try it: the stack grows, then shrinks',
    text: <>Every call puts a new plate with its own n on the stack. At the base case, the plates come off one by one, each returning its answer.</>,
    visual: <StackScene />,
  },
  {
    mood: 'happy',
    title: 'Going down, coming back up',
    text: (
      <>
        fact(4) waits for fact(3), which waits for fact(2), which waits for fact(1). fact(1) returns 1, then 2 × 1, then 3 × 2, then 4 × 6 = 24.
      </>
    ),
  },
  {
    mood: 'sad',
    title: 'No base case = stack overflow',
    text: <>If nothing stops the calls, plates pile up until memory runs out and the program crashes. Every recursive function needs a base case that is surely reached.</>,
  },
  {
    mood: 'celebrate',
    title: 'Loop or recursion?',
    text: <>Anything recursion does, a loop can do too. Recursion is shorter and clearer for problems that are "made of smaller copies of themselves".</>,
  },
];

const FACT = [
  '#include <stdio.h>',
  '',
  'int fact(int n) {',
  '    if (n <= 1) return 1;',
  '    return n * fact(n - 1);',
  '}',
  '',
  'int main() {',
  '    int n;',
  '    scanf("%d", &n);',
  '    printf("%d! = %d\\n", n, fact(n));',
  '    return 0;',
  '}',
];

const COUNTDOWN = [
  '#include <stdio.h>',
  '',
  'void countdown(int n) {',
  '    if (n == 0) {',
  '        printf("Liftoff!\\n");',
  '        return;',
  '    }',
  '    printf("%d... ", n);',
  '    countdown(n - 1);',
  '}',
  '',
  'int main() {',
  '    countdown(3);',
  '    return 0;',
  '}',
];

const SUM = [
  '#include <stdio.h>',
  '',
  'int sum(int n) {',
  '    if (n == 0) return 0;',
  '    return n + sum(n - 1);',
  '}',
  '',
  'int main() {',
  '    printf("1 + 2 + ... + 5 = %d\\n", sum(5));',
  '    return 0;',
  '}',
];

const NOBASE = [
  '#include <stdio.h>',
  '',
  'int sum(int n) {',
  '    return n + sum(n - 1);',
  '}',
  '',
  'int main() {',
  '    printf("%d\\n", sum(3));',
  '    return 0;',
  '}',
];

const PREDICT: PredictLevel[] = [
  { code: ['int f(int n) { if (n == 0) return 0; return 2 + f(n - 1); }', '…', 'printf("%d", f(3));'], output: '6', explain: '2 + 2 + 2 + 0.' },
  { code: ['void p(int n) { if (n == 0) return; printf("%d", n); p(n - 1); }', '…', 'p(3);'], output: '321', explain: 'Print, then call: going down.' },
  { code: ['void p(int n) { if (n == 0) return; p(n - 1); printf("%d", n); }', '…', 'p(3);'], output: '123', explain: 'Call first, print on the way back up!' },
  { code: ['int fact(int n) { if (n <= 1) return 1; return n * fact(n - 1); }', '// how many calls for fact(4)?'], output: '4', explain: 'fact(4), fact(3), fact(2), fact(1).' },
];

const BUGS: Bug[] = [
  {
    code: ['int fact(int n) {', '    return n * fact(n - 1);', '}'],
    options: ['Missing base case: if (n <= 1) return 1;', 'Use n + 1', 'Use a loop', 'Nothing wrong'],
    answer: 0,
    fix: ['int fact(int n) {', '    if (n <= 1) return 1;', '    return n * fact(n - 1);', '}'],
    explain: 'Without it the calls never stop: stack overflow.',
  },
  {
    code: ['int sum(int n) {', '    if (n == 0) return 0;', '    return n + sum(n);', '}'],
    options: ['The problem must get smaller: sum(n - 1)', 'Use n == 1', 'Remove the base case', 'Nothing wrong'],
    answer: 0,
    fix: ['int sum(int n) {', '    if (n == 0) return 0;', '    return n + sum(n - 1);', '}'],
    explain: 'sum(n) calls sum(n) forever: the base case is never reached.',
  },
  {
    code: ['int fact(int n) {', '    if (n == 1) return 1;', '    return n * fact(n - 1);', '}', '…', 'fact(0);'],
    question: 'fact(0) crashes. Why?',
    options: ['0, -1, -2… never equals 1: use n <= 1', 'fact(0) is undefined', 'Use n - 2', 'Nothing wrong'],
    answer: 0,
    fix: ['    if (n <= 1) return 1;'],
    explain: 'Make sure every possible input reaches the base case.',
  },
];

const FLASH: Flashcard[] = [
  { front: 'Recursion?', back: 'A function that calls itself with a smaller problem' },
  { front: 'Base case?', back: 'The smallest case, answered without another call' },
  { front: 'Recursive case?', back: 'Uses the answer to a smaller version of the problem' },
  { front: 'No base case?', back: 'Infinite calls → stack overflow' },
  { front: 'fact(n) recursively?', back: 'n * fact(n − 1), with fact(1) = 1' },
  { front: 'Print before or after the call?', back: 'Before: on the way down. After: on the way back up (reverse order).' },
];

export function RecursionBasics({ complete }: LessonContentProps) {
  return (
    <>
      <Section eyebrow="Start here" title="The easy version first">
        <StoryMode id="recursion-basics" panels={STORY} />
        <Formula
          label="Every recursive function"
          code="if (smallest case) return answer;     return combine(n, f(smaller));"
          parts={[
            { text: 'smallest case', explain: 'base case: stops the calls', color: '#8fe3b4' },
            { text: 'f(smaller)', explain: 'the same problem, but smaller', color: '#7cb7ff' },
            { text: 'combine', explain: 'build the answer on the way back', color: '#ffd98f' },
          ]}
        />
      </Section>

      <Section eyebrow="Play with it" title="Plates on the stack">
        <TryIt title="fact(n) on the call stack" hint="Try n = 6: the stack grows to 6 plates.">
          <StackScene />
        </TryIt>
      </Section>

      <Section eyebrow="Program 1" title="Factorial">
        <ProgramRunner
          id="fn-fact"
          file="fact.c"
          goal="fact(n) = n × fact(n − 1), and fact(1) = 1."
          lines={FACT}
          input={'4\n'}
          inputPresets={[
            { label: '4', value: '4\n' },
            { label: '6', value: '6\n' },
            { label: '1', value: '1\n' },
          ]}
        />
        <Callout kind="tip">Use Next line and watch the memory panel: fact(4), fact(3), fact(2), fact(1) cards pile up, each with its own n. Then they leave, top first.</Callout>
      </Section>

      <Section eyebrow="Trace it" title="Down to the base case and back">
        <CallTrace id="fn-fact" lines={FACT} input={'4\n'} note="The arrows go deeper until fact(1), then the returns come back up: 1, 2, 6, 24." />
      </Section>

      <Section eyebrow="Program 2" title="A void recursive function">
        <ProgramRunner id="fn-countdown" file="countdown.c" goal="countdown(n) prints n, then counts down from n − 1." lines={COUNTDOWN} />
        <CallTrace id="fn-countdown" lines={COUNTDOWN} />
      </Section>

      <Section eyebrow="Program 3" title="Sum of 1 to n">
        <ProgramRunner id="fn-sum" file="sum.c" goal="sum(n) = n + sum(n − 1), and sum(0) = 0." lines={SUM} />
        <CallTrace id="fn-sum" lines={SUM} />
      </Section>

      <Section eyebrow="What goes wrong" title="Forgetting the base case">
        <ProgramRunner id="fn-nobase" file="nobase.c" goal="No base case: what happens?" lines={NOBASE} />
        <Callout kind="mistake">Our runner stops at 40 waiting calls and explains. A real program would keep going until it crashes with "Segmentation fault" (stack overflow).</Callout>
      </Section>

      <Section eyebrow="Compare" title="Recursion vs loop">
        <div className="grid-2" style={{ gap: 12 }}>
          <CodeBlock lang="c" title="loop" lines={['int fact(int n) {', '    int f = 1;', '    for (int i = 2; i <= n; i++)', '        f = f * i;', '    return f;', '}']} />
          <CodeBlock lang="c" title="recursion" lines={['int fact(int n) {', '    if (n <= 1) return 1;', '    return n * fact(n - 1);', '}']} />
        </div>
        <p>Same answer. The loop uses one frame; recursion uses n frames. Recursion reads like the maths definition.</p>
      </Section>

      <Section eyebrow="Guided practice" title="Complete the program">
        <FillBlanks
          id="recursion-basics"
          task={<>power(b, e) = b × power(b, e − 1), and power(b, 0) = 1.</>}
          lines={[
            ['int power(int b, int e) {'],
            ['    if (', { id: 'r1', options: ['e == 0', 'b == 0', 'e == 1', 'e < b'], answer: 'e == 0', hint: 'b⁰ = 1.' }, ') return 1;'],
            ['    return b * ', { id: 'r2', options: ['power(b, e - 1)', 'power(b, e)', 'power(b - 1, e)', 'b'], answer: 'power(b, e - 1)', hint: 'A smaller exponent.' }, ';'],
            ['}'],
          ]}
          output={'power(2, 5) = 32'}
        />
      </Section>

      <Section eyebrow="Think like the computer" title="Predict the output">
        <PredictOutput id="recursion-basics" levels={PREDICT} />
      </Section>

      <Section eyebrow="Debugging" title="Bug hunt">
        <BugHunt id="recursion-basics" bugs={BUGS} />
      </Section>

      <Section eyebrow="Remember it" title="Flashcards">
        <FlashCards id="recursion-basics" cards={FLASH} />
      </Section>

      <Section eyebrow="Revise in 30 seconds" title="Cheat sheet and common doubts">
        <CheatSheet
          title="Recursion"
          rows={[
            { left: 'Base case', right: 'Smallest input, no more calls' },
            { left: 'Recursive case', right: 'Call itself with a smaller input' },
            { left: 'Stack', right: 'One frame per active call' },
            { left: 'Answer', right: 'Built on the way back' },
            { left: 'No base case', right: 'Stack overflow' },
            { left: 'Same as', right: 'A loop (usually)' },
          ]}
          trick={
            <>
              <b>"Smaller each time, stop at the smallest".</b>
            </>
          }
        />
        <Doubts
          items={[
            { q: 'Is recursion faster than a loop?', a: <p>Usually not: each call costs a little time and memory. Choose it when it makes the code clearer.</p> },
            { q: 'How do I design a recursive function?', a: <p>Ask: what is the smallest case I can answer directly? And: if I had the answer for n − 1, how would I get the answer for n?</p> },
            { q: 'Can main be recursive?', a: <p>Technically yes, but never do it.</p> },
          ]}
        />
      </Section>

      <Quiz
        onComplete={complete}
        questions={[
          { q: 'What stops recursion?', options: ['A loop', 'The base case', 'printf', 'return 0 in main'], answer: 1, explain: 'It answers without calling again.' },
          { q: 'fact(5) makes how many calls (including itself)?', options: ['1', '4', '5', '120'], answer: 2, explain: 'fact(5) … fact(1).' },
          { q: 'Without a base case you get…', options: ['0', 'a stack overflow', 'a compile error', 'a faster program'], answer: 1, explain: 'Calls never stop.' },
          { q: 'sum(3) with sum(n) = n + sum(n − 1), sum(0) = 0?', options: ['3', '6', '0', '9'], answer: 1, explain: '3 + 2 + 1 + 0.' },
        ]}
      />
    </>
  );
}
