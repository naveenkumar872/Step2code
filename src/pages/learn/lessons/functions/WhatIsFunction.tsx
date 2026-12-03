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
    title: 'You already use functions!',
    text: (
      <>
        printf, scanf, strlen, sqrt… all of these are <b>functions</b>: named pieces of code someone wrote once, that you can use again and again by
        writing their name. Even <b>main</b> is a function!
      </>
    ),
  },
  {
    mood: 'work',
    title: 'Try it: a function is a machine',
    text: <>Pick a machine, set the inputs, and press Call it. Values go in, one value comes out.</>,
    visual: <MachineScene />,
  },
  {
    mood: 'think',
    title: 'Why write your own?',
    text: (
      <>
        Imagine checking "is this number prime?" in 5 places. Without functions you copy the same loop 5 times, and a bug must be fixed 5 times. With a
        function you write it <b>once</b> and <b>call</b> it 5 times.
      </>
    ),
  },
  {
    mood: 'happy',
    title: 'Divide and conquer',
    text: (
      <>
        Big programs are split into small functions, each doing <b>one job</b>: readMarks(), findAverage(), printReport(). Each is easy to write, test
        and understand.
      </>
    ),
  },
  {
    mood: 'sad',
    title: 'Without functions…',
    text: <>…main grows to hundreds of lines. Nobody (including you, next week) can understand it. Functions keep code short and readable.</>,
  },
  {
    mood: 'celebrate',
    title: 'Two kinds of functions',
    text: (
      <>
        <b>Library functions</b> come with C (printf, sqrt, strlen). <b>User-defined functions</b> are the ones you write. This module is about writing your own.
      </>
    ),
  },
];

const LIB = [
  '#include <stdio.h>',
  '#include <math.h>',
  '#include <string.h>',
  '',
  'int main() {',
  '    printf("sqrt(16) = %.1f\\n", sqrt(16));',
  '    printf("pow(2, 5) = %.0f\\n", pow(2, 5));',
  '    printf("abs(-7) = %d\\n", abs(-7));',
  '    char city[10] = "Delhi";',
  '    printf("strlen = %d\\n", strlen(city));',
  '    return 0;',
  '}',
];

const OWN = [
  '#include <stdio.h>',
  '',
  'int square(int x) {',
  '    return x * x;',
  '}',
  '',
  'int main() {',
  '    printf("%d\\n", square(4));',
  '    printf("%d\\n", square(9));',
  '    int a = square(3) + square(4);',
  '    printf("3² + 4² = %d\\n", a);',
  '    return 0;',
  '}',
];

const PREDICT: PredictLevel[] = [
  { code: ['int twice(int x) { return 2 * x; }', '…', 'printf("%d", twice(6));'], output: '12', explain: 'twice(6) is replaced by 12.' },
  { code: ['int twice(int x) { return 2 * x; }', '…', 'printf("%d", twice(twice(3)));'], output: '12', explain: 'Inner first: twice(3) = 6, then twice(6) = 12.' },
  { code: ['printf("%.0f", sqrt(81));'], output: '9', explain: 'sqrt is a library function from math.h.' },
  { code: ['int sq(int x) { return x * x; }', '…', 'int r = sq(2) + sq(3);', 'printf("%d", r);'], output: '13', explain: '4 + 9.' },
];

const BUGS: Bug[] = [
  {
    code: ['int main() {', '    printf("%f", sqrt(25));', '}'],
    question: 'The compiler warns about sqrt. What is missing?',
    options: ['#include <math.h>', '#include <sqrt.h>', 'A semicolon', 'Nothing'],
    answer: 0,
    fix: ['#include <stdio.h>', '#include <math.h>', 'int main() {', '    printf("%f", sqrt(25));', '}'],
    explain: 'Library functions need their header. (On Linux also compile with -lm.)',
  },
  {
    code: ['int square(int x) {', '    return x * x;', '}', '…', 'int r = square;'],
    options: ['Call it with ( ): square(5)', 'Use return', 'Remove int', 'Nothing wrong'],
    answer: 0,
    fix: ['int r = square(5);'],
    explain: 'A function only runs when you call it with brackets and values.',
  },
];

const FLASH: Flashcard[] = [
  { front: 'What is a function?', back: 'A named block of code that does one job and can be reused' },
  { front: 'Library function examples?', back: 'printf, scanf, sqrt, pow, strlen' },
  { front: 'User-defined function?', back: 'One you write yourself, like square()' },
  { front: 'Is main a function?', back: 'Yes, the one where every program starts' },
  { front: 'Why use functions?', back: 'Reuse, shorter main, easier to read, fix bugs in one place' },
  { front: 'Header for sqrt and pow?', back: <code>#include &lt;math.h&gt;</code> },
  { front: 'What replaces a call like square(4)?', back: 'The value it returns: 16' },
];

export function WhatIsFunction({ complete }: LessonContentProps) {
  return (
    <>
      <Section eyebrow="Start here" title="The easy version first">
        <StoryMode id="what-is-function" panels={STORY} />
        <Formula
          label="A function"
          code="returnType name(inputs) { job; return result; }"
          parts={[
            { text: 'returnType', explain: 'type of the result', color: '#ffd98f' },
            { text: 'name', explain: 'how you call it', color: '#7cb7ff' },
            { text: '(inputs)', explain: 'values it needs', color: '#8fe3b4' },
            { text: 'return result', explain: 'the answer it gives back', color: '#ff9e6b' },
          ]}
        />
      </Section>

      <Section eyebrow="Play with it" title="Function machines">
        <TryIt title="Function machine" hint="Try isEven with 7, then with 8. What does it give back?">
          <MachineScene />
        </TryIt>
      </Section>

      <Section eyebrow="Library functions" title="Functions that come with C">
        <ProgramRunner id="fn-lib" file="library.c" goal="Use sqrt, pow and abs from math.h, and strlen from string.h." lines={LIB} />
        <Callout kind="remember">Each library needs its header: math.h for sqrt/pow, string.h for strlen, stdio.h for printf/scanf.</Callout>
      </Section>

      <Section eyebrow="Your own function" title="Write once, use many times">
        <ProgramRunner id="fn-own" file="square.c" goal="Write a square() function and call it 4 times." lines={OWN} />
        <Callout kind="tip">Watch the memory panel: each call creates a new card on the call stack with its own x. When the function returns, the card disappears.</Callout>
      </Section>

      <Section eyebrow="Trace it" title="Every call, in order">
        <CallTrace id="fn-own" lines={OWN} note="square is called 4 times. Each call starts (→) and finishes (←) before main continues." />
      </Section>

      <Section eyebrow="Real life" title="Functions in a bigger program">
        <CodeBlock
          lang="c"
          title="report.c (outline)"
          lines={['int main() {', '    readMarks(marks, n);        // job 1', '    float avg = average(marks, n);   // job 2', '    int top = topper(marks, n);      // job 3', '    printReport(avg, top);      // job 4', '    return 0;', '}']}
        />
        <p>main reads like a to-do list. Each job lives in its own small function. You'll write programs like this by the end of the module.</p>
      </Section>

      <Section eyebrow="Guided practice" title="Complete the program">
        <FillBlanks
          id="what-is-function"
          task={<>Use the cube function to print 2³.</>}
          lines={[
            ['int cube(int x) {'],
            ['    ', { id: 'w1', options: ['return', 'printf', 'int', 'break'], answer: 'return', hint: 'Give the answer back.' }, ' x * x * x;'],
            ['}'],
            ['…'],
            ['printf("%d", ', { id: 'w2', options: ['cube(2)', 'cube', 'cube[2]', 'int cube(2)'], answer: 'cube(2)', hint: 'Call it with a value in ( ).' }, ');'],
          ]}
          output={'8'}
        />
      </Section>

      <Section eyebrow="Think like the computer" title="Predict the output">
        <PredictOutput id="what-is-function" levels={PREDICT} />
      </Section>

      <Section eyebrow="Debugging" title="Bug hunt">
        <BugHunt id="what-is-function" bugs={BUGS} />
      </Section>

      <Section eyebrow="Remember it" title="Flashcards">
        <FlashCards id="what-is-function" cards={FLASH} />
      </Section>

      <Section eyebrow="Revise in 30 seconds" title="Cheat sheet and common doubts">
        <CheatSheet
          title="Functions"
          rows={[
            { left: 'Function', right: 'Named, reusable job' },
            { left: 'Library', right: 'printf, sqrt, strlen (need headers)' },
            { left: 'User-defined', right: 'You write it' },
            { left: 'Call', right: 'name(values)' },
            { left: 'Result', right: 'The call is replaced by the returned value' },
            { left: 'main', right: 'Where the program starts' },
          ]}
          trick={
            <>
              <b>"Write once, call many".</b>
            </>
          }
        />
        <Doubts
          items={[
            { q: 'Can a function call another function?', a: <p>Yes! main calls square, square could call another function, and so on. A function can even call itself (recursion, later).</p> },
            { q: 'How many functions can a program have?', a: <p>As many as you want, but exactly one main.</p> },
            { q: 'Does writing a function make it run?', a: <p>No. A function only runs when it is called.</p> },
          ]}
        />
      </Section>

      <Quiz
        onComplete={complete}
        questions={[
          { q: 'Which is a user-defined function?', options: ['printf', 'sqrt', 'square (written by you)', 'strlen'], answer: 2, explain: 'You wrote it.' },
          { q: 'Main reason to use functions?', options: ['Make code longer', 'Reuse code and keep it organised', 'Run faster always', 'Avoid variables'], answer: 1, explain: 'Write once, use many times.' },
          { q: 'square(5) + 1 with square returning x * x?', options: ['26', '36', '11', '25'], answer: 0, explain: '25 + 1.' },
          { q: 'When does a function run?', options: ['When it is written', 'When it is called', 'At the end of main', 'Always first'], answer: 1, explain: 'Only when called.' },
        ]}
      />
    </>
  );
}
