import { Callout, Quiz, Section, TryIt } from '@/components/learn/LessonKit';
import { CheatSheet, Doubts, FillBlanks, Formula, StoryMode, type StoryPanel } from '@/components/learn/EasyKit';
import { BugHunt, FlashCards, PredictOutput, type Bug, type Flashcard, type PredictLevel } from '@/components/learn/ExtraKit';
import { CaseScene, PalinScene } from '@/components/learn/StringScenes';
import { ProgramRunner } from '@/components/learn/ProgramRunner';
import { TraceTable } from '@/components/learn/TraceTable';
import type { LessonContentProps } from '../../LessonPage';

const STORY: StoryPanel[] = [
  {
    mood: 'talk',
    title: 'The lab favourites',
    text: (
      <>
        Reverse a string, check a palindrome, change the case. These appear in almost every C lab exam. Good news: you've already done them with arrays!
      </>
    ),
  },
  {
    mood: 'work',
    title: 'Try it: palindrome with two pointers',
    text: <>Compare the first and last letters, then move inwards. Pick different words.</>,
    visual: <PalinScene />,
  },
  {
    mood: 'think',
    title: 'Reverse = swap from both ends',
    text: (
      <>
        i at the start, j = strlen(s) − 1 at the last letter. Swap s[i] and s[j], move inwards until they meet. Exactly like reversing an array, but the
        '\0' stays where it is.
      </>
    ),
  },
  {
    mood: 'happy',
    title: 'Try it: change the case',
    text: <>Letters change by 32. Everything that isn't a letter is left alone.</>,
    visual: <CaseScene />,
  },
  {
    mood: 'sad',
    title: "Don't swap the '\\0'",
    text: <>If j starts at strlen(s) instead of strlen(s) − 1, the '\0' moves to the front and the string becomes empty!</>,
  },
  {
    mood: 'celebrate',
    title: 'Strings = arrays + \\0',
    text: <>Every array trick works on strings. Just stop at the '\0' instead of n.</>,
  },
];

const REVERSE = [
  '#include <stdio.h>',
  '#include <string.h>',
  '',
  'int main() {',
  '    char s[20] = "Coding";',
  '    int i = 0, j = strlen(s) - 1;',
  '    char t;',
  '    while (i < j) {',
  '        t = s[i];',
  '        s[i] = s[j];',
  '        s[j] = t;',
  '        i++;',
  '        j--;',
  '    }',
  '    printf("Reversed: %s\\n", s);',
  '    return 0;',
  '}',
];

const PALIN = [
  '#include <stdio.h>',
  '#include <string.h>',
  '',
  'int main() {',
  '    char s[30];',
  '    scanf("%s", s);',
  '    int n = strlen(s), ok = 1;',
  '    for (int i = 0; i < n / 2; i++) {',
  '        if (s[i] != s[n - 1 - i]) {',
  '            ok = 0;',
  '            break;',
  '        }',
  '    }',
  '    if (ok) printf("%s is a palindrome\\n", s);',
  '    else printf("%s is not a palindrome\\n", s);',
  '    return 0;',
  '}',
];

const TOGGLE = [
  '#include <stdio.h>',
  '',
  'int main() {',
  '    char s[40];',
  '    fgets(s, sizeof(s), stdin);',
  "    for (int i = 0; s[i] != '\\0'; i++) {",
  "        if (s[i] >= 'a' && s[i] <= 'z') s[i] = s[i] - 32;",
  "        else if (s[i] >= 'A' && s[i] <= 'Z') s[i] = s[i] + 32;",
  '    }',
  '    printf("%s", s);',
  '    return 0;',
  '}',
];

const TITLE = [
  '#include <stdio.h>',
  '#include <ctype.h>',
  '',
  'int main() {',
  '    char s[40] = "welcome to step2code";',
  "    for (int i = 0; s[i] != '\\0'; i++) {",
  "        if (i == 0 || s[i - 1] == ' ') s[i] = toupper(s[i]);",
  '    }',
  '    puts(s);',
  '    return 0;',
  '}',
];

const PREDICT: PredictLevel[] = [
  { code: ['// reverse "abc" with the swap loop'], output: 'cba', explain: 'Only one swap (a, c); b stays in the middle.' },
  { code: ['// is "Madam" a palindrome (case matters)?'], output: 'no', explain: "'M' != 'm'. Convert to lowercase first for a fair test." },
  { code: ['char s[10] = "aBc";', "for (int i = 0; s[i]; i++) if (s[i] >= 'a' && s[i] <= 'z') s[i] -= 32;", 'printf("%s", s);'], output: 'ABC', explain: 'Only lowercase letters change.' },
  { code: ['char s[10] = "noon";', 'int n = 4, ok = 1;', 'for (int i = 0; i < n / 2; i++) if (s[i] != s[n-1-i]) ok = 0;', 'printf("%d", ok);'], output: '1', explain: 'n-n and o-o match.' },
];

const BUGS: Bug[] = [
  {
    code: ['int i = 0, j = strlen(s);', 'while (i < j) { swap s[i], s[j]; i++; j--; }'],
    question: 'The reversed string prints as nothing. Why?',
    options: ["j starts on the '\\0'; use j = strlen(s) - 1", 'Use i <= j', 'Use strrev', 'Missing braces'],
    answer: 0,
    fix: ['int i = 0, j = strlen(s) - 1;'],
    explain: "The '\\0' gets swapped to s[0], so the string is empty.",
  },
  {
    code: ['for (i = 0; i < n; i++)', '    if (s[i] != s[n - 1 - i]) ok = 0;', '    else ok = 1;'],
    question: '"abca" is reported as a palindrome. Why?',
    options: ['The else resets ok; only ever set ok = 0 inside the loop', 'Use n / 2', 'Use ==', 'Nothing wrong'],
    answer: 0,
    fix: ['ok = 1;', 'for (i = 0; i < n / 2; i++)', '    if (s[i] != s[n - 1 - i]) ok = 0;'],
    explain: 'The last comparison (a, a) sets ok back to 1. Same flag bug as the prime checker!',
  },
  {
    code: ["if (s[i] >= 'a' || s[i] <= 'z') s[i] -= 32;"],
    options: ['Use && for a range', 'Use + 32', 'Use toupper only', 'Nothing wrong'],
    answer: 0,
    fix: ["if (s[i] >= 'a' && s[i] <= 'z') s[i] -= 32;"],
    explain: 'With || every character changes, even spaces and digits.',
  },
];

const FLASH: Flashcard[] = [
  { front: 'Reverse in place?', back: 'i = 0, j = strlen(s) − 1, swap while i < j' },
  { front: 'Palindrome check?', back: 's[i] == s[n − 1 − i] for i < n / 2' },
  { front: 'To uppercase by hand?', back: "if 'a' ≤ c ≤ 'z': c − 32" },
  { front: 'Toggle case?', back: 'lower → −32, upper → +32' },
  { front: 'Title Case?', back: 'toupper when i == 0 or the previous char is a space' },
  { front: "Where does '\\0' stay when reversing?", back: 'At the end, it never moves' },
];

export function StringPrograms({ complete }: LessonContentProps) {
  return (
    <>
      <Section eyebrow="Start here" title="The easy version first">
        <StoryMode id="string-programs" panels={STORY} />
        <Formula
          label="Reverse and palindrome"
          code="i = 0, j = strlen(s) - 1;   while (i < j) { compare or swap s[i], s[j]; i++; j--; }"
          parts={[
            { text: 'j = strlen(s) - 1', explain: "last letter, not '\\0'", color: '#ffd98f' },
            { text: 'i < j', explain: 'stop when they meet', color: '#7cb7ff' },
            { text: 'compare or swap', explain: 'palindrome / reverse', color: '#8fe3b4' },
          ]}
        />
      </Section>

      <Section eyebrow="Program 1" title="Reverse a string">
        <ProgramRunner id="str-reverse" file="reverse.c" goal="Reverse Coding in place." lines={REVERSE} />
        <TraceTable id="str-reverse" lines={REVERSE} loopLine={7} watch={['i', 'j', 's']} note="3 swaps for 6 letters. The '\0' at s[6] never moves." />
      </Section>

      <Section eyebrow="Program 2" title="Palindrome check">
        <TryIt title="Two-pointer check" hint="Try hello: the very first comparison fails.">
          <PalinScene />
        </TryIt>
        <ProgramRunner
          id="str-palin"
          file="palindrome.c"
          goal="Is the word the same forwards and backwards?"
          lines={PALIN}
          input={'madam\n'}
          inputPresets={[
            { label: 'madam', value: 'madam\n' },
            { label: 'racecar', value: 'racecar\n' },
            { label: 'hello', value: 'hello\n' },
            { label: 'Madam', value: 'Madam\n' },
          ]}
        />
        <TraceTable id="str-palin" lines={PALIN} loopLine={7} watch={['i', 'ok']} input={'madam\n'} />
        <Callout kind="tip">Try "Madam": it fails because 'M' and 'm' are different characters. Convert to lowercase first for a case-insensitive check.</Callout>
      </Section>

      <Section eyebrow="Program 3" title="Toggle the case">
        <TryIt title="Case changer" hint="Pick toggle and type your name in mixed case.">
          <CaseScene />
        </TryIt>
        <ProgramRunner
          id="str-toggle"
          file="toggle.c"
          goal="Swap uppercase and lowercase letters in a line."
          lines={TOGGLE}
          input={'Hello World 2024\n'}
          inputPresets={[
            { label: 'Hello World 2024', value: 'Hello World 2024\n' },
            { label: 'sTePcOdE', value: 'sTePcOdE\n' },
          ]}
        />
      </Section>

      <Section eyebrow="Program 4" title="Title Case">
        <ProgramRunner id="str-title" file="title.c" goal="Make the first letter of every word uppercase." lines={TITLE} />
        <TraceTable id="str-title" lines={TITLE} loopLine={5} watch={['i', 's']} note="Only three boxes turn green: the first letter of each word." />
      </Section>

      <Section eyebrow="Guided practice" title="Complete the program">
        <FillBlanks
          id="string-programs"
          task={<>Reverse s in place.</>}
          lines={[
            ['int i = 0, j = ', { id: 'p1', options: ['strlen(s) - 1', 'strlen(s)', 'sizeof(s)', '0'], answer: 'strlen(s) - 1', hint: 'The last letter.' }, ';'],
            ['while (', { id: 'p2', options: ['i < j', 'i < strlen(s)', 'j > 0', 'i != j + 1'], answer: 'i < j', hint: 'Until they meet.' }, ') {'],
            ['    char t = s[i]; s[i] = s[j]; s[j] = t;'],
            ['    i++; j--;'],
            ['}'],
          ]}
          output={'("drawer") → "reward"'}
        />
      </Section>

      <Section eyebrow="Think like the computer" title="Predict the output">
        <PredictOutput id="string-programs" levels={PREDICT} />
      </Section>

      <Section eyebrow="Debugging" title="Bug hunt">
        <BugHunt id="string-programs" bugs={BUGS} />
      </Section>

      <Section eyebrow="Remember it" title="Flashcards">
        <FlashCards id="string-programs" cards={FLASH} />
      </Section>

      <Section eyebrow="Revise in 30 seconds" title="Cheat sheet and common doubts">
        <CheatSheet
          title="String programs"
          rows={[
            { left: 'Reverse', right: 'swap s[i], s[j]; i++, j--' },
            { left: 'Palindrome', right: 's[i] == s[n−1−i] for all i < n/2' },
            { left: 'Upper', right: "'a'–'z': −32 (or toupper)" },
            { left: 'Lower', right: "'A'–'Z': +32 (or tolower)" },
            { left: 'Title Case', right: 'first letter / after a space' },
            { left: 'Flag', right: 'ok = 1 before, only set 0 inside' },
          ]}
          trick={
            <>
              <b>"strlen − 1 is the last letter".</b>
            </>
          }
        />
        <Doubts
          items={[
            { q: 'How do I reverse without changing s?', a: <p>Copy backwards into another array: t[k] = s[n − 1 − k], then t[n] = '\0'.</p> },
            { q: 'How do I check "Never odd or even" (spaces, case)?', a: <p>First build a cleaned copy with only lowercase letters, then run the palindrome check on it.</p> },
            { q: 'Can I use strrev?', a: <p>Only on old Turbo C. It isn't standard C, so write your own (and exams expect you to).</p> },
          ]}
        />
      </Section>

      <Quiz
        onComplete={complete}
        questions={[
          { q: 'How many swaps to reverse "abcdef"?', options: ['6', '3', '5', '2'], answer: 1, explain: '6 / 2.' },
          { q: 'Is "Level" a palindrome with a case-sensitive check?', options: ['Yes', 'No', 'Error', 'Only with strcmp'], answer: 1, explain: "'L' != 'l'." },
          { q: "'g' - 32 is…", options: ["'G'", "'g'", '32', "'F'"], answer: 0, explain: '103 − 32 = 71 = G.' },
          { q: 'Why stop the palindrome loop at n / 2?', options: ['Speed and each pair checked once', 'C requires it', 'To skip \\0', 'Random choice'], answer: 0, explain: 'The second half was already compared.' },
        ]}
      />
    </>
  );
}
