import { Callout, Quiz, Section, TryIt } from '@/components/learn/LessonKit';
import { CheatSheet, Doubts, FillBlanks, Formula, StoryMode, type StoryPanel } from '@/components/learn/EasyKit';
import { BugHunt, FlashCards, PredictOutput, type Bug, type Flashcard, type PredictLevel } from '@/components/learn/ExtraKit';
import { AsciiScene } from '@/components/learn/StringScenes';
import { ProgramRunner } from '@/components/learn/ProgramRunner';
import { TraceTable } from '@/components/learn/TraceTable';
import { CodeBlock } from '@/components/ui/CodeBlock';
import type { LessonContentProps } from '../../LessonPage';

const STORY: StoryPanel[] = [
  {
    mood: 'talk',
    title: 'A secret number behind every letter',
    text: (
      <>
        Computers only know numbers, so everyone agreed on a code table called <b>ASCII</b>: 'A' = 65, 'B' = 66 … 'a' = 97 … '0' = 48. A char box
        holds that number.
      </>
    ),
  },
  {
    mood: 'work',
    title: 'Try it: type any character',
    text: <>See its number, add to it, and change its case. Try a digit too.</>,
    visual: <AsciiScene />,
  },
  {
    mood: 'think',
    title: 'So you can do maths with letters',
    text: (
      <>
        <b>'A' + 2</b> is 67, which is <b>'C'</b>. <b>'a' − 'A'</b> is <b>32</b>: lowercase is always 32 more than uppercase. <b>'7' − '0'</b> is the number{' '}
        <b>7</b>.
      </>
    ),
  },
  {
    mood: 'happy',
    title: 'ctype.h does the checks for you',
    text: (
      <>
        <b>isdigit(c)</b>, <b>isalpha(c)</b>, <b>isupper(c)</b>, <b>islower(c)</b>, <b>isspace(c)</b> answer yes/no. <b>toupper(c)</b> and{' '}
        <b>tolower(c)</b> change the case. Add <b>#include &lt;ctype.h&gt;</b>.
      </>
    ),
  },
  {
    mood: 'sad',
    title: "'5' is not 5",
    text: <>The character '5' is stored as 53. To get the number 5 from it, subtract '0' (48). Mixing them up is a very common bug.</>,
  },
  {
    mood: 'celebrate',
    title: 'Letters are numbers',
    text: <>Once this clicks, changing case, counting letters and encrypting messages become easy.</>,
  },
];

const ASCII = [
  '#include <stdio.h>',
  '',
  'int main() {',
  "    char c = 'A';",
  '    printf("%c is %d\\n", c, c);',
  '    printf("%c + 2 = %c\\n", c, c + 2);',
  "    printf(\"'a' - 'A' = %d\\n\", 'a' - 'A');",
  "    char d = '7';",
  "    int n = d - '0';",
  '    printf("char %c is %d, but as a number it is %d\\n", d, d, n);',
  '    return 0;',
  '}',
];

const TABLE = [
  '#include <stdio.h>',
  '',
  'int main() {',
  "    for (char c = 'A'; c <= 'E'; c++) {",
  '        printf("%c = %d\\n", c, c);',
  '    }',
  '    return 0;',
  '}',
];

const CLASSIFY = [
  '#include <stdio.h>',
  '#include <ctype.h>',
  '',
  'int main() {',
  '    char ch;',
  '    printf("Type a character: ");',
  '    scanf(" %c", &ch);',
  '    if (isupper(ch)) printf("Uppercase letter, lowercase is %c\\n", tolower(ch));',
  '    else if (islower(ch)) printf("Lowercase letter, uppercase is %c\\n", toupper(ch));',
  "    else if (isdigit(ch)) printf(\"Digit, its value is %d\\n\", ch - '0');",
  '    else printf("Special character\\n");',
  '    return 0;',
  '}',
];

const CAESAR = [
  '#include <stdio.h>',
  '',
  'int main() {',
  '    char s[20] = "attack";',
  "    for (int i = 0; s[i] != '\\0'; i++) {",
  "        s[i] = (s[i] - 'a' + 3) % 26 + 'a';",
  '    }',
  '    printf("Secret: %s\\n", s);',
  '    return 0;',
  '}',
];

const PREDICT: PredictLevel[] = [
  { code: ["char c = 'D';", 'printf("%d", c);'], output: '68', explain: "'A' is 65, so 'D' is 68." },
  { code: ["char c = 'b';", 'printf("%c", c - 32);'], output: 'B', explain: 'Lowercase − 32 = uppercase.' },
  { code: ["printf(\"%d\", '9' - '0');"], output: '9', explain: '57 − 48 = 9.' },
  { code: ["char c = 'z';", 'c++;', 'printf("%d", c);'], output: '123', explain: "'z' is 122. ++ goes past the alphabet to '{'." },
  { code: ["printf(\"%d %d\", isdigit('4') != 0, isalpha('4') != 0);"], output: '1 0', explain: "'4' is a digit, not a letter." },
];

const BUGS: Bug[] = [
  {
    code: ["char d = '8';", 'int total = d + 2;   // expected 10'],
    options: ["Subtract '0' first: (d - '0') + 2", 'Use %c', 'Use int d', 'Nothing wrong'],
    answer: 0,
    fix: ["int total = (d - '0') + 2;"],
    explain: "'8' is 56, so d + 2 is 58.",
  },
  {
    code: ["if (c >= 'a' || c <= 'z') printf(\"lowercase\");"],
    options: ['Use && : both must be true', "Use \"a\"", 'Use isupper', 'Nothing wrong'],
    answer: 0,
    fix: ["if (c >= 'a' && c <= 'z') printf(\"lowercase\");"],
    explain: 'With || every character passes. A range needs &&.',
  },
  {
    code: ["char c = 'Q';", 'c = c + 32;   // want lowercase', 'printf("%c", toupper(c));'],
    question: 'It prints Q again. Why?',
    options: ['toupper turns it back to uppercase; just print c', '+32 is wrong', 'Use - 32', 'char can\'t change'],
    answer: 0,
    fix: ['printf("%c", c);'],
    explain: 'c already holds q. toupper(c) converts it back to Q.',
  },
];

const FLASH: Flashcard[] = [
  { front: "ASCII of 'A', 'a', '0'?", back: '65, 97, 48' },
  { front: 'Lowercase → uppercase?', back: "c - 32, or toupper(c)" },
  { front: "Digit char → number?", back: <code>c - '0'</code> },
  { front: 'Is c a letter?', back: "isalpha(c), or (c >= 'a' && c <= 'z') || (c >= 'A' && c <= 'Z')" },
  { front: 'Header for isdigit, toupper?', back: <code>#include &lt;ctype.h&gt;</code> },
  { front: "Print a char's number?", back: <code>printf("%d", c);</code> },
  { front: "Next letter after c?", back: 'c + 1' },
];

export function CharsAscii({ complete }: LessonContentProps) {
  return (
    <>
      <Section eyebrow="Start here" title="The easy version first">
        <StoryMode id="chars-ascii" panels={STORY} />
        <Formula
          label="Character maths"
          code={"'a' - 'A' = 32     '7' - '0' = 7     'A' + 2 = 'C'"}
          parts={[
            { text: "'a' - 'A' = 32", explain: 'change case', color: '#7cb7ff' },
            { text: "'7' - '0' = 7", explain: 'digit char → number', color: '#ffd98f' },
            { text: "'A' + 2 = 'C'", explain: 'move along the alphabet', color: '#8fe3b4' },
          ]}
        />
      </Section>

      <Section eyebrow="Play with it" title="ASCII explorer">
        <TryIt title="Characters are numbers" hint="Type z and add 1. Type 5 and look at '5' − '0'.">
          <AsciiScene />
        </TryIt>
      </Section>

      <Section eyebrow="See it in a real program" title="Letters as numbers">
        <ProgramRunner id="str-ascii" file="ascii.c" goal="Print characters as letters and as numbers." lines={ASCII} />
      </Section>

      <Section eyebrow="Trace it" title="A char as a loop counter">
        <ProgramRunner id="str-table" file="table.c" goal="Loop from 'A' to 'E' and print each code." lines={TABLE} />
        <TraceTable id="str-table" lines={TABLE} loopLine={3} watch={['c']} note="c++ on a char moves to the next letter, because the next letter is the next number." />
      </Section>

      <Section eyebrow="ctype.h" title="What kind of character is it?">
        <ProgramRunner
          id="str-classify"
          file="classify.c"
          goal="Check a character with isupper, islower and isdigit."
          lines={CLASSIFY}
          input={'g\n'}
          inputPresets={[
            { label: 'g', value: 'g\n' },
            { label: 'G', value: 'G\n' },
            { label: '7', value: '7\n' },
            { label: '#', value: '#\n' },
          ]}
        />
        <div className="grid-2" style={{ gap: 12 }}>
          <CodeBlock lang="c" title="without ctype.h" lines={["if (c >= 'A' && c <= 'Z')   // upper", "if (c >= '0' && c <= '9')   // digit", 'c = c + 32;                 // to lower']} />
          <CodeBlock lang="c" title="with ctype.h" lines={['if (isupper(c))', 'if (isdigit(c))', 'c = tolower(c);']} />
        </div>
      </Section>

      <Section eyebrow="Fun program" title="A secret code (Caesar cipher)">
        <p>
          Shift every letter 3 places: a → d, t → w. The % 26 wraps x, y, z back to a, b, c. Julius Caesar really used this!
        </p>
        <ProgramRunner id="str-caesar" file="secret.c" goal="Encrypt a word by shifting each letter by 3." lines={CAESAR} />
        <TraceTable id="str-caesar" lines={CAESAR} loopLine={4} watch={['i', 's']} />
        <Callout kind="tip">(s[i] − 'a') turns a letter into 0–25, + 3 shifts it, % 26 wraps around, + 'a' turns it back into a letter.</Callout>
      </Section>

      <Section eyebrow="Guided practice" title="Complete the program">
        <FillBlanks
          id="chars-ascii"
          task={<>Turn the digit character d into a number and double it.</>}
          lines={[
            ["char d = '4';"],
            ['int n = d - ', { id: 'c1', options: ["'0'", '0', "'\\0'", "'A'"], answer: "'0'", hint: "Subtract the character '0' (48)." }, ';'],
            ['printf("%d", n * 2);'],
          ]}
          output={'8'}
        />
      </Section>

      <Section eyebrow="Think like the computer" title="Predict the output">
        <PredictOutput id="chars-ascii" levels={PREDICT} />
      </Section>

      <Section eyebrow="Debugging" title="Bug hunt">
        <BugHunt id="chars-ascii" bugs={BUGS} />
      </Section>

      <Section eyebrow="Remember it" title="Flashcards">
        <FlashCards id="chars-ascii" cards={FLASH} />
      </Section>

      <Section eyebrow="Revise in 30 seconds" title="Cheat sheet and common doubts">
        <CheatSheet
          title="Characters and ASCII"
          rows={[
            { left: "'A'–'Z'", right: '65–90' },
            { left: "'a'–'z'", right: '97–122' },
            { left: "'0'–'9'", right: '48–57' },
            { left: 'Case', right: '± 32 or toupper / tolower' },
            { left: 'Digit value', right: "c - '0'" },
            { left: 'Checks', right: 'isalpha isdigit isupper islower isspace' },
          ]}
          trick={
            <>
              <b>"A is 65, a is 97, zero is 48".</b> Learn these three and work out the rest.
            </>
          }
        />
        <Doubts
          items={[
            { q: 'Do I need to memorise the ASCII table?', a: <p>No. Just 'A' = 65, 'a' = 97, '0' = 48. Everything else follows because letters and digits are in order.</p> },
            { q: 'What does toupper do to a digit?', a: <p>Nothing. It only changes lowercase letters; everything else comes back unchanged.</p> },
            { q: 'Why did isdigit return a big number instead of 1?', a: <p>The ctype functions return "non-zero" for yes. Any non-zero means true, so use them inside if.</p> },
          ]}
        />
      </Section>

      <Quiz
        onComplete={complete}
        questions={[
          { q: "What is 'C' + 1?", options: ["'D'", '67', "'B'", '1'], answer: 0, explain: '68 is D.' },
          { q: "'5' - '0' = ?", options: ['5', '53', '48', "'5'"], answer: 0, explain: '53 − 48.' },
          { q: 'Which turns m into M?', options: ["m + 32", "toupper('m')", "tolower('m')", "'m' - 'a'"], answer: 1, explain: 'Or subtract 32.' },
          { q: 'isdigit is in which header?', options: ['stdio.h', 'string.h', 'ctype.h', 'math.h'], answer: 2, explain: 'Character type checks.' },
        ]}
      />
    </>
  );
}
