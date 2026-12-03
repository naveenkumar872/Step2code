import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { useProgress } from '@/lib/progress';
import { Controls, Slider, useRounds } from './LoopScenes';
import { Confetti, Robot } from './Robot';

function Say({ mood, children }: { mood: 'happy' | 'think' | 'sad' | 'talk' | 'work' | 'celebrate'; children: ReactNode }) {
  return (
    <div className="row" style={{ gap: 10, flexWrap: 'nowrap', alignItems: 'center' }}>
      <Robot mood={mood} size={40} />
      <span className="text-sm">{children}</span>
    </div>
  );
}

function Seg<T extends string | number>({ value, options, onChange, label }: { value: T; options: T[]; onChange: (v: T) => void; label?: (v: T) => string }) {
  return (
    <div className="seg">
      {options.map((o) => (
        <button key={String(o)} className={value === o ? 'on' : ''} onClick={() => onChange(o)}>
          {label ? label(o) : String(o)}
        </button>
      ))}
    </div>
  );
}

// ---------------------------------------------------------------------------
// 1. A function is a machine: inputs in, one result out
// ---------------------------------------------------------------------------

const MACHINES = {
  square: { sig: 'int square(int x)', body: 'return x * x;', args: ['x'], run: (a: number[]) => a[0] * a[0] },
  add: { sig: 'int add(int a, int b)', body: 'return a + b;', args: ['a', 'b'], run: (a: number[]) => a[0] + a[1] },
  max: { sig: 'int max(int a, int b)', body: 'return a > b ? a : b;', args: ['a', 'b'], run: (a: number[]) => Math.max(a[0], a[1]) },
  isEven: { sig: 'int isEven(int n)', body: 'return n % 2 == 0;', args: ['n'], run: (a: number[]) => (a[0] % 2 === 0 ? 1 : 0) },
};
type MachineName = keyof typeof MACHINES;

export function MachineScene() {
  const { award } = useProgress();
  const [m, setM] = useState<MachineName>('square');
  const [a, setA] = useState(4);
  const [b, setB] = useState(7);
  const [phase, setPhase] = useState(0); // 0 idle, 1 inputs going in, 2 working, 3 result out
  const def = MACHINES[m];
  const args = def.args.length === 1 ? [a] : [a, b];
  const result = def.run(args);
  useEffect(() => {
    setPhase(0);
  }, [m, a, b]);
  useEffect(() => {
    if (phase === 0 || phase === 3) return;
    const t = window.setTimeout(() => setPhase((p) => p + 1), 700);
    return () => window.clearTimeout(t);
  }, [phase]);
  useEffect(() => {
    if (phase === 3) award('fn-machine', 5, 'Ran a function machine');
  }, [phase, award]);
  return (
    <div className="scene">
      <div className="scene-controls">
        <Seg value={m} options={Object.keys(MACHINES) as MachineName[]} onChange={setM} />
        <Slider id="fm-a" label={def.args[0]} value={a} min={-5} max={12} onChange={setA} />
        {def.args.length > 1 && <Slider id="fm-b" label={def.args[1]} value={b} min={-5} max={12} onChange={setB} />}
        <button className="btn btn-primary btn-sm" onClick={() => setPhase(1)}>
          Call it
        </button>
      </div>
      <div className="fn-machine">
        <div className="fn-inputs">
          {args.map((v, k) => (
            <span key={k} className={`fn-ball ${phase >= 1 ? 'in' : ''}`} style={{ animationDelay: `${k * 120}ms` }}>
              {def.args[k]} = {v}
            </span>
          ))}
        </div>
        <div className={`fn-box ${phase === 2 ? 'busy' : ''}`}>
          <code className="fn-sig">{def.sig}</code>
          <code className="fn-body">{'{ ' + def.body + ' }'}</code>
          <span className="fn-gear">{phase === 2 ? '⚙ working…' : '⚙'}</span>
        </div>
        <div className="fn-output">{phase === 3 ? <span className="fn-ball out">{result}</span> : <span className="fn-ball ghost">?</span>}</div>
      </div>
      <div className="mini-code" style={{ justifySelf: 'center', fontSize: 13 }}>{`int r = ${m}(${args.join(', ')});   // r = ${phase === 3 ? result : '?'}`}</div>
      <Say mood={phase === 3 ? 'celebrate' : 'think'}>
        {phase === 0
          ? 'A function is a machine with a name. You give it values (arguments), it does its job, and gives ONE value back. Press Call it.'
          : phase === 3
            ? `${m}(${args.join(', ')}) gave back ${result}. The call is replaced by ${result}, so r = ${result}.`
            : phase === 1
              ? `The values ${args.join(' and ')} are copied into the parameters ${def.args.join(', ')}.`
              : 'The body runs with those values…'}
      </Say>
    </div>
  );
}

// ---------------------------------------------------------------------------
// 2. The jump: main pauses, the function runs, main continues
// ---------------------------------------------------------------------------

const MAIN_LINES = ['int main() {', '    printf("Start\\n");', '    greet();', '    printf("Middle\\n");', '    greet();', '    printf("End\\n");', '}'];
const FN_LINES = ['void greet() {', '    printf("Hello!\\n");', '}'];
// the order of execution: [side, line, output]
const JUMPS: [string, number, string][] = [
  ['m', 1, 'Start'],
  ['m', 2, ''],
  ['f', 0, ''],
  ['f', 1, 'Hello!'],
  ['f', 2, ''],
  ['m', 3, 'Middle'],
  ['m', 4, ''],
  ['f', 0, ''],
  ['f', 1, 'Hello!'],
  ['f', 2, ''],
  ['m', 5, 'End'],
];

export function JumpScene() {
  const { award } = useProgress();
  const r = useRounds(JUMPS.length, 750);
  useEffect(() => {
    if (r.done) award('fn-jump', 5, 'Followed a function call');
  }, [r.done, award]);
  const cur = r.k > 0 ? JUMPS[r.k - 1] : null;
  const out = JUMPS.slice(0, r.k)
    .map((j) => j[2])
    .filter(Boolean);
  const inFn = cur?.[0] === 'f';
  const callLine = (() => {
    for (let k = r.k - 1; k >= 0; k--) if (JUMPS[k][0] === 'm') return JUMPS[k][1];
    return -1;
  })();
  return (
    <div className="scene">
      <Controls r={r} />
      <div className="fn-jump">
        <div className={`fn-col ${inFn ? 'paused' : 'live'}`}>
          <span className="fn-col-title">main {inFn ? '(waiting)' : '(running)'}</span>
          {MAIN_LINES.map((l, k) => (
            <div key={k} className={`fn-line ${cur && cur[0] === 'm' && cur[1] === k ? 'on' : ''} ${inFn && k === callLine ? 'wait' : ''}`}>
              {l}
            </div>
          ))}
        </div>
        <div className={`fn-arrowcol ${inFn ? 'go' : ''}`}>{inFn ? '→ jump →' : r.k > 0 ? '← back ←' : ''}</div>
        <div className={`fn-col ${inFn ? 'live' : 'paused'}`}>
          <span className="fn-col-title">greet {inFn ? '(running)' : ''}</span>
          {FN_LINES.map((l, k) => (
            <div key={k} className={`fn-line ${cur && cur[0] === 'f' && cur[1] === k ? 'on' : ''}`}>
              {l}
            </div>
          ))}
        </div>
      </div>
      <div className="lf-out" style={{ justifySelf: 'center', minWidth: 200 }}>
        {out.join('\n') || ' '}
      </div>
      <Say mood={r.done ? 'celebrate' : 'think'}>
        {!cur
          ? 'Press Run loop. Watch where the highlight goes when main reaches greet();'
          : r.done
            ? 'greet() ran twice because it was called twice. Its code is written once and reused.'
            : inFn
              ? cur[1] === 0
                ? 'greet(); → main pauses (yellow line) and the program JUMPS into greet.'
                : cur[1] === 2
                  ? "greet's closing } → go back to the line after the call in main."
                  : 'greet runs its body.'
              : 'main runs its own lines.'}
      </Say>
    </div>
  );
}

// ---------------------------------------------------------------------------
// 3. Pass by value: the function gets a COPY (arrays are the exception)
// ---------------------------------------------------------------------------

export function CopyScene() {
  const { award } = useProgress();
  const [mode, setMode] = useState<'value' | 'array'>('value');
  const r = useRounds(4, 900, [mode]);
  useEffect(() => {
    if (r.done) award('fn-copy-' + mode, 5, 'Saw pass by value');
  }, [r.done, mode, award]);
  const k = r.k;
  if (mode === 'value') {
    const a = k >= 3 ? 99 : 5;
    return (
      <div className="scene">
        <Controls r={r}>
          <Seg value={mode} options={['value', 'array']} onChange={setMode} label={(m) => (m === 'value' ? 'int x' : 'int marks[]')} />
        </Controls>
        <div className="fn-frames">
          <div className="fn-frame">
            <span className="fn-col-title">main</span>
            <div className="op-var">
              <span className="op-var-type">int</span>
              <span className="op-var-val">5</span>
              <span className="op-var-name">x</span>
            </div>
          </div>
          <div className={`fn-copyarrow ${k >= 2 ? 'on' : ''}`}>copy 5 →</div>
          <div className={`fn-frame ${k >= 2 ? '' : 'ghost'}`}>
            <span className="fn-col-title">change(int a)</span>
            {k >= 2 && (
              <div className={`op-var ${k >= 3 ? 'changed' : ''}`}>
                <span className="op-var-type">int</span>
                <span className="op-var-val anim-drop" key={a}>
                  {a}
                </span>
                <span className="op-var-name">a</span>
              </div>
            )}
          </div>
        </div>
        <div className="mini-code" style={{ justifySelf: 'center', fontSize: 13 }}>{'void change(int a) { a = 99; }\n…\nint x = 5;\nchange(x);\nprintf("%d", x);   // ?'}</div>
        <Say mood={r.done ? 'sad' : 'think'}>
          {k < 2
            ? 'main has x = 5. Press Run loop to call change(x).'
            : k === 2
              ? 'change gets its OWN box a, holding a COPY of 5.'
              : k === 3
                ? 'a = 99 changes only the copy. x in main is untouched.'
                : 'Back in main: x is still 5! This is "pass by value". To change x you would return the new value (or use pointers, later).'}
        </Say>
      </div>
    );
  }
  const arr = k >= 3 ? [20, 40, 60] : [10, 20, 30];
  return (
    <div className="scene">
      <Controls r={r}>
        <Seg value={mode} options={['value', 'array']} onChange={setMode} label={(m) => (m === 'value' ? 'int x' : 'int marks[]')} />
      </Controls>
      <div className="fn-frames">
        <div className="fn-frame">
          <span className="fn-col-title">main: marks</span>
          <div className="fn-arr">
            {arr.map((v, i) => (
              <span key={i} className={`am-cell ${k >= 3 ? 'changed' : ''}`}>
                <span className="am-val" key={v}>
                  {v}
                </span>
              </span>
            ))}
          </div>
        </div>
        <div className={`fn-copyarrow ${k >= 2 ? 'on' : ''}`}>same boxes ⇄</div>
        <div className={`fn-frame ${k >= 2 ? '' : 'ghost'}`}>
          <span className="fn-col-title">doubleAll(int a[], int n)</span>
          {k >= 2 && <span className="text-sm">a[] → marks (no copy)</span>}
        </div>
      </div>
      <div className="mini-code" style={{ justifySelf: 'center', fontSize: 13 }}>{'void doubleAll(int a[], int n) {\n    for (i = 0; i < n; i++) a[i] *= 2;\n}'}</div>
      <Say mood={r.done ? 'happy' : 'think'}>
        {k < 2
          ? 'Arrays are different. Press Run loop.'
          : k === 2
            ? 'The function does NOT get a copy of the array. a[] uses the same boxes as marks.'
            : k === 3
              ? 'a[i] *= 2 doubles the boxes, which ARE marks.'
              : 'Back in main: marks really changed to 20 40 60. Arrays are passed by their address.'}
      </Say>
    </div>
  );
}

// ---------------------------------------------------------------------------
// 4. Scope: local vs static vs global
// ---------------------------------------------------------------------------

export function ScopeScene() {
  const { award } = useProgress();
  const [calls, setCalls] = useState(0);
  const [log, setLog] = useState<string[]>([]);
  const call = () => {
    const n = calls + 1;
    setCalls(n);
    setLog((l) => [...l.slice(-4), `call ${n}: local = 1, static = ${n}, global = ${n}`]);
    if (n >= 3) award('fn-scope', 5, 'Compared local, static and global');
  };
  return (
    <div className="scene">
      <div className="scene-controls">
        <button className="btn btn-primary btn-sm" onClick={call}>
          Call count()
        </button>
        <button className="btn btn-ghost btn-sm" onClick={() => { setCalls(0); setLog([]); }}>
          Reset
        </button>
      </div>
      <div className="mini-code" style={{ justifySelf: 'center', fontSize: 13 }}>
        {'int g = 0;                 // global\n\nvoid count() {\n    int local = 0;         // new box every call\n    static int s = 0;      // made once, kept\n    local++; s++; g++;\n}'}
      </div>
      <div className="fn-scope">
        <div className="fn-scopebox global">
          <span className="fn-col-title">global g</span>
          <b key={calls}>{calls}</b>
          <small>lives the whole program, everyone can use it</small>
        </div>
        <div className="fn-scopebox static">
          <span className="fn-col-title">static s</span>
          <b key={`s${calls}`}>{calls}</b>
          <small>made once, keeps its value between calls</small>
        </div>
        <div className="fn-scopebox local">
          <span className="fn-col-title">local</span>
          <b key={`l${calls}`}>{calls ? 1 : '—'}</b>
          <small>new box every call, deleted when count() ends</small>
        </div>
      </div>
      <div className="lf-out" style={{ justifySelf: 'center', minWidth: 260 }}>
        {log.join('\n') || ' '}
      </div>
      <Say mood={calls >= 3 ? 'celebrate' : 'think'}>
        {calls === 0
          ? 'Press Call count() a few times and compare the three boxes.'
          : `After ${calls} call${calls > 1 ? 's' : ''}: local is always 1 (it starts at 0 every time), but static and global remember: ${calls}.`}
      </Say>
    </div>
  );
}

// ---------------------------------------------------------------------------
// 5. The call stack during recursion: plates pile up, then come off
// ---------------------------------------------------------------------------

export function StackScene() {
  const { award } = useProgress();
  const [n, setN] = useState(4);
  // events: push n, n-1 … 1, then pop with values
  const events = useMemo(() => {
    const ev: { type: 'push' | 'pop'; n: number; value?: number }[] = [];
    for (let k = n; k >= 1; k--) ev.push({ type: 'push', n: k });
    let f = 1;
    for (let k = 1; k <= n; k++) {
      f *= k;
      ev.push({ type: 'pop', n: k, value: f });
    }
    return ev;
  }, [n]);
  const r = useRounds(events.length, 800, [n]);
  useEffect(() => {
    if (r.done) award('fn-stack', 10, 'Watched the call stack');
  }, [r.done, award]);
  // stack contents after k events
  const stack: { n: number; waiting: boolean }[] = [];
  let lastPop: { n: number; value?: number } | null = null;
  for (const e of events.slice(0, r.k)) {
    if (e.type === 'push') {
      stack.forEach((s) => (s.waiting = true));
      stack.push({ n: e.n, waiting: false });
    } else {
      stack.pop();
      lastPop = e;
      if (stack.length) stack[stack.length - 1].waiting = false;
    }
  }
  const cur = r.k > 0 ? events[r.k - 1] : null;
  return (
    <div className="scene">
      <Controls r={r}>
        <Slider id="fs-n" label="fact(n), n" value={n} min={1} max={6} onChange={setN} />
      </Controls>
      <div className="fn-stackwrap">
        <div className="fn-plates">
          {[...stack].reverse().map((s, k) => (
            <div key={`${s.n}-${stack.length - k}`} className={`fn-plate ${s.waiting ? 'waiting' : 'running'} anim-drop`}>
              <code>fact(n = {s.n})</code>
              <span>{s.waiting ? `waiting for fact(${s.n - 1})` : s.n <= 1 ? 'base case: return 1' : `computing ${s.n} * fact(${s.n - 1})`}</span>
            </div>
          ))}
          <div className="fn-plate main">
            <code>main()</code>
            <span>{r.done ? `got ${lastPop?.value}` : r.k ? `waiting for fact(${n})` : 'about to call fact'}</span>
          </div>
        </div>
        <div className="fn-returns">
          <span className="fn-col-title">returned so far</span>
          {events
            .slice(0, r.k)
            .filter((e) => e.type === 'pop')
            .map((e) => (
              <span key={e.n} className="ct-val anim-pop">
                fact({e.n}) = {e.value}
              </span>
            ))}
        </div>
      </div>
      <div className="mini-code" style={{ justifySelf: 'center', fontSize: 13 }}>{'int fact(int n) {\n    if (n <= 1) return 1;          // base case\n    return n * fact(n - 1);        // calls itself\n}'}</div>
      <Say mood={r.done ? 'celebrate' : 'think'}>
        {!cur
          ? `Press Run loop. Each call puts a new plate on the stack with its OWN n.`
          : cur.type === 'push'
            ? cur.n <= 1
              ? 'n is 1: the base case! No more calls. Now the plates come off, top first.'
              : `fact(${cur.n}) can't finish yet: it needs fact(${cur.n - 1}), so a new plate goes on top.`
            : r.done
              ? `All plates are gone. fact(${n}) = ${lastPop?.value}. The stack grew to ${n} plates, then shrank back.`
              : `fact(${cur.n}) returns ${cur.value} to the plate below it, and its plate is removed.`}
      </Say>
      {r.done && <Confetti count={10} />}
    </div>
  );
}

// ---------------------------------------------------------------------------
// 6. Recursion tree: fib(n) calls itself twice
// ---------------------------------------------------------------------------

type FibNode = { n: number; id: number; kids: FibNode[]; value: number; order: number; doneAt: number };

export function FibTreeScene() {
  const { award } = useProgress();
  const [n, setN] = useState(4);
  const tree = useMemo(() => {
    let id = 0;
    let t = 0;
    const build = (k: number): FibNode => {
      const node: FibNode = { n: k, id: id++, kids: [], value: 0, order: t++, doneAt: 0 };
      if (k >= 2) node.kids = [build(k - 1), build(k - 2)];
      node.value = k < 2 ? k : node.kids[0].value + node.kids[1].value;
      node.doneAt = t++;
      return node;
    };
    return { root: build(n), total: t };
  }, [n]);
  const r = useRounds(tree.total, 380, [n]);
  useEffect(() => {
    if (r.done) award('fn-fibtree', 10, 'Drew a recursion tree');
  }, [r.done, award]);
  const count = (x: FibNode): number => 1 + x.kids.reduce((a, b) => a + count(b), 0);
  const render = (x: FibNode): ReactNode => {
    const started = r.k > x.order;
    const finished = r.k > x.doneAt;
    return (
      <div className="fib-node" key={x.id}>
        <span className={`fib-box ${finished ? 'done' : started ? 'active' : 'ghost'}`}>
          fib({x.n}){finished ? ` = ${x.value}` : ''}
        </span>
        {x.kids.length > 0 && <div className="fib-kids">{x.kids.map(render)}</div>}
      </div>
    );
  };
  return (
    <div className="scene">
      <Controls r={r}>
        <Slider id="ft-n" label="fib(n), n" value={n} min={2} max={5} onChange={setN} />
      </Controls>
      <div className="fib-tree">{render(tree.root)}</div>
      <div className="mini-code" style={{ justifySelf: 'center', fontSize: 13 }}>{'int fib(int n) {\n    if (n < 2) return n;                 // base cases: fib(0)=0, fib(1)=1\n    return fib(n - 1) + fib(n - 2);\n}'}</div>
      <Say mood={r.done ? 'celebrate' : 'think'}>
        {r.k === 0
          ? 'fib calls itself TWICE, so the calls form a tree. Press Run loop.'
          : r.done
            ? `fib(${n}) = ${tree.root.value}, using ${count(tree.root)} calls. Notice fib(2), fib(1)… are computed again and again: that's why this version is slow for big n.`
            : 'Blue = running or waiting for its children. Green = finished, with its return value.'}
      </Say>
    </div>
  );
}
