import { Callout, Quiz, Section, TryIt } from '@/components/learn/LessonKit';
import { CheatSheet, Doubts, FillBlanks, Formula, StoryMode, type StoryPanel } from '@/components/learn/EasyKit';
import { BugHunt, FlashCards, PredictOutput, type Bug, type Flashcard, type PredictLevel } from '@/components/learn/ExtraKit';
import { StrBoxes, WalkStrScene } from '@/components/learn/StringScenes';
import { ProgramRunner } from '@/components/learn/ProgramRunner';
import { TraceQuiz, TraceTable } from '@/components/learn/TraceTable';
import type { LessonContentProps } from '../../LessonPage';

const STORY: StoryPanel[] = [
  {
    mood: 'talk',
    title: 'The string loop',
    text: (
      <>
        Almost every string program has the same loop: <b>for (i = 0; s[i] != '\0'; i++)</b>. Start at the first letter, stop at the stop sign.
      </>
    ),
    visual: <div className="mini-code">{"for (i = 0; s[i] != '\\0'; i++)\n    … s[i] …"}</div>,
  },
  {
    mood: 'work',
    title: 'Try it: walk to the stop sign',
    text: <>Type a word and run. i visits each letter. When s[i] is '\0', the loop ends, and i is the length.</>,
    visual: <WalkStrScene />,
  },
  {
    mood: 'think',
    title: 'Trace with letter boxes',
    text: (
      <>
        Your trace table gets a row of letter boxes. Write the text with its '\0' in every row and change only the box the code writes to.
      </>
    ),
    visual: <StrBoxes text="Hi C" marks={{ 2: 'changed' }} />,
  },
  {
    mood: 'happy',
    title: 'Copy = loop + end mark',
    text: (
      <>
        Copying a string yourself: copy t[i] = s[i] until '\0', then <b>write the '\0' into t too</b>. Forgetting that last step is the classic bug.
      </>
    ),
  },
  {
    mood: 'sad',
    title: 'Don\'t loop with the array size',
    text: <>for (i = 0; i &lt; 20; i++) on char s[20] also visits the empty boxes after the text. Loop until '\0' (or strlen) instead.</>,
  },
  {
    mood: 'celebrate',
    title: 'Same skills, new data',
    text: <>It's exactly array tracing, with letters instead of numbers. You already know how!</>,
  },
];

const LEN = [
  '#include <stdio.h>',
  '',
  'int main() {',
  '    char s[20] = "Mumbai";',
  '    int len = 0;',
  "    while (s[len] != '\\0') {",
  '        len++;',
  '    }',
  '    printf("Length of %s is %d\\n", s, len);',
  '    return 0;',
  '}',
];

const COPY = [
  '#include <stdio.h>',
  '',
  'int main() {',
  '    char s[10] = "Bit", t[10];',
  '    int i = 0;',
  "    while (s[i] != '\\0') {",
  '        t[i] = s[i];',
  '        i++;',
  '    }',
  "    t[i] = '\\0';",
  '    printf("Copy: %s\\n", t);',
  '    return 0;',
  '}',
];

const UNDERSCORE = [
  '#include <stdio.h>',
  '',
  'int main() {',
  '    char s[30] = "my first c file";',
  "    for (int i = 0; s[i] != '\\0'; i++) {",
  "        if (s[i] == ' ') s[i] = '_';",
  '    }',
  '    printf("%s.c\\n", s);',
  '    return 0;',
  '}',
];

const BACK = [
  '#include <stdio.h>',
  '#include <string.h>',
  '',
  'int main() {',
  '    char s[20] = "Delhi";',
  '    for (int i = strlen(s) - 1; i >= 0; i--) {',
  '        printf("%c", s[i]);',
  '    }',
  '    printf("\\n");',
  '    return 0;',
  '}',
];

const Q = ['#include <stdio.h>', '', 'int main() {', '    char s[10] = "banana";', '    int c = 0;', "    for (int i = 0; s[i] != '\\0'; i++) {", "        if (s[i] == 'a') c++;", '    }', '    printf("%d\\n", c);', '    return 0;', '}'];

const PREDICT: PredictLevel[] = [
  { code: ['char s[10] = "abc";', 'int n = 0;', "while (s[n]) n++;", 'printf("%d", n);'], output: '3', explain: "while (s[n]) is the same as s[n] != '\\0'." },
  { code: ['char s[10] = "hello";', "for (int i = 0; s[i]; i += 2) printf(\"%c\", s[i]);"], output: 'hlo', explain: 'Every second letter: 0, 2, 4.' },
  { code: ['char s[10] = "a b c";', 'int k = 0;', "for (int i = 0; s[i]; i++) if (s[i] != ' ') k++;", 'printf("%d", k);'], output: '3', explain: 'Counts the non-space characters.' },
  { code: ['char s[10] = "xyz";', "s[1] = '\\0';", 'int n = 0;', 'while (s[n]) n++;', 'printf("%d", n);'], output: '1', explain: "The loop stops at the new '\\0'." },
];

const BUGS: Bug[] = [
  {
    code: ['while (s[i] != \'\\0\') {', '    t[i] = s[i];', '    i++;', '}', 'printf("%s", t);'],
    question: 'The copy prints with garbage at the end. Why?',
    options: ["t never got its '\\0'; add t[i] = '\\0'; after the loop", 'Use i <= n', 'Use strcpy only', 'Missing &'],
    answer: 0,
    fix: ['while (s[i] != \'\\0\') {', '    t[i] = s[i];', '    i++;', '}', "t[i] = '\\0';"],
    explain: "The loop stops BEFORE copying the '\\0', so you add it yourself.",
  },
  {
    code: ['char s[20] = "Hi";', 'for (int i = 0; i < 20; i++)', '    printf("%c", s[i]);'],
    options: ["Loop until s[i] == '\\0', not the array size", 'Use i <= 20', 'Use %s in the loop', 'Nothing wrong'],
    answer: 0,
    fix: ["for (int i = 0; s[i] != '\\0'; i++)", '    printf("%c", s[i]);'],
    explain: 'The 18 boxes after "Hi" are not part of the text.',
  },
  {
    code: ["if (s[i] = ' ') count++;"],
    options: ['= stores a space in every box! Use ==', 'Use " "', 'Use s[i] != 0', 'Nothing wrong'],
    answer: 0,
    fix: ["if (s[i] == ' ') count++;"],
    explain: "s[i] = ' ' overwrites the letter and is always true.",
  },
];

const FLASH: Flashcard[] = [
  { front: 'The string loop?', back: <code>{"for (i = 0; s[i] != '\\0'; i++)"}</code> },
  { front: "Short form of s[i] != '\\0'?", back: <code>s[i]</code> },
  { front: 'After a manual copy loop…', back: "t[i] = '\\0';" },
  { front: 'Print backwards?', back: <code>for (i = strlen(s) - 1; i &gt;= 0; i--)</code> },
  { front: 'Length without strlen?', back: "Count until '\\0'" },
  { front: 'Trace columns for strings?', back: 'i, the letter boxes, and any counters' },
];

export function TracingStrings({ complete }: LessonContentProps) {
  return (
    <>
      <Section eyebrow="Start here" title="The easy version first">
        <StoryMode id="tracing-strings" panels={STORY} />
        <Formula
          label="The string loop"
          code={"for (i = 0; s[i] != '\\0'; i++) { … s[i] … }"}
          parts={[
            { text: 'i = 0', explain: 'first letter', color: '#7cb7ff' },
            { text: "s[i] != '\\0'", explain: 'stop at the end mark', color: '#ffd98f' },
            { text: '… s[i] …', explain: 'work on one letter', color: '#8fe3b4' },
          ]}
        />
      </Section>

      <Section eyebrow="Play with it" title="Walk to the '\0'">
        <TryIt title="String walker" hint="Try an empty-looking word like a single letter. How many rounds?">
          <WalkStrScene />
        </TryIt>
      </Section>

      <Section eyebrow="Program 1" title="Your own strlen">
        <ProgramRunner id="str-len" file="mylen.c" goal="Count letters until '\\0'." lines={LEN} />
        <TraceTable id="str-len" lines={LEN} loopLine={5} watch={['len']} note="The last row: s[6] is '\0', the condition is FALSE, and len = 6." />
      </Section>

      <Section eyebrow="Program 2" title="Copy a string yourself">
        <ProgramRunner id="str-copy" file="mycopy.c" goal="Copy s into t letter by letter." lines={COPY} />
        <TraceTable id="str-copy" lines={COPY} loopLine={5} watch={['i', 't']} note="t fills one letter per round. The '\0' is added after the loop, on line 10." />
      </Section>

      <Section eyebrow="Program 3" title="Change some letters">
        <ProgramRunner id="str-underscore" file="filename.c" goal="Replace every space with _ to make a file name." lines={UNDERSCORE} />
        <TraceTable id="str-underscore" lines={UNDERSCORE} loopLine={4} watch={['i', 's']} note="Most rows say 'no box changed'. Only the spaces turn green." />
      </Section>

      <Section eyebrow="Program 4" title="Print backwards">
        <ProgramRunner id="str-back" file="backwards.c" goal="Print the letters from last to first." lines={BACK} />
        <Callout kind="tip">strlen(s) − 1 is the index of the last letter. The '\0' is at strlen(s).</Callout>
      </Section>

      <Section eyebrow="Your turn" title="Trace it yourself">
        <TryIt title="Count the a's in banana" hint="c grows only on the 'a' letters (index 1, 3, 5).">
          <TraceQuiz id="str-q" lines={Q} loopLine={5} watch={['i', 'c']} task="Fill i, c and T/F at every check." />
        </TryIt>
      </Section>

      <Section eyebrow="Guided practice" title="Complete the program">
        <FillBlanks
          id="tracing-strings"
          task={<>Copy s into t by hand.</>}
          lines={[
            ['int i;'],
            ['for (i = 0; s[i] ', { id: 't1', options: ["!= '\\0'", "== '\\0'", '< 20', "!= '0'"], answer: "!= '\\0'", hint: 'Until the end mark.' }, '; i++)'],
            ['    t[i] = s[i];'],
            ['t[i] = ', { id: 't2', options: ["'\\0'", 's[i + 1]', "' '", '0.0'], answer: "'\\0'", hint: 'End the copy.' }, ';'],
          ]}
          output={'t is now a proper copy of s'}
        />
      </Section>

      <Section eyebrow="Think like the computer" title="Predict the output">
        <PredictOutput id="tracing-strings" levels={PREDICT} />
      </Section>

      <Section eyebrow="Debugging" title="Bug hunt">
        <BugHunt id="tracing-strings" bugs={BUGS} />
      </Section>

      <Section eyebrow="Remember it" title="Flashcards">
        <FlashCards id="tracing-strings" cards={FLASH} />
      </Section>

      <Section eyebrow="Revise in 30 seconds" title="Cheat sheet and common doubts">
        <CheatSheet
          title="Tracing strings"
          rows={[
            { left: 'Loop', right: "i = 0; s[i] != '\\0'; i++" },
            { left: 'Short form', right: 'while (s[i])' },
            { left: 'Length', right: "i where s[i] == '\\0'" },
            { left: 'Copy', right: "t[i] = s[i] … then t[i] = '\\0'" },
            { left: 'Backwards', right: 'from strlen(s) − 1 down to 0' },
            { left: 'Compare letters', right: "== with single quotes: s[i] == 'a'" },
          ]}
          trick={
            <>
              <b>"Stop at the stop sign".</b> Never trust the array size for text.
            </>
          }
        />
        <Doubts
          items={[
            { q: 'Is calling strlen(s) in the loop condition slow?', a: <p>It counts the whole string every round. For short strings it's fine; for long ones store n = strlen(s) first.</p> },
            { q: "Why single quotes in s[i] == 'a'?", a: <p>s[i] is one character, so compare with one character 'a'. "a" is a string and would be wrong here.</p> },
            { q: 'How many rows does a string trace have?', a: <p>Letters + 1: one row per letter plus the final row where s[i] is '\0'.</p> },
          ]}
        />
      </Section>

      <Quiz
        onComplete={complete}
        questions={[
          { q: 'Rows in the trace of the string loop over "Code"?', options: ['4', '5', '6', '3'], answer: 1, explain: '4 letters + the \\0 check.' },
          { q: 'After copying with a loop, what must you add?', options: ['A space', "'\\0' at the end of the copy", 'A newline', 'Nothing'], answer: 1, explain: "The loop doesn't copy the end mark." },
          { q: "while (s[i]) stops when…", options: ['s[i] is a space', "s[i] is '\\0'", 'i is 10', 'never'], answer: 1, explain: "'\\0' is 0, which is false." },
          { q: 'Index of the last letter of s?', options: ['strlen(s)', 'strlen(s) - 1', 'sizeof(s)', '0'], answer: 1, explain: "The '\\0' is at strlen(s)." },
        ]}
      />
    </>
  );
}
