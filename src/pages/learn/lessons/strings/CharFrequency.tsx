import { Callout, Quiz, Section, TryIt } from '@/components/learn/LessonKit';
import { CheatSheet, Doubts, FillBlanks, Formula, StoryMode, type StoryPanel } from '@/components/learn/EasyKit';
import { BugHunt, FlashCards, PredictOutput, type Bug, type Flashcard, type PredictLevel } from '@/components/learn/ExtraKit';
import { CharFreqScene } from '@/components/learn/StringScenes';
import { ProgramRunner } from '@/components/learn/ProgramRunner';
import { TraceTable } from '@/components/learn/TraceTable';
import type { LessonContentProps } from '../../LessonPage';

const STORY: StoryPanel[] = [
  {
    mood: 'talk',
    title: 'Which letter appears most?',
    text: (
      <>
        Like counting votes, but the candidates are letters a to z. Keep <b>26 counters</b> in an array: count[0] for 'a', count[1] for 'b' … count[25] for 'z'.
      </>
    ),
  },
  {
    mood: 'work',
    title: 'Try it: the letter tally',
    text: (
      <>
        The trick: <b>c − 'a'</b> turns a letter into its counter number. 'a' − 'a' = 0, 'c' − 'a' = 2. Watch the bars grow.
      </>
    ),
    visual: <CharFreqScene />,
  },
  {
    mood: 'think',
    title: 'Removing characters = writing a new string',
    text: (
      <>
        To remove spaces, use two indexes: <b>i</b> reads every character, <b>k</b> writes only the ones you keep. At the end, <b>s[k] = '\0'</b>.
      </>
    ),
  },
  {
    mood: 'happy',
    title: 'Same trick, many uses',
    text: <>Remove spaces, remove vowels, remove digits, remove repeated letters: only the "keep it?" test changes.</>,
  },
  {
    mood: 'sad',
    title: 'Watch out for uppercase',
    text: <>'A' − 'a' is −32: an out-of-bounds index! Convert to lowercase first, and skip anything that isn't a letter.</>,
  },
  {
    mood: 'celebrate',
    title: 'Arrays + strings together',
    text: <>This lesson mixes a string with an int array. That's how real programs work.</>,
  },
];

const FREQ = [
  '#include <stdio.h>',
  '#include <ctype.h>',
  '',
  'int main() {',
  '    char s[40] = "Hello World";',
  '    int count[26] = {0};',
  "    for (int i = 0; s[i] != '\\0'; i++) {",
  "        if (isalpha(s[i])) count[tolower(s[i]) - 'a']++;",
  '    }',
  '    for (int k = 0; k < 26; k++) {',
  "        if (count[k] > 0) printf(\"%c: %d\\n\", 'a' + k, count[k]);",
  '    }',
  '    return 0;',
  '}',
];

const MOST = [
  '#include <stdio.h>',
  '',
  'int main() {',
  '    char s[30];',
  '    scanf("%s", s);',
  '    int count[26] = {0}, best = 0;',
  "    for (int i = 0; s[i] != '\\0'; i++) count[s[i] - 'a']++;",
  '    for (int k = 1; k < 26; k++) {',
  '        if (count[k] > count[best]) best = k;',
  '    }',
  "    printf(\"Most common: %c (%d times)\\n\", 'a' + best, count[best]);",
  '    return 0;',
  '}',
];

const NOSPACE = [
  '#include <stdio.h>',
  '',
  'int main() {',
  '    char s[30] = "C is fun";',
  '    int k = 0;',
  "    for (int i = 0; s[i] != '\\0'; i++) {",
  "        if (s[i] != ' ') {",
  '            s[k] = s[i];',
  '            k++;',
  '        }',
  '    }',
  "    s[k] = '\\0';",
  '    printf("[%s]\\n", s);',
  '    return 0;',
  '}',
];

const NODUP = [
  '#include <stdio.h>',
  '',
  'int main() {',
  '    char s[30] = "programming";',
  '    int seen[26] = {0}, k = 0;',
  "    for (int i = 0; s[i] != '\\0'; i++) {",
  "        int c = s[i] - 'a';",
  '        if (!seen[c]) {',
  '            seen[c] = 1;',
  '            s[k] = s[i];',
  '            k++;',
  '        }',
  '    }',
  "    s[k] = '\\0';",
  '    printf("%s\\n", s);',
  '    return 0;',
  '}',
];

const PREDICT: PredictLevel[] = [
  { code: ["printf(\"%d\", 'e' - 'a');"], output: '4', explain: 'e is the 5th letter, index 4.' },
  { code: ['// count letters of "aabbb", then count[1]'], output: '3', explain: "count[1] is for 'b'." },
  { code: ['// remove spaces from " a b "'], output: 'ab', explain: 'Only a and b are kept.' },
  { code: ['// remove repeated letters from "banana"'], output: 'ban', explain: 'Each letter kept only the first time.' },
];

const BUGS: Bug[] = [
  {
    code: ["for (i = 0; s[i]; i++) count[s[i] - 'a']++;   // s = \"Hi\""],
    question: "'H' − 'a' is −25. Out of bounds! Fix?",
    options: ["Use tolower(s[i]) - 'a', and only for letters", "Use s[i] - 'A'", 'Make count[52]', 'Nothing wrong'],
    answer: 0,
    fix: ["for (i = 0; s[i]; i++) if (isalpha(s[i])) count[tolower(s[i]) - 'a']++;"],
    explain: 'Lowercase everything, and skip spaces and digits.',
  },
  {
    code: ['for (i = 0; s[i]; i++)', "    if (s[i] != ' ') { s[k] = s[i]; k++; }", 'printf("%s", s);'],
    question: '"C is fun" prints "Cisfunfun". Why?',
    options: ["Forgot s[k] = '\\0' after the loop", 'k must start at 1', 'Use a new array', 'Use ==' ],
    answer: 0,
    fix: ['for (i = 0; s[i]; i++)', "    if (s[i] != ' ') { s[k] = s[i]; k++; }", "s[k] = '\\0';"],
    explain: 'The old letters after k are still there until a new end mark is written.',
  },
  {
    code: ['int count[26];', "count[s[i] - 'a']++;"],
    options: ['Start the counters at 0: int count[26] = {0};', 'Use count[25]', 'Use char count', 'Nothing wrong'],
    answer: 0,
    fix: ['int count[26] = {0};'],
    explain: 'Counters start at 0.',
  },
];

const FLASH: Flashcard[] = [
  { front: 'Letter → counter index?', back: "tolower(c) - 'a'" },
  { front: 'Counter index → letter?', back: "'a' + k" },
  { front: 'Counters for a–z?', back: 'int count[26] = {0};' },
  { front: 'Remove characters?', back: 'i reads, k writes kept chars, then s[k] = \\0' },
  { front: 'Most common letter?', back: 'Max of count[], its index is the letter' },
  { front: 'Remove repeats?', back: 'seen[26]: keep a letter only the first time' },
];

export function CharFrequency({ complete }: LessonContentProps) {
  return (
    <>
      <Section eyebrow="Start here" title="The easy version first">
        <StoryMode id="char-frequency" panels={STORY} />
        <Formula
          label="Two tricks"
          code={"count[c - 'a']++;      if (keep) s[k++] = s[i];  …  s[k] = '\\0';"}
          parts={[
            { text: "count[c - 'a']++", explain: 'letter picks its counter', color: '#7cb7ff' },
            { text: 's[k++] = s[i]', explain: 'copy only what you keep', color: '#8fe3b4' },
            { text: "s[k] = '\\0'", explain: 'end the new text', color: '#ffd98f' },
          ]}
        />
      </Section>

      <Section eyebrow="Play with it" title="Letter tally">
        <TryIt title="Character frequency" hint="Type mississippi. Which letter wins?">
          <CharFreqScene />
        </TryIt>
      </Section>

      <Section eyebrow="Program 1" title="Count every letter">
        <ProgramRunner id="str-freq" file="freq.c" goal="Count each letter of Hello World (case-insensitive)." lines={FREQ} />
        <TraceTable id="str-freq" lines={FREQ} loopLine={6} watch={['i', 'count']} note="count has 26 boxes (shown as one row). Watch which box turns green: it's the letter's position in the alphabet." />
      </Section>

      <Section eyebrow="Program 2" title="Most common letter">
        <ProgramRunner
          id="str-most"
          file="most.c"
          goal="Find the letter that appears most often (lowercase word)."
          lines={MOST}
          input={'banana\n'}
          inputPresets={[
            { label: 'banana', value: 'banana\n' },
            { label: 'mississippi', value: 'mississippi\n' },
            { label: 'success', value: 'success\n' },
          ]}
        />
      </Section>

      <Section eyebrow="Program 3" title="Remove spaces">
        <ProgramRunner id="str-nospace" file="nospace.c" goal="Squeeze out the spaces, in the same array." lines={NOSPACE} />
        <TraceTable id="str-nospace" lines={NOSPACE} loopLine={5} watch={['i', 'k', 's']} note="k falls behind i at each space. Kept letters are copied left to box k." />
        <Callout kind="remember">After the loop, the old letters "fun" are still at the end. s[k] = '\0' cuts them off.</Callout>
      </Section>

      <Section eyebrow="Program 4" title="Remove repeated letters">
        <ProgramRunner id="str-nodup" file="nodup.c" goal="Keep each letter only the first time it appears." lines={NODUP} />
      </Section>

      <Section eyebrow="Guided practice" title="Complete the program">
        <FillBlanks
          id="char-frequency"
          task={<>Remove all digits from s.</>}
          lines={[
            ['int k = 0;'],
            ["for (int i = 0; s[i] != '\\0'; i++)"],
            ['    if (', { id: 'q1', options: ['!isdigit(s[i])', 'isdigit(s[i])', "s[i] == ' '", 's[i] > 0'], answer: '!isdigit(s[i])', hint: 'Keep it if it is NOT a digit.' }, ') s[k++] = s[i];'],
            ['s[k] = ', { id: 'q2', options: ["'\\0'", "'0'", 's[i]', "' '"], answer: "'\\0'", hint: 'End the new text.' }, ';'],
          ]}
          output={'("C99 rocks1") → "C rocks"'}
        />
      </Section>

      <Section eyebrow="Think like the computer" title="Predict the output">
        <PredictOutput id="char-frequency" levels={PREDICT} />
      </Section>

      <Section eyebrow="Debugging" title="Bug hunt">
        <BugHunt id="char-frequency" bugs={BUGS} />
      </Section>

      <Section eyebrow="Remember it" title="Flashcards">
        <FlashCards id="char-frequency" cards={FLASH} />
      </Section>

      <Section eyebrow="Revise in 30 seconds" title="Cheat sheet and common doubts">
        <CheatSheet
          title="Frequency and removing"
          rows={[
            { left: 'Counters', right: 'int count[26] = {0};' },
            { left: 'Tally', right: "count[tolower(c) - 'a']++ (letters only)" },
            { left: 'Print', right: "'a' + k : count[k]" },
            { left: 'Remove', right: 'i reads, k writes' },
            { left: 'End', right: "s[k] = '\\0'" },
            { left: 'No repeats', right: 'seen[26] flags' },
          ]}
          trick={
            <>
              <b>"Read with i, write with k".</b>
            </>
          }
        />
        <Doubts
          items={[
            { q: 'Can I count digits the same way?', a: <p>Yes: int d[10] = {0}; d[c − '0']++ for every digit c.</p> },
            { q: 'Can I count every possible character?', a: <p>Use int count[256] = {0}; and count[(unsigned char)c]++. Then every ASCII code has a counter.</p> },
            { q: 'Why not delete characters with shifting, like arrays?', a: <p>You can, but the i/k method does it in one pass instead of shifting the rest each time.</p> },
          ]}
        />
      </Section>

      <Quiz
        onComplete={complete}
        questions={[
          { q: "count index for 'z'?", options: ['26', '25', '122', '0'], answer: 1, explain: "'z' − 'a' = 25." },
          { q: 'After removing characters you must…', options: ['call strlen', "write s[k] = '\\0'", 'sort', 'nothing'], answer: 1, explain: 'End the new text.' },
          { q: '"apple" with repeats removed?', options: ['aple', 'apl', 'ale', 'apple'], answer: 0, explain: 'The second p is dropped.' },
          { q: "Why tolower before - 'a'?", options: ['Style', "Uppercase - 'a' is negative: out of bounds", 'Speed', 'Required by isalpha'], answer: 1, explain: "'A' − 'a' = −32." },
        ]}
      />
    </>
  );
}
