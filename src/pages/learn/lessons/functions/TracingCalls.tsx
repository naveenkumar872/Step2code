import { Callout, Quiz, Section, TryIt } from '@/components/learn/LessonKit';
import { CheatSheet, Doubts, FillBlanks, Formula, StoryMode, type StoryPanel } from '@/components/learn/EasyKit';
import { BugHunt, FlashCards, PredictOutput, type Bug, type Flashcard, type PredictLevel } from '@/components/learn/ExtraKit';
import { JumpScene } from '@/components/learn/FunctionScenes';
import { ProgramRunner } from '@/components/learn/ProgramRunner';
import { CallTrace } from '@/components/learn/TraceTable';
import { CodeBlock } from '@/components/ui/CodeBlock';
import type { LessonContentProps } from '../../LessonPage';

const STORY: StoryPanel[] = [
  {
    mood: 'talk',
    title: 'A stack of plates',
    text: (
      <>
        Every call puts a new <b>plate</b> (a "stack frame") on top of a pile. It holds that call's own boxes: its parameters and local variables. When the
        function returns, its plate is removed.
      </>
    ),
  },
  {
    mood: 'work',
    title: 'Try it: the jump and the wait',
    text: <>While greet runs, main is NOT gone: it waits on the plate below, remembering exactly which line it stopped at.</>,
    visual: <JumpScene />,
  },
  {
    mood: 'think',
    title: 'Last in, first out',
    text: (
      <>
        main calls sumSquares, which calls square. The stack is main → sumSquares → square. square finishes <b>first</b>, then sumSquares, then main. The
        last one called is the first one to finish.
      </>
    ),
    visual: <div className="mini-code">{'│ square(3)     │  ← top: running\n│ sumSquares    │  waiting\n│ main          │  waiting\n└───────────────┘'}</div>,
  },
  {
    mood: 'happy',
    title: 'How to trace calls on paper',
    text: (
      <>
        Draw a box for each call with its parameter values. Indent calls made from inside. When a call returns, write its value next to it and replace the call
        with that value in the line that called it.
      </>
    ),
  },
  {
    mood: 'sad',
    title: 'Same name, different boxes',
    text: <>If main has x and square has x, they are TWO different boxes on different plates. Changing one never touches the other.</>,
  },
  {
    mood: 'celebrate',
    title: 'Watch the memory panel',
    text: <>In every program below, the memory panel shows the real call stack: one card per plate, the running one on top.</>,
  },
];

const CHAIN = [
  '#include <stdio.h>',
  '',
  'int square(int x) {',
  '    return x * x;',
  '}',
  '',
  'int sumSquares(int a, int b) {',
  '    int s = square(a) + square(b);',
  '    return s;',
  '}',
  '',
  'int main() {',
  '    int r = sumSquares(3, 4);',
  '    printf("3² + 4² = %d\\n", r);',
  '    return 0;',
  '}',
];

const ORDER = [
  '#include <stdio.h>',
  '',
  'void c() {',
  '    printf("    in c\\n");',
  '}',
  '',
  'void b() {',
  '    printf("  b starts\\n");',
  '    c();',
  '    printf("  b ends\\n");',
  '}',
  '',
  'void a() {',
  '    printf("a starts\\n");',
  '    b();',
  '    printf("a ends\\n");',
  '}',
  '',
  'int main() {',
  '    a();',
  '    printf("main ends\\n");',
  '    return 0;',
  '}',
];

const SAMENAME = [
  '#include <stdio.h>',
  '',
  'int addTen(int x) {',
  '    x = x + 10;',
  '    return x;',
  '}',
  '',
  'int main() {',
  '    int x = 5;',
  '    int y = addTen(x);',
  '    printf("x = %d, y = %d\\n", x, y);',
  '    return 0;',
  '}',
];

const PREDICT: PredictLevel[] = [
  { code: ['void b() { printf("B"); }', 'void a() { printf("A"); b(); printf("a"); }', '…', 'a();'], output: 'ABa', explain: 'a pauses while b runs, then finishes.' },
  { code: ['int f(int x) { return x + 1; }', 'int g(int x) { return f(x) * 2; }', '…', 'printf("%d", g(3));'], output: '8', explain: 'f(3) = 4, then 4 * 2.' },
  { code: ['// main → a → b → c', '// which function finishes first?'], output: 'c', explain: 'Last in, first out.' },
  { code: ['int h(int n) { n++; return n; }', '…', 'int n = 1;', 'h(n); h(n);', 'printf("%d", n);'], output: '1', explain: "h changes its own n, never main's." },
];

const BUGS: Bug[] = [
  {
    code: ['int sumSquares(int a, int b) {', '    int s = square(a) + square(b);', '}'],
    options: ['Missing return s;', 'square needs void', 'Use a * a', 'Nothing wrong'],
    answer: 0,
    fix: ['int sumSquares(int a, int b) {', '    int s = square(a) + square(b);', '    return s;', '}'],
    explain: 's is lost when the plate is removed. return sends it down to the caller.',
  },
  {
    code: ['void show() {', '    printf("%d", total);', '}', 'int main() {', '    int total = 50;', '    show();', '}'],
    options: ["total is main's local box: pass it as a parameter", 'Use %f', 'Call show first', 'Nothing wrong'],
    answer: 0,
    fix: ['void show(int total) {', '    printf("%d", total);', '}', '…', 'show(total);'],
    explain: "A function can only see its own boxes (and globals). main's plate is not visible from show's plate.",
  },
];

const FLASH: Flashcard[] = [
  { front: 'What is a stack frame?', back: "One call's plate: its parameters and local variables" },
  { front: 'When is a frame created / removed?', back: 'When the function is called / when it returns' },
  { front: 'LIFO?', back: 'Last In, First Out: the newest call finishes first' },
  { front: 'Where does the caller wait?', back: 'At the line of the call, in its own frame' },
  { front: 'Same variable name in two functions?', back: 'Two separate boxes' },
  { front: 'How deep can the stack grow?', back: 'Until memory runs out: "stack overflow"' },
];

export function TracingCalls({ complete }: LessonContentProps) {
  return (
    <>
      <Section eyebrow="Start here" title="The easy version first">
        <StoryMode id="tracing-calls" panels={STORY} />
        <Formula
          label="The call stack"
          code="call → push a frame      return → pop the frame"
          parts={[
            { text: 'push', explain: 'new plate on top: parameters + locals', color: '#7cb7ff' },
            { text: 'pop', explain: 'plate removed, value handed down', color: '#8fe3b4' },
          ]}
        />
      </Section>

      <Section eyebrow="Play with it" title="Pause and resume">
        <TryIt title="Jump into greet and back" hint="Notice main's yellow line: that's where it waits.">
          <JumpScene />
        </TryIt>
      </Section>

      <Section eyebrow="Program 1" title="A call inside a call">
        <ProgramRunner id="fn-chain" file="chain.c" goal="main → sumSquares → square (twice)." lines={CHAIN} />
        <Callout kind="tip">Step with Next line and watch the memory panel: you'll see three cards at once when square is running.</Callout>
      </Section>

      <Section eyebrow="Trace it" title="Every call and return">
        <CallTrace id="fn-chain" lines={CHAIN} note="square(3) and square(4) are indented one level deeper: they were called by sumSquares while main was waiting." />
      </Section>

      <Section eyebrow="Program 2" title="Last in, first out">
        <ProgramRunner id="fn-order" file="order.c" goal="Watch the order of the messages: each function ends after the ones it called." lines={ORDER} />
        <CallTrace id="fn-order" lines={ORDER} note="The returns come in the exact reverse order of the calls: c, then b, then a." />
      </Section>

      <Section eyebrow="Program 3" title="Same name, different boxes">
        <ProgramRunner id="fn-samename" file="samename.c" goal="main's x and addTen's x are different boxes." lines={SAMENAME} />
        <Callout kind="remember">addTen changed ITS x to 15. main's x is still 5. Each frame has its own boxes.</Callout>
      </Section>

      <Section eyebrow="On paper" title="How to write a call trace">
        <CodeBlock
          lang="c"
          title="trace by hand"
          lines={['main: r = sumSquares(3, 4)', '   sumSquares(a=3, b=4): s = square(3) + square(4)', '      square(x=3) → returns 9', '      square(x=4) → returns 16', '   s = 9 + 16 = 25 → returns 25', 'main: r = 25']}
        />
      </Section>

      <Section eyebrow="Guided practice" title="Complete the trace">
        <FillBlanks
          id="tracing-calls"
          task={<>int f(int x) {'{'} return x + 2; {'}'}  int g(int x) {'{'} return f(x) * f(x); {'}'}   Trace g(1).</>}
          lines={[
            ['g(x=1): f(1) * f(1)'],
            ['   f(x=1) → returns ', { id: 't1', options: ['3', '2', '1', '4'], answer: '3', hint: '1 + 2' }],
            ['   f(x=1) → returns 3'],
            ['g returns ', { id: 't2', options: ['9', '6', '3', '4'], answer: '9', hint: '3 * 3' }],
          ]}
          output={'g(1) = 9'}
        />
      </Section>

      <Section eyebrow="Think like the computer" title="Predict the output">
        <PredictOutput id="tracing-calls" levels={PREDICT} />
      </Section>

      <Section eyebrow="Debugging" title="Bug hunt">
        <BugHunt id="tracing-calls" bugs={BUGS} />
      </Section>

      <Section eyebrow="Remember it" title="Flashcards">
        <FlashCards id="tracing-calls" cards={FLASH} />
      </Section>

      <Section eyebrow="Revise in 30 seconds" title="Cheat sheet and common doubts">
        <CheatSheet
          title="The call stack"
          rows={[
            { left: 'Call', right: 'New frame on top' },
            { left: 'Frame holds', right: 'Parameters + local variables' },
            { left: 'Caller', right: 'Waits at its call line' },
            { left: 'Return', right: 'Frame removed, value handed down' },
            { left: 'Order', right: 'Last in, first out' },
            { left: 'Same names', right: 'Different boxes per frame' },
          ]}
          trick={
            <>
              <b>"Plates: add on top, remove from the top".</b>
            </>
          }
        />
        <Doubts
          items={[
            { q: 'Where is the call stack in memory?', a: <p>In a part of RAM called "the stack". It grows when functions are called and shrinks when they return.</p> },
            { q: 'Can I see the stack in a real debugger?', a: <p>Yes: in Code::Blocks or VS Code the "Call Stack" window shows exactly these plates.</p> },
            { q: 'What happens to local variables after return?', a: <p>They are gone. That's why a function must return the value you want to keep.</p> },
          ]}
        />
      </Section>

      <Quiz
        onComplete={complete}
        questions={[
          { q: 'main calls a, a calls b. Which finishes first?', options: ['main', 'a', 'b', 'all together'], answer: 2, explain: 'Last in, first out.' },
          { q: 'What does a stack frame hold?', options: ['The whole program', 'One call’s parameters and locals', 'Only globals', 'The output'], answer: 1, explain: 'Each call has its own.' },
          { q: 'While b runs, a is…', options: ['deleted', 'waiting at its call line', 'running too', 'restarted'], answer: 1, explain: 'It resumes later.' },
          { q: 'main has x = 5; f(x) sets its x = 9. main’s x?', options: ['9', '5', '14', '0'], answer: 1, explain: 'Separate boxes.' },
        ]}
      />
    </>
  );
}
