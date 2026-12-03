import { Callout, Quiz, Section, TryIt } from '@/components/learn/LessonKit';
import { CheatSheet, Doubts, FillBlanks, Formula, StoryMode, type StoryPanel } from '@/components/learn/EasyKit';
import { BugHunt, FlashCards, PredictOutput, type Bug, type Flashcard, type PredictLevel } from '@/components/learn/ExtraKit';
import { JumpScene } from '@/components/learn/FunctionScenes';
import { ProgramRunner } from '@/components/learn/ProgramRunner';
import { CallTrace } from '@/components/learn/TraceTable';
import type { LessonContentProps } from '../../LessonPage';

const STORY: StoryPanel[] = [
  {
    mood: 'talk',
    title: 'Defining = writing the recipe',
    text: (
      <>
        <b>void greet() {'{ … }'}</b> writes down a recipe called greet. <b>void</b> means "this function gives nothing back". The empty ( ) means it
        needs no inputs.
      </>
    ),
    visual: <div className="mini-code">{'void greet() {          // define\n    printf("Hello!\\n");\n}'}</div>,
  },
  {
    mood: 'happy',
    title: 'Calling = cooking it',
    text: (
      <>
        Writing <b>greet();</b> inside main <b>calls</b> the function: its body runs right now. Call it twice and it runs twice.
      </>
    ),
  },
  {
    mood: 'work',
    title: 'Try it: follow the jump',
    text: <>main pauses at the call, the program jumps into greet, runs it, then comes back to the next line of main.</>,
    visual: <JumpScene />,
  },
  {
    mood: 'think',
    title: 'Functions can call functions',
    text: <>header() can call line() twice. Each call jumps in and comes back, like stepping into rooms of a house and returning.</>,
  },
  {
    mood: 'sad',
    title: "greet; is not a call",
    text: <>Without the ( ), nothing runs. The brackets are what make it a call.</>,
  },
  {
    mood: 'celebrate',
    title: 'Where to write it',
    text: <>For now, write your functions ABOVE main. (Lesson 5 shows how to put them below with a prototype.)</>,
  },
];

const GREET = [
  '#include <stdio.h>',
  '',
  'void greet() {',
  '    printf("Hello from greet!\\n");',
  '}',
  '',
  'int main() {',
  '    printf("Start\\n");',
  '    greet();',
  '    printf("Middle\\n");',
  '    greet();',
  '    printf("End\\n");',
  '    return 0;',
  '}',
];

const NESTED = [
  '#include <stdio.h>',
  '',
  'void line() {',
  '    printf("----------\\n");',
  '}',
  '',
  'void header() {',
  '    line();',
  '    printf("  REPORT\\n");',
  '    line();',
  '}',
  '',
  'int main() {',
  '    header();',
  '    printf("Marks: 92\\n");',
  '    line();',
  '    return 0;',
  '}',
];

const LOOPED = [
  '#include <stdio.h>',
  '',
  'void star() {',
  '    printf("* ");',
  '}',
  '',
  'int main() {',
  '    for (int i = 1; i <= 4; i++) {',
  '        star();',
  '    }',
  '    printf("\\n");',
  '    return 0;',
  '}',
];

const PREDICT: PredictLevel[] = [
  { code: ['void hi() { printf("Hi "); }', '…', 'hi(); hi(); hi();'], output: 'Hi Hi Hi ', explain: 'Three calls, three runs.' },
  { code: ['void a() { printf("A"); }', 'void b() { a(); printf("B"); a(); }', '…', 'b();'], output: 'ABA', explain: 'b calls a before and after printing B.' },
  { code: ['void x() { printf("X"); }', '…', 'printf("1");', 'x();', 'printf("2");'], output: '1X2', explain: 'main pauses at x(), then continues.' },
  { code: ['void hi() { printf("Hi"); }', '…', '// main never calls hi', 'printf("Bye");'], output: 'Bye', explain: 'A function that is never called never runs.' },
];

const BUGS: Bug[] = [
  {
    code: ['void greet() {', '    printf("Hi");', '}', '…', 'greet;'],
    options: ['Add ( ): greet();', 'Use return', 'Remove void', 'Nothing wrong'],
    answer: 0,
    fix: ['greet();'],
    explain: 'Without brackets it is not a call, so nothing runs.',
  },
  {
    code: ['int main() {', '    void greet() {', '        printf("Hi");', '    }', '    greet();', '}'],
    options: ['Define functions outside main, not inside', 'Use int greet', 'Call before defining', 'Nothing wrong'],
    answer: 0,
    fix: ['void greet() {', '    printf("Hi");', '}', 'int main() {', '    greet();', '}'],
    explain: 'In standard C, a function cannot be defined inside another function.',
  },
  {
    code: ['void greet() {', '    printf("Hi");', '}', '…', 'int x = greet();'],
    options: ['greet is void: it gives nothing back to store', 'Use float x', 'Add return 0', 'Nothing wrong'],
    answer: 0,
    fix: ['greet();'],
    explain: 'void functions do a job but return no value.',
  },
];

const FLASH: Flashcard[] = [
  { front: 'Define a function?', back: 'Write its header and body: void greet() { … }' },
  { front: 'Call a function?', back: 'Write its name with ( ): greet();' },
  { front: 'What does void mean?', back: 'The function returns nothing' },
  { front: 'Where does the program go after a function ends?', back: 'Back to the line after the call' },
  { front: 'Can a function call another?', back: 'Yes' },
  { front: 'Where can I define functions?', back: 'Outside main (above it, or below with a prototype)' },
];

export function DefineCall({ complete }: LessonContentProps) {
  return (
    <>
      <Section eyebrow="Start here" title="The easy version first">
        <StoryMode id="define-call" panels={STORY} />
        <Formula
          label="Define, then call"
          code="void name() { body }      …      name();"
          parts={[
            { text: 'void', explain: 'gives nothing back', color: '#ffd98f' },
            { text: 'name()', explain: 'no inputs', color: '#7cb7ff' },
            { text: '{ body }', explain: 'the job', color: '#8fe3b4' },
            { text: 'name();', explain: 'the call: run it now', color: '#ff9e6b' },
          ]}
        />
      </Section>

      <Section eyebrow="Play with it" title="Follow the jump">
        <TryIt title="Jump into a function and back" hint="The yellow line in main is where it waits.">
          <JumpScene />
        </TryIt>
      </Section>

      <Section eyebrow="See it in a real program" title="Call greet twice">
        <ProgramRunner id="fn-greet" file="greet.c" goal="Define greet() once and call it twice." lines={GREET} />
        <Callout kind="tip">Step with Next line: the highlight jumps from line 9 up to line 3, runs greet, then comes back down to line 10.</Callout>
      </Section>

      <Section eyebrow="Functions calling functions" title="A report header">
        <ProgramRunner id="fn-nested" file="header.c" goal="header() calls line() twice; main calls header() and line()." lines={NESTED} />
      </Section>

      <Section eyebrow="Trace it" title="Who calls whom">
        <CallTrace id="fn-nested" lines={NESTED} note="The indented rows are calls made by header() while main is still waiting for header to finish." />
      </Section>

      <Section eyebrow="Calls in a loop" title="Call a function 4 times">
        <ProgramRunner id="fn-looped" file="stars.c" goal="A loop calls star() once per round." lines={LOOPED} />
        <CallTrace id="fn-looped" lines={LOOPED} note="Four rounds, four calls of star()." />
      </Section>

      <Section eyebrow="Guided practice" title="Complete the program">
        <FillBlanks
          id="define-call"
          task={<>Define welcome() that prints "Welcome!" and call it.</>}
          lines={[
            [{ id: 'd1', options: ['void', 'int', 'main', 'return'], answer: 'void', hint: 'It returns nothing.' }, ' welcome() {'],
            ['    printf("Welcome!\\n");'],
            ['}'],
            ['int main() {'],
            ['    ', { id: 'd2', options: ['welcome();', 'welcome;', 'void welcome();', 'call welcome;'], answer: 'welcome();', hint: 'Name + ( ) + ;' }],
            ['    return 0;'],
            ['}'],
          ]}
          output={'Welcome!'}
        />
      </Section>

      <Section eyebrow="Think like the computer" title="Predict the output">
        <PredictOutput id="define-call" levels={PREDICT} />
      </Section>

      <Section eyebrow="Debugging" title="Bug hunt">
        <BugHunt id="define-call" bugs={BUGS} />
      </Section>

      <Section eyebrow="Remember it" title="Flashcards">
        <FlashCards id="define-call" cards={FLASH} />
      </Section>

      <Section eyebrow="Revise in 30 seconds" title="Cheat sheet and common doubts">
        <CheatSheet
          title="Defining and calling"
          rows={[
            { left: <code>void f() {'{ … }'}</code>, right: 'Definition (the recipe)' },
            { left: <code>f();</code>, right: 'Call (run it now)' },
            { left: 'void', right: 'Returns nothing' },
            { left: 'After the }', right: 'Back to the line after the call' },
            { left: 'Nesting calls', right: 'Allowed' },
            { left: 'Nesting definitions', right: 'Not allowed' },
          ]}
          trick={
            <>
              <b>"Brackets make it happen".</b> No ( ), no call.
            </>
          }
        />
        <Doubts
          items={[
            { q: 'Why is main int and not void?', a: <p>main returns a number to the operating system: 0 means "everything went fine".</p> },
            { q: 'Can a void function use return?', a: <p>Yes, a plain <code>return;</code> (no value) ends it early.</p> },
            { q: 'Does the order of function definitions matter?', a: <p>A function must be known before it is called: define it above, or declare it with a prototype (lesson 5).</p> },
          ]}
        />
      </Section>

      <Quiz
        onComplete={complete}
        questions={[
          { q: 'What does void before a function name mean?', options: ['It has no body', 'It returns nothing', 'It takes no inputs', 'It is empty'], answer: 1, explain: 'No return value.' },
          { q: 'How do you call show()?', options: ['show;', 'call show();', 'show();', 'void show();'], answer: 2, explain: 'Name and brackets.' },
          { q: 'After a function finishes, the program…', options: ['ends', 'restarts main', 'continues after the call', 'calls it again'], answer: 2, explain: 'Back to where it was called.' },
          { q: 'b() calls a() twice; main calls b() once. How many times does a run?', options: ['1', '2', '3', '0'], answer: 1, explain: 'Every call of b runs a twice.' },
        ]}
      />
    </>
  );
}
