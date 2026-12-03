import { Callout, Quiz, Section, TryIt } from '@/components/learn/LessonKit';
import { CheatSheet, Doubts, FillBlanks, Formula, StoryMode, type StoryPanel } from '@/components/learn/EasyKit';
import { BugHunt, FlashCards, PredictOutput, type Bug, type Flashcard, type PredictLevel } from '@/components/learn/ExtraKit';
import { ReverseScene } from '@/components/learn/ArrayScenes';
import { ProgramRunner } from '@/components/learn/ProgramRunner';
import { TraceTable } from '@/components/learn/TraceTable';
import type { LessonContentProps } from '../../LessonPage';

const STORY: StoryPanel[] = [
  {
    mood: 'talk',
    title: 'Four programs every lab asks for',
    text: (
      <>
        <b>Reverse</b> an array, <b>copy</b> it, <b>count</b> even and odd numbers, and find the <b>second largest</b>. Each one is a small twist on loops you
        already know.
      </>
    ),
  },
  {
    mood: 'work',
    title: 'Try it: reverse with two pointers',
    text: (
      <>
        i starts at the left, j at the right. Swap a[i] and a[j], then move them towards each other. Stop when they meet.
      </>
    ),
    visual: <ReverseScene />,
  },
  {
    mood: 'think',
    title: 'Swapping needs a helper',
    text: (
      <>
        To swap two boxes you need a third: <b>t = a[i]; a[i] = a[j]; a[j] = t;</b> Just like swapping two glasses of juice needs an empty glass.
      </>
    ),
  },
  {
    mood: 'sad',
    title: 'b = a does not copy',
    text: (
      <>
        You cannot copy an array with =. Copy box by box: <b>b[i] = a[i]</b> in a loop.
      </>
    ),
  },
  {
    mood: 'happy',
    title: 'Second largest: keep two places',
    text: (
      <>
        Keep <b>first</b> and <b>second</b>. A new biggest pushes the old first down to second. A number between them only replaces second.
      </>
    ),
  },
  {
    mood: 'celebrate',
    title: 'Mix and match',
    text: <>These small patterns combine into bigger programs. Learn them well and most lab questions become easy.</>,
  },
];

const REVERSE = [
  '#include <stdio.h>',
  '',
  'int main() {',
  '    int a[6] = {1, 2, 3, 4, 5, 6};',
  '    int i = 0, j = 5, t;',
  '    while (i < j) {',
  '        t = a[i];',
  '        a[i] = a[j];',
  '        a[j] = t;',
  '        i++;',
  '        j--;',
  '    }',
  '    for (int k = 0; k < 6; k++) printf("%d ", a[k]);',
  '    printf("\\n");',
  '    return 0;',
  '}',
];

const COPY = [
  '#include <stdio.h>',
  '',
  'int main() {',
  '    int a[5] = {10, 20, 30, 40, 50};',
  '    int b[5], r[5];',
  '    for (int i = 0; i < 5; i++) {',
  '        b[i] = a[i];',
  '        r[i] = a[4 - i];',
  '    }',
  '    printf("copy: %d %d ... %d\\n", b[0], b[1], b[4]);',
  '    printf("reversed copy: %d %d ... %d\\n", r[0], r[1], r[4]);',
  '    return 0;',
  '}',
];

const EVENODD = [
  '#include <stdio.h>',
  '',
  'int main() {',
  '    int a[8], even = 0, odd = 0;',
  '    for (int i = 0; i < 8; i++) {',
  '        scanf("%d", &a[i]);',
  '        if (a[i] % 2 == 0) even++;',
  '        else odd++;',
  '    }',
  '    printf("Even: %d, Odd: %d\\n", even, odd);',
  '    return 0;',
  '}',
];

const SECOND = [
  '#include <stdio.h>',
  '',
  'int main() {',
  '    int a[6] = {12, 35, 1, 10, 34, 35};',
  '    int first = a[0] > a[1] ? a[0] : a[1];',
  '    int second = a[0] > a[1] ? a[1] : a[0];',
  '    for (int i = 2; i < 6; i++) {',
  '        if (a[i] > first) {',
  '            second = first;',
  '            first = a[i];',
  '        } else if (a[i] > second && a[i] != first) {',
  '            second = a[i];',
  '        }',
  '    }',
  '    printf("Largest %d, second largest %d\\n", first, second);',
  '    return 0;',
  '}',
];

const PREDICT: PredictLevel[] = [
  { code: ['int a[4] = {1, 2, 3, 4};', 'int t = a[0]; a[0] = a[3]; a[3] = t;', 'printf("%d %d", a[0], a[3]);'], output: '4 1', explain: 'A swap of the first and last box.' },
  { code: ['int a[3] = {7, 8, 9}, b[3];', 'for (int i = 0; i < 3; i++) b[i] = a[2 - i];', 'printf("%d %d %d", b[0], b[1], b[2]);'], output: '9 8 7', explain: 'b[i] takes from the opposite end.' },
  { code: ['int a[5] = {3, 6, 9, 12, 15};', 'int e = 0;', 'for (int i = 0; i < 5; i++) if (a[i] % 2 == 0) e++;', 'printf("%d", e);'], output: '2', explain: '6 and 12.' },
  { code: ['int a[5] = {1, 2, 3, 4, 5};', 'int i = 0, j = 4, t;', 'while (i < j) { t = a[i]; a[i] = a[j]; a[j] = t; i++; j--; }', 'printf("%d", a[2]);'], output: '3', explain: 'The middle box never moves in an odd-length array.' },
];

const BUGS: Bug[] = [
  {
    code: ['a[i] = a[j];', 'a[j] = a[i];'],
    question: 'Both boxes end up with the same value. Why?',
    options: ['a[i] is overwritten before it is saved; use a temp', 'Use ==', 'Swap the lines', 'Use a loop'],
    answer: 0,
    fix: ['t = a[i];', 'a[i] = a[j];', 'a[j] = t;'],
    explain: 'The old a[i] is lost on the first line. Save it in t first.',
  },
  {
    code: ['int i = 0, j = n - 1;', 'while (i < n) {', '    swap a[i] and a[j];', '    i++; j--;', '}'],
    question: 'The array comes out unchanged! Why?',
    options: ['It swaps every pair twice; stop when i < j fails', 'Use i <= n', 'j must start at n', 'Use for'],
    answer: 0,
    fix: ['while (i < j) {', '    swap a[i] and a[j];', '    i++; j--;', '}'],
    explain: 'After the middle, it swaps the pairs back. Stop when the pointers meet.',
  },
  {
    code: ['int a[5] = {1, 2, 3, 4, 5}, b[5];', 'b = a;'],
    options: ['Arrays cannot be copied with =; use a loop', 'Use b == a', 'Use &b = a', 'Nothing wrong'],
    answer: 0,
    fix: ['for (int i = 0; i < 5; i++)', '    b[i] = a[i];'],
    explain: 'Copy box by box.',
  },
];

const FLASH: Flashcard[] = [
  { front: 'Swap two boxes?', back: <code>t = a[i]; a[i] = a[j]; a[j] = t;</code> },
  { front: 'Reverse in place: loop condition?', back: <code>while (i &lt; j)</code> },
  { front: 'Swaps needed to reverse n boxes?', back: 'n / 2' },
  { front: 'Copy an array?', back: <code>for … b[i] = a[i];</code> },
  { front: 'Reversed copy?', back: <code>b[i] = a[n - 1 - i];</code> },
  { front: 'Even test?', back: <code>a[i] % 2 == 0</code> },
  { front: 'New biggest in second-largest?', back: 'second = first; first = a[i];' },
];

export function ArrayPrograms({ complete }: LessonContentProps) {
  return (
    <>
      <Section eyebrow="Start here" title="The easy version first">
        <StoryMode id="array-programs" panels={STORY} />
        <Formula
          label="Swap"
          code="t = a[i];  a[i] = a[j];  a[j] = t;"
          parts={[
            { text: 't = a[i]', explain: 'save the first', color: '#7cb7ff' },
            { text: 'a[i] = a[j]', explain: 'overwrite it', color: '#ffd98f' },
            { text: 'a[j] = t', explain: 'put the saved one back', color: '#8fe3b4' },
          ]}
        />
      </Section>

      <Section eyebrow="Program 1" title="Reverse in place">
        <TryIt title="Two-pointer reverse" hint="Try n = 5: the middle box stays where it is.">
          <ReverseScene />
        </TryIt>
        <ProgramRunner id="arr-reverse" file="reverse.c" goal="Reverse 1 … 6 without a second array." lines={REVERSE} />
        <TraceTable id="arr-reverse" lines={REVERSE} loopLine={5} watch={['i', 'j', 'a']} note="3 swaps for 6 boxes. When i = 3 and j = 2, i < j is false: done." />
      </Section>

      <Section eyebrow="Program 2" title="Copy, and copy reversed">
        <ProgramRunner id="arr-copy" file="copy.c" goal="Make a copy and a reversed copy of a." lines={COPY} />
        <TraceTable id="arr-copy" lines={COPY} loopLine={5} watch={['i', 'b', 'r']} />
      </Section>

      <Section eyebrow="Program 3" title="Count even and odd">
        <ProgramRunner
          id="arr-evenodd"
          file="evenodd.c"
          goal="Read 8 numbers and count the even and odd ones."
          lines={EVENODD}
          input={'4 7 10 13 2 9 6 1\n'}
          inputPresets={[
            { label: '4 7 10 13 2 9 6 1', value: '4 7 10 13 2 9 6 1\n' },
            { label: 'All even', value: '2 4 6 8 10 12 14 16\n' },
            { label: 'With 0 and negatives', value: '0 -3 -4 5 0 7 -8 1\n' },
          ]}
        />
        <Callout kind="remember">-4 % 2 is 0 and -3 % 2 is -1, so the "== 0" test works for negatives too.</Callout>
      </Section>

      <Section eyebrow="Program 4" title="Second largest">
        <ProgramRunner id="arr-second" file="second.c" goal="Find the largest and the second largest (35 appears twice)." lines={SECOND} />
        <TraceTable id="arr-second" lines={SECOND} loopLine={6} watch={['i', 'first', 'second']} note="When the second 35 arrives, a[i] != first stops it from becoming second." />
      </Section>

      <Section eyebrow="Guided practice" title="Complete the program">
        <FillBlanks
          id="array-programs"
          task={<>Reverse a of size n in place.</>}
          lines={[
            ['int i = 0, j = ', { id: 'p1', options: ['n - 1', 'n', '0', 'n + 1'], answer: 'n - 1', hint: 'j starts at the last index.' }, ', t;'],
            ['while (', { id: 'p2', options: ['i < j', 'i < n', 'j > 0', 'i != n'], answer: 'i < j', hint: 'Stop when they meet.' }, ') {'],
            ['    t = a[i]; a[i] = a[j]; a[j] = ', { id: 'p3', options: ['t', 'a[i]', 'a[j]', 'i'], answer: 't', hint: 'The saved value.' }, ';'],
            ['    i++; j--;'],
            ['}'],
          ]}
          output={'(a = 1 2 3 4)  →  4 3 2 1'}
        />
      </Section>

      <Section eyebrow="Think like the computer" title="Predict the output">
        <PredictOutput id="array-programs" levels={PREDICT} />
      </Section>

      <Section eyebrow="Debugging" title="Bug hunt">
        <BugHunt id="array-programs" bugs={BUGS} />
      </Section>

      <Section eyebrow="Remember it" title="Flashcards">
        <FlashCards id="array-programs" cards={FLASH} />
      </Section>

      <Section eyebrow="Revise in 30 seconds" title="Cheat sheet and common doubts">
        <CheatSheet
          title="Array programs"
          rows={[
            { left: 'Reverse', right: 'i = 0, j = n − 1, swap while i < j' },
            { left: 'Copy', right: 'b[i] = a[i]' },
            { left: 'Reversed copy', right: 'b[i] = a[n − 1 − i]' },
            { left: 'Even / odd', right: 'a[i] % 2 == 0' },
            { left: 'Second largest', right: 'first and second; new max pushes first down' },
            { left: 'Swap', right: 'Always use a temp' },
          ]}
          trick={
            <>
              <b>"Save, overwrite, restore"</b> is every swap.
            </>
          }
        />
        <Doubts
          items={[
            { q: 'Can I reverse with a for loop?', a: <p>Yes: <code>for (i = 0; i &lt; n / 2; i++)</code> and swap a[i] with a[n − 1 − i].</p> },
            { q: 'Why check a[i] != first for the second largest?', a: <p>Without it, a duplicate of the largest (35, 35) would also be counted as the second largest.</p> },
            { q: 'What if all numbers are equal?', a: <p>Then there is no second largest. A full program should check that and print a message.</p> },
          ]}
        />
      </Section>

      <Quiz
        onComplete={complete}
        questions={[
          { q: 'Reversing 7 boxes needs how many swaps?', options: ['7', '3', '6', '4'], answer: 1, explain: '7 / 2 = 3; the middle box stays.' },
          { q: 'Which copies a into b?', options: ['b = a;', 'for … b[i] = a[i];', 'b[] = a[];', 'copy(a, b);'], answer: 1, explain: 'Box by box.' },
          { q: 'a = {5, 9, 2, 9, 7}. Second largest (distinct)?', options: ['9', '7', '5', '2'], answer: 1, explain: '9 is largest; 7 is next.' },
          { q: 'Why do we need t in a swap?', options: ['Speed', 'To keep the value that gets overwritten first', 'C requires it', 'For printf'], answer: 1, explain: 'Otherwise one value is lost.' },
        ]}
      />
    </>
  );
}
