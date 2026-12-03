import { Callout, Quiz, Section, TryIt } from '@/components/learn/LessonKit';
import { CheatSheet, Doubts, FillBlanks, Formula, StoryMode, type StoryPanel } from '@/components/learn/EasyKit';
import { BugHunt, FlashCards, PredictOutput, type Bug, type Flashcard, type PredictLevel } from '@/components/learn/ExtraKit';
import { FreqScene } from '@/components/learn/ArrayScenes';
import { ProgramRunner } from '@/components/learn/ProgramRunner';
import { TraceTable } from '@/components/learn/TraceTable';
import type { LessonContentProps } from '../../LessonPage';

const STORY: StoryPanel[] = [
  {
    mood: 'talk',
    title: 'Counting votes',
    text: (
      <>
        Class election: candidates 1 to 5. Each vote slip has a number. The election officer keeps a tally box for each candidate and adds a stroke as
        each slip is read. That tally is a <b>frequency count</b>.
      </>
    ),
  },
  {
    mood: 'work',
    title: 'Try it: a counter box for each value',
    text: (
      <>
        Here the value itself picks the counter: value 2 → <b>count[2]++</b>. One pass through the array fills every tally.
      </>
    ),
    visual: <FreqScene />,
  },
  {
    mood: 'think',
    title: 'When values are big, use two loops',
    text: (
      <>
        Roll numbers like 23104 can't be indexes of a small count array. Then, for each box, an inner loop counts how many boxes have the same value.
      </>
    ),
  },
  {
    mood: 'happy',
    title: 'Duplicates = frequency more than 1',
    text: (
      <>
        Compare every pair (i, j) with j after i. If <b>a[i] == a[j]</b>, you found a duplicate. Each pair is checked exactly once.
      </>
    ),
  },
  {
    mood: 'sad',
    title: 'Don\'t count the same value twice',
    text: <>If 10 appears three times, "10 appears 3 times" should print once, not three times. Skip values you've already seen.</>,
  },
  {
    mood: 'celebrate',
    title: 'Used everywhere',
    text: <>Most-sold item, most common mark, letters in a word, duplicate roll numbers: all frequency problems.</>,
  },
];

const COUNTARR = [
  '#include <stdio.h>',
  '',
  'int main() {',
  '    int a[8] = {2, 3, 2, 5, 3, 2, 1, 5};',
  '    int count[6] = {0};',
  '    for (int i = 0; i < 8; i++) {',
  '        count[a[i]]++;',
  '    }',
  '    for (int v = 0; v < 6; v++) {',
  '        if (count[v] > 0) printf("%d appears %d times\\n", v, count[v]);',
  '    }',
  '    return 0;',
  '}',
];

const NESTED = [
  '#include <stdio.h>',
  '',
  'int main() {',
  '    int a[7] = {10, 20, 10, 30, 20, 10, 40};',
  '    for (int i = 0; i < 7; i++) {',
  '        int seen = 0;',
  '        for (int j = 0; j < i; j++) {',
  '            if (a[j] == a[i]) { seen = 1; break; }',
  '        }',
  '        if (seen) continue;',
  '        int c = 0;',
  '        for (int j = i; j < 7; j++) {',
  '            if (a[j] == a[i]) c++;',
  '        }',
  '        printf("%d -> %d times\\n", a[i], c);',
  '    }',
  '    return 0;',
  '}',
];

const DUP = [
  '#include <stdio.h>',
  '',
  'int main() {',
  '    int a[6] = {4, 9, 2, 7, 9, 1};',
  '    int dup = 0;',
  '    for (int i = 0; i < 6; i++) {',
  '        for (int j = i + 1; j < 6; j++) {',
  '            if (a[i] == a[j]) {',
  '                dup = 1;',
  '                printf("Duplicate %d at %d and %d\\n", a[i], i, j);',
  '            }',
  '        }',
  '    }',
  '    if (!dup) printf("All values are different\\n");',
  '    return 0;',
  '}',
];

const UNIQUE = [
  '#include <stdio.h>',
  '',
  'int main() {',
  '    int a[8] = {1, 2, 2, 3, 1, 4, 3, 5};',
  '    int u[8], k = 0;',
  '    for (int i = 0; i < 8; i++) {',
  '        int found = 0;',
  '        for (int j = 0; j < k; j++) {',
  '            if (u[j] == a[i]) found = 1;',
  '        }',
  '        if (!found) { u[k] = a[i]; k++; }',
  '    }',
  '    for (int i = 0; i < k; i++) printf("%d ", u[i]);',
  '    printf("\\n");',
  '    return 0;',
  '}',
];

const PREDICT: PredictLevel[] = [
  { code: ['int a[5] = {1, 1, 0, 1, 2};', 'int c[3] = {0};', 'for (int i = 0; i < 5; i++) c[a[i]]++;', 'printf("%d %d %d", c[0], c[1], c[2]);'], output: '1 3 1', explain: 'One 0, three 1s, one 2.' },
  { code: ['int a[4] = {5, 5, 5, 5};', 'int d = 0;', 'for (int i = 0; i < 4; i++)', '    for (int j = i + 1; j < 4; j++)', '        if (a[i] == a[j]) d++;', 'printf("%d", d);'], output: '6', explain: 'Every pair matches: 3 + 2 + 1 = 6 pairs.' },
  { code: ['int a[5] = {3, 1, 3, 1, 3};', 'int c = 0;', 'for (int j = 0; j < 5; j++) if (a[j] == a[0]) c++;', 'printf("%d", c);'], output: '3', explain: 'a[0] is 3, which appears 3 times.' },
];

const BUGS: Bug[] = [
  {
    code: ['int count[6];', 'for (i = 0; i < n; i++) count[a[i]]++;'],
    options: ['count must start at 0: int count[6] = {0};', 'Use count[i]++', 'Use a[count]', 'Nothing wrong'],
    answer: 0,
    fix: ['int count[6] = {0};'],
    explain: 'Counters start at 0, or ++ adds to garbage.',
  },
  {
    code: ['int a[4] = {2, 9, 4, 7};', 'int count[6] = {0};', 'for (i = 0; i < 4; i++) count[a[i]]++;'],
    question: 'count[9] is out of bounds! Fix?',
    options: ['count needs size 10 (max value + 1)', 'Use a[i] - 1', 'Use count[i]', 'Sort first'],
    answer: 0,
    fix: ['int count[10] = {0};'],
    explain: 'The biggest value must be a valid index: size = max value + 1.',
  },
  {
    code: ['for (i = 0; i < n; i++)', '    for (j = 0; j < n; j++)', '        if (a[i] == a[j]) printf("dup");'],
    question: 'It says "dup" even when all values differ. Why?',
    options: ['j == i compares a box with itself; start j at i + 1', 'Use !=', 'Use break', 'Use i < j'],
    answer: 0,
    fix: ['for (i = 0; i < n; i++)', '    for (j = i + 1; j < n; j++)', '        if (a[i] == a[j]) printf("dup");'],
    explain: 'Every value equals itself. Only compare with boxes after i.',
  },
];

const FLASH: Flashcard[] = [
  { front: 'Small values: frequency?', back: <code>count[a[i]]++;</code> },
  { front: 'Size of count[]?', back: 'Biggest value + 1' },
  { front: 'Big values: frequency?', back: 'Nested loops: for each i, count matches' },
  { front: 'Duplicate check pairs?', back: <code>j = i + 1; j &lt; n</code> },
  { front: 'Pairs checked for n boxes?', back: 'n × (n − 1) / 2' },
  { front: 'Avoid printing a value twice?', back: 'Skip it if it appeared earlier (seen flag)' },
];

export function Frequency({ complete }: LessonContentProps) {
  return (
    <>
      <Section eyebrow="Start here" title="The easy version first">
        <StoryMode id="frequency" panels={STORY} />
        <Formula
          label="The tally trick"
          code="count[a[i]]++;"
          parts={[
            { text: 'a[i]', explain: 'the value in this box…', color: '#ffd98f' },
            { text: 'count[ … ]', explain: '…picks its own counter', color: '#7cb7ff' },
            { text: '++', explain: 'add one tally', color: '#8fe3b4' },
          ]}
        />
      </Section>

      <Section eyebrow="Play with it" title="Fill the tally bars">
        <TryIt title="Frequency counter" hint="Watch which bar grows: it's the bar for the VALUE, not the position.">
          <FreqScene />
        </TryIt>
      </Section>

      <Section eyebrow="Program 1" title="Frequency with a count array">
        <ProgramRunner id="arr-countarr" file="tally.c" goal="Count how often each value 0–5 appears." lines={COUNTARR} />
        <TraceTable id="arr-countarr" lines={COUNTARR} loopLine={5} watch={['i', 'count']} note="Watch count, not a: each row adds 1 to the box whose number equals a[i]." />
      </Section>

      <Section eyebrow="Program 2" title="Frequency of any values (nested loops)">
        <ProgramRunner id="arr-nested" file="freq.c" goal="Count each value once, even big values like 10, 20, 30." lines={NESTED} />
        <Callout kind="tip">The first inner loop asks "have I seen this value before?". If yes, continue skips it, so each value prints only once.</Callout>
      </Section>

      <Section eyebrow="Program 3" title="Find duplicates">
        <ProgramRunner id="arr-dup" file="dup.c" goal="Report any value that appears twice." lines={DUP} />
        <TraceTable id="arr-dup" lines={DUP} loopLine={6} watch={['i', 'j', 'dup']} note="Each row is one pair (i, j). j always starts after i, so no pair is checked twice." />
      </Section>

      <Section eyebrow="Program 4" title="Remove duplicates">
        <ProgramRunner id="arr-unique" file="unique.c" goal="Copy each value into u only the first time it appears." lines={UNIQUE} />
        <TraceTable id="arr-unique" lines={UNIQUE} loopLine={5} watch={['i', 'k', 'u']} note="k counts how many unique values are in u so far." />
      </Section>

      <Section eyebrow="Guided practice" title="Complete the program">
        <FillBlanks
          id="frequency"
          task={<>Count the marks 0–10 given by 30 students.</>}
          lines={[
            ['int count[', { id: 'q1', options: ['11', '10', '30', '31'], answer: '11', hint: 'Values 0 to 10 need 11 boxes.' }, '] = {0};'],
            ['for (int i = 0; i < 30; i++)'],
            ['    count[', { id: 'q2', options: ['a[i]', 'i', 'count[i]', '0'], answer: 'a[i]', hint: 'The mark picks the counter.' }, ']++;'],
          ]}
          output={'count[7] = how many students got 7'}
        />
      </Section>

      <Section eyebrow="Think like the computer" title="Predict the output">
        <PredictOutput id="frequency" levels={PREDICT} />
      </Section>

      <Section eyebrow="Debugging" title="Bug hunt">
        <BugHunt id="frequency" bugs={BUGS} />
      </Section>

      <Section eyebrow="Remember it" title="Flashcards">
        <FlashCards id="frequency" cards={FLASH} />
      </Section>

      <Section eyebrow="Revise in 30 seconds" title="Cheat sheet and common doubts">
        <CheatSheet
          title="Frequency and duplicates"
          rows={[
            { left: 'Tally', right: <code>count[a[i]]++</code> },
            { left: 'count size', right: 'max value + 1, start {0}' },
            { left: 'Any values', right: 'Nested loops' },
            { left: 'Pairs', right: 'j = i + 1' },
            { left: 'Print once', right: 'Skip if seen before' },
            { left: 'Unique list', right: 'Copy if not already in u' },
          ]}
          trick={
            <>
              <b>"Value → index"</b> is the tally trick. It only works when values are small and not negative.
            </>
          }
        />
        <Doubts
          items={[
            { q: 'Which value appears most?', a: <p>After counting, find the max of count[] and its position. Position = the value.</p> },
            { q: 'Can I count letters in a word?', a: <p>Yes: count[ch − 'a']++ with a count[26] array. You'll do it in the strings module.</p> },
            { q: 'Is the nested-loop method slow?', a: <p>For n values it does about n × n checks. Fine for class-sized data; sorting first is faster for huge data.</p> },
          ]}
        />
      </Section>

      <Quiz
        onComplete={complete}
        questions={[
          { q: 'Values range 0–9. Size of count[]?', options: ['9', '10', '11', 'Any'], answer: 1, explain: 'Max value + 1.' },
          { q: 'count[a[i]]++ with a[i] = 4 increases…', options: ['count[i]', 'count[4]', 'a[4]', 'i'], answer: 1, explain: 'The value picks the counter.' },
          { q: 'Duplicate check inner loop starts at…', options: ['j = 0', 'j = i', 'j = i + 1', 'j = n'], answer: 2, explain: 'Only boxes after i.' },
          { q: '{1, 2, 1, 2, 1} with duplicates removed?', options: ['1 2', '1 2 1', '2 1', '1 1 1'], answer: 0, explain: 'Keep each value the first time.' },
        ]}
      />
    </>
  );
}
