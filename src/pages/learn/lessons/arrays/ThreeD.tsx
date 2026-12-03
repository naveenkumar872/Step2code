import { Callout, Quiz, Section, TryIt } from '@/components/learn/LessonKit';
import { CheatSheet, Doubts, FillBlanks, Formula, StoryMode, type StoryPanel } from '@/components/learn/EasyKit';
import { BugHunt, FlashCards, PredictOutput, type Bug, type Flashcard, type PredictLevel } from '@/components/learn/ExtraKit';
import { CubeScene } from '@/components/learn/ArrayScenes';
import { ProgramRunner } from '@/components/learn/ProgramRunner';
import { TraceTable } from '@/components/learn/TraceTable';
import type { LessonContentProps } from '../../LessonPage';

const STORY: StoryPanel[] = [
  {
    mood: 'talk',
    title: 'A stack of tables',
    text: (
      <>
        One marksheet is a 2D table: students × subjects. Now the college has <b>2 classes</b>, each with its own marksheet. Stack the sheets: that's a{' '}
        <b>3D array</b>: classes × students × subjects.
      </>
    ),
  },
  {
    mood: 'work',
    title: 'Try it: pick a class, a student, a subject',
    text: <>Three indexes find one box: which sheet (block), which row, which column. The strip at the bottom shows where it sits in memory.</>,
    visual: <CubeScene />,
  },
  {
    mood: 'think',
    title: 'Read the indexes left to right',
    text: (
      <>
        <b>marks[1][2][3]</b> = sheet 1, row 2, column 3. The first index picks the biggest piece, the last picks the smallest.
      </>
    ),
  },
  {
    mood: 'happy',
    title: 'Three indexes, three loops',
    text: (
      <>
        To visit every box: a loop for classes, inside it a loop for students, inside that a loop for subjects. Just like nested loops, one more level.
      </>
    ),
    visual: <div className="mini-code">{'for (c = 0; c < 2; c++)\n    for (s = 0; s < 3; s++)\n        for (b = 0; b < 4; b++)\n            … marks[c][s][b] …'}</div>,
  },
  {
    mood: 'sad',
    title: 'Sizes multiply fast',
    text: <>int t[10][20][30] is 6000 boxes = 24 000 bytes. 3D arrays get big quickly, so keep the sizes small.</>,
  },
  {
    mood: 'celebrate',
    title: 'Where 3D arrays appear',
    text: <>Colour images (height × width × RGB), timetables (days × periods × rooms), a Rubik's cube, games with levels of maps.</>,
  },
];

const BASIC = [
  '#include <stdio.h>',
  '',
  'int main() {',
  '    int t[2][2][3] = {{{1, 2, 3}, {4, 5, 6}}, {{7, 8, 9}, {10, 11, 12}}};',
  '    printf("t[1][0][2] = %d\\n", t[1][0][2]);',
  '    for (int b = 0; b < 2; b++) {',
  '        printf("Block %d:\\n", b);',
  '        for (int r = 0; r < 2; r++) {',
  '            for (int c = 0; c < 3; c++) {',
  '                printf("%3d", t[b][r][c]);',
  '            }',
  '            printf("\\n");',
  '        }',
  '    }',
  '    printf("sizeof(t) = %d bytes\\n", sizeof(t));',
  '    return 0;',
  '}',
];

const CLASSES = [
  '#include <stdio.h>',
  '',
  'int main() {',
  '    int marks[2][3][2] = {{{70, 80}, {65, 75}, {90, 85}}, {{55, 60}, {88, 92}, {72, 68}}};',
  '    for (int c = 0; c < 2; c++) {',
  '        int total = 0;',
  '        for (int s = 0; s < 3; s++) {',
  '            for (int b = 0; b < 2; b++) {',
  '                total += marks[c][s][b];',
  '            }',
  '        }',
  '        printf("Class %d total: %d\\n", c + 1, total);',
  '    }',
  '    return 0;',
  '}',
];

const READ3 = [
  '#include <stdio.h>',
  '',
  'int main() {',
  '    int a[2][2][2];',
  '    for (int i = 0; i < 2; i++)',
  '        for (int j = 0; j < 2; j++)',
  '            for (int k = 0; k < 2; k++)',
  '                scanf("%d", &a[i][j][k]);',
  '    printf("Corners: %d and %d\\n", a[0][0][0], a[1][1][1]);',
  '    return 0;',
  '}',
];

const PREDICT: PredictLevel[] = [
  { code: ['int t[2][3][4];', 'printf("%d", sizeof(t) / sizeof(int));'], output: '24', explain: '2 × 3 × 4 boxes.' },
  { code: ['int t[2][2][2] = {1, 2, 3, 4, 5, 6, 7, 8};', 'printf("%d", t[1][0][1]);'], output: '6', explain: 'Position 1×4 + 0×2 + 1 = 5 → the 6th value.' },
  { code: ['int t[2][2][2] = {0};', 't[1][1][0] = 9;', 'printf("%d %d", t[0][1][0], t[1][1][0]);'], output: '0 9', explain: 'Only one box was changed.' },
  { code: ['// int a[3][4][5]', '// how many times does the innermost loop body run?'], output: '60', explain: '3 × 4 × 5.' },
];

const BUGS: Bug[] = [
  {
    code: ['int t[2][3][4];', 'for (i = 0; i < 2; i++)', '    for (j = 0; j < 4; j++)', '        for (k = 0; k < 3; k++)', '            t[i][j][k] = 0;'],
    options: ['The j and k limits are swapped: j < 3, k < 4', 'Use t[k][j][i]', 'Use i <= 2', 'Nothing wrong'],
    answer: 0,
    fix: ['for (i = 0; i < 2; i++)', '    for (j = 0; j < 3; j++)', '        for (k = 0; k < 4; k++)', '            t[i][j][k] = 0;'],
    explain: 'Each loop limit must match its own dimension: 2, 3, 4 in order.',
  },
  {
    code: ['int t[][][2] = {…};'],
    options: ['Only the first size can be empty: t[][3][2]', 'Use t[][][]', 'Use ( )', 'Nothing wrong'],
    answer: 0,
    fix: ['int t[][3][2] = {…};'],
    explain: 'C needs every size except the first to place the boxes.',
  },
];

const FLASH: Flashcard[] = [
  { front: <code>int t[2][3][4];</code>, back: '2 blocks × 3 rows × 4 columns = 24 boxes' },
  { front: 'First index picks…', back: 'The block (the biggest piece)' },
  { front: 'Loops to visit every box?', back: 'Three nested loops' },
  { front: 'sizeof(int t[2][3][4])?', back: '96 bytes (24 × 4)' },
  { front: 'Memory position of t[i][j][k] in t[A][B][C]?', back: 'i × B × C + j × C + k' },
  { front: 'Real-life 3D example?', back: 'Colour image: height × width × 3 colours' },
];

export function ThreeD({ complete }: LessonContentProps) {
  return (
    <>
      <Section eyebrow="Start here" title="The easy version first">
        <StoryMode id="three-d" panels={STORY} />
        <Formula
          label="The pattern"
          code="type t[BLOCKS][ROWS][COLS];   t[b][r][c]"
          parts={[
            { text: '[BLOCKS]', explain: 'how many tables', color: '#ff9e6b' },
            { text: '[ROWS]', explain: 'rows in each table', color: '#7cb7ff' },
            { text: '[COLS]', explain: 'columns in each row', color: '#ffd98f' },
          ]}
        />
      </Section>

      <Section eyebrow="Play with it" title="Find a box with three indexes">
        <TryIt title="3D explorer" hint="Pick class B, student 0, Maths. Where does it land in the memory strip?">
          <CubeScene />
        </TryIt>
      </Section>

      <Section eyebrow="See it in a real program" title="Create and print a 2 × 2 × 3 array">
        <ProgramRunner id="arr-3d" file="cube.c" goal="Print each block as its own small table." lines={BASIC} />
        <Callout kind="tip">The memory panel draws one grid per block: t[0] and t[1].</Callout>
      </Section>

      <Section eyebrow="Trace it" title="The innermost loop runs the most">
        <TraceTable id="arr-3d" lines={BASIC} loopLine={8} watch={['b', 'r', 'c']} note="c changes fastest, then r, then b. Like an odometer: the last digit spins fastest." />
      </Section>

      <Section eyebrow="Real life" title="Total marks per class">
        <p>2 classes × 3 students × 2 subjects. For each class, the two inner loops add up all of its marks.</p>
        <ProgramRunner id="arr-3dclass" file="classes.c" goal="Add all marks of each class." lines={CLASSES} />
        <TraceTable id="arr-3dclass" lines={CLASSES} loopLine={6} watch={['c', 's', 'total']} note="Rows are checks of the student loop. total restarts at 0 for each class." />
      </Section>

      <Section eyebrow="Input" title="Read 8 numbers into a 2 × 2 × 2 cube">
        <ProgramRunner
          id="arr-3dread"
          file="read3d.c"
          goal="Read values in memory order, then print two opposite corners."
          lines={READ3}
          input={'1 2 3 4 5 6 7 8\n'}
          inputPresets={[
            { label: '1 to 8', value: '1 2 3 4 5 6 7 8\n' },
            { label: '8 to 1', value: '8 7 6 5 4 3 2 1\n' },
          ]}
        />
      </Section>

      <Section eyebrow="Guided practice" title="Complete the program">
        <FillBlanks
          id="three-d"
          task={<>Set every box of int t[2][3][4] to 1.</>}
          lines={[
            ['for (int i = 0; i < 2; i++)'],
            ['    for (int j = 0; j < ', { id: 'z1', options: ['3', '4', '2', '24'], answer: '3', hint: 'Second size.' }, '; j++)'],
            ['        for (int k = 0; k < ', { id: 'z2', options: ['4', '3', '2', '24'], answer: '4', hint: 'Third size.' }, '; k++)'],
            ['            t', { id: 'z3', options: ['[i][j][k]', '[k][j][i]', '[i][k][j]', '[i, j, k]'], answer: '[i][j][k]', hint: 'Same order as the loops.' }, ' = 1;'],
          ]}
          output={'24 boxes set to 1'}
        />
      </Section>

      <Section eyebrow="Think like the computer" title="Predict the output">
        <PredictOutput id="three-d" levels={PREDICT} />
      </Section>

      <Section eyebrow="Debugging" title="Bug hunt">
        <BugHunt id="three-d" bugs={BUGS} />
      </Section>

      <Section eyebrow="Remember it" title="Flashcards">
        <FlashCards id="three-d" cards={FLASH} />
      </Section>

      <Section eyebrow="Revise in 30 seconds" title="Cheat sheet and common doubts">
        <CheatSheet
          title="3D arrays"
          rows={[
            { left: <code>int t[A][B][C];</code>, right: 'A × B × C boxes' },
            { left: <code>t[i][j][k]</code>, right: 'block i, row j, column k' },
            { left: 'Every box', right: 'Three nested loops, same order' },
            { left: 'Init', right: <code>{'{{{…},{…}},{{…},{…}}}'}</code> },
            { left: 'Memory', right: 'One long line, last index fastest' },
            { left: 'Size', right: 'A × B × C × sizeof(type)' },
          ]}
          trick={
            <>
              <b>"Book, page, line"</b>: the first index is the book, then the page, then the line.
            </>
          }
        />
        <Doubts
          items={[
            { q: 'Can C have 4D arrays?', a: <p>Yes, any number of dimensions. But beyond 3 it gets hard to imagine and uses a lot of memory.</p> },
            { q: 'Do I need 3D arrays in first year?', a: <p>They're less common than 1D and 2D, but exam questions like "how many boxes" and "which value" are popular. Understand the index order.</p> },
            { q: 'Why does the last index change fastest?', a: <p>Because neighbouring boxes in memory differ only in the last index. Looping that way follows memory order.</p> },
          ]}
        />
      </Section>

      <Quiz
        onComplete={complete}
        questions={[
          { q: 'int t[3][2][5]; how many boxes?', options: ['10', '30', '15', '25'], answer: 1, explain: '3 × 2 × 5.' },
          { q: 'In t[i][j][k], which index changes fastest in memory?', options: ['i', 'j', 'k', 'all equally'], answer: 2, explain: 'The last index.' },
          { q: 'sizeof(int a[2][2][2])?', options: ['8', '16', '32', '6'], answer: 2, explain: '8 boxes × 4 bytes.' },
          { q: 'Loops needed to print every box of a 3D array?', options: ['1', '2', '3', '4'], answer: 2, explain: 'One per dimension.' },
        ]}
      />
    </>
  );
}
