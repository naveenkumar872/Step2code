import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { mixOrder } from '@/lib/utils';
import { ArrowLeft, ArrowRight, Check, CircleCheck, Code2, Eye, Flag, Gauge, HelpCircle, ListChecks, Pause, Play, RotateCcw, Target, XCircle } from 'lucide-react';
import { useProgress } from '@/lib/progress';
import { CodePanel, SceneStage, type SFrame } from './MemScene';
import { usePlayer } from './PlayBar';
import { Robot } from './Robot';

// ===========================================================================
// The DSA lesson frame (Module 10 onwards). Every lesson follows the same six parts:
//   1 Problem · 2 Watch · 3 Predict · 4 How fast · 5 Code it · 6 Recap
// A sticky bar shows where the student is; each part is a normal lesson section.
// ===========================================================================

export const DSA_PARTS = [
  { id: 'problem', label: 'Problem', icon: Target },
  { id: 'watch', label: 'Watch', icon: Eye },
  { id: 'predict', label: 'Predict', icon: HelpCircle },
  { id: 'fast', label: 'How fast', icon: Gauge },
  { id: 'code', label: 'Code it', icon: Code2 },
  { id: 'recap', label: 'Recap', icon: Flag },
] as const;
export type PartId = (typeof DSA_PARTS)[number]['id'];

/** The sticky "Problem · Watch · Predict · How fast · Code it · Recap" bar. */
export function DsaProgress() {
  const [active, setActive] = useState<PartId>('problem');
  const [seen, setSeen] = useState<Set<PartId>>(new Set(['problem']));
  useEffect(() => {
    const els = DSA_PARTS.map((p) => document.getElementById(`part-${p.id}`)).filter(Boolean) as HTMLElement[];
    if (!els.length) return;
    const io = new IntersectionObserver(
      (entries) => {
        // the part whose top is closest above the middle of the screen is "here"
        const visible = entries.filter((e) => e.isIntersecting).map((e) => e.target.id.replace('part-', '') as PartId);
        if (visible.length) {
          setActive(visible[0]);
          setSeen((s) => new Set([...s, ...visible]));
        }
      },
      { rootMargin: '-35% 0px -55% 0px' },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
  const go = (id: PartId) => document.getElementById(`part-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  const idx = DSA_PARTS.findIndex((p) => p.id === active);
  return (
    <nav className="dsa-progress" aria-label="Lesson parts">
      {DSA_PARTS.map((p, i) => (
        <button key={p.id} type="button" className={`dsa-part ${p.id === active ? 'on' : ''} ${i < idx || (seen.has(p.id) && p.id !== active) ? 'done' : ''}`} onClick={() => go(p.id)} aria-current={p.id === active ? 'step' : undefined}>
          <span className="dsa-part-num">{i < idx ? <Check /> : i + 1}</span>
          <span className="dsa-part-label">{p.label}</span>
        </button>
      ))}
    </nav>
  );
}

/** One of the six parts: a lesson section with a numbered heading. */
export function Part({ id, title, children }: { id: PartId; title: string; children: ReactNode }) {
  const i = DSA_PARTS.findIndex((p) => p.id === id);
  const P = DSA_PARTS[i];
  return (
    <section className="lesson-section dsa-section" id={`part-${id}`}>
      <span className="overline dsa-eyebrow">
        <P.icon /> Part {i + 1} of 6 · {P.label}
      </span>
      <h2>{title}</h2>
      <div className="lesson-body">{children}</div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Part 1: the problem
// ---------------------------------------------------------------------------

/** A list drawn small, e.g. 12 → 20 → 27 → NULL. */
export function MiniList({ values, tone, circular }: { values: (number | string)[]; tone?: 'in' | 'out'; circular?: boolean }) {
  return (
    <span className={`mini-list ${tone ?? ''}`}>
      {values.map((v, k) => (
        <span key={k} className="mini-node-wrap">
          <span className="mini-node">{v}</span>
          <span className="mini-arrow">→</span>
        </span>
      ))}
      <span className="mini-null">{circular ? `back to ${values[0]}` : 'NULL'}</span>
    </span>
  );
}

export function ProblemCard({ title, children, input, output, why, tag = 'Interview favourite' }: { title: string; children: ReactNode; input: ReactNode; output: ReactNode; why: ReactNode; tag?: string }) {
  return (
    <div className="dsa-problem">
      <div className="dsa-problem-head">
        <Robot mood="think" size={54} />
        <div>
          <span className="dsa-tag">{tag}</span>
          <b className="dsa-problem-title">{title}</b>
          <div className="dsa-problem-text">{children}</div>
        </div>
      </div>
      <div className="dsa-io">
        <div>
          <span className="dsa-io-label">Input</span>
          {input}
        </div>
        <ArrowRight className="dsa-io-arrow" aria-hidden />
        <div>
          <span className="dsa-io-label">Output</span>
          {output}
        </div>
      </div>
      <p className="dsa-why">
        <Target /> <span>{why}</span>
      </p>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Part 2: Watch. A stepper: the picture, a step panel with a named Next button, and the C code with the running line lit.
// ---------------------------------------------------------------------------

export interface Ask {
  q: ReactNode;
  options: string[];
  answer: number;
  explain: ReactNode;
}
export interface DStep extends SFrame {
  /** Short name of this step: shown as the panel title and on the previous step's Next button. */
  title: string;
  kind?: 'problem' | 'step' | 'check' | 'rewrite' | 'done';
  /** A quick question: the student answers before moving on. */
  ask?: Ask;
}

const KIND_LABEL: Record<NonNullable<DStep['kind']>, string> = { problem: 'Problem', step: 'Step', check: 'Check', rewrite: 'Pointer change', done: 'Done' };

function AskBox({ ask, onRight }: { ask: Ask; onRight: () => void }) {
  const [pick, setPick] = useState<number | null>(null);
  const [order] = useState(() => mixOrder(ask.options));
  const right = pick === ask.answer;
  return (
    <div className="dsa-ask">
      <b className="dsa-ask-q">
        <HelpCircle /> {ask.q}
      </b>
      <div className="dsa-ask-opts">
        {order.map((k) => ask.options[k]).map((o, j) => {
          const k = order[j];
          return (
          <button
            key={k}
            type="button"
            className={`dsa-opt ${pick === k ? (right ? 'right' : 'wrong') : ''}`}
            disabled={right}
            onClick={() => {
              setPick(k);
              if (k === ask.answer) onRight();
            }}
          >
            {pick === k && (right ? <CircleCheck /> : <XCircle />)}
            <code>{o}</code>
          </button>
          );
        })}
      </div>
      {pick !== null && <p className={`dsa-ask-fb ${right ? 'ok' : 'bad'}`}>{right ? ask.explain : 'Not quite. Look at the picture again and try another answer.'}</p>}
    </div>
  );
}

/** Shrinks the picture to fit the space (phones, narrow windows) instead of scrolling sideways. */
function FitStage({ width, height, children }: { width: number; height: number; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // shrink to fit, but never below a readable size: on a phone the picture can then be swiped sideways
    const ro = new ResizeObserver(([e]) => setScale(Math.max(0.6, Math.min(1, (e.contentRect.width - 8) / width))));
    ro.observe(el);
    return () => ro.disconnect();
  }, [width]);
  return (
    <div className="dsa-stage" ref={ref}>
      <div className="dsa-fit" style={{ width: width * scale, height: height * scale }}>
        <div style={{ width, height, transform: `scale(${scale})`, transformOrigin: 'top left' }}>{children}</div>
      </div>
    </div>
  );
}

/** Two or more stepper examples behind tabs (e.g. "Find the middle" / "Find a loop"). */
export function StepperChooser({ id, examples, width, height }: { id: string; examples: { name: string; code: string[]; steps: DStep[] }[]; width?: number; height?: number }) {
  const [k, setK] = useState(0);
  return (
    <div className="dsa-chooser">
      <div className="seg dsa-tabs" role="tablist">
        {examples.map((e, i) => (
          <button key={e.name} type="button" role="tab" aria-selected={k === i} className={k === i ? 'on' : ''} onClick={() => setK(i)}>
            {e.name}
          </button>
        ))}
      </div>
      <DsaStepper key={k} id={`${id}-${k}`} code={examples[k].code} steps={examples[k].steps} width={width} height={height} />
    </div>
  );
}

export function DsaStepper({ id, code, steps, width = 900, height = 420, ms = 2200, legend }: { id: string; code: string[]; steps: DStep[]; width?: number; height?: number; ms?: number; legend?: ReactNode }) {
  const { award } = useProgress();
  const p = usePlayer(steps.length, ms, () => award(`scene-${id}`, 5, 'Watched a DSA animation'));
  const [answered, setAnswered] = useState<Set<number>>(new Set());
  // crop the picture to what the steps actually use (no big empty bands)
  const box = useMemo(() => {
    let top = Infinity;
    let bottom = 0;
    let right = 0;
    for (const st of steps) {
      for (const b of st.boxes) {
        top = Math.min(top, b.y - (b.name ? 18 : 0));
        bottom = Math.max(bottom, b.y + (b.h ?? 40) + (b.addr ? 18 : 0));
        right = Math.max(right, b.x + (b.w ?? 64));
      }
      for (const t of st.texts ?? []) {
        top = Math.min(top, t.y - 4);
        bottom = Math.max(bottom, t.y + 24);
        right = Math.max(right, t.x + t.text.length * 8.5);
      }
      for (const g of st.groups ?? []) {
        top = Math.min(top, g.y - 4);
        bottom = Math.max(bottom, g.y + g.h + 20);
        right = Math.max(right, g.x + g.w);
      }
      // an arrow that goes round underneath needs room below the nodes
      if ((st.arrows ?? []).some((a) => a.via === 'bottom')) bottom += 50;
    }
    if (!isFinite(top)) return { top: 0, h: height, w: width };
    const t = Math.max(0, top - 12);
    return { top: t, h: Math.min(height, bottom - t + 16), w: Math.max(Math.min(width, right + 24), 320) };
  }, [steps, width, height]);
  const s = steps[p.t];
  const locked = !!s.ask && !answered.has(p.t);
  const next = steps[p.t + 1];

  // auto-play stops at a question so the student can answer it
  useEffect(() => {
    if (p.playing && locked) p.pause();
  }, [p.t, p.playing, locked]); // eslint-disable-line react-hooks/exhaustive-deps

  const kind = s.kind ?? (p.t === 0 ? 'problem' : p.t === steps.length - 1 ? 'done' : 'step');
  return (
    <div className="dsa-stepper scene viz">
      <div className="dsa-main">
        <FitStage width={box.w} height={box.h}>
          <div style={{ marginTop: -box.top }}>
            <SceneStage f={s} width={box.w} height={box.h + box.top} />
          </div>
        </FitStage>
        <aside className="dsa-panel" aria-live="polite">
          <div className="dsa-panel-top">
            <span className="dsa-stepnum">
              Step {p.t + 1} / {steps.length}
            </span>
            <span className={`dsa-kind k-${kind}`}>{KIND_LABEL[kind]}</span>
          </div>
          <div className="dsa-panel-body" key={p.t}>
            <h3 className="dsa-step-title">{s.title}</h3>
            <div className="dsa-say">
              <Robot mood={s.mood ?? 'talk'} size={34} />
              <div>{s.say}</div>
            </div>
            {s.ask && <AskBox key={p.t} ask={s.ask} onRight={() => setAnswered((a) => new Set([...a, p.t]))} />}
          </div>
          <div className="dsa-dots" aria-hidden>
            {steps.map((_, k) => (
              <span key={k} className={k === p.t ? 'on' : k < p.t ? 'done' : ''} />
            ))}
          </div>
          <div className="dsa-nav">
            <button type="button" className="btn btn-ghost btn-sm" onClick={p.prev} disabled={p.t === 0}>
              <ArrowLeft /> Back
            </button>
            {next ? (
              <button type="button" className="btn btn-primary btn-sm dsa-next" onClick={p.next} disabled={locked} title={locked ? 'Answer the question first' : undefined}>
                <span>{locked ? 'Answer to continue' : `Next: ${next.title}`}</span> <ArrowRight />
              </button>
            ) : (
              <button type="button" className="btn btn-secondary btn-sm dsa-next" onClick={p.reset}>
                <RotateCcw /> Watch again
              </button>
            )}
          </div>
          <div className="dsa-play">
            <button type="button" className="pb-btn" onClick={p.reset} title="Back to the start" aria-label="Reset">
              <RotateCcw />
            </button>
            <button type="button" className={`pb-btn pb-main ${p.playing ? 'on' : ''}`} onClick={p.toggle} disabled={locked && !p.playing} aria-label={p.playing ? 'Pause' : 'Play'}>
              {p.playing ? <Pause /> : <Play />}
              <span>{p.playing ? 'Pause' : 'Auto-play'}</span>
            </button>
            <div className="seg pb-speed" title="Speed">
              {[0.5, 1, 2].map((v) => (
                <button key={v} type="button" className={p.speed === v ? 'on' : ''} onClick={() => p.setSpeed(v)}>
                  {v === 0.5 ? 'Slow' : v === 1 ? '1×' : 'Fast'}
                </button>
              ))}
            </div>
          </div>
        </aside>
      </div>
      <div className="dsa-codewrap">
        <span className="dsa-code-label">
          <Code2 /> The C code · the lit line is running now
        </span>
        <CodePanel code={code} line={s.line} />
        {s.out !== undefined && (
          <div className="out-screen ms-out">
            <span style={{ color: 'var(--code-muted)' }}>output: </span>
            {s.out}
          </div>
        )}
      </div>
      {legend && <div className="sx-legend">{legend}</div>}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Part 6: recap
// ---------------------------------------------------------------------------

export function Recap({ points, next }: { points: ReactNode[]; next?: ReactNode }) {
  return (
    <div className="dsa-recap">
      <div className="dsa-recap-head">
        <Robot mood="celebrate" size={48} />
        <b>Remember these {points.length} things</b>
      </div>
      <ol>
        {points.map((p, k) => (
          <li key={k}>
            <ListChecks /> <span>{p}</span>
          </li>
        ))}
      </ol>
      {next && <p className="dsa-recap-next">{next}</p>}
    </div>
  );
}
