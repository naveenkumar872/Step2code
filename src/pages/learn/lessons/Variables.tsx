import { useState } from 'react';
import { CheckCircle2, ChevronLeft, ChevronRight, RotateCcw, XCircle } from 'lucide-react';
import { Callout, Quiz, Section, Terminal, TryIt } from '@/components/learn/LessonKit';
import { CodeBlock } from '@/components/ui/CodeBlock';
import { useProgress } from '@/lib/progress';
import { Robot } from '@/components/learn/Robot';
import type { LessonContentProps } from '../LessonPage';

const PARTS = [
  { text: 'int', label: 'type', explain: 'The data type. It says this box holds a whole number and needs 4 bytes.' },
  { text: 'age', label: 'name', explain: 'The variable name. You use this name later to read or change the value.' },
  { text: '=', label: 'assign', explain: 'The assignment operator. It means "put the value on the right into the box on the left". It is not "equals" like in maths.' },
  { text: '19', label: 'value', explain: 'The starting value. Giving a value when you create the variable is called initialising it.' },
  { text: ';', label: 'end', explain: 'Ends the statement, like a full stop.' },
];

const C_KEYWORDS = new Set(
  'auto break case char const continue default do double else enum extern float for goto if int long register return short signed sizeof static struct switch typedef union unsigned void volatile while'.split(' '),
);

function checkName(name: string): { ok: boolean; reason: string } {
  if (!name) return { ok: false, reason: 'Type a name to check it.' };
  if (/\s/.test(name)) return { ok: false, reason: 'Names cannot contain spaces. Use an underscore instead: total_marks.' };
  if (/^\d/.test(name)) return { ok: false, reason: 'Names cannot start with a digit. Start with a letter or underscore.' };
  const bad = name.match(/[^A-Za-z0-9_]/);
  if (bad) return { ok: false, reason: `"${bad[0]}" is not allowed. Only letters, digits and underscore ( _ ) can be used.` };
  if (C_KEYWORDS.has(name)) return { ok: false, reason: `"${name}" is a C keyword. Keywords are reserved and cannot be used as names.` };
  if (name.length === 1) return { ok: true, reason: 'Valid, but a single letter says nothing about what it stores. Prefer a meaningful name.' };
  if (/[A-Z]/.test(name) && name.toLowerCase() !== name) return { ok: true, reason: `Valid. Remember C is case-sensitive: ${name} and ${name.toLowerCase()} are different variables.` };
  return { ok: true, reason: 'Valid and readable. Good name.' };
}

interface TraceStep {
  line: number;
  vars: Record<string, string>;
  fresh: string[];
  out?: string;
  caption: string;
}

const TRACE_CODE = ['int marks;', 'marks = 80;', 'marks = marks + 5;', 'int bonus = 10;', 'marks = marks + bonus;', 'printf("%d", marks);'];
const TRACE: TraceStep[] = [
  { line: 0, vars: { marks: '?' }, fresh: ['marks'], caption: 'Declaration. A 4-byte box named marks is created. It is not initialised, so it holds garbage: whatever value was left in that memory before.' },
  { line: 1, vars: { marks: '80' }, fresh: ['marks'], caption: 'Assignment. 80 is put into marks. The garbage value is replaced.' },
  { line: 2, vars: { marks: '85' }, fresh: ['marks'], caption: 'Read the right side first: marks + 5 is 80 + 5 = 85. Then store 85 back into marks. The old 80 is gone.' },
  { line: 3, vars: { marks: '85', bonus: '10' }, fresh: ['bonus'], caption: 'Declaration and initialisation in one line. A new box bonus is created with 10 in it.' },
  { line: 4, vars: { marks: '95', bonus: '10' }, fresh: ['marks'], caption: 'marks + bonus is 85 + 10 = 95. Stored back into marks. bonus does not change.' },
  { line: 5, vars: { marks: '95', bonus: '10' }, fresh: [], out: '95', caption: 'printf reads the current value of marks and prints 95.' },
];

export function Variables({ complete }: LessonContentProps) {
  return (
    <>
      <Section eyebrow="The idea" title="A variable is a named box in memory">
        <p>
          A <strong>variable</strong> is a place in RAM where your program stores a value. It has a <strong>type</strong> (what kind of value), a{' '}
          <strong>name</strong> (so you can use it) and a <strong>value</strong> (what's inside right now). It is called a variable because its value can vary:
          you can change it while the program runs.
        </p>
        <Callout kind="analogy">
          Think of a hostel room. It has a room number (its <strong>address</strong> in memory), a name tag on the door (the <strong>variable name</strong>),
          and whoever is staying there now (the <strong>value</strong>). When a new student moves in, the old one has to leave: a variable holds only one value
          at a time.
        </Callout>
      </Section>

      <Section eyebrow="Anatomy" title="The parts of int age = 19;">
        <TryIt title="Click each part" hint="Every variable declaration has the same shape.">
          <Anatomy />
        </TryIt>
      </Section>

      <Section eyebrow="Three ways" title="Declare, assign and initialise">
        <CodeBlock
          lang="c"
          lines={[
            'int marks;            // declare: create the box',
            'marks = 80;           // assign: put a value in it',
            '',
            'int total = 0;        // declare and initialise in one line',
            'int a = 5, b = 10;    // several variables of the same type',
            'float price = 49.50;',
            "char grade = 'A';",
          ]}
        />
        <Callout kind="mistake" title="Common mistake: using a variable before giving it a value">
          After <code>int marks;</code> the box is not empty or zero. It holds <strong>garbage</strong>, a leftover random value. If you print or add to it
          before assigning, you get strange results. Always initialise: <code>int marks = 0;</code>
        </Callout>
      </Section>

      <Section eyebrow="Trace it" title="Follow the value line by line">
        <p>
          Programmers <strong>trace</strong> code by following each variable's value one line at a time. It is the best way to understand any program and to
          find bugs.
        </p>
        <TryIt title="Step through the program" hint="Watch the memory boxes on the right.">
          <Tracer />
        </TryIt>
        <Callout kind="remember">
          <code>marks = marks + 5;</code> is not a maths equation. C first works out the right side using the current value, then stores the result in the
          variable on the left.
        </Callout>
      </Section>

      <Section eyebrow="Naming" title="Rules for variable names">
        <ul className="bullets">
          <li>Use only letters, digits and underscore ( _ ).</li>
          <li>Start with a letter or underscore, never a digit.</li>
          <li>No spaces and no symbols like $, -, @ or #.</li>
          <li>Keywords like int, float, return or if cannot be names.</li>
          <li>Names are case-sensitive: Marks and marks are different.</li>
        </ul>
        <TryIt title="Is this a valid name?" hint="Type a name or try one of the examples.">
          <NameChecker />
        </TryIt>
      </Section>

      <Section eyebrow="Going further" title="Constants: values that never change">
        <p>
          Add <code>const</code> in front to make a variable read-only. Use it for fixed values like π or the pass mark. If any line tries to change it, the
          compiler stops you.
        </p>
        <div className="grid-2" style={{ gap: 12 }}>
          <CodeBlock lang="c" lines={['const float PI = 3.14159;', 'const int PASS_MARK = 40;', '', 'PI = 3;   // not allowed']} errorLine={3} />
          <Terminal lines={[{ kind: 'err', text: "error: assignment of read-only variable 'PI'" }]} />
        </div>
        <Callout kind="tip">By convention, constants are written in CAPITALS so readers know they never change.</Callout>
      </Section>

      <Quiz
        onComplete={complete}
        questions={[
          {
            q: 'What does this line do?',
            code: <CodeBlock lang="c" lines={['int count;']} showNumbers={false} />,
            options: ['Creates a variable named count that holds 0', 'Creates a variable named count that holds garbage until assigned', 'Prints count', 'Gives an error'],
            answer: 1,
            explain: 'Declaring without initialising leaves a garbage value. Write int count = 0; to start at zero.',
          },
          {
            q: 'What is the value of x after these lines?',
            code: <CodeBlock lang="c" lines={['int x = 4;', 'x = x * 3;', 'x = x - 2;']} />,
            options: ['4', '12', '10', '2'],
            answer: 2,
            explain: 'x starts at 4, becomes 4 × 3 = 12, then 12 − 2 = 10.',
          },
          {
            q: 'Which variable name is valid in C?',
            options: ['2nd_rank', 'total marks', 'total_marks', 'float'],
            answer: 2,
            explain: 'total_marks uses only letters and underscore and starts with a letter. The others start with a digit, contain a space, or are a keyword.',
          },
          {
            q: 'Are Marks and marks the same variable?',
            options: ['Yes, C ignores capital letters', 'No, C is case-sensitive', 'Only inside main', 'Only if both are int'],
            answer: 1,
            explain: 'C is case-sensitive, so Marks and marks are two different variables.',
          },
        ]}
      />
    </>
  );
}

function Anatomy() {
  const { award } = useProgress();
  const [sel, setSel] = useState(0);
  const [seen, setSeen] = useState(new Set([0]));
  const pick = (i: number) => {
    setSel(i);
    const next = new Set(seen).add(i);
    setSeen(next);
    if (next.size === PARTS.length) award('var-anatomy', 5, 'Learned every part');
  };
  return (
    <>
      <div className="anatomy">
        {PARTS.map((p, i) => (
          <button key={p.label} className={sel === i ? 'on' : ''} onClick={() => pick(i)} aria-pressed={sel === i}>
            {p.text}
            <small>{p.label}</small>
          </button>
        ))}
      </div>
      <div className="explain-card">
        <div className="row anim-fade-up" key={sel} style={{ alignItems: 'flex-start', flexWrap: 'nowrap' }}>
          <Robot mood="talk" size={40} />
          <div className="stack-sm" style={{ gap: 4 }}>
            <span className="part">{PARTS[sel].text}</span>
            <p>{PARTS[sel].explain}</p>
          </div>
        </div>
      </div>
    </>
  );
}

function Tracer() {
  const { award } = useProgress();
  const [step, setStep] = useState(-1);
  const s = step >= 0 ? TRACE[step] : null;
  const next = () => {
    const n = Math.min(TRACE.length - 1, step + 1);
    setStep(n);
    if (n === TRACE.length - 1) award('var-trace', 10, 'Traced a program');
  };
  return (
    <>
      <div className="trace">
        <CodeBlock lang="c" lines={TRACE_CODE} active={s ? [s.line] : []} dimmed={s ? TRACE_CODE.map((_, i) => i).filter((i) => i > s.line) : []} />
        <div className="stack-sm">
          <span className="label">Memory (RAM)</span>
          <div className="mem-row">
            {['marks', 'bonus'].map((k, i) => {
              const v = s?.vars[k];
              const prevStep = step > 0 ? TRACE[step - 1] : null;
              const old = prevStep?.vars[k];
              const show = (x: string | undefined) => (x === undefined ? '–' : x === '?' ? '32764?' : x);
              const changed = old !== undefined && old !== v;
              return (
                <div key={k} className={`mem-slot ${s?.fresh.includes(k) ? 'fresh' : ''} ${v === '?' ? 'garbage' : ''}`} style={{ opacity: v === undefined ? 0.35 : 1, transition: 'opacity .3s' }}>
                  <span className="v val-swap" key={`${k}-${step}`}>
                    {changed && <span className="old">{show(old)}</span>}
                    <span className={v === '?' ? 'garbage-shimmer' : s?.fresh.includes(k) ? 'anim-drop' : ''}>{show(v)}</span>
                  </span>
                  <span className="n">{k}</span>
                  <span className="a">0x7ffe{i === 0 ? '10' : '14'}</span>
                </div>
              );
            })}
          </div>
          <span className="label">Output</span>
          <Terminal lines={[{ text: s?.out ?? '' }]} />
        </div>
      </div>
      <div className="step-caption" aria-live="polite">
        <Robot mood={!s ? 'wave' : s.vars.marks === '?' ? 'think' : s.out ? 'happy' : 'talk'} size={44} />
        <span className="badge badge-brand">{s ? `Line ${s.line + 1}` : 'Ready'}</span>
        <span className="anim-fade-up" key={step}>
          {s ? s.caption : 'Press Next to run the first line.'}
        </span>
      </div>
      <div className="row">
        <button className="btn btn-secondary" onClick={() => setStep(Math.max(-1, step - 1))} disabled={step < 0}>
          <ChevronLeft /> Back
        </button>
        <button className="btn btn-primary" onClick={next} disabled={step === TRACE.length - 1}>
          Next line <ChevronRight />
        </button>
        <button className="btn btn-ghost" onClick={() => setStep(-1)}>
          <RotateCcw /> Restart
        </button>
      </div>
    </>
  );
}

function NameChecker() {
  const { award } = useProgress();
  const [name, setName] = useState('total_marks');
  const res = checkName(name.trim());
  const set = (n: string) => {
    setName(n);
    award('name-check', 5, 'Checked variable names');
  };
  return (
    <div className="name-check">
      <input className="input" id="var-name-check" style={{ maxWidth: 280, fontFamily: 'var(--font-mono)' }} value={name} onChange={(e) => set(e.target.value)} aria-label="Variable name" />
      <div className="presets">
        {['total_marks', '2ndRank', 'my name', 'float', '_count', 'price$', 'Marks', 'x'].map((p) => (
          <button key={p} onClick={() => set(p)}>
            {p}
          </button>
        ))}
      </div>
      <div className={`result ${res.ok ? 'ok' : 'bad'}`} aria-live="polite" key={name}>
        <Robot mood={res.ok ? 'happy' : 'sad'} size={36} />
        {res.ok ? <CheckCircle2 /> : <XCircle />}
        <span>
          <b>{res.ok ? 'Valid name. ' : 'Not allowed. '}</b>
          {res.reason}
        </span>
      </div>
    </div>
  );
}
