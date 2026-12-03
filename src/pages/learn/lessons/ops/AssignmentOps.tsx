import { useEffect, useMemo, useState } from 'react';
import { Play, RotateCcw, Undo2 } from 'lucide-react';
import { Callout, Quiz, Section, TryIt } from '@/components/learn/LessonKit';
import { CheatSheet, Doubts, FillBlanks, Formula, MemBox, StoryMode, type StoryPanel } from '@/components/learn/EasyKit';
import { BugHunt, FlashCards, PredictOutput, type Bug, type Flashcard, type PredictLevel } from '@/components/learn/ExtraKit';
import { ExprStepper, ResultTable } from '@/components/learn/OpKit';
import { ProgramRunner } from '@/components/learn/ProgramRunner';
import { Robot } from '@/components/learn/Robot';
import { fmtVal, mk, trace, type Env } from '@/lib/cexpr';
import { useProgress } from '@/lib/progress';
import type { LessonContentProps } from '../../LessonPage';

const TYPE_ENV: Env = { i: mk('int', 0), f: mk('float', 0) };
const CHAIN_ENV: Env = { a: mk('int', 1), b: mk('int', 2), c: mk('int', 3), x: mk('int', 5) };
const TABLE_ENV: Env = { x: mk('int', 10) };

const STORY: StoryPanel[] = [
  {
    mood: 'talk',
    title: '= is a one-way arrow ←',
    text: (
      <>
        <b>x = 5</b> does not mean "x equals 5". It means <b>"put 5 into the box x"</b>. The value always travels from <b>right to left</b>.
      </>
    ),
    visual: (
      <>
        <MemBox type="int" name="x" value="5" />
        <span className="arrow-big">←</span>
        <div className="mini-code">5</div>
      </>
    ),
  },
  {
    mood: 'think',
    title: 'Left side must be a box',
    text: (
      <>
        Only a variable can receive a value. <b>5 = x</b> is an error: you cannot store something inside the number 5. The left side is the{' '}
        <b>destination</b>, the right side is the <b>value</b>.
      </>
    ),
    visual: <div className="mini-code">{'x = 5;      ✓  box ← value\n5 = x;      ✗  error: lvalue required\nx + 1 = 6;  ✗  error'}</div>,
  },
  {
    mood: 'work',
    title: 'Right side first, then store',
    text: (
      <>
        I always work out the <b>whole right side first</b> using the current values, and only then put the answer into the box. That's why{' '}
        <b>x = x + 1</b> works: old x + 1 becomes the new x.
      </>
    ),
    visual: (
      <>
        <MemBox type="int" name="x" value="5" note="before" />
        <span className="arrow-big">→ 5 + 1 →</span>
        <MemBox type="int" name="x" value="6" note="after" />
      </>
    ),
  },
  {
    mood: 'happy',
    title: 'Shortcuts: += −= *= /= %=',
    text: (
      <>
        Changing a variable using its own value is so common that C has shortcuts. <b>x += 5</b> means exactly <b>x = x + 5</b>. Less typing, same result.
      </>
    ),
    visual: <div className="mini-code">{'x += 5   →  x = x + 5\nx -= 2   →  x = x - 2\nx *= 3   →  x = x * 3\nx /= 2   →  x = x / 2\nx %= 4   →  x = x % 4'}</div>,
  },
  {
    mood: 'think',
    title: 'The box keeps its own type',
    text: (
      <>
        When you store a value, it is converted to the type of the box. Put <b>7.9</b> into an <b>int</b> and it becomes <b>7</b>. Put <b>7</b> into a{' '}
        <b>float</b> and it becomes <b>7.0</b>.
      </>
    ),
    visual: (
      <>
        <MemBox type="int" name="i" value="7" note="i = 7.9;" bad />
        <MemBox type="float" name="f" value="7.0" note="f = 7;" />
      </>
    ),
  },
  {
    mood: 'celebrate',
    title: 'Chains go right to left',
    text: (
      <>
        <b>a = b = 0</b> works too: first <b>b = 0</b>, then that value goes into a. Assignment is the last thing done in any line, and it runs right to
        left.
      </>
    ),
    visual: <div className="mini-code">{'a = b = 0;\n    b = 0   (first)\na = 0       (then)'}</div>,
  },
];

// ------------- Watch the value travel right → left -------------

const FLOW_STMTS = ['x = 5', 'y = x', 'x = x + 3', 'x = y * 2', 'y = x - y', 'x = 10 / 4', '5 = x'];

function AssignFlow() {
  const { award } = useProgress();
  const [env, setEnv] = useState<Env>({ x: mk('int', 0), y: mk('int', 2) });
  const [stmt, setStmt] = useState<string | null>(null);
  const [stage, setStage] = useState(0); // 1 right side, 2 travel, 3 stored
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState<{ env: Env; target: string; value: string; rhs: string; rhsVal: string } | null>(null);

  const run = (s: string) => {
    setStmt(s);
    setError(null);
    const m = /^(\w+)\s*=\s*(.+)$/.exec(s);
    if (!m || /^\d/.test(m[1])) {
      setStage(0);
      setPending(null);
      setError('Error: lvalue required. The left side of = must be a variable (a box), not a number.');
      return;
    }
    const rhs = trace(m[2], env);
    const t = trace(s, env);
    if (t.error || !rhs.value) {
      setError(t.error ?? 'Cannot work this out.');
      return;
    }
    setPending({ env: t.env, target: m[1], value: fmtVal(t.env[m[1]]), rhs: m[2], rhsVal: fmtVal(rhs.value) });
    setStage(1);
  };

  useEffect(() => {
    if (!pending || stage === 0 || stage >= 3) return;
    const t = window.setTimeout(() => {
      if (stage === 2) {
        setEnv(pending.env);
        award('assign-flow', 10, 'Watched assignment work');
      }
      setStage(stage + 1);
    }, 1100);
    return () => window.clearTimeout(t);
  }, [stage, pending, award]);


  return (
    <div className="stack-sm" style={{ gap: 14 }}>
      <div className="presets">
        {FLOW_STMTS.map((s) => (
          <button key={s} onClick={() => run(s)}>
            {s};
          </button>
        ))}
        <button onClick={() => { setEnv({ x: mk('int', 0), y: mk('int', 2) }); setStmt(null); setStage(0); setPending(null); setError(null); }}>Reset boxes</button>
      </div>
      <div className="assign-flow">
        <div className="af-boxes">
          {Object.entries(env).map(([k, v]) => (
            <div key={k} className={`big-box ${pending?.target === k && stage >= 2 ? 'target' : ''}`} style={{ minWidth: 110, padding: 14 }}>
              <span className="v" style={{ fontSize: 34, minHeight: 44 }} key={`${k}-${v.v}`}>
                <span className={pending?.target === k && stage >= 3 ? 'anim-drop' : ''}>{fmtVal(v)}</span>
              </span>
              <span className="n">{k}</span>
            </div>
          ))}
        </div>
        <div className="af-arrow">
          {stage === 2 && pending && <span className="af-chip">{pending.value}</span>}
          <span className="af-line">←</span>
        </div>
        <div className={`af-rhs ${stage === 1 ? 'hot' : ''}`}>
          {stmt ? (
            <>
              <div className="af-stmt">{stmt};</div>
              {pending && stage >= 1 && (
                <div className="af-val anim-fade-up">
                  right side = <b>{pending.rhsVal}</b>
                </div>
              )}
            </>
          ) : (
            <span className="text-sm muted">Pick a statement above</span>
          )}
        </div>
      </div>
      {error && <div className="diag error anim-shake">{error}</div>}
      <div className="step-caption">
        <Robot mood={error ? 'sad' : stage === 3 ? 'happy' : stage ? 'work' : 'wave'} size={44} key={`${stmt}-${stage}-${error}`} />
        <span className="anim-fade-up" key={`${stmt}-${stage}`}>
          {error
            ? 'You cannot store a value inside a number.'
            : !stmt
              ? 'x starts at 0 and y at 2. Click a statement and watch the value travel from right to left.'
              : stage === 1
                ? `Step 1: work out the right side "${pending?.rhs}" using the current values.`
                : stage === 2
                  ? `Step 2: the value ${pending?.value} travels to the left, into ${pending?.target}.`
                  : `Step 3: ${pending?.target} now holds ${pending?.value}. Its old value is gone.`}
        </span>
      </div>
    </div>
  );
}

// ------------- Swap puzzle -------------

const SWAP_LINES = ['temp = a;', 'a = b;', 'b = temp;', 'b = a;'];

function SwapPuzzle() {
  const { award } = useProgress();
  const [plan, setPlan] = useState<string[]>([]);
  const [shown, setShown] = useState(-1);
  const start: Env = useMemo(() => ({ a: mk('int', 5), b: mk('int', 9), temp: mk('int', 0) }), []);
  const envs = useMemo(() => {
    const out: Env[] = [start];
    for (const l of plan) out.push(trace(l.replace(';', ''), out[out.length - 1]).env);
    return out;
  }, [plan, start]);
  const cur = envs[Math.max(0, shown + 1)] ?? start;
  const done = shown === plan.length - 1 && plan.length > 0;
  const final = envs[envs.length - 1];
  const ok = done && final.a.v === 9 && final.b.v === 5;

  useEffect(() => {
    if (shown < 0 || shown >= plan.length - 1) return;
    const t = window.setTimeout(() => setShown((s) => s + 1), 1000);
    return () => window.clearTimeout(t);
  }, [shown, plan.length]);
  useEffect(() => {
    if (ok) award('swap', 20, 'Swapped two variables');
  }, [ok, award]);

  return (
    <div className="stack-sm" style={{ gap: 14 }}>
      <div className="text-sm">
        Goal: <b>a = 5, b = 9</b> must become <b>a = 9, b = 5</b>. You may use a spare box called <code>temp</code>.
      </div>
      <div className="presets">
        {SWAP_LINES.map((l) => (
          <button key={l} onClick={() => { if (plan.length < 3) { setPlan([...plan, l]); setShown(-1); } }} disabled={plan.length >= 3}>
            {l}
          </button>
        ))}
        <button onClick={() => { setPlan(['a = b;', 'b = a;']); setShown(-1); }}>Try without temp</button>
      </div>
      <div className="compare-2" style={{ alignItems: 'start' }}>
        <div className="seq">
          {plan.length === 0 && <div className="seq-empty">Click lines above to build your program (max 3).</div>}
          {plan.map((l, i) => (
            <div className="seq-item anim-drop" key={`${l}-${i}`} style={shown === i ? { borderColor: 'var(--brand-600)', background: 'var(--brand-50)' } : undefined}>
              <span className="num">{i + 1}</span>
              <code style={{ background: 'transparent', border: 0 }}>{l}</code>
            </div>
          ))}
        </div>
        <div className="op-vars" style={{ justifyContent: 'center' }}>
          {(['a', 'b', 'temp'] as const).map((k) => {
            const prev = envs[Math.max(0, shown)] ?? start;
            const changed = shown >= 0 && prev[k].v !== cur[k].v;
            return (
              <div key={k} className={`op-var ${changed ? 'changed' : ''}`} style={{ minWidth: 90 }}>
                <span className="op-var-type">int</span>
                <span className="op-var-val" key={`${k}-${cur[k].v}`}>
                  <span className={changed ? 'anim-drop' : ''}>{k === 'temp' && cur.temp.v === 0 && shown < 0 ? '–' : fmtVal(cur[k])}</span>
                </span>
                <span className="op-var-name">{k}</span>
              </div>
            );
          })}
        </div>
      </div>
      <div className="row">
        <button className="btn btn-primary btn-sm" onClick={() => setShown(0)} disabled={!plan.length || (shown >= 0 && !done)}>
          <Play /> Run
        </button>
        <button className="btn btn-secondary btn-sm" onClick={() => { setPlan(plan.slice(0, -1)); setShown(-1); }} disabled={!plan.length}>
          <Undo2 /> Undo
        </button>
        <button className="btn btn-ghost btn-sm" onClick={() => { setPlan([]); setShown(-1); }}>
          <RotateCcw /> Clear
        </button>
      </div>
      {done && (
        <div className={`predict-result anim-fade-up ${ok ? 'ok' : 'bad'}`}>
          <Robot mood={ok ? 'celebrate' : 'sad'} size={44} />
          <div className="text-sm">
            {ok ? (
              <>
                <b>Swapped!</b> temp keeps a copy of a before a is overwritten. This 3-line swap appears in sorting programs, so remember it.
              </>
            ) : (
              <>
                <b>Not swapped:</b> a = {fmtVal(final.a)}, b = {fmtVal(final.b)}. When you do <code>a = b</code>, the old value of a is lost forever. Save it in{' '}
                <code>temp</code> first.
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// ------------- Shortcut box -------------

const OPS = ['+= 5', '-= 2', '*= 3', '/= 2', '%= 4', '= 10'];

function CompoundBox() {
  const { award } = useProgress();
  const [env, setEnv] = useState<Env>({ score: mk('int', 10) });
  const [prev, setPrev] = useState<Env | undefined>();
  const [log, setLog] = useState<{ stmt: string; note: string }[]>([]);
  const apply = (op: string) => {
    const stmt = `score ${op}`;
    const t = trace(stmt, env);
    if (t.error) return;
    const [sym, n] = op.split(' ');
    const long = sym === '=' ? `store ${n}` : `score = score ${sym[0]} ${n}`;
    setPrev(env);
    setEnv(t.env);
    setLog((l) => [{ stmt: `${stmt};`, note: `${long}  →  ${fmtVal(env.score)} becomes ${fmtVal(t.env.score)}` }, ...l].slice(0, 8));
    award('compound', 10, 'Used assignment shortcuts');
  };
  return (
    <div className="compare-2" style={{ alignItems: 'start' }}>
      <div className="stack-sm" style={{ gap: 12, justifyItems: 'center' }}>
        <div className="big-box">
          <span className="v val-swap" key={env.score.v}>
            {prev && prev.score.v !== env.score.v && <span className="old">{fmtVal(prev.score)}</span>}
            <span className="anim-drop">{fmtVal(env.score)}</span>
          </span>
          <span className="n">score</span>
        </div>
        <div className="op-buttons">
          {OPS.map((o) => (
            <button key={o} className="btn btn-secondary btn-sm" onClick={() => apply(o)}>
              score {o}
            </button>
          ))}
        </div>
      </div>
      <div className="stack-sm" style={{ gap: 6 }}>
        <span className="label">What happened</span>
        <div className="op-log">
          {log.length === 0 && <span className="c">Press a button. Each one is a real C statement.</span>}
          {log.map((l, i) => (
            <div key={log.length - i} className={i === 0 ? 'anim-fade-up' : ''} style={{ opacity: i === 0 ? 1 : 0.6 }}>
              {l.stmt}
              <div className="c">  // {l.note}</div>
            </div>
          ))}
        </div>
        <span className="text-xs muted">Try /= 2 on an odd number: score is an int, so the decimal is cut.</span>
      </div>
    </div>
  );
}

const PROGRAM = [
  '#include <stdio.h>',
  '',
  'int main() {',
  '    int total = 0;',
  '    total += 120;      // biryani',
  '    total += 40;       // juice',
  '    total -= 20;       // coupon',
  '    total *= 2;        // order for two',
  '    int each = total;',
  '    each /= 4;         // split among 4 friends',
  '    printf("Total: %d\\n", total);',
  '    printf("Each of 4 pays: %d\\n", each);',
  '    return 0;',
  '}',
];

const PREDICT: PredictLevel[] = [
  { code: ['int x = 5;', 'x += 3;', 'printf("%d\\n", x);'], output: '8\n', explain: 'x += 3 means x = 5 + 3.' },
  { code: ['int x = 10;', 'x -= 4;', 'x *= 2;', 'printf("%d\\n", x);'], output: '12\n', explain: '10 − 4 = 6, then 6 × 2 = 12.' },
  { code: ['int x = 7;', 'x /= 2;', 'printf("%d\\n", x);'], output: '3\n', explain: 'x is an int, so 7 / 2 is int division: 3.' },
  { code: ['int x = 17;', 'x %= 5;', 'printf("%d\\n", x);'], output: '2\n', explain: '17 % 5 = 2, stored back in x.' },
  { code: ['int x = 5;', 'x *= 2 + 1;', 'printf("%d\\n", x);'], output: '15\n', explain: 'The whole right side first: 2 + 1 = 3. Then x = 5 × 3 = 15 (not 11).' },
  { code: ['int i;', 'i = 7.9;', 'printf("%d\\n", i);'], output: '7\n', explain: 'An int box cannot hold .9, so it is cut off: 7.' },
  { code: ['int a, b;', 'a = b = 4;', 'printf("%d %d\\n", a, b);'], output: '4 4\n', explain: 'Right to left: b = 4, then a = 4.' },
  { code: ['int a = 5, b = 9;', 'a = b;', 'b = a;', 'printf("%d %d\\n", a, b);'], output: '9 9\n', explain: 'After a = b, a is 9 and its old 5 is lost. So b = a gives 9 too. Use a temp box to swap.' },
];

const BUGS: Bug[] = [
  {
    code: ['int x;', '5 = x;'],
    options: ['The left side of = must be a variable', 'Missing ==', 'x must be float', '5 must be "5"'],
    answer: 0,
    fix: ['int x;', 'x = 5;'],
    explain: '= stores into the box on the left. A number is not a box. Error: "lvalue required".',
  },
  {
    code: ['int x = 10;', 'x =+ 5;'],
    question: 'The goal was to add 5 to x, but x became 5. Why?',
    options: ['The shortcut is +=, not =+ (=+ means x = +5)', 'x must be float', 'Use ++5', 'Nothing is wrong'],
    answer: 0,
    fix: ['int x = 10;', 'x += 5;'],
    explain: 'x =+ 5 is read as x = (+5). The operator symbol comes before the = sign: +=.',
  },
  {
    code: ['int score = 0;', 'score + = 10;'],
    options: ['No space allowed inside +=', 'score must be float', 'Use =+', '10 must be 10.0'],
    answer: 0,
    fix: ['int score = 0;', 'score += 10;'],
    explain: '+= is one operator, written without a space.',
  },
  {
    code: ['int marks = 40;', 'marks == 50;'],
    question: 'marks is still 40 after this line. Why?',
    options: ['== only compares; to store, use =', 'marks must be float', '50 must be "50"', 'Missing &'],
    answer: 0,
    fix: ['int marks = 40;', 'marks = 50;'],
    explain: 'marks == 50 asks a question and throws the answer away. One = stores.',
  },
  {
    code: ['int a = 5, b = 9;', 'a = b;', 'b = a;'],
    question: 'The goal was to swap a and b. What went wrong?',
    options: ['a lost its old value; save it in a temp variable first', 'Use == instead', 'The lines are in the wrong order', 'b must be float'],
    answer: 0,
    fix: ['int a = 5, b = 9, temp;', 'temp = a;', 'a = b;', 'b = temp;'],
    explain: 'Once a = b runs, the 5 is gone. temp keeps a copy so it can be put into b.',
  },
];

const FLASH: Flashcard[] = [
  { front: <>Which way does <code>=</code> copy?</>, back: 'Right to left: the value on the right goes into the variable on the left' },
  { front: <>Is <code>5 = x;</code> allowed?</>, back: 'No. The left side must be a variable (lvalue required)' },
  { front: <code>x += 4</code>, back: <code>x = x + 4</code> },
  { front: <code>x %= 3</code>, back: <code>x = x % 3</code> },
  { front: <>x is 5. After <code>x *= 2 + 1;</code></>, back: '15 (right side first: 3, then 5 × 3)' },
  { front: <>i is an int. After <code>i = 7.9;</code></>, back: '7 (converted to the box type)' },
  { front: <>What does <code>a = b = 0;</code> do?</>, back: 'Right to left: b = 0, then a = 0' },
  { front: <>Difference between <code>=</code> and <code>==</code>?</>, back: '= stores, == compares' },
  { front: 'How do you swap a and b?', back: <code>temp = a; a = b; b = temp;</code> },
];

export function AssignmentOps({ complete }: LessonContentProps) {
  return (
    <>
      <Section eyebrow="Start here" title="The easy version first">
        <StoryMode id="assignment-ops" panels={STORY} />
        <Formula
          label="The pattern"
          code="variable = expression;     variable op= value;"
          parts={[
            { text: 'variable', explain: 'the box that receives (left)', color: '#7cb7ff' },
            { text: '=', explain: 'store, right → left', color: '#ffd98f' },
            { text: 'expression', explain: 'worked out first (right)', color: '#8fe3b4' },
            { text: 'op=', explain: 'shortcut: += −= *= /= %=', color: '#ff9e6b' },
          ]}
        />
      </Section>

      <Section eyebrow="See it happen" title="The value travels right to left">
        <p>
          Each statement below is a real C assignment. Watch the three steps: work out the right side, move the value left, store it in the box. Try{' '}
          <code>5 = x</code> too.
        </p>
        <TryIt title="Assignment flow" hint="Click them in order from left to right and predict x and y before each one.">
          <AssignFlow />
        </TryIt>
      </Section>

      <Section eyebrow="Shortcuts" title="Compound assignment: += −= *= /= %=">
        <ResultTable
          env={TABLE_ENV}
          rows={[
            { expr: 'x += 5', note: 'x = x + 5 (x starts at 10)' },
            { expr: 'x -= 5', note: 'x = x − 5' },
            { expr: 'x *= 5', note: 'x = x × 5' },
            { expr: 'x /= 4', note: 'x = x / 4 (int division)' },
            { expr: 'x %= 4', note: 'x = x % 4 (remainder)' },
          ]}
        />
        <TryIt title="Score box" hint="Press the buttons in any order and read what each shortcut really means.">
          <CompoundBox />
        </TryIt>
      </Section>

      <Section eyebrow="Classic program" title="Swap two variables">
        <p>
          Swapping two values is in every lab exam. The trick is that <code>=</code> <b>overwrites</b> the old value. Build the swap yourself, then press
          "Try without temp" to see why the spare box is needed.
        </p>
        <TryIt title="Swap puzzle" hint="You need exactly 3 lines.">
          <SwapPuzzle />
        </TryIt>
      </Section>

      <Section eyebrow="Watch out" title="The box decides the type">
        <p>
          <code>i</code> is an int and <code>f</code> is a float. The same value can end up different depending on the box it goes into.
        </p>
        <TryIt title="Store into different types" hint="Compare f = 10 / 4 with f = 10 / 4.0.">
          <ExprStepper id="assign-types" env={TYPE_ENV} initial="i = 7.9" presets={['i = 7.9', 'f = 7', 'i = 10 / 4', 'f = 10 / 4', 'f = 10 / 4.0']} />
        </TryIt>
        <Callout kind="mistake">
          <code>float f = 10 / 4;</code> gives <b>2.0</b>, not 2.5. The right side is int division and is finished <b>before</b> the value reaches the float box.
        </Callout>
      </Section>

      <Section eyebrow="More rules" title="Chains and right-side-first">
        <TryIt title="Expression stepper" hint="a = 1, b = 2, c = 3, x = 5.">
          <ExprStepper id="assign-chain" env={CHAIN_ENV} initial="a = b = c" presets={['a = b = c', 'a = b = c = 7', 'x *= 2 + 1', 'x -= a + b', 'x = x * x']} />
        </TryIt>
      </Section>

      <Section eyebrow="See it in a real program" title="A complete C program">
        <p>A canteen bill built up with assignment shortcuts. Run it line by line and watch total change after every line.</p>
        <ProgramRunner id="assignment-ops" file="bill.c" goal="Build a bill with += and -=, double it, and split it between 4 friends." lines={PROGRAM} />
      </Section>

      <Section eyebrow="Guided practice" title="Complete the program">
        <FillBlanks
          id="assignment-ops"
          task={<>A bank balance starts at 1000. Salary of 500 comes in, rent of 300 goes out, then a bonus doubles it. The program must print 2400.</>}
          lines={[
            ['int balance = 1000;'],
            ['balance ', { id: 'a1', options: ['+=', '=+', '=', '=='], answer: '+=', hint: 'Add 500 to the current balance: +=' }, ' 500;   // salary'],
            ['balance ', { id: 'a2', options: ['-=', '=-', '==', '-'], answer: '-=', hint: 'Take 300 away: -=' }, ' 300;   // rent'],
            ['balance ', { id: 'a3', options: ['*=', '+=', '**', '=*'], answer: '*=', hint: 'Doubling means multiply by 2: *=' }, ' 2;     // bonus'],
            ['printf("Balance: %d\\n", balance);'],
          ]}
          output={'Balance: 2400\n'}
        />
      </Section>

      <Section eyebrow="Think like the computer" title="Predict the output">
        <PredictOutput id="assignment-ops" levels={PREDICT} />
      </Section>

      <Section eyebrow="Debugging" title="Bug hunt">
        <BugHunt id="assignment-ops" bugs={BUGS} />
      </Section>

      <Section eyebrow="Remember it" title="Flashcards">
        <FlashCards id="assignment-ops" cards={FLASH} />
      </Section>

      <Section eyebrow="Revise in 30 seconds" title="Cheat sheet and common doubts">
        <CheatSheet
          title="Assignment operators"
          rows={[
            { left: <code>x = value</code>, right: 'Work out the right side, store it in x (right → left)' },
            { left: <code>x += n</code>, right: 'x = x + n' },
            { left: <code>x -= n</code>, right: 'x = x − n' },
            { left: <code>x *= n</code>, right: 'x = x × n' },
            { left: <code>x /= n</code>, right: 'x = x / n (int division for ints)' },
            { left: <code>x %= n</code>, right: 'x = x % n' },
            { left: <code>a = b = 0</code>, right: 'Right to left: b first, then a' },
            { left: 'swap', right: 'temp = a; a = b; b = temp;' },
          ]}
          trick={
            <>
              <b>Box on the left, value on the right.</b> And in a shortcut the operator comes <b>first</b>: <code>+=</code>, never <code>=+</code>.
            </>
          }
        />
        <Doubts
          items={[
            { q: 'Why does x = x + 1 work if it is wrong in maths?', a: <p>Because = is not "equals". C reads the old x, adds 1, then stores the answer back in x.</p> },
            { q: 'What does x *= 2 + 3 do?', a: <p>The whole right side first: 2 + 3 = 5, then x = x * 5. It is not (x * 2) + 3.</p> },
            { q: 'Can I write 5 = x?', a: <p>No. The left side must be something that can store a value (an "lvalue"), like a variable.</p> },
            { q: 'Is += faster than x = x + ...?', a: <p>Modern compilers produce the same code. Use += because it is shorter and clearer.</p> },
            { q: 'Why does float f = 7 / 2; give 3.0?', a: <p>7 / 2 is int division (3) and happens first. Only then is 3 stored as 3.0. Write 7 / 2.0 to get 3.5.</p> },
          ]}
        />
      </Section>

      <Quiz
        onComplete={complete}
        questions={[
          { q: 'x is 10. What is x after x -= 3;?', options: ['13', '7', '-3', '3'], answer: 1, explain: 'x = 10 − 3 = 7.' },
          { q: 'Which is the same as x = x * 4;?', options: ['x =* 4;', 'x *= 4;', 'x * = 4;', 'x == 4;'], answer: 1, explain: 'The shortcut puts the operator before = with no space: *=.' },
          { q: 'i is an int. What does i = 9.99; store?', options: ['9.99', '10', '9', 'Error'], answer: 2, explain: 'Converted to the int box: the decimal part is cut off.' },
          { q: 'a = 5, b = 9. Which lines swap them correctly?', options: ['a = b; b = a;', 'b = a; a = b;', 'temp = a; a = b; b = temp;', 'a == b;'], answer: 2, explain: 'temp saves a before it is overwritten.' },
        ]}
      />
    </>
  );
}
