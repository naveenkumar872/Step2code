import { Callout, Quiz, Section, TryIt } from '@/components/learn/LessonKit';
import { CheatSheet, Doubts, FillBlanks, Formula, StoryMode, type StoryPanel } from '@/components/learn/EasyKit';
import { BugHunt, FlashCards, PredictOutput, type Bug, type Flashcard, type PredictLevel } from '@/components/learn/ExtraKit';
import { ShiftScene } from '@/components/learn/ArrayScenes';
import { ProgramRunner } from '@/components/learn/ProgramRunner';
import { TraceTable } from '@/components/learn/TraceTable';
import type { LessonContentProps } from '../../LessonPage';

const STORY: StoryPanel[] = [
  {
    mood: 'talk',
    title: 'A queue at the canteen',
    text: (
      <>
        Your friend joins the queue at position 2. Everyone from position 2 onwards takes <b>one step back</b> to make space. When someone leaves, everyone
        behind them takes <b>one step forward</b>. Arrays work exactly like this.
      </>
    ),
  },
  {
    mood: 'work',
    title: 'Try it: insert and delete',
    text: <>Insert 99 at different positions, then try delete. Count how many boxes have to move each time.</>,
    visual: <ShiftScene />,
  },
  {
    mood: 'think',
    title: 'Insert: shift right, starting from the END',
    text: (
      <>
        Move the last box first: a[n] = a[n − 1], then a[n − 1] = a[n − 2] … down to the position. If you start from the front, you copy the same value
        everywhere.
      </>
    ),
  },
  {
    mood: 'happy',
    title: 'Delete: shift left, starting from the position',
    text: <>a[pos] = a[pos + 1], a[pos + 1] = a[pos + 2] … until the end. The deleted value simply gets overwritten. Then n--.</>,
  },
  {
    mood: 'sad',
    title: 'The array needs a spare box',
    text: (
      <>
        To insert, the array must be bigger than n. If int a[5] is already full with 5 values, there's no room for a 6th: that's out of bounds.
      </>
    ),
  },
  {
    mood: 'celebrate',
    title: 'Keep n up to date',
    text: <>n is the number of boxes in use. Insert means n++, delete means n--. Every later loop uses the new n.</>,
  },
];

const INSERT = [
  '#include <stdio.h>',
  '',
  'int main() {',
  '    int a[10] = {10, 20, 30, 40, 50};',
  '    int n = 5, pos, value;',
  '    scanf("%d %d", &pos, &value);',
  '    for (int i = n; i > pos; i--) {',
  '        a[i] = a[i - 1];',
  '    }',
  '    a[pos] = value;',
  '    n++;',
  '    for (int i = 0; i < n; i++) printf("%d ", a[i]);',
  '    printf("\\n");',
  '    return 0;',
  '}',
];

const DELETE = [
  '#include <stdio.h>',
  '',
  'int main() {',
  '    int a[6] = {10, 20, 30, 40, 50, 60};',
  '    int n = 6, pos;',
  '    scanf("%d", &pos);',
  '    for (int i = pos; i < n - 1; i++) {',
  '        a[i] = a[i + 1];',
  '    }',
  '    n--;',
  '    for (int i = 0; i < n; i++) printf("%d ", a[i]);',
  '    printf("\\n");',
  '    return 0;',
  '}',
];

const DELVAL = [
  '#include <stdio.h>',
  '',
  'int main() {',
  '    int a[6] = {4, 8, 15, 16, 23, 42};',
  '    int n = 6, key = 16, pos = -1;',
  '    for (int i = 0; i < n; i++) {',
  '        if (a[i] == key) { pos = i; break; }',
  '    }',
  '    if (pos != -1) {',
  '        for (int i = pos; i < n - 1; i++) a[i] = a[i + 1];',
  '        n--;',
  '    }',
  '    for (int i = 0; i < n; i++) printf("%d ", a[i]);',
  '    printf("\\n");',
  '    return 0;',
  '}',
];

const PREDICT: PredictLevel[] = [
  { code: ['// a = 1 2 3 4, n = 4, insert 9 at pos 1', 'for (i = n; i > 1; i--) a[i] = a[i - 1];', 'a[1] = 9; n++;'], output: '1 9 2 3 4', explain: '3 boxes moved right to make a gap at index 1.' },
  { code: ['// a = 1 2 3 4, n = 4, delete pos 0', 'for (i = 0; i < n - 1; i++) a[i] = a[i + 1];', 'n--;'], output: '2 3 4', explain: 'Everything slides left by one.' },
  { code: ['// insert at pos = n (the end)', '// how many boxes move?'], output: '0', explain: 'The loop condition i > pos is false at once: just a[n] = value.' },
  { code: ['// delete the last box (pos = n - 1)', '// how many boxes move?'], output: '0', explain: 'Nothing comes after it. Just n--.' },
];

const BUGS: Bug[] = [
  {
    code: ['// insert at pos', 'for (i = pos; i < n; i++)', '    a[i + 1] = a[i];'],
    question: 'Every box after pos gets the same value. Why?',
    options: ['Shifting right must go from the END backwards', 'Use i <= n', 'Use a[i - 1]', 'Missing n++'],
    answer: 0,
    fix: ['for (i = n; i > pos; i--)', '    a[i] = a[i - 1];'],
    explain: 'Going forwards overwrites a box before it is moved.',
  },
  {
    code: ['for (i = pos; i < n - 1; i++)', '    a[i] = a[i + 1];', 'for (i = 0; i < n; i++) printf("%d ", a[i]);'],
    question: 'The last value prints twice. Why?',
    options: ['Forgot n-- after deleting', 'Use i <= n', 'Use a[i - 1]', 'Delete needs a temp'],
    answer: 0,
    fix: ['for (i = pos; i < n - 1; i++)', '    a[i] = a[i + 1];', 'n--;'],
    explain: 'The old last box still holds its value; n-- stops us from printing it.',
  },
  {
    code: ['int a[5] = {1, 2, 3, 4, 5};', 'int n = 5;', '// insert 9 at position 2 …'],
    options: ['The array is full: no spare box for a 6th value', 'Use a[6]', 'Insert needs a sort', 'Nothing wrong'],
    answer: 0,
    fix: ['int a[10] = {1, 2, 3, 4, 5};', 'int n = 5;'],
    explain: 'Make the array bigger than the number of values you start with.',
  },
];

const FLASH: Flashcard[] = [
  { front: 'Insert: shift direction?', back: 'Right, from the end backwards' },
  { front: 'Insert loop?', back: <code>for (i = n; i &gt; pos; i--) a[i] = a[i - 1];</code> },
  { front: 'Delete loop?', back: <code>for (i = pos; i &lt; n - 1; i++) a[i] = a[i + 1];</code> },
  { front: 'After insert / delete?', back: 'n++ / n--' },
  { front: 'Boxes moved to insert at the front?', back: 'All n of them' },
  { front: 'Why make the array bigger than n?', back: 'Room for new values' },
];

export function InsertDelete({ complete }: LessonContentProps) {
  return (
    <>
      <Section eyebrow="Start here" title="The easy version first">
        <StoryMode id="insert-delete" panels={STORY} />
        <Formula
          label="Insert / delete"
          code="insert: a[i] = a[i-1] (from the end)    delete: a[i] = a[i+1] (from pos)"
          parts={[
            { text: 'a[i] = a[i-1]', explain: 'shift right, i goes DOWN', color: '#ffd98f' },
            { text: 'a[i] = a[i+1]', explain: 'shift left, i goes UP', color: '#7cb7ff' },
          ]}
        />
      </Section>

      <Section eyebrow="Play with it" title="Watch the boxes slide">
        <TryIt title="Shift machine" hint="Insert at 0 moves every box. Insert at 4 moves just one.">
          <ShiftScene />
        </TryIt>
      </Section>

      <Section eyebrow="Program 1" title="Insert a value at a position">
        <ProgramRunner
          id="arr-insert"
          file="insert.c"
          goal="Type a position and a value: the value is inserted there."
          lines={INSERT}
          input={'2 99\n'}
          inputPresets={[
            { label: 'pos 2, value 99', value: '2 99\n' },
            { label: 'pos 0 (front)', value: '0 5\n' },
            { label: 'pos 5 (end)', value: '5 60\n' },
          ]}
        />
        <TraceTable id="arr-insert" lines={INSERT} loopLine={6} watch={['i', 'a']} input={'2 99\n'} note="i goes DOWN from 5 to 3. Each row copies one box right, from the end." />
      </Section>

      <Section eyebrow="Program 2" title="Delete the box at a position">
        <ProgramRunner
          id="arr-delete"
          file="delete.c"
          goal="Type a position: that box is removed."
          lines={DELETE}
          input={'1\n'}
          inputPresets={[
            { label: 'pos 1', value: '1\n' },
            { label: 'pos 0 (front)', value: '0\n' },
            { label: 'pos 5 (last)', value: '5\n' },
          ]}
        />
        <TraceTable id="arr-delete" lines={DELETE} loopLine={6} watch={['i', 'a']} input={'1\n'} note="After the loop, the last box still holds 60, but n-- means we never print it." />
      </Section>

      <Section eyebrow="Program 3" title="Delete by value (search + delete)">
        <ProgramRunner id="arr-delval" file="delvalue.c" goal="Find 16 and remove it." lines={DELVAL} />
        <Callout kind="tip">Real programs combine patterns: here linear search finds pos, then the delete loop removes it.</Callout>
      </Section>

      <Section eyebrow="Guided practice" title="Complete the program">
        <FillBlanks
          id="insert-delete"
          task={<>Insert value at pos in an array with n values.</>}
          lines={[
            ['for (int i = ', { id: 'i1', options: ['n', 'pos', '0', 'n - 1'], answer: 'n', hint: 'Start at the first free box.' }, '; i > pos; i', { id: 'i2', options: ['--', '++'], answer: '--', hint: 'Go backwards.' }, ')'],
            ['    a[i] = a[i - 1];'],
            ['a[pos] = value;'],
            [{ id: 'i3', options: ['n++', 'n--', 'pos++', 'i++'], answer: 'n++', hint: 'One more value in use.' }, ';'],
          ]}
          output={'(1 2 3, insert 9 at 1)  →  1 9 2 3'}
        />
      </Section>

      <Section eyebrow="Think like the computer" title="Predict the output">
        <PredictOutput id="insert-delete" levels={PREDICT} />
      </Section>

      <Section eyebrow="Debugging" title="Bug hunt">
        <BugHunt id="insert-delete" bugs={BUGS} />
      </Section>

      <Section eyebrow="Remember it" title="Flashcards">
        <FlashCards id="insert-delete" cards={FLASH} />
      </Section>

      <Section eyebrow="Revise in 30 seconds" title="Cheat sheet and common doubts">
        <CheatSheet
          title="Insert and delete"
          rows={[
            { left: 'Insert', right: <code>for (i = n; i &gt; pos; i--) a[i] = a[i-1];</code> },
            { left: 'then', right: <code>a[pos] = value; n++;</code> },
            { left: 'Delete', right: <code>for (i = pos; i &lt; n-1; i++) a[i] = a[i+1];</code> },
            { left: 'then', right: <code>n--;</code> },
            { left: 'Room', right: 'Array size must be > n to insert' },
            { left: 'Cost', right: 'Up to n boxes move' },
          ]}
          trick={
            <>
              <b>"Insert from the back, delete from the gap".</b>
            </>
          }
        />
        <Doubts
          items={[
            { q: 'Why not just put the value at the end?', a: <p>You can, if order doesn't matter. Insert is for when position matters, like keeping a sorted list.</p> },
            { q: 'Is there something faster for lots of inserts?', a: <p>Yes, a linked list. It avoids shifting, but you'll need pointers first.</p> },
            { q: 'What if pos is bigger than n?', a: <p>That would leave a gap of garbage. Check: <code>if (pos &lt; 0 || pos &gt; n)</code> print an error.</p> },
          ]}
        />
      </Section>

      <Quiz
        onComplete={complete}
        questions={[
          { q: 'Insert at position 0 in an array of 8 values. Boxes moved?', options: ['0', '1', '8', '9'], answer: 2, explain: 'Every value moves right.' },
          { q: 'Delete loop goes…', options: ['from the end backwards', 'from pos forwards', 'from 0', 'in any order'], answer: 1, explain: 'a[i] = a[i + 1] from pos upwards.' },
          { q: 'After deleting, you must…', options: ['n++', 'n--', 'sort', 'nothing'], answer: 1, explain: 'One fewer value.' },
          { q: 'a = 5 6 7 (n = 3). Insert 1 at pos 1. Result?', options: ['5 1 6 7', '1 5 6 7', '5 6 1 7', '5 1 7'], answer: 0, explain: '6 and 7 shift right.' },
        ]}
      />
    </>
  );
}
