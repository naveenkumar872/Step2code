import { Callout, Quiz, Section, Terminal, TryIt } from '@/components/learn/LessonKit';
import { CheatSheet, Doubts, FillBlanks, Formula, StoryMode, type StoryPanel } from '@/components/learn/EasyKit';
import { BugHunt, FlashCards, PredictOutput, type Bug, type Flashcard, type PredictLevel } from '@/components/learn/ExtraKit';
import { MemoryScene } from '@/components/learn/ArrayScenes';
import { ProgramRunner } from '@/components/learn/ProgramRunner';
import { TraceTable } from '@/components/learn/TraceTable';
import { CodeBlock } from '@/components/ui/CodeBlock';
import type { LessonContentProps } from '../../LessonPage';

const STORY: StoryPanel[] = [
  {
    mood: 'talk',
    title: 'Memory is a long street of houses',
    text: (
      <>
        RAM is like a very long street. Every byte is a house with a <b>number</b> called its <b>address</b>: 1000, 1001, 1002 … Every variable lives at
        some address.
      </>
    ),
  },
  {
    mood: 'work',
    title: 'Try it: an array in memory',
    text: (
      <>
        An int needs <b>4 bytes</b>, so an int array uses 4 houses per box, <b>side by side with no gaps</b>. Change the type and the index and watch the
        addresses.
      </>
    ),
    visual: <MemoryScene />,
  },
  {
    mood: 'think',
    title: 'Why the index starts at 0',
    text: (
      <>
        The index is really the <b>distance from the start</b>. a[0] is 0 boxes from the start, a[3] is 3 boxes away. C finds any box instantly:{' '}
        <b>address = start + index × size</b>.
      </>
    ),
    visual: <div className="mini-code">{'&a[0] = 1000 + 0 × 4 = 1000\n&a[1] = 1000 + 1 × 4 = 1004\n&a[3] = 1000 + 3 × 4 = 1012'}</div>,
  },
  {
    mood: 'happy',
    title: 'sizeof tells you the bytes',
    text: (
      <>
        <b>sizeof(int)</b> is 4. <b>sizeof(a)</b> is the whole array: 5 × 4 = 20. So <b>sizeof(a) / sizeof(a[0])</b> = number of boxes. Handy!
      </>
    ),
  },
  {
    mood: 'sad',
    title: 'Out of bounds = someone else\'s house',
    text: (
      <>
        a[5] in a 5-box array is address 1020: the house <b>after</b> your array. Another variable may live there. Reading it gives nonsense; writing it
        can break your program.
      </>
    ),
  },
  {
    mood: 'celebrate',
    title: 'Fast because it is simple',
    text: <>No searching, just one multiply and one add. That is why a[i] is equally fast for the 1st box or the 1000th.</>,
  },
];

const SIZES = [
  '#include <stdio.h>',
  '',
  'int main() {',
  '    int a[5] = {10, 20, 30, 40, 50};',
  '    printf("One int: %d bytes\\n", sizeof(int));',
  '    printf("One box a[0]: %d bytes\\n", sizeof(a[0]));',
  '    printf("Whole array a: %d bytes\\n", sizeof(a));',
  '    int n = sizeof(a) / sizeof(a[0]);',
  '    printf("Number of boxes: %d\\n", n);',
  '    return 0;',
  '}',
];

const TYPES = [
  '#include <stdio.h>',
  '',
  'int main() {',
  '    char name[6];',
  '    int roll[6];',
  '    double cgpa[6];',
  '    printf("char  array: %d bytes\\n", sizeof(name));',
  '    printf("int   array: %d bytes\\n", sizeof(roll));',
  '    printf("double array: %d bytes\\n", sizeof(cgpa));',
  '    return 0;',
  '}',
];

const OFFSET = [
  '#include <stdio.h>',
  '',
  'int main() {',
  '    int start = 1000;',
  '    for (int i = 0; i < 5; i++) {',
  '        printf("a[%d] lives at %d\\n", i, start + i * sizeof(int));',
  '    }',
  '    return 0;',
  '}',
];

const PREDICT: PredictLevel[] = [
  { code: ['int a[8];', 'printf("%d", sizeof(a));'], output: '32', explain: '8 boxes × 4 bytes.' },
  { code: ['double d[3];', 'printf("%d", sizeof(d));'], output: '24', explain: '3 × 8 bytes.' },
  { code: ['char c[10];', 'printf("%d", sizeof(c));'], output: '10', explain: 'A char is 1 byte.' },
  { code: ['int a[] = {4, 8, 15, 16, 23, 42};', 'printf("%d", sizeof(a) / sizeof(a[0]));'], output: '6', explain: '24 / 4 = 6 boxes.' },
  { code: ['// a starts at 2000, int is 4 bytes', '// address of a[5]?'], output: '2020', explain: '2000 + 5 × 4.' },
];

const BUGS: Bug[] = [
  {
    code: ['int a[5] = {1, 2, 3, 4, 5};', 'int n = sizeof(a);', 'for (int i = 0; i < n; i++)', '    printf("%d ", a[i]);'],
    question: 'Prints 5 numbers, then garbage. Why?',
    options: ['sizeof(a) is 20 bytes, not 5 boxes', 'Use i <= n', 'a must be float', 'Missing &'],
    answer: 0,
    fix: ['int n = sizeof(a) / sizeof(a[0]);'],
    explain: 'sizeof gives BYTES. Divide by the size of one box to get the count.',
  },
  {
    code: ['int a[5];', 'a[5] = 99;   // store in the last box'],
    options: ['The last box is a[4]; a[5] writes outside the array', 'Use a(5)', 'Arrays cannot be changed', 'Nothing wrong'],
    answer: 0,
    fix: ['int a[5];', 'a[4] = 99;'],
    explain: 'a[5] is the memory right after the array. Writing there can silently damage another variable.',
  },
];

const FLASH: Flashcard[] = [
  { front: 'What is an address?', back: 'The number of a byte in memory' },
  { front: 'How are array boxes stored?', back: 'Side by side, with no gaps (contiguous)' },
  { front: 'Address of a[i]?', back: 'start + i × sizeof(type)' },
  { front: 'Why does indexing start at 0?', back: 'The index is the distance from the first box' },
  { front: 'sizeof(int)?', back: '4 bytes (on most computers)' },
  { front: 'Number of boxes from sizeof?', back: <code>sizeof(a) / sizeof(a[0])</code> },
  { front: 'Is a[999] slower than a[0]?', back: 'No. Every box is found with one calculation.' },
];

export function ArrayMemory({ complete }: LessonContentProps) {
  return (
    <>
      <Section eyebrow="Start here" title="The easy version first">
        <StoryMode id="array-memory" panels={STORY} />
        <Formula
          label="Finding any box"
          code="&a[i] = start + i × sizeof(type)"
          parts={[
            { text: 'start', explain: 'address of a[0]', color: '#7cb7ff' },
            { text: 'i', explain: 'how many boxes to skip', color: '#ffd98f' },
            { text: 'sizeof(type)', explain: 'bytes per box', color: '#8fe3b4' },
          ]}
        />
      </Section>

      <Section eyebrow="Play with it" title="Walk along memory">
        <TryIt title="Array memory explorer" hint="Switch to double: each box gets wider and the addresses jump by 8.">
          <MemoryScene />
        </TryIt>
      </Section>

      <Section eyebrow="See it in a real program" title="How big is an array?">
        <ProgramRunner id="arr-sizes" file="sizes.c" goal="Use sizeof to find bytes and the number of boxes." lines={SIZES} />
        <Callout kind="tip">
          <code>sizeof(a) / sizeof(a[0])</code> always gives the number of boxes, even if you change the type later. Use it instead of typing 5 again.
        </Callout>
      </Section>

      <Section eyebrow="Same count, different sizes" title="Types change the bytes">
        <ProgramRunner id="arr-types" file="types.c" goal="6 boxes each, but different types." lines={TYPES} />
      </Section>

      <Section eyebrow="Trace it" title="Work out each address">
        <p>
          Real addresses look like 6422016 and change every run, so we pretend the array starts at 1000. The rule is exactly what the computer does.
        </p>
        <ProgramRunner id="arr-offset" file="address.c" goal="Calculate the address of every box." lines={OFFSET} />
        <TraceTable id="arr-offset" lines={OFFSET} loopLine={4} watch={['i']} note="Every round adds 4 more: the boxes are packed tightly, one after another." />
      </Section>

      <Section eyebrow="On a real computer" title="Printing real addresses">
        <div className="grid-2" style={{ gap: 12 }}>
          <CodeBlock lang="c" title="address.c" lines={['int a[3] = {10, 20, 30};', 'for (int i = 0; i < 3; i++)', '    printf("%p\\n", &a[i]);']} />
          <Terminal lines={[{ kind: 'cmd', text: './address' }, { text: '000000000061FE10' }, { text: '000000000061FE14' }, { text: '000000000061FE18' }]} />
        </div>
        <Callout kind="remember">
          The numbers are in hexadecimal and differ on every computer, but look at the last digits: 10, 14, 18. Each one is <b>4 more</b> than the last.
        </Callout>
      </Section>

      <Section eyebrow="Guided practice" title="Complete the program">
        <FillBlanks
          id="array-memory"
          task={<>Count the boxes of an array without typing the number.</>}
          lines={[
            ['int a[] = {3, 6, 9, 12};'],
            ['int n = sizeof(a) / ', { id: 'm1', options: ['sizeof(a[0])', 'sizeof(a)', '4', 'n'], answer: 'sizeof(a[0])', hint: 'Bytes of the whole array ÷ bytes of one box.' }, ';'],
            ['printf("%d", ', { id: 'm2', options: ['n', 'a', 'sizeof(n)', 'a[n]'], answer: 'n', hint: 'Print the count.' }, ');'],
          ]}
          output={'4'}
        />
      </Section>

      <Section eyebrow="Think like the computer" title="Predict the output">
        <PredictOutput id="array-memory" levels={PREDICT} />
      </Section>

      <Section eyebrow="Debugging" title="Bug hunt">
        <BugHunt id="array-memory" bugs={BUGS} />
      </Section>

      <Section eyebrow="Remember it" title="Flashcards">
        <FlashCards id="array-memory" cards={FLASH} />
      </Section>

      <Section eyebrow="Revise in 30 seconds" title="Cheat sheet and common doubts">
        <CheatSheet
          title="Arrays in memory"
          rows={[
            { left: 'Layout', right: 'Boxes side by side, no gaps' },
            { left: <code>&amp;a[i]</code>, right: 'start + i × size' },
            { left: <code>sizeof(int)</code>, right: '4 bytes (char 1, double 8)' },
            { left: <code>sizeof(a)</code>, right: 'boxes × bytes per box' },
            { left: <code>sizeof(a)/sizeof(a[0])</code>, right: 'Number of boxes' },
            { left: 'Index', right: 'Distance from the first box' },
          ]}
          trick={
            <>
              <b>"Index = steps from the start".</b> Zero steps = the first box.
            </>
          }
        />
        <Doubts
          items={[
            { q: 'Is sizeof(int) always 4?', a: <p>On almost every modern computer, yes. Old 16-bit compilers (like Turbo C) used 2. That's why sizeof is better than typing 4.</p> },
            { q: 'What is %p?', a: <p>The printf format for printing an address (a pointer). You'll use addresses a lot in the pointers module.</p> },
            { q: 'Does sizeof work after passing the array to a function?', a: <p>No! Inside a function it gives the size of an address instead. Pass n separately. (More on this in functions.)</p> },
          ]}
        />
      </Section>

      <Quiz
        onComplete={complete}
        questions={[
          { q: 'An int array starts at 500. What is the address of a[3]?', options: ['503', '512', '515', '530'], answer: 1, explain: '500 + 3 × 4.' },
          { q: 'sizeof of double d[10]?', options: ['10', '40', '80', '8'], answer: 2, explain: '10 × 8 bytes.' },
          { q: 'Why does the first index start at 0?', options: ['Tradition', 'The index is the distance from the start', 'To save memory', 'Because of printf'], answer: 1, explain: 'a[0] is 0 boxes from the start.' },
          { q: 'How are array boxes stored?', options: ['Anywhere in memory', 'Side by side, with no gaps', 'In alphabetical order', 'Only on disk'], answer: 1, explain: 'They are contiguous.' },
        ]}
      />
    </>
  );
}
