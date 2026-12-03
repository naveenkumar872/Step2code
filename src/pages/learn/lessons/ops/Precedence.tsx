import { useMemo, useState } from 'react';
import { Check, ChevronRight } from 'lucide-react';
import { Callout, Quiz, Section, TryIt } from '@/components/learn/LessonKit';
import { CheatSheet, Doubts, FillBlanks, Formula, StoryMode, type StoryPanel } from '@/components/learn/EasyKit';
import { BugHunt, FlashCards, PredictOutput, type Bug, type Flashcard, type PredictLevel } from '@/components/learn/ExtraKit';
import { ExprStepper } from '@/components/learn/OpKit';
import { Robot } from '@/components/learn/Robot';
import { ProgramRunner } from '@/components/learn/ProgramRunner';
import { fmtVal, mk, parse, bracketed, trace, type Env } from '@/lib/cexpr';
import { useProgress } from '@/lib/progress';
import { shuffle } from '@/lib/utils';
import type { LessonContentProps } from '../../LessonPage';

const ENV: Env = { a: mk('int', 10), b: mk('int', 3), c: mk('int', 2), d: mk('int', 4) };

const STORY: StoryPanel[] = [
  {
    mood: 'talk',
    title: 'Remember BODMAS from school?',
    text: (
      <>
        2 + 3 × 4 is <b>14</b>, not 20, because multiplication comes before addition. C follows the same idea. This order is called{' '}
        <b>operator precedence</b>.
      </>
    ),
    visual: <div className="mini-code">{'2 + 3 * 4\n2 + 12\n14'}</div>,
  },
  {
    mood: 'work',
    title: '* / % before + −',
    text: (
      <>
        I always do <b>*, / and %</b> before <b>+ and −</b>, no matter where they are in the line.
      </>
    ),
    visual: <div className="mini-code">{'10 + 3 * 2  →  10 + 6  →  16\n20 - 9 % 4  →  20 - 1  →  19'}</div>,
  },
  {
    mood: 'think',
    title: 'Same level? Left to right',
    text: (
      <>
        When operators have the same priority, I go <b>left to right</b>. So 100 / 10 / 2 is (100 / 10) / 2 = <b>5</b>, not 100 / 5 = 20.
      </>
    ),
    visual: <div className="mini-code">{'100 / 10 / 2  →  10 / 2  →  5\n 20 -  5 -  3  →  15 - 3  →  12'}</div>,
  },
  {
    mood: 'happy',
    title: 'Brackets beat everything',
    text: (
      <>
        Anything inside <b>( )</b> is done first. Brackets let you choose the order yourself.
      </>
    ),
    visual: <div className="mini-code">{'(10 + 3) * 2  →  13 * 2  →  26'}</div>,
  },
  {
    mood: 'talk',
    title: 'Maths, then compare, then AND, then OR',
    text: (
      <>
        In a condition, I do the <b>maths</b> first, then the <b>comparisons</b> (&lt; == …), then <b>&&</b>, then <b>||</b>, and <b>=</b> comes last of all.
      </>
    ),
    visual: <div className="mini-code">{'a + b > c * d && ok\n(a + b) > (c * d)  … then && ok'}</div>,
  },
  {
    mood: 'celebrate',
    title: 'When in doubt, add brackets',
    text: <>Extra brackets never hurt and make your code easier to read. Good programmers use them whenever the order isn't obvious.</>,
  },
];

const LADDER = [
  { ops: '( )', name: 'Brackets', dir: 'innermost first', ex: '(a + b) * c', color: '#101828' },
  { ops: 'x++  x--', name: 'Postfix', dir: 'left → right', ex: 'a++ * 2', color: '#7a5af8' },
  { ops: '!  -x  ++x  --x  (type)', name: 'Unary', dir: 'right → left', ex: '!a == 0', color: '#9e77ed' },
  { ops: '*  /  %', name: 'Multiply, divide, remainder', dir: 'left → right', ex: 'a + b * c', color: '#155eef' },
  { ops: '+  -', name: 'Add, subtract', dir: 'left → right', ex: 'a - b - c', color: '#2970ff' },
  { ops: '<  <=  >  >=', name: 'Compare sizes', dir: 'left → right', ex: 'a + b > c * d', color: '#039855' },
  { ops: '==  !=', name: 'Equal / not equal', dir: 'left → right', ex: 'a > b == 1', color: '#12b76a' },
  { ops: '&&', name: 'AND', dir: 'left → right', ex: 'a > b && c > d', color: '#f79009' },
  { ops: '||', name: 'OR', dir: 'left → right', ex: 'a < b || c < d && d > 0', color: '#f04438' },
  { ops: '=  +=  -=  *=  …', name: 'Assignment', dir: 'right → left', ex: 'a = b = c + d', color: '#667085' },
];

function Ladder() {
  const { award } = useProgress();
  const [sel, setSel] = useState(3);
  const env = useMemo(() => ({ ...ENV }), []);
  const rung = LADDER[sel];
  const t = trace(rung.ex, env);
  return (
    <div className="compare-2" style={{ alignItems: 'start' }}>
      <div className="stack-sm" style={{ gap: 6 }}>
        <div className="ladder-arrow">
          <span>▲ done FIRST</span>
        </div>
        <div className="ladder">
          {LADDER.map((r, i) => (
            <button key={r.ops} className={`rung ${i === sel ? 'on' : ''}`} onClick={() => { setSel(i); award('ladder', 5, 'Climbed the precedence ladder'); }}>
              <span className="lvl" style={{ background: r.color }}>
                {i + 1}
              </span>
              <span>
                <span className="ops">{r.ops}</span>
                <br />
                <span className="nm">{r.name}</span>
              </span>
              <span className="dir">{r.dir}</span>
            </button>
          ))}
        </div>
        <div className="ladder-arrow">
          <span>▼ done LAST</span>
        </div>
      </div>
      <div className="card anim-fade-up" key={sel} style={{ position: 'sticky', top: 'calc(var(--topbar-h) + 16px)' }}>
        <div className="card-body" style={{ gap: 12 }}>
          <div className="row" style={{ gap: 10, flexWrap: 'nowrap' }}>
            <Robot mood="talk" size={44} />
            <div>
              <div className="text-sm muted">Level {sel + 1}</div>
              <b style={{ fontSize: 'var(--text-lg)' }}>{rung.name}</b>
            </div>
          </div>
          <div className="text-sm">
            Example with a = 10, b = 3, c = 2, d = 4:
            <div className="lab-input" style={{ display: 'flex', alignItems: 'center', marginTop: 6 }}>
              {rung.ex}
            </div>
          </div>
          <div className="text-sm">
            C groups it as <code>{t.bracketed}</code>
          </div>
          <div className="steps-list">
            {t.steps.map((s, i) => (
              <div className="step-row" key={i} style={{ gridTemplateColumns: '1fr' }}>
                <span className="step-expr" style={{ fontSize: 13 }}>
                  {s.before.map((seg, k) => (
                    <span key={k} className={seg.hl ? 'step-hl' : ''}>
                      {seg.text}
                    </span>
                  ))}
                  <span className="step-arrow">→</span>
                  <b>{s.after}</b>
                </span>
              </div>
            ))}
          </div>
          {t.value && (
            <div className="text-sm">
              Answer: <b>{fmtVal(t.value)}</b>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

const GROUPS: { expr: string; wrong: string[] }[] = [
  { expr: 'a + b * c', wrong: ['(a + b) * c'] },
  { expr: 'a - b - c', wrong: ['a - (b - c)'] },
  { expr: 'a / b * c', wrong: ['a / (b * c)'] },
  { expr: 'a + b > c * d', wrong: ['a + (b > c) * d', '((a + b) > c) * d'] },
  { expr: 'a % b + c * d', wrong: ['a % (b + c) * d', '(a % (b + c)) * d'] },
  { expr: 'a > b && c > d || a == 0', wrong: ['(a > b) && ((c > d) || (a == 0))', 'a > (b && c) > (d || a) == 0'] },
];

function GroupGame() {
  const { award } = useProgress();
  const [lv, setLv] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [solved, setSolved] = useState<Set<number>>(new Set());
  const g = GROUPS[lv];
  const correct = bracketed(parse(g.expr));
  const opts = useMemo(() => shuffle([correct, ...g.wrong]), [correct, g]);
  const right = picked === correct;

  const pick = (o: string) => {
    setPicked(o);
    if (o === correct) {
      const s = new Set(solved).add(lv);
      setSolved(s);
      if (s.size === GROUPS.length) award('group-game', 20, 'Grouped every expression like C');
    }
  };

  return (
    <div className="predict">
      <div className="predict-levels">
        {GROUPS.map((_, i) => (
          <button key={i} className={`${i === lv ? 'on' : ''} ${solved.has(i) ? 'done' : ''}`} onClick={() => { setLv(i); setPicked(null); }}>
            {solved.has(i) ? <Check /> : i + 1}
          </button>
        ))}
        <span className="text-sm muted">
          {solved.size} / {GROUPS.length} solved
        </span>
      </div>
      <div className="row" style={{ gap: 10, flexWrap: 'nowrap' }}>
        <Robot mood={!picked ? 'think' : right ? 'happy' : 'sad'} size={44} key={`${lv}-${picked}`} />
        <div>
          <div className="text-sm muted">How does C group this?</div>
          <div className="step-expr" style={{ fontSize: 18, fontWeight: 700 }}>
            {g.expr}
          </div>
        </div>
      </div>
      <div className="options group-opts">
        {opts.map((o) => {
          const v = trace(o, ENV).value;
          return (
            <button key={o} className={`option ${picked === o ? (o === correct ? 'correct' : 'wrong') : ''}`} onClick={() => pick(o)} disabled={right}>
              <span className="radio" />
              <span className="opt-text">{o}</span>
              {picked && <span className="text-sm muted">= {v ? fmtVal(v) : '?'}</span>}
            </button>
          );
        })}
      </div>
      {picked && (
        <div className={`quiz-explain anim-fade-up ${right ? 'ok' : 'bad'}`}>
          {right
            ? 'Correct! Notice how the other grouping gives a different answer. That is why precedence matters.'
            : 'Not how C groups it. Check the ladder: which operator has the higher level?'}
        </div>
      )}
      {right && lv < GROUPS.length - 1 && (
        <button className="btn btn-primary btn-sm" style={{ width: 'fit-content' }} onClick={() => { setLv(lv + 1); setPicked(null); }}>
          Next <ChevronRight />
        </button>
      )}
    </div>
  );
}

const FORMULAS: { title: string; env: Env; vars: string; wrong: string; right: string; expect: string; why: string }[] = [
  {
    title: 'Average of 3 marks',
    env: { m1: mk('int', 80), m2: mk('int', 90), m3: mk('int', 70) },
    vars: 'm1 = 80, m2 = 90, m3 = 70',
    wrong: 'm1 + m2 + m3 / 3',
    right: '(m1 + m2 + m3) / 3',
    expect: '80',
    why: 'Without brackets, only m3 is divided by 3.',
  },
  {
    title: 'Celsius to Fahrenheit',
    env: { c: mk('int', 100) },
    vars: 'c = 100',
    wrong: '9 / 5 * c + 32',
    right: 'c * 9 / 5 + 32',
    expect: '212',
    why: '9 / 5 runs first and is int division: 1. So the formula becomes c + 32.',
  },
  {
    title: 'Price after 20% discount',
    env: { price: mk('int', 500), off: mk('int', 20) },
    vars: 'price = 500, off = 20',
    wrong: 'price * 100 - off / 100',
    right: 'price * (100 - off) / 100',
    expect: '400',
    why: 'The subtraction must happen before multiplying, so it needs brackets.',
  },
];

function FormulaFix() {
  const { award } = useProgress();
  const [i, setI] = useState(0);
  const f = FORMULAS[i];
  const w = trace(f.wrong, f.env, { substituteFirst: true });
  const r = trace(f.right, f.env, { substituteFirst: true });
  return (
    <div className="stack-sm" style={{ gap: 14 }}>
      <div className="prog-tabs">
        {FORMULAS.map((x, k) => (
          <button key={x.title} className={`chip ${k === i ? 'selected' : ''}`} onClick={() => { setI(k); award('formula-fix', 10, 'Fixed a real formula'); }}>
            {x.title}
          </button>
        ))}
      </div>
      <div className="text-sm">
        Values: <code>{f.vars}</code>. Expected answer: <b>{f.expect}</b>
      </div>
      <div className="compare-2" key={i}>
        {[
          { label: 'Wrong', expr: f.wrong, t: w, cls: 'bad' },
          { label: 'Right', expr: f.right, t: r, cls: 'good' },
        ].map((c) => (
          <div className={`formula-case ${c.cls} anim-fade-up`} key={c.label}>
            <span className={`badge ${c.cls === 'bad' ? 'badge-error' : 'badge-success'}`} style={{ width: 'fit-content' }}>
              {c.label}
            </span>
            <code style={{ fontSize: 'var(--text-md)' }}>{c.expr}</code>
            <span className="text-sm muted">{c.t.steps.map((s) => s.after).join('  →  ')}</span>
            <span className="res">= {c.t.value ? fmtVal(c.t.value) : '?'}</span>
          </div>
        ))}
      </div>
      <div className="row" style={{ gap: 10, flexWrap: 'nowrap' }}>
        <Robot mood="think" size={40} />
        <span className="text-sm">{f.why}</span>
      </div>
    </div>
  );
}

const PREDICT: PredictLevel[] = [
  { code: ['printf("%d\\n", 2 + 3 * 4);'], output: '14\n', explain: '* first: 3 * 4 = 12, then 2 + 12 = 14.' },
  { code: ['printf("%d\\n", (2 + 3) * 4);'], output: '20\n', explain: 'Brackets first: 5, then 5 * 4 = 20.' },
  { code: ['printf("%d\\n", 20 - 5 - 3);'], output: '12\n', explain: 'Same level, left to right: 15 − 3 = 12.' },
  { code: ['printf("%d\\n", 100 / 10 / 2);'], output: '5\n', explain: 'Left to right: 100 / 10 = 10, then 10 / 2 = 5.' },
  { code: ['printf("%d\\n", 10 - 4 / 2 * 3);'], output: '4\n', explain: '/ and * first, left to right: 4 / 2 = 2, 2 * 3 = 6. Then 10 − 6 = 4.' },
  { code: ['printf("%d\\n", 7 + 8 % 3);'], output: '9\n', explain: '% first: 8 % 3 = 2. Then 7 + 2 = 9.' },
  { code: ['printf("%d\\n", 5 > 3 + 4);'], output: '0\n', explain: 'Maths before comparing: 3 + 4 = 7, then 5 > 7 is 0.' },
  { code: ['printf("%d\\n", 1 || 0 && 0);'], output: '1\n', explain: '&& before ||: 0 && 0 = 0, then 1 || 0 = 1.' },
  { code: ['int a = 2;', 'printf("%d\\n", a * a + 3 * a - 1);'], output: '9\n', explain: '4 + 6 − 1 = 9.' },
];

const BUGS: Bug[] = [
  {
    code: ['float avg = a + b + c / 3.0;'],
    question: 'The average comes out far too big. Why?',
    options: ['Only c is divided by 3; put (a + b + c) in brackets', 'Use 3 instead of 3.0', 'avg must be int', '+ must come after /'],
    answer: 0,
    fix: ['float avg = (a + b + c) / 3.0;'],
    explain: '/ is done before +, so you need brackets around the sum.',
  },
  {
    code: ['float f = 9 / 5 * c + 32;'],
    question: 'For c = 100 this gives 132 instead of 212. Why?',
    options: ['9 / 5 is int division (1) and runs first', '+ 32 must come first', 'c must be char', 'f must be int'],
    answer: 0,
    fix: ['float f = 9.0 / 5 * c + 32;'],
    explain: 'Make it real division with 9.0, or reorder: c * 9 / 5 + 32.',
  },
  {
    code: ['int mid = low + high / 2;'],
    question: 'The middle of low = 10 and high = 20 should be 15, but this gives 20. Why?',
    options: ['Only high is halved; write (low + high) / 2', 'Use 2.0', 'mid must be float', 'Use % instead of /'],
    answer: 0,
    fix: ['int mid = (low + high) / 2;'],
    explain: '10 + 20 / 2 = 10 + 10 = 20. Brackets fix the order.',
  },
  {
    code: ['int doubled = a + b * 2;', '// meant: double the sum of a and b'],
    options: ['Only b is doubled; write (a + b) * 2', '* must be **', 'Use 2.0', 'doubled must be float'],
    answer: 0,
    fix: ['int doubled = (a + b) * 2;'],
    explain: '* runs before +, so only b gets multiplied. Brackets make the sum happen first.',
  },
  {
    code: ['int notEqual = !a == b;', '// meant: a is not equal to b'],
    options: ['! runs first (on a alone); use a != b', '== must be =', 'Use !!', 'Nothing is wrong'],
    answer: 0,
    fix: ['int notEqual = a != b;'],
    explain: '! has a higher level than ==, so !a == b means (!a) == b. Use != for "not equal".',
  },
];

const FLASH: Flashcard[] = [
  { front: <code>2 + 3 * 4</code>, back: '14 (* before +)' },
  { front: 'Same level operators: which direction?', back: 'Left to right (except unary and assignment: right to left)' },
  { front: <code>100 / 10 / 2</code>, back: '5' },
  { front: 'Which is done first: < or &&?', back: '< (compare first, then AND)' },
  { front: 'Which is done first: && or ||?', back: '&&' },
  { front: 'Which operator is done last?', back: '= and the assignment shortcuts' },
  { front: <code>a + b &gt; c * d</code>, back: <code>(a + b) &gt; (c * d)</code> },
  { front: 'Average of a, b, c?', back: <code>(a + b + c) / 3.0</code> },
  { front: 'Best rule when unsure?', back: 'Add brackets!' },
];

export function Precedence({ complete }: LessonContentProps) {
  return (
    <>
      <Section eyebrow="Start here" title="The easy version first">
        <StoryMode id="precedence" panels={STORY} />
        <Formula
          label="The order, top to bottom"
          code="( )  →  ! ++ --  →  * / %  →  + -  →  < >  →  == !=  →  &&  →  ||  →  ="
          parts={[
            { text: 'same level', explain: 'go left to right', color: '#8fe3b4' },
            { text: '( )', explain: 'always wins', color: '#ffd98f' },
          ]}
        />
      </Section>

      <Section eyebrow="The full order" title="The precedence ladder">
        <p>Operators higher on the ladder are done first. Click any level to see an example solved with that rule.</p>
        <TryIt title="Precedence ladder" hint="Click * / % and then + -. Compare how C groups each example.">
          <Ladder />
        </TryIt>
      </Section>

      <Section eyebrow="See the order" title="Watch C solve any expression">
        <p>
          Variables: <code>a = 10</code>, <code>b = 3</code>, <code>c = 2</code>, <code>d = 4</code>. Type your own expression or pick one. The orange part is
          what C works on next.
        </p>
        <TryIt title="Expression solver" hint="Compare a + b * c with (a + b) * c, then try 100 / 10 / 2.">
          <ExprStepper
            id="precedence"
            env={ENV}
            initial="a + b * c"
            presets={['a + b * c', '(a + b) * c', '100 / 10 / 2', 'a - b - c', 'a % b + c * d', 'a + b > c * d', 'a > b && c > d || a == 0', 'a = b = c + d']}
          />
        </TryIt>
      </Section>

      <Section eyebrow="Practice" title="How does C group it?">
        <p>Pick the bracketed version that matches how C really reads each expression. After you answer, you'll see what each version would give.</p>
        <GroupGame />
      </Section>

      <Section eyebrow="Real life" title="Fix real formulas">
        <p>These are formulas students write in lab exams every year. Each wrong version compiles fine, but gives a wrong answer.</p>
        <TryIt title="Formula fixer" hint="Look at the steps under each version to see where they split.">
          <FormulaFix />
        </TryIt>
        <Callout kind="tip">You never lose marks for extra brackets, but you do for a wrong answer. When a formula has more than one operator, bracket it.</Callout>
      </Section>

      <Section eyebrow="See it in a real program" title="A complete C program">
        <p>Same three numbers, four different expressions. Run it and compare each answer with the order C uses.</p>
        <ProgramRunner
          id="precedence"
          file="order.c"
          goal="See how the order of operators changes each answer."
          lines={[
            "#include <stdio.h>",
            "",
            "int main() {",
            "    int a = 10, b = 3, c = 2;",
            "    int r1 = a + b * c;       // * first",
            "    int r2 = (a + b) * c;     // brackets first",
            "    int r3 = a - b - c;       // left to right",
            "    float avg = (a + b + c) / 3.0;",
            "    printf(\"%d %d %d\n\", r1, r2, r3);",
            "    printf(\"Average: %.2f\n\", avg);",
            "    return 0;",
            "}",
          ]}
        />
      </Section>

      <Section eyebrow="Guided practice" title="Put the brackets in the right place">
        <FillBlanks
          id="precedence"
          task={
            <>
              A bill for 3 items at ₹200 with 18% GST should be <b>708</b>. The average of 7 and 8 should be <b>7.5</b>.
            </>
          }
          lines={[
            ['int price = 200, qty = 3, gst = 18;'],
            ['int a = 7, b = 8;'],
            [
              'int total = price * qty * ',
              { id: 'p1', options: ['(100 + gst)', '100 + gst', '(100) + gst', '100 + (gst)'], answer: '(100 + gst)', hint: '100 + 18 must be added before multiplying: brackets around it.' },
              ' / 100;',
            ],
            ['float avg = ', { id: 'p2', options: ['(a + b)', 'a + b', 'a + (b)', '(a) + b'], answer: '(a + b)', hint: 'Add both first, then divide: (a + b) / 2.0' }, ' / 2.0;'],
            ['printf("Total: %d\\n", total);'],
            ['printf("Average: %.1f\\n", avg);'],
          ]}
          output={'Total: 708\nAverage: 7.5\n'}
        />
      </Section>

      <Section eyebrow="Think like the computer" title="Predict the output">
        <PredictOutput id="precedence" levels={PREDICT} />
      </Section>

      <Section eyebrow="Debugging" title="Bug hunt">
        <BugHunt id="precedence" bugs={BUGS} />
      </Section>

      <Section eyebrow="Remember it" title="Flashcards">
        <FlashCards id="precedence" cards={FLASH} />
      </Section>

      <Section eyebrow="Revise in 30 seconds" title="Cheat sheet and common doubts">
        <CheatSheet
          title="Operator precedence"
          rows={[
            { left: <code>( )</code>, right: 'First, always' },
            { left: <code>! ++ -- (type)</code>, right: 'Unary operators' },
            { left: <code>* / %</code>, right: 'Before + and −' },
            { left: <code>+ -</code>, right: 'Then add and subtract' },
            { left: <code>&lt; &lt;= &gt; &gt;=</code>, right: 'Then compare' },
            { left: <code>== !=</code>, right: 'Then equality' },
            { left: <code>&amp;&amp;</code>, right: 'Then AND' },
            { left: <code>||</code>, right: 'Then OR' },
            { left: <code>= += -=</code>, right: 'Last (right to left)' },
          ]}
          trick={
            <>
              <b>"Brackets, Unary, Multiply, Add, Compare, Equal, And, Or, Assign"</b>. Or the simple rule: <b>maths → compare → logic → store</b>.
            </>
          }
        />
        <Doubts
          items={[
            { q: 'Is C exactly BODMAS?', a: <p>Close. * / % are on the same level (left to right), and + − on the next level (left to right). C has no "of" or powers operator.</p> },
            { q: 'How do I write a power like x²?', a: <p>Write <code>x * x</code>, or use <code>pow(x, 2)</code> from <code>math.h</code>. The ^ symbol is NOT power in C.</p> },
            { q: 'Do brackets make the program slower?', a: <p>No. Brackets only tell the compiler the order. They cost nothing at run time.</p> },
            { q: 'Why does assignment go right to left?', a: <p>So that <code>a = b = 0</code> works: b = 0 is done first, and its value (0) is then stored in a.</p> },
            { q: 'Do I need to memorise the whole table?', a: <p>Remember: maths → compare → && → || → =. For anything else, use brackets.</p> },
          ]}
        />
      </Section>

      <Quiz
        onComplete={complete}
        questions={[
          { q: 'What is 8 + 12 / 4 * 2?', options: ['10', '14', '20', '4'], answer: 1, explain: '12 / 4 = 3, 3 * 2 = 6, then 8 + 6 = 14.' },
          { q: 'What is 30 / 5 / 3?', options: ['18', '2', '6', '10'], answer: 1, explain: 'Left to right: 30 / 5 = 6, then 6 / 3 = 2.' },
          { q: 'How does C group a < b + c?', options: ['(a < b) + c', 'a < (b + c)', 'It gives an error', 'Right to left'], answer: 1, explain: 'Maths (+) comes before comparison (<).' },
          { q: 'Which is evaluated first in a || b && c?', options: ['a || b', 'b && c', 'Left to right', 'Random'], answer: 1, explain: '&& has higher precedence than ||, so it is a || (b && c).' },
        ]}
      />
    </>
  );
}
