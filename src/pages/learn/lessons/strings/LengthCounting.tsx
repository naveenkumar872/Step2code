import { Callout, Quiz, Section, TryIt } from '@/components/learn/LessonKit';
import { CheatSheet, Doubts, FillBlanks, Formula, StoryMode, type StoryPanel } from '@/components/learn/EasyKit';
import { BugHunt, FlashCards, PredictOutput, type Bug, type Flashcard, type PredictLevel } from '@/components/learn/ExtraKit';
import { CountScene } from '@/components/learn/StringScenes';
import { ProgramRunner } from '@/components/learn/ProgramRunner';
import { TraceQuiz, TraceTable } from '@/components/learn/TraceTable';
import type { LessonContentProps } from '../../LessonPage';

const STORY: StoryPanel[] = [
  {
    mood: 'talk',
    title: 'Character count, like Twitter',
    text: (
      <>
        Apps count letters all the time: "140 characters left", "password needs a digit". It's the string loop plus counters, exactly like counting
        in arrays.
      </>
    ),
  },
  {
    mood: 'work',
    title: 'Try it: sort every character into a group',
    text: <>Each letter is checked once and lands in exactly one group: vowel, consonant, digit or space.</>,
    visual: <CountScene />,
  },
  {
    mood: 'think',
    title: 'Vowel test',
    text: (
      <>
        Make the letter lowercase first, then check: <b>c == 'a' || c == 'e' || c == 'i' || c == 'o' || c == 'u'</b>. Any other letter is a consonant.
      </>
    ),
  },
  {
    mood: 'happy',
    title: 'Counting words',
    text: (
      <>
        A new word starts where a letter comes <b>after a space</b> (or at the very beginning). Counting those starts works even with extra spaces.
      </>
    ),
  },
  {
    mood: 'sad',
    title: 'Spaces + 1 is not always right',
    text: <>"Hi  there" (two spaces) has 2 words but 2 spaces. Counting word starts is the safe method.</>,
  },
  {
    mood: 'celebrate',
    title: 'One loop, many counters',
    text: <>You can count vowels, digits, spaces and words in the same loop. Lab programs love this.</>,
  },
];

const VOWELS = [
  '#include <stdio.h>',
  '#include <ctype.h>',
  '',
  'int main() {',
  '    char s[60];',
  '    int v = 0, c = 0, d = 0, sp = 0;',
  '    fgets(s, sizeof(s), stdin);',
  "    for (int i = 0; s[i] != '\\0'; i++) {",
  '        char ch = tolower(s[i]);',
  "        if (ch == 'a' || ch == 'e' || ch == 'i' || ch == 'o' || ch == 'u') v++;",
  "        else if (ch >= 'a' && ch <= 'z') c++;",
  "        else if (ch >= '0' && ch <= '9') d++;",
  "        else if (ch == ' ') sp++;",
  '    }',
  '    printf("Vowels %d, consonants %d, digits %d, spaces %d\\n", v, c, d, sp);',
  '    return 0;',
  '}',
];

const WORDS = [
  '#include <stdio.h>',
  '',
  'int main() {',
  '    char s[50] = "  I  love   C  ";',
  '    int words = 0;',
  "    for (int i = 0; s[i] != '\\0'; i++) {",
  "        if (s[i] != ' ' && (i == 0 || s[i - 1] == ' ')) words++;",
  '    }',
  '    printf("Words: %d\\n", words);',
  '    return 0;',
  '}',
];

const PASSWORD = [
  '#include <stdio.h>',
  '#include <string.h>',
  '#include <ctype.h>',
  '',
  'int main() {',
  '    char p[30];',
  '    int up = 0, low = 0, dig = 0;',
  '    scanf("%s", p);',
  '    for (int i = 0; p[i] != \'\\0\'; i++) {',
  '        if (isupper(p[i])) up++;',
  '        else if (islower(p[i])) low++;',
  '        else if (isdigit(p[i])) dig++;',
  '    }',
  '    if (strlen(p) >= 8 && up > 0 && low > 0 && dig > 0) printf("Strong password\\n");',
  '    else printf("Weak: need 8+ chars with upper, lower and digit\\n");',
  '    return 0;',
  '}',
];

const Q = ['#include <stdio.h>', '', 'int main() {', '    char s[10] = "a1b22";', '    int d = 0;', "    for (int i = 0; s[i] != '\\0'; i++) {", "        if (s[i] >= '0' && s[i] <= '9') d++;", '    }', '    printf("%d\\n", d);', '    return 0;', '}'];

const PREDICT: PredictLevel[] = [
  { code: ['char s[20] = "Education";', 'int v = 0;', '// count a e i o u (any case)'], output: '5', explain: 'E, u, a, i, o.' },
  { code: ['char s[20] = "Room 101";', 'int d = 0;', "for (int i = 0; s[i]; i++) if (s[i] >= '0' && s[i] <= '9') d++;", 'printf("%d", d);'], output: '3', explain: '1, 0, 1.' },
  { code: ['char s[20] = "a b c d";', 'int sp = 0;', "for (int i = 0; s[i]; i++) if (s[i] == ' ') sp++;", 'printf("%d", sp + 1);'], output: '4', explain: '3 spaces + 1 = 4 words (single spaces).' },
  { code: ['char s[20] = "MiXeD";', 'int u = 0;', "for (int i = 0; s[i]; i++) if (s[i] >= 'A' && s[i] <= 'Z') u++;", 'printf("%d", u);'], output: '3', explain: 'M, X, D.' },
];

const BUGS: Bug[] = [
  {
    code: ["if (s[i] == 'a' || 'e' || 'i' || 'o' || 'u') v++;"],
    options: ["Compare every letter: s[i] == 'a' || s[i] == 'e' || …", "Use &&", 'Use "aeiou"', 'Nothing wrong'],
    answer: 0,
    fix: ["if (s[i] == 'a' || s[i] == 'e' || s[i] == 'i' || s[i] == 'o' || s[i] == 'u') v++;"],
    explain: "'e' on its own is non-zero, so the condition is always true.",
  },
  {
    code: ["char ch = s[i];", "if (ch == 'a' || ch == 'e' …) v++;   // input: APPLE"],
    question: 'APPLE gives 0 vowels. Fix?',
    options: ['Convert first: ch = tolower(s[i]);', 'Use isupper', 'Use %s', 'Nothing wrong'],
    answer: 0,
    fix: ['char ch = tolower(s[i]);'],
    explain: "'A' and 'a' are different characters.",
  },
  {
    code: ['int v;', "for (…) if (…vowel…) v++;"],
    options: ['Counters must start at 0: int v = 0;', 'Use v--', 'Use float', 'Nothing wrong'],
    answer: 0,
    fix: ['int v = 0;'],
    explain: 'Same rule as every counter: start at 0.',
  },
];

const FLASH: Flashcard[] = [
  { front: 'Vowel test?', back: "c = tolower(s[i]); c == 'a' || c == 'e' || c == 'i' || c == 'o' || c == 'u'" },
  { front: 'Consonant?', back: 'A letter that is not a vowel' },
  { front: 'Digit test?', back: "s[i] >= '0' && s[i] <= '9' (or isdigit)" },
  { front: 'Space test?', back: "s[i] == ' '" },
  { front: 'Word start?', back: "s[i] != ' ' && (i == 0 || s[i-1] == ' ')" },
  { front: 'Own strlen?', back: "count i until s[i] == '\\0'" },
];

export function LengthCounting({ complete }: LessonContentProps) {
  return (
    <>
      <Section eyebrow="Start here" title="The easy version first">
        <StoryMode id="length-counting" panels={STORY} />
        <Formula
          label="Counting in a string"
          code={"for (i = 0; s[i] != '\\0'; i++) if (test(s[i])) count++;"}
          parts={[
            { text: "s[i] != '\\0'", explain: 'every character', color: '#7cb7ff' },
            { text: 'test(s[i])', explain: 'vowel? digit? space?', color: '#ffd98f' },
            { text: 'count++', explain: 'start at 0', color: '#8fe3b4' },
          ]}
        />
      </Section>

      <Section eyebrow="Play with it" title="Character sorter">
        <TryIt title="Count by type" hint="Type your full name with your roll number.">
          <CountScene />
        </TryIt>
      </Section>

      <Section eyebrow="Program 1" title="Vowels, consonants, digits, spaces">
        <ProgramRunner
          id="str-vowels"
          file="count.c"
          goal="Count each kind of character in a line."
          lines={VOWELS}
          input={'I love C 99\n'}
          inputPresets={[
            { label: 'I love C 99', value: 'I love C 99\n' },
            { label: 'Programming in C', value: 'Programming in C\n' },
            { label: 'AEIOU 2024', value: 'AEIOU 2024\n' },
          ]}
        />
        <TraceTable id="str-vowels" lines={VOWELS} loopLine={7} watch={['i', 'v', 'c', 'd', 'sp']} input={'I love C 99\n'} note="The last letter fgets stored is '\n'. It's not a vowel, letter, digit or space, so no counter changes." />
      </Section>

      <Section eyebrow="Program 2" title="Count words (even with extra spaces)">
        <ProgramRunner id="str-words" file="words.c" goal="Count words by counting where each word starts." lines={WORDS} />
        <TraceTable id="str-words" lines={WORDS} loopLine={5} watch={['i', 'words']} note="words grows only at I, l (love) and C: a non-space with a space (or nothing) before it." />
      </Section>

      <Section eyebrow="Program 3" title="Password strength checker">
        <ProgramRunner
          id="str-pass"
          file="password.c"
          goal="A password is strong if it has 8+ characters with an uppercase letter, a lowercase letter and a digit."
          lines={PASSWORD}
          input={'Step2Code\n'}
          inputPresets={[
            { label: 'Step2Code', value: 'Step2Code\n' },
            { label: 'password', value: 'password\n' },
            { label: 'Ab1', value: 'Ab1\n' },
          ]}
        />
        <Callout kind="tip">Real websites run checks just like this one before they accept your password.</Callout>
      </Section>

      <Section eyebrow="Your turn" title="Trace it yourself">
        <TryIt title="Count the digits in a1b22" hint="d grows only at index 1, 3 and 4.">
          <TraceQuiz id="str-countq" lines={Q} loopLine={5} watch={['i', 'd']} task="Fill i, d and T/F at every check." />
        </TryIt>
      </Section>

      <Section eyebrow="Guided practice" title="Complete the program">
        <FillBlanks
          id="length-counting"
          task={<>Count the uppercase letters in s.</>}
          lines={[
            ['int up = ', { id: 'l1', options: ['0', '1', 'strlen(s)', "'A'"], answer: '0', hint: 'Counters start at 0.' }, ';'],
            ["for (int i = 0; s[i] != '\\0'; i++)"],
            ["    if (s[i] >= 'A' ", { id: 'l2', options: ['&&', '||', '==', ','], answer: '&&', hint: 'Both must be true.' }, " s[i] <= 'Z')"],
            ['        up++;'],
          ]}
          output={'("Hello World") → 2'}
        />
      </Section>

      <Section eyebrow="Think like the computer" title="Predict the output">
        <PredictOutput id="length-counting" levels={PREDICT} />
      </Section>

      <Section eyebrow="Debugging" title="Bug hunt">
        <BugHunt id="length-counting" bugs={BUGS} />
      </Section>

      <Section eyebrow="Remember it" title="Flashcards">
        <FlashCards id="length-counting" cards={FLASH} />
      </Section>

      <Section eyebrow="Revise in 30 seconds" title="Cheat sheet and common doubts">
        <CheatSheet
          title="Counting in strings"
          rows={[
            { left: 'Length', right: "i until s[i] == '\\0'" },
            { left: 'Vowel', right: "tolower, then == 'a' || 'e' …" },
            { left: 'Digit', right: "'0' ≤ c ≤ '9'" },
            { left: 'Upper / lower', right: "'A'–'Z' / 'a'–'z'" },
            { left: 'Words', right: 'count word starts' },
            { left: 'Many counters', right: 'one loop, else-if ladder' },
          ]}
          trick={
            <>
              <b>"Lower it, then test it"</b> for vowels.
            </>
          }
        />
        <Doubts
          items={[
            { q: 'Why else-if instead of separate ifs?', a: <p>Each character belongs to exactly one group, so once a test matches there's no need to check the others.</p> },
            { q: "What about 'y'?", a: <p>In these programs y is a consonant. Follow what your lab sheet says.</p> },
            { q: 'How do I count sentences?', a: <p>Count '.', '!' and '?' characters.</p> },
          ]}
        />
      </Section>

      <Quiz
        onComplete={complete}
        questions={[
          { q: 'Vowels in "Banana"?', options: ['2', '3', '6', '0'], answer: 1, explain: 'a, a, a.' },
          { q: 'Why tolower before the vowel test?', options: ['Speed', "So 'A' and 'a' both count", 'It is required by C', 'For printf'], answer: 1, explain: 'Upper and lower are different chars.' },
          { q: 'Words in "Hi  there" (two spaces)?', options: ['1', '2', '3', '4'], answer: 1, explain: 'Count word starts, not spaces.' },
          { q: "Which tests a digit?", options: ["s[i] >= 0 && s[i] <= 9", "s[i] >= '0' && s[i] <= '9'", "s[i] == digit", "isalpha(s[i])"], answer: 1, explain: 'Compare with digit characters.' },
        ]}
      />
    </>
  );
}
