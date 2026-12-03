import { Callout, Quiz, Section, TryIt } from '@/components/learn/LessonKit';
import { CheatSheet, Doubts, FillBlanks, Formula, StoryMode, type StoryPanel } from '@/components/learn/EasyKit';
import { BugHunt, FlashCards, PredictOutput, type Bug, type Flashcard, type PredictLevel } from '@/components/learn/ExtraKit';
import { StrFuncScene } from '@/components/learn/StringScenes';
import { ProgramRunner } from '@/components/learn/ProgramRunner';
import { TraceTable } from '@/components/learn/TraceTable';
import { CodeBlock } from '@/components/ui/CodeBlock';
import type { LessonContentProps } from '../../LessonPage';

const STORY: StoryPanel[] = [
  {
    mood: 'talk',
    title: 'A ready-made toolbox',
    text: (
      <>
        Writing loops for every string job is tiring. <b>#include &lt;string.h&gt;</b> gives you ready-made tools. The big four: <b>strlen</b>, <b>strcpy</b>,{' '}
        <b>strcat</b>, <b>strcmp</b>.
      </>
    ),
  },
  {
    mood: 'work',
    title: 'Try it: the four tools',
    text: <>Type two words and try each tool. Watch which boxes change. Make a too long and try strcat!</>,
    visual: <StrFuncScene />,
  },
  {
    mood: 'think',
    title: 'Copy and join',
    text: (
      <>
        <b>strcpy(dest, src)</b>: copy src into dest (the "=" for strings). <b>strcat(dest, src)</b>: add src to the end of dest. In both, <b>dest comes
        first</b>, like dest = src.
      </>
    ),
  },
  {
    mood: 'happy',
    title: 'Compare with strcmp',
    text: (
      <>
        <b>strcmp(a, b)</b> is <b>0</b> when they are equal, <b>negative</b> when a comes first in dictionary order, <b>positive</b> when a comes later.
        It compares ASCII codes letter by letter.
      </>
    ),
  },
  {
    mood: 'sad',
    title: 'Never compare strings with ==',
    text: <>a == b checks if they're the same ARRAY in memory, not the same text. It is almost always false. Use strcmp(a, b) == 0.</>,
  },
  {
    mood: 'celebrate',
    title: 'Tools don\'t check sizes',
    text: <>strcpy and strcat trust you. Make sure dest has enough boxes for the result + '\0'.</>,
  },
];

const FOUR = [
  '#include <stdio.h>',
  '#include <string.h>',
  '',
  'int main() {',
  '    char first[20] = "Virat";',
  '    char last[20] = "Kohli";',
  '    char full[40];',
  '    printf("Length of first: %d\\n", strlen(first));',
  '    strcpy(full, first);',
  '    strcat(full, " ");',
  '    strcat(full, last);',
  '    printf("Full name: %s (%d letters)\\n", full, strlen(full));',
  '    return 0;',
  '}',
];

const CMP = [
  '#include <stdio.h>',
  '#include <string.h>',
  '',
  'int main() {',
  '    char pass[20];',
  '    printf("Password: ");',
  '    scanf("%s", pass);',
  '    if (strcmp(pass, "open123") == 0) printf("Welcome!\\n");',
  '    else printf("Wrong password\\n");',
  '    return 0;',
  '}',
];

const ORDER = [
  '#include <stdio.h>',
  '#include <string.h>',
  '',
  'int main() {',
  '    char a[20], b[20];',
  '    scanf("%s %s", a, b);',
  '    int r = strcmp(a, b);',
  '    if (r < 0) printf("%s comes first\\n", a);',
  '    else if (r > 0) printf("%s comes first\\n", b);',
  '    else printf("Same word\\n");',
  '    return 0;',
  '}',
];

const MYCAT = [
  '#include <stdio.h>',
  '#include <string.h>',
  '',
  'int main() {',
  '    char d[20] = "Good", s[10] = "Day";',
  '    int n = strlen(d), i;',
  "    for (i = 0; s[i] != '\\0'; i++) {",
  '        d[n + i] = s[i];',
  '    }',
  "    d[n + i] = '\\0';",
  '    printf("%s\\n", d);',
  '    return 0;',
  '}',
];

const PREDICT: PredictLevel[] = [
  { code: ['char a[20] = "Hi";', 'strcat(a, "!!");', 'printf("%s %d", a, strlen(a));'], output: 'Hi!! 4', explain: 'strcat joins; the length is now 4.' },
  { code: ['char a[20];', 'strcpy(a, "Pune");', 'printf("%s", a);'], output: 'Pune', explain: 'strcpy fills a.' },
  { code: ['printf("%d", strcmp("cat", "cat"));'], output: '0', explain: 'Equal strings give 0.' },
  { code: ['printf("%d", strcmp("apple", "banana") < 0);'], output: '1', explain: 'a comes before b, so the result is negative.' },
  { code: ['printf("%d", strcmp("Zoo", "apple") < 0);'], output: '1', explain: "'Z' (90) < 'a' (97): uppercase comes before lowercase in ASCII!" },
];

const BUGS: Bug[] = [
  {
    code: ['if (pass == "open123") printf("OK");'],
    options: ['Use strcmp(pass, "open123") == 0', 'Use =', "Use 'open123'", 'Nothing wrong'],
    answer: 0,
    fix: ['if (strcmp(pass, "open123") == 0) printf("OK");'],
    explain: '== compares addresses, not the letters.',
  },
  {
    code: ['char a[20] = "Hi", b[20];', 'b = a;'],
    options: ['Use strcpy(b, a);', 'Use b == a', 'Use b[] = a', 'Nothing wrong'],
    answer: 0,
    fix: ['strcpy(b, a);'],
    explain: 'Arrays cannot be assigned. Copy the letters.',
  },
  {
    code: ['char a[6] = "Hello";', 'strcat(a, " World");'],
    options: ['a is too small for the result: make it at least 12', 'Use strcpy', 'Swap the arguments', 'Nothing wrong'],
    answer: 0,
    fix: ['char a[20] = "Hello";', 'strcat(a, " World");'],
    explain: 'strcat never checks the size: buffer overflow!',
  },
  {
    code: ['strcpy("Ravi", name);   // put Ravi into name'],
    options: ['The destination comes first: strcpy(name, "Ravi")', 'Use strcat', 'Use ==', 'Nothing wrong'],
    answer: 0,
    fix: ['strcpy(name, "Ravi");'],
    explain: 'Think "name = Ravi": destination on the left.',
  },
];

const FLASH: Flashcard[] = [
  { front: 'strlen(s)', back: "Letters before '\\0'" },
  { front: 'strcpy(d, s)', back: 'Copy s into d (d = s)' },
  { front: 'strcat(d, s)', back: 'Join s onto the end of d' },
  { front: 'strcmp(a, b) == 0', back: 'Same text' },
  { front: 'strcmp(a, b) < 0', back: 'a comes first' },
  { front: 'Header?', back: <code>#include &lt;string.h&gt;</code> },
  { front: 'Why not a == b?', back: 'It compares addresses, not text' },
  { front: 'Do strcpy / strcat check size?', back: 'No! The destination must be big enough' },
];

export function StringFunctions({ complete }: LessonContentProps) {
  return (
    <>
      <Section eyebrow="Start here" title="The easy version first">
        <StoryMode id="string-functions" panels={STORY} />
        <Formula
          label="The big four"
          code="strlen(s)   strcpy(d, s)   strcat(d, s)   strcmp(a, b)"
          parts={[
            { text: 'strlen', explain: 'how long', color: '#7cb7ff' },
            { text: 'strcpy', explain: 'd = s', color: '#8fe3b4' },
            { text: 'strcat', explain: 'd = d + s', color: '#ffd98f' },
            { text: 'strcmp', explain: '0 if equal', color: '#ff9e6b' },
          ]}
        />
      </Section>

      <Section eyebrow="Play with it" title="String toolbox">
        <TryIt title="strlen, strcpy, strcat, strcmp" hint="Compare 'apple' with 'Apple'. Which comes first, and why?">
          <StrFuncScene />
        </TryIt>
      </Section>

      <Section eyebrow="Program 1" title="Build a full name">
        <ProgramRunner id="str-fullname" file="fullname.c" goal="Join a first and last name with strcpy and strcat." lines={FOUR} />
        <Callout kind="remember">full needs room for 5 + 1 + 5 letters + '\0' = 12 boxes. 40 is plenty.</Callout>
      </Section>

      <Section eyebrow="Program 2" title="Check a password with strcmp">
        <ProgramRunner
          id="str-cmp"
          file="login.c"
          goal="Compare what the user typed with the real password."
          lines={CMP}
          input={'open123\n'}
          inputPresets={[
            { label: 'open123', value: 'open123\n' },
            { label: 'Open123', value: 'Open123\n' },
            { label: 'open12', value: 'open12\n' },
          ]}
        />
      </Section>

      <Section eyebrow="Program 3" title="Dictionary order">
        <ProgramRunner
          id="str-order"
          file="order.c"
          goal="Which of two words comes first in the dictionary?"
          lines={ORDER}
          input={'mango apple\n'}
          inputPresets={[
            { label: 'mango apple', value: 'mango apple\n' },
            { label: 'car cart', value: 'car cart\n' },
            { label: 'Zebra apple', value: 'Zebra apple\n' },
            { label: 'same same', value: 'same same\n' },
          ]}
        />
        <Callout kind="tip">Try "Zebra apple": Zebra comes first because 'Z' (90) is less than 'a' (97). strcmp compares ASCII codes, so uppercase wins.</Callout>
      </Section>

      <Section eyebrow="Trace it" title="How strcat works inside">
        <p>This is roughly what strcat does: find the end of d (its '\0'), copy s there, and put a new '\0'.</p>
        <ProgramRunner id="str-mycat" file="mycat.c" goal="Join two strings without strcat." lines={MYCAT} />
        <TraceTable id="str-mycat" lines={MYCAT} loopLine={6} watch={['i', 'd']} note="Round 1 overwrites d's old '\0' at d[4] with 'D'. The new '\0' goes in after the loop." />
      </Section>

      <Section eyebrow="More tools" title="Other string.h functions you'll meet">
        <CodeBlock
          lang="c"
          title="string.h extras"
          lines={[
            'strncpy(d, s, n);   // copy at most n characters',
            'strncat(d, s, n);   // join at most n characters',
            'strncmp(a, b, n);   // compare only the first n characters',
            'strchr(s, \'x\');     // find a character (pointers module)',
            'strstr(s, "abc");   // find a word (pointers module)',
            '// strrev, strupr, strlwr: only in old Turbo C, not standard C',
          ]}
        />
      </Section>

      <Section eyebrow="Guided practice" title="Complete the program">
        <FillBlanks
          id="string-functions"
          task={<>Check whether two words are the same.</>}
          lines={[
            ['if (', { id: 'f1', options: ['strcmp(a, b) == 0', 'a == b', 'strcmp(a, b) == 1', 'strlen(a) == strlen(b)'], answer: 'strcmp(a, b) == 0', hint: '0 means equal.' }, ')'],
            ['    printf("Same");'],
            ['else'],
            ['    printf("Different");'],
          ]}
          output={'(cat, cat) → Same'}
        />
      </Section>

      <Section eyebrow="Think like the computer" title="Predict the output">
        <PredictOutput id="string-functions" levels={PREDICT} />
      </Section>

      <Section eyebrow="Debugging" title="Bug hunt">
        <BugHunt id="string-functions" bugs={BUGS} />
      </Section>

      <Section eyebrow="Remember it" title="Flashcards">
        <FlashCards id="string-functions" cards={FLASH} />
      </Section>

      <Section eyebrow="Revise in 30 seconds" title="Cheat sheet and common doubts">
        <CheatSheet
          title="string.h"
          rows={[
            { left: <code>strlen(s)</code>, right: "Length (no '\\0')" },
            { left: <code>strcpy(d, s)</code>, right: 'Copy (d = s)' },
            { left: <code>strcat(d, s)</code>, right: 'Join (d = d + s)' },
            { left: <code>strcmp(a, b)</code>, right: '0 equal, < 0 a first, > 0 b first' },
            { left: 'Order of args', right: 'Destination first' },
            { left: 'Size', right: 'Destination must fit result + \\0' },
          ]}
          trick={
            <>
              <b>"strcmp 0 = same"</b>, and never use == on strings.
            </>
          }
        />
        <Doubts
          items={[
            { q: 'Why is strcmp("Zoo", "apple") negative?', a: <p>Because 'Z' is 90 and 'a' is 97 in ASCII. For case-insensitive comparison, convert both to lowercase first.</p> },
            { q: 'Does strcmp return exactly -1 or 1?', a: <p>Not always. It can be any negative or positive number. Only check &lt; 0, == 0, or &gt; 0.</p> },
            { q: 'Where is strrev?', a: <p>It's not standard C (only old Turbo C). Write your own reverse; you'll do it in the next lesson.</p> },
          ]}
        />
      </Section>

      <Quiz
        onComplete={complete}
        questions={[
          { q: 'Which copies "Hi" into s?', options: ['s = "Hi";', 'strcpy(s, "Hi");', 'strcpy("Hi", s);', 'strcat("Hi", s);'], answer: 1, explain: 'Destination first.' },
          { q: 'strcmp("abc", "abd") is…', options: ['0', 'negative', 'positive', '3'], answer: 1, explain: "'c' < 'd'." },
          { q: 'a = "Hi"; strcat(a, "Hi"); strlen(a)?', options: ['2', '4', '5', '3'], answer: 1, explain: '"HiHi".' },
          { q: 'How do you check two strings are equal?', options: ['a == b', 'strcmp(a, b) == 0', 'strlen(a) == strlen(b)', 'strcpy(a, b)'], answer: 1, explain: 'strcmp gives 0 for equal text.' },
        ]}
      />
    </>
  );
}
