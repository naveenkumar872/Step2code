import { Callout, Quiz, Section, TryIt } from '@/components/learn/LessonKit';
import { CheatSheet, Doubts, FillBlanks, Formula, StoryMode, type StoryPanel } from '@/components/learn/EasyKit';
import { BugHunt, FlashCards, PredictOutput, type Bug, type Flashcard, type PredictLevel } from '@/components/learn/ExtraKit';
import { NamesScene } from '@/components/learn/StringScenes';
import { ProgramRunner } from '@/components/learn/ProgramRunner';
import { TraceTable } from '@/components/learn/TraceTable';
import type { LessonContentProps } from '../../LessonPage';

const STORY: StoryPanel[] = [
  {
    mood: 'talk',
    title: 'A class register',
    text: (
      <>
        One name is a char array. Many names? A <b>2D char array</b>: <b>char names[5][20]</b> = 5 rows, each row holds one name of up to 19 letters.
      </>
    ),
  },
  {
    mood: 'think',
    title: 'One index = a whole name',
    text: (
      <>
        <b>names[2]</b> (one index) is the whole third name: use it with %s, strcpy, strcmp. <b>names[2][0]</b> (two indexes) is one letter of it.
      </>
    ),
  },
  {
    mood: 'work',
    title: 'Try it: sort the register',
    text: <>Compare names with strcmp. If they're in the wrong order, swap the whole rows using strcpy and a temp.</>,
    visual: <NamesScene />,
  },
  {
    mood: 'happy',
    title: 'Read names in a loop',
    text: (
      <>
        <b>for (i = 0; i &lt; n; i++) scanf("%s", names[i]);</b> No &amp;: names[i] is already an address, just like a single string.
      </>
    ),
  },
  {
    mood: 'sad',
    title: "Rows can't be swapped with =",
    text: <>names[i] = names[j] doesn't work. Swapping two names needs three strcpy calls with a temp array.</>,
  },
  {
    mood: 'celebrate',
    title: 'Real-life data',
    text: <>Student lists, product names, city names: arrays of strings are everywhere.</>,
  },
];

const BASIC = [
  '#include <stdio.h>',
  '',
  'int main() {',
  '    char names[3][10] = {"Ravi", "Anu", "Kiran"};',
  '    for (int i = 0; i < 3; i++) {',
  '        printf("%d. %s\\n", i + 1, names[i]);',
  '    }',
  '    printf("First letter of names[2]: %c\\n", names[2][0]);',
  '    return 0;',
  '}',
];

const READ = [
  '#include <stdio.h>',
  '',
  'int main() {',
  '    char city[4][15];',
  '    for (int i = 0; i < 4; i++) {',
  '        scanf("%s", city[i]);',
  '    }',
  '    printf("Cities: ");',
  '    for (int i = 0; i < 4; i++) printf("%s ", city[i]);',
  '    printf("\\n");',
  '    return 0;',
  '}',
];

const SORT = [
  '#include <stdio.h>',
  '#include <string.h>',
  '',
  'int main() {',
  '    char names[4][10] = {"Ravi", "Anu", "Kiran", "Bala"};',
  '    char t[10];',
  '    for (int i = 0; i < 3; i++) {',
  '        for (int j = i + 1; j < 4; j++) {',
  '            if (strcmp(names[i], names[j]) > 0) {',
  '                strcpy(t, names[i]);',
  '                strcpy(names[i], names[j]);',
  '                strcpy(names[j], t);',
  '            }',
  '        }',
  '    }',
  '    for (int i = 0; i < 4; i++) printf("%s ", names[i]);',
  '    printf("\\n");',
  '    return 0;',
  '}',
];

const FIND = [
  '#include <stdio.h>',
  '#include <string.h>',
  '',
  'int main() {',
  '    char names[5][10] = {"Asha", "Bilal", "Chen", "Divya", "Esha"};',
  '    char key[10];',
  '    int pos = -1;',
  '    scanf("%s", key);',
  '    for (int i = 0; i < 5; i++) {',
  '        if (strcmp(names[i], key) == 0) {',
  '            pos = i;',
  '            break;',
  '        }',
  '    }',
  '    if (pos == -1) printf("%s is not in the class\\n", key);',
  '    else printf("%s is roll number %d\\n", key, pos + 1);',
  '    return 0;',
  '}',
];

const PREDICT: PredictLevel[] = [
  { code: ['char n[3][8] = {"Sun", "Moon", "Star"};', 'printf("%s", n[1]);'], output: 'Moon', explain: 'One index = one whole string.' },
  { code: ['char n[3][8] = {"Sun", "Moon", "Star"};', 'printf("%c", n[2][1]);'], output: 't', explain: 'Row 2 ("Star"), letter 1.' },
  { code: ['char n[3][8] = {"Sun", "Moon", "Star"};', 'printf("%d", strlen(n[1]));'], output: '4', explain: 'Moon has 4 letters.' },
  { code: ['char n[4][10];', 'printf("%d", sizeof(n));'], output: '40', explain: '4 × 10 bytes.' },
];

const BUGS: Bug[] = [
  {
    code: ['char names[5][20];', 'for (i = 0; i < 5; i++)', '    scanf("%s", &names[i][20]);'],
    options: ['Use names[i]: the whole row, no &', 'Use names[20][i]', 'Use %c', 'Nothing wrong'],
    answer: 0,
    fix: ['for (i = 0; i < 5; i++)', '    scanf("%s", names[i]);'],
    explain: 'names[i] is the address of row i. names[i][20] is outside the row!',
  },
  {
    code: ['char t[20];', 't = names[i];', 'names[i] = names[j];', 'names[j] = t;'],
    options: ['Use strcpy for each of the three lines', 'Use ==', 'Swap the indexes', 'Nothing wrong'],
    answer: 0,
    fix: ['strcpy(t, names[i]);', 'strcpy(names[i], names[j]);', 'strcpy(names[j], t);'],
    explain: 'Strings are arrays: copy them, never assign.',
  },
  {
    code: ['char names[3][5] = {"Ram", "Sita", "Lakshman"};'],
    options: ['Each row has 5 boxes; "Lakshman" needs 9', 'Use names[5][3]', 'Use single quotes', 'Nothing wrong'],
    answer: 0,
    fix: ['char names[3][10] = {"Ram", "Sita", "Lakshman"};'],
    explain: 'The second size must fit the longest name + 1.',
  },
];

const FLASH: Flashcard[] = [
  { front: <code>char n[5][20];</code>, back: '5 strings, each up to 19 letters' },
  { front: 'n[i] is…', back: 'One whole string (row i)' },
  { front: 'n[i][j] is…', back: 'One letter' },
  { front: 'Read names?', back: <code>scanf("%s", n[i]);</code> },
  { front: 'Swap two names?', back: 'strcpy(t, a); strcpy(a, b); strcpy(b, t);' },
  { front: 'Sort names?', back: 'Compare with strcmp(n[i], n[j]) > 0, then swap' },
  { front: 'Find a name?', back: 'strcmp(n[i], key) == 0' },
];

export function ArrayOfStrings({ complete }: LessonContentProps) {
  return (
    <>
      <Section eyebrow="Start here" title="The easy version first">
        <StoryMode id="array-of-strings" panels={STORY} />
        <Formula
          label="Many strings"
          code="char names[ROWS][LEN];   names[i]   names[i][j]"
          parts={[
            { text: '[ROWS]', explain: 'how many strings', color: '#7cb7ff' },
            { text: '[LEN]', explain: 'longest + 1', color: '#ffd98f' },
            { text: 'names[i]', explain: 'one whole string', color: '#8fe3b4' },
            { text: 'names[i][j]', explain: 'one letter', color: '#ff9e6b' },
          ]}
        />
      </Section>

      <Section eyebrow="See it in a real program" title="A list of names">
        <ProgramRunner id="str-names" file="names.c" goal="Store 3 names and print them." lines={BASIC} />
        <Callout kind="tip">The memory panel shows one row per name, each ending at its own '\0'.</Callout>
      </Section>

      <Section eyebrow="Input" title="Read names in a loop">
        <ProgramRunner
          id="str-cities"
          file="cities.c"
          goal="Read 4 city names."
          lines={READ}
          input={'Delhi Mumbai Pune Kochi\n'}
          inputPresets={[
            { label: 'Delhi Mumbai Pune Kochi', value: 'Delhi Mumbai Pune Kochi\n' },
            { label: 'Agra Goa Shimla Ooty', value: 'Agra Goa Shimla Ooty\n' },
          ]}
        />
        <TraceTable id="str-cities" lines={READ} loopLine={4} watch={['i', 'city']} input={'Delhi Mumbai Pune Kochi\n'} note="Each round fills one row of city. The rows below it are still ? (garbage)." />
      </Section>

      <Section eyebrow="Play with it" title="Sort the register">
        <TryIt title="Sorting names" hint="Watch the yellow rows being compared and green rows being swapped.">
          <NamesScene />
        </TryIt>
      </Section>

      <Section eyebrow="Program" title="Sort names A to Z">
        <ProgramRunner id="str-sort" file="sortnames.c" goal="Sort 4 names alphabetically with strcmp and strcpy." lines={SORT} />
        <TraceTable id="str-sort" lines={SORT} loopLine={6} watch={['i', 'names']} note="Each row is one pass of i. After pass i, the smallest remaining name has moved up to row i (selection-style)." />
      </Section>

      <Section eyebrow="Program" title="Find a student">
        <ProgramRunner
          id="str-find"
          file="findname.c"
          goal="Search for a name and print its roll number."
          lines={FIND}
          input={'Chen\n'}
          inputPresets={[
            { label: 'Chen', value: 'Chen\n' },
            { label: 'Esha', value: 'Esha\n' },
            { label: 'Farah', value: 'Farah\n' },
            { label: 'chen', value: 'chen\n' },
          ]}
        />
        <Callout kind="remember">"chen" isn't found: strcmp is case-sensitive.</Callout>
      </Section>

      <Section eyebrow="Guided practice" title="Complete the program">
        <FillBlanks
          id="array-of-strings"
          task={<>Swap names[a] and names[b].</>}
          lines={[
            ['char t[20];'],
            [{ id: 'a1', options: ['strcpy(t, names[a])', 't = names[a]', 'strcat(t, names[a])', 'strcmp(t, names[a])'], answer: 'strcpy(t, names[a])', hint: 'Save a copy first.' }, ';'],
            ['strcpy(names[a], names[b]);'],
            ['strcpy(names[b], ', { id: 'a2', options: ['t', 'names[a]', 'names[b]', '"t"'], answer: 't', hint: 'The saved name.' }, ');'],
          ]}
          output={'the two names are swapped'}
        />
      </Section>

      <Section eyebrow="Think like the computer" title="Predict the output">
        <PredictOutput id="array-of-strings" levels={PREDICT} />
      </Section>

      <Section eyebrow="Debugging" title="Bug hunt">
        <BugHunt id="array-of-strings" bugs={BUGS} />
      </Section>

      <Section eyebrow="Remember it" title="Flashcards">
        <FlashCards id="array-of-strings" cards={FLASH} />
      </Section>

      <Section eyebrow="Revise in 30 seconds" title="Cheat sheet and common doubts">
        <CheatSheet
          title="Array of strings"
          rows={[
            { left: <code>char n[R][L]</code>, right: 'R strings, L − 1 letters each' },
            { left: <code>{'{"A", "B"}'}</code>, right: 'Initialise row by row' },
            { left: <code>n[i]</code>, right: 'Whole string: %s, strcpy, strcmp' },
            { left: <code>n[i][j]</code>, right: 'One letter: %c' },
            { left: 'Swap', right: '3 × strcpy with a temp' },
            { left: 'Sort', right: 'strcmp > 0 → swap' },
          ]}
          trick={
            <>
              <b>"One index = word, two indexes = letter".</b>
            </>
          }
        />
        <Doubts
          items={[
            { q: 'Can different names have different lengths?', a: <p>Yes, each row ends at its own '\0'. But every row books the same L boxes.</p> },
            { q: 'Is there a way to avoid wasting boxes?', a: <p>An array of pointers (char *names[5]) does, but that's for the pointers module.</p> },
            { q: 'How do I read full names with spaces into rows?', a: <p>fgets(names[i], sizeof(names[i]), stdin) or scanf(" %[^\n]", names[i]).</p> },
          ]}
        />
      </Section>

      <Quiz
        onComplete={complete}
        questions={[
          { q: 'char n[10][30]; how many strings?', options: ['30', '10', '300', '29'], answer: 1, explain: 'The first size.' },
          { q: 'Which prints the 3rd name?', options: ['printf("%s", n[3])', 'printf("%s", n[2])', 'printf("%c", n[2])', 'printf("%s", n[2][0])'], answer: 1, explain: 'Index 2.' },
          { q: 'To put names in A–Z order, swap when…', options: ['strcmp(n[i], n[j]) > 0', 'strcmp(n[i], n[j]) < 0', 'n[i] > n[j]', 'strlen(n[i]) > strlen(n[j])'], answer: 0, explain: 'n[i] comes after n[j].' },
          { q: 'How do you swap two names?', options: ['=', 'strcat', 'strcpy three times with a temp', 'strcmp'], answer: 2, explain: 'Copy, not assign.' },
        ]}
      />
    </>
  );
}
