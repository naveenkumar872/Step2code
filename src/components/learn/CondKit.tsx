import { useEffect, useMemo, useRef, useState } from 'react';
import { mk, trace, type Env } from '@/lib/cexpr';
import { useProgress } from '@/lib/progress';
import { Robot } from './Robot';

// ---------------------------------------------------------------------------
// Decision flowchart: a ball travels down the YES or NO path.
// ---------------------------------------------------------------------------

const YES_PATH = 'M260 46 L260 120 L110 120 L110 230 L110 292 L260 292';
const NO_PATH = 'M260 46 L260 120 L410 120 L410 230 L410 292 L260 292';

export function DecisionFlow({
  question,
  yesText,
  noText,
  answer,
  noIsSkip = false,
  runKey,
}: {
  question: string;
  yesText: string;
  noText: string;
  answer: boolean;
  noIsSkip?: boolean;
  runKey: number;
}) {
  const [done, setDone] = useState(false);
  useEffect(() => {
    setDone(false);
    const t = window.setTimeout(() => setDone(true), 2700);
    return () => window.clearTimeout(t);
  }, [runKey, answer]);
  const yesOn = done && answer;
  const noOn = done && !answer;
  return (
    <svg className="flow" viewBox="0 0 520 330" role="img" aria-label={`Flowchart: ${question} If yes, ${yesText}. If no, ${noText}.`}>
      <defs>
        <marker id="arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10 z" fill="var(--gray-400)" />
        </marker>
      </defs>
      {/* edges */}
      <path className="edge" d="M260 46 L260 70" markerEnd="url(#arr)" />
      <path className={`edge ${yesOn ? 'on' : ''} ${noOn ? 'off' : ''}`} d="M140 120 L110 120 L110 202" markerEnd="url(#arr)" />
      <path className={`edge ${noOn ? 'on' : ''} ${yesOn ? 'off' : ''}`} d="M380 120 L410 120 L410 202" markerEnd="url(#arr)" />
      <path className={`edge ${yesOn ? 'on' : ''}`} d="M110 256 L110 292 L250 292" />
      <path className={`edge ${noOn ? 'on' : ''}`} d="M410 256 L410 292 L270 292" />
      {/* nodes */}
      <rect className="node start" x="195" y="10" width="130" height="36" rx="18" />
      <text x="260" y="33" className="node-t">Start</text>
      <polygon className={`node diamond ${done ? 'decided' : ''}`} points="260,70 385,120 260,170 135,120" />
      <text x="260" y="125" className="node-t mono">
        {question}
      </text>
      <text x="125" y="108" className="edge-t yes">
        YES (1)
      </text>
      <text x="395" y="108" className="edge-t no">
        NO (0)
      </text>
      <rect className={`node box ${yesOn ? 'on' : ''} ${noOn ? 'off' : ''}`} x="22" y="204" width="176" height="52" rx="10" />
      <text x="110" y="235" className="node-t">
        {yesText}
      </text>
      <rect className={`node box ${noIsSkip ? 'skip' : ''} ${noOn ? 'on' : ''} ${yesOn ? 'off' : ''}`} x="322" y="204" width="176" height="52" rx="10" />
      <text x="410" y="235" className="node-t">
        {noText}
      </text>
      <circle className="node end" cx="260" cy="292" r="9" />
      <text x="260" y="322" className="node-t small">
        program continues
      </text>
      {/* the travelling ball */}
      <Ball key={`${runKey}-${answer}`} path={answer ? YES_PATH : NO_PATH} />
    </svg>
  );
}

/**
 * SVG animations with begin="0s" only play when the page first loads.
 * A ball added later must be started by hand, so it moves every time.
 */
function Ball({ path }: { path: string }) {
  const ref = useRef<SVGAnimateMotionElement>(null);
  useEffect(() => {
    const el = ref.current as unknown as { beginElement?: () => void } | null;
    el?.beginElement?.();
  }, []);
  return (
    <circle r="9" className="ball" cx="0" cy="0">
      <animateMotion ref={ref} begin="indefinite" dur="2.6s" fill="freeze" path={path} keyTimes="0;0.35;1" keyPoints="0;0.3;1" calcMode="linear" />
    </circle>
  );
}

// ---------------------------------------------------------------------------
// Condition builder: compose a condition from parts and test it live.
// ---------------------------------------------------------------------------

const OPS = ['>', '>=', '<', '<=', '==', '!='];
const WORDS: Record<string, string> = { '>': 'is greater than', '>=': 'is at least', '<': 'is less than', '<=': 'is at most', '==': 'is equal to', '!=': 'is not equal to' };

export function ConditionBuilder() {
  const { award } = useProgress();
  const [age, setAge] = useState(19);
  const [marks, setMarks] = useState(55);
  const [v1, setV1] = useState('age');
  const [o1, setO1] = useState('>=');
  const [n1, setN1] = useState('18');
  const [join, setJoin] = useState<'' | '&&' | '||'>('&&');
  const [v2, setV2] = useState('marks');
  const [o2, setO2] = useState('>=');
  const [n2, setN2] = useState('40');
  const [not, setNot] = useState(false);
  const env = useMemo<Env>(() => ({ age: mk('int', age), marks: mk('int', marks) }), [age, marks]);
  const core = join ? `${v1} ${o1} ${n1} ${join} ${v2} ${o2} ${n2}` : `${v1} ${o1} ${n1}`;
  const cond = not ? `!(${core})` : core;
  const t = trace(cond, env, { substituteFirst: true });
  const yes = t.value?.v ? true : false;
  const english = `${not ? 'NOT (' : ''}${v1} ${WORDS[o1]} ${n1}${join ? ` ${join === '&&' ? 'AND' : 'OR'} ${v2} ${WORDS[o2]} ${n2}` : ''}${not ? ')' : ''}`;
  const touch = () => award('cond-builder', 10, 'Built a condition');

  const sel = (val: string, set: (s: string) => void, opts: string[], label: string) => (
    <select className="select" aria-label={label} value={val} onChange={(e) => { set(e.target.value); touch(); }} style={{ fontFamily: 'var(--font-mono)', height: 36 }}>
      {opts.map((o) => (
        <option key={o} value={o}>
          {o}
        </option>
      ))}
    </select>
  );

  return (
    <div className="stack-sm" style={{ gap: 14 }}>
      <div className="row" style={{ gap: 24 }}>
        <label className="field" style={{ minWidth: 170 }}>
          age = {age}
          <input className="range" id="cb-age" type="range" min={0} max={80} value={age} onChange={(e) => setAge(Number(e.target.value))} />
        </label>
        <label className="field" style={{ minWidth: 170 }}>
          marks = {marks}
          <input className="range" id="cb-marks" type="range" min={0} max={100} value={marks} onChange={(e) => setMarks(Number(e.target.value))} />
        </label>
      </div>
      <div className="builder-row">
        <button className={`chip ${not ? 'selected' : ''}`} onClick={() => { setNot(!not); touch(); }} aria-pressed={not}>
          ! (NOT)
        </button>
        {sel(v1, setV1, ['age', 'marks'], 'First variable')}
        {sel(o1, setO1, OPS, 'First operator')}
        <input className="input" style={{ width: 70, height: 36, fontFamily: 'var(--font-mono)' }} value={n1} onChange={(e) => { setN1(e.target.value.replace(/[^0-9-]/g, '') || '0'); touch(); }} aria-label="First value" />
        <div className="seg">
          {(['', '&&', '||'] as const).map((j) => (
            <button key={j || 'none'} className={join === j ? 'on' : ''} onClick={() => { setJoin(j); touch(); }}>
              {j || 'only one'}
            </button>
          ))}
        </div>
        {join && (
          <>
            {sel(v2, setV2, ['age', 'marks'], 'Second variable')}
            {sel(o2, setO2, OPS, 'Second operator')}
            <input className="input" style={{ width: 70, height: 36, fontFamily: 'var(--font-mono)' }} value={n2} onChange={(e) => { setN2(e.target.value.replace(/[^0-9-]/g, '') || '0'); touch(); }} aria-label="Second value" />
          </>
        )}
      </div>
      <div className="builder-out">
        <div className="lab-input" style={{ display: 'flex', alignItems: 'center' }}>
          if ({cond})
        </div>
        <div className="text-sm muted">In English: "{english}"</div>
        <div className="text-sm" style={{ fontFamily: 'var(--font-mono)' }}>
          {[cond, ...t.steps.map((s) => s.after)].join('  →  ')}
        </div>
      </div>
      <div className={`result-row anim-pop`} key={String(yes)} style={yes ? undefined : { background: 'var(--error-50)', borderColor: 'var(--error-100)' }}>
        <span className={`lamp ${yes ? 'on' : ''}`} style={{ width: 40, height: 40, fontSize: 18 }}>
          {yes ? 1 : 0}
        </span>
        <div>
          <b>{yes ? 'TRUE: the if block would run' : 'FALSE: the if block would be skipped'}</b>
          <div className="text-sm muted">Move the sliders or change the parts and watch the answer.</div>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Grade ladder: else-if conditions checked top to bottom.
// ---------------------------------------------------------------------------

const RIGHT_ORDER = [
  { cond: 'marks >= 90', grade: 'A' },
  { cond: 'marks >= 75', grade: 'B' },
  { cond: 'marks >= 60', grade: 'C' },
  { cond: 'marks >= 40', grade: 'D' },
];
const WRONG_ORDER = [
  { cond: 'marks >= 40', grade: 'D' },
  { cond: 'marks >= 60', grade: 'C' },
  { cond: 'marks >= 75', grade: 'B' },
  { cond: 'marks >= 90', grade: 'A' },
];

export function GradeLadder() {
  const { award } = useProgress();
  const [marks, setMarks] = useState(78);
  const [wrong, setWrong] = useState(false);
  const [step, setStep] = useState(-1);
  const rungs = wrong ? WRONG_ORDER : RIGHT_ORDER;
  const env = useMemo<Env>(() => ({ marks: mk('int', marks) }), [marks]);
  const results = rungs.map((r) => trace(r.cond, env).value?.v === 1);
  const hit = results.findIndex(Boolean);
  const stopAt = hit < 0 ? rungs.length : hit; // index of else when none
  const done = step >= stopAt;

  useEffect(() => {
    setStep(-1);
    const id = window.setInterval(() => {
      setStep((s) => {
        if (s >= stopAt) {
          window.clearInterval(id);
          return s;
        }
        return s + 1;
      });
    }, 700);
    return () => window.clearInterval(id);
  }, [marks, wrong, stopAt]);

  useEffect(() => {
    if (done && wrong && marks >= 75) award('ladder-wrong', 10, 'Found the wrong-order bug');
  }, [done, wrong, marks, award]);

  const grade = hit < 0 ? 'F' : rungs[hit].grade;
  return (
    <div className="stack-sm" style={{ gap: 14 }}>
      <div className="row" style={{ gap: 24 }}>
        <label className="field" style={{ minWidth: 220 }}>
          marks = {marks}
          <input className="range" id="ladder-marks" type="range" min={0} max={100} value={marks} onChange={(e) => setMarks(Number(e.target.value))} />
        </label>
        <div className="seg">
          <button className={!wrong ? 'on' : ''} onClick={() => setWrong(false)}>
            Right order
          </button>
          <button className={wrong ? 'on' : ''} onClick={() => setWrong(true)}>
            Wrong order
          </button>
        </div>
      </div>
      <div className="ladder-flow">
        {rungs.map((r, i) => {
          const state = done && hit >= 0 && i > hit ? 'skip' : step < i ? '' : i === hit ? 'yes' : 'no';
          return (
            <div key={`${wrong}-${r.cond}`} className={`lrung ${state} ${step === i ? 'checking' : ''}`}>
              <code>{i === 0 ? 'if' : 'else if'} ({r.cond})</code>
              <span className="lrung-res">{state === 'yes' ? '✓ TRUE' : state === 'no' ? '✗ false' : state === 'skip' ? 'never checked' : ''}</span>
              <span className="lrung-out">→ Grade {r.grade}</span>
            </div>
          );
        })}
        <div className={`lrung else ${done && hit < 0 ? 'yes' : done && hit >= 0 ? 'skip' : ''}`}>
          <code>else</code>
          <span className="lrung-res">{done && hit < 0 ? '✓ runs' : done ? 'never reached' : ''}</span>
          <span className="lrung-out">→ Grade F</span>
        </div>
      </div>
      {done && (
        <div className="result-row anim-pop" style={wrong && marks >= 60 ? { background: 'var(--error-50)', borderColor: 'var(--error-100)' } : undefined}>
          <Robot mood={wrong && marks >= 60 ? 'sad' : 'happy'} size={48} />
          <div>
            <div className="result-val">Grade {grade}</div>
            <div className="text-sm">
              {wrong && marks >= 60
                ? `Wrong! ${marks} should be a higher grade, but marks >= 40 was checked first and was already true, so the ladder stopped there. Put the biggest condition at the top.`
                : `Checked ${Math.min(stopAt + 1, rungs.length)} condition${stopAt ? 's' : ''} from the top. The first TRUE one wins and everything below is skipped.`}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Nested if tree: largest of three numbers.
// ---------------------------------------------------------------------------

export function NestedTree() {
  const { award } = useProgress();
  const [a, setA] = useState(7);
  const [b, setB] = useState(12);
  const [c, setC] = useState(9);
  const ab = a > b;
  const second = ab ? a > c : b > c;
  const winner = ab ? (second ? 'a' : 'c') : second ? 'b' : 'c';
  const val = { a, b, c }[winner];
  const touch = () => award('nested-tree', 10, 'Followed a nested if');
  const leaf = (side: 'L' | 'R', yes: boolean, label: string) => {
    const on = (side === 'L') === ab && yes === second;
    return <div className={`tree-leaf ${on ? 'on' : ''}`}>{label}</div>;
  };
  return (
    <div className="stack-sm" style={{ gap: 14 }}>
      <div className="row" style={{ gap: 20 }}>
        {(
          [
            ['a', a, setA],
            ['b', b, setB],
            ['c', c, setC],
          ] as const
        ).map(([n, v, set]) => (
          <label key={n} className="field" style={{ minWidth: 140 }}>
            {n} = {v}
            <input className="range" id={`tree-${n}`} type="range" min={0} max={20} value={v} onChange={(e) => { set(Number(e.target.value)); touch(); }} />
          </label>
        ))}
      </div>
      <div className="tree">
        <div className="tree-q root on">
          <code>if (a &gt; b)</code>
          <span>
            {a} &gt; {b} → <b>{ab ? 'TRUE' : 'FALSE'}</b>
          </span>
        </div>
        <div className="tree-branches">
          <div className={`tree-side ${ab ? 'on' : 'off'}`}>
            <span className="tree-label">TRUE</span>
            <div className={`tree-q ${ab ? 'on' : ''}`}>
              <code>if (a &gt; c)</code>
              {ab && (
                <span>
                  {a} &gt; {c} → <b>{second ? 'TRUE' : 'FALSE'}</b>
                </span>
              )}
            </div>
            <div className="tree-leaves">
              {leaf('L', true, 'a is largest')}
              {leaf('L', false, 'c is largest')}
            </div>
          </div>
          <div className={`tree-side ${!ab ? 'on' : 'off'}`}>
            <span className="tree-label">FALSE (else)</span>
            <div className={`tree-q ${!ab ? 'on' : ''}`}>
              <code>if (b &gt; c)</code>
              {!ab && (
                <span>
                  {b} &gt; {c} → <b>{second ? 'TRUE' : 'FALSE'}</b>
                </span>
              )}
            </div>
            <div className="tree-leaves">
              {leaf('R', true, 'b is largest')}
              {leaf('R', false, 'c is largest')}
            </div>
          </div>
        </div>
      </div>
      <div className="step-caption">
        <Robot mood="happy" size={44} key={`${a}-${b}-${c}`} />
        <span className="anim-fade-up" key={`${a}${b}${c}`}>
          The outer if checks a &gt; b first. Only the inner if on the {ab ? 'TRUE' : 'else'} side is ever checked. Result: <b>{winner}</b> = {val} is the
          largest. (If two are equal, this simple version may pick c.)
        </span>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Switch machine: jumps straight to the matching case.
// ---------------------------------------------------------------------------

const MENU = [
  { n: 1, item: 'Tea', price: 10 },
  { n: 2, item: 'Coffee', price: 15 },
  { n: 3, item: 'Samosa', price: 12 },
  { n: 4, item: 'Juice', price: 25 },
];

export function SwitchMachine() {
  const { award } = useProgress();
  const [choice, setChoice] = useState<number | null>(null);
  const [breaks, setBreaks] = useState(true);
  const [run, setRun] = useState(0);
  const [stage, setStage] = useState(0); // 0 idle, 1 jumped, 2 done
  const start = choice === null ? -1 : MENU.findIndex((m) => m.n === choice);
  const served = start < 0 ? [] : breaks ? [MENU[start]] : MENU.slice(start);

  useEffect(() => {
    if (choice === null) return;
    setStage(1);
    const t = window.setTimeout(() => setStage(2), 900);
    return () => window.clearTimeout(t);
  }, [choice, breaks, run]);

  const press = (n: number) => {
    setChoice(n);
    setRun((r) => r + 1);
    award('switch-machine', 10, 'Used the switch machine');
  };

  return (
    <div className="stack-sm" style={{ gap: 14 }}>
      <div className="row" style={{ gap: 16 }}>
        <div className="keypad">
          {[1, 2, 3, 4, 7].map((n) => (
            <button key={n} className={`key ${choice === n ? 'on' : ''}`} onClick={() => press(n)}>
              {n}
            </button>
          ))}
        </div>
        <div className="seg">
          <button className={breaks ? 'on' : ''} onClick={() => { setBreaks(true); setRun((r) => r + 1); }}>
            With break
          </button>
          <button className={!breaks ? 'on' : ''} onClick={() => { setBreaks(false); setRun((r) => r + 1); }}>
            Without break
          </button>
        </div>
      </div>
      <div className="switch-flow">
        <div className="sw-head">
          <code>switch (choice)</code>
          <span className="sw-val">{choice ?? '?'}</span>
        </div>
        {MENU.map((m, i) => {
          const isStart = i === start && stage >= 1;
          const ran = stage >= 2 && served.includes(m);
          return (
            <div key={m.n} className={`sw-case ${isStart ? 'target' : ''} ${ran ? 'ran' : ''} ${stage >= 2 && !ran ? 'skip' : ''}`}>
              {isStart && <span className="sw-pointer">➜</span>}
              <code>case {m.n}:</code>
              <span>
                printf("{m.item}");
              </span>
              {breaks && <code className="sw-break">break;</code>}
            </div>
          );
        })}
        <div className={`sw-case ${choice !== null && start < 0 && stage >= 1 ? 'target ran' : ''} ${choice !== null && start >= 0 && stage >= 2 ? 'skip' : ''}`}>
          {choice !== null && start < 0 && stage >= 1 && <span className="sw-pointer">➜</span>}
          <code>default:</code>
          <span>printf("Invalid choice");</span>
        </div>
      </div>
      {stage >= 2 && choice !== null && (
        <div className="tray anim-fade-up" key={`${choice}-${breaks}-${run}`}>
          <Robot mood={start < 0 ? 'sad' : !breaks && served.length > 1 ? 'think' : 'happy'} size={48} />
          <div>
            <div className="tray-items">
              {start < 0 ? (
                <span className="tray-item bad">Invalid choice</span>
              ) : (
                served.map((s, k) => (
                  <span key={s.n} className="tray-item anim-drop" style={{ animationDelay: `${k * 200}ms` }}>
                    {s.item}
                  </span>
                ))
              )}
            </div>
            <div className="text-sm">
              {start < 0
                ? `No case ${choice}, so switch jumped to default.`
                : !breaks && served.length > 1
                  ? `Without break, C fell through from case ${choice} and ran every case below it. You got ${served.length} items for one button!`
                  : `switch jumped straight to case ${choice}. It did not check the other cases one by one, and break stopped it.`}
            </div>
          </div>
        </div>
      )}
      {choice === null && <span className="text-sm muted">Press a number on the keypad. Try 7 too.</span>}
    </div>
  );
}

