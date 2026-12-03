import { Callout, Quiz, Section, TryIt } from '@/components/learn/LessonKit';
import { CheatSheet, Doubts, FillBlanks, Formula, StoryMode, type StoryPanel } from '@/components/learn/EasyKit';
import { BugHunt, FlashCards, PredictOutput, type Bug, type Flashcard, type PredictLevel } from '@/components/learn/ExtraKit';
import { CopyScene } from '@/components/learn/FunctionScenes';
import { ProgramRunner } from '@/components/learn/ProgramRunner';
import { CallTrace, TraceTable } from '@/components/learn/TraceTable';
import type { LessonContentProps } from '../../LessonPage';

const STORY: StoryPanel[] = [
  {
    mood: 'talk',
    title: 'Hand over the whole array',
    text: (
      <>
        To find the max of 60 marks, pass the array to a function: <b>max(marks, 60)</b>. In the definition write <b>int a[]</b> (no size needed) and an extra
        parameter <b>n</b> for how many boxes.
      </>
    ),
    visual: <div className="mini-code">{'int findMax(int a[], int n) { … }\n…\nint top = findMax(marks, 60);'}</div>,
  },
  {
    mood: 'think',
    title: 'Why pass n?',
    text: (
      <>
        Inside the function, a[] doesn't know its own size (sizeof would give the size of an address). So always send the count along.
      </>
    ),
  },
  {
    mood: 'work',
    title: 'Try it: shared boxes',
    text: <>Pick int marks[]: the function works on main's own boxes. No copy is made.</>,
    visual: <CopyScene />,
  },
  {
    mood: 'happy',
    title: 'Strings too',
    text: (
      <>
        A string is a char array, so <b>int countVowels(char s[])</b> works the same way. No n needed: the function loops until '\0'.
      </>
    ),
  },
  {
    mood: 'sad',
    title: 'No [ ] in the call',
    text: <>Call with the name only: findMax(marks, 60). Writing marks[] or marks[60] in the call is wrong.</>,
  },
  {
    mood: 'celebrate',
    title: 'Toolkits of array functions',
    text: <>readArray, printArray, sum, max, search, sort: write them once, reuse them in every lab program.</>,
  },
];

const TOOLS = [
  '#include <stdio.h>',
  '',
  'void printArray(int a[], int n) {',
  '    for (int i = 0; i < n; i++) printf("%d ", a[i]);',
  '    printf("\\n");',
  '}',
  '',
  'int findMax(int a[], int n) {',
  '    int m = a[0];',
  '    for (int i = 1; i < n; i++) {',
  '        if (a[i] > m) m = a[i];',
  '    }',
  '    return m;',
  '}',
  '',
  'float average(int a[], int n) {',
  '    int s = 0;',
  '    for (int i = 0; i < n; i++) s += a[i];',
  '    return (float)s / n;',
  '}',
  '',
  'int main() {',
  '    int marks[5] = {67, 89, 45, 92, 78};',
  '    printArray(marks, 5);',
  '    printf("Max: %d\\n", findMax(marks, 5));',
  '    printf("Average: %.1f\\n", average(marks, 5));',
  '    return 0;',
  '}',
];

const READ = [
  '#include <stdio.h>',
  '',
  'void readArray(int a[], int n) {',
  '    for (int i = 0; i < n; i++) scanf("%d", &a[i]);',
  '}',
  '',
  'void reverse(int a[], int n) {',
  '    int i = 0, j = n - 1, t;',
  '    while (i < j) {',
  '        t = a[i];',
  '        a[i] = a[j];',
  '        a[j] = t;',
  '        i++;',
  '        j--;',
  '    }',
  '}',
  '',
  'int main() {',
  '    int x[4];',
  '    readArray(x, 4);',
  '    reverse(x, 4);',
  '    printf("%d %d %d %d\\n", x[0], x[1], x[2], x[3]);',
  '    return 0;',
  '}',
];

const STR = [
  '#include <stdio.h>',
  '',
  'int countVowels(char s[]) {',
  '    int c = 0;',
  "    for (int i = 0; s[i] != '\\0'; i++) {",
  "        if (s[i] == 'a' || s[i] == 'e' || s[i] == 'i' || s[i] == 'o' || s[i] == 'u') c++;",
  '    }',
  '    return c;',
  '}',
  '',
  'void toUpper(char s[]) {',
  "    for (int i = 0; s[i] != '\\0'; i++) {",
  "        if (s[i] >= 'a' && s[i] <= 'z') s[i] = s[i] - 32;",
  '    }',
  '}',
  '',
  'int main() {',
  '    char word[20] = "education";',
  '    printf("%d vowels\\n", countVowels(word));',
  '    toUpper(word);',
  '    printf("%s\\n", word);',
  '    return 0;',
  '}',
];

const PREDICT: PredictLevel[] = [
  { code: ['int first(int a[]) { return a[0]; }', '…', 'int b[3] = {7, 8, 9};', 'printf("%d", first(b));'], output: '7', explain: 'a[0] is b[0].' },
  { code: ['void zero(int a[], int n) { for (int i = 0; i < n; i++) a[i] = 0; }', '…', 'int b[3] = {7, 8, 9};', 'zero(b, 2);', 'printf("%d %d", b[1], b[2]);'], output: '0 9', explain: 'Only the first 2 boxes were set to 0.' },
  { code: ['int len(char s[]) { int i = 0; while (s[i]) i++; return i; }', '…', 'printf("%d", len("Hello"));'], output: '5', explain: 'A string literal can be passed too.' },
];

const BUGS: Bug[] = [
  {
    code: ['int total = sum(marks[], 5);'],
    options: ['Call with the name only: sum(marks, 5)', 'Use marks[5]', 'Use &marks[]', 'Nothing wrong'],
    answer: 0,
    fix: ['int total = sum(marks, 5);'],
    explain: '[] belongs in the parameter list, not in the call.',
  },
  {
    code: ['int sum(int a[]) {', '    int n = sizeof(a) / sizeof(a[0]);', '    …', '}'],
    question: 'n comes out as 2 (or 1), not 5. Why?',
    options: ["Inside the function, a is an address: pass n as a parameter", 'Use sizeof(int)', 'Use a[5]', 'Nothing wrong'],
    answer: 0,
    fix: ['int sum(int a[], int n) {', '    …', '}'],
    explain: 'sizeof(a) here is the size of an address (8 bytes), not the array.',
  },
  {
    code: ['void readArray(int a[], int n) {', '    for (int i = 0; i <= n; i++) scanf("%d", &a[i]);', '}'],
    options: ['Use i < n', 'Use a[n]', 'Remove &', 'Nothing wrong'],
    answer: 0,
    fix: ['for (int i = 0; i < n; i++) scanf("%d", &a[i]);'],
    explain: 'Same out-of-bounds rule as always.',
  },
];

const FLASH: Flashcard[] = [
  { front: 'Array parameter?', back: <code>int a[]</code> },
  { front: 'Call with an array?', back: 'Use its name: f(marks, n)' },
  { front: 'Why pass n?', back: 'The function cannot know the array size' },
  { front: 'Can the function change the array?', back: 'Yes, it uses the same boxes' },
  { front: 'String parameter?', back: <code>char s[]</code>, },
  { front: 'Protect an array from changes?', back: <code>const int a[]</code> },
];

export function ArraysToFunctions({ complete }: LessonContentProps) {
  return (
    <>
      <Section eyebrow="Start here" title="The easy version first">
        <StoryMode id="arrays-to-functions" panels={STORY} />
        <Formula
          label="Arrays and functions"
          code="type f(int a[], int n) { … }       f(marks, 5);"
          parts={[
            { text: 'int a[]', explain: 'no size, no copy', color: '#7cb7ff' },
            { text: 'int n', explain: 'how many boxes', color: '#ffd98f' },
            { text: 'f(marks, 5)', explain: 'name only in the call', color: '#8fe3b4' },
          ]}
        />
      </Section>

      <Section eyebrow="Play with it" title="Shared boxes">
        <TryIt title="Arrays are not copied" hint="Choose int marks[] and run.">
          <CopyScene />
        </TryIt>
      </Section>

      <Section eyebrow="Program 1" title="A toolkit of array functions">
        <ProgramRunner id="fn-tools" file="tools.c" goal="printArray, findMax and average all take the same array." lines={TOOLS} />
        <TraceTable id="fn-tools" lines={TOOLS} loopLine={9} watch={['i', 'm']} note="This loop runs inside findMax. m is findMax's own box; a[] is main's marks." />
        <CallTrace id="fn-tools" lines={TOOLS} />
      </Section>

      <Section eyebrow="Program 2" title="Functions that change the array">
        <ProgramRunner
          id="fn-read"
          file="readrev.c"
          goal="readArray fills main's array; reverse turns it around."
          lines={READ}
          input={'1 2 3 4\n'}
          inputPresets={[
            { label: '1 2 3 4', value: '1 2 3 4\n' },
            { label: '10 20 30 40', value: '10 20 30 40\n' },
          ]}
        />
        <Callout kind="tip">After readArray returns, x in main is filled. After reverse returns, x is reversed. Neither function returned anything!</Callout>
      </Section>

      <Section eyebrow="Program 3" title="Passing strings">
        <ProgramRunner id="fn-str" file="strfun.c" goal="countVowels reads the string; toUpper changes it." lines={STR} />
        <CallTrace id="fn-str" lines={STR} />
      </Section>

      <Section eyebrow="Guided practice" title="Complete the program">
        <FillBlanks
          id="arrays-to-functions"
          task={<>Write sum(a, n) and call it on marks.</>}
          lines={[
            ['int sum(', { id: 'a1', options: ['int a[], int n', 'int a, int n', 'int a[n]', 'int a[]'], answer: 'int a[], int n', hint: 'The array and its count.' }, ') {'],
            ['    int s = 0;'],
            ['    for (int i = 0; i < n; i++) s += a[i];'],
            ['    return s;'],
            ['}'],
            ['…'],
            ['int total = sum(', { id: 'a2', options: ['marks, 5', 'marks[], 5', 'marks[5]', '&marks, 5'], answer: 'marks, 5', hint: 'Name only.' }, ');'],
          ]}
          output={'total of the 5 marks'}
        />
      </Section>

      <Section eyebrow="Think like the computer" title="Predict the output">
        <PredictOutput id="arrays-to-functions" levels={PREDICT} />
      </Section>

      <Section eyebrow="Debugging" title="Bug hunt">
        <BugHunt id="arrays-to-functions" bugs={BUGS} />
      </Section>

      <Section eyebrow="Remember it" title="Flashcards">
        <FlashCards id="arrays-to-functions" cards={FLASH} />
      </Section>

      <Section eyebrow="Revise in 30 seconds" title="Cheat sheet and common doubts">
        <CheatSheet
          title="Arrays and strings as parameters"
          rows={[
            { left: 'Parameter', right: <code>int a[], int n</code> },
            { left: 'Call', right: <code>f(marks, n)</code> },
            { left: 'Copy?', right: 'No: same boxes' },
            { left: 'Size inside', right: 'Unknown: pass n' },
            { left: 'Strings', right: <code>char s[]</code>, },
            { left: 'Read-only', right: <code>const int a[]</code> },
          ]}
          trick={
            <>
              <b>"Array + count travel together".</b>
            </>
          }
        />
        <Doubts
          items={[
            { q: 'Why is int a[] really an address?', a: <p>C passes the address of a[0]. a[i] then means "i boxes after that address", which is exactly how arrays work in memory.</p> },
            { q: 'How do I pass a 2D array?', a: <p>All sizes except the first are needed: void print(int m[][3], int rows).</p> },
            { q: 'Can a function return an array?', a: <p>Not directly. Fill an array passed as a parameter instead (like readArray), or use pointers later.</p> },
          ]}
        />
      </Section>

      <Quiz
        onComplete={complete}
        questions={[
          { q: 'Correct array parameter?', options: ['int a', 'int a[]', 'int[] a', 'array a'], answer: 1, explain: 'Brackets after the name.' },
          { q: 'Correct call?', options: ['f(marks[])', 'f(marks)', 'f(int marks)', 'f(marks[5])'], answer: 1, explain: 'Name only.' },
          { q: 'A function sets a[0] = 0 on marks. marks[0] after?', options: ['unchanged', '0', 'garbage', 'error'], answer: 1, explain: 'Same boxes.' },
          { q: 'Why pass n with the array?', options: ['Required by printf', 'The function can’t know the size', 'To copy the array', 'Speed'], answer: 1, explain: 'a[] is just an address inside.' },
        ]}
      />
    </>
  );
}
