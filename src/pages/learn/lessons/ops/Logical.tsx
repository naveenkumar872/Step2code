import { useMemo, useState } from 'react';
import { Callout, Quiz, Section, TryIt } from '@/components/learn/LessonKit';
import { CheatSheet, Doubts, FillBlanks, Formula, StoryMode, type StoryPanel } from '@/components/learn/EasyKit';
import { BugHunt, FlashCards, PredictOutput, type Bug, type Flashcard, type PredictLevel } from '@/components/learn/ExtraKit';
import { ExprStepper, ResultTable } from '@/components/learn/OpKit';
import { Robot } from '@/components/learn/Robot';
import { ProgramRunner } from '@/components/learn/ProgramRunner';
import { mk, trace, type Env } from '@/lib/cexpr';
import { useProgress } from '@/lib/progress';
import type { LessonContentProps } from '../../LessonPage';

const EQ_ENV: Env = { x: mk('int', 3) };
const SC_ENV: Env = { x: mk('int', 0) };
const TRUTHY_ENV: Env = {};

const STORY: StoryPanel[] = [
  {
    mood: 'talk',
    title: 'I can answer yes/no questions',
    text: (
      <>
        Ask me "is 10 greater than 3?" and I answer with a number: <b>1 means yes (true)</b>, <b>0 means no (false)</b>. That's all true and false are in
        C.
      </>
    ),
    visual: <div className="mini-code">{'10 > 3   →  1   (yes)\n 2 > 3   →  0   (no)'}</div>,
  },
  {
    mood: 'think',
    title: '= and == are NOT the same',
    text: (
      <>
        One <b>=</b> puts a value into a box. Two <b>==</b> ask a question: "are these equal?" Mixing them up is the number one beginner bug.
      </>
    ),
    visual: <div className="mini-code">{'x = 5    // store 5 in x\nx == 5   // is x equal to 5? → 1 or 0'}</div>,
  },
  {
    mood: 'work',
    title: 'Six ways to compare',
    text: <>These six operators compare two values and always give 1 or 0.</>,
    visual: <div className="mini-code">{'<   less than           <=  less or equal\n>   greater than        >=  greater or equal\n==  equal               !=  not equal'}</div>,
  },
  {
    mood: 'talk',
    title: '&& means AND: both must be yes',
    text: (
      <>
        To sit the exam you need attendance ≥ 75 <b>and</b> marks ≥ 40. If even one is no, the answer is no. In C that's <b>&&</b>.
      </>
    ),
    visual: <div className="mini-code">attendance &gt;= 75 &amp;&amp; marks &gt;= 40</div>,
  },
  {
    mood: 'happy',
    title: '|| means OR: one yes is enough',
    text: (
      <>
        Free museum entry if you're a student <b>or</b> under 12. Either one is enough. In C that's <b>||</b> (two vertical bars, the key above Enter).
      </>
    ),
    visual: <div className="mini-code">isStudent || age &lt; 12</div>,
  },
  {
    mood: 'celebrate',
    title: '! flips the answer',
    text: (
      <>
        <b>!</b> means NOT. It turns yes into no and no into yes: <b>!1 is 0</b>, <b>!0 is 1</b>. Now you can build any rule!
      </>
    ),
    visual: <div className="mini-code">{'!(10 > 3)  →  !1  →  0'}</div>,
  },
];

function CompareBoard() {
  const { award } = useProgress();
  const [a, setA] = useState(7);
  const [b, setB] = useState(5);
  const ops = ['<', '<=', '>', '>=', '==', '!='];
  return (
    <div className="stack-sm" style={{ gap: 14 }}>
      <div className="row" style={{ gap: 24 }}>
        <label className="field" style={{ minWidth: 180 }}>
          a = {a}
          <input className="range" id="cmp-a" type="range" min={0} max={10} value={a} onChange={(e) => { setA(Number(e.target.value)); award('compare-board', 5, 'Compared numbers'); }} />
        </label>
        <label className="field" style={{ minWidth: 180 }}>
          b = {b}
          <input className="range" id="cmp-b" type="range" min={0} max={10} value={b} onChange={(e) => { setB(Number(e.target.value)); award('compare-board', 5, 'Compared numbers'); }} />
        </label>
      </div>
      <div className="cmp-board">
        {ops.map((op) => {
          const v = trace(`${a} ${op} ${b}`, {}).value?.v ?? 0;
          return (
            <div key={op} className={`cmp ${v ? 'on' : ''}`}>
              <span>
                {a} {op} {b}
              </span>
              <span className="lamp">{v}</span>
            </div>
          );
        })}
      </div>
      <p className="text-sm muted">Lit lamp = 1 (true). Make a and b equal and watch which lamps change.</p>
    </div>
  );
}

// ------------- Logic circuits: AND is series, OR is parallel -------------

function Switch({ x, y, closed, label }: { x: number; y: number; closed: boolean; label: string }) {
  return (
    <g>
      <circle cx={x} cy={y} r="4" fill="var(--gray-700)" />
      <circle cx={x + 40} cy={y} r="4" fill="var(--gray-700)" />
      <line className={`switch-line ${closed ? '' : 'open'}`} x1={x} y1={y} x2={x + 40} y2={y} />
      <text x={x + 20} y={y + 22} textAnchor="middle">
        {label}
      </text>
    </g>
  );
}

function Bulb({ x, y, on }: { x: number; y: number; on: boolean }) {
  return (
    <g>
      <circle className={`bulb ${on ? 'on' : ''}`} cx={x} cy={y} r="14" />
      <path d={`M${x - 5} ${y + 2} q5 -10 10 0`} stroke="var(--gray-500)" strokeWidth="2" fill="none" />
    </g>
  );
}

function LogicCircuits() {
  const { award } = useProgress();
  const [A, setA] = useState(true);
  const [B, setB] = useState(false);
  const and = A && B;
  const or = A || B;
  const toggle = (which: 'A' | 'B') => {
    if (which === 'A') setA(!A);
    else setB(!B);
    award('circuits', 10, 'Built AND / OR circuits');
  };
  return (
    <div className="stack-sm" style={{ gap: 16 }}>
      <div className="toggle-switches">
        {(['A', 'B'] as const).map((k) => {
          const on = k === 'A' ? A : B;
          return (
            <button key={k} className={`sw ${on ? 'on' : ''}`} onClick={() => toggle(k)} aria-pressed={on}>
              <span className="knob" />
              {k} = {on ? 1 : 0}
            </button>
          );
        })}
      </div>
      <div className="circuits">
        <div className="circuit">
          <div className="circuit-head">
            <span>A &amp;&amp; B</span>
            <span className={`lamp ${and ? 'on' : ''}`}>{and ? 1 : 0}</span>
          </div>
          <svg viewBox="0 0 280 110" role="img" aria-label="AND: switches in a line">
            <path className={`wire ${and ? 'live' : ''}`} d="M20 40 H60 M100 40 H140 M180 40 H226 M254 40 H266 V90 H20 V40" />
            <Switch x={60} y={40} closed={A} label="A" />
            <Switch x={140} y={40} closed={B} label="B" />
            <Bulb x={240} y={40} on={and} />
            <rect x="8" y="58" width="24" height="14" rx="3" fill="var(--gray-700)" />
          </svg>
          <span className="text-sm muted">Switches in one line: the light needs <b>both</b> closed.</span>
        </div>
        <div className="circuit">
          <div className="circuit-head">
            <span>A || B</span>
            <span className={`lamp ${or ? 'on' : ''}`}>{or ? 1 : 0}</span>
          </div>
          <svg viewBox="0 0 280 140" role="img" aria-label="OR: switches side by side">
            <path className={`wire ${or ? 'live' : ''}`} d="M20 30 H40 V25 H90 M130 25 H180 V30 H226 M40 30 V80 H90 M130 80 H180 V30 M254 30 H266 V125 H20 V30" />
            <Switch x={90} y={25} closed={A} label="A" />
            <Switch x={90} y={80} closed={B} label="B" />
            <Bulb x={240} y={30} on={or} />
          </svg>
          <span className="text-sm muted">Two paths side by side: <b>either</b> one closed lights it.</span>
        </div>
        <div className="circuit">
          <div className="circuit-head">
            <span>!A</span>
            <span className={`lamp ${!A ? 'on' : ''}`}>{A ? 0 : 1}</span>
          </div>
          <svg viewBox="0 0 280 110" role="img" aria-label="NOT: opposite of A">
            <path className={`wire ${!A ? 'live' : ''}`} d="M20 40 H110 M150 40 H226 M254 40 H266 V90 H20 V40" />
            <Switch x={110} y={40} closed={!A} label="NOT A" />
            <Bulb x={240} y={40} on={!A} />
          </svg>
          <span className="text-sm muted">A flipped switch: ON when A is OFF.</span>
        </div>
      </div>
      <div className="card table-wrap">
        <table className="table truth">
          <thead>
            <tr>
              <th>A</th>
              <th>B</th>
              <th>A &amp;&amp; B</th>
              <th>A || B</th>
              <th>!A</th>
            </tr>
          </thead>
          <tbody>
            {[
              [0, 0],
              [0, 1],
              [1, 0],
              [1, 1],
            ].map(([x, y]) => (
              <tr key={`${x}${y}`} className={Number(A) === x && Number(B) === y ? 'now' : ''}>
                <td>{x}</td>
                <td>{y}</td>
                <td>{x && y ? 1 : 0}</td>
                <td>{x || y ? 1 : 0}</td>
                <td>{x ? 0 : 1}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Eligibility() {
  const [att, setAtt] = useState(82);
  const [marks, setMarks] = useState(35);
  const [fee, setFee] = useState(true);
  const env = useMemo<Env>(() => ({ attendance: mk('int', att), marks: mk('int', marks), feePaid: mk('int', fee ? 1 : 0) }), [att, marks, fee]);
  const expr = 'attendance >= 75 && marks >= 40 && feePaid';
  const ok = trace(expr, env).value?.v === 1;
  return (
    <div className="stack-sm" style={{ gap: 14 }}>
      <div className="row" style={{ gap: 24 }}>
        <label className="field" style={{ minWidth: 170 }}>
          Attendance: {att}%
          <input className="range" id="el-att" type="range" min={0} max={100} value={att} onChange={(e) => setAtt(Number(e.target.value))} />
        </label>
        <label className="field" style={{ minWidth: 170 }}>
          Internal marks: {marks}
          <input className="range" id="el-marks" type="range" min={0} max={100} value={marks} onChange={(e) => setMarks(Number(e.target.value))} />
        </label>
        <button className={`sw ${fee ? 'on' : ''}`} onClick={() => setFee(!fee)} aria-pressed={fee}>
          <span className="knob" />
          feePaid = {fee ? 1 : 0}
        </button>
      </div>
      <div className={`result-row anim-pop ${ok ? '' : 'bad-row'}`} key={String(ok)} style={ok ? undefined : { background: 'var(--error-50)', borderColor: 'var(--error-100)' }}>
        <Robot mood={ok ? 'celebrate' : 'sad'} size={48} />
        <div>
          <b style={{ fontSize: 'var(--text-lg)' }}>{ok ? 'Eligible to write the exam' : 'Not eligible'}</b>
          <div className="text-sm">
            {ok ? 'All three conditions are true, so && gives 1.' : 'At least one condition is false, so the whole && is 0. Fix the red one!'}
          </div>
        </div>
      </div>
      <ExprStepper id="eligibility" env={env} initial={expr} editable={false} />
    </div>
  );
}

function AgeRange() {
  const [age, setAge] = useState(5);
  const env = useMemo<Env>(() => ({ age: mk('int', age) }), [age]);
  const good = trace('age >= 18 && age <= 60', env).value?.v;
  const bad = trace('18 <= age <= 60', env).value?.v;
  return (
    <div className="stack-sm" style={{ gap: 14 }}>
      <label className="field" style={{ maxWidth: 320 }}>
        age = {age}
        <input className="range" id="range-age" type="range" min={0} max={90} value={age} onChange={(e) => setAge(Number(e.target.value))} />
      </label>
      <div className="compare-2">
        <div className="formula-case good">
          <code>age &gt;= 18 &amp;&amp; age &lt;= 60</code>
          <span className="res">→ {good}</span>
          <span className="text-sm">{good ? 'In range' : 'Out of range'}. Correct for every age.</span>
        </div>
        <div className="formula-case bad">
          <code>18 &lt;= age &lt;= 60</code>
          <span className="res">→ {bad}</span>
          <span className="text-sm">Always 1! Move the slider: it never changes.</span>
        </div>
      </div>
      <ExprStepper id="range-trap" env={env} initial="18 <= age <= 60" editable={false} />
    </div>
  );
}

const PREDICT: PredictLevel[] = [
  { code: ['printf("%d\\n", 10 > 3);'], output: '1\n', explain: 'True is printed as 1.' },
  { code: ['printf("%d\\n", 4 == 5);'], output: '0\n', explain: '4 is not equal to 5, so false: 0.' },
  { code: ['int a = 5;', 'printf("%d %d\\n", a >= 5, a != 5);'], output: '1 0\n', explain: '5 >= 5 is true (equal counts). 5 != 5 is false.' },
  { code: ['printf("%d\\n", 3 > 1 && 2 > 5);'], output: '0\n', explain: 'The left is true but the right is false. && needs both.' },
  { code: ['printf("%d\\n", 3 > 1 || 2 > 5);'], output: '1\n', explain: 'The left is true, so || is already true.' },
  { code: ['printf("%d\\n", !(7 > 2));'], output: '0\n', explain: '7 > 2 is 1, and ! flips it to 0.' },
  { code: ['int x = 3;', 'printf("%d\\n", x = 10);', 'printf("%d\\n", x);'], output: '10\n10\n', explain: 'x = 10 is not a comparison. It stores 10 in x and gives 10. x has changed!' },
  { code: ['int age = 5;', 'printf("%d\\n", 18 <= age <= 60);'], output: '1\n', explain: '18 <= 5 is 0, then 0 <= 60 is 1. Chained comparisons don\'t work like maths.' },
  { code: ['printf("%d\\n", !0 + !5);'], output: '1\n', explain: '!0 is 1. 5 is non-zero (true), so !5 is 0. 1 + 0 = 1.' },
];

const BUGS: Bug[] = [
  {
    code: ['int marks = 35;', 'int full = (marks = 100);'],
    question: 'The goal was to check if marks is 100. What went wrong?',
    options: ['= stores a value; comparing needs ==', 'Brackets are not allowed', 'full must be float', '100 must be in quotes'],
    answer: 0,
    fix: ['int marks = 35;', 'int full = (marks == 100);'],
    explain: 'marks = 100 overwrote marks with 100 and gave 100 (true). == only asks the question.',
  },
  {
    code: ['int ok = age > 18 && < 60;'],
    options: ['Each side needs a full comparison: age < 60', '&& must be ||', '60 must be 60.0', 'Use => instead'],
    answer: 0,
    fix: ['int ok = age > 18 && age < 60;'],
    explain: 'C does not remember "age" for the second part. Write the variable again on each side.',
  },
  {
    code: ['int teen = 13 <= age <= 19;'],
    options: ['Chained comparisons don\'t work; use 13 <= age && age <= 19', 'Use = instead of <=', 'teen must be char', 'Nothing is wrong'],
    answer: 0,
    fix: ['int teen = 13 <= age && age <= 19;'],
    explain: '13 <= age gives 0 or 1, and 0 or 1 is always <= 19, so the result is always 1.',
  },
  {
    code: ['int ok = a => b;'],
    options: ['The operator is >=, not =>', 'Missing &&', 'a and b need quotes', 'ok must be float'],
    answer: 0,
    fix: ['int ok = a >= b;'],
    explain: 'Say it the way you read it: "greater than or equal" → > then =.',
  },
  {
    code: ['int ok = x > 0 and y > 0;'],
    options: ['C uses && for AND, not the word "and"', 'Use & instead', '0 must be 0.0', 'Missing brackets'],
    answer: 0,
    fix: ['int ok = x > 0 && y > 0;'],
    explain: 'Python uses and/or/not. C uses && || !.',
  },
  {
    code: ['int ok = 100 / x > 5 && x != 0;'],
    question: 'This crashes when x is 0. Why?',
    options: ['The division runs before the zero check; put x != 0 first', '&& is wrong here', '100 must be 100.0', 'x must be float'],
    answer: 0,
    fix: ['int ok = x != 0 && 100 / x > 5;'],
    explain: '&& checks left to right and stops early when the left is false. Put the safety check first.',
  },
];

const FLASH: Flashcard[] = [
  { front: 'What number means true in C?', back: '1 (and any non-zero value counts as true)' },
  { front: 'What number means false?', back: '0' },
  { front: <>Difference between <code>=</code> and <code>==</code>?</>, back: '= stores a value. == asks "are they equal?"' },
  { front: <>Not equal to?</>, back: <code>!=</code> },
  { front: <>When is <code>A &amp;&amp; B</code> true?</>, back: 'Only when both are true' },
  { front: <>When is <code>A || B</code> true?</>, back: 'When at least one is true' },
  { front: <><code>!0</code> and <code>!7</code>?</>, back: '1 and 0' },
  { front: 'How do you check 18 ≤ age ≤ 60?', back: <code>age &gt;= 18 &amp;&amp; age &lt;= 60</code> },
  { front: 'What is short-circuit?', back: '&& stops if the left is false; || stops if the left is true. The right side is skipped.' },
];

export function Logical({ complete }: LessonContentProps) {
  return (
    <>
      <Section eyebrow="Start here" title="The easy version first">
        <StoryMode id="logical" panels={STORY} />
        <Formula
          label="The pattern"
          code="(a > b) && (c != 0) || !done"
          parts={[
            { text: '> < >= <= == !=', explain: 'compare → 1 or 0', color: '#7cb7ff' },
            { text: '&&', explain: 'both true', color: '#8fe3b4' },
            { text: '||', explain: 'at least one true', color: '#ffd98f' },
            { text: '!', explain: 'flip', color: '#ff9e6b' },
          ]}
        />
      </Section>

      <Section eyebrow="Relational operators" title="Compare two numbers">
        <p>Each comparison answers a yes/no question. Move the sliders and watch the six answers light up.</p>
        <TryIt title="Comparison board" hint="Set a and b to the same number. Which lamps turn on?">
          <CompareBoard />
        </TryIt>
      </Section>

      <Section eyebrow="The number one trap" title="= stores, == compares">
        <p>
          Here <code>x</code> starts at 3. Compare <code>x == 5</code> with <code>x = 5</code> and watch the box for x. One asks a question; the other changes
          your variable!
        </p>
        <TryIt title="Watch x" hint="Run x == 5 first, then x = 5.">
          <ExprStepper id="eq-trap" env={EQ_ENV} initial="x == 5" presets={['x == 5', 'x = 5', 'x == 3', 'x != 3']} />
        </TryIt>
        <Callout kind="mistake">
          Writing <code>=</code> when you meant <code>==</code> compiles without an error, so it is very hard to spot. Read <code>==</code> aloud as "is equal
          to?".
        </Callout>
      </Section>

      <Section eyebrow="Logical operators" title="AND, OR, NOT are just switches">
        <p>
          Think of each condition as a switch: closed = 1 (true), open = 0 (false). <b>AND</b> puts switches in a line, <b>OR</b> puts them side by side.
          Flip the switches and watch the current flow.
        </p>
        <TryIt title="Logic circuits" hint="Find the only combination that lights the AND bulb.">
          <LogicCircuits />
        </TryIt>
      </Section>

      <Section eyebrow="Real life" title="Can you write the exam?">
        <p>A real college rule, written in C. Change the values, then watch C check the conditions one by one.</p>
        <TryIt title="Exam eligibility checker" hint="Marks start below 40. Fix it and watch the answer change.">
          <Eligibility />
        </TryIt>
      </Section>

      <Section eyebrow="Watch out" title="Checking a range: 18 ≤ age ≤ 60">
        <p>In maths you write 18 ≤ age ≤ 60. In C that compiles, but it is wrong. Move the age slider and compare the two versions.</p>
        <TryIt title="Range checker" hint="Try age 5 and age 75. The wrong version still says 1!">
          <AgeRange />
        </TryIt>
      </Section>

      <Section eyebrow="Clever trick" title="Short-circuit: C stops early">
        <p>
          With <code>&&</code>, if the left side is already false, C <b>doesn't even look</b> at the right side. With <code>||</code>, if the left is true, it
          stops too. This lets you put a safety check first.
        </p>
        <TryIt title="x is 0. Will it crash?" hint="Run both. The order of the two checks decides everything.">
          <ExprStepper id="short-circuit" env={SC_ENV} initial="x != 0 && 100 / x > 5" presets={['x != 0 && 100 / x > 5', '100 / x > 5 && x != 0', 'x == 0 || 100 / x > 5']} />
        </TryIt>
        <p>In C, any non-zero value counts as true, not just 1:</p>
        <ResultTable
          env={TRUTHY_ENV}
          rows={[
            { expr: '!0', note: '0 is false, so NOT gives 1' },
            { expr: '!5', note: '5 is non-zero = true, so NOT gives 0' },
            { expr: '5 && 3', note: 'Both non-zero → 1' },
            { expr: '-1 || 0', note: '-1 is non-zero = true' },
          ]}
        />
      </Section>

      <Section eyebrow="See it in a real program" title="A complete C program">
        <p>A complete program with relational and logical operators. Watch <code>eligible</code> change from 0 to 1 when the marks go up.</p>
        <ProgramRunner
          id="logical"
          file="exam.c"
          goal="Check if a student can write the exam, before and after a re-test."
          lines={[
            "#include <stdio.h>",
            "",
            "int main() {",
            "    int attendance = 82, marks = 35;",
            "    int eligible = attendance >= 75 && marks >= 40;",
            "    printf(\"Eligible: %d\n\", eligible);",
            "    marks = marks + 10;               // re-test",
            "    eligible = attendance >= 75 && marks >= 40;",
            "    printf(\"After re-test: %d\n\", eligible);",
            "    return 0;",
            "}",
          ]}
        />
      </Section>

      <Section eyebrow="Guided practice" title="Complete the program">
        <FillBlanks
          id="logical"
          task={<>Check the exam rules: eligible needs attendance at least 75 AND marks at least 40. Topper needs marks above 90 OR full attendance.</>}
          lines={[
            ['int attendance = 82, marks = 55;'],
            [
              'int eligible = attendance ',
              { id: 'l1', options: ['>=', '=>', '=', '>'], answer: '>=', hint: '"At least 75" includes 75 itself: >=' },
              ' 75 ',
              { id: 'l2', options: ['&&', '||', '&', 'and'], answer: '&&', hint: 'Both rules must be true: &&' },
              ' marks >= 40;',
            ],
            [
              'int topper = marks > 90 ',
              { id: 'l3', options: ['||', '&&', '|', 'or'], answer: '||', hint: 'One of the two is enough: ||' },
              ' attendance ',
              { id: 'l4', options: ['==', '=', '!=', '>='], answer: '==', hint: 'We are asking "is it equal to 100?": ==' },
              ' 100;',
            ],
            ['printf("Eligible: %d\\n", eligible);'],
            ['printf("Topper: %d\\n", topper);'],
          ]}
          output={'Eligible: 1\nTopper: 0\n'}
        />
      </Section>

      <Section eyebrow="Think like the computer" title="Predict the output">
        <PredictOutput id="logical" levels={PREDICT} />
      </Section>

      <Section eyebrow="Debugging" title="Bug hunt">
        <BugHunt id="logical" bugs={BUGS} />
      </Section>

      <Section eyebrow="Remember it" title="Flashcards">
        <FlashCards id="logical" cards={FLASH} />
      </Section>

      <Section eyebrow="Revise in 30 seconds" title="Cheat sheet and common doubts">
        <CheatSheet
          title="Relational and logical operators"
          rows={[
            { left: <code>&lt; &gt; &lt;= &gt;=</code>, right: 'Compare sizes → 1 or 0' },
            { left: <code>== !=</code>, right: 'Equal / not equal. Never use = to compare!' },
            { left: <code>&amp;&amp;</code>, right: 'AND: true only if both are true' },
            { left: <code>||</code>, right: 'OR: true if at least one is true' },
            { left: <code>!</code>, right: 'NOT: flips 1 ↔ 0' },
            { left: <code>a &lt;= x &amp;&amp; x &lt;= b</code>, right: 'The right way to check a range' },
            { left: 'non-zero', right: 'Any non-zero value counts as true' },
          ]}
          trick={
            <>
              <b>AND = all, OR = one.</b> And read <code>==</code> as "is equal to?". One = <b>puts</b>, two == <b>asks</b>.
            </>
          }
        />
        <Doubts
          items={[
            { q: 'Does C have true and false?', a: <p>C uses 1 and 0. (Since C99 you can <code>#include &lt;stdbool.h&gt;</code> to write true/false, but they are still 1 and 0.)</p> },
            { q: 'Why does x = 5 not give an error when I meant x == 5?', a: <p>Because <code>x = 5</code> is valid C: it stores 5 and gives 5, which counts as true. That's why the bug is so sneaky.</p> },
            { q: 'What is the difference between & and &&?', a: <p><code>&&</code> is logical AND with short-circuit. <code>&</code> is a bitwise operator for working with bits; don't use it for conditions.</p> },
            { q: 'Can I compare decimals with ==?', a: <p>Be careful: 0.1 + 0.2 == 0.3 is false because decimals are stored approximately. Check that the difference is very small instead.</p> },
            { q: 'Which runs first, && or ||?', a: <p>&& has higher priority. <code>a || b &amp;&amp; c</code> means <code>a || (b &amp;&amp; c)</code>. Use brackets to make it clear.</p> },
          ]}
        />
      </Section>

      <Quiz
        onComplete={complete}
        questions={[
          { q: 'What does 7 != 7 give?', options: ['1', '0', '7', 'Error'], answer: 1, explain: '7 is equal to 7, so "not equal" is false: 0.' },
          { q: 'Which checks if x is between 1 and 10 (inclusive)?', options: ['1 <= x <= 10', 'x >= 1 && x <= 10', 'x >= 1 || x <= 10', 'x == 1 && 10'], answer: 1, explain: 'Both conditions must hold, so use && with x written in each.' },
          { q: 'What is 0 || 5 > 3?', options: ['0', '1', '5', '3'], answer: 1, explain: '5 > 3 is 1, and 0 || 1 is 1.' },
          {
            q: 'x is 0. Which expression is safe (no division by zero)?',
            options: ['10 / x > 1 && x != 0', 'x != 0 && 10 / x > 1', 'Both', 'Neither'],
            answer: 1,
            explain: 'With x != 0 first, && stops early and the division never runs.',
          },
        ]}
      />
    </>
  );
}
