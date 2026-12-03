import { Callout, Quiz, Section } from '@/components/learn/LessonKit';
import { CheatSheet, Doubts, FillBlanks, Formula, StoryMode, type StoryPanel } from '@/components/learn/EasyKit';
import { BugHunt, FlashCards, PredictOutput, type Bug, type Flashcard, type PredictLevel } from '@/components/learn/ExtraKit';
import { StrBoxes } from '@/components/learn/StringScenes';
import { ProgramRunner } from '@/components/learn/ProgramRunner';
import { TraceTable } from '@/components/learn/TraceTable';
import { CodeBlock } from '@/components/ui/CodeBlock';
import type { LessonContentProps } from '../../LessonPage';

const STORY: StoryPanel[] = [
  {
    mood: 'talk',
    title: 'Way 1: text in double quotes',
    text: (
      <>
        <b>char s[10] = "Hi";</b> The easiest way. C copies H and i into the boxes and adds '\0' for you. The other boxes become 0.
      </>
    ),
    visual: <StrBoxes text="Hi" size={10} />,
  },
  {
    mood: 'happy',
    title: 'Way 2: let C count',
    text: (
      <>
        <b>char s[] = "Hi";</b> With empty brackets C books exactly letters + 1 = 3 boxes. Perfect when the text never grows.
      </>
    ),
    visual: <StrBoxes text="Hi" />,
  },
  {
    mood: 'think',
    title: 'Way 3: letter by letter in { }',
    text: (
      <>
        <b>char s[3] = {"{'H', 'i', '\\0'}"};</b> Like a normal array list. Here YOU must write the '\0'. Forget it and it's not a proper string.
      </>
    ),
  },
  {
    mood: 'work',
    title: 'Way 4: book now, fill later',
    text: (
      <>
        <b>char s[20];</b> books 20 garbage boxes. Fill them later with scanf, fgets, strcpy, or a loop, which you'll learn next.
      </>
    ),
  },
  {
    mood: 'sad',
    title: 'You cannot write s = "Bye";',
    text: (
      <>
        The "=" with text works <b>only when the array is created</b>. Later, an array name can't be assigned. Use <b>strcpy(s, "Bye")</b> instead.
      </>
    ),
  },
  {
    mood: 'celebrate',
    title: "Rule: always leave room for '\\0'",
    text: <>Whatever way you choose, the array must have at least letters + 1 boxes.</>,
  },
];

const FOUR = [
  '#include <stdio.h>',
  '',
  'int main() {',
  '    char a[10] = "Hi";',
  '    char b[] = "Hi";',
  "    char c[3] = {'H', 'i', '\\0'};",
  '    char d[10];',
  "    d[0] = 'O';",
  "    d[1] = 'K';",
  "    d[2] = '\\0';",
  '    printf("%s %s %s %s\\n", a, b, c, d);',
  '    printf("sizes: %d %d %d %d\\n", sizeof(a), sizeof(b), sizeof(c), sizeof(d));',
  '    return 0;',
  '}',
];

const NOTERM = ['#include <stdio.h>', '', 'int main() {', "    char s[2] = {'H', 'i'};", '    printf("%s\\n", s);', '    return 0;', '}'];

const BUILD = [
  '#include <stdio.h>',
  '',
  'int main() {',
  '    char s[6];',
  '    for (int i = 0; i < 5; i++) {',
  "        s[i] = 'a' + i;",
  '    }',
  "    s[5] = '\\0';",
  '    printf("%s\\n", s);',
  '    return 0;',
  '}',
];

const PREDICT: PredictLevel[] = [
  { code: ['char s[] = "Goa";', 'printf("%d", sizeof(s));'], output: '4', explain: '3 letters + 1.' },
  { code: ["char s[4] = {'C', 'a', 't', '\\0'};", 'printf("%s", s);'], output: 'Cat', explain: 'A proper string, built letter by letter.' },
  { code: ['char s[8] = "AB";', 'printf("%d", s[5]);'], output: '0', explain: 'Boxes after the text are set to 0.' },
  { code: ['char s[4];', "s[0] = 'X'; s[1] = '\\0';", 'printf("[%s]", s);'], output: '[X]', explain: "Only boxes up to '\\0' matter." },
];

const BUGS: Bug[] = [
  {
    code: ['char s[20];', 's = "Bye";'],
    options: ['Arrays cannot be assigned; use strcpy(s, "Bye")', "Use 'Bye'", 'Use s[] =', 'Nothing wrong'],
    answer: 0,
    fix: ['char s[20];', 'strcpy(s, "Bye");'],
    explain: '= "…" only works at creation time.',
  },
  {
    code: ["char s[3] = {'H', 'i'};", "char t[2] = {'H', 'i'};", 'printf("%s %s", s, t);'],
    question: 'Which one is NOT a proper string?',
    options: ['t: no room for \\0', 's: missing \\0', 'Both', 'Neither'],
    answer: 0,
    fix: ["char t[3] = {'H', 'i', '\\0'};"],
    explain: "s[2] is filled with 0 automatically (short list). t has no spare box, so it has no '\\0'.",
  },
  {
    code: ['char s[];'],
    options: ['Give a size or a starting text', 'Use char s', 'Use s[0]', 'Nothing wrong'],
    answer: 0,
    fix: ['char s[50];'],
    explain: 'C must know how many boxes to book.',
  },
];

const FLASH: Flashcard[] = [
  { front: <code>char s[10] = "Hi";</code>, back: 'H, i, \\0, rest 0 (10 boxes)' },
  { front: <code>char s[] = "Hi";</code>, back: 'Exactly 3 boxes' },
  { front: <code>{"{'H','i','\\0'}"}</code>, back: "You must write '\\0' yourself" },
  { front: <code>char s[20];</code>, back: '20 garbage boxes, fill later' },
  { front: <code>s = "Bye";</code>, back: 'Error! Use strcpy(s, "Bye")' },
  { front: 'Building a string in a loop?', back: "Add s[n] = '\\0' at the end" },
];

export function DeclareStrings({ complete }: LessonContentProps) {
  return (
    <>
      <Section eyebrow="Start here" title="The easy version first">
        <StoryMode id="declare-strings" panels={STORY} />
        <Formula
          label="Four ways"
          code={'char a[10] = "Hi";   char b[] = "Hi";   char c[3] = {\'H\',\'i\',\'\\0\'};   char d[10];'}
          parts={[
            { text: 'a[10] = "Hi"', explain: 'fixed size, rest 0', color: '#7cb7ff' },
            { text: 'b[] = "Hi"', explain: 'size from text', color: '#8fe3b4' },
            { text: "{'H','i','\\0'}", explain: 'you add \\0', color: '#ffd98f' },
            { text: 'd[10]', explain: 'garbage, fill later', color: '#ff9e6b' },
          ]}
        />
      </Section>

      <Section eyebrow="See it in a real program" title="All four ways side by side">
        <ProgramRunner id="str-four" file="four.c" goal="Create the same short text in four different ways." lines={FOUR} />
        <Callout kind="tip">Step through it and compare the four rows in the memory panel. d starts as garbage (?) until its three boxes are filled.</Callout>
      </Section>

      <Section eyebrow="Careful" title="A char array without '\0'">
        <ProgramRunner id="str-noterm" file="noterm.c" goal="What if there's no room for the '\\0'?" lines={NOTERM} />
        <Callout kind="mistake">This "works" sometimes and prints garbage other times. That's the worst kind of bug: it hides until the exam.</Callout>
      </Section>

      <Section eyebrow="Trace it" title="Build a string with a loop">
        <p>'a' + i gives 'a', 'b', 'c' … (characters are numbers!). Watch the boxes fill, then the '\0' that turns them into a real string.</p>
        <ProgramRunner id="str-build" file="build.c" goal="Fill a string letter by letter, then end it." lines={BUILD} />
        <TraceTable id="str-build" lines={BUILD} loopLine={4} watch={['i', 's']} note="? boxes are garbage. Without s[5] = '\0' after the loop, printf would not know where to stop." />
      </Section>

      <Section eyebrow="Quick compare" title="Which ones are proper strings?">
        <div className="grid-2" style={{ gap: 12 }}>
          <CodeBlock lang="c" title="✔ proper strings" lines={['char a[6] = "Hello";', 'char b[] = "Hello";', "char c[3] = {'O', 'K', '\\0'};", "char d[5] = {'O', 'K'};   // rest 0"]} />
          <CodeBlock lang="c" title="✘ not strings" lines={['char e[5] = "Hello";   // no room', "char f[2] = {'O', 'K'};   // no \\0", 'char g[10];   // garbage until filled']} />
        </div>
      </Section>

      <Section eyebrow="Guided practice" title="Complete the program">
        <FillBlanks
          id="declare-strings"
          task={<>Build the string "YES" letter by letter.</>}
          lines={[
            ['char s[', { id: 'd1', options: ['4', '3', '2', '10'], answer: '4', hint: '3 letters + \\0.' }, '];'],
            ["s[0] = 'Y'; s[1] = 'E'; s[2] = 'S';"],
            ['s[3] = ', { id: 'd2', options: ["'\\0'", "'0'", '"0"', "' '"], answer: "'\\0'", hint: 'The end marker.' }, ';'],
            ['printf("%s", s);'],
          ]}
          output={'YES'}
        />
      </Section>

      <Section eyebrow="Think like the computer" title="Predict the output">
        <PredictOutput id="declare-strings" levels={PREDICT} />
      </Section>

      <Section eyebrow="Debugging" title="Bug hunt">
        <BugHunt id="declare-strings" bugs={BUGS} />
      </Section>

      <Section eyebrow="Remember it" title="Flashcards">
        <FlashCards id="declare-strings" cards={FLASH} />
      </Section>

      <Section eyebrow="Revise in 30 seconds" title="Cheat sheet and common doubts">
        <CheatSheet
          title="Creating strings"
          rows={[
            { left: <code>char s[N] = "text";</code>, right: 'N ≥ letters + 1' },
            { left: <code>char s[] = "text";</code>, right: 'Size = letters + 1' },
            { left: <code>{"{…, '\\0'}"}</code>, right: 'Write the \\0 yourself' },
            { left: <code>char s[N];</code>, right: 'Garbage until filled' },
            { left: 'Later', right: 'strcpy, scanf, fgets, or a loop' },
            { left: 'Loop-built', right: "End with s[n] = '\\0'" },
          ]}
          trick={
            <>
              <b>"Quotes add the \\0 for you, braces don't".</b>
            </>
          }
        />
        <Doubts
          items={[
            { q: 'How big should I make a name array?', a: <p>Big enough for the longest expected text + 1, e.g. char name[50]. Unused boxes cost very little.</p> },
            { q: "Why does 'a' + i work?", a: <p>Characters are numbers: 'a' is 97, so 'a' + 1 = 98 = 'b'. More in the Characters and ASCII lesson.</p> },
            { q: 'What about char *s = "Hi"?', a: <p>That's a pointer to text you can't change. You'll see it in the pointers module. For now, use char arrays.</p> },
          ]}
        />
      </Section>

      <Quiz
        onComplete={complete}
        questions={[
          { q: 'char s[] = "Bharat"; How many boxes?', options: ['6', '7', '5', '8'], answer: 1, explain: '6 letters + \\0.' },
          { q: 'Which line is an error?', options: ['char s[5] = "Hi";', 'char s[] = "Hi";', 'char s[5]; s = "Hi";', "char s[3] = {'H','i','\\0'};"], answer: 2, explain: 'Use strcpy after creation.' },
          { q: "char s[6] = {'O','K'}; Is it a proper string?", options: ['Yes, the rest become 0', 'No, missing \\0', 'Error', 'Only with printf'], answer: 0, explain: 'A short list fills the rest with 0.' },
          { q: 'After filling s[0..4] in a loop, you must…', options: ['print', "set s[5] = '\\0'", 'call strlen', 'nothing'], answer: 1, explain: 'End the string.' },
        ]}
      />
    </>
  );
}
