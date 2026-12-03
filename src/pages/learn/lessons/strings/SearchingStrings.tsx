import { Callout, Quiz, Section, TryIt } from '@/components/learn/LessonKit';
import { CheatSheet, Doubts, FillBlanks, Formula, StoryMode, type StoryPanel } from '@/components/learn/EasyKit';
import { BugHunt, FlashCards, PredictOutput, type Bug, type Flashcard, type PredictLevel } from '@/components/learn/ExtraKit';
import { FindScene } from '@/components/learn/StringScenes';
import { ProgramRunner } from '@/components/learn/ProgramRunner';
import { TraceTable } from '@/components/learn/TraceTable';
import type { LessonContentProps } from '../../LessonPage';

const STORY: StoryPanel[] = [
  {
    mood: 'talk',
    title: 'Ctrl + F',
    text: (
      <>
        Every app has a search box. Finding a <b>character</b> is linear search on a string. Finding a <b>word</b> means checking every starting position.
      </>
    ),
  },
  {
    mood: 'think',
    title: 'Finding one character',
    text: (
      <>
        Walk with i until s[i] == ch (found, break) or s[i] == '\0' (not found). Start pos at −1, just like searching arrays.
      </>
    ),
  },
  {
    mood: 'work',
    title: 'Try it: slide the word along',
    text: <>At every position i, compare the word letter by letter. All letters match → found. Any mismatch → slide one step.</>,
    visual: <FindScene />,
  },
  {
    mood: 'happy',
    title: 'Two loops',
    text: (
      <>
        Outer loop: start position i, up to n − m. Inner loop: k from 0, compare <b>s[i + k]</b> with <b>w[k]</b>. If k reaches m, every letter matched.
      </>
    ),
  },
  {
    mood: 'sad',
    title: 'Stop before the end',
    text: <>i + m must stay ≤ n, or s[i + k] runs past the text. That's why the outer condition is i + m &lt;= n.</>,
  },
  {
    mood: 'celebrate',
    title: 'Search and replace',
    text: <>Once you can find, you can replace: change the matched letters, or count how often a word appears.</>,
  },
];

const FINDCH = [
  '#include <stdio.h>',
  '',
  'int main() {',
  '    char s[30] = "programming";',
  '    char ch;',
  '    scanf(" %c", &ch);',
  '    int pos = -1;',
  "    for (int i = 0; s[i] != '\\0'; i++) {",
  '        if (s[i] == ch) {',
  '            pos = i;',
  '            break;',
  '        }',
  '    }',
  "    if (pos == -1) printf(\"'%c' not found\\n\", ch);",
  "    else printf(\"'%c' first appears at index %d\\n\", ch, pos);",
  '    return 0;',
  '}',
];

const FINDW = [
  '#include <stdio.h>',
  '#include <string.h>',
  '',
  'int main() {',
  '    char s[40] = "the cat sat on the mat";',
  '    char w[10] = "at";',
  '    int n = strlen(s), m = strlen(w), found = 0;',
  '    for (int i = 0; i + m <= n; i++) {',
  '        int k = 0;',
  '        while (k < m && s[i + k] == w[k]) k++;',
  '        if (k == m) {',
  '            printf("found at %d\\n", i);',
  '            found++;',
  '        }',
  '    }',
  '    printf("%d matches\\n", found);',
  '    return 0;',
  '}',
];

const REPLACE = [
  '#include <stdio.h>',
  '',
  'int main() {',
  '    char s[40] = "a-b-c-d";',
  '    int changed = 0;',
  "    for (int i = 0; s[i] != '\\0'; i++) {",
  "        if (s[i] == '-') {",
  "            s[i] = '+';",
  '            changed++;',
  '        }',
  '    }',
  '    printf("%s (%d changed)\\n", s, changed);',
  '    return 0;',
  '}',
];

const PREDICT: PredictLevel[] = [
  { code: ['// first index of \'a\' in "banana"'], output: '1', explain: 'b is at 0, a at 1.' },
  { code: ['// count "an" in "banana"'], output: '2', explain: 'At index 1 and 3.' },
  { code: ['// positions checked to find a 3-letter word in a 10-letter text'], output: '8', explain: 'i = 0 … 7, because i + 3 ≤ 10.' },
  { code: ['// does "car" contain "cart"?'], output: 'no', explain: 'The word is longer than the text: the outer loop never runs.' },
];

const BUGS: Bug[] = [
  {
    code: ["for (i = 0; s[i] != '\\0'; i++) {", '    if (s[i] == ch) printf("found");', '    else printf("not found");', '}'],
    question: 'It prints many messages. Fix?',
    options: ['Use pos = -1, break when found, decide after the loop', 'Use else if', 'Use while', 'Nothing wrong'],
    answer: 0,
    fix: ['pos = -1;', "for (i = 0; s[i] != '\\0'; i++)", '    if (s[i] == ch) { pos = i; break; }', 'if (pos == -1) printf("not found");'],
    explain: 'Same rule as array search: decide after the loop.',
  },
  {
    code: ['for (i = 0; i < n; i++) {', '    k = 0;', '    while (k < m && s[i + k] == w[k]) k++;', '    …'],
    question: 'Near the end, s[i + k] reads past the text. Fix?',
    options: ['Outer loop: i + m <= n', 'Use k <= m', 'Use i < m', 'Nothing wrong'],
    answer: 0,
    fix: ['for (i = 0; i + m <= n; i++) {'],
    explain: 'The word must fit in the remaining text.',
  },
  {
    code: ['if (s[i] == "a") count++;'],
    options: ["Compare a char with a char: 'a'", 'Use strcmp(s[i], "a")', 'Use =', 'Nothing wrong'],
    answer: 0,
    fix: ["if (s[i] == 'a') count++;"],
    explain: 's[i] is one character; "a" is a string.',
  },
];

const FLASH: Flashcard[] = [
  { front: 'Find a char?', back: 'pos = -1; loop to \\0; if (s[i] == ch) { pos = i; break; }' },
  { front: 'Find a word: outer loop?', back: <code>for (i = 0; i + m &lt;= n; i++)</code> },
  { front: 'Find a word: inner check?', back: 's[i + k] == w[k] for k = 0 … m − 1' },
  { front: 'All letters matched when…', back: 'k == m' },
  { front: 'Count a word?', back: 'found++ instead of break' },
  { front: 'Library version?', back: 'strstr(s, w) and strchr(s, c) (pointers module)' },
];

export function SearchingStrings({ complete }: LessonContentProps) {
  return (
    <>
      <Section eyebrow="Start here" title="The easy version first">
        <StoryMode id="searching-strings" panels={STORY} />
        <Formula
          label="Find a word"
          code="for (i = 0; i + m <= n; i++) { k = 0; while (k < m && s[i+k] == w[k]) k++; if (k == m) found; }"
          parts={[
            { text: 'i + m <= n', explain: 'every start where it fits', color: '#7cb7ff' },
            { text: 's[i+k] == w[k]', explain: 'compare letter by letter', color: '#ffd98f' },
            { text: 'k == m', explain: 'all letters matched', color: '#8fe3b4' },
          ]}
        />
      </Section>

      <Section eyebrow="Program 1" title="Find a character">
        <ProgramRunner
          id="str-findch"
          file="findchar.c"
          goal="Where does a character first appear?"
          lines={FINDCH}
          input={'g\n'}
          inputPresets={[
            { label: 'g', value: 'g\n' },
            { label: 'p', value: 'p\n' },
            { label: 'z', value: 'z\n' },
          ]}
        />
        <TraceTable id="str-findch" lines={FINDCH} loopLine={7} watch={['i', 'pos']} input={'g\n'} note="The table stops at i = 3: break ended the search." />
      </Section>

      <Section eyebrow="Play with it" title="Slide the word">
        <TryIt title="Word finder" hint="Search for 'the', then for 'dog'.">
          <FindScene />
        </TryIt>
      </Section>

      <Section eyebrow="Program 2" title="Find every place a word appears">
        <ProgramRunner id="str-findw" file="findword.c" goal='Find all positions of "at".' lines={FINDW} />
        <TraceTable id="str-findw" lines={FINDW} loopLine={7} watch={['i', 'found']} note="found goes up at i = 5, 9 and 20: the three places where both letters match." />
        <Callout kind="tip">The while condition checks k &lt; m first. If that's false, C never looks at s[i + k] (short-circuit &&), so it stays safe.</Callout>
      </Section>

      <Section eyebrow="Program 3" title="Search and replace">
        <ProgramRunner id="str-replace" file="replace.c" goal="Replace every - with +." lines={REPLACE} />
        <TraceTable id="str-replace" lines={REPLACE} loopLine={5} watch={['i', 's', 'changed']} />
      </Section>

      <Section eyebrow="Guided practice" title="Complete the program">
        <FillBlanks
          id="searching-strings"
          task={<>Count how many times the character ch appears in s.</>}
          lines={[
            ['int c = 0;'],
            ["for (int i = 0; ", { id: 's1', options: ["s[i] != '\\0'", 'i < sizeof(s)', 'i <= strlen(s)', 's[i] == ch'], answer: "s[i] != '\\0'", hint: 'Every letter.' }, '; i++)'],
            ['    if (s[i] == ', { id: 's2', options: ['ch', '"ch"', "'ch'", 'c'], answer: 'ch', hint: 'The character variable.' }, ') c++;'],
          ]}
          output={'(s = "banana", ch = \'a\') → 3'}
        />
      </Section>

      <Section eyebrow="Think like the computer" title="Predict the output">
        <PredictOutput id="searching-strings" levels={PREDICT} />
      </Section>

      <Section eyebrow="Debugging" title="Bug hunt">
        <BugHunt id="searching-strings" bugs={BUGS} />
      </Section>

      <Section eyebrow="Remember it" title="Flashcards">
        <FlashCards id="searching-strings" cards={FLASH} />
      </Section>

      <Section eyebrow="Revise in 30 seconds" title="Cheat sheet and common doubts">
        <CheatSheet
          title="Searching in strings"
          rows={[
            { left: 'Char', right: 'pos = -1, break on match' },
            { left: 'Not found', right: 'Decide after the loop' },
            { left: 'Word', right: 'outer i (i + m ≤ n), inner k' },
            { left: 'Match', right: 'k == m' },
            { left: 'Count', right: 'no break, found++' },
            { left: 'Replace', right: 'if (s[i] == old) s[i] = new' },
          ]}
          trick={
            <>
              <b>"Slide, compare, decide".</b>
            </>
          }
        />
        <Doubts
          items={[
            { q: 'Is there a faster way to find words?', a: <p>Yes, advanced algorithms like KMP. For class programs the simple slide-and-compare is what's expected.</p> },
            { q: 'Case-insensitive search?', a: <p>Compare tolower(s[i + k]) with tolower(w[k]).</p> },
            { q: 'Can I replace a word with a longer word?', a: <p>Yes, but you need a second array to build the result, because the letters after it must shift.</p> },
          ]}
        />
      </Section>

      <Quiz
        onComplete={complete}
        questions={[
          { q: 'pos = -1 after the search means…', options: ['Found at the start', 'Not found', 'Error', 'Found at the end'], answer: 1, explain: 'No index is negative.' },
          { q: 'Text length 12, word length 4. Start positions checked?', options: ['12', '8', '9', '4'], answer: 2, explain: 'i = 0 … 8.' },
          { q: 'A word matched when…', options: ['k == 0', 'k == m', 'i == n', 's[i] == w[0]'], answer: 1, explain: 'All m letters matched.' },
          { q: "Which compares one letter correctly?", options: ['s[i] == "x"', "s[i] == 'x'", 'strcmp(s[i], "x")', "s == 'x'"], answer: 1, explain: 'Char with char.' },
        ]}
      />
    </>
  );
}
