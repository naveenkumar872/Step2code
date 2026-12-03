import { useState } from 'react';
import { Callout, Quiz, Section, TryIt } from '@/components/learn/LessonKit';
import { GradeScene, WeatherScene } from '@/components/learn/CondScenes';
import { CheatSheet, Doubts, FillBlanks, Formula, StoryMode, type StoryPanel } from '@/components/learn/EasyKit';
import { BugHunt, FlashCards, PredictOutput, type Bug, type Flashcard, type PredictLevel } from '@/components/learn/ExtraKit';
import { GradeLadder, NestedTree } from '@/components/learn/CondKit';
import { ProgramRunner } from '@/components/learn/ProgramRunner';
import type { LessonContentProps } from '../../LessonPage';

const STORY: StoryPanel[] = [
  {
    mood: 'talk',
    title: 'Sometimes there are more than two choices',
    text: (
      <>
        A grade can be A, B, C, D or F. A traffic light can be red, yellow or green. if-else only gives two roads, so we need a way to add more.
      </>
    ),
  },
  {
    mood: 'work',
    title: 'else if adds another question',
    text: (
      <>
        Put <b>else if (…)</b> between the if and the else. You can add as many as you need. It looks like a <b>ladder</b>.
      </>
    ),
    visual: <div className="mini-code">{'if (marks >= 90)       A\nelse if (marks >= 75)  B\nelse if (marks >= 40)  Pass\nelse                   Fail'}</div>,
  },
  {
    mood: 'think',
    title: 'Top to bottom. First TRUE wins.',
    text: (
      <>
        I check the conditions <b>from the top</b>. As soon as one is true, I run its block and <b>skip everything else</b> in the ladder. If none is true, the
        final else runs.
      </>
    ),
  },
  {
    mood: 'sad',
    title: 'So the order matters!',
    text: (
      <>
        If <b>marks &gt;= 40</b> is at the top, a student with 95 stops there and gets "Pass" instead of "A". Always put the <b>strictest</b> condition first.
      </>
    ),
  },
  {
    mood: 'talk',
    title: 'Nested if: a question inside a question',
    text: (
      <>
        Sometimes the second question only makes sense after the first. "Is a bigger than b? If yes, is a also bigger than c?" Put an <b>if inside an if</b>.
      </>
    ),
    visual: <div className="mini-code">{'if (a > b) {\n    if (a > c)  → a is largest\n    else        → c is largest\n} else { … }'}</div>,
  },
  {
    mood: 'work',
    title: 'Try it: which grade do you get?',
    text: (
      <>
        Move the marks. The ladder checks from the top, stops at the <b>first TRUE</b> condition and skips the rest. If none is true, the else gives F.
      </>
    ),
    visual: <GradeScene />,
  },
  {
    mood: 'happy',
    title: 'Try it: hot, pleasant or cold?',
    text: (
      <>
        Three choices, one ladder: <b>if</b> hot, <b>else if</b> pleasant, <b>else</b> cold. Slide the temperature and watch the scene change.
      </>
    ),
    visual: <WeatherScene />,
  },
  {
    mood: 'celebrate',
    title: 'Ladder or nested?',
    text: (
      <>
        Use a <b>ladder</b> when you check one value against ranges (grades, slabs). Use <b>nested ifs</b> when the next question depends on the first answer.
      </>
    ),
  },
];

const VERSIONS: Record<string, { label: string; lines: string[]; note: string }> = {
  ladder: {
    label: 'else-if ladder',
    lines: [
      'int main() {',
      '    int marks = 95;',
      '    if (marks >= 90) {',
      '        printf("Grade A\\n");',
      '    } else if (marks >= 75) {',
      '        printf("Grade B\\n");',
      '    } else if (marks >= 40) {',
      '        printf("Pass\\n");',
      '    }',
      '    return 0;',
      '}',
    ],
    note: 'Correct: the first true condition wins and the rest are skipped. Only "Grade A" prints.',
  },
  separate: {
    label: 'Separate ifs',
    lines: [
      'int main() {',
      '    int marks = 95;',
      '    if (marks >= 90) {',
      '        printf("Grade A\\n");',
      '    }',
      '    if (marks >= 75) {',
      '        printf("Grade B\\n");',
      '    }',
      '    if (marks >= 40) {',
      '        printf("Pass\\n");',
      '    }',
      '    return 0;',
      '}',
    ],
    note: 'Bug: three separate ifs are all checked. 95 is >= 90, >= 75 and >= 40, so all three messages print!',
  },
};

function LadderVsSeparate() {
  const [v, setV] = useState<keyof typeof VERSIONS>('ladder');
  return (
    <div className="stack-sm" style={{ gap: 12 }}>
      <div className="seg">
        {(Object.keys(VERSIONS) as (keyof typeof VERSIONS)[]).map((k) => (
          <button key={k} className={v === k ? 'on' : ''} onClick={() => setV(k)}>
            {VERSIONS[k].label}
          </button>
        ))}
      </div>
      <div className={`callout ${v === 'ladder' ? 'callout-tip' : 'callout-mistake'}`} style={{ fontSize: 'var(--text-sm)' }}>
        <div>{VERSIONS[v].note}</div>
      </div>
      <ProgramRunner key={v} id={`ladder-${v}`} file="grade.c" lines={VERSIONS[v].lines} goal="marks is 95. Exactly one grade should print." />
    </div>
  );
}

const TRAFFIC = [
  '#include <stdio.h>',
  '',
  'int main() {',
  '    char light;',
  '    printf("Light colour (r/y/g): ");',
  '    scanf(" %c", &light);',
  "    if (light == 'r') {",
  '        printf("STOP\\n");',
  "    } else if (light == 'y') {",
  '        printf("Get ready\\n");',
  "    } else if (light == 'g') {",
  '        printf("GO\\n");',
  '    } else {',
  '        printf("Signal not working\\n");',
  '    }',
  '    return 0;',
  '}',
];

const LARGEST = [
  '#include <stdio.h>',
  '',
  'int main() {',
  '    int a, b, c;',
  '    scanf("%d %d %d", &a, &b, &c);',
  '    if (a >= b) {',
  '        if (a >= c)',
  '            printf("Largest: %d\\n", a);',
  '        else',
  '            printf("Largest: %d\\n", c);',
  '    } else {',
  '        if (b >= c)',
  '            printf("Largest: %d\\n", b);',
  '        else',
  '            printf("Largest: %d\\n", c);',
  '    }',
  '    return 0;',
  '}',
];

const PROGRAM = [
  '#include <stdio.h>',
  '',
  'int main() {',
  '    int marks;',
  '    printf("Enter marks: ");',
  '    scanf("%d", &marks);',
  '    if (marks >= 90) {',
  '        printf("Grade A\\n");',
  '    } else if (marks >= 75) {',
  '        printf("Grade B\\n");',
  '    } else if (marks >= 60) {',
  '        printf("Grade C\\n");',
  '    } else if (marks >= 40) {',
  '        printf("Grade D\\n");',
  '    } else {',
  '        printf("Grade F\\n");',
  '    }',
  '    return 0;',
  '}',
];

const PREDICT: PredictLevel[] = [
  { code: ['int m = 82;', 'if (m >= 90) printf("A\\n");', 'else if (m >= 75) printf("B\\n");', 'else printf("C\\n");'], output: 'B\n', explain: '82 >= 90 is false, 82 >= 75 is true, so B. The rest is skipped.' },
  { code: ['int m = 95;', 'if (m >= 40) printf("Pass\\n");', 'else if (m >= 90) printf("A\\n");'], output: 'Pass\n', explain: 'Wrong order: 95 >= 40 is already true, so the ladder stops at "Pass".' },
  { code: ['int m = 95;', 'if (m >= 90) printf("A\\n");', 'if (m >= 40) printf("Pass\\n");'], output: 'A\nPass\n', explain: 'Two separate ifs: both are checked and both are true.' },
  { code: ['int t = 15;', 'if (t >= 35) printf("Hot\\n");', 'else if (t >= 20) printf("Nice\\n");', 'else printf("Cold\\n");'], output: 'Cold\n', explain: 'Both conditions are false, so the final else runs.' },
  { code: ['int a = 4, b = 9, c = 6;', 'if (a > b) {', '    if (a > c) printf("a\\n");', '    else printf("c\\n");', '} else {', '    if (b > c) printf("b\\n");', '    else printf("c\\n");', '}'], output: 'b\n', explain: 'a > b is false, so only the else side is checked: 9 > 6, so b.' },
  { code: ['int age = 20, id = 0;', 'if (age >= 18) {', '    if (id == 1) printf("Enter\\n");', '    else printf("Show ID\\n");', '} else {', '    printf("Too young\\n");', '}'], output: 'Show ID\n', explain: 'Old enough (outer true), but no ID (inner false).' },
];

const BUGS: Bug[] = [
  {
    code: ['if (marks >= 40) printf("D");', 'else if (marks >= 60) printf("C");', 'else if (marks >= 90) printf("A");'],
    question: 'A student with 95 gets "D". Why?',
    options: ['Wrong order: check the biggest condition first', 'Use separate ifs', 'Use ==', 'Missing final else'],
    answer: 0,
    fix: ['if (marks >= 90) printf("A");', 'else if (marks >= 60) printf("C");', 'else if (marks >= 40) printf("D");'],
    explain: 'The ladder stops at the first true condition. Put the strictest first.',
  },
  {
    code: ['if (marks >= 90) printf("A\\n");', 'if (marks >= 75) printf("B\\n");', 'if (marks >= 40) printf("Pass\\n");'],
    question: 'A student with 95 sees three lines. Why?',
    options: ['Separate ifs are all checked; use else if', 'Order is wrong', 'Missing braces', '\\n is wrong'],
    answer: 0,
    fix: ['if (marks >= 90) printf("A\\n");', 'else if (marks >= 75) printf("B\\n");', 'else if (marks >= 40) printf("Pass\\n");'],
    explain: 'Only else if makes the choices exclusive.',
  },
  {
    code: ['if (x > 0) printf("positive");', 'elseif (x < 0) printf("negative");'],
    options: ['It is two words: else if', 'Use else (x < 0)', 'Use elif', 'Missing ;'],
    answer: 0,
    fix: ['if (x > 0) printf("positive");', 'else if (x < 0) printf("negative");'],
    explain: 'C has no elseif or elif keyword. Write else if with a space.',
  },
  {
    code: ['if (a > 0)', '    if (b > 0)', '        printf("both positive");', 'else', '    printf("a is not positive");'],
    question: 'When a = 5 and b = -1, it prints "a is not positive". Why?',
    options: ['The else belongs to the nearest if (b > 0); use braces', 'Use else if', 'Use &&', 'Swap a and b'],
    answer: 0,
    fix: ['if (a > 0) {', '    if (b > 0)', '        printf("both positive");', '} else {', '    printf("a is not positive");', '}'],
    explain: 'An else always pairs with the closest unmatched if. Braces make the pairing what you mean (the "dangling else" problem).',
  },
];

const FLASH: Flashcard[] = [
  { front: 'Which conditions does an else-if ladder check?', back: 'From the top, until the first true one. The rest are skipped.' },
  { front: 'When does the final else run?', back: 'Only when every condition above was false' },
  { front: 'Grade ladder: which condition goes first?', back: 'The strictest one, like marks >= 90' },
  { front: 'Three separate ifs vs an else-if ladder?', back: 'Separate ifs are ALL checked; the ladder picks only one' },
  { front: 'How do you write it: elseif, elif or else if?', back: <code>else if</code> },
  { front: 'What is a nested if?', back: 'An if inside another if' },
  { front: 'Which if does an else belong to?', back: 'The nearest unmatched if (use braces to be clear)' },
  { front: 'Ladder or nested for grade ranges?', back: 'Ladder. Nested when the second question depends on the first' },
];

export function ElseIfNested({ complete }: LessonContentProps) {
  return (
    <>
      <Section eyebrow="Start here" title="The easy version first">
        <StoryMode id="else-if-nested" panels={STORY} />
        <Formula
          label="The patterns"
          code="if (c1) {…} else if (c2) {…} else {…}      if (c1) { if (c2) {…} }"
          parts={[
            { text: 'else if', explain: 'one more question in the ladder', color: '#ffd98f' },
            { text: 'first TRUE wins', explain: 'the rest is skipped', color: '#8fe3b4' },
            { text: 'nested', explain: 'an if inside an if', color: '#7cb7ff' },
          ]}
        />
      </Section>

      <Section eyebrow="See it happen" title="The grade ladder">
        <p>
          Move the marks and watch C walk down the ladder, checking one condition at a time. Then switch to <b>Wrong order</b> and give a high mark.
        </p>
        <TryIt title="Grade ladder" hint="Try 95 in the wrong order. Which grade does the student get?">
          <GradeLadder />
        </TryIt>
        <Callout kind="remember">
          In a ladder, <b>only one</b> block ever runs: the first one whose condition is true, or the else if none is.
        </Callout>
      </Section>

      <Section eyebrow="Watch out" title="Ladder vs separate ifs">
        <p>These look almost the same, but behave very differently. Run both with marks = 95.</p>
        <TryIt title="Compare the two">
          <LadderVsSeparate />
        </TryIt>
      </Section>

      <Section eyebrow="Real life" title="Traffic light with characters">
        <p>An else-if ladder works with characters too. Pick a light colour and run it.</p>
        <ProgramRunner
          id="traffic"
          file="traffic.c"
          goal="Show the right message for each light colour."
          lines={TRAFFIC}
          input={'y\n'}
          inputPresets={[
            { label: 'r', value: 'r\n' },
            { label: 'y', value: 'y\n' },
            { label: 'g', value: 'g\n' },
            { label: 'x', value: 'x\n' },
          ]}
        />
      </Section>

      <Section eyebrow="Nested if" title="Largest of three numbers">
        <p>
          The second question depends on the first answer, so we nest one if inside another. Move the sliders and watch which questions are actually asked.
        </p>
        <TryIt title="Decision tree" hint="Make b the biggest, then c. Notice only one inner if is ever checked.">
          <NestedTree />
        </TryIt>
        <ProgramRunner
          id="largest"
          file="largest.c"
          goal="Find the largest of three numbers with nested ifs."
          lines={LARGEST}
          input={'7 12 9\n'}
          inputPresets={[
            { label: '7 12 9', value: '7 12 9\n' },
            { label: '20 5 8', value: '20 5 8\n' },
            { label: '3 4 15', value: '3 4 15\n' },
          ]}
        />
        <Callout kind="mistake" title="The dangling else">
          Without braces, an <code>else</code> belongs to the <b>nearest</b> if above it, not the one you lined it up with. With nested ifs, always use braces.
        </Callout>
      </Section>

      <Section eyebrow="See it in a real program" title="A complete C program">
        <p>A full grade calculator. Try every input and watch how many conditions are checked before one is true.</p>
        <ProgramRunner
          id="else-if-nested"
          file="grades.c"
          goal="Turn marks into a grade A to F."
          lines={PROGRAM}
          input={'78\n'}
          inputPresets={[
            { label: '95', value: '95\n' },
            { label: '78', value: '78\n' },
            { label: '62', value: '62\n' },
            { label: '45', value: '45\n' },
            { label: '20', value: '20\n' },
          ]}
        />
      </Section>

      <Section eyebrow="Guided practice" title="Complete the program">
        <FillBlanks
          id="else-if-nested"
          task={<>Describe the weather: 35 or more is Hot, 20 or more is Pleasant, anything else is Cold. The temperature is 27.</>}
          lines={[
            ['int temp = 27;'],
            ['if (temp >= ', { id: 'l1', options: ['35', '20', '0', '27'], answer: '35', hint: 'Strictest first: the Hot check (35) goes at the top.' }, ') {'],
            ['    printf("Hot\\n");'],
            ['} ', { id: 'l2', options: ['else if', 'if', 'else', 'elseif'], answer: 'else if', hint: 'Another condition in the same ladder: else if' }, ' (temp >= 20) {'],
            ['    printf("Pleasant\\n");'],
            ['} ', { id: 'l3', options: ['else', 'else if', 'if', 'or'], answer: 'else', hint: 'Everything else, no condition: else' }, ' {'],
            ['    printf("Cold\\n");'],
            ['}'],
          ]}
          output={'Pleasant\n'}
        />
      </Section>

      <Section eyebrow="Think like the computer" title="Predict the output">
        <PredictOutput id="else-if-nested" levels={PREDICT} />
      </Section>

      <Section eyebrow="Debugging" title="Bug hunt">
        <BugHunt id="else-if-nested" bugs={BUGS} />
      </Section>

      <Section eyebrow="Remember it" title="Flashcards">
        <FlashCards id="else-if-nested" cards={FLASH} />
      </Section>

      <Section eyebrow="Revise in 30 seconds" title="Cheat sheet and common doubts">
        <CheatSheet
          title="else-if ladder and nested if"
          rows={[
            { left: <code>if … else if … else</code>, right: 'Checked top to bottom; first true wins; only one block runs' },
            { left: 'Order', right: 'Strictest condition first (>= 90 before >= 40)' },
            { left: 'Final else', right: 'Runs only when every condition is false' },
            { left: 'Separate ifs', right: 'All of them are checked: several may run' },
            { left: 'Nested if', right: 'An if inside an if: the inner one is asked only if the outer one allows it' },
            { left: 'Dangling else', right: 'else pairs with the nearest if: use braces' },
          ]}
          trick={
            <>
              <b>A ladder is a queue: the first one to say "yes" gets served, everyone behind goes home.</b>
            </>
          }
        />
        <Doubts
          items={[
            { q: 'How many else ifs can I have?', a: <p>As many as you need. Each one is one more step on the ladder.</p> },
            { q: 'Is the final else compulsory?', a: <p>No, but it is a good habit: it catches unexpected values like a wrong menu choice.</p> },
            { q: 'How deep can I nest ifs?', a: <p>As deep as you like, but more than 2–3 levels gets hard to read. Combine conditions with && when you can.</p> },
            { q: 'Can I replace a nested if with &&?', a: <p>Often yes: <code>if (a &gt; b) {'{'} if (a &gt; c) … {'}'}</code> is like <code>if (a &gt; b &amp;&amp; a &gt; c)</code>. Use nesting when the inner part needs its own else.</p> },
          ]}
        />
      </Section>

      <Quiz
        onComplete={complete}
        questions={[
          { q: 'marks = 76. if (marks >= 90) A else if (marks >= 75) B else if (marks >= 40) Pass. What prints?', options: ['A', 'B', 'B and Pass', 'Pass'], answer: 1, explain: 'The first true condition is >= 75. The rest is skipped.' },
          { q: 'Why must >= 90 come before >= 40 in a grade ladder?', options: ['It is shorter', 'Otherwise high marks stop at >= 40 first', 'C requires it', 'It makes no difference'], answer: 1, explain: 'The ladder stops at the first true condition.' },
          { q: 'In a nested if, when is the inner if checked?', options: ['Always', 'Only when the outer condition allows it', 'Before the outer if', 'Never'], answer: 1, explain: 'The inner if is inside the outer block.' },
          { q: 'Which keyword spelling is correct in C?', options: ['elif', 'elseif', 'else if', 'elsif'], answer: 2, explain: 'Two words: else if.' },
        ]}
      />
    </>
  );
}
