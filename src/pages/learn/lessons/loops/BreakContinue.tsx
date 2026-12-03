import { Callout, Quiz, Section, TryIt } from '@/components/learn/LessonKit';
import { CheatSheet, Doubts, FillBlanks, Formula, StoryMode, type StoryPanel } from '@/components/learn/EasyKit';
import { BugHunt, FlashCards, PredictOutput, type Bug, type Flashcard, type PredictLevel } from '@/components/learn/ExtraKit';
import { ConveyorScene } from '@/components/learn/LoopScenes';
import { ProgramRunner } from '@/components/learn/ProgramRunner';
import { TraceQuiz, TraceTable } from '@/components/learn/TraceTable';
import { CodeBlock } from '@/components/ui/CodeBlock';
import type { LessonContentProps } from '../../LessonPage';

const STORY: StoryPanel[] = [
  {
    mood: 'talk',
    title: 'Two emergency buttons',
    text: (
      <>
        Sometimes you want to change a loop's plan halfway. <b>break</b> = "stop the whole loop now". <b>continue</b> = "skip the rest of this round,
        go to the next one".
      </>
    ),
    visual: <div className="mini-code">{'break;     // exit the loop\ncontinue;  // jump to the next round'}</div>,
  },
  {
    mood: 'work',
    title: 'Try it: the conveyor belt',
    text: (
      <>
        Boxes 1 to 10 roll past. With <b>continue</b> on even boxes, those are skipped. With <b>break</b> at 7, the belt stops completely. Try each rule.
      </>
    ),
    visual: <ConveyorScene />,
  },
  {
    mood: 'think',
    title: 'break: search and stop',
    text: (
      <>
        Looking for your roll number in a list? Once you find it, there's no point checking the rest. <b>break</b> exits immediately and runs the line
        after the loop.
      </>
    ),
  },
  {
    mood: 'happy',
    title: 'continue: skip the bad ones',
    text: (
      <>
        Adding marks but some entries are negative (invalid)? <b>continue</b> skips them and carries on with the next one. In a for loop, the update
        (i++) still happens.
      </>
    ),
  },
  {
    mood: 'sad',
    title: 'Careful with continue in while',
    text: (
      <>
        In a <b>while</b> loop, continue jumps straight to the check. If the i++ is below the continue, it gets skipped too, and the loop never ends.
      </>
    ),
  },
  {
    mood: 'celebrate',
    title: 'while (1) + break',
    text: <>A loop that is "always true" and stops only with break. Perfect for menus and games: "keep going until the user says stop".</>,
  },
];

const SEARCH = [
  '#include <stdio.h>',
  '',
  'int main() {',
  '    int x, target = 42, pos = 0;',
  '    for (int i = 1; i <= 6; i++) {',
  '        scanf("%d", &x);',
  '        if (x == target) {',
  '            pos = i;',
  '            break;',
  '        }',
  '    }',
  '    if (pos) printf("Found 42 at position %d\\n", pos);',
  '    else printf("42 not found\\n");',
  '    return 0;',
  '}',
];

const SKIP = [
  '#include <stdio.h>',
  '',
  'int main() {',
  '    for (int i = 1; i <= 10; i++) {',
  '        if (i % 3 == 0)',
  '            continue;',
  '        printf("%d ", i);',
  '    }',
  '    printf("\\n");',
  '    return 0;',
  '}',
];

const VALID = [
  '#include <stdio.h>',
  '',
  'int main() {',
  '    int m, sum = 0;',
  '    for (int i = 1; i <= 5; i++) {',
  '        scanf("%d", &m);',
  '        if (m < 0) {',
  '            printf("skip %d\\n", m);',
  '            continue;',
  '        }',
  '        sum += m;',
  '    }',
  '    printf("Sum of valid marks = %d\\n", sum);',
  '    return 0;',
  '}',
];

const FOREVER = [
  '#include <stdio.h>',
  '',
  'int main() {',
  '    int n, total = 0;',
  '    while (1) {',
  '        scanf("%d", &n);',
  '        if (n == 0)',
  '            break;',
  '        total += n;',
  '    }',
  '    printf("Total = %d\\n", total);',
  '    return 0;',
  '}',
];

const Q = ['#include <stdio.h>', '', 'int main() {', '    int s = 0;', '    for (int i = 1; i <= 6; i++) {', '        if (i == 4) break;', '        s += i;', '    }', '    printf("%d\\n", s);', '    return 0;', '}'];

const PREDICT: PredictLevel[] = [
  { code: ['for (int i = 1; i <= 10; i++) {', '    if (i == 5) break;', '    printf("%d ", i);', '}'], output: '1 2 3 4 ', explain: 'At i = 5 the loop stops before printing.' },
  { code: ['for (int i = 1; i <= 6; i++) {', '    if (i == 3) continue;', '    printf("%d ", i);', '}'], output: '1 2 4 5 6 ', explain: 'Only 3 is skipped.' },
  { code: ['for (int i = 1; i <= 10; i++) {', '    if (i % 2) continue;', '    if (i > 6) break;', '    printf("%d ", i);', '}'], output: '2 4 6 ', explain: 'Odd numbers skipped; stops at 8.' },
  { code: ['int i = 0;', 'while (1) {', '    i += 3;', '    if (i > 10) break;', '}', 'printf("%d", i);'], output: '12', explain: '3, 6, 9, 12 → 12 > 10 breaks.' },
  { code: ['int c = 0;', 'for (int i = 1; i <= 5; i++) {', '    if (i == 2) continue;', '    c++;', '}', 'printf("%d", c);'], output: '4', explain: 'c++ runs in 4 of the 5 rounds.' },
];

const BUGS: Bug[] = [
  {
    code: ['int i = 1;', 'while (i <= 5) {', '    if (i == 3) continue;', '    printf("%d ", i);', '    i++;', '}'],
    question: 'This prints 1 2 and then hangs. Why?',
    options: ['continue skips i++, so i stays 3 forever', 'Use break', 'Use i < 5', 'printf is wrong'],
    answer: 0,
    fix: ['int i = 0;', 'while (i < 5) {', '    i++;', '    if (i == 3) continue;', '    printf("%d ", i);', '}'],
    explain: 'In a while loop, update before any continue (or use a for loop, where i++ always runs).',
  },
  {
    code: ['if (x == 42)', '    break;', '// outside any loop'],
    options: ['break can only be used inside a loop or switch', 'Use continue', 'Use ==='],
    answer: 0,
    fix: ['for (…) {', '    if (x == 42)', '        break;', '}'],
    explain: 'There is nothing to break out of: the compiler gives an error.',
  },
  {
    code: ['while (1) {', '    scanf("%d", &n);', '    total += n;', '}'],
    options: ['There is no break, so it never stops', 'while (1) is invalid', 'Missing &', 'total must be float'],
    answer: 0,
    fix: ['while (1) {', '    scanf("%d", &n);', '    if (n == 0) break;', '    total += n;', '}'],
    explain: 'while (1) needs a break inside, or it truly is infinite.',
  },
];

const FLASH: Flashcard[] = [
  { front: 'What does break do in a loop?', back: 'Exits the loop immediately' },
  { front: 'What does continue do?', back: 'Skips the rest of this round and goes to the next' },
  { front: 'In a for loop, after continue…', back: 'The update (i++) still runs, then the check' },
  { front: 'In a while loop, after continue…', back: 'Jumps straight to the check (update below is skipped!)' },
  { front: 'What is while (1)?', back: 'An always-true loop that ends with break' },
  { front: 'Typical use of break?', back: 'Searching: stop when found' },
  { front: 'Typical use of continue?', back: 'Skipping invalid or unwanted values' },
];

export function BreakContinue({ complete }: LessonContentProps) {
  return (
    <>
      <Section eyebrow="Start here" title="The easy version first">
        <StoryMode id="break-continue" panels={STORY} />
        <Formula
          label="The two jumps"
          code="if (stop) break;   if (skip) continue;"
          parts={[
            { text: 'break', explain: 'leave the loop now', color: '#ff9e6b' },
            { text: 'continue', explain: 'skip to the next round', color: '#7cb7ff' },
          ]}
        />
      </Section>

      <Section eyebrow="break" title="Search and stop">
        <p>We look for 42 in 6 numbers. Once it is found, break stops the loop, so the remaining numbers are never read.</p>
        <ProgramRunner
          id="bc-search"
          file="search.c"
          goal="Find the position of 42 among 6 numbers."
          lines={SEARCH}
          input={'7 15 42 8 99 3\n'}
          inputPresets={[
            { label: '42 at position 3', value: '7 15 42 8 99 3\n' },
            { label: '42 first', value: '42 1 2 3 4 5\n' },
            { label: 'No 42', value: '1 2 3 4 5 6\n' },
          ]}
        />
        <TraceTable id="bc-search" lines={SEARCH} loopLine={4} watch={['i', 'x', 'pos']} input={'7 15 42 8 99 3\n'} note="The table stops early: after break there is no more checking at all." />
      </Section>

      <Section eyebrow="continue" title="Skip the multiples of 3">
        <ProgramRunner id="bc-skip" file="skip.c" goal="Print 1 to 10 but skip 3, 6, 9." lines={SKIP} />
        <TraceTable id="bc-skip" lines={SKIP} loopLine={3} watch={['i']} note="In rounds 3, 6 and 9 the output column is empty: continue skipped the printf." />
      </Section>

      <Section eyebrow="continue in real life" title="Ignore invalid marks">
        <ProgramRunner
          id="bc-valid"
          file="valid.c"
          goal="Add 5 marks, skipping negative (invalid) ones."
          lines={VALID}
          input={'50 -1 70 -5 30\n'}
          inputPresets={[
            { label: '50 -1 70 -5 30', value: '50 -1 70 -5 30\n' },
            { label: 'All valid', value: '10 20 30 40 50\n' },
          ]}
        />
      </Section>

      <Section eyebrow="while (1)" title="Keep going until the user types 0">
        <ProgramRunner
          id="bc-forever"
          file="total.c"
          goal="Add numbers until 0 is typed."
          lines={FOREVER}
          input={'4 9 2 0\n'}
          inputPresets={[
            { label: '4 9 2 0', value: '4 9 2 0\n' },
            { label: '0', value: '0\n' },
          ]}
        />
        <TraceTable id="bc-forever" lines={FOREVER} loopLine={4} watch={['n', 'total']} input={'4 9 2 0\n'} note="The condition 1 is always TRUE. Only break can end this loop." />
      </Section>

      <Section eyebrow="Side by side" title="break vs continue">
        <div className="grid-2" style={{ gap: 12 }}>
          <CodeBlock lang="c" title="break → 1 2" lines={['for (i = 1; i <= 5; i++) {', '    if (i == 3) break;', '    printf("%d ", i);', '}']} />
          <CodeBlock lang="c" title="continue → 1 2 4 5" lines={['for (i = 1; i <= 5; i++) {', '    if (i == 3) continue;', '    printf("%d ", i);', '}']} />
        </div>
        <Callout kind="remember">break ends the loop. continue ends only the current round.</Callout>
      </Section>

      <Section eyebrow="Your turn" title="Trace it yourself">
        <TryIt title="Stop at 4" hint="The table ends when break runs, not with a FALSE check.">
          <TraceQuiz id="bc-q" lines={Q} loopLine={4} watch={['i', 's']} task="Fill i, s and T/F at every check." />
        </TryIt>
      </Section>

      <Section eyebrow="Guided practice" title="Complete the program">
        <FillBlanks
          id="break-continue"
          task={<>Print 1 to 10, skip 5, and stop completely after 8.</>}
          lines={[
            ['for (int i = 1; i <= 10; i++) {'],
            ['    if (i == 5) ', { id: 'b1', options: ['continue', 'break', 'return', 'exit'], answer: 'continue', hint: 'Skip just this one.' }, ';'],
            ['    printf("%d ", i);'],
            ['    if (i == 8) ', { id: 'b2', options: ['break', 'continue', 'i++', 'else'], answer: 'break', hint: 'Stop the loop.' }, ';'],
            ['}'],
          ]}
          output={'1 2 3 4 6 7 8 '}
        />
      </Section>

      <Section eyebrow="Think like the computer" title="Predict the output">
        <PredictOutput id="break-continue" levels={PREDICT} />
      </Section>

      <Section eyebrow="Debugging" title="Bug hunt">
        <BugHunt id="break-continue" bugs={BUGS} />
      </Section>

      <Section eyebrow="Remember it" title="Flashcards">
        <FlashCards id="break-continue" cards={FLASH} />
      </Section>

      <Section eyebrow="Revise in 30 seconds" title="Cheat sheet and common doubts">
        <CheatSheet
          title="break and continue"
          rows={[
            { left: <code>break;</code>, right: 'Leave the loop (or switch) now' },
            { left: <code>continue;</code>, right: 'Skip to the next round' },
            { left: 'for + continue', right: 'i++ still runs' },
            { left: 'while + continue', right: 'Update below is skipped (careful)' },
            { left: <code>while (1)</code>, right: 'Needs a break inside' },
            { left: 'Nested loops', right: 'break leaves only the innermost loop' },
          ]}
          trick={
            <>
              <b>break = "I'm done". continue = "next please".</b>
            </>
          }
        />
        <Doubts
          items={[
            { q: 'Does break leave all loops?', a: <p>No, only the innermost loop it is in. You'll see this in the nested loops lesson.</p> },
            { q: 'Is break in switch the same break?', a: <p>Same keyword, same idea: leave the nearest switch or loop.</p> },
            { q: 'Should I avoid break and continue?', a: <p>Use them when they make the code simpler. A search with break is cleaner than an extra flag variable.</p> },
          ]}
        />
      </Section>

      <Quiz
        onComplete={complete}
        questions={[
          { q: 'for (i=1;i<=5;i++){ if(i==4) break; printf("%d",i); } prints:', options: ['1234', '123', '1235', '12345'], answer: 1, explain: 'Stops at 4 before printing.' },
          { q: 'for (i=1;i<=5;i++){ if(i==4) continue; printf("%d",i); } prints:', options: ['123', '1235', '12345', '45'], answer: 1, explain: 'Only 4 is skipped.' },
          { q: 'What ends a while (1) loop?', options: ['Nothing', 'A break inside it', 'continue', 'The closing brace'], answer: 1, explain: 'The condition is always true.' },
          { q: 'In a for loop, after continue, what runs next?', options: ['The body again', 'The update, then the check', 'The line after the loop', 'Nothing'], answer: 1, explain: 'continue → update → check.' },
        ]}
      />
    </>
  );
}
