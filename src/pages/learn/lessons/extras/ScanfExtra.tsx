import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { Check, ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react';
import { CodeBlock } from '@/components/ui/CodeBlock';
import { Robot } from '@/components/learn/Robot';
import type { Bug, Flashcard } from '@/components/learn/ExtraKit';
import { formatPrintf } from '@/lib/cprintf';
import { scanOne, showBuffer, type ScanSpec } from '@/lib/cscanf';
import { useProgress } from '@/lib/progress';

// ---------------------------------------------------------------------------
// Who gets what? Predict which value lands in which variable.
// ---------------------------------------------------------------------------

interface WgwLevel {
  code: string[];
  input: string;
  scans: { spec: ScanSpec; v: string; kind: 'int' | 'float' | 'char' }[];
  options: Record<string, string[]>;
  explain: string;
}

const WGW: WgwLevel[] = [
  {
    code: ['int a, b;', 'scanf("%d %d", &a, &b);'],
    input: '10 20\n',
    scans: [
      { spec: '%d', v: 'a', kind: 'int' },
      { spec: '%d', v: 'b', kind: 'int' },
    ],
    options: { a: ['10', '20', '1020', 'garbage'], b: ['20', '10', '0', 'garbage'] },
    explain: 'The first %d takes the first number, the second %d takes the next one. The space between them just separates them.',
  },
  {
    code: ['int a, b;', 'scanf("%d", &a);', 'scanf("%d", &b);'],
    input: '10\n20\n',
    scans: [
      { spec: '%d', v: 'a', kind: 'int' },
      { spec: '%d', v: 'b', kind: 'int' },
    ],
    options: { a: ['10', '20', 'garbage'], b: ['20', '10', 'garbage'] },
    explain: '%d skips spaces and Enter before a number, so pressing Enter between the numbers works the same as a space.',
  },
  {
    code: ['int age;', 'float h;', 'scanf("%d", &age);', 'scanf("%f", &h);'],
    input: '19.8\n',
    scans: [
      { spec: '%d', v: 'age', kind: 'int' },
      { spec: '%f', v: 'h', kind: 'float' },
    ],
    options: { age: ['19', '20', '19.8', 'garbage'], h: ['0.80', '19.80', '8.00', 'garbage'] },
    explain: '%d reads only the digits 19 and stops at the point. The leftover ".8" stays in the buffer, so the next %f reads it as 0.8 without waiting!',
  },
  {
    code: ['int n;', 'char c;', 'scanf("%d", &n);', 'scanf("%c", &c);'],
    input: '5\n',
    scans: [
      { spec: '%d', v: 'n', kind: 'int' },
      { spec: '%c', v: 'c', kind: 'char' },
    ],
    options: { n: ['5', 'garbage'], c: ["'\\n' (Enter)", "'5'", "' ' (space)", 'garbage'] },
    explain: 'After 5 is read, the Enter key (\\n) is still in the buffer. %c takes the very next character, which is that Enter. The user never gets to type a letter.',
  },
  {
    code: ['int n;', 'char c;', 'scanf("%d", &n);', 'scanf(" %c", &c);'],
    input: '5\nx\n',
    scans: [
      { spec: '%d', v: 'n', kind: 'int' },
      { spec: ' %c', v: 'c', kind: 'char' },
    ],
    options: { n: ['5', 'garbage'], c: ["'x'", "'\\n' (Enter)", "'5'", 'garbage'] },
    explain: 'The space before %c skips the leftover Enter, so c gets the letter x. This is the fix for the previous level.',
  },
  {
    code: ['int n;', 'scanf("%d", &n);'],
    input: 'abc\n',
    scans: [{ spec: '%d', v: 'n', kind: 'int' }],
    options: { n: ['0', 'garbage', 'abc', '97'] },
    explain: '%d cannot read letters. scanf gives up and n keeps whatever garbage it had before.',
  },
  {
    code: ['int a, b;', 'scanf("%d %d", &a, &b);'],
    input: '7 abc\n',
    scans: [
      { spec: '%d', v: 'a', kind: 'int' },
      { spec: '%d', v: 'b', kind: 'int' },
    ],
    options: { a: ['7', 'garbage'], b: ['garbage', '0', 'abc'] },
    explain: 'a gets 7 fine. Then %d meets "abc" and fails, so b is left with garbage.',
  },
];

function runLevel(l: WgwLevel): Record<string, string> {
  let buf = l.input;
  const out: Record<string, string> = {};
  let failed = false;
  for (const s of l.scans) {
    if (failed) {
      out[s.v] = 'garbage';
      continue;
    }
    const r = scanOne(s.spec, buf);
    if (r.status !== 'ok') {
      out[s.v] = 'garbage';
      failed = true; // scanf stops at the first failure
      continue;
    }
    buf = r.rest;
    if (s.kind === 'int') out[s.v] = String(r.value);
    else if (s.kind === 'float') out[s.v] = r.value.toFixed(2);
    else {
      const ch = String.fromCharCode(r.value);
      out[s.v] = ch === '\n' ? "'\\n' (Enter)" : ch === ' ' ? "' ' (space)" : `'${ch}'`;
    }
  }
  return out;
}

export function WhoGetsWhat() {
  const { award } = useProgress();
  const [lv, setLv] = useState(0);
  const [picks, setPicks] = useState<Record<string, string>>({});
  const [checked, setChecked] = useState(false);
  const [solved, setSolved] = useState<Set<number>>(new Set());
  const level = WGW[lv];
  const truth = useMemo(() => runLevel(level), [level]);
  const vars = level.scans.map((s) => s.v);
  const allPicked = vars.every((v) => picks[v]);
  const allRight = checked && vars.every((v) => picks[v] === truth[v]);

  const goto = (n: number) => {
    setLv(n);
    setPicks({});
    setChecked(false);
  };
  const check = () => {
    setChecked(true);
    if (vars.every((v) => picks[v] === truth[v])) {
      const s = new Set(solved).add(lv);
      setSolved(s);
      if (s.size === WGW.length) award('who-gets-what', 20, 'Mastered the input buffer');
    }
  };

  return (
    <div className="wgw">
      <div className="predict-levels">
        {WGW.map((_, i) => (
          <button key={i} className={`${i === lv ? 'on' : ''} ${solved.has(i) ? 'done' : ''}`} onClick={() => goto(i)}>
            {solved.has(i) ? <Check /> : i + 1}
          </button>
        ))}
        <span className="text-sm muted">
          {solved.size} / {WGW.length} solved
        </span>
      </div>
      <div className="grid-2" style={{ gap: 14 }}>
        <div className="stack-sm" style={{ gap: 6 }}>
          <span className="label">Program</span>
          <CodeBlock lang="c" lines={level.code} />
        </div>
        <div className="stack-sm" style={{ gap: 6 }}>
          <span className="label">The user types</span>
          <div className="buffer-tiles">
            {level.input.split('').map((c, i) => (
              <span key={`${lv}-${i}`} className={`tile ${/\s/.test(c) ? 'ws' : ''}`}>
                {c === ' ' ? '·' : c === '\n' ? '⏎' : c}
              </span>
            ))}
          </div>
          <span className="text-xs muted">· is a space, ⏎ is the Enter key ({showBuffer(level.input)})</span>
        </div>
      </div>
      <span className="label">What does each variable get?</span>
      <div className="wgw-vars">
        {vars.map((v) => {
          const state = checked ? (picks[v] === truth[v] ? 'ok' : 'bad') : '';
          return (
            <div key={`${lv}-${v}`} className={`wgw-var ${state} ${state === 'bad' ? 'anim-shake' : ''}`}>
              <span className="nm">{v} =</span>
              <select
                className="select"
                id={`wgw-${lv}-${v}`}
                value={picks[v] ?? ''}
                onChange={(e) => {
                  setPicks({ ...picks, [v]: e.target.value });
                  setChecked(false);
                }}
              >
                <option value="" disabled>
                  choose…
                </option>
                {level.options[v].map((o) => (
                  <option key={o} value={o}>
                    {o}
                  </option>
                ))}
              </select>
              {state === 'bad' && <span className="text-xs">Real value: {truth[v]}</span>}
            </div>
          );
        })}
      </div>
      <div className="row">
        <button className="btn btn-primary btn-sm" onClick={check} disabled={!allPicked}>
          <Check /> Check
        </button>
        <button className="btn btn-secondary btn-sm" onClick={() => goto(Math.max(0, lv - 1))} disabled={lv === 0}>
          <ChevronLeft /> Previous
        </button>
        <button className="btn btn-secondary btn-sm" onClick={() => goto(Math.min(WGW.length - 1, lv + 1))} disabled={lv === WGW.length - 1}>
          Next level <ChevronRight />
        </button>
      </div>
      {checked && (
        <div className={`predict-result anim-fade-up ${allRight ? 'ok' : 'bad'}`}>
          <Robot mood={allRight ? 'happy' : 'sad'} size={44} key={`${lv}-${allRight}`} />
          <div className="text-sm">
            <b>{allRight ? 'Correct! ' : 'Not quite. '}</b>
            {level.explain}
          </div>
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Mini programs: real programs that read input.
// ---------------------------------------------------------------------------

type Vals = Record<string, { value: number; set: boolean }>;
type ProgOp = { kind: 'print'; line: number; text: string } | { kind: 'scan'; line: number; spec: ScanSpec; v: string };

interface MiniProg {
  id: string;
  title: string;
  code: string[];
  vars: { name: string; kind: 'int' | 'float' }[];
  ops: ProgOp[];
  finish: (v: Vals) => string;
  finishLine: number;
}

const f = Math.fround;
const num = (v: Vals, k: string, garbage: number) => (v[k]?.set ? v[k].value : garbage);

const PROGRAMS: MiniProg[] = [
  {
    id: 'temp',
    title: 'Temperature converter',
    code: [
      'float c, f;',
      'printf("Temperature in Celsius: ");',
      'scanf("%f", &c);',
      'f = c * 9 / 5 + 32;',
      'printf("%.1f C = %.1f F\\n", c, f);',
    ],
    vars: [
      { name: 'c', kind: 'float' },
      { name: 'f', kind: 'float' },
    ],
    ops: [
      { kind: 'print', line: 1, text: 'Temperature in Celsius: ' },
      { kind: 'scan', line: 2, spec: '%f', v: 'c' },
    ],
    finish: (v) => {
      const c = num(v, 'c', 0);
      const fv = f(f(f(c * 9) / 5) + 32);
      v.f = { value: fv, set: true };
      return formatPrintf('%.1f C = %.1f F\n', [
        { type: 'float', value: c },
        { type: 'float', value: fv },
      ]).output;
    },
    finishLine: 4,
  },
  {
    id: 'interest',
    title: 'Simple interest',
    code: [
      'float p, r, si;',
      'int t;',
      'printf("Principal (Rs): ");',
      'scanf("%f", &p);',
      'printf("Rate (%% per year): ");',
      'scanf("%f", &r);',
      'printf("Time (years): ");',
      'scanf("%d", &t);',
      'si = p * r * t / 100;',
      'printf("Interest = Rs. %.2f\\n", si);',
      'printf("Total    = Rs. %.2f\\n", p + si);',
    ],
    vars: [
      { name: 'p', kind: 'float' },
      { name: 'r', kind: 'float' },
      { name: 't', kind: 'int' },
      { name: 'si', kind: 'float' },
    ],
    ops: [
      { kind: 'print', line: 2, text: 'Principal (Rs): ' },
      { kind: 'scan', line: 3, spec: '%f', v: 'p' },
      { kind: 'print', line: 4, text: 'Rate (% per year): ' },
      { kind: 'scan', line: 5, spec: '%f', v: 'r' },
      { kind: 'print', line: 6, text: 'Time (years): ' },
      { kind: 'scan', line: 7, spec: '%d', v: 't' },
    ],
    finish: (v) => {
      const p = num(v, 'p', 0);
      const r = num(v, 'r', 0);
      const t = num(v, 't', 32764);
      const si = f(f(f(p * r) * t) / 100);
      v.si = { value: si, set: true };
      return (
        formatPrintf('Interest = Rs. %.2f\n', [{ type: 'float', value: si }]).output +
        formatPrintf('Total    = Rs. %.2f\n', [{ type: 'float', value: f(p + si) }]).output
      );
    },
    finishLine: 10,
  },
  {
    id: 'rect',
    title: 'Rectangle area',
    code: ['int l, b;', 'printf("Length and breadth: ");', 'scanf("%d %d", &l, &b);', 'printf("Area = %d\\n", l * b);', 'printf("Perimeter = %d\\n", 2 * (l + b));'],
    vars: [
      { name: 'l', kind: 'int' },
      { name: 'b', kind: 'int' },
    ],
    ops: [
      { kind: 'print', line: 1, text: 'Length and breadth: ' },
      { kind: 'scan', line: 2, spec: '%d', v: 'l' },
      { kind: 'scan', line: 2, spec: '%d', v: 'b' },
    ],
    finish: (v) => {
      const l = num(v, 'l', 32764);
      const b = num(v, 'b', 32764);
      return `Area = ${(l * b) | 0}\nPerimeter = ${(2 * (l + b)) | 0}\n`;
    },
    finishLine: 4,
  },
];

interface ProgState {
  pc: number;
  buffer: string;
  screen: { text: string; typed?: boolean }[];
  vals: Vals;
  line: number;
  done: boolean;
  failed: boolean;
}

function runProg(p: MiniProg, s: ProgState): ProgState {
  const st: ProgState = { ...s, screen: [...s.screen], vals: { ...s.vals } };
  while (st.pc < p.ops.length) {
    const op = p.ops[st.pc];
    st.line = op.line;
    if (op.kind === 'print') {
      st.screen.push({ text: op.text });
      st.pc++;
      continue;
    }
    const r = scanOne(op.spec, st.buffer);
    if (r.status === 'need-input') return st;
    if (r.status === 'ok') {
      st.vals[op.v] = { value: r.value, set: true };
      st.buffer = r.rest;
    } else {
      st.failed = true;
      st.buffer = r.rest;
    }
    st.pc++;
  }
  st.screen.push({ text: p.finish(st.vals) });
  st.line = p.finishLine;
  st.done = true;
  return st;
}

const fresh = (p: MiniProg): ProgState => runProg(p, { pc: 0, buffer: '', screen: [], vals: {}, line: 0, done: false, failed: false });

export function MiniPrograms() {
  const { award } = useProgress();
  const [pi, setPi] = useState(0);
  const prog = PROGRAMS[pi];
  const [st, setSt] = useState<ProgState>(() => fresh(PROGRAMS[0]));
  const [input, setInput] = useState('');
  const ref = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (st.done && !st.failed) award(`mini-${prog.id}`, 10, `Ran the ${prog.title.toLowerCase()}`);
  }, [st.done, st.failed, prog, award]);

  const pick = (i: number) => {
    setPi(i);
    setSt(fresh(PROGRAMS[i]));
    setInput('');
  };
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const typed = input;
    setInput('');
    setSt((s) => runProg(prog, { ...s, buffer: s.buffer + typed + '\n', screen: [...s.screen, { text: typed + '\n', typed: true }] }));
    requestAnimationFrame(() => ref.current?.focus());
  };

  return (
    <div className="stack-sm" style={{ gap: 14 }}>
      <div className="prog-tabs">
        {PROGRAMS.map((p, i) => (
          <button key={p.id} className={`chip ${i === pi ? 'selected' : ''}`} onClick={() => pick(i)}>
            {p.title}
          </button>
        ))}
      </div>
      <div className="trace">
        <CodeBlock lang="c" title={`${prog.id}.c`} lines={prog.code} active={[st.line]} />
        <div className="stack-sm">
          <span className="label">Memory</span>
          <div className="mem-box">
            {prog.vars.map((v) => {
              const val = st.vals[v.name];
              return (
                <div key={v.name} className={`ram-cell ${val?.set ? 'fresh' : 'garbage'}`}>
                  <span className="addr">{v.kind}</span>
                  <span>{v.name}</span>
                  <span className={`val ${val?.set ? 'anim-drop' : 'garbage-shimmer'}`} key={`${v.name}-${val?.value}`}>
                    {val?.set ? (v.kind === 'float' ? Number(val.value.toFixed(4)) : val.value) : 'garbage'}
                  </span>
                </div>
              );
            })}
          </div>
          <div className="row" style={{ gap: 10, flexWrap: 'nowrap' }}>
            <Robot mood={st.done ? (st.failed ? 'sad' : 'celebrate') : 'think'} size={44} key={`${st.done}-${st.failed}`} />
            <span className="text-sm">
              {st.done ? (st.failed ? 'Some input could not be read, so the result uses garbage.' : 'Done! Try other numbers with Run again.') : 'Waiting for your input…'}
            </span>
          </div>
        </div>
      </div>
      <div className="console" onClick={() => ref.current?.focus()}>
        <span className="t-dim">{`$ ./${prog.id}\n`}</span>
        {st.screen.map((s, i) => (
          <span key={i} className={s.typed ? 'typed' : ''}>
            {s.text}
          </span>
        ))}
        {!st.done && (
          <form onSubmit={submit}>
            <input ref={ref} id={`mini-input-${prog.id}`} value={input} onChange={(e) => setInput(e.target.value)} aria-label="Type input and press Enter" autoComplete="off" spellCheck={false} />
          </form>
        )}
      </div>
      <div>
        <button className="btn btn-secondary btn-sm" onClick={() => pick(pi)}>
          <RotateCcw /> Run again
        </button>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Bugs and flashcards
// ---------------------------------------------------------------------------

export const SCANF_BUGS: Bug[] = [
  {
    code: ['int age;', 'scanf("%d", age);'],
    options: ['Missing & before age', '%d should be %f', 'scanf needs \\n', 'age should be in quotes'],
    answer: 0,
    fix: ['int age;', 'scanf("%d", &age);'],
    explain: 'scanf needs the address of the box: &age. Without it the program usually crashes.',
  },
  {
    code: ['double salary;', 'scanf("%f", &salary);'],
    options: ['A double needs %lf in scanf', 'Missing &', 'salary must be int', 'Nothing is wrong'],
    answer: 0,
    fix: ['double salary;', 'scanf("%lf", &salary);'],
    explain: '%f is for float. For double, scanf must use %lf, otherwise the stored value is wrong.',
  },
  {
    code: ['int x;', 'scanf("Enter a number: %d", &x);'],
    options: ['The message belongs in printf, not scanf', '%d is wrong', 'x needs two &', 'Missing semicolon'],
    answer: 0,
    fix: ['int x;', 'printf("Enter a number: ");', 'scanf("%d", &x);'],
    explain: 'scanf never prints. Text in its format must be typed by the user exactly, so reading fails.',
  },
  {
    code: ['int x;', 'scanf("%d\\n", &x);'],
    options: ['Remove \\n: it makes scanf keep waiting', '%d must be %i', 'x must be float', 'Missing printf'],
    answer: 0,
    fix: ['int x;', 'scanf("%d", &x);'],
    explain: '\\n in scanf means "skip all whitespace", so it waits until you type something else. The program looks stuck.',
  },
  {
    code: ['int n;', 'char ch;', 'scanf("%d", &n);', 'scanf("%c", &ch);'],
    options: ['%c reads the leftover Enter; use " %c"', 'ch must be int', 'Missing & in the first scanf', '%d should be %c'],
    answer: 0,
    fix: ['int n;', 'char ch;', 'scanf("%d", &n);', 'scanf(" %c", &ch);'],
    explain: 'The Enter after the number stays in the buffer. A space before %c skips it.',
  },
  {
    code: ['int a, b;', 'scanf("%d %d", &a);'],
    options: ['Two %d but only one variable: &b is missing', 'Must use two scanf calls', '%d %d should be %dd', 'a needs quotes'],
    answer: 0,
    fix: ['int a, b;', 'scanf("%d %d", &a, &b);'],
    explain: 'Every specifier needs its own variable. The second %d has nowhere to store its value.',
  },
  {
    code: ['float marks;', 'scanf("%d", &marks);'],
    options: ['A float needs %f', 'Missing & ', 'marks must be char', 'Nothing is wrong'],
    answer: 0,
    fix: ['float marks;', 'scanf("%f", &marks);'],
    explain: '%d writes an int pattern into a float box, so marks gets a meaningless value.',
  },
];

export const SCANF_FLASH: Flashcard[] = [
  { front: 'What does scanf do?', back: 'Reads input from the keyboard and stores it in a variable' },
  { front: <>What does <code>&</code> mean in <code>&age</code>?</>, back: 'The address of age: where its box is in memory' },
  { front: 'scanf specifier for double?', back: <code>%lf</code> },
  { front: 'scanf specifier for float?', back: <code>%f</code> },
  { front: 'How do you read a char safely after a number?', back: <code>scanf(" %c", &ch);</code> },
  { front: 'Read two ints in one line?', back: <code>scanf("%d %d", &a, &b);</code> },
  { front: 'What if the user types letters for %d?', back: 'scanf fails; the variable keeps its garbage value' },
  { front: 'What should come before every scanf?', back: 'A printf asking the user what to type' },
  { front: 'Where does typed input wait before scanf reads it?', back: 'In the input buffer' },
];
