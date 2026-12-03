import { Callout, Quiz, Section, TryIt } from '@/components/learn/LessonKit';
import { CheatSheet, Doubts, FillBlanks, Formula, StoryMode, type StoryPanel } from '@/components/learn/EasyKit';
import { BugHunt, FlashCards, PredictOutput, type Bug, type Flashcard, type PredictLevel } from '@/components/learn/ExtraKit';
import { PatternScene } from '@/components/learn/LoopScenes';
import { ProgramRunner } from '@/components/learn/ProgramRunner';
import { TraceQuiz, TraceTable } from '@/components/learn/TraceTable';
import type { LessonContentProps } from '../../LessonPage';

const STORY: StoryPanel[] = [
  {
    mood: 'talk',
    title: 'Patterns = nested loops you can see',
    text: (
      <>
        Star patterns are the favourite lab and interview question. They look scary, but every one is just: <b>outer loop = row</b>, <b>inner loop =
        what goes in that row</b>.
      </>
    ),
  },
  {
    mood: 'work',
    title: 'Try it: the pattern builder',
    text: (
      <>
        Pick a pattern and change n. Watch the code and the rows being drawn one at a time. Notice how only the <b>inner loop's limit</b> changes between
        patterns.
      </>
    ),
    visual: <PatternScene />,
  },
  {
    mood: 'think',
    title: 'The 3-question method',
    text: (
      <>
        For any pattern, ask: 1. How many <b>rows</b>? (outer loop) 2. In row i, how many <b>items</b>? (inner limit) 3. <b>What</b> is printed: *, j or
        i?
      </>
    ),
    visual: <div className="mini-code">{'*        row 1: 1 star\n* *      row 2: 2 stars\n* * *    row 3: 3 stars   → inner: j <= i'}</div>,
  },
  {
    mood: 'happy',
    title: 'Make a table of row → count',
    text: (
      <>
        Write row number next to item count. 1→1, 2→2, 3→3 means <b>j &lt;= i</b>. 1→5, 2→4, 3→3 means <b>j &lt;= n - i + 1</b>. The table gives you the
        formula.
      </>
    ),
  },
  {
    mood: 'sad',
    title: 'Forgetting the newline',
    text: (
      <>
        Without <b>printf("\n")</b> after the inner loop, all the stars land on one line. One newline per row, after the inner loop.
      </>
    ),
  },
  {
    mood: 'celebrate',
    title: 'Pyramids use two inner loops',
    text: <>First print spaces, then stars. Same method, just two "how many?" questions per row.</>,
  },
];

const TRI = [
  '#include <stdio.h>',
  '',
  'int main() {',
  '    int n;',
  '    scanf("%d", &n);',
  '    for (int i = 1; i <= n; i++) {',
  '        for (int j = 1; j <= i; j++) {',
  '            printf("* ");',
  '        }',
  '        printf("\\n");',
  '    }',
  '    return 0;',
  '}',
];

const NUMS = [
  '#include <stdio.h>',
  '',
  'int main() {',
  '    int n = 4;',
  '    for (int i = 1; i <= n; i++) {',
  '        for (int j = 1; j <= i; j++) {',
  '            printf("%d ", j);',
  '        }',
  '        printf("\\n");',
  '    }',
  '    return 0;',
  '}',
];

const SAME = [
  '#include <stdio.h>',
  '',
  'int main() {',
  '    int n = 4;',
  '    for (int i = 1; i <= n; i++) {',
  '        for (int j = 1; j <= i; j++) {',
  '            printf("%d ", i);',
  '        }',
  '        printf("\\n");',
  '    }',
  '    return 0;',
  '}',
];

const INV = [
  '#include <stdio.h>',
  '',
  'int main() {',
  '    int n = 4;',
  '    for (int i = n; i >= 1; i--) {',
  '        for (int j = 1; j <= i; j++) {',
  '            printf("* ");',
  '        }',
  '        printf("\\n");',
  '    }',
  '    return 0;',
  '}',
];

const PYR = [
  '#include <stdio.h>',
  '',
  'int main() {',
  '    int n;',
  '    scanf("%d", &n);',
  '    for (int i = 1; i <= n; i++) {',
  '        for (int s = 1; s <= n - i; s++) {',
  '            printf(" ");',
  '        }',
  '        for (int j = 1; j <= 2 * i - 1; j++) {',
  '            printf("*");',
  '        }',
  '        printf("\\n");',
  '    }',
  '    return 0;',
  '}',
];

const Q = ['#include <stdio.h>', '', 'int main() {', '    for (int i = 3; i >= 1; i--) {', '        for (int j = 1; j <= i; j++) {', '            printf("*");', '        }', '        printf("\\n");', '    }', '    return 0;', '}'];

const PREDICT: PredictLevel[] = [
  { code: ['for (int i = 1; i <= 3; i++) {', '    for (int j = 1; j <= i; j++)', '        printf("*");', '    printf("\\n");', '}'], output: '*\n**\n***\n', explain: 'Row i has i stars.' },
  { code: ['for (int i = 1; i <= 3; i++) {', '    for (int j = 1; j <= 3; j++)', '        printf("%d", j);', '    printf("\\n");', '}'], output: '123\n123\n123\n', explain: 'Fixed inner limit → a square. j is printed.' },
  { code: ['for (int i = 1; i <= 3; i++) {', '    for (int j = 1; j <= i; j++)', '        printf("%d", i);', '    printf("\\n");', '}'], output: '1\n22\n333\n', explain: 'Printing i (the row number) instead of j.' },
  { code: ['for (int i = 3; i >= 1; i--) {', '    for (int j = 1; j <= i; j++)', '        printf("%d", j);', '    printf("\\n");', '}'], output: '123\n12\n1\n', explain: 'Rows get shorter because i goes down.' },
  { code: ['int k = 1;', 'for (int i = 1; i <= 3; i++) {', '    for (int j = 1; j <= i; j++)', '        printf("%d ", k++);', '    printf("\\n");', '}'], output: '1 \n2 3 \n4 5 6 \n', explain: "Floyd's triangle: k keeps counting across rows." },
];

const BUGS: Bug[] = [
  {
    code: ['for (i = 1; i <= 3; i++) {', '    for (j = 1; j <= 3; j++)', '        printf("*");', '    printf("\\n");', '}', '// wanted a triangle'],
    options: ['The inner limit should be i, not 3', 'Use i--', 'Move the newline', 'Start j at 0'],
    answer: 0,
    fix: ['for (i = 1; i <= 3; i++) {', '    for (j = 1; j <= i; j++)', '        printf("*");', '    printf("\\n");', '}'],
    explain: 'A fixed inner limit gives a square. j <= i makes each row one longer.',
  },
  {
    code: ['for (i = 1; i <= 3; i++) {', '    for (j = 1; j <= i; j++)', '        printf("*");', '}'],
    question: 'Prints ****** on one line. Fix?',
    options: ['Add printf("\\n") after the inner loop', 'Use j < i', 'Add a space', 'Use while'],
    answer: 0,
    fix: ['for (i = 1; i <= 3; i++) {', '    for (j = 1; j <= i; j++)', '        printf("*");', '    printf("\\n");', '}'],
    explain: 'Each row needs a newline at its end.',
  },
  {
    code: ['for (i = 1; i <= 3; i++) {', '    for (j = 1; j <= i; j++)', '        printf("%d", i);', '    printf("\\n");', '}', '// wanted 1 / 12 / 123'],
    options: ['Print j, not i', 'Use j <= 3', 'Start i at 0', 'Missing braces'],
    answer: 0,
    fix: ['for (i = 1; i <= 3; i++) {', '    for (j = 1; j <= i; j++)', '        printf("%d", j);', '    printf("\\n");', '}'],
    explain: 'Printing i gives 1 / 22 / 333. Printing j counts within the row.',
  },
];

const FLASH: Flashcard[] = [
  { front: 'Outer loop in a pattern?', back: 'Rows' },
  { front: 'Inner loop limit for a right triangle?', back: <code>j &lt;= i</code> },
  { front: 'Inner limit for a square?', back: <code>j &lt;= n</code> },
  { front: 'Inverted triangle?', back: <><code>i = n; i &gt;= 1; i--</code> with <code>j &lt;= i</code></> },
  { front: 'Pyramid row i: spaces and stars?', back: 'n − i spaces, 2i − 1 stars' },
  { front: 'Print j vs print i?', back: 'j: 1 12 123; i: 1 22 333' },
  { front: 'Where does printf("\\n") go?', back: 'After the inner loop' },
];

export function Patterns({ complete }: LessonContentProps) {
  return (
    <>
      <Section eyebrow="Start here" title="The easy version first">
        <StoryMode id="patterns" panels={STORY} />
        <Formula
          label="The 3 questions"
          code="rows? → outer   items in row i? → inner limit   what? → printf"
          parts={[
            { text: 'rows?', explain: 'for (i = 1; i <= n; i++)', color: '#7cb7ff' },
            { text: 'items in row i?', explain: 'j <= i, j <= n, j <= n-i+1 …', color: '#ffd98f' },
            { text: 'what?', explain: '"*", j, i or a counter', color: '#8fe3b4' },
          ]}
        />
      </Section>

      <Section eyebrow="Pattern 1" title="Right triangle of stars">
        <ProgramRunner
          id="pat-tri"
          file="triangle.c"
          goal="Print a right triangle with n rows."
          lines={TRI}
          input={'4\n'}
          inputPresets={[
            { label: 'n = 4', value: '4\n' },
            { label: 'n = 6', value: '6\n' },
            { label: 'n = 2', value: '2\n' },
          ]}
        />
        <TraceTable id="pat-tri" lines={TRI} loopLine={6} watch={['i', 'j']} input={'3\n'} note="Traced with n = 3. The inner loop ends when j becomes i + 1, so it is longer on every row." />
      </Section>

      <Section eyebrow="Pattern 2" title="Number triangles">
        <div className="grid-2" style={{ gap: 12 }}>
          <ProgramRunner id="pat-nums" file="nums.c" goal="Print j: 1 / 1 2 / 1 2 3 …" lines={NUMS} />
          <ProgramRunner id="pat-same" file="same.c" goal="Print i: 1 / 2 2 / 3 3 3 …" lines={SAME} />
        </div>
        <Callout kind="remember">Same loops, one difference: printing j counts across the row; printing i repeats the row number.</Callout>
      </Section>

      <Section eyebrow="Pattern 3" title="Inverted triangle">
        <ProgramRunner id="pat-inv" file="inverted.c" goal="Start with 4 stars and shrink by one each row." lines={INV} />
        <TraceTable id="pat-inv" lines={INV} loopLine={4} watch={['i']} note="The outer loop counts DOWN, so each row's inner limit (i) gets smaller." />
      </Section>

      <Section eyebrow="Pattern 4" title="Pyramid">
        <p>Each row has two parts: <b>n − i spaces</b>, then <b>2i − 1 stars</b>. For n = 4:</p>
        <div className="mini-code" style={{ justifySelf: 'start' }}>{'row 1: 3 spaces, 1 star     ···*\nrow 2: 2 spaces, 3 stars    ··***\nrow 3: 1 space,  5 stars    ·*****\nrow 4: 0 spaces, 7 stars    *******'}</div>
        <ProgramRunner
          id="pat-pyr"
          file="pyramid.c"
          goal="Print a centred pyramid with n rows."
          lines={PYR}
          input={'4\n'}
          inputPresets={[
            { label: 'n = 4', value: '4\n' },
            { label: 'n = 3', value: '3\n' },
            { label: 'n = 5', value: '5\n' },
          ]}
        />
      </Section>

      <Section eyebrow="Your turn" title="Trace it yourself">
        <TryIt title="Inverted, 3 rows" hint="Rows are inner-loop checks. i goes 3, 2, 1.">
          <TraceQuiz id="pat-q" lines={Q} loopLine={4} watch={['i', 'j']} task="Fill i, j and T/F at every inner check." />
        </TryIt>
      </Section>

      <Section eyebrow="Guided practice" title="Complete the program">
        <FillBlanks
          id="patterns"
          task={<>Print the number triangle 1 / 1 2 / 1 2 3.</>}
          lines={[
            ['for (int i = 1; i <= 3; i++) {'],
            ['    for (int j = 1; j <= ', { id: 'p1', options: ['i', '3', 'j', 'n'], answer: 'i', hint: 'Row i has i numbers.' }, '; j++)'],
            ['        printf("%d ", ', { id: 'p2', options: ['j', 'i', '1', '*'], answer: 'j', hint: 'Count across the row.' }, ');'],
            ['    printf("\\n");'],
            ['}'],
          ]}
          output={'1 \n1 2 \n1 2 3 \n'}
        />
      </Section>

      <Section eyebrow="Think like the computer" title="Predict the output">
        <PredictOutput id="patterns" levels={PREDICT} />
      </Section>

      <Section eyebrow="Debugging" title="Bug hunt">
        <BugHunt id="patterns" bugs={BUGS} />
      </Section>

      <Section eyebrow="Remember it" title="Flashcards">
        <FlashCards id="patterns" cards={FLASH} />
      </Section>

      <Section eyebrow="Revise in 30 seconds" title="Cheat sheet and common doubts">
        <CheatSheet
          title="Pattern formulas"
          rows={[
            { left: 'Square', right: <code>j &lt;= n</code> },
            { left: 'Right triangle', right: <code>j &lt;= i</code> },
            { left: 'Inverted', right: <code>i from n down to 1, j &lt;= i</code> },
            { left: '1 / 12 / 123', right: 'print j' },
            { left: '1 / 22 / 333', right: 'print i' },
            { left: 'Pyramid', right: 'n − i spaces, 2i − 1 stars' },
          ]}
          trick={
            <>
              <b>Draw it, number the rows, count the items.</b> The count column tells you the inner loop limit.
            </>
          }
        />
        <Doubts
          items={[
            { q: 'How do I do a diamond?', a: <p>A pyramid, then an inverted pyramid below it (rows n − 1 down to 1).</p> },
            { q: 'Why "* " with a space?', a: <p>It spaces the stars out so the triangle looks neat. Both are correct.</p> },
            { q: 'Do I have to memorise patterns?', a: <p>No. Use the 3-question method and the row → count table for any new pattern.</p> },
          ]}
        />
      </Section>

      <Quiz
        onComplete={complete}
        questions={[
          { q: 'For a right triangle, the inner loop limit is…', options: ['j <= n', 'j <= i', 'j <= 1', 'j >= i'], answer: 1, explain: 'Row i has i items.' },
          { q: 'Pyramid with n = 5: how many stars in row 3?', options: ['3', '5', '6', '7'], answer: 1, explain: '2 × 3 − 1 = 5.' },
          { q: 'Which prints 1 / 22 / 333?', options: ['printf("%d", j)', 'printf("%d", i)', 'printf("*")', 'printf("%d", n)'], answer: 1, explain: 'The row number i is repeated.' },
          { q: 'Stars all on one line usually means…', options: ['Wrong inner limit', 'Missing printf("\\n") after the inner loop', 'Wrong outer loop', 'Missing braces on main'], answer: 1, explain: 'Each row needs a newline.' },
        ]}
      />
    </>
  );
}
