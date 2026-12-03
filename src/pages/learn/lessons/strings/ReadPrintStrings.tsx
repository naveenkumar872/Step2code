import { Callout, Quiz, Section, TryIt } from '@/components/learn/LessonKit';
import { CheatSheet, Doubts, FillBlanks, Formula, StoryMode, type StoryPanel } from '@/components/learn/EasyKit';
import { BugHunt, FlashCards, PredictOutput, type Bug, type Flashcard, type PredictLevel } from '@/components/learn/ExtraKit';
import { ReadLineScene } from '@/components/learn/StringScenes';
import { ProgramRunner } from '@/components/learn/ProgramRunner';
import { TraceTable } from '@/components/learn/TraceTable';
import type { LessonContentProps } from '../../LessonPage';

const STORY: StoryPanel[] = [
  {
    mood: 'talk',
    title: 'scanf("%s", name) reads ONE word',
    text: (
      <>
        <b>%s</b> skips spaces, then reads letters until the next space or Enter, and adds '\0'. Notice: <b>no &amp;</b>. The array name is already an
        address.
      </>
    ),
  },
  {
    mood: 'sad',
    title: 'Full names break it',
    text: (
      <>
        Type "Aditi Kumar" and %s stores only "Aditi". "Kumar" stays waiting in the keyboard input and confuses the next scanf!
      </>
    ),
  },
  {
    mood: 'work',
    title: 'Try it: three ways to read',
    text: <>Type a full name and switch between the three ways. Watch which characters are taken and what is left behind.</>,
    visual: <ReadLineScene />,
  },
  {
    mood: 'happy',
    title: 'Reading a whole line',
    text: (
      <>
        <b>fgets(name, sizeof(name), stdin)</b> reads the whole line, spaces included, and never overflows. It keeps the Enter as '\n'.{' '}
        <b>scanf(" %[^\n]", name)</b> is another popular way.
      </>
    ),
  },
  {
    mood: 'think',
    title: 'The leftover Enter trap',
    text: (
      <>
        After scanf("%d", &amp;age), the Enter key is still waiting. A following fgets reads just that Enter and finishes instantly. Fix: a{' '}
        <b>getchar();</b> in between.
      </>
    ),
  },
  {
    mood: 'celebrate',
    title: 'Printing is easy',
    text: <>printf("%s", s) or puts(s). puts adds a newline by itself.</>,
  },
];

const SCANS = [
  '#include <stdio.h>',
  '',
  'int main() {',
  '    char name[30];',
  '    printf("Your name: ");',
  '    scanf("%s", name);',
  '    printf("Hello, %s!\\n", name);',
  '    return 0;',
  '}',
];

const SCANSET = [
  '#include <stdio.h>',
  '',
  'int main() {',
  '    char name[30];',
  '    printf("Your full name: ");',
  '    scanf(" %[^\\n]", name);',
  '    printf("Hello, %s!\\n", name);',
  '    return 0;',
  '}',
];

const FGETS = [
  '#include <stdio.h>',
  '',
  'int main() {',
  '    char line[40];',
  '    printf("Say something: ");',
  '    fgets(line, sizeof(line), stdin);',
  '    printf("You said: %s", line);',
  '    puts("(fgets kept the Enter, so no \\\\n was needed above)");',
  '    return 0;',
  '}',
];

const TRAP = [
  '#include <stdio.h>',
  '',
  'int main() {',
  '    int age;',
  '    char name[30];',
  '    printf("Age: ");',
  '    scanf("%d", &age);',
  '    printf("Name: ");',
  '    fgets(name, sizeof(name), stdin);',
  '    printf("[%s] is %d\\n", name, age);',
  '    return 0;',
  '}',
];

const FIXED = [
  '#include <stdio.h>',
  '',
  'int main() {',
  '    int age;',
  '    char name[30];',
  '    printf("Age: ");',
  '    scanf("%d", &age);',
  '    getchar();',
  '    printf("Name: ");',
  '    fgets(name, sizeof(name), stdin);',
  '    printf("[%s] is %d\\n", name, age);',
  '    return 0;',
  '}',
];

const SPELL = [
  '#include <stdio.h>',
  '',
  'int main() {',
  '    char w[20];',
  '    scanf("%s", w);',
  '    for (int i = 0; w[i] != \'\\0\'; i++) {',
  '        printf("%c ", w[i]);',
  '    }',
  '    printf("\\n");',
  '    return 0;',
  '}',
];

const PREDICT: PredictLevel[] = [
  { code: ['// input: Virat Kohli', 'char s[20];', 'scanf("%s", s);', 'printf("%s", s);'], output: 'Virat', explain: '%s stops at the space.' },
  { code: ['// input: Virat Kohli', 'char s[20];', 'scanf(" %[^\\n]", s);', 'printf("%s", s);'], output: 'Virat Kohli', explain: 'Reads everything up to Enter.' },
  { code: ['char s[10] = "Hi";', 'puts(s);', 'puts(s);'], output: 'Hi\nHi\n', explain: 'puts adds a newline each time.' },
  { code: ['// input: abc', 'char s[10];', 'fgets(s, 10, stdin);', 'printf("%d", strlen(s));'], output: '4', explain: "a, b, c AND the '\\n' that fgets keeps." },
];

const BUGS: Bug[] = [
  {
    code: ['char name[20];', 'scanf("%s", &name);'],
    options: ['Drop the &: the array name is already an address', 'Use %c', 'Use name[0]', 'Nothing at all is wrong'],
    answer: 0,
    fix: ['char name[20];', 'scanf("%s", name);'],
    explain: 'Most compilers accept &name too, but the correct C is just name. For int you need &, for a char array you don’t.',
  },
  {
    code: ['char city[20];', 'scanf("%s", city);   // user types New Delhi', 'printf("%s", city);'],
    question: 'Only "New" is printed. Fix?',
    options: ['Read the whole line: scanf(" %[^\\n]", city) or fgets', 'Make city bigger', 'Use %c', 'Use puts'],
    answer: 0,
    fix: ['char city[20];', 'fgets(city, sizeof(city), stdin);'],
    explain: '%s reads one word only.',
  },
  {
    code: ['char name[30];', 'gets(name);'],
    options: ['gets never checks the size: use fgets(name, sizeof(name), stdin)', 'Use scanf', 'Missing &', 'Nothing wrong'],
    answer: 0,
    fix: ['fgets(name, sizeof(name), stdin);'],
    explain: 'gets was removed from C because a long input overflows the array. Many old textbooks still use it.',
  },
];

const FLASH: Flashcard[] = [
  { front: 'Read one word?', back: <code>scanf("%s", s);</code> },
  { front: 'Read a whole line (safe)?', back: <code>fgets(s, sizeof(s), stdin);</code> },
  { front: 'Read a line with scanf?', back: <code>scanf(" %[^\n]", s);</code> },
  { front: 'Why no & with %s?', back: 'The array name is already the address of its first box' },
  { front: 'What extra does fgets keep?', back: "The Enter key as '\\n'" },
  { front: 'The leftover Enter fix?', back: 'getchar(); after scanf("%d")' },
  { front: 'puts vs printf?', back: 'puts prints the string + a newline' },
  { front: 'Why avoid gets?', back: 'No size check → buffer overflow' },
];

export function ReadPrintStrings({ complete }: LessonContentProps) {
  return (
    <>
      <Section eyebrow="Start here" title="The easy version first">
        <StoryMode id="read-print-strings" panels={STORY} />
        <Formula
          label="Ways to read"
          code={'scanf("%s", s);   scanf(" %[^\\n]", s);   fgets(s, sizeof(s), stdin);'}
          parts={[
            { text: '%s', explain: 'one word', color: '#ffd98f' },
            { text: '%[^\\n]', explain: 'until Enter', color: '#8fe3b4' },
            { text: 'fgets', explain: "whole line + '\\n', size-safe", color: '#7cb7ff' },
          ]}
        />
      </Section>

      <Section eyebrow="Play with it" title="What gets read, what is left behind">
        <TryIt title="Reading machine" hint="Type your full name with a space, then switch between the three ways.">
          <ReadLineScene />
        </TryIt>
      </Section>

      <Section eyebrow="Way 1" title="scanf with %s: one word">
        <ProgramRunner
          id="str-scans"
          file="word.c"
          goal="Read a name with scanf and %s."
          lines={SCANS}
          input={'Aditi\n'}
          inputPresets={[
            { label: 'Aditi', value: 'Aditi\n' },
            { label: 'Aditi Kumar', value: 'Aditi Kumar\n' },
            { label: '  spaces first', value: '   Ravi\n' },
          ]}
        />
        <Callout kind="tip">Try "Aditi Kumar": the step note tells you that "Kumar" is left waiting in the input.</Callout>
      </Section>

      <Section eyebrow="Way 2" title='scanf(" %[^\n]"): the whole line'>
        <ProgramRunner
          id="str-scanset"
          file="fullname.c"
          goal="Read a full name, spaces included."
          lines={SCANSET}
          input={'Aditi Kumar\n'}
          inputPresets={[
            { label: 'Aditi Kumar', value: 'Aditi Kumar\n' },
            { label: 'Mohammed Ali Khan', value: 'Mohammed Ali Khan\n' },
          ]}
        />
      </Section>

      <Section eyebrow="Way 3" title="fgets: the safe way">
        <ProgramRunner
          id="str-fgets"
          file="line.c"
          goal="Read a whole line with fgets."
          lines={FGETS}
          input={'I love coding in C\n'}
          inputPresets={[
            { label: 'I love coding in C', value: 'I love coding in C\n' },
            { label: 'Hi', value: 'Hi\n' },
          ]}
        />
        <Callout kind="remember">Look at the memory panel: fgets stores '\n' before the '\0'.</Callout>
      </Section>

      <Section eyebrow="The famous trap" title="scanf then fgets">
        <div className="grid-2" style={{ gap: 12, alignItems: 'start' }}>
          <ProgramRunner id="str-trap" file="trap.c" goal="Bug: the name is never read!" lines={TRAP} input={'19\nRavi\n'} />
          <ProgramRunner id="str-fixed" file="fixed.c" goal="Fixed with getchar()." lines={FIXED} input={'19\nRavi\n'} />
        </div>
      </Section>

      <Section eyebrow="Trace it" title="Spell out the word you typed">
        <ProgramRunner
          id="str-spell"
          file="spell.c"
          goal="Read a word and print it letter by letter."
          lines={SPELL}
          input={'Bit\n'}
          inputPresets={[
            { label: 'Bit', value: 'Bit\n' },
            { label: 'Chennai', value: 'Chennai\n' },
          ]}
        />
        <TraceTable id="str-spell" lines={SPELL} loopLine={5} watch={['i', 'w']} input={'Bit\n'} note="scanf put B, i, t and '\0' in w. The loop stops when w[i] is '\0'." />
      </Section>

      <Section eyebrow="Guided practice" title="Complete the program">
        <FillBlanks
          id="read-print-strings"
          task={<>Read a full city name safely and print it.</>}
          lines={[
            ['char city[30];'],
            [{ id: 'r1', options: ['fgets', 'gets', 'scanf', 'puts'], answer: 'fgets', hint: 'Safe and reads spaces.' }, '(city, ', { id: 'r2', options: ['sizeof(city)', '30 + 1', 'strlen(city)', '0'], answer: 'sizeof(city)', hint: 'The maximum boxes.' }, ', stdin);'],
            [{ id: 'r3', options: ['printf("%s", city)', 'printf("%c", city)', 'printf(city[0])', 'scanf("%s", city)'], answer: 'printf("%s", city)', hint: 'Print the string.' }, ';'],
          ]}
          output={'(New Delhi)  →  New Delhi'}
        />
      </Section>

      <Section eyebrow="Think like the computer" title="Predict the output">
        <PredictOutput id="read-print-strings" levels={PREDICT} />
      </Section>

      <Section eyebrow="Debugging" title="Bug hunt">
        <BugHunt id="read-print-strings" bugs={BUGS} />
      </Section>

      <Section eyebrow="Remember it" title="Flashcards">
        <FlashCards id="read-print-strings" cards={FLASH} />
      </Section>

      <Section eyebrow="Revise in 30 seconds" title="Cheat sheet and common doubts">
        <CheatSheet
          title="Reading and printing strings"
          rows={[
            { left: <code>scanf("%s", s)</code>, right: 'One word, no &' },
            { left: <code>{'scanf(" %[^\\n]", s)'}</code>, right: 'Whole line, no \\n kept' },
            { left: <code>fgets(s, sizeof(s), stdin)</code>, right: 'Whole line, keeps \\n, safe' },
            { left: <code>gets(s)</code>, right: 'Unsafe: never use' },
            { left: <code>printf("%s", s)</code> , right: 'Print' },
            { left: <code>puts(s)</code>, right: 'Print + newline' },
          ]}
          trick={
            <>
              <b>After scanf("%d"), eat the Enter</b> with getchar() before reading a line.
            </>
          }
        />
        <Doubts
          items={[
            { q: "How do I remove the '\\n' that fgets keeps?", a: <p>Find it and replace it: <code>s[strlen(s) - 1] = '\0';</code> (if the last char is '\n').</p> },
            { q: 'Why the space before %[^\\n]?', a: <p>The space skips any leftover spaces and Enters first, so it works even after another scanf.</p> },
            { q: 'Can scanf("%s") overflow?', a: <p>Yes, if the word is longer than the array. %19s limits it to 19 letters for a 20-box array.</p> },
          ]}
        />
      </Section>

      <Quiz
        onComplete={complete}
        questions={[
          { q: 'Input "Rahul Dravid" with scanf("%s", s). s = ?', options: ['Rahul Dravid', 'Rahul', 'Dravid', 'R'], answer: 1, explain: '%s stops at the space.' },
          { q: 'Which reads a full line safely?', options: ['gets(s)', 'fgets(s, sizeof(s), stdin)', 'scanf("%s", s)', 'puts(s)'], answer: 1, explain: 'fgets checks the size.' },
          { q: 'Why no & in scanf("%s", s)?', options: ['Style', 'The array name is already an address', 'Strings never need input', '%s adds it'], answer: 1, explain: 's means &s[0].' },
          { q: 'fgets after scanf("%d") reads an empty line because…', options: ['fgets is broken', 'the Enter from the number is still waiting', 'the array is too small', 'stdin is closed'], answer: 1, explain: 'Use getchar() first.' },
        ]}
      />
    </>
  );
}
