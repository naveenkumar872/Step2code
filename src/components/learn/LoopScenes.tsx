import { useEffect, useState, type ReactNode } from 'react';
import { Play, RotateCcw } from 'lucide-react';
import { useProgress } from '@/lib/progress';
import { Confetti, Robot } from './Robot';

/** Steps a counter from 0 to `total`, one round at a time. */
export function useRounds(total: number, delay = 650, deps: unknown[] = []) {
  const [k, setK] = useState(0);
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    setK(0);
    setPlaying(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  useEffect(() => {
    if (!playing) return;
    if (k >= total) {
      setPlaying(false);
      return;
    }
    const t = window.setTimeout(() => setK((x) => x + 1), delay);
    return () => window.clearTimeout(t);
  }, [playing, k, total, delay]);
  return {
    k,
    done: k >= total,
    playing,
    play: () => {
      if (k >= total) setK(0);
      setPlaying(true);
    },
    reset: () => {
      setK(0);
      setPlaying(false);
    },
    step: () => setK((x) => Math.min(total, x + 1)),
  };
}

export function Controls({ r, children }: { r: ReturnType<typeof useRounds>; children?: ReactNode }) {
  return (
    <div className="scene-controls">
      {children}
      <button className="btn btn-primary btn-sm" onClick={r.play} disabled={r.playing}>
        <Play /> {r.done ? 'Run again' : 'Run loop'}
      </button>
      <button className="btn btn-ghost btn-sm" onClick={r.reset}>
        <RotateCcw /> Reset
      </button>
    </div>
  );
}

export function Slider({ id, label, value, min, max, onChange }: { id: string; label: string; value: number; min: number; max: number; onChange: (v: number) => void }) {
  return (
    <label className="field scene-slider" style={{ minWidth: 160 }}>
      {label}: <b>{value}</b>
      <input className="range" id={id} type="range" min={min} max={max} value={value} onChange={(e) => onChange(Number(e.target.value))} />
    </label>
  );
}

function CondLine({ text, yes }: { text: string; yes: boolean | null }) {
  return (
    <div className="scene-cond">
      <code>{text}</code>
      {yes !== null && (
        <span className={`scene-verdict ${yes ? 'yes' : 'no'}`} key={text}>
          {yes ? 'TRUE → run the body' : 'FALSE → loop stops'}
        </span>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// 1. Without a loop vs with a loop
// ---------------------------------------------------------------------------

export function RepeatScene() {
  const { award } = useProgress();
  const [n, setN] = useState(5);
  const r = useRounds(n, 500, [n]);
  useEffect(() => {
    if (r.done && r.k > 0) award('loop-repeat', 5, 'Ran your first loop');
  }, [r.done, r.k, award]);
  return (
    <div className="scene">
      <Controls r={r}>
        <Slider id="ls-n" label="times" value={n} min={1} max={10} onChange={setN} />
      </Controls>
      <CondLine text={r.k === 0 ? `for (i = 1; i <= ${n}; i++)` : r.done ? `i = ${n + 1}:  ${n + 1} <= ${n}` : `i = ${r.k}:  ${r.k} <= ${n}`} yes={r.k === 0 ? null : !r.done} />
      <div className="repeat-compare">
        <div className="rc-col">
          <span className="rc-head">Without a loop: {n} lines of code</span>
          <div className="mini-code" style={{ fontSize: 12 }}>
            {Array.from({ length: n }, () => 'printf("Hello\\n");').join('\n')}
          </div>
        </div>
        <div className="rc-col">
          <span className="rc-head">With a loop: 2 lines, any number of times</span>
          <div className="mini-code" style={{ fontSize: 12 }}>{`for (i = 1; i <= ${n}; i++)\n    printf("Hello\\n");`}</div>
          <div className="stamps">
            {Array.from({ length: r.k }, (_, i) => (
              <span key={i} className="stamp anim-drop">
                Hello <small>i={i + 1}</small>
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// 2. while: running laps
// ---------------------------------------------------------------------------

export function LapScene() {
  const { award } = useProgress();
  const [target, setTarget] = useState(4);
  const r = useRounds(target, 1100, [target]);
  useEffect(() => {
    if (r.done && r.k > 0) award('loop-laps', 5, 'Ran laps with while');
  }, [r.done, r.k, award]);
  return (
    <div className="scene">
      <Controls r={r}>
        <Slider id="ls-laps" label="target laps" value={target} min={1} max={8} onChange={setTarget} />
      </Controls>
      <CondLine text={`while (laps < ${target})  →  ${r.k} < ${target}`} yes={r.playing || r.done ? !r.done : null} />
      <div className="track">
        <div className="track-lane">
          <span className="runner-bot" key={r.k} style={{ animationPlayState: r.playing ? 'running' : 'paused' }}>
            <Robot mood={r.done ? 'celebrate' : 'work'} size={44} />
          </span>
          <span className="finish">FINISH</span>
        </div>
        <div className="lap-dots">
          {Array.from({ length: target }, (_, i) => (
            <span key={i} className={i < r.k ? 'on' : ''}>
              {i + 1}
            </span>
          ))}
        </div>
        <span className="text-sm">
          laps = <b>{r.k}</b>
          {r.done ? `. ${r.k} < ${target} is false, so the loop stops. Bit rests!` : '. Each round: run one lap, then laps++.'}
        </span>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// 3. while: filling a tank
// ---------------------------------------------------------------------------

export function TankScene() {
  const { award } = useProgress();
  const [add, setAdd] = useState(20);
  const rounds = Math.ceil(100 / add);
  const r = useRounds(rounds, 900, [add]);
  const level = Math.min(r.k * add, r.k * add);
  useEffect(() => {
    if (r.done && r.k > 0) award('loop-tank', 5, 'Filled the tank with while');
  }, [r.done, r.k, award]);
  return (
    <div className="scene">
      <Controls r={r}>
        <Slider id="ls-add" label="litres per round" value={add} min={10} max={50} onChange={(v) => setAdd(Math.round(v / 10) * 10)} />
      </Controls>
      <CondLine text={`while (level < 100)  →  ${level} < 100`} yes={r.playing || r.done ? !r.done : null} />
      <div className="tank-wrap">
        <div className="tank">
          <div className="water" style={{ height: `${Math.min(100, level)}%` }} />
          <span className="tank-label">{level} L</span>
          <span className="tank-line" />
        </div>
        <div className="mini-code" style={{ fontSize: 13 }}>{`int level = 0;\nwhile (level < 100) {\n    level += ${add};\n}`}</div>
      </div>
      <span className="text-sm" style={{ textAlign: 'center' }}>
        {r.done ? `Took ${r.k} rounds. ${level} < 100 is false, so the tap stops.` : `Round ${r.k + 1} will add ${add} litres.`}
      </span>
    </div>
  );
}

// ---------------------------------------------------------------------------
// 4. do-while: PIN attempts
// ---------------------------------------------------------------------------

export function PinScene() {
  const { award } = useProgress();
  const [tries, setTries] = useState<string[]>([]);
  const ok = tries[tries.length - 1] === '1234';
  const tryPin = (p: string) => {
    if (ok) return;
    setTries([...tries, p]);
    if (p === '1234') award('loop-pin', 5, 'Unlocked with do-while');
  };
  return (
    <div className="scene">
      <div className="scene-controls">
        {['1111', '4321', '1234'].map((p) => (
          <button key={p} className="key" style={{ width: 'auto', padding: '0 12px' }} onClick={() => tryPin(p)} disabled={ok}>
            {p}
          </button>
        ))}
        <button className="btn btn-ghost btn-sm" onClick={() => setTries([])}>
          <RotateCcw /> Start again
        </button>
      </div>
      <div className="mini-code" style={{ fontSize: 13, justifySelf: 'center' }}>{'do {\n    printf("Enter PIN: ");\n    scanf("%d", &pin);\n} while (pin != 1234);'}</div>
      <div className="pin-phone">
        <div className={`pin-screen ${ok ? 'ok' : tries.length ? 'bad' : ''}`} key={tries.length}>
          {ok ? 'Unlocked!' : tries.length ? `Wrong PIN (${tries[tries.length - 1]})` : 'Enter PIN:'}
        </div>
        <div className="pin-log">
          {tries.map((t, i) => (
            <span key={i} className={`anim-drop ${t === '1234' ? 'ok' : 'bad'}`}>
              Round {i + 1}: {t} → pin != 1234 is {t === '1234' ? 'FALSE (stop)' : 'TRUE (ask again)'}
            </span>
          ))}
        </div>
      </div>
      <span className="text-sm" style={{ textAlign: 'center' }}>
        {tries.length === 0 ? 'The question is asked FIRST, before any check. That is why do-while is perfect for menus and PINs.' : ok ? `Unlocked after ${tries.length} round${tries.length === 1 ? '' : 's'}.` : 'The condition is checked at the bottom, after each try.'}
      </span>
    </div>
  );
}

// ---------------------------------------------------------------------------
// 5. while vs do-while when the condition is false from the start
// ---------------------------------------------------------------------------

export function WhileVsDoScene() {
  const { award } = useProgress();
  const [n, setN] = useState(10);
  const whileRuns = n < 5 ? 5 - n : 0;
  const doRuns = Math.max(1, whileRuns);
  return (
    <div className="scene">
      <div className="scene-controls">
        <Slider id="ls-start" label="start value n" value={n} min={0} max={10} onChange={(v) => { setN(v); award('loop-vs', 5, 'Compared while and do-while'); }} />
      </div>
      <div className="vs-cols">
        <div className="vs-col">
          <b>while (n &lt; 5)</b>
          <span className="muted text-sm">checks FIRST</span>
          <div className="stamps">
            {Array.from({ length: whileRuns }, (_, i) => (
              <span key={i} className="stamp anim-drop">
                run {i + 1}
              </span>
            ))}
            {whileRuns === 0 && <span className="stamp none">runs 0 times</span>}
          </div>
        </div>
        <div className="vs-col">
          <b>do {'{…}'} while (n &lt; 5)</b>
          <span className="muted text-sm">checks AFTER</span>
          <div className="stamps">
            {Array.from({ length: doRuns }, (_, i) => (
              <span key={i} className={`stamp anim-drop ${whileRuns === 0 ? 'extra' : ''}`}>
                run {i + 1}
              </span>
            ))}
          </div>
        </div>
      </div>
      <span className="text-sm" style={{ textAlign: 'center' }}>
        {whileRuns === 0 ? `n = ${n} is not < 5. while never runs, but do-while still runs ONCE.` : `n = ${n}: both run ${whileRuns} time${whileRuns === 1 ? '' : 's'}. They only differ when the condition is false at the start.`}
      </span>
    </div>
  );
}

// ---------------------------------------------------------------------------
// 6. for: climbing stairs
// ---------------------------------------------------------------------------

export function StairsScene() {
  const { award } = useProgress();
  const [n, setN] = useState(6);
  const [stepBy, setStepBy] = useState(1);
  const values: number[] = [];
  for (let i = 1; i <= n; i += stepBy) values.push(i);
  const r = useRounds(values.length, 750, [n, stepBy]);
  const cur = r.k > 0 ? values[r.k - 1] : null;
  const phase = r.k === 0 ? 'init' : r.done ? 'stop' : 'body';
  useEffect(() => {
    if (r.done && r.k > 0) award('loop-stairs', 5, 'Climbed with a for loop');
  }, [r.done, r.k, award]);
  return (
    <div className="scene">
      <Controls r={r}>
        <Slider id="ls-steps" label="n" value={n} min={2} max={10} onChange={setN} />
        <div className="seg">
          {[1, 2, 3].map((s) => (
            <button key={s} className={stepBy === s ? 'on' : ''} onClick={() => setStepBy(s)}>
              i += {s}
            </button>
          ))}
        </div>
      </Controls>
      <div className="for-parts">
        <span className={phase === 'init' ? 'hot' : ''}>i = 1</span>;<span className={phase === 'body' ? 'hot' : phase === 'stop' ? 'stop' : ''}> i &lt;= {n}</span>;
        <span className={r.k > 0 && !r.done ? 'hot2' : ''}> i {stepBy === 1 ? '++' : `+= ${stepBy}`}</span>
      </div>
      <div className="stairs">
        {Array.from({ length: n }, (_, i) => {
          const v = i + 1;
          const visited = values.slice(0, r.k).includes(v);
          return (
            <div key={v} className={`stair ${visited ? 'on' : ''} ${values.includes(v) ? '' : 'jumped'}`} style={{ height: `${20 + v * 12}px` }}>
              {cur === v && (
                <span className="stair-bot">
                  <Robot mood="work" size={34} />
                </span>
              )}
              <span>{v}</span>
            </div>
          );
        })}
      </div>
      <span className="text-sm" style={{ textAlign: 'center' }}>
        {r.done ? `i became ${values[values.length - 1] + stepBy}, and ${values[values.length - 1] + stepBy} <= ${n} is false. Bit stepped on ${values.join(', ')}.` : 'Setup once, then: check → body → update → check → …'}
      </span>
    </div>
  );
}

// ---------------------------------------------------------------------------
// 7. Loop + if: filter numbers
// ---------------------------------------------------------------------------

const RULES = {
  even: { label: 'i % 2 == 0', test: (i: number) => i % 2 === 0 },
  three: { label: 'i % 3 == 0', test: (i: number) => i % 3 === 0 },
  big: { label: 'i > 12', test: (i: number) => i > 12 },
};

export function FilterScene() {
  const { award } = useProgress();
  const [rule, setRule] = useState<keyof typeof RULES>('even');
  const r = useRounds(20, 300, [rule]);
  const count = Array.from({ length: r.k }, (_, i) => i + 1).filter(RULES[rule].test).length;
  useEffect(() => {
    if (r.done) award('loop-filter', 5, 'Used if inside a loop');
  }, [r.done, award]);
  return (
    <div className="scene">
      <Controls r={r}>
        <div className="seg">
          {(Object.keys(RULES) as (keyof typeof RULES)[]).map((k) => (
            <button key={k} className={rule === k ? 'on' : ''} onClick={() => setRule(k)} style={{ fontFamily: 'var(--font-mono)' }}>
              {RULES[k].label}
            </button>
          ))}
        </div>
      </Controls>
      <div className="mini-code" style={{ fontSize: 13, justifySelf: 'center' }}>{`for (i = 1; i <= 20; i++)\n    if (${RULES[rule].label})\n        count++;`}</div>
      <div className="numline">
        {Array.from({ length: 20 }, (_, i) => {
          const v = i + 1;
          const seen = v <= r.k;
          const hit = seen && RULES[rule].test(v);
          return (
            <span key={v} className={`num ${seen ? (hit ? 'hit' : 'miss') : ''} ${v === r.k ? 'cur' : ''}`}>
              {v}
            </span>
          );
        })}
      </div>
      <div className="counter-pill anim-pop" key={count}>
        count = <b>{count}</b>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// 8. break and continue on a conveyor
// ---------------------------------------------------------------------------

export function ConveyorScene() {
  const { award } = useProgress();
  const [mode, setMode] = useState<'continue' | 'break'>('continue');
  const stopAt = 7;
  const total = mode === 'break' ? stopAt : 10;
  const r = useRounds(total, 600, [mode]);
  useEffect(() => {
    if (r.done) award('loop-conveyor', 5, 'Saw break and continue');
  }, [r.done, award]);
  const printed = Array.from({ length: r.k }, (_, i) => i + 1).filter((v) => (mode === 'continue' ? v % 2 !== 0 : v !== stopAt));
  return (
    <div className="scene">
      <Controls r={r}>
        <div className="seg">
          <button className={mode === 'continue' ? 'on' : ''} onClick={() => setMode('continue')}>
            continue on even
          </button>
          <button className={mode === 'break' ? 'on' : ''} onClick={() => setMode('break')}>
            break at 7
          </button>
        </div>
      </Controls>
      <div className="mini-code" style={{ fontSize: 13, justifySelf: 'center' }}>
        {mode === 'continue' ? 'for (i = 1; i <= 10; i++) {\n    if (i % 2 == 0) continue;\n    printf("%d ", i);\n}' : 'for (i = 1; i <= 10; i++) {\n    if (i == 7) break;\n    printf("%d ", i);\n}'}
      </div>
      <div className="belt-row">
        {Array.from({ length: 10 }, (_, i) => {
          const v = i + 1;
          const seen = v <= r.k;
          const skipped = seen && mode === 'continue' && v % 2 === 0;
          const stopped = mode === 'break' && v === stopAt && seen;
          const never = mode === 'break' && r.done && v > stopAt;
          return (
            <span key={v} className={`box ${seen ? 'seen' : ''} ${skipped ? 'skip' : ''} ${stopped ? 'stop' : ''} ${never ? 'never' : ''} ${v === r.k ? 'cur' : ''}`}>
              {v}
              {skipped && <small>skip</small>}
              {stopped && <small>STOP</small>}
            </span>
          );
        })}
      </div>
      <div className="out-screen" style={{ minHeight: 0, justifySelf: 'center' }}>
        {printed.join(' ') || ' '}
      </div>
      <span className="text-sm" style={{ textAlign: 'center' }}>
        {mode === 'continue' ? 'continue skips the rest of THIS round only. The loop keeps going.' : 'break leaves the loop completely. 8, 9, 10 are never reached.'}
      </span>
    </div>
  );
}

// ---------------------------------------------------------------------------
// 9. Nested loops: filling a grid
// ---------------------------------------------------------------------------

export function GridScene() {
  const { award } = useProgress();
  const [rows, setRows] = useState(3);
  const [cols, setCols] = useState(4);
  const r = useRounds(rows * cols, 380, [rows, cols]);
  const ci = r.k > 0 ? Math.floor((r.k - 1) / cols) + 1 : 0;
  const cj = r.k > 0 ? ((r.k - 1) % cols) + 1 : 0;
  useEffect(() => {
    if (r.done) award('loop-grid', 5, 'Ran nested loops');
  }, [r.done, award]);
  return (
    <div className="scene">
      <Controls r={r}>
        <Slider id="ls-rows" label="rows (outer i)" value={rows} min={1} max={5} onChange={setRows} />
        <Slider id="ls-cols" label="cols (inner j)" value={cols} min={1} max={6} onChange={setCols} />
      </Controls>
      <div className="mini-code" style={{ fontSize: 13, justifySelf: 'center' }}>{`for (i = 1; i <= ${rows}; i++)       // outer\n    for (j = 1; j <= ${cols}; j++)   // inner\n        printf("*");`}</div>
      <div className="grid-cells" style={{ gridTemplateColumns: `repeat(${cols}, 40px)` }}>
        {Array.from({ length: rows * cols }, (_, k) => {
          const i = Math.floor(k / cols) + 1;
          const j = (k % cols) + 1;
          return (
            <span key={k} className={`cell2 ${k < r.k ? 'on' : ''} ${k === r.k - 1 ? 'cur' : ''}`}>
              {k < r.k ? '*' : ''}
              <small>
                {i},{j}
              </small>
            </span>
          );
        })}
      </div>
      <span className="text-sm" style={{ textAlign: 'center' }}>
        {r.k === 0 ? `The inner loop runs ${cols} times for EACH of the ${rows} outer rounds: ${rows} × ${cols} = ${rows * cols} stars.` : `i = ${ci}, j = ${cj}. ${cj === cols ? 'Inner loop finished, so i moves to the next row.' : 'j keeps counting while i stays the same.'}`}
      </span>
    </div>
  );
}

// ---------------------------------------------------------------------------
// 10. Pattern builder
// ---------------------------------------------------------------------------

type Pat = 'square' | 'triangle' | 'inverted' | 'numbers' | 'pyramid';
export function patternLines(p: Pat, n: number): string[] {
  const out: string[] = [];
  for (let i = 1; i <= n; i++) {
    if (p === 'square') out.push('* '.repeat(n).trim());
    if (p === 'triangle') out.push('* '.repeat(i).trim());
    if (p === 'inverted') out.push('* '.repeat(n - i + 1).trim());
    if (p === 'numbers') out.push(Array.from({ length: i }, (_, k) => k + 1).join(' '));
    if (p === 'pyramid') out.push(' '.repeat(n - i) + '*'.repeat(2 * i - 1));
  }
  return out;
}
const PAT_CODE: Record<Pat, string> = {
  square: 'for (i = 1; i <= n; i++) {\n    for (j = 1; j <= n; j++)\n        printf("* ");\n    printf("\\n");\n}',
  triangle: 'for (i = 1; i <= n; i++) {\n    for (j = 1; j <= i; j++)\n        printf("* ");\n    printf("\\n");\n}',
  inverted: 'for (i = n; i >= 1; i--) {\n    for (j = 1; j <= i; j++)\n        printf("* ");\n    printf("\\n");\n}',
  numbers: 'for (i = 1; i <= n; i++) {\n    for (j = 1; j <= i; j++)\n        printf("%d ", j);\n    printf("\\n");\n}',
  pyramid: 'for (i = 1; i <= n; i++) {\n    for (j = 1; j <= n - i; j++)\n        printf(" ");\n    for (j = 1; j <= 2*i - 1; j++)\n        printf("*");\n    printf("\\n");\n}',
};

export function PatternScene({ start = 'triangle' as Pat }) {
  const { award } = useProgress();
  const [p, setP] = useState<Pat>(start);
  const [n, setN] = useState(5);
  const lines = patternLines(p, n);
  const r = useRounds(lines.length, 550, [p, n]);
  useEffect(() => {
    if (r.done) award('loop-pattern', 5, 'Drew a pattern');
  }, [r.done, award]);
  return (
    <div className="scene">
      <Controls r={r}>
        <div className="seg">
          {(['square', 'triangle', 'inverted', 'numbers', 'pyramid'] as Pat[]).map((k) => (
            <button key={k} className={p === k ? 'on' : ''} onClick={() => setP(k)}>
              {k}
            </button>
          ))}
        </div>
        <Slider id="ls-pn" label="n" value={n} min={2} max={7} onChange={setN} />
      </Controls>
      <div className="pattern-wrap">
        <div className="mini-code" style={{ fontSize: 13 }}>{PAT_CODE[p]}</div>
        <div className="pattern-out">
          {lines.map((l, i) => (
            <div key={`${p}-${n}-${i}`} className={`pline ${i < r.k ? 'on' : ''} ${i === r.k - 1 ? 'cur' : ''}`}>
              <span className="prow">i={p === 'inverted' ? n - i : i + 1}</span>
              <span className="ptext">{i < r.k ? l : ''}</span>
            </div>
          ))}
        </div>
      </div>
      <span className="text-sm" style={{ textAlign: 'center' }}>
        Outer loop = which <b>row</b>. Inner loop = how many things <b>in that row</b>. Then <code>printf("\n")</code> moves to the next row.
      </span>
      {r.done && <Confetti count={12} />}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Loop flowchart: highlights check → body → update → check … round by round.
// ---------------------------------------------------------------------------

/** Works out the loop variable, its start value and step from "i = 1" and "i++". */
function flowVar(setup?: string, update?: string) {
  const m = /^\s*(\w+)\s*=\s*(-?\d+)/.exec(setup ?? '');
  if (!m) return null;
  const u = (update ?? '').replace(/\s/g, '');
  let step = 0;
  if (u === `${m[1]}++` || u === `++${m[1]}`) step = 1;
  else if (u === `${m[1]}--` || u === `--${m[1]}`) step = -1;
  else {
    const c = /^\w+([+-])=(\d+)$/.exec(u);
    if (c) step = (c[1] === '+' ? 1 : -1) * Number(c[2]);
  }
  return { name: m[1], start: Number(m[2]), step };
}

/** Puts the current value into a simple condition: "i <= 3" with i = 2 gives "2 <= 3" and its result. */
function flowCheck(cond: string, name: string, v: number) {
  const m = /^\s*(\w+)\s*(<=|>=|<|>|==|!=)\s*(-?\d+)\s*$/.exec(cond);
  if (!m || m[1] !== name) return null;
  const b = Number(m[3]);
  const results: Record<string, boolean> = { '<=': v <= b, '>=': v >= b, '<': v < b, '>': v > b, '==': v === b, '!=': v !== b };
  return { text: `${v} ${m[2]} ${b}`, ok: results[m[2]] };
}

/** What the body prints this round, e.g. printf("%d", i) with i = 2 gives "2". */
function flowPrint(body: string, v: number) {
  const m = /printf\(\s*"((?:[^"\\]|\\.)*)"\s*(?:,\s*\w+)?\s*\)/.exec(body);
  if (!m) return '';
  return m[1].replace(/%d/g, String(v)).replace(/\\n/g, '\n');
}

type FlowStep = { node: 'setup' | 'cond' | 'body' | 'update' | 'exit'; round: number; yes?: boolean; val?: number; prev?: number };

export function LoopFlow({ kind, rounds, cond, body, update, setup }: { kind: 'while' | 'for' | 'do'; rounds: number; cond: string; body: string; update?: string; setup?: string }) {
  const fv = flowVar(setup, update);
  // The sequence of highlighted nodes, with the variable's value at each moment.
  const seq: FlowStep[] = [];
  let val = fv?.start;
  const pushUpdate = (round: number) => {
    const prev = val;
    if (val !== undefined && fv) val += fv.step;
    seq.push({ node: 'update', round, val, prev });
  };
  if (setup) seq.push({ node: 'setup', round: 0, val });
  for (let k = 1; k <= rounds + 1; k++) {
    const last = k === rounds + 1;
    if (kind === 'do') {
      if (k > rounds) break;
      seq.push({ node: 'body', round: k, val });
      if (update) pushUpdate(k);
      seq.push({ node: 'cond', round: k, yes: k < rounds, val });
    } else {
      seq.push({ node: 'cond', round: k, yes: !last, val });
      if (last) break;
      seq.push({ node: 'body', round: k, val });
      if (update) pushUpdate(k);
    }
  }
  seq.push({ node: 'exit', round: rounds, val });

  const r = useRounds(seq.length, 900, [kind, rounds, cond]);
  const cur = r.k > 0 ? seq[r.k - 1] : null;
  const on = (n: string) => (cur?.node === n ? 'on' : '');
  const name = fv?.name ?? '';
  const live = fv && cur ? cur.val : undefined;
  const check = fv && cur?.node === 'cond' && cur.val !== undefined ? flowCheck(cond, name, cur.val) : null;
  const done = seq.slice(0, r.k);
  const history = fv ? done.filter((s) => s.node === 'setup' || s.node === 'update').map((s) => s.val as number) : [];
  const printed = done
    .filter((s) => s.node === 'body')
    .map((s) => flowPrint(body, s.val ?? 0))
    .join(' ');
  const bodyNow = cur?.node === 'body' ? flowPrint(body, cur.val ?? 0) : '';

  const condNode = (
    <div className={`lf-node cond ${on('cond')} ${cur?.node === 'cond' ? (cur.yes ? 'yes' : 'no') : ''}`}>
      {cond} ?{check && <span className="lf-sub">{`${check.text} → ${check.ok ? 'TRUE' : 'FALSE'}`}</span>}
    </div>
  );
  const bodyNode = (
    <div className={`lf-node body ${on('body')}`}>
      {body}
      {fv && bodyNow && <span className="lf-sub">{`prints ${bodyNow}`}</span>}
    </div>
  );
  const updateNode = update && (
    <div className={`lf-node update ${on('update')}`}>
      {update}
      {cur?.node === 'update' && fv && <span className="lf-sub">{`${name}: ${cur.prev} → ${cur.val}`}</span>}
    </div>
  );

  return (
    <div className="scene">
      <Controls r={r} />
      <div className="lf-wrap">
        <div className={`loopflow ${kind}`}>
          {setup && (
            <div className={`lf-node setup ${on('setup')}`}>
              {setup}
              {cur?.node === 'setup' && fv && <span className="lf-sub">{`${name} starts at ${cur.val}`}</span>}
            </div>
          )}
          {kind === 'do' ? (
            <>
              {bodyNode}
              {updateNode}
              {condNode}
            </>
          ) : (
            <>
              {condNode}
              {bodyNode}
              {updateNode}
            </>
          )}
          <div className={`lf-back ${cur && cur.node === (kind === 'do' ? 'cond' : update ? 'update' : 'body') && (kind !== 'do' || cur.yes) ? 'on' : ''}`}>↺ go back {kind === 'do' ? 'up to the body' : 'to the check'}</div>
          <div className={`lf-node exit ${on('exit')}`}>after the loop</div>
        </div>

        {fv && (
          <div className="lf-live">
            <div className="lf-mem">
              <span className="lf-mem-label">In memory now</span>
              <span className="lf-mem-name">{name} =</span>
              <span key={`${r.k}-${live}`} className={`lf-mem-val ${cur?.node === 'update' || cur?.node === 'setup' ? 'pop' : ''}`}>
                {live ?? '?'}
              </span>
            </div>
            <div className="lf-side">
              <span className="lf-side-label">Round</span>
              <b className="lf-round">{!cur || cur.round === 0 ? '–' : cur.node === 'exit' ? 'finished' : cur.round}</b>
              <span className="lf-side-label">Values of {name} so far</span>
              <div className="lf-hist">
                {history.length === 0 && <span className="none">–</span>}
                {history.map((h, k) => (
                  <span key={k} className={k === history.length - 1 ? 'now' : ''}>
                    {h}
                  </span>
                ))}
              </div>
              <span className="lf-side-label">Output</span>
              <div className="lf-out">{printed || ' '}</div>
            </div>
          </div>
        )}
      </div>
      <span className="text-sm" style={{ textAlign: 'center' }}>
        {!cur
          ? `Press Run to watch the order C follows. This loop runs ${rounds} round${rounds === 1 ? '' : 's'}.`
          : cur.node === 'setup'
            ? `Setup runs ONCE, before the first round${fv ? `: ${name} starts at ${cur.val}` : ''}.`
            : cur.node === 'cond'
              ? cur.yes
                ? `Round ${cur.round}: ${check ? `${check.text} is ` : 'the condition is '}TRUE${kind === 'do' ? ', so go back up for another round' : ', so the body runs'}.`
                : `${check ? `${check.text} is ` : 'The condition is '}FALSE, so the loop ends${kind === 'do' ? '' : ` (round ${cur.round} never runs)`}.`
              : cur.node === 'body'
                ? `Round ${cur.round}: the body runs${fv ? ` with ${name} = ${cur.val}` : ''}.`
                : cur.node === 'update'
                  ? fv
                    ? `Round ${cur.round}: ${update} changes ${name} from ${cur.prev} to ${cur.val}.`
                    : `Round ${cur.round}: update the counter.`
                  : `Done. ${rounds} round${rounds === 1 ? '' : 's'} ran${fv ? `, and ${name} ended at ${cur.val}` : ''}.`}
      </span>
    </div>
  );
}
