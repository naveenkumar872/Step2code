import { Callout, Quiz, Section, TryIt } from '@/components/learn/LessonKit';
import { CheatSheet, Doubts, FillBlanks, Formula, StoryMode, type StoryPanel } from '@/components/learn/EasyKit';
import { BugHunt, FlashCards, PredictOutput, type Bug, type Flashcard, type PredictLevel } from '@/components/learn/ExtraKit';
import { MatrixScene } from '@/components/learn/ArrayScenes';
import { ProgramRunner } from '@/components/learn/ProgramRunner';
import { TraceTable } from '@/components/learn/TraceTable';
import type { LessonContentProps } from '../../LessonPage';

const STORY: StoryPanel[] = [
  {
    mood: 'talk',
    title: 'Matrices from your maths class',
    text: (
      <>
        Remember matrices in Class 12? Addition, transpose, multiplication. In C a matrix is just a 2D array, and each operation is a pattern of nested
        loops.
      </>
    ),
  },
  {
    mood: 'work',
    title: 'Try it: add and transpose',
    text: <>Switch between "Add A + B" and "Transpose". Watch which boxes are read and which box is written each step.</>,
    visual: <MatrixScene />,
  },
  {
    mood: 'think',
    title: 'Add: same position, same size',
    text: (
      <>
        <b>C[i][j] = A[i][j] + B[i][j]</b>. Both matrices must be the same size, and the result is too.
      </>
    ),
  },
  {
    mood: 'happy',
    title: 'Transpose: swap the indexes',
    text: (
      <>
        <b>T[j][i] = A[i][j]</b>. Row 0 becomes column 0. A 2 × 3 matrix becomes 3 × 2.
      </>
    ),
  },
  {
    mood: 'sad',
    title: 'Multiply needs THREE loops',
    text: (
      <>
        Each answer box C[i][j] is "row i of A times column j of B", added up. That's a third loop k inside: <b>C[i][j] += A[i][k] * B[k][j]</b>.
      </>
    ),
  },
  {
    mood: 'celebrate',
    title: 'Diagonal = where i equals j',
    text: <>The main diagonal is m[0][0], m[1][1], m[2][2]. One loop with m[i][i] is enough.</>,
  },
];

const ADD = [
  '#include <stdio.h>',
  '',
  'int main() {',
  '    int A[2][3] = {{1, 2, 3}, {4, 5, 6}};',
  '    int B[2][3] = {{10, 20, 30}, {40, 50, 60}};',
  '    int C[2][3];',
  '    for (int i = 0; i < 2; i++) {',
  '        for (int j = 0; j < 3; j++) {',
  '            C[i][j] = A[i][j] + B[i][j];',
  '            printf("%4d", C[i][j]);',
  '        }',
  '        printf("\\n");',
  '    }',
  '    return 0;',
  '}',
];

const TRANS = [
  '#include <stdio.h>',
  '',
  'int main() {',
  '    int A[2][3] = {{1, 2, 3}, {4, 5, 6}};',
  '    int T[3][2];',
  '    for (int i = 0; i < 2; i++) {',
  '        for (int j = 0; j < 3; j++) {',
  '            T[j][i] = A[i][j];',
  '        }',
  '    }',
  '    for (int i = 0; i < 3; i++) {',
  '        for (int j = 0; j < 2; j++) printf("%d ", T[i][j]);',
  '        printf("\\n");',
  '    }',
  '    return 0;',
  '}',
];

const MUL = [
  '#include <stdio.h>',
  '',
  'int main() {',
  '    int A[2][2] = {{1, 2}, {3, 4}};',
  '    int B[2][2] = {{5, 6}, {7, 8}};',
  '    int C[2][2] = {0};',
  '    for (int i = 0; i < 2; i++) {',
  '        for (int j = 0; j < 2; j++) {',
  '            for (int k = 0; k < 2; k++) {',
  '                C[i][j] += A[i][k] * B[k][j];',
  '            }',
  '        }',
  '    }',
  '    printf("%d %d\\n%d %d\\n", C[0][0], C[0][1], C[1][0], C[1][1]);',
  '    return 0;',
  '}',
];

const DIAG = [
  '#include <stdio.h>',
  '',
  'int main() {',
  '    int m[3][3] = {{2, 7, 6}, {9, 5, 1}, {4, 3, 8}};',
  '    int d1 = 0, d2 = 0;',
  '    for (int i = 0; i < 3; i++) {',
  '        d1 += m[i][i];',
  '        d2 += m[i][2 - i];',
  '    }',
  '    printf("Main diagonal = %d, other diagonal = %d\\n", d1, d2);',
  '    return 0;',
  '}',
];

const PREDICT: PredictLevel[] = [
  { code: ['int A[2][2] = {{1, 2}, {3, 4}};', '// transpose T[j][i] = A[i][j]', 'printf("%d", T[0][1]);'], output: '3', explain: 'T[0][1] = A[1][0] = 3.' },
  { code: ['int m[3][3] = {{1,0,0},{0,1,0},{0,0,1}};', 'int s = 0;', 'for (int i = 0; i < 3; i++) s += m[i][i];', 'printf("%d", s);'], output: '3', explain: 'Diagonal 1 + 1 + 1.' },
  { code: ['// A = {{1,2},{3,4}}, B = {{5,6},{7,8}}', '// C[0][0] of A × B?'], output: '19', explain: '1×5 + 2×7 = 5 + 14.' },
  { code: ['// A is 2×3, B is 3×4', '// size of A × B?'], output: '2×4', explain: 'Rows of A × columns of B.' },
];

const BUGS: Bug[] = [
  {
    code: ['int C[2][2];', 'for … for … for k', '    C[i][j] += A[i][k] * B[k][j];'],
    question: 'The product comes out as huge numbers. Why?',
    options: ['C starts with garbage; use int C[2][2] = {0};', 'Use = not +=', 'Swap i and j', 'k must start at 1'],
    answer: 0,
    fix: ['int C[2][2] = {0};'],
    explain: 'C[i][j] is a running total, so it must start at 0.',
  },
  {
    code: ['C[i][j] += A[i][k] * B[j][k];'],
    options: ['B must be B[k][j]: row k, column j', 'Use A[k][i]', 'Use -=', 'Nothing wrong'],
    answer: 0,
    fix: ['C[i][j] += A[i][k] * B[k][j];'],
    explain: 'Row i of A walks along k; column j of B walks down k.',
  },
  {
    code: ['// transpose in a 2×3 array A into T', 'int T[2][3];', 'T[j][i] = A[i][j];'],
    options: ['T must be 3 × 2', 'Use T[i][j]', 'Use A[j][i]', 'Nothing wrong'],
    answer: 0,
    fix: ['int T[3][2];', 'T[j][i] = A[i][j];'],
    explain: 'Rows and columns swap, so the size swaps too.',
  },
];

const FLASH: Flashcard[] = [
  { front: 'Matrix addition?', back: <code>C[i][j] = A[i][j] + B[i][j];</code> },
  { front: 'Transpose?', back: <code>T[j][i] = A[i][j];</code> },
  { front: 'Transpose of 2×3 is…', back: '3×2' },
  { front: 'Multiplication formula?', back: <code>C[i][j] += A[i][k] * B[k][j];</code> },
  { front: 'Loops in multiplication?', back: 'Three: i, j, k' },
  { front: 'When can A × B be done?', back: 'Columns of A = rows of B' },
  { front: 'Main diagonal?', back: <code>m[i][i]</code> },
  { front: 'Other diagonal (n×n)?', back: <code>m[i][n - 1 - i]</code> },
];

export function MatrixPrograms({ complete }: LessonContentProps) {
  return (
    <>
      <Section eyebrow="Start here" title="The easy version first">
        <StoryMode id="matrix-programs" panels={STORY} />
        <Formula
          label="Matrix formulas"
          code="add: C[i][j] = A[i][j] + B[i][j]   transpose: T[j][i] = A[i][j]   multiply: C[i][j] += A[i][k] * B[k][j]"
          parts={[
            { text: 'add', explain: 'same position', color: '#8fe3b4' },
            { text: 'transpose', explain: 'swap i and j', color: '#ffd98f' },
            { text: 'multiply', explain: 'row × column, add up over k', color: '#ff9e6b' },
          ]}
        />
      </Section>

      <Section eyebrow="Play with it" title="Matrix operations">
        <TryIt title="Matrix lab" hint="In Transpose mode, watch A[i][j] land in T[j][i].">
          <MatrixScene />
        </TryIt>
      </Section>

      <Section eyebrow="Program 1" title="Add two matrices">
        <ProgramRunner id="arr-madd" file="add.c" goal="C = A + B for two 2 × 3 matrices." lines={ADD} />
        <TraceTable id="arr-madd" lines={ADD} loopLine={7} watch={['i', 'j', 'C']} note="C fills row by row. ? boxes are still garbage." />
      </Section>

      <Section eyebrow="Program 2" title="Transpose">
        <ProgramRunner id="arr-mtrans" file="transpose.c" goal="Turn a 2 × 3 matrix into 3 × 2." lines={TRANS} />
        <TraceTable id="arr-mtrans" lines={TRANS} loopLine={6} watch={['i', 'j', 'T']} note="The T column shows rows separated by |. A[i][j] lands at row j, column i." />
      </Section>

      <Section eyebrow="Program 3" title="Multiply two matrices">
        <p>
          C[0][0] = row 0 of A · column 0 of B = 1 × 5 + 2 × 7 = <b>19</b>. The k loop walks along the row and down the column at the same time.
        </p>
        <ProgramRunner id="arr-mmul" file="multiply.c" goal="C = A × B for two 2 × 2 matrices." lines={MUL} />
        <TraceTable id="arr-mmul" lines={MUL} loopLine={8} watch={['i', 'j', 'k', 'C']} note="For each (i, j), k goes 0, 1 and C[i][j] collects two products." />
        <Callout kind="remember">A (r1 × c1) × B (r2 × c2) works only if c1 = r2. The answer is r1 × c2.</Callout>
      </Section>

      <Section eyebrow="Program 4" title="Diagonal sums (magic square)">
        <ProgramRunner id="arr-mdiag" file="diagonal.c" goal="Add both diagonals of a 3 × 3 matrix." lines={DIAG} />
        <TraceTable id="arr-mdiag" lines={DIAG} loopLine={5} watch={['i', 'd1', 'd2']} />
        <Callout kind="tip">Both diagonals add up to 15: this is a magic square! Every row and column also adds to 15.</Callout>
      </Section>

      <Section eyebrow="Guided practice" title="Complete the program">
        <FillBlanks
          id="matrix-programs"
          task={<>Complete matrix multiplication.</>}
          lines={[
            ['for (i = 0; i < r1; i++)'],
            ['    for (j = 0; j < c2; j++)'],
            ['        for (k = 0; k < ', { id: 'x1', options: ['c1', 'r1', 'c2', 'i'], answer: 'c1', hint: 'k walks along a row of A (c1 = r2).' }, '; k++)'],
            ['            C[i][j] += A[i][', { id: 'x2', options: ['k', 'j', 'i'], answer: 'k', hint: 'Row i, column k.' }, '] * B[', { id: 'x3', options: ['k', 'i', 'j'], answer: 'k', hint: 'Row k, column j.' }, '][j];'],
          ]}
          output={'C = A × B'}
        />
      </Section>

      <Section eyebrow="Think like the computer" title="Predict the output">
        <PredictOutput id="matrix-programs" levels={PREDICT} />
      </Section>

      <Section eyebrow="Debugging" title="Bug hunt">
        <BugHunt id="matrix-programs" bugs={BUGS} />
      </Section>

      <Section eyebrow="Remember it" title="Flashcards">
        <FlashCards id="matrix-programs" cards={FLASH} />
      </Section>

      <Section eyebrow="Revise in 30 seconds" title="Cheat sheet and common doubts">
        <CheatSheet
          title="Matrix programs"
          rows={[
            { left: 'Add', right: <code>C[i][j] = A[i][j] + B[i][j]</code> },
            { left: 'Transpose', right: <code>T[j][i] = A[i][j]</code> },
            { left: 'Multiply', right: <code>C[i][j] += A[i][k] * B[k][j]</code> },
            { left: 'Multiply rule', right: 'cols of A = rows of B' },
            { left: 'Main diagonal', right: <code>m[i][i]</code> },
            { left: 'Other diagonal', right: <code>m[i][n-1-i]</code> },
          ]}
          trick={
            <>
              <b>"Row of the first, column of the second"</b> for multiplication.
            </>
          }
        />
        <Doubts
          items={[
            { q: 'Is A × B the same as B × A?', a: <p>Usually not! Matrix multiplication is not commutative. Try it with the program.</p> },
            { q: 'How do I check if a matrix is symmetric?', a: <p>Check m[i][j] == m[j][i] for every i and j. That's "equal to its transpose".</p> },
            { q: 'How many multiplications for n × n matrices?', a: <p>n × n × n. For 100 × 100 that's a million. That's why graphics cards are built for this!</p> },
          ]}
        />
      </Section>

      <Quiz
        onComplete={complete}
        questions={[
          { q: 'Transpose of a 4 × 2 matrix is…', options: ['4 × 2', '2 × 4', '4 × 4', '2 × 2'], answer: 1, explain: 'Rows and columns swap.' },
          { q: 'A is 2 × 3, B is 3 × 2. A × B is…', options: ['2 × 2', '3 × 3', '2 × 3', 'Not possible'], answer: 0, explain: 'Rows of A × columns of B.' },
          { q: 'Main diagonal elements are…', options: ['m[i][0]', 'm[0][i]', 'm[i][i]', 'm[i][n]'], answer: 2, explain: 'Row index = column index.' },
          { q: 'How many loops for matrix multiplication?', options: ['1', '2', '3', '4'], answer: 2, explain: 'i, j and k.' },
        ]}
      />
    </>
  );
}
