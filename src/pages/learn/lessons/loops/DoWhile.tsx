import { Callout, Quiz, Section, TryIt } from '@/components/learn/LessonKit';
import { CheatSheet, Doubts, FillBlanks, Formula, StoryMode, type StoryPanel } from '@/components/learn/EasyKit';
import { BugHunt, FlashCards, PredictOutput, type Bug, type Flashcard, type PredictLevel } from '@/components/learn/ExtraKit';
import { LoopFlow, PinScene, WhileVsDoScene } from '@/components/learn/LoopScenes';
import { ProgramRunner } from '@/components/learn/ProgramRunner';
import { TraceTable } from '@/components/learn/TraceTable';
import type { LessonContentProps } from '../../LessonPage';

const STORY: StoryPanel[] = [
  {
    mood: 'talk',
    title: 'Do it first, ask later',
    text: (
      <>
        A shop shows you the menu <b>first</b>, and only then asks "anything else?". That's a <b>do-while</b> loop: the body runs, <i>then</i> the condition
        is checked.
      </>
    ),
    visual: <div className="mini-code">{'do {\n    // runs first\n} while (condition);   // checked after'}</div>,
  },
  {
    mood: 'work',
    title: 'Try it: enter your PIN',
    text: (
      <>
        You must be asked for the PIN at least once. Try wrong PINs, then 1234. The check <b>pin != 1234</b> happens at the bottom, after each try.
      </>
    ),
    visual: <PinScene />,
  },
  {
    mood: 'think',
    title: 'Always at least once',
    text: (
      <>
        Because the check is at the end, a do-while body runs <b>at least one time</b>, even if the condition is false from the start. That's the only
        difference from while.
      </>
    ),
  },
  {
    mood: 'happy',
    title: 'Try it: while vs do-while',
    text: (
      <>
        Slide the start value above 5. The while loop does nothing, but the do-while still runs once.
      </>
    ),
    visual: <WhileVsDoScene />,
  },
  {
    mood: 'sad',
    title: "Don't forget the ; at the end",
    text: (
      <>
        do-while is the <b>only</b> loop that ends with a semicolon: <b>{'} while (x > 0);'}</b>. Forget it and the compiler complains.
      </>
    ),
  },
  {
    mood: 'celebrate',
    title: 'Use it for menus, PINs and input checks',
    text: <>Whenever something must happen once before you can decide whether to repeat, reach for do-while.</>,
  },
];

const MENU = [
  '#include <stdio.h>',
  '',
  'int main() {',
  '    int choice;',
  '    do {',
  '        printf("1.Tea 2.Coffee 0.Exit: ");',
  '        scanf("%d", &choice);',
  '        if (choice == 1) printf("Tea served\\n");',
  '        else if (choice == 2) printf("Coffee served\\n");',
  '    } while (choice != 0);',
  '    printf("Bye!\\n");',
  '    return 0;',
  '}',
];

const DIGITS = [
  '#include <stdio.h>',
  '',
  'int main() {',
  '    int n, count = 0;',
  '    scanf("%d", &n);',
  '    do {',
  '        count++;',
  '        n /= 10;',
  '    } while (n != 0);',
  '    printf("Digits: %d\\n", count);',
  '    return 0;',
  '}',
];

const ONCE = ['#include <stdio.h>', '', 'int main() {', '    int n = 10;', '    do {', '        printf("Runs once, n = %d\\n", n);', '        n++;', '    } while (n < 5);', '    printf("After loop\\n");', '    return 0;', '}'];

const PREDICT: PredictLevel[] = [
  { code: ['int i = 1;', 'do {', '    printf("%d ", i);', '    i++;', '} while (i <= 3);'], output: '1 2 3 ', explain: 'Same as while here, because the condition is true at the start.' },
  { code: ['int i = 9;', 'do {', '    printf("%d ", i);', '    i++;', '} while (i <= 3);'], output: '9 ', explain: 'The body runs once before the first check, which is false.' },
  { code: ['int i = 9;', 'while (i <= 3) {', '    printf("%d ", i);', '    i++;', '}', 'printf("end");'], output: 'end', explain: 'while checks first: 0 rounds.' },
  { code: ['int n = 5;', 'do {', '    n -= 2;', '} while (n > 0);', 'printf("%d", n);'], output: '-1', explain: 'n: 5 → 3 → 1 → -1. -1 > 0 is false.' },
];

const BUGS: Bug[] = [
  {
    code: ['do {', '    printf("hi");', '    i++;', '} while (i < 3)'],
    options: ['Missing ; after while ( )', 'Missing {', 'do needs a condition', 'Use for'],
    answer: 0,
    fix: ['do {', '    printf("hi");', '    i++;', '} while (i < 3);'],
    explain: 'do-while is the only loop that must end with a semicolon.',
  },
  {
    code: ['int n = 0;', 'while (n != 0) {', '    count++;', '    n /= 10;', '}'],
    question: 'Counting the digits of 0 gives 0 digits. How do you fix it?',
    options: ['Use do-while so the body runs at least once', 'Start n at 1', 'Use n > 0', 'Remove count++'],
    answer: 0,
    fix: ['int n = 0;', 'do {', '    count++;', '    n /= 10;', '} while (n != 0);'],
    explain: '0 has 1 digit. do-while counts it because the body always runs once.',
  },
  {
    code: ['do (pin != 1234) {', '    scanf("%d", &pin);', '}'],
    options: ['The condition goes after the body: } while (…);', 'Use if', 'Missing &', 'pin must be char'],
    answer: 0,
    fix: ['do {', '    scanf("%d", &pin);', '} while (pin != 1234);'],
    explain: 'do has no condition. The condition comes at the end with while.',
  },
];

const FLASH: Flashcard[] = [
  { front: 'When does do-while check its condition?', back: 'After each round (at the bottom)' },
  { front: 'Minimum rounds for do-while?', back: '1 (it always runs at least once)' },
  { front: 'Minimum rounds for while?', back: '0' },
  { front: 'Which loop ends with a semicolon?', back: <code>{'} while (cond);'}</code> },
  { front: 'Best uses of do-while?', back: 'Menus, PIN entry, asking for input until it is valid' },
  { front: 'Digits in 0: while or do-while?', back: 'do-while (gives 1, which is correct)' },
];

export function DoWhile({ complete }: LessonContentProps) {
  return (
    <>
      <Section eyebrow="Start here" title="The easy version first">
        <StoryMode id="do-while" panels={STORY} />
        <Formula
          label="The pattern"
          code="do { body; update; } while (condition);"
          parts={[
            { text: 'do { … }', explain: 'runs first, no check', color: '#8fe3b4' },
            { text: 'while (condition)', explain: 'checked AFTER each round', color: '#ffd98f' },
            { text: ';', explain: 'required at the end!', color: '#ff9e6b' },
          ]}
        />
      </Section>

      <Section eyebrow="How it runs" title="The do-while cycle">
        <TryIt title="do-while flowchart" hint="Compare with the while lesson: the check is now at the bottom.">
          <LoopFlow kind="do" rounds={3} setup="i = 1" body='printf("%d", i)' update="i++" cond="i <= 3" />
        </TryIt>
      </Section>

      <Section eyebrow="See it in a real program" title="A canteen menu">
        <p>The menu must be shown at least once. The user picks Tea, then Coffee, then 0 to exit.</p>
        <ProgramRunner
          id="do-menu"
          file="menu.c"
          goal="Show the menu, serve the choice, and repeat until 0."
          lines={MENU}
          input={'1\n2\n0\n'}
          inputPresets={[
            { label: '1, 2, 0', value: '1\n2\n0\n' },
            { label: '0 straight away', value: '0\n' },
            { label: '2, 2, 1, 0', value: '2\n2\n1\n0\n' },
          ]}
        />
        <Callout kind="remember">With input "0 straight away", the menu is still shown once. That's do-while.</Callout>
      </Section>

      <Section eyebrow="Trace it" title="Dry run the menu">
        <p>In a do-while, each row's output was printed <b>before</b> the check in that row.</p>
        <TraceTable id="do-menu" lines={MENU} loopLine={9} watch={['choice']} input={'1\n2\n0\n'} post />
      </Section>

      <Section eyebrow="At least once" title="When the condition is false from the start">
        <ProgramRunner id="do-once" file="once.c" goal="n is 10, so n < 5 is false. How many times does the body run?" lines={ONCE} />
      </Section>

      <Section eyebrow="Classic program" title="Count the digits of a number">
        <p>Each round removes the last digit with <code>n /= 10</code>. Try 0: only do-while gives the right answer (0 has 1 digit).</p>
        <ProgramRunner
          id="do-digits"
          file="digits.c"
          goal="Count how many digits a number has."
          lines={DIGITS}
          input={'4729\n'}
          inputPresets={[
            { label: '4729', value: '4729\n' },
            { label: '7', value: '7\n' },
            { label: '0', value: '0\n' },
          ]}
        />
        <TraceTable id="do-digits" lines={DIGITS} loopLine={8} watch={['n', 'count']} input={'4729\n'} post />
      </Section>

      <Section eyebrow="Guided practice" title="Complete the program">
        <FillBlanks
          id="do-while"
          task={<>Print "Hi" once even though the condition is false, then stop.</>}
          lines={[
            ['int n = 10;'],
            [{ id: 'd1', options: ['do', 'while', 'for', 'if'], answer: 'do', hint: 'Run first, check later: do' }, ' {'],
            ['    printf("Hi\\n");'],
            ['} ', { id: 'd2', options: ['while (n < 5);', 'while (n < 5)', 'if (n < 5);', 'until (n < 5);'], answer: 'while (n < 5);', hint: 'The check comes at the end, with a semicolon.' }],
          ]}
          output={'Hi\n'}
        />
      </Section>

      <Section eyebrow="Think like the computer" title="Predict the output">
        <PredictOutput id="do-while" levels={PREDICT} />
      </Section>

      <Section eyebrow="Debugging" title="Bug hunt">
        <BugHunt id="do-while" bugs={BUGS} />
      </Section>

      <Section eyebrow="Remember it" title="Flashcards">
        <FlashCards id="do-while" cards={FLASH} />
      </Section>

      <Section eyebrow="Revise in 30 seconds" title="Cheat sheet and common doubts">
        <CheatSheet
          title="do-while loop"
          rows={[
            { left: <code>do {'{ … }'} while (c);</code>, right: 'Run the body, then check c' },
            { left: 'Minimum', right: 'Runs at least once' },
            { left: 'Semicolon', right: 'Required after while ( )' },
            { left: 'vs while', right: 'Different only when the condition is false at the start' },
            { left: 'Best for', right: 'Menus, PIN entry, input validation' },
          ]}
          trick={
            <>
              <b>do-while = "do first, ask later".</b> while = "ask first, then do".
            </>
          }
        />
        <Doubts
          items={[
            { q: 'Is do-while used a lot?', a: <p>Less than for and while, but it's the cleanest choice for menus and "ask until valid" input.</p> },
            { q: 'Can I write do-while without braces?', a: <p>For one statement yes, but always use braces. It's much clearer.</p> },
            { q: 'Can I convert any do-while into a while?', a: <p>Yes, by repeating the body once before the while. do-while just avoids that duplication.</p> },
          ]}
        />
      </Section>

      <Quiz
        onComplete={complete}
        questions={[
          { q: 'How many times does do { } while (0); run its body?', options: ['0', '1', 'Infinite', 'Error'], answer: 1, explain: 'The body runs once before the false check.' },
          { q: 'Where is the condition of a do-while checked?', options: ['Before the body', 'After the body', 'In the middle', 'Only once'], answer: 1, explain: 'At the end of each round.' },
          { q: 'Which line is correct?', options: ['} while (x > 0)', '} while (x > 0);', 'while (x > 0) do;', 'do (x > 0);'], answer: 1, explain: 'A semicolon ends a do-while.' },
          { q: 'Which is the best loop for a menu that must appear at least once?', options: ['while', 'do-while', 'switch', 'if'], answer: 1, explain: 'do-while guarantees the first round.' },
        ]}
      />
    </>
  );
}
