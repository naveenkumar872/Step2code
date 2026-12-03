import { Callout, Quiz, Section, TryIt } from '@/components/learn/LessonKit';
import { CheatSheet, Doubts, FillBlanks, Formula, StoryMode, type StoryPanel } from '@/components/learn/EasyKit';
import { BugHunt, FlashCards, PredictOutput, type Bug, type Flashcard, type PredictLevel } from '@/components/learn/ExtraKit';
import { LapScene, LoopFlow, RepeatScene } from '@/components/learn/LoopScenes';
import { ProgramRunner } from '@/components/learn/ProgramRunner';
import { TraceTable } from '@/components/learn/TraceTable';
import type { LessonContentProps } from '../../LessonPage';

const STORY: StoryPanel[] = [
  {
    mood: 'talk',
    title: 'Some jobs repeat again and again',
    text: (
      <>
        Taking attendance for 60 students. Printing numbers 1 to 100. Asking for a PIN until it's right. Writing the same line 100 times would be silly. A{' '}
        <b>loop</b> tells me: "do this again, and again, until I say stop".
      </>
    ),
  },
  {
    mood: 'work',
    title: 'Try it: without a loop vs with a loop',
    text: (
      <>
        Move the slider. Without a loop, the code gets longer for every extra line. With a loop, it stays <b>2 lines</b>, whether it's 5 times or 5000.
      </>
    ),
    visual: <RepeatScene />,
  },
  {
    mood: 'think',
    title: 'Every loop has 3 parts',
    text: (
      <>
        <b>Start</b>: where the counter begins. <b>Condition</b>: keep going while this is true. <b>Update</b>: change the counter each round so the loop
        can finish.
      </>
    ),
    visual: <div className="mini-code">{'int i = 1;          // 1. start\nwhile (i <= 5) {    // 2. condition\n    printf("Hi");\n    i++;            // 3. update\n}'}</div>,
  },
  {
    mood: 'happy',
    title: 'Try it: run laps until the target',
    text: (
      <>
        Bit runs one lap each round. Before every lap, the condition <b>laps &lt; target</b> is checked. When it becomes FALSE, Bit stops.
      </>
    ),
    visual: <LapScene />,
  },
  {
    mood: 'sad',
    title: 'Forget the update and it never stops',
    text: (
      <>
        If <b>i</b> never changes, <b>i &lt;= 5</b> stays true forever. That's an <b>infinite loop</b>: the program hangs. Every loop must move towards its
        end.
      </>
    ),
  },
  {
    mood: 'celebrate',
    title: 'C has three loops',
    text: (
      <>
        <b>while</b>, <b>do-while</b> and <b>for</b>. They all repeat; they just place the 3 parts differently. You'll learn each one in the next lessons.
      </>
    ),
  },
];

const PROGRAM = [
  '#include <stdio.h>',
  '',
  'int main() {',
  '    int i = 1;                 // start',
  '    while (i <= 5) {           // condition',
  '        printf("Hello %d\\n", i);',
  '        i++;                   // update',
  '    }',
  '    printf("Done!\\n");',
  '    return 0;',
  '}',
];

const INFINITE = ['#include <stdio.h>', '', 'int main() {', '    int i = 1;', '    while (i <= 5) {', '        printf("Hello %d\\n", i);', '        // forgot i++ !', '    }', '    return 0;', '}'];

const PREDICT: PredictLevel[] = [
  { code: ['int i = 1;', 'while (i <= 3) {', '    printf("%d ", i);', '    i++;', '}'], output: '1 2 3 ', explain: 'i is 1, 2, 3. When i becomes 4, 4 <= 3 is false and the loop stops.' },
  { code: ['int i = 1;', 'while (i <= 3) {', '    printf("Hi\\n");', '    i++;', '}'], output: 'Hi\nHi\nHi\n', explain: 'The body runs 3 times.' },
  { code: ['int i = 5;', 'while (i <= 3) {', '    printf("Hi\\n");', '    i++;', '}', 'printf("End\\n");'], output: 'End\n', explain: '5 <= 3 is false from the start, so the loop runs 0 times.' },
  { code: ['int i = 1;', 'while (i <= 10) {', '    printf("%d ", i);', '    i += 3;', '}'], output: '1 4 7 10 ', explain: 'i goes 1, 4, 7, 10, then 13, which stops the loop.' },
  { code: ['int i = 3;', 'while (i >= 1) {', '    printf("%d ", i);', '    i--;', '}'], output: '3 2 1 ', explain: 'A loop can count down too.' },
];

const BUGS: Bug[] = [
  {
    code: ['int i = 1;', 'while (i <= 5) {', '    printf("%d", i);', '}'],
    question: 'This program never ends. Why?',
    options: ['i never changes, so i <= 5 is always true', 'Missing semicolon', 'while needs a for', 'printf is wrong'],
    answer: 0,
    fix: ['int i = 1;', 'while (i <= 5) {', '    printf("%d", i);', '    i++;', '}'],
    explain: 'Without an update, the condition never becomes false: an infinite loop.',
  },
  {
    code: ['int i;', 'while (i <= 5) {', '    printf("%d", i);', '    i++;', '}'],
    options: ['i has no starting value', 'Use for instead', 'i++ must come first', 'Missing else'],
    answer: 0,
    fix: ['int i = 1;', 'while (i <= 5) {', '    printf("%d", i);', '    i++;', '}'],
    explain: 'i starts with garbage, so the loop may run 0 times or thousands of times.',
  },
  {
    code: ['int i = 1;', 'while (i <= 5) {', '    printf("%d", i);', '    i--;', '}'],
    options: ['i-- moves AWAY from the end; use i++', 'Use >= ', 'Missing braces', 'Nothing is wrong'],
    answer: 0,
    fix: ['int i = 1;', 'while (i <= 5) {', '    printf("%d", i);', '    i++;', '}'],
    explain: 'i becomes 0, -1, -2… and stays <= 5 forever. The update must move towards the end.',
  },
];

const FLASH: Flashcard[] = [
  { front: 'What is a loop?', back: 'Code that repeats while a condition is true' },
  { front: 'Name the 3 parts of a loop', back: 'Start (initialise), condition, update' },
  { front: 'What is one run of the loop body called?', back: 'A round (also called an iteration)' },
  { front: 'What is an infinite loop?', back: 'A loop whose condition never becomes false' },
  { front: 'When does a loop stop?', back: 'When its condition becomes false (0)' },
  { front: 'Name the 3 loops in C', back: 'while, do-while, for' },
  { front: 'Can a loop run 0 times?', back: 'Yes, if the condition is false at the start (while and for)' },
];

export function WhatIsLoop({ complete }: LessonContentProps) {
  return (
    <>
      <Section eyebrow="Start here" title="The easy version first">
        <StoryMode id="what-is-loop" panels={STORY} />
        <Formula
          label="Every loop"
          code="start;  while (condition) { body; update; }"
          parts={[
            { text: 'start', explain: 'set the counter once', color: '#7cb7ff' },
            { text: 'condition', explain: 'checked before every round', color: '#ffd98f' },
            { text: 'body', explain: 'the work to repeat', color: '#8fe3b4' },
            { text: 'update', explain: 'move towards the end', color: '#ff9e6b' },
          ]}
        />
      </Section>

      <Section eyebrow="The idea" title="Check, run, update, repeat">
        <p>A loop is a circle: check the condition, run the body, update the counter, and go back to the check. Press Run and follow the highlight.</p>
        <TryIt title="Loop cycle" hint="Count how many times the condition is checked. It is always one more than the rounds.">
          <LoopFlow kind="while" rounds={3} setup="i = 1" cond="i <= 3" body='printf("Hello")' update="i++" />
        </TryIt>
        <Callout kind="remember">
          The condition is checked <b>one more time</b> than the body runs. The last check is the one that says FALSE and ends the loop.
        </Callout>
      </Section>

      <Section eyebrow="Real life" title="Loops are everywhere">
        <div className="decide-grid">
          {[
            ['Attendance', 'for each of the 60 students: mark present or absent'],
            ['Alarm snooze', 'while you press snooze: ring again in 5 minutes'],
            ['ATM PIN', 'do: ask for the PIN, while it is wrong'],
            ['Game', 'while lives > 0: keep playing'],
            ['Exam marks', 'for each subject: add the marks to the total'],
            ['WhatsApp', 'for each message: show it on the screen'],
          ].map(([t, d], i) => (
            <div className="decide-card anim-fade-up" key={t} style={{ animationDelay: `${i * 70}ms` }}>
              <span className="q">{t}</span>
              <span className="muted">{d}</span>
            </div>
          ))}
        </div>
      </Section>

      <Section eyebrow="See it in a real program" title="A complete C program">
        <p>Print Hello 5 times with a while loop. Watch the round number at the bottom and the value of i in memory.</p>
        <ProgramRunner id="what-is-loop" file="hello5.c" goal="Print Hello 1 to Hello 5, then Done!" lines={PROGRAM} />
      </Section>

      <Section eyebrow="Trace it" title="Dry run: fill the table round by round">
        <p>
          A <b>dry run</b> (trace) is how programmers check a loop on paper: one row per check of the condition. This skill is asked in every lab exam.
        </p>
        <TraceTable id="what-is-loop" lines={PROGRAM} loopLine={4} watch={['i']} />
      </Section>

      <Section eyebrow="Watch out" title="The infinite loop">
        <p>
          This program forgot <code>i++</code>. Run it: i stays 1 forever, so the condition never becomes false. The simulator stops it for you. A real
          computer would keep printing until you press <b>Ctrl + C</b>.
        </p>
        <ProgramRunner id="infinite-loop" file="forever.c" goal="Shows what happens when the update is missing." lines={INFINITE} />
      </Section>

      <Section eyebrow="Guided practice" title="Complete the program">
        <FillBlanks
          id="what-is-loop"
          task={<>Print the numbers 1 to 4 on one line, then stop.</>}
          lines={[
            ['int i = ', { id: 'w1', options: ['1', '0', '4', '5'], answer: '1', hint: 'We start counting at 1.' }, ';'],
            ['while (i ', { id: 'w2', options: ['<=', '<', '>=', '=='], answer: '<=', hint: 'Keep going while i is at most 4: <= 4' }, ' 4) {'],
            ['    printf("%d ", i);'],
            ['    ', { id: 'w3', options: ['i++;', 'i--;', 'i = 1;', 'break;'], answer: 'i++;', hint: 'Move towards the end: i++' }],
            ['}'],
          ]}
          output={'1 2 3 4 '}
        />
      </Section>

      <Section eyebrow="Think like the computer" title="Predict the output">
        <PredictOutput id="what-is-loop" levels={PREDICT} />
      </Section>

      <Section eyebrow="Debugging" title="Bug hunt">
        <BugHunt id="what-is-loop" bugs={BUGS} />
      </Section>

      <Section eyebrow="Remember it" title="Flashcards">
        <FlashCards id="what-is-loop" cards={FLASH} />
      </Section>

      <Section eyebrow="Revise in 30 seconds" title="Cheat sheet and common doubts">
        <CheatSheet
          title="Loops in one look"
          rows={[
            { left: 'Loop', right: 'Repeats code while a condition is true' },
            { left: 'Start', right: 'Give the counter its first value (once)' },
            { left: 'Condition', right: 'Checked before each round; FALSE ends the loop' },
            { left: 'Update', right: 'Changes the counter so the loop can end' },
            { left: 'Round / iteration', right: 'One run of the body' },
            { left: 'Infinite loop', right: 'Condition never becomes false (missing or wrong update)' },
          ]}
          trick={
            <>
              <b>S-C-U: Start, Check, Update.</b> Before you run any loop, point at all three. If one is missing, it's a bug.
            </>
          }
        />
        <Doubts
          items={[
            { q: 'Why do programmers count from 0 sometimes?', a: <p>Arrays in C start at index 0, so loops often go from 0 to n − 1. Both styles are correct; just be consistent.</p> },
            { q: 'How do I stop an infinite loop on my computer?', a: <p>Press <b>Ctrl + C</b> in the terminal. Then fix the update or the condition.</p> },
            { q: 'Which loop should I use?', a: <p>Known number of rounds → for. Unknown, check first → while. Must run at least once → do-while.</p> },
            { q: 'What is an iteration?', a: <p>The proper word for one round of the loop.</p> },
          ]}
        />
      </Section>

      <Quiz
        onComplete={complete}
        questions={[
          { q: 'What are the 3 parts of every loop?', options: ['if, else, switch', 'start, condition, update', 'printf, scanf, return', 'int, float, char'], answer: 1, explain: 'Start the counter, check the condition, update the counter.' },
          { q: 'i = 1; while (i <= 4) { …; i++; } How many rounds?', options: ['3', '4', '5', 'Infinite'], answer: 1, explain: 'i = 1, 2, 3, 4. At 5 the condition is false.' },
          { q: 'What causes an infinite loop?', options: ['Too many printf', 'The condition never becomes false', 'Using int', 'A semicolon after printf'], answer: 1, explain: 'Usually a missing or wrong update.' },
          { q: 'i = 10; while (i < 5) {…} runs how many times?', options: ['0', '1', '5', '10'], answer: 0, explain: '10 < 5 is false at the very first check.' },
        ]}
      />
    </>
  );
}
