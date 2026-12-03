import { Callout, Quiz, Section, TryIt } from '@/components/learn/LessonKit';
import { CheatSheet, Doubts, FillBlanks, Formula, StoryMode, type StoryPanel } from '@/components/learn/EasyKit';
import { BugHunt, FlashCards, PredictOutput, type Bug, type Flashcard, type PredictLevel } from '@/components/learn/ExtraKit';
import { SearchScene } from '@/components/learn/ArrayScenes';
import { ProgramRunner } from '@/components/learn/ProgramRunner';
import { TraceQuiz, TraceTable } from '@/components/learn/TraceTable';
import type { LessonContentProps } from '../../LessonPage';

const STORY: StoryPanel[] = [
  {
    mood: 'talk',
    title: 'Is my roll number on the list?',
    text: (
      <>
        The exam hall list has 60 roll numbers. You check them <b>one by one from the top</b> until you see yours. That is <b>linear search</b>.
      </>
    ),
  },
  {
    mood: 'work',
    title: 'Try it: search the boxes',
    text: <>Pick a number to find. Watch each comparison. Try 99, which is not in the array.</>,
    visual: <SearchScene />,
  },
  {
    mood: 'think',
    title: 'Found? Stop with break',
    text: (
      <>
        Once you find it, there's no reason to keep looking. Save the position, set <b>found = 1</b>, and <b>break</b>.
      </>
    ),
  },
  {
    mood: 'sad',
    title: '"Not found" goes AFTER the loop',
    text: (
      <>
        A classic mistake: printing "not found" inside the loop every time a box doesn't match. You only know it's missing after checking{' '}
        <b>every</b> box.
      </>
    ),
  },
  {
    mood: 'happy',
    title: 'Counting is searching without break',
    text: <>To count how many times a value appears, don't break. Just count++ every time a box matches.</>,
  },
  {
    mood: 'celebrate',
    title: 'Search is everywhere',
    text: <>Finding a contact, a product, a seat number. Every search bar starts with this idea.</>,
  },
];

const SEARCH = [
  '#include <stdio.h>',
  '',
  'int main() {',
  '    int a[6] = {23, 8, 42, 15, 42, 4};',
  '    int key, pos = -1;',
  '    printf("Find: ");',
  '    scanf("%d", &key);',
  '    for (int i = 0; i < 6; i++) {',
  '        if (a[i] == key) {',
  '            pos = i;',
  '            break;',
  '        }',
  '    }',
  '    if (pos == -1) printf("%d not found\\n", key);',
  '    else printf("%d found at index %d\\n", key, pos);',
  '    return 0;',
  '}',
];

const COUNT = [
  '#include <stdio.h>',
  '',
  'int main() {',
  '    int a[8] = {3, 7, 3, 1, 3, 9, 7, 3};',
  '    int key = 3, count = 0;',
  '    for (int i = 0; i < 8; i++) {',
  '        if (a[i] == key) {',
  '            count++;',
  '            printf("at %d ", i);',
  '        }',
  '    }',
  '    printf("\\n%d appears %d times\\n", key, count);',
  '    return 0;',
  '}',
];

const LAST = [
  '#include <stdio.h>',
  '',
  'int main() {',
  '    int a[6] = {5, 2, 5, 8, 5, 1};',
  '    int key = 5, last = -1;',
  '    for (int i = 0; i < 6; i++) {',
  '        if (a[i] == key) last = i;',
  '    }',
  '    printf("Last %d is at index %d\\n", key, last);',
  '    return 0;',
  '}',
];

const Q = ['#include <stdio.h>', '', 'int main() {', '    int a[5] = {4, 8, 6, 8, 2};', '    int c = 0;', '    for (int i = 0; i < 5; i++) {', '        if (a[i] == 8) c++;', '    }', '    printf("%d\\n", c);', '    return 0;', '}'];

const PREDICT: PredictLevel[] = [
  { code: ['int a[5] = {9, 4, 7, 4, 2};', 'int p = -1;', 'for (int i = 0; i < 5; i++)', '    if (a[i] == 4) { p = i; break; }', 'printf("%d", p);'], output: '1', explain: 'The first 4 is at index 1; break stops there.' },
  { code: ['int a[5] = {9, 4, 7, 4, 2};', 'int p = -1;', 'for (int i = 0; i < 5; i++)', '    if (a[i] == 4) p = i;', 'printf("%d", p);'], output: '3', explain: 'No break: p keeps updating to the last 4.' },
  { code: ['int a[3] = {1, 2, 3};', 'int p = -1;', 'for (int i = 0; i < 3; i++)', '    if (a[i] == 5) p = i;', 'printf("%d", p);'], output: '-1', explain: 'Never found, so p keeps its starting value.' },
  { code: ['int a[6] = {1, 0, 1, 1, 0, 1};', 'int c = 0;', 'for (int i = 0; i < 6; i++)', '    if (a[i]) c++;', 'printf("%d", c);'], output: '4', explain: 'if (a[i]) is true for non-zero values.' },
];

const BUGS: Bug[] = [
  {
    code: ['for (int i = 0; i < n; i++) {', '    if (a[i] == key) printf("Found");', '    else printf("Not found");', '}'],
    question: 'It prints "Not found" many times. Fix?',
    options: ['Use a flag, and print "not found" after the loop', 'Use else if', 'Use break in else', 'Use while'],
    answer: 0,
    fix: ['int found = 0;', 'for (int i = 0; i < n; i++)', '    if (a[i] == key) { found = 1; break; }', 'if (found) printf("Found");', 'else printf("Not found");'],
    explain: 'One mismatch does not mean "missing". Decide after checking every box.',
  },
  {
    code: ['int pos;', 'for (…) if (a[i] == key) { pos = i; break; }', 'printf("found at %d", pos);'],
    question: 'For a missing key it prints a random position. Why?',
    options: ['pos must start at -1 and be checked', 'Use pos = 0', 'break is wrong', 'Use ='],
    answer: 0,
    fix: ['int pos = -1;', 'for (…) if (a[i] == key) { pos = i; break; }', 'if (pos == -1) printf("not found");'],
    explain: '-1 is a safe "not found" value because no index is negative.',
  },
  {
    code: ['if (a[i] = key) { pos = i; break; }'],
    options: ['= assigns; use == to compare', 'Missing &', 'Use !=', 'Nothing wrong'],
    answer: 0,
    fix: ['if (a[i] == key) { pos = i; break; }'],
    explain: 'a[i] = key overwrites the box, and is "true" whenever key is not 0.',
  },
];

const FLASH: Flashcard[] = [
  { front: 'What is linear search?', back: 'Check boxes one by one from the start' },
  { front: 'Why break when found?', back: 'No need to check the rest' },
  { front: 'Good "not found" value for pos?', back: '-1 (no real index is negative)' },
  { front: 'Where does "not found" print?', back: 'After the loop' },
  { front: 'Count occurrences?', back: 'No break; count++ on each match' },
  { front: 'Last occurrence?', back: 'No break; keep updating pos = i' },
  { front: 'Worst case comparisons for n boxes?', back: 'n (when it is last or missing)' },
];

export function Searching({ complete }: LessonContentProps) {
  return (
    <>
      <Section eyebrow="Start here" title="The easy version first">
        <StoryMode id="searching" panels={STORY} />
        <Formula
          label="Linear search"
          code="pos = -1;  for (…) if (a[i] == key) { pos = i; break; }"
          parts={[
            { text: 'pos = -1', explain: 'means "not found yet"', color: '#7cb7ff' },
            { text: 'a[i] == key', explain: 'does this box match?', color: '#ffd98f' },
            { text: 'break', explain: 'stop at the first match', color: '#ff9e6b' },
          ]}
        />
      </Section>

      <Section eyebrow="Play with it" title="Search step by step">
        <TryIt title="Linear search" hint="Pick 42: it appears twice, but the search stops at the first one.">
          <SearchScene />
        </TryIt>
      </Section>

      <Section eyebrow="Program 1" title="Find a number">
        <ProgramRunner
          id="arr-search"
          file="search.c"
          goal="Search for a number typed by the user."
          lines={SEARCH}
          input={'15\n'}
          inputPresets={[
            { label: 'Find 15', value: '15\n' },
            { label: 'Find 23 (first)', value: '23\n' },
            { label: 'Find 42 (twice)', value: '42\n' },
            { label: 'Find 99 (missing)', value: '99\n' },
          ]}
        />
        <TraceTable id="arr-search" lines={SEARCH} loopLine={7} watch={['i', 'key', 'pos']} input={'15\n'} note="The table stops at round 4: break ended the search." />
      </Section>

      <Section eyebrow="Program 2" title="Count and list every match">
        <ProgramRunner id="arr-count" file="count.c" goal="How many times does 3 appear, and where?" lines={COUNT} />
        <TraceTable id="arr-count" lines={COUNT} loopLine={5} watch={['i', 'count']} />
      </Section>

      <Section eyebrow="Program 3" title="The last match">
        <ProgramRunner id="arr-last" file="last.c" goal="Find the LAST position of 5." lines={LAST} />
        <Callout kind="tip">No break here: every match overwrites last, so the final value is the last match.</Callout>
      </Section>

      <Section eyebrow="Your turn" title="Trace it yourself">
        <TryIt title="Count the 8s" hint="c grows only when a[i] == 8.">
          <TraceQuiz id="arr-searchq" lines={Q} loopLine={5} watch={['i', 'c']} task="Fill i, c and T/F at every check." />
        </TryIt>
      </Section>

      <Section eyebrow="Guided practice" title="Complete the program">
        <FillBlanks
          id="searching"
          task={<>Search for key and report whether it was found.</>}
          lines={[
            ['int found = ', { id: 'f1', options: ['0', '1', '-1', 'key'], answer: '0', hint: 'Not found yet.' }, ';'],
            ['for (int i = 0; i < n; i++) {'],
            ['    if (a[i] ', { id: 'f2', options: ['==', '=', '!=', '>'], answer: '==', hint: 'Compare, do not assign.' }, ' key) {'],
            ['        found = 1;'],
            ['        ', { id: 'f3', options: ['break', 'continue', 'return', 'i++'], answer: 'break', hint: 'Stop searching.' }, ';'],
            ['    }'],
            ['}'],
            ['if (found) printf("Yes"); else printf("No");'],
          ]}
          output={'(a = 4 8 2, key = 8)  →  Yes'}
        />
      </Section>

      <Section eyebrow="Think like the computer" title="Predict the output">
        <PredictOutput id="searching" levels={PREDICT} />
      </Section>

      <Section eyebrow="Debugging" title="Bug hunt">
        <BugHunt id="searching" bugs={BUGS} />
      </Section>

      <Section eyebrow="Remember it" title="Flashcards">
        <FlashCards id="searching" cards={FLASH} />
      </Section>

      <Section eyebrow="Revise in 30 seconds" title="Cheat sheet and common doubts">
        <CheatSheet
          title="Searching"
          rows={[
            { left: 'First match', right: 'pos = i; break;' },
            { left: 'Last match', right: 'pos = i; (no break)' },
            { left: 'Count', right: 'count++; (no break)' },
            { left: 'Start value', right: 'pos = -1 or found = 0' },
            { left: 'Not found', right: 'Check after the loop' },
            { left: 'Compare', right: '== (never =)' },
          ]}
          trick={
            <>
              <b>"Decide after the loop".</b> Inside the loop you only collect evidence.
            </>
          }
        />
        <Doubts
          items={[
            { q: 'Is there a faster search?', a: <p>Yes, binary search: if the array is sorted, check the middle and throw away half each time. You'll meet it after sorting.</p> },
            { q: 'Can I search for a float?', a: <p>Comparing floats with == is risky because of tiny rounding errors. Use a small range: <code>fabs(a[i] - key) &lt; 0.001</code>.</p> },
            { q: 'Why -1 and not 0 for "not found"?', a: <p>0 is a real index (the first box), so it can't mean "missing".</p> },
          ]}
        />
      </Section>

      <Quiz
        onComplete={complete}
        questions={[
          { q: 'a = {6, 3, 6, 9}. First position of 6?', options: ['0', '2', '1', '-1'], answer: 0, explain: 'Index 0.' },
          { q: 'Where should "not found" be printed?', options: ['In the else inside the loop', 'After the loop, using a flag', 'Before the loop', 'Never'], answer: 1, explain: 'Only after checking every box.' },
          { q: 'To count matches you should…', options: ['break at the first match', 'not break; count++ on every match', 'use pos = -1', 'sort first'], answer: 1, explain: 'Keep going to the end.' },
          { q: 'n = 50 and the key is missing. Comparisons?', options: ['1', '25', '50', '51'], answer: 2, explain: 'Every box is checked.' },
        ]}
      />
    </>
  );
}
