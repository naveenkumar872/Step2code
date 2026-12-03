import { Callout, Quiz, Section, TryIt } from '@/components/learn/LessonKit';
import { CheatSheet, Doubts, FillBlanks, Formula, StoryMode, type StoryPanel } from '@/components/learn/EasyKit';
import { BugHunt, FlashCards, PredictOutput, type Bug, type Flashcard, type PredictLevel } from '@/components/learn/ExtraKit';
import { NecklaceScene, StrBoxes } from '@/components/learn/StringScenes';
import { ProgramRunner } from '@/components/learn/ProgramRunner';
import { TraceTable } from '@/components/learn/TraceTable';
import type { LessonContentProps } from '../../LessonPage';

const STORY: StoryPanel[] = [
  {
    mood: 'talk',
    title: 'Text is everywhere',
    text: (
      <>
        Names, passwords, messages, roll numbers like "21CS045". All of these are <b>text</b>. In C, a piece of text is called a <b>string</b>.
      </>
    ),
  },
  {
    mood: 'think',
    title: 'C has no "string" type',
    text: (
      <>
        Surprise: C has no special box for text. A string is just a <b>char array</b>: one character in each box, side by side. You already know arrays!
      </>
    ),
    visual: <StrBoxes text="Hello" />,
  },
  {
    mood: 'happy',
    title: 'The secret ending: \'\\0\'',
    text: (
      <>
        After the last letter, C puts a special character <b>'\0'</b> (the null character, value 0). It means <b>"the text ends here"</b>. Every string
        function looks for it.
      </>
    ),
  },
  {
    mood: 'work',
    title: 'Try it: fit your text in the boxes',
    text: <>Type a word and change the array size. Remember: you always need one extra box for '\0'.</>,
    visual: <NecklaceScene />,
  },
  {
    mood: 'sad',
    title: 'Too small = overflow',
    text: (
      <>
        "Hello" needs <b>6</b> boxes, not 5. If the array is too small, the text spills into other memory. This is a real, dangerous bug called a{' '}
        <b>buffer overflow</b>.
      </>
    ),
  },
  {
    mood: 'celebrate',
    title: '%s prints the whole string',
    text: <>printf("%s", s) prints letter after letter until it reaches '\0'. No loop needed.</>,
  },
];

const HELLO = [
  '#include <stdio.h>',
  '',
  'int main() {',
  '    char name[10] = "Aditi";',
  '    printf("Hello, %s!\\n", name);',
  '    printf("First letter: %c\\n", name[0]);',
  '    name[0] = \'S\';',
  '    printf("Changed: %s\\n", name);',
  '    return 0;',
  '}',
];

const LETTERS = [
  '#include <stdio.h>',
  '',
  'int main() {',
  '    char word[8] = "Code";',
  '    int i = 0;',
  "    while (word[i] != '\\0') {",
  '        printf("word[%d] = %c\\n", i, word[i]);',
  '        i++;',
  '    }',
  '    printf("Stopped at the \\\\0 in word[%d]\\n", i);',
  '    return 0;',
  '}',
];

const PREDICT: PredictLevel[] = [
  { code: ['char s[10] = "Bit";', 'printf("%s!", s);'], output: 'Bit!', explain: '%s prints up to the \\0.' },
  { code: ['char s[10] = "Bit";', 'printf("%c", s[1]);'], output: 'i', explain: 's[1] is the second letter.' },
  { code: ['char s[10] = "Bit";', 's[0] = \'H\';', 'printf("%s", s);'], output: 'Hit', explain: 'Each box can be changed like an array element.' },
  { code: ['char s[10] = "Hello";', 's[2] = \'\\0\';', 'printf("%s", s);'], output: 'He', explain: "printf stops at the first '\\0', even in the middle." },
];

const BUGS: Bug[] = [
  {
    code: ['char s[5] = "Hello";', 'printf("%s", s);'],
    options: ['No room for \\0: use char s[6] or bigger', 'Use %c', 'Use single quotes', 'Nothing wrong'],
    answer: 0,
    fix: ['char s[6] = "Hello";', 'printf("%s", s);'],
    explain: '5 letters + 1 for \\0 = 6 boxes. Without \\0, printf keeps reading past the array.',
  },
  {
    code: ["char s[10] = 'Hello';"],
    options: ['Text uses double quotes "…"; single quotes are for ONE char', 'Use char s', 'Use %s', 'Nothing wrong'],
    answer: 0,
    fix: ['char s[10] = "Hello";'],
    explain: "'A' is one character. \"A\" is a string (A + \\0).",
  },
  {
    code: ['char s[10] = "Hi";', 'printf("%d", s);'],
    options: ['Use %s to print a string', 'Use %c', 'Use &s', 'Nothing wrong'],
    answer: 0,
    fix: ['printf("%s", s);'],
    explain: '%d would print an address as a number. Strings need %s.',
  },
];

const FLASH: Flashcard[] = [
  { front: 'What is a string in C?', back: "A char array that ends with '\\0'" },
  { front: "What is '\\0'?", back: 'The null character (value 0). It marks the end of the text.' },
  { front: 'Boxes needed for "Hello"?', back: '6 (5 letters + \\0)' },
  { front: 'Print a whole string?', back: <code>printf("%s", s);</code> },
  { front: 'Print one letter?', back: <code>printf("%c", s[i]);</code> },
  { front: "'A' vs \"A\"?", back: "'A' is one char. \"A\" is a string: 'A' and '\\0'." },
  { front: 'What is a buffer overflow?', back: 'Writing more text than the array can hold' },
];

export function WhatIsString({ complete }: LessonContentProps) {
  return (
    <>
      <Section eyebrow="Start here" title="The easy version first">
        <StoryMode id="what-is-string" panels={STORY} />
        <Formula
          label="A string"
          code={'char name[size] = "text";'}
          parts={[
            { text: 'char', explain: 'one letter per box', color: '#7cb7ff' },
            { text: '[size]', explain: 'letters + 1 for \\0', color: '#ffd98f' },
            { text: '"text"', explain: "double quotes; C adds '\\0'", color: '#8fe3b4' },
          ]}
        />
      </Section>

      <Section eyebrow="Play with it" title="How many boxes does my text need?">
        <TryIt title="String boxes" hint="Type your own name. Then make the size smaller than the name + 1.">
          <NecklaceScene />
        </TryIt>
      </Section>

      <Section eyebrow="See it in a real program" title="Hello, name!">
        <ProgramRunner id="str-hello" file="hello.c" goal="Store a name, print it, then change one letter." lines={HELLO} />
        <Callout kind="tip">In the memory panel, the dark box is '\0'. The "+4 unused" pill shows boxes the text doesn't use.</Callout>
      </Section>

      <Section eyebrow="Trace it" title="Letter by letter until '\0'">
        <ProgramRunner id="str-letters" file="letters.c" goal="Visit every letter using the '\\0' at the end." lines={LETTERS} />
        <TraceTable id="str-letters" lines={LETTERS} loopLine={5} watch={['i']} note="The loop never needs to know the length. It just stops at '\0'." />
      </Section>

      <Section eyebrow="Real life" title="Strings you use every day">
        <div className="grid-2" style={{ gap: 12 }}>
          {[
            ['Your name', 'char name[30];'],
            ['Roll number', 'char roll[12] = "21CS045";'],
            ['Password', 'char pass[20];'],
            ['A chat message', 'char msg[200];'],
          ].map(([what, code]) => (
            <div key={what} className="card" style={{ padding: 14 }}>
              <b>{what}</b>
              <div className="mini-code" style={{ marginTop: 6 }}>
                {code}
              </div>
            </div>
          ))}
        </div>
      </Section>

      <Section eyebrow="Guided practice" title="Complete the program">
        <FillBlanks
          id="what-is-string"
          task={<>Store "Delhi" and print it.</>}
          lines={[
            ['char city[', { id: 'w1', options: ['6', '5', '4', '1'], answer: '6', hint: '5 letters + 1 for \\0.' }, '] = ', { id: 'w2', options: ['"Delhi"', "'Delhi'", 'Delhi', '{Delhi}'], answer: '"Delhi"', hint: 'Text uses double quotes.' }, ';'],
            ['printf("', { id: 'w3', options: ['%s', '%c', '%d', '%f'], answer: '%s', hint: 's for string.' }, '", city);'],
          ]}
          output={'Delhi'}
        />
      </Section>

      <Section eyebrow="Think like the computer" title="Predict the output">
        <PredictOutput id="what-is-string" levels={PREDICT} />
      </Section>

      <Section eyebrow="Debugging" title="Bug hunt">
        <BugHunt id="what-is-string" bugs={BUGS} />
      </Section>

      <Section eyebrow="Remember it" title="Flashcards">
        <FlashCards id="what-is-string" cards={FLASH} />
      </Section>

      <Section eyebrow="Revise in 30 seconds" title="Cheat sheet and common doubts">
        <CheatSheet
          title="Strings"
          rows={[
            { left: 'String', right: "char array + '\\0'" },
            { left: <code>char s[10] = "Hi";</code>, right: "H, i, \\0, then unused" },
            { left: 'Size', right: 'letters + 1' },
            { left: <code>%s</code>, right: 'Print/read a whole string' },
            { left: <code>s[i]</code>, right: 'One character (%c)' },
            { left: '"…" vs \'…\'', right: 'string vs one char' },
          ]}
          trick={
            <>
              <b>"Letters plus one".</b> Always count the '\0'.
            </>
          }
        />
        <Doubts
          items={[
            { q: "Do I have to write '\\0' myself?", a: <p>Not with "…": C adds it automatically. You add it yourself only when you build a string letter by letter.</p> },
            { q: 'Is \'\\0\' the same as \'0\'?', a: <p>No! '0' is the digit zero (value 48). '\0' is the null character (value 0).</p> },
            { q: 'Why does C not have a string type?', a: <p>C is close to the hardware: text is just bytes in a row. Languages like Python hide this; C shows you how it really works.</p> },
          ]}
        />
      </Section>

      <Quiz
        onComplete={complete}
        questions={[
          { q: 'How many boxes does "India" need?', options: ['5', '6', '4', '7'], answer: 1, explain: '5 letters + \\0.' },
          { q: "What does '\\0' mean?", options: ['The digit 0', 'End of the string', 'A space', 'A new line'], answer: 1, explain: 'It marks where the text ends.' },
          { q: 'char s[10] = "Cat"; What is s[3]?', options: ["'t'", "'\\0'", 'garbage', "'C'"], answer: 1, explain: 'Right after the last letter.' },
          { q: 'Which prints a whole string?', options: ['%c', '%d', '%s', '%f'], answer: 2, explain: 's for string.' },
        ]}
      />
    </>
  );
}
