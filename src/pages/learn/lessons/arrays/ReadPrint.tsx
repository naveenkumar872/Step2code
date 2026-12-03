import { Callout, Quiz, Section, TryIt } from '@/components/learn/LessonKit';
import { CheatSheet, Doubts, FillBlanks, Formula, StoryMode, type StoryPanel } from '@/components/learn/EasyKit';
import { BugHunt, FlashCards, PredictOutput, type Bug, type Flashcard, type PredictLevel } from '@/components/learn/ExtraKit';
import { FillScene } from '@/components/learn/ArrayScenes';
import { ProgramRunner } from '@/components/learn/ProgramRunner';
import { TraceTable } from '@/components/learn/TraceTable';
import type { LessonContentProps } from '../../LessonPage';

const STORY: StoryPanel[] = [
  {
    mood: 'talk',
    title: 'One scanf, many boxes',
    text: (
      <>
        To read 5 numbers, you don't write 5 scanf lines. You write <b>one</b> scanf inside a loop: <b>scanf("%d", &amp;a[i]);</b> Each round, i points to
        the next box.
      </>
    ),
  },
  {
    mood: 'work',
    title: 'Try it: watch the boxes fill',
    text: <>The user types 5 numbers. Each round of the loop takes the next number and drops it into a[i].</>,
    visual: <FillScene />,
  },
  {
    mood: 'think',
    title: 'Don\'t forget the &',
    text: (
      <>
        scanf needs the <b>address</b> of the box: <b>&amp;a[i]</b>. It's the same rule as &amp;x for normal variables, because a[i] is just one box.
      </>
    ),
  },
  {
    mood: 'happy',
    title: 'Ask "how many?" first',
    text: (
      <>
        Make the array big (say 100 boxes), ask the user for <b>n</b>, then loop <b>i = 0; i &lt; n</b>. Only the first n boxes are used.
      </>
    ),
  },
  {
    mood: 'sad',
    title: 'printf cannot print a whole array',
    text: <>There is no %d for "all of a". Printing also needs a loop: printf("%d ", a[i]) one box at a time.</>,
  },
  {
    mood: 'celebrate',
    title: 'The two loops of every array program',
    text: <>Almost every array program starts with an input loop and ends with an output loop. Learn this shape by heart.</>,
  },
];

const READ = [
  '#include <stdio.h>',
  '',
  'int main() {',
  '    int a[10], n;',
  '    printf("How many numbers? ");',
  '    scanf("%d", &n);',
  '    for (int i = 0; i < n; i++) {',
  '        scanf("%d", &a[i]);',
  '    }',
  '    printf("You entered: ");',
  '    for (int i = 0; i < n; i++) {',
  '        printf("%d ", a[i]);',
  '    }',
  '    printf("\\n");',
  '    return 0;',
  '}',
];

const BACKWARDS = [
  '#include <stdio.h>',
  '',
  'int main() {',
  '    int a[5];',
  '    for (int i = 0; i < 5; i++) {',
  '        scanf("%d", &a[i]);',
  '    }',
  '    for (int i = 4; i >= 0; i--) {',
  '        printf("%d ", a[i]);',
  '    }',
  '    printf("\\n");',
  '    return 0;',
  '}',
];

const MARKS = [
  '#include <stdio.h>',
  '',
  'int main() {',
  '    float m[3];',
  '    for (int i = 0; i < 3; i++) {',
  '        printf("Marks of student %d: ", i + 1);',
  '        scanf("%f", &m[i]);',
  '    }',
  '    for (int i = 0; i < 3; i++) {',
  '        printf("Student %d: %.1f\\n", i + 1, m[i]);',
  '    }',
  '    return 0;',
  '}',
];

const PREDICT: PredictLevel[] = [
  { code: ['// input: 4 9 2', 'int a[3];', 'for (int i = 0; i < 3; i++) scanf("%d", &a[i]);', 'printf("%d", a[1]);'], output: '9', explain: 'The 2nd number typed goes into a[1].' },
  { code: ['int a[4] = {3, 6, 9, 12};', 'for (int i = 0; i < 4; i += 2)', '    printf("%d ", a[i]);'], output: '3 9 ', explain: 'i = 0, 2: every second box.' },
  { code: ['int a[4] = {3, 6, 9, 12};', 'for (int i = 3; i >= 0; i--)', '    printf("%d ", a[i]);'], output: '12 9 6 3 ', explain: 'Printing from the last index down.' },
  { code: ['int a[5] = {1, 2, 3, 4, 5};', 'for (int i = 0; i < 5; i++)', '    printf("%d%s", a[i], i < 4 ? ", " : "\\n");'], output: '1, 2, 3, 4, 5\n', explain: 'A comma after every box except the last.' },
];

const BUGS: Bug[] = [
  {
    code: ['for (int i = 0; i < n; i++)', '    scanf("%d", a[i]);'],
    options: ['Missing &: use &a[i]', 'Use %f', 'Use i <= n', 'a must be a pointer'],
    answer: 0,
    fix: ['for (int i = 0; i < n; i++)', '    scanf("%d", &a[i]);'],
    explain: 'scanf needs the address of each box.',
  },
  {
    code: ['int a[5];', 'for (int i = 0; i <= 5; i++)', '    scanf("%d", &a[i]);'],
    question: 'This reads 6 numbers into a 5-box array. Fix?',
    options: ['Use i < 5', 'Use i <= 4 or i < 5 (both fine)', 'Make the array a[4]', 'Start at i = 1'],
    answer: 1,
    fix: ['for (int i = 0; i < 5; i++)', '    scanf("%d", &a[i]);'],
    explain: 'i = 5 writes outside the array. i < 5 and i <= 4 both stop in time.',
  },
  {
    code: ['int a[5], n;', 'for (int i = 0; i < n; i++)', '    scanf("%d", &a[i]);', 'scanf("%d", &n);'],
    question: 'Nothing sensible is read. Why?',
    options: ['n is used before it is read', 'Use while', 'Missing &', 'a is too small'],
    answer: 0,
    fix: ['int a[5], n;', 'scanf("%d", &n);', 'for (int i = 0; i < n; i++)', '    scanf("%d", &a[i]);'],
    explain: 'n holds garbage until scanf fills it. Read n first.',
  },
];

const FLASH: Flashcard[] = [
  { front: 'Read n numbers into a?', back: <code>for (i = 0; i &lt; n; i++) scanf("%d", &amp;a[i]);</code> },
  { front: 'Print the array?', back: <code>for (i = 0; i &lt; n; i++) printf("%d ", a[i]);</code> },
  { front: 'Print it backwards?', back: <code>for (i = n - 1; i &gt;= 0; i--)</code> },
  { front: 'Why &a[i]?', back: 'scanf needs the address of the box' },
  { front: 'Unknown count?', back: 'Make a big array (e.g. 100), read n, use the first n boxes' },
  { front: 'Can printf print all of a with one %d?', back: 'No, loop over the boxes' },
];

export function ReadPrint({ complete }: LessonContentProps) {
  return (
    <>
      <Section eyebrow="Start here" title="The easy version first">
        <StoryMode id="read-print" panels={STORY} />
        <Formula
          label="The two loops"
          code='for (i = 0; i < n; i++) scanf("%d", &a[i]);'
          parts={[
            { text: 'i = 0; i < n', explain: 'boxes 0 to n − 1', color: '#7cb7ff' },
            { text: 'scanf / printf', explain: 'one box per round', color: '#8fe3b4' },
            { text: '&a[i]', explain: 'address of box i', color: '#ffd98f' },
          ]}
        />
      </Section>

      <Section eyebrow="See it in a real program" title="Read n numbers, print them back">
        <ProgramRunner
          id="arr-read"
          file="read.c"
          goal="Ask how many, read them into an array, print them."
          lines={READ}
          input={'4\n12 7 25 3\n'}
          inputPresets={[
            { label: '4 numbers', value: '4\n12 7 25 3\n' },
            { label: '2 numbers', value: '2\n100 200\n' },
            { label: '6 numbers', value: '6\n1 1 2 3 5 8\n' },
          ]}
        />
      </Section>

      <Section eyebrow="Trace it" title="Watch the array fill, round by round">
        <TraceTable id="arr-read" lines={READ} loopLine={6} watch={['i', 'a']} input={'4\n12 7 25 3\n'} note="Only the first n = 4 boxes are used. The other 6 stay ? (garbage), and that's fine: we never read them." />
      </Section>

      <Section eyebrow="Play with it" title="One loop, many inputs">
        <TryIt title="Filling machine" hint="Watch how the typed numbers are crossed out as each box takes one.">
          <FillScene />
        </TryIt>
      </Section>

      <Section eyebrow="Variation" title="Print in reverse order">
        <ProgramRunner
          id="arr-backwards"
          file="backwards.c"
          goal="Read 5 numbers and print them last-to-first."
          lines={BACKWARDS}
          input={'10 20 30 40 50\n'}
          inputPresets={[
            { label: '10 … 50', value: '10 20 30 40 50\n' },
            { label: '5 3 8 1 9', value: '5 3 8 1 9\n' },
          ]}
        />
        <TraceTable id="arr-backwards" lines={BACKWARDS} loopLine={7} watch={['i']} input={'10 20 30 40 50\n'} note="The second loop counts DOWN from 4 to 0." />
      </Section>

      <Section eyebrow="Real life" title="Marks of 3 students (float)">
        <ProgramRunner
          id="arr-fmarks"
          file="fmarks.c"
          goal="Read decimal marks into a float array."
          lines={MARKS}
          input={'78.5 91 66.5\n'}
          inputPresets={[
            { label: '78.5 91 66.5', value: '78.5 91 66.5\n' },
            { label: '35 40 45', value: '35 40 45\n' },
          ]}
        />
        <Callout kind="remember">For a float array use %f in both scanf and printf. The & is still needed.</Callout>
      </Section>

      <Section eyebrow="Guided practice" title="Complete the program">
        <FillBlanks
          id="read-print"
          task={<>Read 3 numbers into a and print them.</>}
          lines={[
            ['int a[3];'],
            ['for (int i = 0; i ', { id: 'r1', options: ['< 3', '<= 3', '< 2', '> 3'], answer: '< 3', hint: 'Boxes 0, 1, 2.' }, '; i++)'],
            ['    scanf("%d", ', { id: 'r2', options: ['&a[i]', 'a[i]', '&a', 'a'], answer: '&a[i]', hint: 'The address of box i.' }, ');'],
            ['for (int i = 0; i < 3; i++)'],
            ['    printf("%d ", ', { id: 'r3', options: ['a[i]', '&a[i]', 'a', 'i'], answer: 'a[i]', hint: 'The value in box i.' }, ');'],
          ]}
          output={'(input 4 5 6)  →  4 5 6 '}
        />
      </Section>

      <Section eyebrow="Think like the computer" title="Predict the output">
        <PredictOutput id="read-print" levels={PREDICT} />
      </Section>

      <Section eyebrow="Debugging" title="Bug hunt">
        <BugHunt id="read-print" bugs={BUGS} />
      </Section>

      <Section eyebrow="Remember it" title="Flashcards">
        <FlashCards id="read-print" cards={FLASH} />
      </Section>

      <Section eyebrow="Revise in 30 seconds" title="Cheat sheet and common doubts">
        <CheatSheet
          title="Input and output"
          rows={[
            { left: 'Read', right: <code>scanf("%d", &amp;a[i]);</code> },
            { left: 'Print', right: <code>printf("%d ", a[i]);</code> },
            { left: 'Loop', right: <code>i = 0; i &lt; n; i++</code> },
            { left: 'Backwards', right: <code>i = n - 1; i &gt;= 0; i--</code> },
            { left: 'Unknown n', right: 'Big array, read n first' },
            { left: 'float array', right: '%f in scanf and printf' },
          ]}
          trick={
            <>
              <b>"Read with &amp;, print without".</b>
            </>
          }
        />
        <Doubts
          items={[
            { q: 'Can the user type all numbers on one line?', a: <p>Yes. scanf skips spaces and newlines, so "12 7 25 3" on one line works the same as one per line.</p> },
            { q: 'What if n is bigger than the array size?', a: <p>Out of bounds! Check it: <code>if (n &gt; 10) {'{'} printf("Too many"); return 0; {'}'}</code></p> },
            { q: 'Can I read and print in the same loop?', a: <p>Yes, but usually you read everything first, then process, then print. It keeps the program clear.</p> },
          ]}
        />
      </Section>

      <Quiz
        onComplete={complete}
        questions={[
          { q: 'Which line reads into box i?', options: ['scanf("%d", a[i]);', 'scanf("%d", &a[i]);', 'scanf("%d", &a);', 'scanf(a[i]);'], answer: 1, explain: 'scanf needs the address.' },
          { q: 'To print a[0] … a[4] backwards, the loop is…', options: ['i = 5; i > 0; i--', 'i = 4; i >= 0; i--', 'i = 0; i < 5; i++', 'i = 4; i > 0; i--'], answer: 1, explain: 'From the last index 4 down to 0.' },
          { q: 'int a[100]; n = 7. Which boxes are used?', options: ['a[1] to a[7]', 'a[0] to a[6]', 'a[0] to a[7]', 'All 100'], answer: 1, explain: 'The first n boxes: 0 to n − 1.' },
          { q: 'Why read n before the loop?', options: ['Style', 'The loop needs n to know when to stop', 'scanf needs it', 'It is not needed'], answer: 1, explain: 'n would be garbage otherwise.' },
        ]}
      />
    </>
  );
}
