import { Callout, Quiz, Section, TryIt } from '@/components/learn/LessonKit';
import { CheatSheet, Doubts, FillBlanks, Formula, StoryMode, type StoryPanel } from '@/components/learn/EasyKit';
import { BugHunt, FlashCards, PredictOutput, type Bug, type Flashcard, type PredictLevel } from '@/components/learn/ExtraKit';
import { GridScene } from '@/components/learn/LoopScenes';
import { ProgramRunner } from '@/components/learn/ProgramRunner';
import { TraceQuiz, TraceTable } from '@/components/learn/TraceTable';
import type { LessonContentProps } from '../../LessonPage';

const STORY: StoryPanel[] = [
  {
    mood: 'talk',
    title: 'A loop inside a loop',
    text: (
      <>
        A clock: the <b>minute</b> hand goes round 60 times for <b>every one</b> step of the hour hand. That's a <b>nested loop</b>: an outer loop (hours)
        with an inner loop (minutes) inside it.
      </>
    ),
    visual: <div className="mini-code">{'for (h = 1; h <= 12; h++)        // outer\n    for (m = 0; m < 60; m++)     // inner\n        tick();'}</div>,
  },
  {
    mood: 'work',
    title: 'Try it: fill the grid',
    text: (
      <>
        The outer loop <b>i</b> picks the row. The inner loop <b>j</b> fills every seat in that row. Change rows and columns and count the stars.
      </>
    ),
    visual: <GridScene />,
  },
  {
    mood: 'think',
    title: 'The inner loop restarts every time',
    text: (
      <>
        Each outer round runs the <b>whole</b> inner loop from the start (j = 1 again). So the total work = outer rounds × inner rounds.
      </>
    ),
  },
  {
    mood: 'happy',
    title: 'Rows and columns',
    text: (
      <>
        Think of anything with rows and columns: a classroom, a times table, a chessboard, a star pattern. Outer = rows, inner = columns, and a{' '}
        <b>printf("\n")</b> after the inner loop starts a new row.
      </>
    ),
  },
  {
    mood: 'sad',
    title: 'Use different variable names',
    text: (
      <>
        If both loops use <b>i</b>, the inner loop messes up the outer counter. Use <b>i</b> for outer and <b>j</b> for inner.
      </>
    ),
  },
  {
    mood: 'celebrate',
    title: 'Patterns are next',
    text: <>Once nested loops click, star patterns and pyramids become easy. That's the next lesson!</>,
  },
];

const RECT = [
  '#include <stdio.h>',
  '',
  'int main() {',
  '    for (int i = 1; i <= 3; i++) {',
  '        for (int j = 1; j <= 4; j++) {',
  '            printf("* ");',
  '        }',
  '        printf("\\n");',
  '    }',
  '    return 0;',
  '}',
];

const PAIRS = [
  '#include <stdio.h>',
  '',
  'int main() {',
  '    for (int i = 1; i <= 2; i++) {',
  '        for (int j = 1; j <= 3; j++) {',
  '            printf("(%d,%d) ", i, j);',
  '        }',
  '        printf("\\n");',
  '    }',
  '    return 0;',
  '}',
];

const TABLES = [
  '#include <stdio.h>',
  '',
  'int main() {',
  '    int n;',
  '    scanf("%d", &n);',
  '    for (int i = 1; i <= n; i++) {',
  '        for (int j = 1; j <= 5; j++) {',
  '            printf("%3d", i * j);',
  '        }',
  '        printf("\\n");',
  '    }',
  '    return 0;',
  '}',
];

const BRK = [
  '#include <stdio.h>',
  '',
  'int main() {',
  '    for (int i = 1; i <= 3; i++) {',
  '        for (int j = 1; j <= 3; j++) {',
  '            if (j == 2) break;',
  '            printf("%d%d ", i, j);',
  '        }',
  '    }',
  '    printf("\\n");',
  '    return 0;',
  '}',
];

const Q = ['#include <stdio.h>', '', 'int main() {', '    int c = 0;', '    for (int i = 1; i <= 2; i++) {', '        for (int j = 1; j <= 2; j++) {', '            c++;', '        }', '    }', '    printf("%d\\n", c);', '    return 0;', '}'];

const PREDICT: PredictLevel[] = [
  { code: ['for (int i = 1; i <= 2; i++)', '    for (int j = 1; j <= 3; j++)', '        printf("*");'], output: '******', explain: '2 × 3 = 6 stars (no newline).' },
  { code: ['for (int i = 1; i <= 2; i++) {', '    for (int j = 1; j <= 2; j++)', '        printf("%d%d ", i, j);', '}'], output: '11 12 21 22 ', explain: 'j runs fully for each i.' },
  { code: ['int c = 0;', 'for (int i = 1; i <= 4; i++)', '    for (int j = 1; j <= 5; j++)', '        c++;', 'printf("%d", c);'], output: '20', explain: '4 × 5 = 20.' },
  { code: ['for (int i = 1; i <= 3; i++) {', '    for (int j = 1; j <= i; j++)', '        printf("%d", j);', '    printf(" ");', '}'], output: '1 12 123 ', explain: 'The inner loop depends on i: it runs 1, then 2, then 3 times.' },
  { code: ['int c = 0;', 'for (int i = 1; i <= 3; i++)', '    for (int j = i; j <= 3; j++)', '        c++;', 'printf("%d", c);'], output: '6', explain: '3 + 2 + 1 = 6.' },
];

const BUGS: Bug[] = [
  {
    code: ['for (i = 1; i <= 3; i++) {', '    for (i = 1; i <= 4; i++)', '        printf("*");', '    printf("\\n");', '}'],
    question: 'Expected 3 rows but got only 1. Why?',
    options: ['Both loops use i; the inner one leaves i = 5', 'Missing braces', 'Use while', 'printf is wrong'],
    answer: 0,
    fix: ['for (i = 1; i <= 3; i++) {', '    for (j = 1; j <= 4; j++)', '        printf("*");', '    printf("\\n");', '}'],
    explain: 'After the inner loop, i is 5, so the outer check i <= 3 fails.',
  },
  {
    code: ['for (i = 1; i <= 3; i++) {', '    for (j = 1; i <= 4; j++)', '        printf("*");', '    printf("\\n");', '}'],
    question: 'This prints stars forever. Why?',
    options: ['The inner condition checks i instead of j', 'Use i < 3', 'Missing braces', 'j must start at 0'],
    answer: 0,
    fix: ['for (i = 1; i <= 3; i++) {', '    for (j = 1; j <= 4; j++)', '        printf("*");', '    printf("\\n");', '}'],
    explain: 'i stays 1 inside the inner loop, so i <= 4 is always true. Check that each loop tests its own variable.',
  },
  {
    code: ['for (i = 1; i <= 3; i++) {', '    for (j = 1; j <= 4; j++) {', '        printf("*");', '        printf("\\n");', '    }', '}'],
    question: 'Prints 12 stars in one column. Why?',
    options: ['The newline is inside the inner loop', 'i must start at 0', 'Use j <= 3', 'Missing ;'],
    answer: 0,
    fix: ['for (i = 1; i <= 3; i++) {', '    for (j = 1; j <= 4; j++) {', '        printf("*");', '    }', '    printf("\\n");', '}'],
    explain: 'The newline belongs after the inner loop, once per row.',
  },
];

const FLASH: Flashcard[] = [
  { front: 'What is a nested loop?', back: 'A loop inside another loop' },
  { front: 'Which loop is the row?', back: 'The outer loop (i)' },
  { front: 'Which loop is the column?', back: 'The inner loop (j)' },
  { front: 'Total inner rounds?', back: 'outer rounds × inner rounds (when the inner count is fixed)' },
  { front: 'Where does printf("\\n") go?', back: 'After the inner loop, inside the outer loop' },
  { front: 'Does break leave both loops?', back: 'No, only the inner (nearest) loop' },
  { front: 'j <= i in the inner loop gives…', back: 'A triangle: row i has i items' },
];

export function Nested({ complete }: LessonContentProps) {
  return (
    <>
      <Section eyebrow="Start here" title="The easy version first">
        <StoryMode id="nested" panels={STORY} />
        <Formula
          label="The pattern"
          code="for (rows) { for (cols) { print item; } newline; }"
          parts={[
            { text: 'for (rows)', explain: 'outer: one round per row', color: '#7cb7ff' },
            { text: 'for (cols)', explain: 'inner: one round per item', color: '#ffd98f' },
            { text: 'newline', explain: 'after each row', color: '#8fe3b4' },
          ]}
        />
      </Section>

      <Section eyebrow="See it in a real program" title="A 3 × 4 rectangle of stars">
        <ProgramRunner id="nest-rect" file="rect.c" goal="Print 3 rows of 4 stars." lines={RECT} />
        <Callout kind="tip">Watch the round chips: the Inner round counter goes 1, 2, 3, 4 and then starts again from 1 for the next Outer round.</Callout>
      </Section>

      <Section eyebrow="Trace it" title="Watch i and j together">
        <p>Each row of the table is one check of the <b>inner</b> loop. See how j resets to 1 whenever i moves on.</p>
        <ProgramRunner id="nest-pairs" file="pairs.c" goal="Print every (i, j) pair." lines={PAIRS} />
        <TraceTable id="nest-pairs" lines={PAIRS} loopLine={4} watch={['i', 'j']} note="j goes 1, 2, 3, 4 (F) for i = 1, then 1, 2, 3, 4 (F) again for i = 2." />
        <TraceTable id="nest-pairs-outer" lines={PAIRS} loopLine={3} watch={['i']} note="The outer loop only checks 3 times: i = 1, 2, then 3 (F)." />
      </Section>

      <Section eyebrow="Real program" title="Times tables as a grid">
        <ProgramRunner
          id="nest-tables"
          file="grid.c"
          goal="Print the first 5 multiples of 1 to n, one table per row."
          lines={TABLES}
          input={'3\n'}
          inputPresets={[
            { label: 'n = 3', value: '3\n' },
            { label: 'n = 5', value: '5\n' },
            { label: 'n = 1', value: '1\n' },
          ]}
        />
        <Callout kind="remember">%3d prints each number in a 3-character box so the columns line up.</Callout>
      </Section>

      <Section eyebrow="break inside nested loops" title="break leaves only the inner loop">
        <ProgramRunner id="nest-break" file="nbreak.c" goal="Break the inner loop at j = 2. Does the outer loop stop too?" lines={BRK} />
        <Callout kind="tip">Output 11 21 31: the inner loop breaks every time, but the outer loop carries on for i = 2 and 3.</Callout>
      </Section>

      <Section eyebrow="Your turn" title="Trace it yourself">
        <TryIt title="Count the inner rounds" hint="Rows are inner-loop checks. j resets to 1 for each i.">
          <TraceQuiz id="nest-q" lines={Q} loopLine={5} watch={['i', 'j', 'c']} task="Fill i, j, c and T/F at every inner check." />
        </TryIt>
      </Section>

      <Section eyebrow="Guided practice" title="Complete the program">
        <FillBlanks
          id="nested"
          task={<>Print 2 rows of 3 # symbols.</>}
          lines={[
            ['for (int i = 1; i <= ', { id: 'n1', options: ['2', '3', '6', '1'], answer: '2', hint: 'Outer = rows.' }, '; i++) {'],
            ['    for (int ', { id: 'n2', options: ['j', 'i'], answer: 'j', hint: 'Use a different variable.' }, ' = 1; j <= 3; j++)'],
            ['        printf("#");'],
            ['    printf(', { id: 'n3', options: ['"\\n"', '"#"', '" "', '"%d"'], answer: '"\\n"', hint: 'New row after the inner loop.' }, ');'],
            ['}'],
          ]}
          output={'###\n###\n'}
        />
      </Section>

      <Section eyebrow="Think like the computer" title="Predict the output">
        <PredictOutput id="nested" levels={PREDICT} />
      </Section>

      <Section eyebrow="Debugging" title="Bug hunt">
        <BugHunt id="nested" bugs={BUGS} />
      </Section>

      <Section eyebrow="Remember it" title="Flashcards">
        <FlashCards id="nested" cards={FLASH} />
      </Section>

      <Section eyebrow="Revise in 30 seconds" title="Cheat sheet and common doubts">
        <CheatSheet
          title="Nested loops"
          rows={[
            { left: 'Outer (i)', right: 'Rows' },
            { left: 'Inner (j)', right: 'Items in a row; restarts every outer round' },
            { left: 'Total', right: 'outer × inner' },
            { left: 'Newline', right: 'After the inner loop' },
            { left: 'break', right: 'Leaves the inner loop only' },
            { left: <code>j &lt;= i</code>, right: 'Row i has i items (triangle)' },
          ]}
          trick={
            <>
              <b>"Outer = rows, inner = columns".</b> Draw the grid first, then write the loops.
            </>
          }
        />
        <Doubts
          items={[
            { q: 'Can I nest while inside for?', a: <p>Yes, any loop can go inside any other loop.</p> },
            { q: 'How deep can nesting go?', a: <p>As deep as you like, but 2 levels is common and 3 is already rare.</p> },
            { q: 'How do I exit both loops at once?', a: <p>Use a flag variable checked by the outer loop, or put the loops in a function and use return.</p> },
          ]}
        />
      </Section>

      <Quiz
        onComplete={complete}
        questions={[
          { q: 'Outer runs 4 times, inner runs 3 times. How many times does the inner body run?', options: ['7', '12', '4', '3'], answer: 1, explain: '4 × 3.' },
          { q: 'After the inner loop finishes, what happens?', options: ['The program ends', 'The outer update runs and the inner loop restarts', 'j keeps its value forever', 'Nothing'], answer: 1, explain: 'Next outer round; j starts from 1 again.' },
          { q: 'Where should printf("\\n") go for a rectangle?', options: ['Inside the inner loop', 'After the inner loop, inside the outer', 'After both loops', 'Before both loops'], answer: 1, explain: 'One newline per row.' },
          { q: 'A break inside the inner loop…', options: ['Ends both loops', 'Ends only the inner loop', 'Ends the program', 'Is an error'], answer: 1, explain: 'break leaves the nearest loop.' },
        ]}
      />
    </>
  );
}
