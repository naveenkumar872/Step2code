import { Callout, Quiz, Section, Terminal } from '@/components/learn/LessonKit';
import { CheatSheet, Doubts, FillBlanks, Formula, StoryMode, type StoryPanel } from '@/components/learn/EasyKit';
import { BugHunt, FlashCards, PredictOutput, type Bug, type Flashcard, type PredictLevel } from '@/components/learn/ExtraKit';
import { ProgramRunner } from '@/components/learn/ProgramRunner';
import { CallTrace } from '@/components/learn/TraceTable';
import { CodeBlock } from '@/components/ui/CodeBlock';
import type { LessonContentProps } from '../../LessonPage';

const STORY: StoryPanel[] = [
  {
    mood: 'talk',
    title: 'The compiler reads top to bottom',
    text: (
      <>
        When the compiler reaches <b>area(5, 3)</b> inside main, it must already know that area exists, what it takes and what it returns. If area is
        written <b>below</b> main, it hasn't seen it yet.
      </>
    ),
  },
  {
    mood: 'happy',
    title: 'A prototype is a promise',
    text: (
      <>
        <b>int area(int w, int h);</b> at the top (note the <b>;</b>) says: "a function called area exists, it takes two ints and returns an int. Its body
        comes later."
      </>
    ),
    visual: <div className="mini-code">{'int area(int w, int h);   // prototype (promise)\n\nint main() { … area(5, 3) … }\n\nint area(int w, int h) {  // definition (the body)\n    return w * h;\n}'}</div>,
  },
  {
    mood: 'think',
    title: 'Why put main first?',
    text: <>Readers see the big picture first: main reads like a table of contents, and the details come below. Most real C files are written this way.</>,
  },
  {
    mood: 'work',
    title: 'The usual layout of a C file',
    text: (
      <>
        1. #include lines. 2. Prototypes (and global variables). 3. main(). 4. The function definitions. Headers like stdio.h are just files full of
        prototypes!
      </>
    ),
  },
  {
    mood: 'sad',
    title: 'Promise and definition must match',
    text: <>If the prototype says int area(int, int) but the definition says float area(int, int), the compiler reports a "conflicting types" error.</>,
  },
  {
    mood: 'celebrate',
    title: 'Names in the prototype are optional',
    text: <>int area(int, int); is also a valid prototype. Including the names makes it easier to read.</>,
  },
];

const PROTO = [
  '#include <stdio.h>',
  '',
  'int area(int w, int h);',
  'int perimeter(int w, int h);',
  '',
  'int main() {',
  '    int w = 5, h = 3;',
  '    printf("Area = %d\\n", area(w, h));',
  '    printf("Perimeter = %d\\n", perimeter(w, h));',
  '    return 0;',
  '}',
  '',
  'int area(int w, int h) {',
  '    return w * h;',
  '}',
  '',
  'int perimeter(int w, int h) {',
  '    return 2 * (w + h);',
  '}',
];

const REPORT = [
  '#include <stdio.h>',
  '',
  'void printLine(int n);',
  'float percent(int got, int total);',
  'char result(float p);',
  '',
  'int main() {',
  '    int got = 412, total = 500;',
  '    float p = percent(got, total);',
  '    printLine(20);',
  '    printf("Score: %d / %d\\n", got, total);',
  '    printf("Percent: %.1f%%  Result: %c\\n", p, result(p));',
  '    printLine(20);',
  '    return 0;',
  '}',
  '',
  'void printLine(int n) {',
  '    for (int i = 0; i < n; i++) printf("=");',
  '    printf("\\n");',
  '}',
  '',
  'float percent(int got, int total) {',
  '    return got * 100.0 / total;',
  '}',
  '',
  'char result(float p) {',
  "    if (p >= 35) return 'P';",
  "    return 'F';",
  '}',
];

const PREDICT: PredictLevel[] = [
  { code: ['int twice(int x);', 'int main() { printf("%d", twice(4)); }', 'int twice(int x) { return x + x; }'], output: '8', explain: 'The prototype lets main call twice before its body.' },
  { code: ['// Is this a prototype or a definition?', 'int sum(int a, int b);'], output: 'prototype', explain: 'It ends with ; and has no body.' },
  { code: ['// Is this a valid prototype?', 'float avg(int, int);'], output: 'yes', explain: 'Parameter names are optional in prototypes.' },
];

const BUGS: Bug[] = [
  {
    code: ['int main() {', '    printf("%d", cube(3));', '}', 'int cube(int x) { return x * x * x; }'],
    question: 'The compiler complains about cube. Fix?',
    options: ['Add the prototype int cube(int x); above main', 'Rename cube', 'Remove int', 'Nothing wrong'],
    answer: 0,
    fix: ['int cube(int x);', 'int main() {', '    printf("%d", cube(3));', '}', 'int cube(int x) { return x * x * x; }'],
    explain: 'cube is used before the compiler has seen it.',
  },
  {
    code: ['int area(int w, int h)', 'int main() { … }'],
    options: ['A prototype ends with a semicolon', 'Remove the names', 'Use void', 'Nothing wrong'],
    answer: 0,
    fix: ['int area(int w, int h);', 'int main() { … }'],
    explain: 'Without ; the compiler thinks a body should follow.',
  },
  {
    code: ['int area(int w, int h);', '…', 'float area(int w, int h) { return w * h; }'],
    options: ['Prototype and definition must have the same types', 'Remove the prototype', 'Use double', 'Nothing wrong'],
    answer: 0,
    fix: ['float area(int w, int h);', '…', 'float area(int w, int h) { return w * h; }'],
    explain: '"conflicting types for area".',
  },
];

const FLASH: Flashcard[] = [
  { front: 'What is a prototype?', back: 'A declaration: return type, name, parameter types, then ;' },
  { front: 'Why use prototypes?', back: 'So a function can be called before (above) its definition' },
  { front: 'Prototype vs definition?', back: 'Prototype ends with ; ; definition has a { body }' },
  { front: 'Are parameter names needed in a prototype?', back: 'No: int area(int, int); is fine' },
  { front: 'Usual C file order?', back: '#includes, prototypes, main, function definitions' },
  { front: 'What is inside stdio.h?', back: 'Prototypes for printf, scanf and others' },
];

export function Prototypes({ complete }: LessonContentProps) {
  return (
    <>
      <Section eyebrow="Start here" title="The easy version first">
        <StoryMode id="prototypes" panels={STORY} />
        <Formula
          label="Prototype"
          code="returnType name(paramTypes);"
          parts={[
            { text: 'returnType name', explain: 'same as the definition', color: '#7cb7ff' },
            { text: '(paramTypes)', explain: 'names optional', color: '#ffd98f' },
            { text: ';', explain: 'no body, just the promise', color: '#ff9e6b' },
          ]}
        />
      </Section>

      <Section eyebrow="See it in a real program" title="main first, details below">
        <ProgramRunner id="fn-proto" file="rectangle.c" goal="Prototypes at the top, definitions at the bottom." lines={PROTO} />
        <Callout kind="tip">The prototype lines (3 and 4) never "run": they only inform the compiler. Watch the highlight jump from main down to the bodies at the bottom.</Callout>
      </Section>

      <Section eyebrow="Trace it" title="Calls into the bottom of the file">
        <CallTrace id="fn-proto" lines={PROTO} />
      </Section>

      <Section eyebrow="A real layout" title="A small report card program">
        <ProgramRunner id="fn-report" file="report.c" goal="Three prototypes, then main, then three definitions." lines={REPORT} />
        <CallTrace id="fn-report" lines={REPORT} note="main reads like a summary; each function does one small job." />
      </Section>

      <Section eyebrow="What the compiler says" title="Without a prototype">
        <div className="grid-2" style={{ gap: 12 }}>
          <CodeBlock lang="c" title="noproto.c" lines={['#include <stdio.h>', '', 'int main() {', '    printf("%d", cube(3));', '    return 0;', '}', '', 'int cube(int x) { return x * x * x; }']} />
          <Terminal
            lines={[
              { kind: 'cmd', text: 'gcc noproto.c' },
              { kind: 'warn', text: "noproto.c:4: warning: implicit declaration of function 'cube'" },
              { kind: 'dim', text: '(newer compilers make this an error)' },
            ]}
          />
        </div>
      </Section>

      <Section eyebrow="Guided practice" title="Complete the program">
        <FillBlanks
          id="prototypes"
          task={<>Write the prototype for the function defined below main.</>}
          lines={[
            [{ id: 'p1', options: ['float avg(int a, int b);', 'float avg(int a, int b)', 'avg(int a, int b);', 'float avg;'], answer: 'float avg(int a, int b);', hint: 'Same header + ;' }],
            ['int main() { printf("%.1f", avg(3, 4)); return 0; }'],
            ['float avg(int a, int b) { return (a + b) / 2.0; }'],
          ]}
          output={'3.5'}
        />
      </Section>

      <Section eyebrow="Think like the computer" title="Predict the output">
        <PredictOutput id="prototypes" levels={PREDICT} />
      </Section>

      <Section eyebrow="Debugging" title="Bug hunt">
        <BugHunt id="prototypes" bugs={BUGS} />
      </Section>

      <Section eyebrow="Remember it" title="Flashcards">
        <FlashCards id="prototypes" cards={FLASH} />
      </Section>

      <Section eyebrow="Revise in 30 seconds" title="Cheat sheet and common doubts">
        <CheatSheet
          title="Prototypes"
          rows={[
            { left: 'Prototype', right: <code>int f(int a);</code> },
            { left: 'Definition', right: <code>int f(int a) {'{ … }'}</code> },
            { left: 'Where', right: 'Above main' },
            { left: 'Must match', right: 'Return and parameter types' },
            { left: 'Names', right: 'Optional in the prototype' },
            { left: 'Headers', right: 'Files full of prototypes' },
          ]}
          trick={
            <>
              <b>"Promise at the top, body at the bottom".</b>
            </>
          }
        />
        <Doubts
          items={[
            { q: 'Do I need prototypes if all functions are above main?', a: <p>No. But if function A calls function B written below A, A still needs B's prototype.</p> },
            { q: 'Can I write my own header file?', a: <p>Yes: put prototypes in mylib.h and #include "mylib.h". That's how big projects share functions.</p> },
            { q: 'Is the prototype the same as a function call?', a: <p>No. It has types and ends with ; outside any function. A call has values and appears inside a function.</p> },
          ]}
        />
      </Section>

      <Quiz
        onComplete={complete}
        questions={[
          { q: 'A prototype ends with…', options: ['{ }', ';', ':', 'return'], answer: 1, explain: 'No body.' },
          { q: 'Why are prototypes needed?', options: ['Speed', 'To call a function before its definition', 'To return two values', 'For printf'], answer: 1, explain: 'The compiler reads top to bottom.' },
          { q: 'Valid prototype?', options: ['int sum(a, b);', 'int sum(int, int);', 'sum(int a, int b);', 'int sum(int a, int b) {'], answer: 1, explain: 'Types are enough.' },
          { q: 'stdio.h contains…', options: ['The body of main', 'Prototypes like printf', 'Your variables', 'Nothing'], answer: 1, explain: 'Declarations of library functions.' },
        ]}
      />
    </>
  );
}
