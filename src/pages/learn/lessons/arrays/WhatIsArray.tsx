import { Callout, Quiz, Section, TryIt } from '@/components/learn/LessonKit';
import { CheatSheet, Doubts, FillBlanks, Formula, StoryMode, type StoryPanel } from '@/components/learn/EasyKit';
import { BugHunt, FlashCards, PredictOutput, type Bug, type Flashcard, type PredictLevel } from '@/components/learn/ExtraKit';
import { BoxRow, IndexScene, LockerScene } from '@/components/learn/ArrayScenes';
import { ProgramRunner } from '@/components/learn/ProgramRunner';
import { TraceTable } from '@/components/learn/TraceTable';
import type { LessonContentProps } from '../../LessonPage';

const STORY: StoryPanel[] = [
  {
    mood: 'talk',
    title: 'The problem: 60 students',
    text: (
      <>
        Your teacher asks you to store the marks of <b>60 students</b>. With normal variables you'd need m1, m2, m3 … m60. Sixty names, sixty scanf
        lines. That's painful, and you can't loop over different names.
      </>
    ),
  },
  {
    mood: 'work',
    title: 'Try it: separate vs array',
    text: (
      <>
        Switch between "Separate variables" and "One array" and change the number of students. Watch how much code each one needs.
      </>
    ),
    visual: <LockerScene />,
  },
  {
    mood: 'happy',
    title: 'An array = a row of numbered lockers',
    text: (
      <>
        An <b>array</b> is ONE name for MANY boxes of the same type, sitting in a row. Each box has a number called its <b>index</b>, like locker
        numbers in a college corridor.
      </>
    ),
    visual: <BoxRow vals={[72, 45, 88, 61, 93]} name="marks" />,
  },
  {
    mood: 'think',
    title: 'Counting starts at 0',
    text: (
      <>
        The first box is <b>marks[0]</b>, not marks[1]. So 5 boxes are numbered <b>0 to 4</b>. The last index is always <b>size − 1</b>. (You'll see
        why in the next lesson.)
      </>
    ),
  },
  {
    mood: 'sad',
    title: 'Stay inside the row',
    text: (
      <>
        marks[5] in a 5-box array is <b>outside</b> the array. C does not warn you; it just reads someone else's memory. This is called going{' '}
        <b>out of bounds</b>.
      </>
    ),
  },
  {
    mood: 'celebrate',
    title: 'Arrays + loops = superpower',
    text: <>Because the index is a number, a loop counter i can visit every box: marks[i]. One loop handles 5 students or 5000.</>,
  },
];

const PROGRAM = [
  '#include <stdio.h>',
  '',
  'int main() {',
  '    int marks[5] = {72, 45, 88, 61, 93};',
  '    printf("First: %d\\n", marks[0]);',
  '    printf("Last: %d\\n", marks[4]);',
  '    for (int i = 0; i < 5; i++) {',
  '        printf("Student %d got %d\\n", i + 1, marks[i]);',
  '    }',
  '    return 0;',
  '}',
];

const CHANGE = [
  '#include <stdio.h>',
  '',
  'int main() {',
  '    int marks[5] = {72, 45, 88, 61, 93};',
  '    marks[1] = 50;',
  '    marks[2] = marks[2] + 5;',
  '    marks[4]--;',
  '    int k = 3;',
  '    marks[k] = marks[0];',
  '    printf("%d %d %d %d %d\\n", marks[0], marks[1], marks[2], marks[3], marks[4]);',
  '    return 0;',
  '}',
];

const PREDICT: PredictLevel[] = [
  { code: ['int a[4] = {5, 10, 15, 20};', 'printf("%d", a[2]);'], output: '15', explain: 'Index 2 is the 3rd box.' },
  { code: ['int a[4] = {5, 10, 15, 20};', 'printf("%d", a[0] + a[3]);'], output: '25', explain: 'First box 5 + last box 20.' },
  { code: ['int a[3] = {7, 8, 9};', 'a[1] = 100;', 'printf("%d %d %d", a[0], a[1], a[2]);'], output: '7 100 9', explain: 'Only box 1 changes.' },
  { code: ['int a[5] = {1, 2, 3, 4, 5};', 'int s = 0;', 'for (int i = 0; i < 5; i++)', '    s += a[i];', 'printf("%d", s);'], output: '15', explain: 'The loop visits every box: 1+2+3+4+5.' },
  { code: ['int a[3] = {4, 6, 8};', 'int i = 1;', 'printf("%d", a[i + 1]);'], output: '8', explain: 'The index can be an expression: i + 1 = 2.' },
];

const BUGS: Bug[] = [
  {
    code: ['int marks[5] = {72, 45, 88, 61, 93};', 'printf("Last: %d", marks[5]);'],
    options: ['The last index is 4, not 5', 'Use marks(4)', 'Arrays start at 1', 'Missing &'],
    answer: 0,
    fix: ['int marks[5] = {72, 45, 88, 61, 93};', 'printf("Last: %d", marks[4]);'],
    explain: '5 boxes are numbered 0 to 4. marks[5] is out of bounds.',
  },
  {
    code: ['int marks[5] = {72, 45, 88, 61, 93};', 'for (int i = 1; i <= 5; i++)', '    printf("%d ", marks[i]);'],
    question: 'It misses 72 and prints garbage at the end. Why?',
    options: ['Loop must go from 0 to 4: i = 0; i < 5', 'Use while', 'printf needs %f', 'marks must be float'],
    answer: 0,
    fix: ['for (int i = 0; i < 5; i++)', '    printf("%d ", marks[i]);'],
    explain: 'Start at 0 and stop before the size. This "i = 0; i < n" pattern is used with every array.',
  },
  {
    code: ['int marks[5] = {72, 45, 88, 61, 93};', 'printf("%d", marks);'],
    options: ['Print one box, like marks[0], or use a loop', 'Use %s', 'Use &marks', 'Nothing wrong'],
    answer: 0,
    fix: ['for (int i = 0; i < 5; i++)', '    printf("%d ", marks[i]);'],
    explain: 'printf cannot print a whole number array at once. Print box by box in a loop.',
  },
];

const FLASH: Flashcard[] = [
  { front: 'What is an array?', back: 'One name for many boxes of the same type, in a row' },
  { front: 'What is an index?', back: 'The box number inside [ ]' },
  { front: 'First index?', back: '0' },
  { front: 'Last index of an array of size n?', back: 'n − 1' },
  { front: 'How do you read the 3rd box of a?', back: <code>a[2]</code> },
  { front: 'What is out of bounds?', back: 'Using an index < 0 or ≥ size. C does not stop you, so it is a silent bug.' },
  { front: 'Why use arrays?', back: 'One name + a loop can handle any number of values' },
];

export function WhatIsArray({ complete }: LessonContentProps) {
  return (
    <>
      <Section eyebrow="Start here" title="The easy version first">
        <StoryMode id="what-is-array" panels={STORY} />
        <Formula
          label="The idea"
          code="type name[size];   name[index]"
          parts={[
            { text: 'type', explain: 'every box holds this type', color: '#7cb7ff' },
            { text: 'name', explain: 'ONE name for all boxes', color: '#8fe3b4' },
            { text: '[size]', explain: 'how many boxes', color: '#ffd98f' },
            { text: '[index]', explain: 'which box: 0 to size − 1', color: '#ff9e6b' },
          ]}
        />
      </Section>

      <Section eyebrow="Play with it" title="Pick a box">
        <TryIt title="Index picker" hint="Try index 2, then 0, then 5. What happens outside the row?">
          <IndexScene />
        </TryIt>
      </Section>

      <Section eyebrow="Real life" title="Arrays are everywhere">
        <div className="grid-2" style={{ gap: 12 }}>
          {[
            ['Marks of a class', 'int marks[60];'],
            ['Temperature every day of a week', 'float temp[7];'],
            ['Daily steps for a month', 'int steps[30];'],
            ['Prices in a canteen menu', 'float price[12];'],
          ].map(([what, code]) => (
            <div key={what} className="card" style={{ padding: 14 }}>
              <b>{what}</b>
              <div className="mini-code" style={{ marginTop: 6 }}>
                {code}
              </div>
            </div>
          ))}
        </div>
      </Section>

      <Section eyebrow="See it in a real program" title="Marks of 5 students">
        <ProgramRunner id="arr-what" file="marks.c" goal="Store 5 marks in one array and print them." lines={PROGRAM} />
        <Callout kind="tip">Watch the memory panel: the array appears as 5 numbered boxes, and the box being read lights up yellow.</Callout>
      </Section>

      <Section eyebrow="Trace it" title="Dry run the loop">
        <TraceTable id="arr-what" lines={PROGRAM} loopLine={6} watch={['i', 'marks']} note="Each round, i picks a different box. The whole array stays the same; only i changes." />
      </Section>

      <Section eyebrow="Change the boxes" title="Each box is a normal variable">
        <p>
          You can use <code>marks[1]</code> anywhere you'd use a normal int: store into it, add to it, ++ it. The index can even be another variable.
        </p>
        <ProgramRunner id="arr-change" file="change.c" goal="Change single boxes of the array." lines={CHANGE} />
      </Section>

      <Section eyebrow="Guided practice" title="Complete the program">
        <FillBlanks
          id="what-is-array"
          task={<>Store 3 prices and print the second one.</>}
          lines={[
            ['int price', { id: 'w1', options: ['[3]', '(3)', '{3}', '3'], answer: '[3]', hint: 'Size goes in square brackets.' }, ' = {20, 35, 50};'],
            ['printf("%d", price', { id: 'w2', options: ['[1]', '[2]', '[0]', '(1)'], answer: '[1]', hint: 'The second box is index 1.' }, ');'],
          ]}
          output={'35'}
        />
      </Section>

      <Section eyebrow="Think like the computer" title="Predict the output">
        <PredictOutput id="what-is-array" levels={PREDICT} />
      </Section>

      <Section eyebrow="Debugging" title="Bug hunt">
        <BugHunt id="what-is-array" bugs={BUGS} />
      </Section>

      <Section eyebrow="Remember it" title="Flashcards">
        <FlashCards id="what-is-array" cards={FLASH} />
      </Section>

      <Section eyebrow="Revise in 30 seconds" title="Cheat sheet and common doubts">
        <CheatSheet
          title="Arrays"
          rows={[
            { left: <code>int a[5];</code>, right: '5 int boxes named a' },
            { left: <code>a[0]</code>, right: 'First box' },
            { left: <code>a[n - 1]</code>, right: 'Last box' },
            { left: <code>a[i]</code>, right: 'Box number i (i can be a variable)' },
            { left: <code>for (i = 0; i &lt; n; i++)</code>, right: 'Visit every box' },
            { left: 'a[n]', right: 'Out of bounds: a silent bug' },
          ]}
          trick={
            <>
              <b>"Size n, last n − 1".</b> Say it every time you write a loop over an array.
            </>
          }
        />
        <Doubts
          items={[
            { q: 'Can one array hold an int and a float together?', a: <p>No. Every box in an array has the same type. (Mixed types need a struct, which you'll learn later.)</p> },
            { q: 'Can the size change after I create the array?', a: <p>No. The size is fixed when it is created. Make it big enough, e.g. int a[100], and use only the first n boxes.</p> },
            { q: 'Why does C not stop me at a[5]?', a: <p>C trusts the programmer to be fast. It does no checking, so YOU must keep the index between 0 and size − 1.</p> },
          ]}
        />
      </Section>

      <Quiz
        onComplete={complete}
        questions={[
          { q: 'int a[10]; What is the index of the last box?', options: ['10', '9', '11', '1'], answer: 1, explain: 'Size − 1.' },
          { q: 'Which line reads the 1st box of a?', options: ['a[1]', 'a[0]', 'a(0)', 'a.first'], answer: 1, explain: 'Indexes start at 0.' },
          { q: 'Why are arrays useful?', options: ['They are faster to type than variables', 'One name + a loop can handle many values', 'They can hold any type', 'They never go out of bounds'], answer: 1, explain: 'The index lets a loop visit every box.' },
          { q: 'int a[3] = {4, 5, 6}; a[0] = a[2]; What is a[0]?', options: ['4', '5', '6', '0'], answer: 2, explain: 'a[0] gets the value in a[2].' },
        ]}
      />
    </>
  );
}
