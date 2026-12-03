import { Callout, Quiz, Section, TryIt } from '@/components/learn/LessonKit';
import { CheatSheet, Doubts, FillBlanks, Formula, StoryMode, type StoryPanel } from '@/components/learn/EasyKit';
import { BugHunt, FlashCards, PredictOutput, type Bug, type Flashcard, type PredictLevel } from '@/components/learn/ExtraKit';
import { MachineScene } from '@/components/learn/FunctionScenes';
import { ProgramRunner } from '@/components/learn/ProgramRunner';
import { CallTrace, TraceTable } from '@/components/learn/TraceTable';
import type { LessonContentProps } from '../../LessonPage';

const STORY: StoryPanel[] = [
  {
    mood: 'talk',
    title: 'Functions need information',
    text: (
      <>
        A function that prints a multiplication table must know <b>which</b> table. You hand it that number when you call it: <b>table(7)</b>.
      </>
    ),
  },
  {
    mood: 'think',
    title: 'Parameter vs argument',
    text: (
      <>
        In the definition, <b>void table(int n)</b>: n is a <b>parameter</b>, an empty box waiting for a value. In the call, <b>table(7)</b>: 7 is the{' '}
        <b>argument</b>, the value that goes into the box.
      </>
    ),
    visual: <div className="mini-code">{'void table(int n)   // n: parameter\n…\ntable(7);           // 7: argument → n = 7'}</div>,
  },
  {
    mood: 'work',
    title: 'Try it: different inputs, different work',
    text: <>Change the arguments and call again. Same machine, different values.</>,
    visual: <MachineScene />,
  },
  {
    mood: 'happy',
    title: 'Many parameters',
    text: (
      <>
        Separate them with commas, each with its own type: <b>void rect(int w, int h)</b>. Arguments are matched <b>by position</b>: first to first,
        second to second.
      </>
    ),
  },
  {
    mood: 'sad',
    title: 'Count and order must match',
    text: <>rect(5) is an error (needs 2 values). rect(3, 5) and rect(5, 3) are both legal, but they mean different things.</>,
  },
  {
    mood: 'celebrate',
    title: 'Arguments can be anything',
    text: <>A number, a variable, or a whole expression: table(x), table(a + 1), table(2 * k). It is worked out first, then copied in.</>,
  },
];

const TABLE = [
  '#include <stdio.h>',
  '',
  'void table(int n) {',
  '    for (int i = 1; i <= 5; i++) {',
  '        printf("%d x %d = %d\\n", n, i, n * i);',
  '    }',
  '}',
  '',
  'int main() {',
  '    int k;',
  '    scanf("%d", &k);',
  '    table(k);',
  '    return 0;',
  '}',
];

const RECT = [
  '#include <stdio.h>',
  '',
  'void rect(int w, int h) {',
  '    for (int r = 1; r <= h; r++) {',
  '        for (int c = 1; c <= w; c++) printf("*");',
  '        printf("\\n");',
  '    }',
  '}',
  '',
  'int main() {',
  '    rect(5, 2);',
  '    printf("\\n");',
  '    rect(2, 3);',
  '    return 0;',
  '}',
];

const BILL = [
  '#include <stdio.h>',
  '',
  'void bill(char item, int qty, float price) {',
  '    printf("%c x %d = Rs %.2f\\n", item, qty, qty * price);',
  '}',
  '',
  'int main() {',
  "    bill('T', 2, 15.5);",
  "    bill('S', 3, 20);",
  '    int n = 4;',
  "    bill('C', n + 1, 12.25);",
  '    return 0;',
  '}',
];

const PREDICT: PredictLevel[] = [
  { code: ['void show(int a, int b) { printf("%d-%d", a, b); }', '…', 'show(4, 9);'], output: '4-9', explain: 'Matched by position.' },
  { code: ['void show(int a, int b) { printf("%d-%d", a, b); }', '…', 'show(9, 4);'], output: '9-4', explain: 'Order matters.' },
  { code: ['void twice(int x) { printf("%d ", 2 * x); }', '…', 'int k = 3;', 'twice(k + 1);'], output: '8 ', explain: 'k + 1 = 4 is worked out first.' },
  { code: ['void p(float f) { printf("%.1f", f); }', '…', 'p(7);'], output: '7.0', explain: 'The int 7 is converted to the parameter type float.' },
];

const BUGS: Bug[] = [
  {
    code: ['void area(int w, int h) { … }', '…', 'area(5);'],
    options: ['area needs 2 arguments: area(5, 3)', 'Use area[5]', 'Remove int h', 'Nothing wrong'],
    answer: 0,
    fix: ['area(5, 3);'],
    explain: 'The number of arguments must match the number of parameters.',
  },
  {
    code: ['void area(int w, h) { … }'],
    options: ['Every parameter needs its own type: int w, int h', 'Use ; between them', 'Remove the comma', 'Nothing wrong'],
    answer: 0,
    fix: ['void area(int w, int h) { … }'],
    explain: 'Unlike declarations (int w, h;), parameters each need a type.',
  },
  {
    code: ['void table(int n) { … }', '…', 'table(int 5);'],
    options: ['No type in the call: table(5)', 'Use table[5]', 'Use void', 'Nothing wrong'],
    answer: 0,
    fix: ['table(5);'],
    explain: 'Types are written in the definition, not in the call.',
  },
];

const FLASH: Flashcard[] = [
  { front: 'Parameter?', back: 'The box in the definition: int n' },
  { front: 'Argument?', back: 'The value in the call: 7' },
  { front: 'How are arguments matched?', back: 'By position: first to first' },
  { front: 'Two parameters?', back: <code>void f(int a, int b)</code> },
  { front: 'Can an argument be an expression?', back: 'Yes: f(x + 1) works out x + 1 first' },
  { front: 'Wrong number of arguments?', back: 'Compile error' },
];

export function Parameters({ complete }: LessonContentProps) {
  return (
    <>
      <Section eyebrow="Start here" title="The easy version first">
        <StoryMode id="parameters" panels={STORY} />
        <Formula
          label="Parameters and arguments"
          code="void f(int a, int b) { … }     f(3, 5);"
          parts={[
            { text: 'int a, int b', explain: 'parameters: typed boxes', color: '#7cb7ff' },
            { text: 'f(3, 5)', explain: 'arguments: values for them', color: '#ffd98f' },
            { text: 'a = 3, b = 5', explain: 'matched by position', color: '#8fe3b4' },
          ]}
        />
      </Section>

      <Section eyebrow="Program 1" title="Any multiplication table">
        <ProgramRunner
          id="fn-table"
          file="table.c"
          goal="Pass the table number to a function."
          lines={TABLE}
          input={'7\n'}
          inputPresets={[
            { label: '7', value: '7\n' },
            { label: '12', value: '12\n' },
            { label: '3', value: '3\n' },
          ]}
        />
        <TraceTable id="fn-table" lines={TABLE} loopLine={3} watch={['n', 'i']} input={'7\n'} note="The loop runs INSIDE table(). n is table's own box, holding a copy of k." />
      </Section>

      <Section eyebrow="Program 2" title="Two parameters">
        <ProgramRunner id="fn-rect" file="rect.c" goal="rect(w, h) draws a w × h rectangle of stars." lines={RECT} />
        <CallTrace id="fn-rect" lines={RECT} note="rect(5, 2) and rect(2, 3) give different shapes: order matters." />
      </Section>

      <Section eyebrow="Program 3" title="Different types of parameters">
        <ProgramRunner id="fn-bill" file="bill.c" goal="A char, an int and a float as parameters." lines={BILL} />
        <Callout kind="remember">In bill('S', 3, 20), the int 20 is converted to float, because the parameter price is a float.</Callout>
      </Section>

      <Section eyebrow="Play with it" title="Function machines">
        <TryIt title="Arguments in, result out" hint="Try add with a negative number.">
          <MachineScene />
        </TryIt>
      </Section>

      <Section eyebrow="Guided practice" title="Complete the program">
        <FillBlanks
          id="parameters"
          task={<>Write line(n, ch) that prints the character ch n times.</>}
          lines={[
            ['void line(int n, ', { id: 'p1', options: ['char ch', 'ch', 'char', 'int ch[]'], answer: 'char ch', hint: 'Type and name.' }, ') {'],
            ['    for (int i = 0; i < n; i++) printf("%c", ch);'],
            ['}'],
            ['…'],
            ['line(', { id: 'p2', options: ["5, '='", "'=', 5", '5', "int 5, '='"], answer: "5, '='", hint: 'Same order as the parameters.' }, ');'],
          ]}
          output={'====='}
        />
      </Section>

      <Section eyebrow="Think like the computer" title="Predict the output">
        <PredictOutput id="parameters" levels={PREDICT} />
      </Section>

      <Section eyebrow="Debugging" title="Bug hunt">
        <BugHunt id="parameters" bugs={BUGS} />
      </Section>

      <Section eyebrow="Remember it" title="Flashcards">
        <FlashCards id="parameters" cards={FLASH} />
      </Section>

      <Section eyebrow="Revise in 30 seconds" title="Cheat sheet and common doubts">
        <CheatSheet
          title="Parameters"
          rows={[
            { left: 'Definition', right: <code>void f(int a, float b)</code> },
            { left: 'Call', right: <code>f(3, 2.5)</code> },
            { left: 'Matching', right: 'By position' },
            { left: 'Count', right: 'Must be equal' },
            { left: 'Types', right: 'Only in the definition' },
            { left: 'Arguments', right: 'Values, variables or expressions' },
          ]}
          trick={
            <>
              <b>"Parameters are the empty boxes, arguments are what you put in".</b>
            </>
          }
        />
        <Doubts
          items={[
            { q: 'Must the argument variable have the same name as the parameter?', a: <p>No. table(k) puts k's value into n. Names are independent.</p> },
            { q: 'Is there a limit on parameters?', a: <p>Practically no, but more than 4–5 is a sign the function does too much.</p> },
            { q: 'What happens to the parameter box after the call?', a: <p>It is removed when the function ends. Each call gets fresh boxes.</p> },
          ]}
        />
      </Section>

      <Quiz
        onComplete={complete}
        questions={[
          { q: 'In void f(int x), x is…', options: ['an argument', 'a parameter', 'a return value', 'global'], answer: 1, explain: 'It is in the definition.' },
          { q: 'f(2, 8) with void f(int a, int b): a = ?', options: ['8', '2', '10', '0'], answer: 1, explain: 'First to first.' },
          { q: 'Which header is correct?', options: ['void f(int a, b)', 'void f(int a, int b)', 'void f(a, b)', 'void f(int a; int b)'], answer: 1, explain: 'Each parameter has a type, separated by commas.' },
          { q: 'f(x + 1) with x = 4 passes…', options: ['x', '4', '5', 'x + 1 as text'], answer: 2, explain: 'The expression is worked out first.' },
        ]}
      />
    </>
  );
}
