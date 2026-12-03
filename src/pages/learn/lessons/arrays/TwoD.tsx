import { Callout, Quiz, Section, TryIt } from '@/components/learn/LessonKit';
import { CheatSheet, Doubts, FillBlanks, Formula, StoryMode, type StoryPanel } from '@/components/learn/EasyKit';
import { BugHunt, FlashCards, PredictOutput, type Bug, type Flashcard, type PredictLevel } from '@/components/learn/ExtraKit';
import { MatrixScene } from '@/components/learn/ArrayScenes';
import { ProgramRunner } from '@/components/learn/ProgramRunner';
import { TraceQuiz, TraceTable } from '@/components/learn/TraceTable';
import type { LessonContentProps } from '../../LessonPage';

const STORY: StoryPanel[] = [
  {
    mood: 'talk',
    title: 'A table, not a line',
    text: (
      <>
        A theatre has <b>rows</b> and <b>seats</b>. Your ticket says "Row 3, Seat 7". A <b>2D array</b> is exactly that: boxes arranged in rows and
        columns, and you need two numbers to find one.
      </>
    ),
  },
  {
    mood: 'work',
    title: 'Try it: walk the table',
    text: <>Two loops: the outer picks the row i, the inner walks across the columns j. Watch the order the cells are visited.</>,
    visual: <MatrixScene />,
  },
  {
    mood: 'think',
    title: 'm[row][column]',
    text: (
      <>
        <b>int m[2][3];</b> means 2 rows and 3 columns, 6 boxes. <b>m[1][2]</b> is row 1, column 2. Both start at 0, so the last box is m[1][2].
      </>
    ),
    visual: <div className="mini-code">{'        [0]  [1]  [2]\n  [0]    1    2    3\n  [1]    4    5    6     m[1][2] = 6'}</div>,
  },
  {
    mood: 'happy',
    title: 'Fill it row by row',
    text: (
      <>
        <b>{'{{1, 2, 3}, {4, 5, 6}}'}</b>: one inner { } per row. Printing it as a table needs printf("\n") after each row, just like star patterns!
      </>
    ),
  },
  {
    mood: 'sad',
    title: 'Don\'t swap row and column',
    text: <>m[i][j] with i for rows and j for columns. If you write m[j][i] by mistake, you'll go out of bounds when rows ≠ columns.</>,
  },
  {
    mood: 'celebrate',
    title: 'Tables are everywhere',
    text: <>Marks of students in subjects, seats in a hall, pixels in a photo, a chessboard. All 2D arrays.</>,
  },
];

const BASIC = [
  '#include <stdio.h>',
  '',
  'int main() {',
  '    int m[2][3] = {{1, 2, 3}, {4, 5, 6}};',
  '    printf("m[1][2] = %d\\n", m[1][2]);',
  '    for (int i = 0; i < 2; i++) {',
  '        for (int j = 0; j < 3; j++) {',
  '            printf("%d ", m[i][j]);',
  '        }',
  '        printf("\\n");',
  '    }',
  '    return 0;',
  '}',
];

const READ = [
  '#include <stdio.h>',
  '',
  'int main() {',
  '    int a[3][3];',
  '    for (int i = 0; i < 3; i++) {',
  '        for (int j = 0; j < 3; j++) {',
  '            scanf("%d", &a[i][j]);',
  '        }',
  '    }',
  '    for (int i = 0; i < 3; i++) {',
  '        for (int j = 0; j < 3; j++) {',
  '            printf("%4d", a[i][j]);',
  '        }',
  '        printf("\\n");',
  '    }',
  '    return 0;',
  '}',
];

const MARKS = [
  '#include <stdio.h>',
  '',
  'int main() {',
  '    int marks[3][4] = {{78, 65, 90, 72}, {88, 92, 79, 85}, {55, 60, 48, 70}};',
  '    for (int i = 0; i < 3; i++) {',
  '        int total = 0;',
  '        for (int j = 0; j < 4; j++) {',
  '            total += marks[i][j];',
  '        }',
  '        printf("Student %d total: %d\\n", i + 1, total);',
  '    }',
  '    for (int j = 0; j < 4; j++) {',
  '        int sum = 0;',
  '        for (int i = 0; i < 3; i++) sum += marks[i][j];',
  '        printf("Subject %d average: %.1f\\n", j + 1, sum / 3.0);',
  '    }',
  '    return 0;',
  '}',
];

const Q = ['#include <stdio.h>', '', 'int main() {', '    int m[2][2] = {{3, 1}, {4, 2}};', '    int s = 0;', '    for (int i = 0; i < 2; i++) {', '        for (int j = 0; j < 2; j++) {', '            s += m[i][j];', '        }', '    }', '    printf("%d\\n", s);', '    return 0;', '}'];

const PREDICT: PredictLevel[] = [
  { code: ['int m[2][3] = {{1, 2, 3}, {4, 5, 6}};', 'printf("%d", m[0][2] + m[1][0]);'], output: '7', explain: '3 + 4.' },
  { code: ['int m[2][2] = {1, 2, 3, 4};', 'printf("%d", m[1][0]);'], output: '3', explain: 'A flat list fills row by row: row 0 = 1 2, row 1 = 3 4.' },
  { code: ['int m[3][3] = {0};', 'm[1][1] = 5;', 'int s = 0;', 'for (int i = 0; i < 3; i++)', '    for (int j = 0; j < 3; j++) s += m[i][j];', 'printf("%d", s);'], output: '5', explain: 'Only one box is non-zero.' },
  { code: ['int m[2][3] = {{1, 2, 3}, {4, 5, 6}};', 'for (int j = 0; j < 3; j++)', '    printf("%d ", m[1][j]);'], output: '4 5 6 ', explain: 'Fix the row (1), walk the columns.' },
  { code: ['int m[2][3];', 'printf("%d", sizeof(m));'], output: '24', explain: '2 × 3 = 6 boxes × 4 bytes.' },
];

const BUGS: Bug[] = [
  {
    code: ['int m[2][3];', 'for (int i = 0; i < 3; i++)', '    for (int j = 0; j < 2; j++)', '        scanf("%d", &m[i][j]);'],
    options: ['Rows and columns are swapped: i < 2, j < 3', 'Use m[j][i]', 'Missing &', 'Use i <= 2'],
    answer: 0,
    fix: ['for (int i = 0; i < 2; i++)', '    for (int j = 0; j < 3; j++)', '        scanf("%d", &m[i][j]);'],
    explain: 'The first index (rows) goes to 2, the second (columns) to 3.',
  },
  {
    code: ['for (i = 0; i < 2; i++) {', '    for (j = 0; j < 3; j++)', '        printf("%d ", m[i][j]);', '}'],
    question: 'Everything prints on one line. Fix?',
    options: ['printf("\\n") after the inner loop', 'Use %d\\n inside', 'Swap the loops', 'Use m[j][i]'],
    answer: 0,
    fix: ['for (i = 0; i < 2; i++) {', '    for (j = 0; j < 3; j++)', '        printf("%d ", m[i][j]);', '    printf("\\n");', '}'],
    explain: 'One newline per row, like printing star patterns.',
  },
  {
    code: ['int m[][] = {{1, 2}, {3, 4}};'],
    options: ['Only the FIRST size can be empty: m[][2]', 'Use m[2,2]', 'Use ( )', 'Nothing wrong'],
    answer: 0,
    fix: ['int m[][2] = {{1, 2}, {3, 4}};'],
    explain: 'C must know the number of columns to place each row.',
  },
];

const FLASH: Flashcard[] = [
  { front: <code>int m[3][4];</code>, back: '3 rows, 4 columns, 12 boxes' },
  { front: 'First index means…', back: 'Row' },
  { front: 'Last box of m[3][4]?', back: <code>m[2][3]</code> },
  { front: 'Visit every box?', back: 'Outer loop rows (i), inner loop columns (j)' },
  { front: 'Print as a table?', back: 'printf("\\n") after the inner loop' },
  { front: 'Row total?', back: 'Fix i, add over j' },
  { front: 'Column total?', back: 'Fix j, add over i' },
  { front: 'How is it stored in memory?', back: 'Row 0, then row 1, … in one long line' },
];

export function TwoD({ complete }: LessonContentProps) {
  return (
    <>
      <Section eyebrow="Start here" title="The easy version first">
        <StoryMode id="two-d" panels={STORY} />
        <Formula
          label="The pattern"
          code="type m[ROWS][COLS];    m[i][j]"
          parts={[
            { text: '[ROWS]', explain: 'how many rows', color: '#7cb7ff' },
            { text: '[COLS]', explain: 'how many columns', color: '#ffd98f' },
            { text: 'm[i][j]', explain: 'row i, column j', color: '#8fe3b4' },
          ]}
        />
      </Section>

      <Section eyebrow="Play with it" title="Rows and columns">
        <TryIt title="Matrix walker" hint="Watch i and j: j runs through 0, 1, 2 for each i.">
          <MatrixScene />
        </TryIt>
      </Section>

      <Section eyebrow="See it in a real program" title="Create and print a 2 × 3 table">
        <ProgramRunner id="arr-2d" file="table.c" goal="Make a 2D array and print it as a table." lines={BASIC} />
        <Callout kind="tip">Look at the memory panel: a 2D array is drawn as a grid with row numbers on the left and column numbers on top.</Callout>
      </Section>

      <Section eyebrow="Trace it" title="Which cell, in which order?">
        <TraceTable id="arr-2d" lines={BASIC} loopLine={6} watch={['i', 'j']} note="Rows of this table are inner-loop checks. j resets to 0 whenever i moves to the next row." />
      </Section>

      <Section eyebrow="Read a matrix" title="Read 9 numbers into a 3 × 3 table">
        <ProgramRunner
          id="arr-2dread"
          file="read2d.c"
          goal="Read a 3 × 3 matrix and print it neatly."
          lines={READ}
          input={'1 2 3\n4 5 6\n7 8 9\n'}
          inputPresets={[
            { label: '1 to 9', value: '1 2 3\n4 5 6\n7 8 9\n' },
            { label: 'Identity', value: '1 0 0\n0 1 0\n0 0 1\n' },
          ]}
        />
        <Callout kind="remember">%4d prints each number in a box 4 characters wide, so the columns line up.</Callout>
      </Section>

      <Section eyebrow="Real life" title="Marks of 3 students in 4 subjects">
        <ProgramRunner id="arr-2dmarks" file="marksheet.c" goal="Total per student (row) and average per subject (column)." lines={MARKS} />
        <TraceTable id="arr-2dmarks" lines={MARKS} loopLine={6} watch={['i', 'j', 'total']} note="For each student i, total restarts at 0 and adds the 4 boxes of row i." />
      </Section>

      <Section eyebrow="Your turn" title="Trace it yourself">
        <TryIt title="Add every box" hint="Each row of your table is one inner-loop check: j goes 0, 1, then 2 (FALSE) for each i.">
          <TraceQuiz id="arr-2dq" lines={Q} loopLine={6} watch={['i', 'j', 's']} task="Fill i, j, s and T/F at every inner-loop check." />
        </TryIt>
      </Section>

      <Section eyebrow="Guided practice" title="Complete the program">
        <FillBlanks
          id="two-d"
          task={<>Print a 3 × 4 matrix as a table.</>}
          lines={[
            ['for (int i = 0; i < ', { id: 'q1', options: ['3', '4', '12', '2'], answer: '3', hint: 'Rows first.' }, '; i++) {'],
            ['    for (int j = 0; j < ', { id: 'q2', options: ['4', '3', '12', 'i'], answer: '4', hint: 'Columns.' }, '; j++)'],
            ['        printf("%d ", m', { id: 'q3', options: ['[i][j]', '[j][i]', '[i, j]', '(i)(j)'], answer: '[i][j]', hint: 'Row, then column.' }, ');'],
            ['    printf("\\n");'],
            ['}'],
          ]}
          output={'3 lines, 4 numbers each'}
        />
      </Section>

      <Section eyebrow="Think like the computer" title="Predict the output">
        <PredictOutput id="two-d" levels={PREDICT} />
      </Section>

      <Section eyebrow="Debugging" title="Bug hunt">
        <BugHunt id="two-d" bugs={BUGS} />
      </Section>

      <Section eyebrow="Remember it" title="Flashcards">
        <FlashCards id="two-d" cards={FLASH} />
      </Section>

      <Section eyebrow="Revise in 30 seconds" title="Cheat sheet and common doubts">
        <CheatSheet
          title="2D arrays"
          rows={[
            { left: <code>int m[R][C];</code>, right: 'R rows × C columns' },
            { left: <code>{'{{1,2},{3,4}}'}</code>, right: 'One { } per row' },
            { left: <code>m[i][j]</code>, right: 'Row i, column j' },
            { left: 'Every box', right: 'for i (rows) { for j (cols) }' },
            { left: 'Row sum', right: 'Fix i, loop j' },
            { left: 'Column sum', right: 'Fix j, loop i' },
          ]}
          trick={
            <>
              <b>"RC: Row then Column"</b>, like RC cars. m[row][col].
            </>
          }
        />
        <Doubts
          items={[
            { q: 'Is a 2D array really a table in memory?', a: <p>No, memory is one long line. C stores row 0, then row 1, and so on. m[i][j] is box number i × COLS + j.</p> },
            { q: 'Can rows have different lengths?', a: <p>Not in a normal 2D array; every row has COLS boxes. (Jagged rows need pointers.)</p> },
            { q: 'Can I use a 2D array of char?', a: <p>Yes: <code>char names[5][20]</code> stores 5 names of up to 19 letters. That's for the strings module.</p> },
          ]}
        />
      </Section>

      <Quiz
        onComplete={complete}
        questions={[
          { q: 'int m[4][5]; How many boxes?', options: ['9', '20', '45', '25'], answer: 1, explain: '4 × 5.' },
          { q: 'm[4][5]: index of the last box?', options: ['m[4][5]', 'm[3][4]', 'm[5][4]', 'm[4][4]'], answer: 1, explain: 'Both indexes start at 0.' },
          { q: 'To print row 2 only, which index is fixed?', options: ['j = 2', 'i = 2', 'both', 'none'], answer: 1, explain: 'The row index.' },
          { q: 'int m[2][2] = {5, 6, 7, 8}; m[1][1] = ?', options: ['5', '6', '7', '8'], answer: 3, explain: 'Rows fill in order: 5 6 / 7 8.' },
        ]}
      />
    </>
  );
}
