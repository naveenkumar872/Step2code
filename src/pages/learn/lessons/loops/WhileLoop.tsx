import { Callout, Quiz, Section, TryIt } from '@/components/learn/LessonKit';
import { CheatSheet, Doubts, FillBlanks, Formula, StoryMode, type StoryPanel } from '@/components/learn/EasyKit';
import { BugHunt, FlashCards, PredictOutput, type Bug, type Flashcard, type PredictLevel } from '@/components/learn/ExtraKit';
import { LoopFlow, TankScene } from '@/components/learn/LoopScenes';
import { ProgramRunner } from '@/components/learn/ProgramRunner';
import { TraceTable } from '@/components/learn/TraceTable';
import type { LessonContentProps } from '../../LessonPage';

const STORY: StoryPanel[] = [
  {
    mood: 'talk',
    title: 'while means "as long as"',
    text: (
      <>
        "<b>As long as</b> the tank is not full, keep the tap on." In C that is a <b>while</b> loop: it keeps running its body as long as the condition is true.
      </>
    ),
    visual: <div className="mini-code">{'while (condition) {\n    // repeat this\n}'}</div>,
  },
  {
    mood: 'work',
    title: 'Try it: fill the tank',
    text: (
      <>
        Each round adds water. Before each round, I check <b>level &lt; 100</b>. Change how much is added and see how the number of rounds changes.
      </>
    ),
    visual: <TankScene />,
  },
  {
    mood: 'think',
    title: 'It checks FIRST',
    text: (
      <>
        The condition is checked <b>before</b> each round, including the very first one. If it is false at the start, the body runs <b>0 times</b>.
      </>
    ),
  },
  {
    mood: 'happy',
    title: 'Perfect when you do not know the count',
    text: (
      <>
        "Double the money until it crosses ₹1000". "Add numbers until the user types 0". You don't know how many rounds in advance, so <b>while</b> is the
        natural choice.
      </>
    ),
  },
  {
    mood: 'sad',
    title: 'Never put ; after while ( )',
    text: (
      <>
        <b>while (i &lt;= 5);</b> makes an <b>empty</b> loop that repeats nothing, forever, because the update inside the braces is never reached.
      </>
    ),
  },
  {
    mood: 'celebrate',
    title: 'The while pattern',
    text: <>Start before the loop, condition in the brackets, update inside the body. Same 3 parts, every time.</>,
  },
];

const COUNTDOWN = [
  '#include <stdio.h>',
  '',
  'int main() {',
  '    int n = 5;',
  '    while (n > 0) {',
  '        printf("%d... ", n);',
  '        n--;',
  '    }',
  '    printf("Liftoff!\\n");',
  '    return 0;',
  '}',
];

const DOUBLE = [
  '#include <stdio.h>',
  '',
  'int main() {',
  '    int money = 100, days = 0;',
  '    while (money <= 1000) {',
  '        money *= 2;',
  '        days++;',
  '    }',
  '    printf("After %d days: Rs %d\\n", days, money);',
  '    return 0;',
  '}',
];

const SUM = [
  '#include <stdio.h>',
  '',
  'int main() {',
  '    int num, sum = 0;',
  '    printf("Enter numbers (0 to stop): ");',
  '    scanf("%d", &num);',
  '    while (num != 0) {',
  '        sum += num;',
  '        scanf("%d", &num);',
  '    }',
  '    printf("Sum = %d\\n", sum);',
  '    return 0;',
  '}',
];

const PREDICT: PredictLevel[] = [
  { code: ['int n = 3;', 'while (n > 0) {', '    printf("%d ", n);', '    n--;', '}'], output: '3 2 1 ', explain: 'Counts down; at n = 0 the condition is false.' },
  { code: ['int x = 1;', 'while (x < 20) {', '    x *= 3;', '}', 'printf("%d", x);'], output: '27', explain: 'x: 1 → 3 → 9 → 27. 27 < 20 is false.' },
  { code: ['int i = 0;', 'while (i < 3) {', '    i++;', '}', 'printf("%d", i);'], output: '3', explain: 'After the loop, i is the first value that made the condition false.' },
  { code: ['int i = 10;', 'while (i < 5) {', '    printf("A");', '    i++;', '}', 'printf("B");'], output: 'B', explain: 'The condition is false at the first check: 0 rounds.' },
  { code: ['int i = 1, s = 0;', 'while (i <= 4) {', '    s += i;', '    i++;', '}', 'printf("%d", s);'], output: '10', explain: '1 + 2 + 3 + 4 = 10.' },
];

const BUGS: Bug[] = [
  {
    code: ['int i = 1;', 'while (i <= 5);', '{', '    printf("%d", i);', '    i++;', '}'],
    options: ['Remove the ; after while ( )', 'Use for', 'i must start at 0', 'Missing else'],
    answer: 0,
    fix: ['int i = 1;', 'while (i <= 5)', '{', '    printf("%d", i);', '    i++;', '}'],
    explain: 'The ; is an empty loop body. It repeats nothing forever, and the block below never runs.',
  },
  {
    code: ['int n = 5;', 'while (n > 0)', '    printf("%d", n);', '    n--;'],
    options: ['Without braces only the printf is in the loop', 'n must be 0', 'Use n++', 'Missing ;'],
    answer: 0,
    fix: ['int n = 5;', 'while (n > 0) {', '    printf("%d", n);', '    n--;', '}'],
    explain: 'n-- is outside the loop, so n never changes: infinite loop.',
  },
  {
    code: ['int i = 1;', 'while (i = 5) {', '    printf("hi");', '    i++;', '}'],
    options: ['= assigns 5 (always true); use a comparison', 'Use while (5)', 'Missing break', 'i++ must be first'],
    answer: 0,
    fix: ['int i = 1;', 'while (i <= 5) {', '    printf("hi");', '    i++;', '}'],
    explain: 'i = 5 stores 5 every round, which is non-zero, so the loop never ends.',
  },
];

const FLASH: Flashcard[] = [
  { front: 'When does a while loop check its condition?', back: 'Before every round (including the first)' },
  { front: 'Can a while loop run 0 times?', back: 'Yes, if the condition is false at the start' },
  { front: <>What is wrong with <code>while (i &lt; 5);</code>?</>, back: 'The ; makes an empty loop that never ends' },
  { front: 'When is while the best choice?', back: 'When you do not know in advance how many rounds are needed' },
  { front: 'After the loop ends, what is the counter?', back: 'The first value that made the condition false' },
  { front: 'Where does the update go in a while loop?', back: 'Inside the body, usually at the end' },
];

export function WhileLoop({ complete }: LessonContentProps) {
  return (
    <>
      <Section eyebrow="Start here" title="The easy version first">
        <StoryMode id="while-loop" panels={STORY} />
        <Formula
          label="The pattern"
          code="start;  while (condition) { body; update; }"
          parts={[
            { text: 'while', explain: 'as long as…', color: '#7cb7ff' },
            { text: '(condition)', explain: 'checked BEFORE each round', color: '#ffd98f' },
            { text: '{ body; update; }', explain: 'repeat this', color: '#8fe3b4' },
          ]}
        />
      </Section>

      <Section eyebrow="How it runs" title="The while cycle">
        <TryIt title="while flowchart" hint="Watch the condition turn red on the last check.">
          <LoopFlow kind="while" rounds={4} setup="n = 4" cond="n > 0" body='printf("%d", n)' update="n--" />
        </TryIt>
      </Section>

      <Section eyebrow="See it in a real program" title="Countdown to liftoff">
        <ProgramRunner id="while-countdown" file="countdown.c" goal="Count down from 5, then print Liftoff!" lines={COUNTDOWN} />
      </Section>

      <Section eyebrow="Trace it" title="Dry run the countdown">
        <TraceTable id="while-countdown" lines={COUNTDOWN} loopLine={4} watch={['n']} note="Notice the last row: n is 0, so n > 0 is FALSE and the loop ends." />
      </Section>

      <Section eyebrow="Unknown number of rounds" title="Double the money">
        <p>We don't know how many days it takes to cross ₹1000. The while loop simply keeps going until the condition is false.</p>
        <ProgramRunner id="while-double" file="double.c" goal="Double ₹100 every day until it is more than ₹1000." lines={DOUBLE} />
        <TraceTable id="while-double" lines={DOUBLE} loopLine={4} watch={['money', 'days']} />
      </Section>

      <Section eyebrow="Real life" title="Add numbers until the user types 0">
        <p>A classic: keep reading numbers and stop at 0. This is called a <b>sentinel</b> loop (0 is the "stop" signal).</p>
        <ProgramRunner
          id="while-sum"
          file="sum0.c"
          goal="Add the numbers the user types, stopping at 0."
          lines={SUM}
          input={'5 10 3 0\n'}
          inputPresets={[
            { label: '5 10 3 0', value: '5 10 3 0\n' },
            { label: '7 0', value: '7 0\n' },
            { label: '0', value: '0\n' },
          ]}
        />
        <Callout kind="tip">With input "0" straight away, the loop runs 0 times and the sum is 0. A while loop is happy to do nothing.</Callout>
      </Section>

      <Section eyebrow="Guided practice" title="Complete the program">
        <FillBlanks
          id="while-loop"
          task={<>Print the even numbers 2, 4, 6, 8, 10 using a while loop.</>}
          lines={[
            ['int i = 2;'],
            [{ id: 'h1', options: ['while', 'if', 'for', 'switch'], answer: 'while', hint: 'Repeat as long as: while' }, ' (i <= 10) {'],
            ['    printf("%d ", i);'],
            ['    i ', { id: 'h2', options: ['+= 2', '++', '-= 2', '*= 2'], answer: '+= 2', hint: 'Even numbers go up by 2.' }, ';'],
            ['}'],
          ]}
          output={'2 4 6 8 10 '}
        />
      </Section>

      <Section eyebrow="Think like the computer" title="Predict the output">
        <PredictOutput id="while-loop" levels={PREDICT} />
      </Section>

      <Section eyebrow="Debugging" title="Bug hunt">
        <BugHunt id="while-loop" bugs={BUGS} />
      </Section>

      <Section eyebrow="Remember it" title="Flashcards">
        <FlashCards id="while-loop" cards={FLASH} />
      </Section>

      <Section eyebrow="Revise in 30 seconds" title="Cheat sheet and common doubts">
        <CheatSheet
          title="while loop"
          rows={[
            { left: <code>while (c) {'{ … }'}</code>, right: 'Repeat while c is true' },
            { left: 'Check', right: 'Before every round; may run 0 times' },
            { left: 'Update', right: 'Inside the body, or it never ends' },
            { left: <code>while (c);</code>, right: 'Bug: empty loop' },
            { left: 'Best for', right: 'Unknown number of rounds (until something happens)' },
            { left: 'Sentinel', right: 'A special value like 0 that means "stop"' },
          ]}
          trick={
            <>
              <b>while = "as long as".</b> Read it aloud: "as long as money ≤ 1000, double it".
            </>
          }
        />
        <Doubts
          items={[
            { q: 'Can I use while for counting 1 to 10?', a: <p>Yes. for is just shorter for that. Both work.</p> },
            { q: 'What is while (1)?', a: <p>A loop that is always true. It runs until a break inside it. You'll see it in the break lesson.</p> },
            { q: 'Can the condition use && and ||?', a: <p>Yes: <code>while (tries &lt; 3 &amp;&amp; pin != 1234)</code>.</p> },
          ]}
        />
      </Section>

      <Quiz
        onComplete={complete}
        questions={[
          { q: 'When is the while condition checked?', options: ['After the body', 'Before each round', 'Only once', 'Never'], answer: 1, explain: 'Before every round, including the first.' },
          { q: 'x = 2; while (x < 50) x *= 2; What is x after the loop?', options: ['32', '50', '64', '48'], answer: 2, explain: '2 → 4 → 8 → 16 → 32 → 64. 64 < 50 is false.' },
          { q: 'Which loop fits "keep asking until the user types 0" best?', options: ['A loop with a fixed count', 'while', 'switch', 'if'], answer: 1, explain: 'The number of rounds is unknown.' },
          { q: 'What does while (n > 0); do?', options: ['Counts down', 'An empty loop: infinite if n > 0', 'Nothing, it is skipped', 'Error'], answer: 1, explain: 'The ; is the whole body, so n never changes.' },
        ]}
      />
    </>
  );
}
