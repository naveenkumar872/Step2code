import { Callout, Quiz, Section, TryIt } from '@/components/learn/LessonKit';
import { CheatSheet, Doubts, FillBlanks, Formula, StoryMode, type StoryPanel } from '@/components/learn/EasyKit';
import { BugHunt, FlashCards, PredictOutput, type Bug, type Flashcard, type PredictLevel } from '@/components/learn/ExtraKit';
import { ScopeScene } from '@/components/learn/FunctionScenes';
import { ProgramRunner } from '@/components/learn/ProgramRunner';
import { CallTrace } from '@/components/learn/TraceTable';
import type { LessonContentProps } from '../../LessonPage';

const STORY: StoryPanel[] = [
  {
    mood: 'talk',
    title: 'Who can see a variable?',
    text: (
      <>
        <b>Scope</b> = where in the code a variable can be used. <b>Lifetime</b> = how long its box exists. A variable declared inside a function is{' '}
        <b>local</b>: only that function sees it, and it disappears when the function returns.
      </>
    ),
  },
  {
    mood: 'think',
    title: 'Global: declared outside every function',
    text: (
      <>
        <b>int count = 0;</b> above main is <b>global</b>: every function can read and change it, and it lives for the whole program. Handy, but risky: any
        function can change it by mistake.
      </>
    ),
  },
  {
    mood: 'happy',
    title: 'static: a local that remembers',
    text: (
      <>
        <b>static int n = 0;</b> inside a function is created <b>once</b>. The "= 0" runs only the first time; after that, n keeps its value between calls.
        Only that function can see it.
      </>
    ),
  },
  {
    mood: 'work',
    title: 'Try it: local vs static vs global',
    text: <>Call count() several times and compare the three boxes.</>,
    visual: <ScopeScene />,
  },
  {
    mood: 'sad',
    title: 'Same name: the local wins',
    text: <>If a function has a local x and there is also a global x, inside that function x means the LOCAL one. The global is hidden there.</>,
  },
  {
    mood: 'celebrate',
    title: 'Prefer locals and parameters',
    text: <>Pass values as parameters and return results. Use globals only for things truly shared by the whole program.</>,
  },
];

const LOCAL = [
  '#include <stdio.h>',
  '',
  'void counter() {',
  '    int calls = 0;',
  '    calls++;',
  '    printf("local calls = %d\\n", calls);',
  '}',
  '',
  'int main() {',
  '    counter();',
  '    counter();',
  '    counter();',
  '    return 0;',
  '}',
];

const STATIC = [
  '#include <stdio.h>',
  '',
  'void counter() {',
  '    static int calls = 0;',
  '    calls++;',
  '    printf("static calls = %d\\n", calls);',
  '}',
  '',
  'int main() {',
  '    counter();',
  '    counter();',
  '    counter();',
  '    return 0;',
  '}',
];

const GLOBAL = [
  '#include <stdio.h>',
  '',
  'int balance = 1000;',
  '',
  'void deposit(int amt) {',
  '    balance = balance + amt;',
  '}',
  '',
  'void withdraw(int amt) {',
  '    if (amt <= balance) balance = balance - amt;',
  '    else printf("Not enough money!\\n");',
  '}',
  '',
  'int main() {',
  '    deposit(500);',
  '    withdraw(300);',
  '    withdraw(5000);',
  '    printf("Balance: %d\\n", balance);',
  '    return 0;',
  '}',
];

const SHADOW = [
  '#include <stdio.h>',
  '',
  'int x = 100;',
  '',
  'void show() {',
  '    int x = 5;',
  '    printf("inside show, x = %d\\n", x);',
  '}',
  '',
  'int main() {',
  '    show();',
  '    printf("in main, x = %d\\n", x);',
  '    return 0;',
  '}',
];

const PREDICT: PredictLevel[] = [
  { code: ['void f() { int n = 0; n++; printf("%d", n); }', '…', 'f(); f(); f();'], output: '111', explain: 'A new local n every call.' },
  { code: ['void f() { static int n = 0; n++; printf("%d", n); }', '…', 'f(); f(); f();'], output: '123', explain: 'static keeps its value.' },
  { code: ['int g = 1;', 'void f() { g = g * 2; }', '…', 'f(); f(); printf("%d", g);'], output: '4', explain: 'The global is shared.' },
  { code: ['int g = 1;', 'void f() { int g = 50; g++; }', '…', 'f(); printf("%d", g);'], output: '1', explain: 'f changed its local g, not the global.' },
];

const BUGS: Bug[] = [
  {
    code: ['void setup() {', '    int total = 0;', '}', 'int main() {', '    setup();', '    printf("%d", total);', '}'],
    options: ["total is local to setup: main can't see it", 'Use static', 'Call setup twice', 'Nothing wrong'],
    answer: 0,
    fix: ['int setup() {', '    int total = 0;', '    return total;', '}', 'int main() {', '    int total = setup();', '    printf("%d", total);', '}'],
    explain: 'Return the value instead of reaching into another function.',
  },
  {
    code: ['void visit() {', '    int count = 0;', '    count++;', '    printf("Visitor %d", count);', '}'],
    question: 'Always prints Visitor 1. Fix?',
    options: ['Use static int count = 0;', 'Use count--', 'Return count', 'Nothing wrong'],
    answer: 0,
    fix: ['void visit() {', '    static int count = 0;', '    count++;', '    printf("Visitor %d", count);', '}'],
    explain: 'static makes the box survive between calls.',
  },
];

const FLASH: Flashcard[] = [
  { front: 'Local variable?', back: 'Declared inside a function; only it can see it; gone after return' },
  { front: 'Global variable?', back: 'Declared outside all functions; everyone sees it; lives the whole program' },
  { front: 'static local?', back: 'Created once, keeps its value between calls, only its function sees it' },
  { front: 'Local and global with the same name?', back: 'Inside that function, the local wins' },
  { front: 'Scope vs lifetime?', back: 'Where it can be used vs how long it exists' },
  { front: 'Default value of a global/static?', back: '0 (locals hold garbage)' },
];

export function Scope({ complete }: LessonContentProps) {
  return (
    <>
      <Section eyebrow="Start here" title="The easy version first">
        <StoryMode id="scope" panels={STORY} />
        <Formula
          label="Three kinds"
          code="int g;  /* global */     void f() { int x; /* local */   static int s; /* static */ }"
          parts={[
            { text: 'global', explain: 'everyone, whole program', color: '#ffd98f' },
            { text: 'local', explain: 'one call only', color: '#7cb7ff' },
            { text: 'static', explain: 'one function, kept forever', color: '#8fe3b4' },
          ]}
        />
      </Section>

      <Section eyebrow="Play with it" title="Three counters">
        <TryIt title="Local, static, global" hint="Press Call count() five times.">
          <ScopeScene />
        </TryIt>
      </Section>

      <Section eyebrow="Program 1" title="A local starts fresh every call">
        <ProgramRunner id="fn-local" file="local.c" goal="calls is a normal local: always 1." lines={LOCAL} />
      </Section>

      <Section eyebrow="Program 2" title="A static local remembers">
        <ProgramRunner id="fn-static" file="static.c" goal="Just one word changed: static." lines={STATIC} />
        <Callout kind="tip">Read the note on line 4 in the 2nd and 3rd call: "static calls already exists from the last call".</Callout>
        <CallTrace id="fn-static" lines={STATIC} />
      </Section>

      <Section eyebrow="Program 3" title="A global shared by functions">
        <ProgramRunner id="fn-global" file="bank.c" goal="deposit and withdraw both change the global balance." lines={GLOBAL} />
        <Callout kind="remember">The yellow "Global variables" card sits above the call stack: every function's card can use it.</Callout>
      </Section>

      <Section eyebrow="Program 4" title="When a local hides a global">
        <ProgramRunner id="fn-shadow" file="shadow.c" goal="Global x = 100, but show() has its own local x." lines={SHADOW} />
      </Section>

      <Section eyebrow="Guided practice" title="Complete the program">
        <FillBlanks
          id="scope"
          task={<>Count how many times next() is called, using a static.</>}
          lines={[
            ['int next() {'],
            ['    ', { id: 's1', options: ['static int', 'int', 'global int', 'const int'], answer: 'static int', hint: 'It must remember between calls.' }, ' n = 0;'],
            ['    n++;'],
            ['    return n;'],
            ['}'],
          ]}
          output={'next(); next(); printf("%d", next()); → 3'}
        />
      </Section>

      <Section eyebrow="Think like the computer" title="Predict the output">
        <PredictOutput id="scope" levels={PREDICT} />
      </Section>

      <Section eyebrow="Debugging" title="Bug hunt">
        <BugHunt id="scope" bugs={BUGS} />
      </Section>

      <Section eyebrow="Remember it" title="Flashcards">
        <FlashCards id="scope" cards={FLASH} />
      </Section>

      <Section eyebrow="Revise in 30 seconds" title="Cheat sheet and common doubts">
        <CheatSheet
          title="Scope and lifetime"
          rows={[
            { left: 'Local', right: 'Inside a function; gone after return' },
            { left: 'Parameter', right: 'A local that starts with the argument' },
            { left: 'static local', right: 'Made once, remembers' },
            { left: 'Global', right: 'Outside functions; shared' },
            { left: 'Same name', right: 'Local hides global' },
            { left: 'Good habit', right: 'Parameters + return over globals' },
          ]}
          trick={
            <>
              <b>"Local forgets, static remembers, global is shared".</b>
            </>
          }
        />
        <Doubts
          items={[
            { q: 'Are variables inside { } of a loop local too?', a: <p>Yes. A variable declared inside a block exists only in that block, e.g. int i in for (int i = 0; …).</p> },
            { q: 'Why are globals risky?', a: <p>Any function can change them, so when the value is wrong you have to search the whole program for who changed it.</p> },
            { q: 'Where are static variables stored?', a: <p>Not on the stack (they would disappear), but in a separate memory area that lives for the whole program, like globals.</p> },
          ]}
        />
      </Section>

      <Quiz
        onComplete={complete}
        questions={[
          { q: 'A local variable exists…', options: ['for the whole program', 'only while its function runs', 'only in main', 'forever'], answer: 1, explain: 'Created on call, removed on return.' },
          { q: 'static int n = 0; inside f. Third call starts with n = ?', options: ['0', '2 (if n++ each call)', 'garbage', '3'], answer: 1, explain: 'It remembers 2 from the previous calls.' },
          { q: 'Which can every function use?', options: ['local', 'static local', 'global', 'parameter'], answer: 2, explain: 'Declared outside all functions.' },
          { q: 'Global x = 1, local x = 9 in f. Inside f, x is…', options: ['1', '9', '10', 'error'], answer: 1, explain: 'The local hides the global.' },
        ]}
      />
    </>
  );
}
