import { useEffect, useState, type CSSProperties } from 'react';
import { ChevronLeft, ChevronRight, Cpu, FileCode2, Keyboard, Link2, MemoryStick, Monitor, Pause, Play, RotateCcw, Settings2, FileCog } from 'lucide-react';
import { Robot } from '@/components/learn/Robot';
import { Callout, Quiz, Section, Terminal, TryIt } from '@/components/learn/LessonKit';
import { CodeBlock } from '@/components/ui/CodeBlock';
import { useProgress } from '@/lib/progress';
import type { LessonContentProps } from '../LessonPage';

export function HowComputerWorks({ complete }: LessonContentProps) {
  return (
    <>
      <Section eyebrow="The hardware" title="Four parts run every program">
        <p>Whatever program you run, the same four parts of the computer work together:</p>
        <div className="grid-2" style={{ gap: 12 }}>
          <Part icon={Keyboard} name="Input" text="Keyboard, mouse, touch screen. Brings data into the computer." />
          <Part icon={Cpu} name="CPU (processor)" text="The brain. Its Control Unit reads each instruction; its ALU does the maths and comparisons." />
          <Part icon={MemoryStick} name="Memory (RAM)" text="Fast, temporary storage. Your variables live here while the program runs. Cleared when it ends." />
          <Part icon={Monitor} name="Output" text="Screen, printer, speaker. Shows the result to the user." />
        </div>
        <Callout kind="analogy" title="Real-life example: a kitchen">
          The <strong>ingredients</strong> you bring are the input. The <strong>chef</strong> is the CPU. The <strong>countertop</strong> is RAM: small and fast,
          used only while cooking. The <strong>store room</strong> is the SSD or hard disk: big and permanent, but slower. The <strong>plate served</strong> is
          the output.
        </Callout>
      </Section>

      <Section eyebrow="See it happen" title="Watch a program run inside the computer">
        <p>Here is a small C program that adds two numbers. Step through it and watch which part of the computer is working at each moment.</p>
        <TryIt title="Run the adding program step by step" hint="Change the two numbers if you like, then press Next.">
          <MachineSimulator />
        </TryIt>
        <Callout kind="remember">
          Variables live in <strong>RAM</strong>. The <strong>CPU</strong> does the work. Input comes in, output goes out. Every program you write in this course
          follows this same flow.
        </Callout>
      </Section>

      <Section eyebrow="Machine language" title="Computers only understand 0s and 1s">
        <p>
          Inside, a computer stores everything as <strong>bits</strong>: tiny switches that are either off (0) or on (1). Eight bits make one{' '}
          <strong>byte</strong>. Numbers, letters, photos and your C program all end up as patterns of 0s and 1s.
        </p>
        <TryIt title="See a number as bits" hint="Type any number from 0 to 255. Each box is one bit.">
          <BinaryDemo />
        </TryIt>
      </Section>

      <Section eyebrow="From code to program" title="How your C code becomes a running program">
        <p>
          You write C in words like <code>printf</code> and <code>int</code>. The CPU can't read that. A program called the <strong>compiler</strong> translates
          your code into machine code (0s and 1s). Click each stage to see what happens.
        </p>
        <CompilePipeline />
        <p>On a real computer, you do all of this with one command, then run the result:</p>
        <Terminal
          lines={[
            { kind: 'cmd', text: 'gcc hello.c -o hello' },
            { kind: 'cmd', text: './hello' },
            { text: 'Hello, World!' },
          ]}
        />
        <Callout kind="tip">
          The compiler checks your code before it runs. If you forget a semicolon, it refuses to build the program and shows an <strong>error</strong> with the
          line number. These are called <strong>compile-time errors</strong>, and they are the easiest kind to fix.
        </Callout>
      </Section>

      <Quiz
        onComplete={complete}
        questions={[
          {
            q: 'Where are your variables stored while the program is running?',
            options: ['Hard disk / SSD', 'RAM (memory)', 'Keyboard', 'Monitor'],
            answer: 1,
            explain: 'Variables live in RAM, which is fast but temporary. It is cleared when the program ends.',
          },
          {
            q: 'Which part of the CPU actually does the addition in sum = a + b?',
            options: ['Control Unit', 'RAM', 'ALU (Arithmetic Logic Unit)', 'Compiler'],
            answer: 2,
            explain: 'The ALU does arithmetic and comparisons. The Control Unit decides which instruction runs next.',
          },
          {
            q: 'What does the compiler do?',
            options: ['Runs the program on the screen', 'Translates C code into machine code', 'Stores files permanently', 'Connects the computer to the internet'],
            answer: 1,
            explain: 'The compiler translates your C code into machine code the CPU can run, and reports errors if it finds any.',
          },
          {
            q: 'How many bits are there in one byte?',
            options: ['2', '4', '8', '10'],
            answer: 2,
            explain: '1 byte = 8 bits. One byte can store 256 different values (0 to 255).',
          },
        ]}
      />
    </>
  );
}

function Part({ icon: Icon, name, text }: { icon: typeof Cpu; name: string; text: string }) {
  return (
    <div className="unit">
      <h4>
        <Icon aria-hidden /> {name}
      </h4>
      <p style={{ fontSize: 'var(--text-sm)' }}>{text}</p>
    </div>
  );
}

// ---------------- Machine simulator ----------------

type Unit = 'input' | 'cu' | 'alu' | 'ram' | 'output' | 'storage';

type Stop = 0 | 1 | 2 | 3; // keyboard, RAM, CPU, screen
const STOP_POS = ['12.5%', '37.5%', '62.5%', '87.5%'];

interface SimStep {
  line: number | null;
  units: Unit[];
  ram: { a: string; b: string; sum: string };
  fresh: string[];
  screen: string;
  caption: string;
  move?: { from: Stop; to: Stop; label: string };
}

function buildSteps(a: number, b: number): SimStep[] {
  const g = { a: '?', b: '?', sum: '?' };
  const sum = String(a + b);
  return [
    { line: null, units: ['storage', 'ram'], ram: g, fresh: ['a', 'b', 'sum'], screen: '', caption: 'You run the program. It is copied from storage (SSD) into RAM, and RAM reserves space for a, b and sum. They hold garbage (?) for now: leftover values from earlier.' },
    { line: 1, units: ['cu', 'output'], ram: g, fresh: [], screen: 'Enter two numbers: ', caption: 'The Control Unit reads line 2. printf sends the message to the screen (output).', move: { from: 2, to: 3, label: '"Enter…"' } },
    { line: 2, units: ['input', 'ram'], ram: { a: String(a), b: String(b), sum: '?' }, fresh: ['a', 'b'], screen: `Enter two numbers: ${a} ${b}`, caption: `Line 3: scanf waits for the keyboard (input). The user types ${a} and ${b}. They travel into RAM, into the boxes named a and b.`, move: { from: 0, to: 1, label: `${a}, ${b}` } },
    { line: 3, units: ['cu', 'alu'], ram: { a: String(a), b: String(b), sum: '?' }, fresh: [], screen: `Enter two numbers: ${a} ${b}`, caption: `Line 4: the Control Unit fetches a and b from RAM and hands them to the ALU, which calculates ${a} + ${b} = ${sum}.`, move: { from: 1, to: 2, label: `${a}, ${b}` } },
    { line: 3, units: ['ram'], ram: { a: String(a), b: String(b), sum }, fresh: ['sum'], screen: `Enter two numbers: ${a} ${b}`, caption: `The result ${sum} travels back into RAM, into the box named sum.`, move: { from: 2, to: 1, label: sum } },
    { line: 4, units: ['cu', 'output'], ram: { a: String(a), b: String(b), sum }, fresh: [], screen: `Enter two numbers: ${a} ${b}\nSum = ${sum}`, caption: `Line 5: printf reads sum from RAM and shows "Sum = ${sum}" on the screen (output).`, move: { from: 1, to: 3, label: sum } },
    { line: 5, units: [], ram: { a: '-', b: '-', sum: '-' }, fresh: [], screen: `Enter two numbers: ${a} ${b}\nSum = ${sum}`, caption: 'return 0 ends the program. Its RAM is freed for other programs. That is why variables are lost when a program closes.' },
  ];
}

/** A strip showing data moving between keyboard, RAM, CPU and screen. */
function DataBus({ step }: { step: SimStep | null }) {
  const stops: { name: string; icon: typeof Cpu }[] = [
    { name: 'Keyboard', icon: Keyboard },
    { name: 'RAM', icon: MemoryStick },
    { name: 'CPU', icon: Cpu },
    { name: 'Screen', icon: Monitor },
  ];
  const mv = step?.move;
  const dist = mv ? Math.abs(mv.to - mv.from) : 0;
  return (
    <div className="bus" aria-hidden>
      {stops.map((s, i) => (
        <div key={s.name} className={`bus-stop ${mv && (mv.from === i || mv.to === i) ? 'on' : ''}`}>
          <span className="ic">
            <s.icon />
          </span>
          {s.name}
        </div>
      ))}
      {mv && (
        <span
          key={step?.caption}
          className="packet"
          style={{ '--from': STOP_POS[mv.from], '--to': STOP_POS[mv.to], '--dur': `${0.6 + dist * 0.3}s`, left: STOP_POS[mv.to] } as CSSProperties}
        >
          {mv.label}
        </span>
      )}
    </div>
  );
}

const PROGRAM = ['int a, b, sum;', 'printf("Enter two numbers: ");', 'scanf("%d %d", &a, &b);', 'sum = a + b;', 'printf("Sum = %d", sum);', 'return 0;'];

function MachineSimulator() {
  const { award } = useProgress();
  const [a, setA] = useState(5);
  const [b, setB] = useState(7);
  const [step, setStep] = useState(-1);
  const steps = buildSteps(a, b);
  const s = step >= 0 ? steps[step] : null;
  const on = (u: Unit) => (s?.units.includes(u) ? 'on' : '');

  const [playing, setPlaying] = useState(false);
  const next = () => {
    const n = Math.min(steps.length - 1, step + 1);
    setStep(n);
    if (n === steps.length - 1) award('machine-sim', 10, 'Watched a program run');
  };

  // Auto-play advances one step every 2 seconds.
  useEffect(() => {
    if (!playing) return;
    if (step >= steps.length - 1) {
      setPlaying(false);
      return;
    }
    const t = window.setTimeout(next, step < 0 ? 50 : 2000);
    return () => window.clearTimeout(t);
  });

  return (
    <div className="stack-sm" style={{ gap: 16 }}>
      <div className="row" style={{ alignItems: 'flex-end' }}>
        <label className="field">
          First number
          <input className="input input-sm" id="sim-a" type="number" value={a} disabled={step >= 0} onChange={(e) => setA(Number(e.target.value) | 0)} />
        </label>
        <label className="field">
          Second number
          <input className="input input-sm" id="sim-b" type="number" value={b} disabled={step >= 0} onChange={(e) => setB(Number(e.target.value) | 0)} />
        </label>
        {step < 0 ? (
          <>
            <button className="btn btn-primary" onClick={() => setPlaying(true)}>
              <Play /> Play animation
            </button>
            <button className="btn btn-secondary" onClick={next}>
              Step by step <ChevronRight />
            </button>
          </>
        ) : (
          <>
            <button className="btn btn-secondary" onClick={() => { setPlaying(false); setStep(Math.max(0, step - 1)); }} disabled={step === 0}>
              <ChevronLeft /> Back
            </button>
            <button className="btn btn-primary" onClick={() => { setPlaying(false); next(); }} disabled={step === steps.length - 1}>
              Next <ChevronRight />
            </button>
            {playing ? (
              <button className="btn btn-ghost" onClick={() => setPlaying(false)}>
                <Pause /> Pause
              </button>
            ) : (
              step < steps.length - 1 && (
                <button className="btn btn-ghost" onClick={() => setPlaying(true)}>
                  <Play /> Play
                </button>
              )
            )}
            <button className="btn btn-ghost" onClick={() => { setPlaying(false); setStep(-1); }}>
              <RotateCcw /> Restart
            </button>
          </>
        )}
      </div>

      <CodeBlock lang="c" title="add.c" lines={PROGRAM} active={s?.line !== null && s?.line !== undefined ? [s.line] : []} />

      <DataBus step={s} />

      <div className="machine">
        <div className="stack-sm">
          <div className={`unit ${on('input')}`}>
            <h4>
              <Keyboard aria-hidden /> Input
            </h4>
            <p>Keyboard</p>
          </div>
          <div className={`unit ${on('storage')}`}>
            <h4>
              <FileCog aria-hidden /> Storage (SSD)
            </h4>
            <p>add.exe is saved here</p>
          </div>
        </div>
        <div className="stack-sm">
          <div className={`unit ${on('cu') || on('alu')}`}>
            <h4>
              <Cpu aria-hidden /> CPU
            </h4>
            <div className="cpu-inner">
              <div className={`cpu-part ${on('cu')}`}>
                <b>Control Unit</b>
                reads instructions
              </div>
              <div className={`cpu-part ${on('alu')}`}>
                <b>ALU</b>
                {s?.units.includes('alu') ? (
                  <span className="alu-spin" key={step}>
                    {a} + {b} = {a + b}
                  </span>
                ) : (
                  'does the maths'
                )}
              </div>
            </div>
          </div>
          <div className={`unit ${on('ram')}`}>
            <h4>
              <MemoryStick aria-hidden /> Memory (RAM)
            </h4>
            <div className="ram">
              {(['a', 'b', 'sum'] as const).map((k, i) => {
                const v = s ? s.ram[k] : '-';
                return (
                  <div key={k} className={`ram-cell ${s?.fresh.includes(k) ? 'fresh' : ''} ${v === '?' ? 'garbage' : ''}`}>
                    <span className="addr">0x7ff{i * 4}</span>
                    <span>{k}</span>
                    <span className={`val ${v === '?' ? 'garbage-shimmer' : 'anim-drop'}`} key={v}>
                      {v}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
        <div className={`unit ${on('output')}`}>
          <h4>
            <Monitor aria-hidden /> Output
          </h4>
          <div className="unit-screen anim-fade-up" key={s?.screen}>
            {s?.screen || ' '}
          </div>
        </div>
      </div>

      <div className="step-caption" aria-live="polite">
        <Robot mood={step < 0 ? 'wave' : s?.units.includes('alu') ? 'think' : step === steps.length - 1 ? 'happy' : 'talk'} size={44} />
        <span className="badge badge-brand">{step < 0 ? 'Ready' : `Step ${step + 1} of ${steps.length}`}</span>
        <span className="anim-fade-up" key={step}>
          {s ? s.caption : 'Press "Play animation" to watch the whole program, or go step by step.'}
        </span>
      </div>
    </div>
  );
}

// ---------------- Binary ----------------

function BinaryDemo() {
  const [n, setN] = useState(12);
  const v = Math.max(0, Math.min(255, n | 0));
  const bits = v.toString(2).padStart(8, '0').split('');
  return (
    <div className="stack-sm" style={{ gap: 14 }}>
      <div className="row">
        <label className="field">
          Number
          <input className="input input-sm" id="binary-n" type="number" min={0} max={255} value={n} onChange={(e) => setN(Number(e.target.value))} />
        </label>
        <div className="row" style={{ gap: 6 }}>
          {bits.map((bit, i) => (
            <div key={i} style={{ display: 'grid', justifyItems: 'center', gap: 4 }}>
              <span key={`${i}-${bit}`} className={`bit flip ${bit === '1' ? 'on' : ''}`}>
                {bit}
              </span>
              <span className="text-xs muted tabular">{2 ** (7 - i)}</span>
            </div>
          ))}
        </div>
      </div>
      <p className="text-sm muted">
        {v} = {bits.map((b, i) => (b === '1' ? 2 ** (7 - i) : null)).filter(Boolean).join(' + ') || '0'}. The letter 'A' is stored as 65, which is 01000001.
      </p>
    </div>
  );
}

// ---------------- Compile pipeline ----------------

const STAGES = [
  {
    icon: FileCode2,
    name: 'Write',
    file: 'hello.c',
    what: 'You write source code in a text editor and save it as hello.c.',
    input: ['#include <stdio.h>', '', 'int main() {', '    printf("Hello, World!\\n");', '    return 0;', '}'],
    output: null as string | null,
  },
  {
    icon: Settings2,
    name: 'Preprocess',
    file: 'hello.i',
    what: 'Lines starting with # are handled first. #include <stdio.h> is replaced by the contents of stdio.h, which tells the compiler what printf is.',
    input: ['// contents of stdio.h pasted here', 'int printf(const char *format, ...);', '// ... hundreds more lines ...', '', 'int main() {', '    printf("Hello, World!\\n");', '    return 0;', '}'],
    output: null,
  },
  {
    icon: Cpu,
    name: 'Compile',
    file: 'hello.o',
    what: 'The compiler checks your code for errors, then translates it into machine code: instructions the CPU understands, written in 0s and 1s.',
    input: null,
    output: '01010101 01001000 10001001 11100101\n01001000 10001101 00111101 00000000\n11101000 00000000 00000000 00000000\n10111000 00000000 00000000 00000000 ...',
  },
  {
    icon: Link2,
    name: 'Link',
    file: 'hello.exe',
    what: "Your code calls printf, but you didn't write printf. The linker joins your machine code with the ready-made printf code from the C library to make one complete program.",
    input: null,
    output: 'hello.o  +  C library (printf, scanf, ...)\n        ↓\nhello.exe  (ready to run)',
  },
  {
    icon: Play,
    name: 'Run',
    file: './hello',
    what: 'The operating system loads hello.exe into RAM and the CPU runs it, one instruction at a time.',
    input: null,
    output: 'Hello, World!',
  },
];

const FILE_POS = ['10%', '30%', '50%', '70%', '90%'];

function CompilePipeline() {
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(false);
  const st = STAGES[i];

  useEffect(() => {
    if (!playing) return;
    if (i >= STAGES.length - 1) {
      setPlaying(false);
      return;
    }
    const t = window.setTimeout(() => setI((k) => k + 1), 1800);
    return () => window.clearTimeout(t);
  }, [playing, i]);

  return (
    <TryIt title="Follow hello.c through the compiler" hint="Press Play to watch the file travel, or click any stage.">
      <div className={`conveyor ${playing ? '' : 'paused'}`} aria-hidden>
        {FILE_POS.map((p) => (
          <span key={p} className="gate" style={{ left: p }} />
        ))}
        <span className={`file ${i >= 2 && i < 3 ? 'binary-file' : ''} ${i >= 3 ? 'exe' : ''}`} style={{ left: FILE_POS[i] }}>
          {st.file}
        </span>
        <div className="belt" />
      </div>
      <div className="pipeline" role="tablist">
        {STAGES.map((s, k) => (
          <button key={s.name} role="tab" aria-selected={k === i} className={`pipe-step ${k === i ? 'on' : k < i ? 'past' : ''}`} onClick={() => { setPlaying(false); setI(k); }}>
            <s.icon aria-hidden />
            {k + 1}. {s.name}
            <small>{s.file}</small>
          </button>
        ))}
      </div>
      <div className="stack-sm anim-fade-up" key={i} style={{ gap: 12 }}>
        <p>{st.what}</p>
        {st.input && <CodeBlock lang="c" title={st.file} lines={st.input} />}
        {st.output &&
          (st.name === 'Run' ? (
            <Terminal lines={[{ kind: 'cmd', text: './hello' }, { text: st.output }]} />
          ) : (
            <div className="binary binary-rain">
              {st.output.split('\n').map((ln, k) => (
                <div key={k} className="line" style={{ animationDelay: `${k * 0.25}s` }}>
                  {ln}
                </div>
              ))}
            </div>
          ))}
      </div>
      <div className="row">
        <button className="btn btn-primary btn-sm" onClick={() => { if (i === STAGES.length - 1) setI(0); setPlaying(!playing); }}>
          {playing ? <Pause /> : <Play />} {playing ? 'Pause' : i === STAGES.length - 1 ? 'Play again' : 'Play'}
        </button>
        <button className="btn btn-secondary btn-sm" onClick={() => { setPlaying(false); setI(Math.max(0, i - 1)); }} disabled={i === 0}>
          <ChevronLeft /> Previous stage
        </button>
        <button className="btn btn-secondary btn-sm" onClick={() => { setPlaying(false); setI(Math.min(STAGES.length - 1, i + 1)); }} disabled={i === STAGES.length - 1}>
          Next stage <ChevronRight />
        </button>
      </div>
    </TryIt>
  );
}
