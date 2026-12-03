import { Callout, Quiz, Section, TryIt } from '@/components/learn/LessonKit';
import { CheatSheet, Doubts, FillBlanks, Formula, StoryMode, type StoryPanel } from '@/components/learn/EasyKit';
import { BugHunt, FlashCards, PredictOutput, type Bug, type Flashcard, type PredictLevel } from '@/components/learn/ExtraKit';
import { AlgoGame, SearchRaceScene, type GameStep } from '@/components/learn/DsaGames';
import { CodeLab } from '@/components/learn/CodeLab';
import { ProgramRunner } from '@/components/learn/ProgramRunner';
import { TraceTable } from '@/components/learn/TraceTable';
import type { LessonContentProps } from '../../LessonPage';

const STORY: StoryPanel[] = [
  {
    mood: 'talk',
    title: 'Two questions behind every program',
    text: (
      <>
        <b>How do I store the data?</b> That's the <b>data structure</b> (an array, a stack, a queue…). <b>What steps do I follow?</b> That's the{' '}
        <b>algorithm</b> (search, sort…). Together: <b>DSA</b>.
      </>
    ),
  },
  {
    mood: 'think',
    title: 'The phone book story',
    text: (
      <>
        Finding "Sharma" in a phone book: you could read every name from page 1 (slow), or open the middle and jump left or right (fast). Same data, two
        algorithms, a huge difference in time.
      </>
    ),
  },
  {
    mood: 'work',
    title: 'Try it: race two search algorithms',
    text: <>Both search the same 31 sorted numbers. Count the checks each one needs.</>,
    visual: <SearchRaceScene />,
  },
  {
    mood: 'happy',
    title: 'Data structures are everywhere',
    text: (
      <>
        Undo in an editor = a <b>stack</b> (last action undone first). A printer or ticket counter = a <b>queue</b> (first come, first served). Marks of a class
        = an <b>array</b>. Your contacts = a sorted list for fast search.
      </>
    ),
  },
  {
    mood: 'sad',
    title: 'Why companies ask DSA',
    text: <>A slow algorithm can make an app take minutes instead of milliseconds. Placement interviews test DSA because it shows how you THINK about problems.</>,
  },
  {
    mood: 'celebrate',
    title: 'You already know some!',
    text: <>Linear search, bubble sort, reversing, frequency counting: you did them in the arrays module. Now we make them smarter and measure them.</>,
  },
];

const LINEAR = [
  '#include <stdio.h>',
  '',
  'int main() {',
  '    int a[8] = {12, 45, 7, 23, 56, 89, 34, 61};',
  '    int key = 56, pos = -1, checks = 0;',
  '    for (int i = 0; i < 8; i++) {',
  '        checks++;',
  '        if (a[i] == key) {',
  '            pos = i;',
  '            break;',
  '        }',
  '    }',
  '    printf("Found at %d after %d checks\\n", pos, checks);',
  '    return 0;',
  '}',
];

const PICK: GameStep[] = [
  { q: 'Undo button in a text editor (undo the LAST change first)', a: 'Stack', why: 'Last in, first out: the newest change is undone first.' },
  { q: 'People waiting at a railway ticket counter', a: 'Queue', why: 'First in, first out: whoever came first is served first.' },
  { q: 'Marks of 60 students, read by roll number', a: 'Array', why: 'Fixed size, jump to any student by index.' },
  { q: 'Browser BACK button', a: 'Stack', why: 'The page you visited last is the first one you go back to.' },
  { q: 'Print jobs sent to one printer', a: 'Queue', why: 'Printed in the order they arrived.' },
  { q: "Temperature of each day of the month", a: 'Array', why: 'One value per index (day).' },
].map((x) => ({
  rows: [],
  prompt: (
    <>
      Which data structure fits: <b>{x.q}</b>?
    </>
  ),
  ask: { kind: 'choice' as const, options: ['Array', 'Stack', 'Queue'], answer: x.a },
  why: x.why,
  hint: 'Stack = last in first out (plates). Queue = first in first out (a line). Array = numbered boxes.',
}));

const LAB = {
  starter: ['int linearSearch(int a[], int n, int key) {', '    // return the index of key in a, or -1 if it is not there', '    return -1;', '}'],
  sampleMain: ['int main() {', '    int a[5] = {4, 9, 2, 7, 5};', '    printf("%d\\n", linearSearch(a, 5, 7));', '    return 0;', '}'],
  tests: [
    { name: 'key in the middle', main: ['int main() {', '    int a[5] = {4, 9, 2, 7, 5};', '    printf("%d", linearSearch(a, 5, 7));', '    return 0;', '}'], expect: '3' },
    { name: 'key at the start', main: ['int main() {', '    int a[4] = {8, 1, 6, 3};', '    printf("%d", linearSearch(a, 4, 8));', '    return 0;', '}'], expect: '0' },
    { name: 'key missing', main: ['int main() {', '    int a[4] = {8, 1, 6, 3};', '    printf("%d", linearSearch(a, 4, 10));', '    return 0;', '}'], expect: '-1', hidden: true },
    { name: 'duplicates: first one wins', main: ['int main() {', '    int a[6] = {5, 2, 5, 2, 5, 2};', '    printf("%d", linearSearch(a, 6, 2));', '    return 0;', '}'], expect: '1', hidden: true },
  ],
  hints: ['Use a for loop from i = 0 to n − 1.', 'Inside the loop: if (a[i] == key) return i;', 'After the loop (nothing found): return -1;'],
  solution: ['int linearSearch(int a[], int n, int key) {', '    for (int i = 0; i < n; i++) {', '        if (a[i] == key) return i;', '    }', '    return -1;', '}'],
};

const PREDICT: PredictLevel[] = [
  { code: ['// linear search for 89 in', '// {12, 45, 7, 23, 56, 89, 34, 61}', '// how many checks?'], output: '6', explain: 'It checks index 0 to 5.' },
  { code: ['// linear search for 100 in an array of 8 numbers', '// how many checks?'], output: '8', explain: 'Missing: every box is checked.' },
  { code: ['// stack: push 1, push 2, push 3, pop', '// which number comes out?'], output: '3', explain: 'Last in, first out.' },
  { code: ['// queue: add 1, add 2, add 3, remove', '// which number comes out?'], output: '1', explain: 'First in, first out.' },
];

const BUGS: Bug[] = [
  {
    code: ['for (int i = 0; i < n; i++) {', '    if (a[i] == key) return i;', '    else return -1;', '}'],
    options: ['return -1 must come AFTER the loop', 'Use while', 'Use a[i] = key', 'Nothing wrong'],
    answer: 0,
    fix: ['for (int i = 0; i < n; i++) {', '    if (a[i] == key) return i;', '}', 'return -1;'],
    explain: 'With else, the search gives up after checking only a[0].',
  },
];

const FLASH: Flashcard[] = [
  { front: 'Data structure?', back: 'A way to store and organise data (array, stack, queue, list, tree…)' },
  { front: 'Algorithm?', back: 'A finite list of clear steps that solves a problem' },
  { front: 'Stack rule?', back: 'LIFO: last in, first out' },
  { front: 'Queue rule?', back: 'FIFO: first in, first out' },
  { front: 'Why study DSA?', back: 'Faster programs, less memory, and it is asked in every placement interview' },
  { front: 'Linear search checks for n items (worst case)?', back: 'n' },
];

export function WhatIsDsa({ complete }: LessonContentProps) {
  return (
    <>
      <Section eyebrow="Start here" title="The easy version first">
        <StoryMode id="what-is-dsa" panels={STORY} />
        <Formula
          label="DSA"
          code="Program = Data Structure + Algorithm"
          parts={[
            { text: 'Data Structure', explain: 'how data is stored', color: '#7cb7ff' },
            { text: 'Algorithm', explain: 'the steps to solve the task', color: '#8fe3b4' },
          ]}
        />
      </Section>

      <Section eyebrow="Play with it" title="Same data, two algorithms">
        <TryIt title="Linear vs binary search race" hint="Pick 93: linear needs almost every box.">
          <SearchRaceScene />
        </TryIt>
      </Section>

      <Section eyebrow="See it in a real program" title="Counting the work">
        <ProgramRunner id="dsa-linear" file="linear.c" goal="Linear search that also counts how many checks it makes." lines={LINEAR} />
        <TraceTable id="dsa-linear" lines={LINEAR} loopLine={5} watch={['i', 'checks']} note="checks grows by one per box. In DSA we measure algorithms by counting steps like this." />
      </Section>

      <Section eyebrow="Be the algorithm" title="Pick the right data structure">
        <AlgoGame id="dsa-pick" title="Array, stack or queue?" steps={PICK} finish="Choosing the right structure is the first step of every DSA problem." />
      </Section>

      <Section eyebrow="Code it yourself" title="Your first DSA function">
        <CodeLab
          id="dsa-linear"
          title="linearSearch"
          task={
            <>
              Write <code>linearSearch(a, n, key)</code> that returns the <b>index</b> of key in the array, or <b>-1</b> if it is not there. If key appears more
              than once, return the first index.
            </>
          }
          {...LAB}
        />
        <Callout kind="tip">Run step by step to watch your function on the call stack. Check runs it on 4 tests, 2 of them hidden.</Callout>
      </Section>

      <Section eyebrow="Guided practice" title="Complete the program">
        <FillBlanks
          id="what-is-dsa"
          task={<>Count how many times x appears in a.</>}
          lines={[
            ['int count = ', { id: 'd1', options: ['0', '1', 'n', '-1'], answer: '0', hint: 'A counter starts at 0.' }, ';'],
            ['for (int i = 0; i < n; i++)'],
            ['    if (a[i] == x) ', { id: 'd2', options: ['count++', 'return i', 'break', 'count = 0'], answer: 'count++', hint: 'Count every match.' }, ';'],
          ]}
          output={'(a = 3 1 3 3, x = 3) → 3'}
        />
      </Section>

      <Section eyebrow="Think like the computer" title="Predict the output">
        <PredictOutput id="what-is-dsa" levels={PREDICT} />
      </Section>

      <Section eyebrow="Debugging" title="Bug hunt">
        <BugHunt id="what-is-dsa" bugs={BUGS} />
      </Section>

      <Section eyebrow="Remember it" title="Flashcards">
        <FlashCards id="what-is-dsa" cards={FLASH} />
      </Section>

      <Section eyebrow="Revise in 30 seconds" title="Cheat sheet and common doubts">
        <CheatSheet
          title="DSA basics"
          rows={[
            { left: 'Data structure', right: 'How data is stored' },
            { left: 'Algorithm', right: 'Steps to solve a task' },
            { left: 'Array', right: 'Numbered boxes, jump by index' },
            { left: 'Stack', right: 'LIFO (plates, undo)' },
            { left: 'Queue', right: 'FIFO (line, printer)' },
            { left: 'Measure', right: 'Count the steps as n grows' },
          ]}
          trick={
            <>
              <b>"How to store, how to solve".</b>
            </>
          }
        />
        <Doubts
          items={[
            { q: 'Is DSA a separate language?', a: <p>No. It's a way of thinking. We write all of it in C using what you already know: arrays, loops, functions and recursion.</p> },
            { q: 'Where do linked lists and trees come in?', a: <p>In the next module, after pointers and structs. This module covers everything that can be built with arrays.</p> },
            { q: 'How should I practise?', a: <p>For every lesson: play "Be the algorithm" until you make zero mistakes, then solve "Code it yourself" without hints.</p> },
          ]}
        />
      </Section>

      <Quiz
        onComplete={complete}
        questions={[
          { q: 'Which is a data structure?', options: ['Binary search', 'Stack', 'Sorting', 'Recursion'], answer: 1, explain: 'A stack stores data.' },
          { q: 'Undo works like a…', options: ['Queue', 'Stack', 'Array', 'Loop'], answer: 1, explain: 'Last change undone first.' },
          { q: 'Linear search on 1000 items, key missing. Checks?', options: ['1', '10', '500', '1000'], answer: 3, explain: 'Every item.' },
          { q: 'An algorithm is…', options: ['A variable', 'A clear list of steps', 'A header file', 'A data type'], answer: 1, explain: 'Steps that solve a problem.' },
        ]}
      />
    </>
  );
}
