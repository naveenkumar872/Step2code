import { useState } from 'react';
import { Play } from 'lucide-react';
import { Callout, Quiz, Section, TryIt } from '@/components/learn/LessonKit';
import { ExamScene, EvenOddScene } from '@/components/learn/CondScenes';
import { CheatSheet, Doubts, FillBlanks, Formula, StoryMode, type StoryPanel } from '@/components/learn/EasyKit';
import { BugHunt, FlashCards, PredictOutput, type Bug, type Flashcard, type PredictLevel } from '@/components/learn/ExtraKit';
import { DecisionFlow } from '@/components/learn/CondKit';
import { ProgramRunner } from '@/components/learn/ProgramRunner';
import { Robot } from '@/components/learn/Robot';
import { CodeBlock } from '@/components/ui/CodeBlock';
import { useProgress } from '@/lib/progress';
import type { LessonContentProps } from '../../LessonPage';

const STORY: StoryPanel[] = [
  {
    mood: 'talk',
    title: 'if: do it only when it is true',
    text: (
      <>
        A street light turns on <b>only if</b> it is dark. When it is not dark, it does nothing. That's a plain <b>if</b>: one block that runs only when the
        condition is true.
      </>
    ),
    visual: <div className="mini-code">{'if (dark == 1) {\n    lightOn();\n}'}</div>,
  },
  {
    mood: 'think',
    title: 'if-else: choose one of two',
    text: (
      <>
        A result is either <b>Pass</b> or <b>Fail</b>, never both and never neither. <b>else</b> gives the second road: it runs when the condition is false.
      </>
    ),
    visual: <div className="mini-code">{'if (marks >= 40) {\n    printf("Pass");\n} else {\n    printf("Fail");\n}'}</div>,
  },
  {
    mood: 'work',
    title: 'Braces { } hold the block together',
    text: (
      <>
        Everything between <b>{'{'}</b> and <b>{'}'}</b> belongs to the if. Without braces, <b>only the very next line</b> belongs to it, even if the indentation
        makes it look otherwise.
      </>
    ),
    visual: <div className="mini-code">{'if (marks >= 40)\n    printf("Pass");      ← inside\n    printf("Well done!"); ← NOT inside!'}</div>,
  },
  {
    mood: 'sad',
    title: 'Never put ; after if ( )',
    text: (
      <>
        <b>if (marks &gt;= 40);</b> ends the if right there. The block below then runs every time, pass or fail. This is a very common lab mistake.
      </>
    ),
    visual: <div className="mini-code">{'if (marks >= 40);   ← this ; is the whole if!\n    printf("Pass");  ← always runs'}</div>,
  },
  {
    mood: 'happy',
    title: 'Indent the inside',
    text: <>Push the lines inside the if 4 spaces to the right. The computer doesn't need it, but it makes the two roads easy to see for you and your teacher.</>,
  },
  {
    mood: 'work',
    title: 'Try it: pass or fail?',
    text: (
      <>
        Move the marks across 40. TRUE runs the if block (PASS and confetti). FALSE runs the else block (FAIL). Exactly one of them always happens.
      </>
    ),
    visual: <ExamScene />,
  },
  {
    mood: 'think',
    title: 'Try it: if without else',
    text: (
      <>
        Same check, but this time there is <b>no else</b>. When the marks fail, nothing happens at all: the if block is simply skipped.
      </>
    ),
    visual: <ExamScene withElse={false} />,
  },
  {
    mood: 'happy',
    title: 'Try it: even or odd?',
    text: (
      <>
        Pair up the balls. If every ball has a partner, <b>n % 2 == 0</b> is TRUE: even. If one is left alone, it is FALSE: odd.
      </>
    ),
    visual: <EvenOddScene />,
  },
  {
    mood: 'celebrate',
    title: 'Four patterns you will use forever',
    text: <>Even or odd, pass or fail, larger of two numbers, positive or negative. Every one is just an if-else. You'll run all four below.</>,
  },
];

const PARTS = [
  { t: 'if', k: 'keyword', e: 'Starts the decision. Always lowercase.' },
  { t: '(marks >= 40)', k: 'condition', e: 'The yes/no question. Worked out to 1 or 0.' },
  { t: '{', k: 'open block', e: 'The if block starts here.' },
  { t: 'printf("Pass");', k: 'if block', e: 'Runs only when the condition is TRUE.' },
  { t: '}', k: 'close block', e: 'The if block ends here.' },
  { t: 'else', k: 'keyword', e: 'Otherwise. No condition after else: it simply means "when the if was false".' },
  { t: '{', k: 'open block', e: 'The else block starts here.' },
  { t: 'printf("Fail");', k: 'else block', e: 'Runs only when the condition is FALSE.' },
  { t: '}', k: 'close block', e: 'The else block ends. Exactly one of the two blocks has run.' },
];

function Anatomy() {
  const { award } = useProgress();
  const [sel, setSel] = useState(1);
  const [seen, setSeen] = useState(new Set([1]));
  return (
    <div className="stack-sm" style={{ gap: 12 }}>
      <div className="anatomy" style={{ fontSize: 'var(--text-lg)' }}>
        {PARTS.map((p, i) => (
          <button
            key={i}
            className={i === sel ? 'on' : ''}
            onClick={() => {
              setSel(i);
              const s = new Set(seen).add(i);
              setSeen(s);
              if (s.size === PARTS.length) award('ifelse-anatomy', 10, 'Learned every part of if-else');
            }}
          >
            {p.t}
            <small>{p.k}</small>
          </button>
        ))}
      </div>
      <div className="explain-card">
        <div className="row anim-fade-up" key={sel} style={{ alignItems: 'flex-start', flexWrap: 'nowrap' }}>
          <Robot mood="talk" size={40} />
          <div className="stack-sm" style={{ gap: 4 }}>
            <span className="part">
              {PARTS[sel].t} · {PARTS[sel].k}
            </span>
            <p>{PARTS[sel].e}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function PassFail() {
  const { award } = useProgress();
  const [marks, setMarks] = useState(72);
  const [withElse, setWithElse] = useState(true);
  const [run, setRun] = useState(0);
  const ok = marks >= 40;
  const lines = withElse
    ? ['if (marks >= 40) {', '    printf("Pass");', '} else {', '    printf("Fail");', '}', 'printf("Done");']
    : ['if (marks >= 40) {', '    printf("Pass");', '}', 'printf("Done");'];
  return (
    <div className="flow-panel">
      <div className="row" style={{ gap: 24 }}>
        <label className="field" style={{ minWidth: 220 }}>
          marks = {marks}
          <input className="range" id="pf-marks" type="range" min={0} max={100} value={marks} onChange={(e) => { setMarks(Number(e.target.value)); setRun((r) => r + 1); award('pass-fail', 10, 'Watched if-else choose'); }} />
        </label>
        <div className="seg">
          <button className={withElse ? 'on' : ''} onClick={() => { setWithElse(true); setRun((r) => r + 1); }}>
            if-else
          </button>
          <button className={!withElse ? 'on' : ''} onClick={() => { setWithElse(false); setRun((r) => r + 1); }}>
            if only
          </button>
        </div>
        <button className="btn btn-secondary btn-sm" onClick={() => setRun((r) => r + 1)}>
          <Play /> Play again
        </button>
      </div>
      <div className="compare-2" style={{ alignItems: 'center' }}>
        <DecisionFlow question="marks >= 40 ?" yesText={'print "Pass"'} noText={withElse ? 'print "Fail"' : '(nothing: skip)'} noIsSkip={!withElse} answer={ok} runKey={run} />
        <div className="stack-sm" style={{ gap: 8 }}>
          <CodeBlock
            lang="c"
            lines={lines}
            active={ok ? [0, 1] : withElse ? [2, 3] : [0]}
            skipped={ok ? (withElse ? [2, 3] : []) : [1]}
          />
          <div className="out-screen" style={{ minHeight: 0 }}>
            {ok ? 'Pass' : withElse ? 'Fail' : ''}Done
          </div>
          <span className="text-sm muted">{withElse ? 'With else, exactly one of the two messages always prints.' : 'Without else, nothing prints for a fail. The program just moves on.'}</span>
        </div>
      </div>
    </div>
  );
}

const VERSIONS: Record<string, { label: string; lines: string[]; note: string }> = {
  braces: {
    label: 'With braces { }',
    lines: ['#include <stdio.h>', '', 'int main() {', '    int marks = 30;', '    if (marks >= 40) {', '        printf("Pass\\n");', '        printf("Well done!\\n");', '    }', '    printf("End\\n");', '    return 0;', '}'],
    note: 'Correct: both lines inside the braces are skipped for a fail.',
  },
  nobraces: {
    label: 'Without braces',
    lines: ['#include <stdio.h>', '', 'int main() {', '    int marks = 30;', '    if (marks >= 40)', '        printf("Pass\\n");', '        printf("Well done!\\n");', '    printf("End\\n");', '    return 0;', '}'],
    note: 'Bug: only the first printf belongs to the if. "Well done!" prints even for a fail, no matter how it is indented.',
  },
  semicolon: {
    label: 'Semicolon after if',
    lines: ['#include <stdio.h>', '', 'int main() {', '    int marks = 30;', '    if (marks >= 40);', '    {', '        printf("Pass\\n");', '    }', '    printf("End\\n");', '    return 0;', '}'],
    note: 'Bug: the ; is the whole if. The block below always runs, so a fail prints "Pass".',
  },
};

function BraceLab() {
  const [v, setV] = useState<keyof typeof VERSIONS>('braces');
  return (
    <div className="stack-sm" style={{ gap: 12 }}>
      <div className="seg">
        {(Object.keys(VERSIONS) as (keyof typeof VERSIONS)[]).map((k) => (
          <button key={k} className={v === k ? 'on' : ''} onClick={() => setV(k)}>
            {VERSIONS[k].label}
          </button>
        ))}
      </div>
      <div className={`callout ${v === 'braces' ? 'callout-tip' : 'callout-mistake'}`} style={{ fontSize: 'var(--text-sm)' }}>
        <div>{VERSIONS[v].note}</div>
      </div>
      <ProgramRunner key={v} id={`braces-${v}`} file="braces.c" lines={VERSIONS[v].lines} goal="marks is 30, so nothing about passing should print." />
    </div>
  );
}

const PATTERNS: Record<string, { label: string; lines: string[]; input: string; presets: { label: string; value: string }[] }> = {
  evenodd: {
    label: 'Even or odd',
    lines: ['int main() {', '    int n;', '    scanf("%d", &n);', '    if (n % 2 == 0) {', '        printf("%d is even\\n", n);', '    } else {', '        printf("%d is odd\\n", n);', '    }', '    return 0;', '}'],
    input: '7\n',
    presets: [
      { label: '7', value: '7\n' },
      { label: '10', value: '10\n' },
      { label: '0', value: '0\n' },
    ],
  },
  larger: {
    label: 'Larger of two',
    lines: ['int main() {', '    int a, b;', '    scanf("%d %d", &a, &b);', '    if (a > b) {', '        printf("Larger: %d\\n", a);', '    } else {', '        printf("Larger: %d\\n", b);', '    }', '    return 0;', '}'],
    input: '12 30\n',
    presets: [
      { label: '12 30', value: '12 30\n' },
      { label: '50 8', value: '50 8\n' },
      { label: '5 5', value: '5 5\n' },
    ],
  },
  sign: {
    label: 'Positive or negative',
    lines: ['int main() {', '    int x;', '    scanf("%d", &x);', '    if (x >= 0) {', '        printf("Positive or zero\\n");', '    } else {', '        printf("Negative\\n");', '    }', '    return 0;', '}'],
    input: '-4\n',
    presets: [
      { label: '-4', value: '-4\n' },
      { label: '9', value: '9\n' },
    ],
  },
  vote: {
    label: 'Can vote?',
    lines: ['int main() {', '    int age;', '    scanf("%d", &age);', '    if (age >= 18) {', '        printf("You can vote\\n");', '    } else {', '        printf("Wait %d more years\\n", 18 - age);', '    }', '    return 0;', '}'],
    input: '15\n',
    presets: [
      { label: '15', value: '15\n' },
      { label: '18', value: '18\n' },
      { label: '42', value: '42\n' },
    ],
  },
};

function Patterns() {
  const [p, setP] = useState<keyof typeof PATTERNS>('evenodd');
  const pat = PATTERNS[p];
  return (
    <div className="stack-sm" style={{ gap: 12 }}>
      <div className="prog-tabs">
        {(Object.keys(PATTERNS) as (keyof typeof PATTERNS)[]).map((k) => (
          <button key={k} className={`chip ${p === k ? 'selected' : ''}`} onClick={() => setP(k)}>
            {PATTERNS[k].label}
          </button>
        ))}
      </div>
      <ProgramRunner key={p} id={`pattern-${p}`} file={`${p}.c`} lines={pat.lines} input={pat.input} inputPresets={pat.presets} />
    </div>
  );
}

const PROGRAM = [
  '#include <stdio.h>',
  '',
  'int main() {',
  '    int marks;',
  '    printf("Enter marks: ");',
  '    scanf("%d", &marks);',
  '    if (marks >= 40) {',
  '        printf("Result: PASS\\n");',
  '        printf("Congratulations!\\n");',
  '    } else {',
  '        printf("Result: FAIL\\n");',
  '        printf("Try again next time.\\n");',
  '    }',
  '    printf("Thank you\\n");',
  '    return 0;',
  '}',
];

const PREDICT: PredictLevel[] = [
  { code: ['int t = 35;', 'if (t > 30)', '    printf("Hot\\n");', 'printf("Bye\\n");'], output: 'Hot\nBye\n', explain: '35 > 30, so Hot prints. Bye is outside the if and always prints.' },
  { code: ['int t = 20;', 'if (t > 30)', '    printf("Hot\\n");', 'else', '    printf("Nice\\n");'], output: 'Nice\n', explain: '20 > 30 is false, so else runs.' },
  { code: ['int n = 9;', 'if (n % 2 == 0)', '    printf("even\\n");', 'else', '    printf("odd\\n");'], output: 'odd\n', explain: '9 % 2 is 1, not 0.' },
  { code: ['int m = 30;', 'if (m >= 40)', '    printf("Pass\\n");', '    printf("Party\\n");'], output: 'Party\n', explain: 'No braces: only "Pass" belongs to the if. "Party" always prints.' },
  { code: ['int m = 30;', 'if (m >= 40);', '    printf("Pass\\n");'], output: 'Pass\n', explain: 'The ; after the if is an empty statement. The printf always runs.' },
  { code: ['int a = 5, b = 5;', 'if (a > b)', '    printf("a\\n");', 'else', '    printf("b\\n");'], output: 'b\n', explain: '5 > 5 is false, so else runs, even though they are equal.' },
  { code: ['int x = 0;', 'if (x)', '    printf("yes\\n");', 'else', '    printf("no\\n");'], output: 'no\n', explain: 'x is 0, which counts as false.' },
];

const BUGS: Bug[] = [
  {
    code: ['if (marks >= 40);', '    printf("Pass");'],
    options: ['Remove the ; after the if ( )', 'Add else', 'Use == ', 'printf needs braces'],
    answer: 0,
    fix: ['if (marks >= 40)', '    printf("Pass");'],
    explain: 'The ; ends the if immediately, so "Pass" always prints.',
  },
  {
    code: ['if (marks >= 40)', '    printf("Pass");', '    printf("Well done");'],
    question: '"Well done" prints even for a fail. Why?',
    options: ['Without braces only the first line belongs to the if', 'Missing else', 'Use >', 'printf order is wrong'],
    answer: 0,
    fix: ['if (marks >= 40) {', '    printf("Pass");', '    printf("Well done");', '}'],
    explain: 'Use braces whenever the block has more than one line. Indentation does not matter to C.',
  },
  {
    code: ['if (marks >= 40)', '    printf("Pass");', 'else (marks < 40)', '    printf("Fail");'],
    options: ['else never takes a condition', 'Use elseif', 'Use ==', 'Add ; after else'],
    answer: 0,
    fix: ['if (marks >= 40)', '    printf("Pass");', 'else', '    printf("Fail");'],
    explain: 'else already means "otherwise". For another condition use else if (next lesson).',
  },
  {
    code: ['if (n % 2 = 0)', '    printf("even");'],
    options: ['Use == to compare', 'Use % 2 == 1', 'Missing else', 'n must be float'],
    answer: 0,
    fix: ['if (n % 2 == 0)', '    printf("even");'],
    explain: 'n % 2 = 0 tries to store 0 and does not compile. Comparison needs ==.',
  },
  {
    code: ['if (a > b) {', '    printf("a");', '}', 'printf("---");', 'else {', '    printf("b");', '}'],
    options: ['else must come right after the if block', 'Missing ; after }', 'Use else if', 'a and b must be equal'],
    answer: 0,
    fix: ['if (a > b) {', '    printf("a");', '} else {', '    printf("b");', '}', 'printf("---");'],
    explain: 'Nothing can come between the if block and its else. The compiler says "else without a previous if".',
  },
];

const FLASH: Flashcard[] = [
  { front: 'When does the if block run?', back: 'Only when the condition is true (non-zero)' },
  { front: 'When does the else block run?', back: 'Only when the if condition is false' },
  { front: 'Can both if and else blocks run?', back: 'No. Exactly one of them runs' },
  { front: 'Without braces, what belongs to the if?', back: 'Only the very next statement' },
  { front: <>What does <code>if (x &gt; 5);</code> do?</>, back: 'Nothing! The ; ends the if; the next line always runs' },
  { front: 'Does else take a condition?', back: 'No. Use else if for another condition' },
  { front: 'Even/odd check?', back: <code>if (n % 2 == 0)</code> },
  { front: 'Should you indent the block?', back: 'Yes, 4 spaces. C ignores it, humans need it' },
];

export function IfElse({ complete }: LessonContentProps) {
  return (
    <>
      <Section eyebrow="Start here" title="The easy version first">
        <StoryMode id="if-else" panels={STORY} />
        <Formula
          label="The pattern"
          code="if (condition) { runs when true } else { runs when false }"
          parts={[
            { text: 'if (condition)', explain: 'check once', color: '#ffd98f' },
            { text: '{ … }', explain: 'the TRUE road', color: '#8fe3b4' },
            { text: 'else { … }', explain: 'the FALSE road (optional)', color: '#ff9e6b' },
          ]}
        />
      </Section>

      <Section eyebrow="Anatomy" title="Every part of an if-else">
        <TryIt title="Click each part" hint="Pay attention to what else does NOT have.">
          <Anatomy />
        </TryIt>
      </Section>

      <Section eyebrow="See it happen" title="Pass or fail?">
        <p>Move the marks and watch the ball. Then switch to "if only" and see what happens to a fail when there is no else.</p>
        <TryIt title="if-else flowchart" hint="Try 39, 40 and 41. What happens exactly at 40?">
          <PassFail />
        </TryIt>
      </Section>

      <Section eyebrow="Watch out" title="Braces and the semicolon trap">
        <p>
          Here <code>marks</code> is 30, a fail. Run all three versions. Only one is correct. Look at which lines are crossed out (skipped) in each.
        </p>
        <TryIt title="Brace lab">
          <BraceLab />
        </TryIt>
        <Callout kind="tip">Always use braces, even for a single line. It makes the bugs above impossible.</Callout>
      </Section>

      <Section eyebrow="Patterns" title="Four programs you'll write again and again">
        <p>Each pattern is a complete program. Pick one, choose the input, and run it line by line.</p>
        <Patterns />
      </Section>

      <Section eyebrow="See it in a real program" title="A complete C program">
        <p>The result program: two lines in each block. Try 72, then 35, then exactly 40.</p>
        <ProgramRunner
          id="if-else"
          file="result.c"
          goal="Print PASS or FAIL with a message, then thank the user."
          lines={PROGRAM}
          input={'72\n'}
          inputPresets={[
            { label: '72', value: '72\n' },
            { label: '35', value: '35\n' },
            { label: '40', value: '40\n' },
          ]}
        />
      </Section>

      <Section eyebrow="Guided practice" title="Complete the program">
        <FillBlanks
          id="if-else"
          task={<>Print the larger of two numbers. a is 14 and b is 25, so it should print 25.</>}
          lines={[
            ['int a = 14, b = 25;'],
            [{ id: 'e1', options: ['if', 'else', 'switch', 'while'], answer: 'if', hint: 'A decision starts with if.' }, ' (a ', { id: 'e2', options: ['>', '=', '=>', '<>'], answer: '>', hint: 'Is a bigger than b? Use >' }, ' b) {'],
            ['    printf("%d\\n", a);'],
            ['} ', { id: 'e3', options: ['else', 'else if', 'if', 'or'], answer: 'else', hint: 'Otherwise (no condition needed): else' }, ' {'],
            ['    printf("%d\\n", b);'],
            ['}'],
          ]}
          output={'25\n'}
        />
      </Section>

      <Section eyebrow="Think like the computer" title="Predict the output">
        <PredictOutput id="if-else" levels={PREDICT} />
      </Section>

      <Section eyebrow="Debugging" title="Bug hunt">
        <BugHunt id="if-else" bugs={BUGS} />
      </Section>

      <Section eyebrow="Remember it" title="Flashcards">
        <FlashCards id="if-else" cards={FLASH} />
      </Section>

      <Section eyebrow="Revise in 30 seconds" title="Cheat sheet and common doubts">
        <CheatSheet
          title="if and if-else"
          rows={[
            { left: <code>if (c) {'{ A }'}</code>, right: 'A runs only when c is true' },
            { left: <code>if (c) {'{ A }'} else {'{ B }'}</code>, right: 'A when true, B when false. Exactly one runs' },
            { left: 'No braces', right: 'Only the next single statement belongs to the if' },
            { left: <code>if (c);</code>, right: 'Bug! The ; is the whole if body' },
            { left: <code>else</code>, right: 'Never has a condition' },
            { left: 'After the if-else', right: 'The program always continues with the next line' },
          ]}
          trick={
            <>
              <b>if asks, else answers "otherwise".</b> And always wear braces: <code>{'{ }'}</code>.
            </>
          }
        />
        <Doubts
          items={[
            { q: 'Is else compulsory?', a: <p>No. Use it only when something should happen for the false case too.</p> },
            { q: 'Can I put an if inside another if?', a: <p>Yes. That's a nested if, covered in the next lesson.</p> },
            { q: 'Where should the { go: same line or next line?', a: <p>Both compile. Pick one style and use it everywhere. This course puts {'{'} on the same line.</p> },
            { q: 'Why does my compiler say "else without a previous if"?', a: <p>Something (often a stray ; or a printf) sits between the if block and the else. The else must follow the if block directly.</p> },
          ]}
        />
      </Section>

      <Quiz
        onComplete={complete}
        questions={[
          { q: 'marks is 40. Which runs for if (marks > 40) … else …?', options: ['The if block', 'The else block', 'Both', 'Neither'], answer: 1, explain: '40 > 40 is false, so else runs.' },
          { q: 'Without braces, how many statements belong to an if?', options: ['All indented lines', 'Exactly one', 'Two', 'None'], answer: 1, explain: 'Only the next single statement.' },
          { q: 'What is wrong with if (x > 0); printf("positive");?', options: ['Nothing', 'The ; makes printf always run', 'printf needs &', 'Use =>'], answer: 1, explain: 'The ; ends the if, so the printf is not part of it.' },
          { q: 'Which line is correct?', options: ['else (x < 0)', 'else if (x < 0)', 'elseif (x < 0)', 'else: (x < 0)'], answer: 1, explain: 'else has no condition; for another condition use else if.' },
        ]}
      />
    </>
  );
}
