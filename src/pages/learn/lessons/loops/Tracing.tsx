import { Callout, Quiz, Section, TryIt } from '@/components/learn/LessonKit';
import { CheatSheet, Doubts, FillBlanks, Formula, StoryMode, type StoryPanel } from '@/components/learn/EasyKit';
import { BugHunt, FlashCards, PredictOutput, type Bug, type Flashcard, type PredictLevel } from '@/components/learn/ExtraKit';
import { LapScene } from '@/components/learn/LoopScenes';
import { ProgramRunner } from '@/components/learn/ProgramRunner';
import { TraceQuiz, TraceTable } from '@/components/learn/TraceTable';
import { CodeBlock } from '@/components/ui/CodeBlock';
import type { LessonContentProps } from '../../LessonPage';

const STORY: StoryPanel[] = [
  {
    mood: 'talk',
    title: 'Be the computer',
    text: (
      <>
        <b>Tracing</b> (or a <b>dry run</b>) means running the program on paper, line by line, writing down every variable. It's the #1 skill for
        understanding loops and for lab exams.
      </>
    ),
  },
  {
    mood: 'work',
    title: 'Step 1: make a table',
    text: (
      <>
        One <b>column</b> for each variable that changes, one column for the <b>condition</b> (T or F), one for the <b>output</b>. One <b>row</b> per
        round.
      </>
    ),
    visual: <div className="mini-code">{'round | i | sum | i <= 3 | output\n------+---+-----+--------+-------\n  1   | 1 |  0  |   T    |'}</div>,
  },
  {
    mood: 'think',
    title: 'Step 2: check, then do the body',
    text: (
      <>
        Write the values <b>at the check</b>. Is the condition true? Then run the body and the update, and start a new row with the new values.
      </>
    ),
    visual: <LapScene />,
  },
  {
    mood: 'happy',
    title: 'Step 3: the last row is FALSE',
    text: (
      <>
        Keep going until the condition is <b>F</b>. That last row shows the values <b>after</b> the loop. Rounds that ran = rows − 1 (for while and for).
      </>
    ),
  },
  {
    mood: 'sad',
    title: 'The most common mistakes',
    text: (
      <>
        Updating in the wrong order, forgetting the last (false) check, and mixing up <b>&lt;</b> and <b>&lt;=</b>. A table catches all three.
      </>
    ),
  },
  {
    mood: 'celebrate',
    title: 'Practice makes it automatic',
    text: <>After 5 or 6 tables you'll trace small loops in your head. Below: watch me trace, then fill tables yourself.</>,
  },
];

const SUM3 = ['#include <stdio.h>', '', 'int main() {', '    int i = 1, sum = 0;', '    while (i <= 3) {', '        sum = sum + i;', '        i++;', '    }', '    printf("sum = %d\\n", sum);', '    return 0;', '}'];

const POW = ['#include <stdio.h>', '', 'int main() {', '    int p = 1;', '    for (int k = 1; k <= 5; k++) {', '        p = p * 2;', '        printf("%d ", p);', '    }', '    printf("\\n");', '    return 0;', '}'];

const TWO = ['#include <stdio.h>', '', 'int main() {', '    int a = 0, b = 10;', '    while (a < b) {', '        a += 3;', '        b -= 2;', '    }', '    printf("a=%d b=%d\\n", a, b);', '    return 0;', '}'];

const Q1 = ['#include <stdio.h>', '', 'int main() {', '    int x = 2;', '    while (x < 30) {', '        x = x * 3;', '    }', '    printf("%d\\n", x);', '    return 0;', '}'];

const Q2 = ['#include <stdio.h>', '', 'int main() {', '    int n = 4, f = 1;', '    while (n > 1) {', '        f = f * n;', '        n--;', '    }', '    printf("%d\\n", f);', '    return 0;', '}'];

const Q3 = ['#include <stdio.h>', '', 'int main() {', '    int s = 0;', '    for (int i = 2; i <= 8; i += 3) {', '        s += i;', '    }', '    printf("%d\\n", s);', '    return 0;', '}'];

const PREDICT: PredictLevel[] = [
  { code: ['int i = 1, s = 0;', 'while (i <= 4) {', '    s += i;', '    i += 2;', '}', 'printf("%d %d", i, s);'], output: '5 4', explain: 'i: 1 → 3 → 5. s: 0 → 1 → 4.' },
  { code: ['int n = 20, c = 0;', 'while (n > 1) {', '    n /= 2;', '    c++;', '}', 'printf("%d", c);'], output: '4', explain: 'n: 20 → 10 → 5 → 2 → 1. 4 rounds.' },
  { code: ['int a = 1, b = 1;', 'for (int i = 1; i <= 4; i++) {', '    int t = a + b;', '    a = b;', '    b = t;', '}', 'printf("%d", b);'], output: '8', explain: '(a,b): (1,1) → (1,2) → (2,3) → (3,5) → (5,8).' },
  { code: ['int x = 100;', 'for (int i = 0; i < 3; i++)', '    x = x - 10 * i;', 'printf("%d", x);'], output: '70', explain: 'x: 100 → 100 → 90 → 70.' },
];

const BUGS: Bug[] = [
  {
    code: ['round | i | i <= 3', '  1   | 1 |   T', '  2   | 2 |   T', '  3   | 3 |   T'],
    question: 'This trace of for (i = 1; i <= 3; i++) is missing something. What?',
    options: ['The final row: i = 4, F', 'Round 0', 'Nothing', 'i should start at 0'],
    answer: 0,
    fix: ['round | i | i <= 3', '  1   | 1 |   T', '  2   | 2 |   T', '  3   | 3 |   T', '  4   | 4 |   F  ← loop ends'],
    explain: 'Every loop ends with one FALSE check. Forgetting it is why people get "the value after the loop" wrong.',
  },
  {
    code: ['int s = 0, i = 1;', 'while (i <= 3) {', '    i++;', '    s += i;', '}', '// expected s = 6'],
    question: 'The trace gives s = 9, not 6. Why?',
    options: ['i++ happens before s += i, so it adds 2+3+4', 'Use < 3', 's must start at 1', 'Missing braces'],
    answer: 0,
    fix: ['int s = 0, i = 1;', 'while (i <= 3) {', '    s += i;', '    i++;', '}'],
    explain: 'Order matters inside the body. A trace table makes that visible immediately.',
  },
];

const FLASH: Flashcard[] = [
  { front: 'What is a dry run?', back: 'Running the code on paper, writing every variable change' },
  { front: 'Columns of a trace table?', back: 'Each changing variable, the condition (T/F), and output' },
  { front: 'When do you write a row?', back: 'At each check of the condition' },
  { front: 'How does the table end?', back: 'With a row where the condition is F' },
  { front: 'Rounds run in a while/for?', back: 'Number of rows − 1 (the last row is the false check)' },
  { front: 'Why trace?', back: 'To find bugs and predict outputs exactly, like in exams' },
];

export function Tracing({ complete }: LessonContentProps) {
  return (
    <>
      <Section eyebrow="Start here" title="The easy version first">
        <StoryMode id="tracing" panels={STORY} />
        <Formula
          label="The method"
          code="row = { values at the check | T/F | output }"
          parts={[
            { text: 'values', explain: 'each variable at the check', color: '#7cb7ff' },
            { text: 'T/F', explain: 'is the condition true?', color: '#ffd98f' },
            { text: 'output', explain: 'what that round printed', color: '#8fe3b4' },
          ]}
        />
      </Section>

      <Section eyebrow="Watch me trace" title="Sum of 1 to 3">
        <ProgramRunner id="trace-sum3" file="sum3.c" goal="Add 1 + 2 + 3 with a while loop." lines={SUM3} />
        <TraceTable id="trace-sum3" lines={SUM3} loopLine={4} watch={['i', 'sum']} note="Press Next round and say each row aloud: 'i is 1, sum is 0, 1 <= 3 is true…'" />
        <Callout kind="remember">4 rows, 3 rounds. The last row (i = 4) is the check that ends the loop.</Callout>
      </Section>

      <Section eyebrow="Trace with output" title="Powers of 2">
        <TraceTable id="trace-pow" lines={POW} loopLine={4} watch={['k', 'p']} note="The output column shows what each round printed." />
      </Section>

      <Section eyebrow="Two variables moving" title="Where do a and b meet?">
        <p>a goes up by 3, b goes down by 2. Before you press play, guess the final a and b.</p>
        <TraceTable id="trace-two" lines={TWO} loopLine={4} watch={['a', 'b']} />
      </Section>

      <Section eyebrow="Your turn" title="Fill the trace tables yourself">
        <TryIt title="Trace 1: tripling" hint="Write x at each check, then T or F.">
          <TraceQuiz id="trace-q1" lines={Q1} loopLine={4} watch={['x']} task="Fill x and the condition for every check." />
        </TryIt>
        <TryIt title="Trace 2: a countdown that multiplies" hint="Careful: n changes AFTER f.">
          <TraceQuiz id="trace-q2" lines={Q2} loopLine={4} watch={['n', 'f']} task="Fill n, f and T/F for every check." />
        </TryIt>
        <TryIt title="Trace 3: steps of 3" hint="i goes 2, 5, 8, …">
          <TraceQuiz id="trace-q3" lines={Q3} loopLine={4} watch={['i', 's']} task="Fill i, s and T/F for every check." />
        </TryIt>
      </Section>

      <Section eyebrow="Exam tip" title="Off-by-one: count the rounds">
        <div className="grid-2" style={{ gap: 12 }}>
          <CodeBlock lang="c" title="n rounds" lines={['for (i = 0; i < n; i++)    // 0 … n-1', 'for (i = 1; i <= n; i++)   // 1 … n']} />
          <CodeBlock lang="c" title="n + 1 rounds (careful!)" lines={['for (i = 0; i <= n; i++)   // 0 … n', 'for (i = n; i >= 0; i--)   // n … 0']} />
        </div>
        <Callout kind="tip">Quick count: rounds = (last − first) / step + 1. For i = 2; i &lt;= 8; i += 3 that's (8 − 2) / 3 + 1 = 3 rounds.</Callout>
      </Section>

      <Section eyebrow="Guided practice" title="Complete the trace">
        <FillBlanks
          id="tracing"
          task={<>Trace: int i = 1; while (i &lt; 10) i = i * 2; Fill in the values of i at each check.</>}
          lines={[
            ['check 1: i = 1  → T'],
            ['check 2: i = ', { id: 't1', options: ['2', '3', '1', '4'], answer: '2', hint: '1 × 2' }, ' → T'],
            ['check 3: i = 4  → T'],
            ['check 4: i = ', { id: 't2', options: ['8', '6', '16', '5'], answer: '8', hint: '4 × 2' }, ' → T'],
            ['check 5: i = ', { id: 't3', options: ['16', '10', '9', '12'], answer: '16', hint: '8 × 2' }, ' → ', { id: 't4', options: ['F', 'T'], answer: 'F', hint: '16 < 10 is false.' }],
          ]}
          output={'loop ends with i = 16\n'}
        />
      </Section>

      <Section eyebrow="Think like the computer" title="Predict the output">
        <PredictOutput id="tracing" levels={PREDICT} />
      </Section>

      <Section eyebrow="Debugging" title="Bug hunt">
        <BugHunt id="tracing" bugs={BUGS} />
      </Section>

      <Section eyebrow="Remember it" title="Flashcards">
        <FlashCards id="tracing" cards={FLASH} />
      </Section>

      <Section eyebrow="Revise in 30 seconds" title="Cheat sheet and common doubts">
        <CheatSheet
          title="Tracing a loop"
          rows={[
            { left: '1. Columns', right: 'Each changing variable + condition + output' },
            { left: '2. Row', right: 'Values at each check' },
            { left: '3. T', right: 'Run the body + update, new row' },
            { left: '4. F', right: 'Stop. This row = values after the loop' },
            { left: 'Rounds', right: 'rows − 1 (while / for), rows (do-while)' },
            { left: 'Count fast', right: '(last − first) / step + 1' },
          ]}
          trick={
            <>
              <b>"Check, Do, Change"</b>: check the condition, do the body, change the counter. Repeat.
            </>
          }
        />
        <Doubts
          items={[
            { q: 'Do I need to trace every loop in an exam?', a: <p>For output questions, yes. It takes 1 minute and avoids silly mistakes.</p> },
            { q: 'What if the loop runs 100 times?', a: <p>Trace the first 3 rounds and the last 2, then spot the pattern (like "sum of 1 to n").</p> },
            { q: 'Which variables need a column?', a: <p>Only the ones that change inside the loop.</p> },
          ]}
        />
      </Section>

      <Quiz
        onComplete={complete}
        questions={[
          { q: 'A while loop trace has 6 rows. How many rounds ran?', options: ['6', '5', '7', '4'], answer: 1, explain: 'The last row is the false check.' },
          { q: 'How many rounds: for (i = 3; i <= 15; i += 4)?', options: ['3', '4', '5', '12'], answer: 1, explain: 'i = 3, 7, 11, 15 → (15 − 3) / 4 + 1 = 4.' },
          { q: 'i = 1; while (i < 50) i *= 3; Final i?', options: ['27', '50', '81', '243'], answer: 2, explain: '1 → 3 → 9 → 27 → 81.' },
          { q: 'What do you write in each row of a trace table?', options: ['Only the output', 'Variable values at the check, T/F and output', 'The code line', 'Nothing'], answer: 1, explain: 'Values, condition and output.' },
        ]}
      />
    </>
  );
}
