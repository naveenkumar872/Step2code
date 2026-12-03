import { Callout, Quiz, Section, TryIt } from '@/components/learn/LessonKit';
import { CheatSheet, Doubts, FillBlanks, Formula, StoryMode, type StoryPanel } from '@/components/learn/EasyKit';
import { BugHunt, FlashCards, PredictOutput, type Bug, type Flashcard, type PredictLevel } from '@/components/learn/ExtraKit';
import { MachineScene } from '@/components/learn/FunctionScenes';
import { ProgramRunner } from '@/components/learn/ProgramRunner';
import { CallTrace } from '@/components/learn/TraceTable';
import { CodeBlock } from '@/components/ui/CodeBlock';
import type { LessonContentProps } from '../../LessonPage';

const STORY: StoryPanel[] = [
  {
    mood: 'talk',
    title: 'Ask a question, get an answer',
    text: (
      <>
        Some functions just DO things (void). Others <b>answer a question</b>: "what is the bigger number?", "what grade is 78?". They send the answer back
        with <b>return</b>.
      </>
    ),
  },
  {
    mood: 'think',
    title: 'The type before the name',
    text: (
      <>
        <b>int max(int a, int b)</b>: the first int says the answer is an int. <b>float average(…)</b> gives back a float, <b>char grade(…)</b> gives back
        a char.
      </>
    ),
  },
  {
    mood: 'work',
    title: 'Try it: the answer replaces the call',
    text: <>Call a machine. The value that comes out takes the place of the whole call in your expression.</>,
    visual: <MachineScene />,
  },
  {
    mood: 'happy',
    title: 'return ends the function',
    text: (
      <>
        As soon as <b>return</b> runs, the function stops, even in the middle of a loop. Lines after it are skipped. A function can have several returns
        (in different if branches).
      </>
    ),
  },
  {
    mood: 'sad',
    title: 'Only ONE value comes back',
    text: <>return a, b; does not return two values. To get two answers, call two functions (or use arrays / pointers later).</>,
  },
  {
    mood: 'celebrate',
    title: 'Use the answer anywhere',
    text: <>Store it (r = max(a, b)), print it, compare it (if (isEven(n))), or pass it to another function: max(max(a, b), c).</>,
  },
];

const MAX = [
  '#include <stdio.h>',
  '',
  'int max(int a, int b) {',
  '    if (a > b) return a;',
  '    else return b;',
  '}',
  '',
  'int main() {',
  '    int x = 17, y = 42, z = 30;',
  '    int m = max(x, y);',
  '    printf("max of x, y = %d\\n", m);',
  '    printf("max of all three = %d\\n", max(max(x, y), z));',
  '    return 0;',
  '}',
];

const AVG = [
  '#include <stdio.h>',
  '',
  'float average(int a, int b, int c) {',
  '    int total = a + b + c;',
  '    return total / 3.0;',
  '}',
  '',
  'int main() {',
  '    float avg = average(78, 85, 90);',
  '    printf("Average: %.2f\\n", avg);',
  '    if (average(30, 40, 35) < 35) printf("Needs improvement\\n");',
  '    return 0;',
  '}',
];

const GRADE = [
  '#include <stdio.h>',
  '',
  'char grade(int m) {',
  "    if (m >= 90) return 'A';",
  "    else if (m >= 75) return 'B';",
  "    else if (m >= 50) return 'C';",
  "    return 'F';",
  '}',
  '',
  'int main() {',
  '    int marks[4] = {92, 78, 55, 31};',
  '    for (int i = 0; i < 4; i++) {',
  '        printf("%d -> %c\\n", marks[i], grade(marks[i]));',
  '    }',
  '    return 0;',
  '}',
];

const EVEN = [
  '#include <stdio.h>',
  '',
  'int isEven(int n) {',
  '    return n % 2 == 0;',
  '}',
  '',
  'int main() {',
  '    int n;',
  '    scanf("%d", &n);',
  '    if (isEven(n)) printf("%d is even\\n", n);',
  '    else printf("%d is odd\\n", n);',
  '    return 0;',
  '}',
];

const PREDICT: PredictLevel[] = [
  { code: ['int f(int x) { return x + 1; }', '…', 'printf("%d", f(f(1)));'], output: '3', explain: 'f(1) = 2, f(2) = 3.' },
  { code: ['int g(int x) {', '    return x * 2;', '    printf("never");', '}', '…', 'printf("%d", g(5));'], output: '10', explain: 'Nothing after return runs.' },
  { code: ['int h(int n) { if (n < 0) return -1; return 1; }', '…', 'printf("%d %d", h(-5), h(5));'], output: '-1 1', explain: 'Two returns in different branches.' },
  { code: ['int half(int n) { return n / 2; }', '…', 'printf("%d", half(7));'], output: '3', explain: 'int return type: integer division.' },
  { code: ['float half(int n) { return n / 2.0; }', '…', 'printf("%.1f", half(7));'], output: '3.5', explain: 'float return type and 2.0 keep the decimal.' },
];

const BUGS: Bug[] = [
  {
    code: ['int square(int x) {', '    int s = x * x;', '}'],
    options: ['Missing return s;', 'Use void', 'Use float', 'Nothing wrong'],
    answer: 0,
    fix: ['int square(int x) {', '    int s = x * x;', '    return s;', '}'],
    explain: 'Without return, the caller gets garbage. Our runner shows this as a warning.',
  },
  {
    code: ['int average(int a, int b) {', '    return (a + b) / 2.0;', '}', '…', 'printf("%.1f", average(3, 4));'],
    question: 'Prints 3.0 instead of 3.5. Why?',
    options: ['The return type int cuts the decimals: use float', 'Use 2', 'Use %d', 'Missing brackets'],
    answer: 0,
    fix: ['float average(int a, int b) {', '    return (a + b) / 2.0;', '}'],
    explain: 'The returned value is converted to the return type.',
  },
  {
    code: ['void max(int a, int b) {', '    if (a > b) return a;', '    return b;', '}'],
    options: ['A void function cannot return a value: use int max', 'Remove return', 'Use else', 'Nothing wrong'],
    answer: 0,
    fix: ['int max(int a, int b) {', '    if (a > b) return a;', '    return b;', '}'],
    explain: 'The return type must match what is returned.',
  },
];

const FLASH: Flashcard[] = [
  { front: 'What does return do?', back: 'Sends a value back AND ends the function' },
  { front: 'Return type?', back: 'The type before the function name: int, float, char…' },
  { front: 'How many values can return send?', back: 'One' },
  { front: 'Where does the returned value go?', back: 'It replaces the call in the expression' },
  { front: 'Lines after return?', back: 'Never run' },
  { front: 'Function as a condition?', back: 'if (isEven(n)) …: non-zero = true' },
  { front: 'Forgot return in an int function?', back: 'The caller gets garbage' },
];

export function ReturnValues({ complete }: LessonContentProps) {
  return (
    <>
      <Section eyebrow="Start here" title="The easy version first">
        <StoryMode id="return-values" panels={STORY} />
        <Formula
          label="Returning a value"
          code="int max(int a, int b) { … return a; … }      m = max(x, y);"
          parts={[
            { text: 'int', explain: 'type of the answer', color: '#ffd98f' },
            { text: 'return a;', explain: 'send it back, stop here', color: '#ff9e6b' },
            { text: 'm = max(x, y)', explain: 'the call becomes the answer', color: '#8fe3b4' },
          ]}
        />
      </Section>

      <Section eyebrow="Program 1" title="The bigger of two (and of three)">
        <ProgramRunner id="fn-max" file="max.c" goal="max() returns the bigger number; use it twice in one line." lines={MAX} />
        <CallTrace id="fn-max" lines={MAX} note="max(max(x, y), z): the inner call runs first, its answer 42 becomes an argument of the outer call." />
      </Section>

      <Section eyebrow="Program 2" title="A float answer">
        <ProgramRunner id="fn-avg" file="average.c" goal="average() returns a float; it can even be used inside an if." lines={AVG} />
        <Callout kind="tip">total / 3.0 keeps the decimals, and float average(…) makes sure they come back.</Callout>
      </Section>

      <Section eyebrow="Program 3" title="A char answer, in a loop">
        <ProgramRunner id="fn-grade" file="grade.c" goal="grade() turns marks into a letter grade." lines={GRADE} />
        <CallTrace id="fn-grade" lines={GRADE} note="Each call returns from a different line: the first return whose condition is true ends the function." />
      </Section>

      <Section eyebrow="Program 4" title="A yes/no answer">
        <ProgramRunner
          id="fn-even"
          file="even.c"
          goal="isEven() returns 1 (yes) or 0 (no), used directly in an if."
          lines={EVEN}
          input={'14\n'}
          inputPresets={[
            { label: '14', value: '14\n' },
            { label: '7', value: '7\n' },
            { label: '0', value: '0\n' },
          ]}
        />
      </Section>

      <Section eyebrow="Compare" title="void vs returning a value">
        <div className="grid-2" style={{ gap: 12 }}>
          <CodeBlock lang="c" title="void: does a job" lines={['void printMax(int a, int b) {', '    printf("%d", a > b ? a : b);', '}', '…', 'printMax(3, 9);   // prints 9']} />
          <CodeBlock lang="c" title="returns: gives an answer" lines={['int max(int a, int b) {', '    return a > b ? a : b;', '}', '…', 'int m = max(3, 9) * 2;   // 18']} />
        </div>
        <p>A returning function is more flexible: the caller decides what to do with the answer (print it, store it, use it in maths).</p>
      </Section>

      <Section eyebrow="Play with it" title="Function machines">
        <TryIt title="Call and get an answer" hint="Use max with two equal numbers.">
          <MachineScene />
        </TryIt>
      </Section>

      <Section eyebrow="Guided practice" title="Complete the program">
        <FillBlanks
          id="return-values"
          task={<>Write cube(x) that returns x³ and print cube(3).</>}
          lines={[
            [{ id: 'r1', options: ['int', 'void', 'char', 'return'], answer: 'int', hint: 'It returns an int.' }, ' cube(int x) {'],
            ['    ', { id: 'r2', options: ['return x * x * x', 'printf("%d", x*x*x)', 'x * x * x', 'cube = x*x*x'], answer: 'return x * x * x', hint: 'Send the answer back.' }, ';'],
            ['}'],
            ['…'],
            ['printf("%d", cube(3));'],
          ]}
          output={'27'}
        />
      </Section>

      <Section eyebrow="Think like the computer" title="Predict the output">
        <PredictOutput id="return-values" levels={PREDICT} />
      </Section>

      <Section eyebrow="Debugging" title="Bug hunt">
        <BugHunt id="return-values" bugs={BUGS} />
      </Section>

      <Section eyebrow="Remember it" title="Flashcards">
        <FlashCards id="return-values" cards={FLASH} />
      </Section>

      <Section eyebrow="Revise in 30 seconds" title="Cheat sheet and common doubts">
        <CheatSheet
          title="Return values"
          rows={[
            { left: <code>int f(…)</code>, right: 'Returns an int' },
            { left: <code>return expr;</code>, right: 'Send back and stop' },
            { left: 'Many returns', right: 'OK in different branches' },
            { left: 'One value', right: 'Only one comes back' },
            { left: 'Use it', right: 'Store, print, compare, pass on' },
            { left: 'No return', right: 'Garbage (bug)' },
          ]}
          trick={
            <>
              <b>"The call becomes the answer".</b> Replace max(3, 9) with 9 in your head.
            </>
          }
        />
        <Doubts
          items={[
            { q: 'Can I ignore a returned value?', a: <p>Yes, max(3, 9); alone is legal; the answer is just thrown away. (printf even returns a value that we always ignore!)</p> },
            { q: 'Why does isEven return n % 2 == 0 directly?', a: <p>A comparison is already 1 or 0, so there's no need for if/else.</p> },
            { q: 'What does return 0 in main mean?', a: <p>It's main's answer to the operating system: 0 means success.</p> },
          ]}
        />
      </Section>

      <Quiz
        onComplete={complete}
        questions={[
          { q: 'What does return do?', options: ['Prints a value', 'Gives a value back and ends the function', 'Restarts the function', 'Declares a variable'], answer: 1, explain: 'Back to the caller with the value.' },
          { q: 'Return type of float area(float r)?', options: ['int', 'float', 'void', 'r'], answer: 1, explain: 'The type before the name.' },
          { q: 'int f(int x) { return x * 3; } → f(2) + f(1)?', options: ['9', '6', '3', '5'], answer: 0, explain: '6 + 3.' },
          { q: 'Lines after a return in the same block…', options: ['run later', 'never run', 'run first', 'cause an error'], answer: 1, explain: 'return ends the function.' },
        ]}
      />
    </>
  );
}
