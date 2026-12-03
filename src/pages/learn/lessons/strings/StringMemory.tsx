import { Callout, Quiz, Section, TryIt } from '@/components/learn/LessonKit';
import { CheatSheet, Doubts, FillBlanks, Formula, StoryMode, type StoryPanel } from '@/components/learn/EasyKit';
import { BugHunt, FlashCards, PredictOutput, type Bug, type Flashcard, type PredictLevel } from '@/components/learn/ExtraKit';
import { MemoryScene } from '@/components/learn/ArrayScenes';
import { StrBoxes } from '@/components/learn/StringScenes';
import { ProgramRunner } from '@/components/learn/ProgramRunner';
import { TraceTable } from '@/components/learn/TraceTable';
import type { LessonContentProps } from '../../LessonPage';

const STORY: StoryPanel[] = [
  {
    mood: 'talk',
    title: 'Every letter is a number',
    text: (
      <>
        Memory only stores numbers. So each character is saved as its <b>ASCII code</b>: 'H' is 72, 'i' is 105, a space is 32, and '\0' is
        <b> 0</b>.
      </>
    ),
    visual: <StrBoxes text="Hi C" showCodes />,
  },
  {
    mood: 'work',
    title: 'Try it: 1 byte per char',
    text: <>Pick char in the explorer: each box is 1 byte, so the addresses go up by 1. A string is just these bytes in a row.</>,
    visual: <MemoryScene />,
  },
  {
    mood: 'think',
    title: 'sizeof vs strlen',
    text: (
      <>
        <b>sizeof(s)</b> = how many boxes the array HAS (the size you booked). <b>strlen(s)</b> = how many letters come before '\0'. For{' '}
        <b>char s[20] = "Hello"</b>: sizeof is 20, strlen is 5.
      </>
    ),
  },
  {
    mood: 'happy',
    title: "'\\0' is the stop sign",
    text: (
      <>
        Put a '\0' in the middle, and the string is "cut" there. The letters after it are still in memory, but %s and strlen never see them.
      </>
    ),
  },
  {
    mood: 'sad',
    title: 'No stop sign = trouble',
    text: <>If there is no '\0' inside the array, printf keeps reading the bytes after the array until it happens to find a 0. You get garbage on screen.</>,
  },
  {
    mood: 'celebrate',
    title: 'Now you see what C sees',
    text: <>Bytes in a row, ending at 0. That's all a string is. Everything else in this module builds on this picture.</>,
  },
];

const CODES = [
  '#include <stdio.h>',
  '',
  'int main() {',
  '    char s[5] = "Hi C";',
  '    for (int i = 0; i < 5; i++) {',
  '        printf("s[%d] = %3d", i, s[i]);',
  "        if (s[i] != '\\0') printf(\"  '%c'\", s[i]);",
  '        printf("\\n");',
  '    }',
  '    return 0;',
  '}',
];

const SIZES = [
  '#include <stdio.h>',
  '#include <string.h>',
  '',
  'int main() {',
  '    char s[20] = "Hello";',
  '    printf("sizeof(s) = %d boxes booked\\n", sizeof(s));',
  '    printf("strlen(s) = %d letters\\n", strlen(s));',
  '    char t[] = "Hello";',
  '    printf("sizeof(t) = %d, strlen(t) = %d\\n", sizeof(t), strlen(t));',
  '    return 0;',
  '}',
];

const CUT = [
  '#include <stdio.h>',
  '#include <string.h>',
  '',
  'int main() {',
  '    char s[20] = "Good Morning";',
  '    printf("Before: %s (%d letters)\\n", s, strlen(s));',
  "    s[4] = '\\0';",
  '    printf("After:  %s (%d letters)\\n", s, strlen(s));',
  '    printf("s[6] is still %c\\n", s[6]);',
  '    return 0;',
  '}',
];

const PREDICT: PredictLevel[] = [
  { code: ['char s[30] = "Pune";', 'printf("%d %d", sizeof(s), strlen(s));'], output: '30 4', explain: 'Booked 30 boxes; 4 letters used.' },
  { code: ['char s[] = "Pune";', 'printf("%d", sizeof(s));'], output: '5', explain: 'Empty [ ]: C books letters + 1.' },
  { code: ['char s[10] = "AB";', 'printf("%d %d %d", s[0], s[1], s[2]);'], output: '65 66 0', explain: "ASCII codes, then the '\\0' (0)." },
  { code: ['char s[10] = "Chennai";', "s[3] = '\\0';", 'printf("%s", s);'], output: 'Che', explain: 'The string now ends at index 3.' },
];

const BUGS: Bug[] = [
  {
    code: ['char s[20] = "Hello";', 'for (int i = 0; i < sizeof(s); i++)', '    printf("%c", s[i]);'],
    question: 'It prints Hello plus 15 invisible characters. Fix?',
    options: ['Loop until strlen(s), or until s[i] == \'\\0\'', 'Use sizeof(s) - 1', 'Use %s in the loop', 'Nothing wrong'],
    answer: 0,
    fix: ['for (int i = 0; s[i] != \'\\0\'; i++)', '    printf("%c", s[i]);'],
    explain: 'sizeof counts booked boxes, not letters.',
  },
  {
    code: ["char s[10] = \"Hi\";", "if (s[2] == '0') printf(\"end\");"],
    options: ["'0' is the digit zero; the end mark is '\\0'", 'Use s[1]', 'Use =', 'Nothing wrong'],
    answer: 0,
    fix: ["if (s[2] == '\\0') printf(\"end\");"],
    explain: "'0' is 48. '\\0' is 0. Different characters!",
  },
];

const FLASH: Flashcard[] = [
  { front: 'How is a character stored?', back: 'As its ASCII number, 1 byte' },
  { front: "Value of '\\0'?", back: '0' },
  { front: "Value of '0'?", back: '48' },
  { front: 'sizeof(s) means…', back: 'Boxes the array has (booked size)' },
  { front: 'strlen(s) means…', back: "Letters before the first '\\0'" },
  { front: "'\\0' in the middle?", back: 'The string ends there; later letters are ignored' },
  { front: 'Bytes for char s[25]?', back: '25' },
];

export function StringMemory({ complete }: LessonContentProps) {
  return (
    <>
      <Section eyebrow="Start here" title="The easy version first">
        <StoryMode id="string-memory" panels={STORY} />
        <Formula
          label="Two different sizes"
          code={'sizeof(s)  vs  strlen(s)'}
          parts={[
            { text: 'sizeof(s)', explain: 'boxes booked (fixed)', color: '#7cb7ff' },
            { text: 'strlen(s)', explain: "letters before '\\0' (changes with the text)", color: '#8fe3b4' },
          ]}
        />
      </Section>

      <Section eyebrow="Play with it" title="Bytes in a row">
        <TryIt title="Memory explorer" hint="Choose char: 5 boxes take just 5 bytes, addresses 1000 to 1004.">
          <MemoryScene />
        </TryIt>
      </Section>

      <Section eyebrow="See it in a real program" title="The numbers behind the letters">
        <ProgramRunner id="str-codes" file="codes.c" goal="Print every box of the string as a number (and as a letter)." lines={CODES} />
        <TraceTable id="str-codes" lines={CODES} loopLine={4} watch={['i']} note="The last box, s[4], holds 0: the '\0'. It has no letter to show." />
      </Section>

      <Section eyebrow="Two sizes" title="sizeof vs strlen">
        <ProgramRunner id="str-sizes" file="sizes.c" goal="Booked boxes vs letters actually used." lines={SIZES} />
        <Callout kind="remember">For char t[] = "Hello", C books exactly 6 boxes, so sizeof(t) is always strlen(t) + 1.</Callout>
      </Section>

      <Section eyebrow="Experiment" title="Move the stop sign">
        <ProgramRunner id="str-cut" file="cut.c" goal="Put a '\0' in the middle of a string." lines={CUT} />
        <Callout kind="tip">Look at the memory panel after line 7: the letters "Morning" are still there, but the string now stops at the dark '\0' box.</Callout>
      </Section>

      <Section eyebrow="Guided practice" title="Complete the program">
        <FillBlanks
          id="string-memory"
          task={<>Print the booked size and the length of s.</>}
          lines={[
            ['char s[15] = "Kerala";'],
            ['printf("%d ", ', { id: 'm1', options: ['sizeof(s)', 'strlen(s)', 's', '15 - 1'], answer: 'sizeof(s)', hint: 'Booked boxes.' }, ');'],
            ['printf("%d", ', { id: 'm2', options: ['strlen(s)', 'sizeof(s)', 's[6]', 'size(s)'], answer: 'strlen(s)', hint: 'Letters before \\0.' }, ');'],
          ]}
          output={'15 6'}
        />
      </Section>

      <Section eyebrow="Think like the computer" title="Predict the output">
        <PredictOutput id="string-memory" levels={PREDICT} />
      </Section>

      <Section eyebrow="Debugging" title="Bug hunt">
        <BugHunt id="string-memory" bugs={BUGS} />
      </Section>

      <Section eyebrow="Remember it" title="Flashcards">
        <FlashCards id="string-memory" cards={FLASH} />
      </Section>

      <Section eyebrow="Revise in 30 seconds" title="Cheat sheet and common doubts">
        <CheatSheet
          title="Strings in memory"
          rows={[
            { left: 'Each char', right: '1 byte, stored as its ASCII number' },
            { left: "'\\0'", right: 'Value 0: end of text' },
            { left: 'sizeof(s)', right: 'Booked boxes' },
            { left: 'strlen(s)', right: "Letters before '\\0'" },
            { left: 'char s[] = "Hi"', right: 'sizeof = 3, strlen = 2' },
            { left: 'No \\0', right: 'printf reads garbage after the array' },
          ]}
          trick={
            <>
              <b>"sizeof = seats booked, strlen = people sitting".</b>
            </>
          }
        />
        <Doubts
          items={[
            { q: 'Does strlen count the \\0?', a: <p>No. It counts letters before the first '\0'.</p> },
            { q: 'What is in the unused boxes after "Hello" in char s[20]?', a: <p>With an initialiser, they are set to 0. Without one (char s[20]; then scanf), they keep garbage, but that's fine because '\0' ends the text first.</p> },
            { q: 'Why %d for strlen?', a: <p>strlen really returns a size_t (use %zu in modern C). %d works for small lengths and is common in labs.</p> },
          ]}
        />
      </Section>

      <Quiz
        onComplete={complete}
        questions={[
          { q: 'char s[50] = "C"; sizeof(s) and strlen(s)?', options: ['50 and 1', '2 and 1', '50 and 2', '1 and 1'], answer: 0, explain: 'Booked 50; one letter.' },
          { q: "What number is '\\0'?", options: ['48', '0', '32', '10'], answer: 1, explain: 'The null character is 0.' },
          { q: 'char s[] = "abc"; sizeof(s)?', options: ['3', '4', '1', '8'], answer: 1, explain: '3 letters + \\0.' },
          { q: "s = \"Hello\"; s[1] = '\\0'; printf(\"%s\", s);", options: ['Hello', 'H', 'ello', 'Nothing'], answer: 1, explain: 'The string now ends at index 1.' },
        ]}
      />
    </>
  );
}
