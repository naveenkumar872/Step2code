import { useEffect, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { Callout, Quiz, Section, Terminal, TryIt } from '@/components/learn/LessonKit';
import { CheatSheet, Doubts, FillBlanks, Formula, MemBox, StoryMode, type StoryPanel } from '@/components/learn/EasyKit';
import { BugHunt, FlashCards, PredictOutput, type Bug, type Flashcard, type PredictLevel } from '@/components/learn/ExtraKit';
import { ExprStepper, ResultTable } from '@/components/learn/OpKit';
import { Robot } from '@/components/learn/Robot';
import { ProgramRunner } from '@/components/learn/ProgramRunner';
import { CodeBlock } from '@/components/ui/CodeBlock';
import { fmtVal, mk, trace, type Env } from '@/lib/cexpr';
import { useProgress } from '@/lib/progress';
import type { LessonContentProps } from '../../LessonPage';

const ENV: Env = { a: mk('int', 17), b: mk('int', 5), x: mk('double', 7.5) };
const PCT_ENV: Env = { marks: mk('int', 45), total: mk('int', 50) };

const STORY: StoryPanel[] = [
  {
    mood: 'talk',
    title: 'I can do maths like a calculator',
    text: (
      <>
        <b>+</b> adds, <b>-</b> subtracts and <b>*</b> multiplies, exactly like in school. (C uses <b>*</b> for multiply, not ×.)
      </>
    ),
    visual: <div className="mini-code">{'7 + 2   →  9\n7 - 2   →  5\n7 * 2   →  14'}</div>,
  },
  {
    mood: 'think',
    title: 'But / with whole numbers is different',
    text: (
      <>
        Share <b>7 sweets</b> between <b>2 friends</b>. Each gets 3, and I can't cut a sweet in half. So when both numbers are ints, <b>7 / 2 is 3</b>, not
        3.5. The .5 is thrown away.
      </>
    ),
    visual: <ShareAnimation n={7} k={2} focus="divide" />,
  },
  {
    mood: 'work',
    title: '% gives the leftover',
    text: (
      <>
        The one sweet nobody got? That's the <b>remainder</b>. The <b>%</b> operator (modulo) gives it to you: <b>7 % 2 is 1</b>. Watch with 3 friends:
        10 sweets, 3 each, and 1 left over. It only works with whole numbers.
      </>
    ),
    visual: <ShareAnimation n={10} k={3} focus="remainder" />,
  },
  {
    mood: 'happy',
    title: 'Want the decimal? Make one side a decimal',
    text: (
      <>
        If either number has a decimal point, I do real division: <b>7.0 / 2 is 3.5</b>. You can also turn an int into a decimal for one moment with a{' '}
        <b>cast</b>: <b>(float)7 / 2</b>.
      </>
    ),
    visual: <div className="mini-code">{'7.0 / 2        → 3.5\n(float)7 / 2   → 3.5\n7 / 2          → 3'}</div>,
  },
  {
    mood: 'talk',
    title: 'Mixing types: the decimal wins',
    text: (
      <>
        int with int gives an int. As soon as one side is a float or double, the answer becomes a decimal too, so nothing is lost.
      </>
    ),
    visual: (
      <>
        <MemBox type="int" value="5" />
        <span className="arrow-big">+</span>
        <MemBox type="double" value="2.5" />
        <span className="arrow-big">=</span>
        <MemBox type="double" value="7.5" />
      </>
    ),
  },
  {
    mood: 'celebrate',
    title: 'The 5 arithmetic operators',
    text: <>That's all of them. Practise each one below, especially / and %. They come up in every lab exam.</>,
    visual: <div className="mini-code">{'+  add        a + b\n-  subtract   a - b\n*  multiply   a * b\n/  divide     a / b\n%  remainder  a % b'}</div>,
  },
];

/**
 * Hands out n sweets to k friends one at a time, round by round,
 * then shows the / and % answers. Plays by itself when it appears.
 */
function ShareAnimation({ n, k, focus }: { n: number; k: number; focus: 'divide' | 'remainder' }) {
  const [t, setT] = useState(0); // sweets handed out so far
  const [run, setRun] = useState(0);
  const q = Math.floor(n / k);
  const r = n % k;
  const done = t >= n;

  useEffect(() => {
    setT(0);
    const id = window.setInterval(() => {
      setT((x) => {
        if (x >= n) {
          window.clearInterval(id);
          return x;
        }
        return x + 1;
      });
    }, 520);
    return () => window.clearInterval(id);
  }, [n, k, run]);

  const toPlate = (idx: number) => (idx < q * k ? idx % k : -1); // -1 = leftover
  const counts = Array.from({ length: k }, (_, p) => Array.from({ length: t }, (_, x) => x).filter((x) => toPlate(x) === p).length);
  const left = Math.max(0, t - q * k);
  const round = Math.min(q, Math.floor(Math.max(0, t - 1) / k) + 1);
  const status = t === 0 ? 'Ready…' : t <= q * k ? `Round ${round}: one sweet to each friend` : `Only ${n - q * k} left. Not enough for everyone!`;

  return (
    <div className="share-anim">
      <div className="share-stage">
        <div className="jar">
          <div className="jar-sweets">
            {Array.from({ length: n - t }, (_, x) => (
              <i className="sweet static" key={x} />
            ))}
          </div>
          <span>Jar: {n - t}</span>
        </div>
        <span className="share-arrow">➜</span>
        {counts.map((c, p) => (
          <div className={`share-plate ${t > 0 && t <= q * k && toPlate(t - 1) === p ? 'receiving' : ''}`} key={p}>
            <div className="dish">
              {Array.from({ length: c }, (_, x) => (
                <i className="sweet" key={x} />
              ))}
            </div>
            <span>
              Friend {p + 1}: <b>{c}</b>
            </span>
          </div>
        ))}
        <div className={`share-plate leftover ${focus === 'remainder' && done ? 'glow' : ''}`}>
          <div className="dish">
            {Array.from({ length: left }, (_, x) => (
              <i className="sweet" key={x} />
            ))}
          </div>
          <span>
            Left over: <b>{left}</b>
          </span>
        </div>
      </div>
      <div className="share-status anim-fade-up" key={status}>
        {status}
      </div>
      {done && (
        <div className="share-sum anim-pop">
          <span className={`pill-res ${focus === 'divide' ? 'big' : ''}`}>
            {n} / {k} = <b>{q}</b> <small>each friend</small>
          </span>
          <span className={`pill-res rem ${focus === 'remainder' ? 'big' : ''}`}>
            {n} % {k} = <b>{r}</b> <small>left over</small>
          </span>
        </div>
      )}
      <button className="btn btn-ghost btn-sm" style={{ width: 'fit-content' }} onClick={() => setRun((x) => x + 1)}>
        <RotateCcw /> Play again
      </button>
    </div>
  );
}

function SweetShare() {
  const { award } = useProgress();
  const [n, setN] = useState(17);
  const [k, setK] = useState(5);
  const q = Math.floor(n / k);
  const r = n % k;
  const touch = () => award('sweet-share', 10, 'Shared the sweets');
  return (
    <div className="share">
      <div className="row" style={{ gap: 24 }}>
        <label className="field" style={{ minWidth: 180 }}>
          Sweets (a): {n}
          <input className="range" id="share-n" type="range" min={0} max={30} value={n} onChange={(e) => { setN(Number(e.target.value)); touch(); }} />
        </label>
        <label className="field" style={{ minWidth: 180 }}>
          Friends (b): {k}
          <input className="range" id="share-k" type="range" min={1} max={6} value={k} onChange={(e) => { setK(Number(e.target.value)); touch(); }} />
        </label>
      </div>
      <div className="plates-row" key={`${n}-${k}`}>
        {Array.from({ length: k }, (_, i) => (
          <div className="share-plate" key={i}>
            <div className="dish">
              {Array.from({ length: q }, (_, j) => (
                <i className="sweet" key={j} style={{ animationDelay: `${Math.min(2400, (j * k + i) * 70)}ms` }} />
              ))}
            </div>
            <span>Friend {i + 1}</span>
          </div>
        ))}
        <div className="share-plate leftover">
          <div className="dish">
            {Array.from({ length: r }, (_, j) => (
              <i className="sweet" key={j} style={{ animationDelay: `${Math.min(2600, (q * k + j) * 70 + 200)}ms` }} />
            ))}
          </div>
          <span>Left over</span>
        </div>
      </div>
      <div className="share-sum">
        <span className="pill-res">
          {n} / {k} = <b>{q}</b>
        </span>
        <span className="pill-res rem">
          {n} % {k} = <b>{r}</b>
        </span>
        <span className="pill-res" style={{ background: 'var(--gray-100)', color: 'var(--gray-700)' }}>
          check: {q} × {k} + {r} = {q * k + r}
        </span>
      </div>
      <div className="row" style={{ gap: 12, flexWrap: 'nowrap' }}>
        <Robot mood={r === 0 ? 'happy' : 'talk'} size={44} key={`${n}-${k}`} />
        <span className="text-sm">
          Each friend gets <b>{q}</b> (that's <code>/</code>) and <b>{r}</b> {r === 1 ? 'is' : 'are'} left over (that's <code>%</code>).{' '}
          {r === 0 ? 'No leftover, so it divides exactly: a % b == 0.' : ''}
        </span>
      </div>
    </div>
  );
}

function OpCalc() {
  const { award } = useProgress();
  const [a, setA] = useState('17');
  const [b, setB] = useState('5');
  const [ta, setTa] = useState<'int' | 'double'>('int');
  const [tb, setTb] = useState<'int' | 'double'>('int');
  const [op, setOp] = useState('/');
  const lit = (v: string, t: 'int' | 'double') => (t === 'double' ? (v.includes('.') ? v : `${v || 0}.0`) : String(Math.trunc(Number(v) || 0)));
  const expr = `${lit(a, ta)} ${op} ${lit(b, tb)}`;
  const t = trace(expr, {});
  const last = t.steps[t.steps.length - 1];
  return (
    <div className="stack-sm" style={{ gap: 14 }}>
      <div className="row" style={{ alignItems: 'flex-end' }}>
        <div className="stack-sm" style={{ gap: 6 }}>
          <input className="input input-sm" id="calc-a" value={a} onChange={(e) => setA(e.target.value)} aria-label="First number" />
          <div className="seg">
            {(['int', 'double'] as const).map((x) => (
              <button key={x} className={ta === x ? 'on' : ''} onClick={() => setTa(x)}>
                {x}
              </button>
            ))}
          </div>
        </div>
        <div className="seg" style={{ alignSelf: 'center' }}>
          {['+', '-', '*', '/', '%'].map((o) => (
            <button key={o} className={op === o ? 'on' : ''} onClick={() => { setOp(o); award('op-calc', 5, 'Tried an operator'); }} style={{ fontSize: 18, minWidth: 36 }}>
              {o}
            </button>
          ))}
        </div>
        <div className="stack-sm" style={{ gap: 6 }}>
          <input className="input input-sm" id="calc-b" value={b} onChange={(e) => setB(e.target.value)} aria-label="Second number" />
          <div className="seg">
            {(['int', 'double'] as const).map((x) => (
              <button key={x} className={tb === x ? 'on' : ''} onClick={() => setTb(x)}>
                {x}
              </button>
            ))}
          </div>
        </div>
      </div>
      <CodeBlock lang="c" lines={[`printf("%${t.value && (t.value.type === 'int') ? 'd' : 'f'}", ${expr});`]} showNumbers={false} />
      {t.error ? (
        <div className="diag error anim-shake" key={expr}>
          <span>{t.error}</span>
        </div>
      ) : (
        t.value && (
          <div className="result-row anim-pop" key={expr}>
            <Robot mood="happy" size={44} />
            <div>
              <div className="result-val">
                {fmtVal(t.value)} <span className="badge">{t.value.type}</span>
              </div>
              <div className="text-sm">{last?.note}</div>
            </div>
          </div>
        )
      )}
    </div>
  );
}

function MinutesClock() {
  const { award } = useProgress();
  const [m, setM] = useState(135);
  const h = Math.trunc(m / 60);
  const r = m % 60;
  return (
    <div className="stack-sm" style={{ gap: 12 }}>
      <label className="field" style={{ maxWidth: 320 }}>
        Movie length in minutes: {m}
        <input className="range" id="clock-m" type="range" min={0} max={300} value={m} onChange={(e) => { setM(Number(e.target.value)); award('minutes-clock', 5, 'Used % in real life'); }} />
      </label>
      <div className="compare-2">
        <CodeBlock lang="c" lines={[`int minutes = ${m};`, 'int h = minutes / 60;', 'int m = minutes % 60;', 'printf("%d h %d min", h, m);']} />
        <div className="stack-sm" style={{ gap: 8 }}>
          <Terminal lines={[{ text: `${h} h ${r} min` }]} />
          <span className="text-sm muted">
            {m} / 60 = {h} full hours, and {m} % 60 = {r} minutes left over.
          </span>
        </div>
      </div>
    </div>
  );
}

function DigitSplitter() {
  const { award } = useProgress();
  const [n, setN] = useState('4729');
  const num = Math.abs(Math.trunc(Number(n) || 0));
  const steps: { digit: number; rest: number }[] = [];
  let x = num;
  do {
    steps.push({ digit: x % 10, rest: Math.trunc(x / 10) });
    x = Math.trunc(x / 10);
  } while (x > 0 && steps.length < 10);
  return (
    <div className="stack-sm" style={{ gap: 12 }}>
      <label className="field" style={{ maxWidth: 220 }}>
        Number
        <input className="input" id="digit-n" value={n} onChange={(e) => { setN(e.target.value.replace(/[^0-9]/g, '').slice(0, 9)); award('digits', 5, 'Split a number into digits'); }} />
      </label>
      <div className="stack-sm" style={{ gap: 8 }} key={num}>
        {steps.map((s, i) => (
          <div className="digits-line" key={i} style={{ animationDelay: `${i * 0.3}s` }}>
            <span className="text-sm muted" style={{ width: 150 }}>
              {i === 0 ? num : steps[i - 1].rest} % 10 → last digit
            </span>
            <span className="digit-chip" style={{ animationDelay: `${i * 0.35}s` }}>
              {s.digit}
            </span>
            <span className="text-sm muted">then / 10 →</span>
            <span className="digit-chip rest" style={{ animationDelay: `${i * 0.35 + 0.15}s` }}>
              {s.rest}
            </span>
          </div>
        ))}
      </div>
      <p className="text-sm">
        <code>n % 10</code> always gives the <b>last digit</b>, and <code>n / 10</code> removes it. Repeat until n is 0. Sum of digits ={' '}
        <b>{steps.reduce((s, d) => s + d.digit, 0)}</b>. You'll do this with a loop in Module 4.
      </p>
    </div>
  );
}

const PREDICT: PredictLevel[] = [
  { code: ['printf("%d\\n", 17 / 5);'], output: '3\n', explain: '17 and 5 are both ints, so the answer is an int. 17 ÷ 5 = 3.4, and the .4 is cut off.' },
  { code: ['printf("%d\\n", 17 % 5);'], output: '2\n', explain: '5 goes into 17 three times (15), and 2 are left over.' },
  { code: ['printf("%f\\n", 17 / 5.0);'], output: '3.400000\n', explain: '5.0 is a decimal, so real division happens. %f shows 6 decimal places.' },
  { code: ['int a = 7, b = 2;', 'printf("%d %d\\n", a / b, a % b);'], output: '3 1\n', explain: '7 / 2 is 3 and 7 % 2 is 1.' },
  { code: ['int m = 45, t = 50;', 'printf("%d\\n", m / t * 100);'], output: '0\n', explain: '45 / 50 is 0 in int division (0.9 is cut to 0), and 0 * 100 is still 0. A classic percentage bug!' },
  { code: ['int m = 45, t = 50;', 'printf("%d\\n", m * 100 / t);'], output: '90\n', explain: 'Multiply first: 45 * 100 = 4500, then 4500 / 50 = 90. Same maths, different order, correct answer.' },
  { code: ['printf("%d\\n", 10 % 3 * 2);'], output: '2\n', explain: '% and * have the same priority, so left to right: 10 % 3 = 1, then 1 * 2 = 2.' },
  { code: ['float avg = (5 + 6) / 2;', 'printf("%.1f\\n", avg);'], output: '5.0\n', explain: '(5 + 6) / 2 is int division = 5. It only becomes 5.0 when stored in the float. The .5 was already lost.' },
  { code: ['printf("%d\\n", -7 / 2);'], output: '-3\n', explain: 'C cuts toward zero: -3.5 becomes -3 (not -4).' },
];

const BUGS: Bug[] = [
  {
    code: ['int a = 70, b = 85, c = 90;', 'float avg = (a + b + c) / 3;'],
    question: 'avg comes out as 81.0 instead of 81.67. Why?',
    options: ['int / int cuts the decimal before it reaches avg', 'avg should be int', 'The brackets are wrong', 'float cannot store 81.67'],
    answer: 0,
    fix: ['int a = 70, b = 85, c = 90;', 'float avg = (a + b + c) / 3.0;'],
    explain: '245 / 3 is int division = 81. Dividing by 3.0 makes it real division: 81.666…',
  },
  {
    code: ['float price = 10.5;', 'float r = price % 2;'],
    options: ['% cannot be used with float', 'Missing &', 'price must be double', '2 must be 2.0'],
    answer: 0,
    fix: ['int price = 10;', 'int r = price % 2;'],
    explain: '% only works on whole numbers. The compiler stops with "invalid operands to binary %".',
  },
  {
    code: ['int marks = 45, total = 50;', 'int pct = marks / total * 100;'],
    question: 'pct is always 0. Why?',
    options: ['45 / 50 is 0 in int division, so it multiplies 0 by 100', 'pct must be float', '* must come before /', 'total should be 100'],
    answer: 0,
    fix: ['int marks = 45, total = 50;', 'int pct = marks * 100 / total;'],
    explain: 'Multiply before dividing (or use a cast) so the small fraction isn\'t cut to 0 first.',
  },
  {
    code: ['int friends = 0;', 'int share = 100 / friends;'],
    options: ['Division by zero crashes the program', 'share must be float', '100 must be 100.0', 'Nothing is wrong'],
    answer: 0,
    fix: ['int friends = 4;', 'int share = 100 / friends;'],
    explain: 'Dividing an int by 0 crashes the program at run time. Always make sure the bottom number is not 0.',
  },
  {
    code: ['int half = 7 / 2.0;'],
    question: 'half is 3, not 3.5. Why?',
    options: ['The result 3.5 is stored in an int box, which cuts it to 3', '2.0 must be 2', '/ cannot divide decimals', 'Missing brackets'],
    answer: 0,
    fix: ['float half = 7 / 2.0;'],
    explain: 'The division gives 3.5 correctly, but an int variable can only keep the whole part.',
  },
];

const FLASH: Flashcard[] = [
  { front: <code>17 / 5</code>, back: '3 (int ÷ int cuts the decimal)' },
  { front: <code>17 % 5</code>, back: '2 (the remainder)' },
  { front: <code>17 / 5.0</code>, back: '3.4 (one decimal side → real division)' },
  { front: 'Can % be used with float?', back: 'No. Only whole numbers (int, char)' },
  { front: 'How do you check if n is even?', back: <code>n % 2 == 0</code> },
  { front: 'How do you get the last digit of n?', back: <code>n % 10</code> },
  { front: 'How do you remove the last digit of n?', back: <code>n / 10</code> },
  { front: <>What does <code>(float)a / b</code> do?</>, back: 'Turns a into a decimal first, so the division keeps the decimal part' },
  { front: <code>-7 / 2</code>, back: '-3 (C cuts toward zero)' },
];

export function Arithmetic({ complete }: LessonContentProps) {
  return (
    <>
      <Section eyebrow="Start here" title="The easy version first">
        <StoryMode id="arithmetic" panels={STORY} />
        <Formula
          label="The pattern"
          code="result = a + b;   // also -  *  /  %"
          parts={[
            { text: 'a, b', explain: 'operands: the values', color: '#7cb7ff' },
            { text: '+', explain: 'operator: what to do', color: '#ffd98f' },
            { text: 'result', explain: 'where the answer goes', color: '#8fe3b4' },
          ]}
        />
      </Section>

      <Section eyebrow="The operators" title="+ − * / % in one table">
        <p>
          Here <code>a = 17</code>, <code>b = 5</code> (both int) and <code>x = 7.5</code> (double). Every result below is calculated with real C rules.
        </p>
        <ResultTable
          env={ENV}
          rows={[
            { expr: 'a + b', note: 'Add' },
            { expr: 'a - b', note: 'Subtract' },
            { expr: 'a * b', note: 'Multiply (use *, not ×)' },
            { expr: 'a / b', note: 'int ÷ int = int. 3.4 becomes 3' },
            { expr: 'a % b', note: 'Remainder after dividing' },
            { expr: 'a / 5.0', note: 'One side is a decimal → real division' },
            { expr: 'x * 2', note: 'double × int → double' },
            { expr: '(float)a / b', note: 'Cast a to float first' },
          ]}
        />
      </Section>

      <Section eyebrow="See / and % together" title="Share the sweets">
        <p>
          <code>/</code> tells you how many each friend gets. <code>%</code> tells you how many are left over. Move the sliders and watch the sweets get shared.
        </p>
        <TryIt title="Sweet sharing machine" hint="Try 12 sweets with 4 friends (no leftover), then 13 with 4.">
          <SweetShare />
        </TryIt>
        <Callout kind="remember">
          <code>a / b</code> = how many full groups. <code>a % b</code> = what's left. And always: <code>(a / b) * b + a % b == a</code>.
        </Callout>
      </Section>

      <Section eyebrow="Try any numbers" title="Operator calculator">
        <p>Pick the numbers, their types and an operator. Watch how the type of the answer changes when you switch int to double.</p>
        <TryIt title="C calculator" hint="Try 7 / 2 as int and int, then switch one of them to double.">
          <OpCalc />
        </TryIt>
      </Section>

      <Section eyebrow="% in real life" title="Where you'll actually use %">
        <TryIt title="Minutes to hours" hint="A 135-minute movie is how many hours and minutes?">
          <MinutesClock />
        </TryIt>
        <TryIt title="Digit splitter" hint="Type any number and watch % 10 and / 10 take it apart.">
          <DigitSplitter />
        </TryIt>
        <div className="grid-2" style={{ gap: 12 }}>
          <CodeBlock lang="c" title="Even or odd?" lines={['if (n % 2 == 0)  // even', '    ...', 'else             // odd', '    ...']} />
          <CodeBlock lang="c" title="Is it divisible?" lines={['n % 5 == 0   // multiple of 5', 'year % 4 == 0  // leap year check (part)']} />
        </div>
      </Section>

      <Section eyebrow="The famous bug" title="Why your percentage shows 0">
        <p>
          A student scored 45 out of 50. The percentage should be 90. Step through each version and see exactly where int division ruins the first one.
        </p>
        <TryIt title="Step through it" hint="Click each example, then 'Solve step by step'.">
          <ExprStepper
            id="arith-pct"
            env={PCT_ENV}
            initial="marks / total * 100"
            presets={['marks / total * 100', 'marks * 100 / total', '(float)marks / total * 100', 'marks / (float)total * 100']}
          />
        </TryIt>
        <Callout kind="tip">
          Two fixes: <b>multiply first</b> (<code>marks * 100 / total</code>) or <b>cast to float</b> (<code>(float)marks / total * 100</code>).
        </Callout>
      </Section>

      <Section eyebrow="See it in a real program" title="A complete C program">
        <p>Every operator from this lesson in one real program. Watch <code>/</code> drop the decimal, <code>%</code> find the leftover, and the cast keep the decimal.</p>
        <ProgramRunner
          id="arithmetic"
          file="sweets.c"
          goal="Share 17 sweets between 5 friends: how many each, how many left, and the exact share."
          lines={[
            "#include <stdio.h>",
            "",
            "int main() {",
            "    int sweets = 17, friends = 5;",
            "    int each = sweets / friends;      // int division",
            "    int left = sweets % friends;      // remainder",
            "    float exact = (float)sweets / friends;",
            "    printf(\"Each friend gets %d\n\", each);",
            "    printf(\"Left over: %d\n\", left);",
            "    printf(\"Exact share: %.2f\n\", exact);",
            "    return 0;",
            "}",
          ]}
        />
      </Section>

      <Section eyebrow="Guided practice" title="Complete the program">
        <FillBlanks
          id="arithmetic"
          task={
            <>
              Find the total and the exact average of three marks: 78, 85 and 90. The average must show <b>84.33</b>, not 84.00.
            </>
          }
          lines={[
            ['int m1 = 78, m2 = 85, m3 = 90;'],
            ['int total = m1 ', { id: 'a1', options: ['+', '*', '%', '/'], answer: '+', hint: 'Total means add them up.' }, ' m2 + m3;'],
            ['float avg = total / ', { id: 'a2', options: ['3', '3.0', '"3"', '%3'], answer: '3.0', hint: 'total / 3 is int division and loses .33. Divide by 3.0.' }, ';'],
            ['printf("Total: %d\\n", total);'],
            ['printf("Average: ', { id: 'a3', options: ['%.2f', '%d', '%c', '%.2d'], answer: '%.2f', hint: 'avg is a float, and we want 2 decimals.' }, '\\n", avg);'],
          ]}
          output={'Total: 253\nAverage: 84.33\n'}
        />
      </Section>

      <Section eyebrow="Think like the computer" title="Predict the output">
        <p>Type exactly what each program prints. 9 levels, including the traps that catch most students.</p>
        <PredictOutput id="arithmetic" levels={PREDICT} />
      </Section>

      <Section eyebrow="Debugging" title="Bug hunt">
        <BugHunt id="arithmetic" bugs={BUGS} />
      </Section>

      <Section eyebrow="Remember it" title="Flashcards">
        <FlashCards id="arithmetic" cards={FLASH} />
      </Section>

      <Section eyebrow="Revise in 30 seconds" title="Cheat sheet and common doubts">
        <CheatSheet
          title="Arithmetic operators in one look"
          rows={[
            { left: <code>+ - *</code>, right: 'Add, subtract, multiply. Same as maths.' },
            { left: <code>int / int</code>, right: 'Whole-number answer. Decimal is cut: 7 / 2 = 3' },
            { left: <code>7.0 / 2</code>, right: 'One decimal side → real division: 3.5' },
            { left: <code>(float)a / b</code>, right: 'Cast: treat a as a decimal for this calculation' },
            { left: <code>a % b</code>, right: 'Remainder. Ints only: 7 % 2 = 1' },
            { left: <code>n % 2 == 0</code>, right: 'n is even' },
            { left: <code>n % 10, n / 10</code>, right: 'Last digit, remove last digit' },
          ]}
          trick={
            <>
              <b>/ shares, % is what's left.</b> And if you want decimals, put a decimal in: <code>.0</code>
            </>
          }
        />
        <Doubts
          items={[
            { q: 'Does 9 / 5 round to 2?', a: <p>No. C never rounds in int division; it cuts. 9 / 5 = 1.8 → <b>1</b>.</p> },
            { q: 'Why is (float)(7 / 2) still 3.0?', a: <p>The brackets run first: 7 / 2 = 3 (int). Casting 3 to float gives 3.0. Cast one number <b>before</b> dividing: (float)7 / 2.</p> },
            { q: 'What is -7 % 2?', a: <p>-1. The remainder takes the sign of the left number. 7 % -2 is 1.</p> },
            { q: 'How do I get a remainder of decimals?', a: <p>Use <code>fmod(x, y)</code> from <code>math.h</code>. The % operator is for ints only.</p> },
            { q: 'Is 2 * 3 the same as 2x3?', a: <p>No. C has no × and no "implied multiply". Always write the * sign: <code>2 * x</code>, not <code>2x</code>.</p> },
          ]}
        />
      </Section>

      <Quiz
        onComplete={complete}
        questions={[
          { q: 'What is 23 / 4 in C (both ints)?', options: ['5.75', '6', '5', '3'], answer: 2, explain: 'int division cuts 5.75 to 5.' },
          { q: 'What is 23 % 4?', options: ['3', '5', '0.75', '4'], answer: 0, explain: '4 × 5 = 20, and 23 − 20 = 3 left over.' },
          {
            q: 'Which gives 2.5?',
            options: ['5 / 2', '(float)(5 / 2)', '5 / 2.0', '5 % 2'],
            answer: 2,
            explain: '5 / 2.0 has a decimal side, so it does real division. (float)(5 / 2) is 2.0 because 5 / 2 runs first.',
          },
          { q: 'How do you check if n is odd?', options: ['n / 2 == 1', 'n % 2 == 1', 'n % 2 == 0', 'n * 2 == 1'], answer: 1, explain: 'An odd number leaves remainder 1 when divided by 2.' },
        ]}
      />
    </>
  );
}
