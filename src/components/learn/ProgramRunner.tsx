import { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, FastForward, Pause, Play, RotateCcw } from 'lucide-react';
import { CodeBlock } from '@/components/ui/CodeBlock';
import { fmtVal } from '@/lib/cexpr';
import { runProgram, type ProgState, type ProgStep } from '@/lib/cprog';
import { useProgress } from '@/lib/progress';
import { ArrayMem, keysInNote } from './ArrayMem';
import { Robot, type RobotMood } from './Robot';

type FrameLike = Pick<ProgState, 'order' | 'env' | 'garbage' | 'arrays' | 'strings'>;

/** The memory boxes of one function (or of a whole simple program). */
function Vars({ frame, changed, reading, only, empty = 'No variables yet. They appear here when they are created.' }: { frame?: FrameLike; changed: string[]; reading: string[]; only?: string[]; empty?: string }) {
  const names = only ?? frame?.order ?? [];
  if (!frame || names.length === 0) return <span className="text-sm muted">{empty}</span>;
  return (
    <div className="op-vars runner-mem">
      {names.map((name) => {
        const arr = frame.arrays?.[name];
        if (arr) return <ArrayMem key={name} name={name} info={arr} env={frame.env} garbage={frame.garbage} changed={changed} reading={reading} />;
        const isText = frame.strings[name] !== undefined;
        const v = frame.env[name];
        if (!v && !isText) return null;
        const garbage = frame.garbage.includes(name);
        const ch = changed.includes(name);
        return (
          <div key={name} className={`op-var ${ch ? 'changed' : ''}`}>
            <span className="op-var-type">{isText ? 'char[]' : v.type}</span>
            <span className={`op-var-val ${garbage ? 'garbage-shimmer' : ch ? 'anim-drop' : ''}`} key={`${name}-${isText ? frame.strings[name] : v.v}-${garbage}`} style={garbage ? { color: 'var(--error-600)', fontSize: 'var(--text-sm)' } : undefined}>
              {isText ? `"${frame.strings[name]}"` : garbage ? 'garbage' : fmtVal(v)}
            </span>
            <span className="op-var-name">{name}</span>
          </div>
        );
      })}
    </div>
  );
}

/** Memory as a call stack: globals, then one card per function that is running or waiting (newest on top). */
function StackView({ state, changed, reading, lines }: { state: ProgState; changed: string[]; reading: string[]; lines: string[] }) {
  const frames = state.frames ?? [];
  const globals = state.globals ?? [];
  // where each global's current value lives (a local with the same name hides it)
  const globalFrame = (g: string): FrameLike => {
    if (!state.order.includes(g)) return state;
    for (let k = frames.length - 1; k >= 0; k--) if (!frames[k].order.includes(g)) return frames[k];
    return state;
  };
  if (!state.fn) {
    // still creating the global variables, before main starts
    return (
      <div className="stack-cards">
        <div className="frame-card global">
          <div className="frame-head">
            <b>Global variables</b>
            <span className="frame-badge">outside every function</span>
          </div>
          <Vars frame={state} changed={changed} reading={reading} empty="No globals yet." />
        </div>
      </div>
    );
  }
  const all = [
    ...frames.map((f) => ({ label: f.label, frame: f as FrameLike, waitLine: f.line, running: false, depth: 0, hidden: 0 })),
    { label: state.label ?? `${state.fn}()`, frame: state as FrameLike, waitLine: -1, running: true, depth: 0, hidden: 0 },
  ].reverse();
  // very deep stacks (recursion): show the top 4, a summary, and the bottom 2
  const shown = all.length > 8 ? [...all.slice(0, 4), { ...all[4], hidden: all.length - 6 }, ...all.slice(-2)] : all;
  return (
    <div className="stack-cards">
      {globals.length > 0 && (
        <div className="frame-card global">
          <div className="frame-head">
            <b>Global variables</b>
            <span className="frame-badge">every function can use these</span>
          </div>
          <div className="op-vars runner-mem">
            {globals.map((g) => (
              <Vars key={g} frame={globalFrame(g)} only={[g]} changed={changed} reading={reading} />
            ))}
          </div>
        </div>
      )}
      <span className="text-xs muted">Call stack (newest call on top)</span>
      {shown.map((f, k) =>
        f.hidden ? (
          <div key={`more-${k}`} className="frame-card waiting frame-more">
            ⋮ {f.hidden} more waiting calls ⋮
          </div>
        ) : (
        <div key={`${k}-${f.label}`} className={`frame-card ${f.running ? 'running' : 'waiting'} ${k === 0 && shown.length > 1 ? 'anim-drop' : ''}`}>
          <div className="frame-head">
            <code>{f.label}</code>
            <span className={`frame-badge ${f.running ? 'on' : ''}`}>{f.running ? 'running' : `waiting at line ${f.waitLine + 1}`}</span>
          </div>
          <Vars
            frame={f.frame}
            changed={f.running ? changed : []}
            reading={f.running ? reading : []}
            empty={f.running ? 'No boxes yet.' : 'No boxes.'}
            only={f.frame.order.filter((n) => !(globals.includes(n) && !f.frame.order.includes(n)))}
          />
          {!f.running && <span className="frame-wait text-xs muted">paused on: {lines[f.waitLine]?.trim()}</span>}
        </div>
        ),
      )}
    </div>
  );
}

const MOOD: Record<ProgStep['kind'], RobotMood> = { start: 'wave', decl: 'work', print: 'talk', scan: 'think', calc: 'work', end: 'celebrate', error: 'sad', check: 'think', jump: 'work' };

/**
 * A complete C program that runs one line at a time:
 * the current line lights up, memory boxes fill in, and the output appears.
 */
export function ProgramRunner({
  id,
  file,
  lines,
  input: initialInput,
  goal,
  inputPresets,
  maxSteps = 700,
}: {
  id: string;
  file: string;
  lines: string[];
  input?: string;
  goal?: string;
  /** When given, the student can change what the user types. */
  inputPresets?: { label: string; value: string }[];
  /** Allow longer programs (e.g. sorting) before the infinite-loop guard stops them. */
  maxSteps?: number;
}) {
  const { award } = useProgress();
  const [input, setInput] = useState(initialInput);
  const steps = useMemo(() => runProgram(lines, input, maxSteps), [lines, input, maxSteps]);
  const [i, setI] = useState(-1);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState<'slow' | 'normal' | 'fast'>(lines.some((l) => /(for|while|do)/.test(l)) ? 'normal' : 'slow');
  const delay = speed === 'slow' ? 1500 : speed === 'normal' ? 800 : 280;
  const s = i >= 0 ? steps[i] : null;
  const last = steps.length - 1;

  useEffect(() => {
    if (!playing) return;
    if (i >= last) {
      setPlaying(false);
      return;
    }
    const t = window.setTimeout(() => setI((n) => n + 1), i < 0 ? 100 : delay);
    return () => window.clearTimeout(t);
  }, [playing, i, last, delay]);

  useEffect(() => {
    if (i === last && last > 0) award(`program-${id}`, 15, 'Ran a complete C program');
  }, [i, last, id, award]);

  const execLines = new Set(steps.map((x) => x.line));
  const state = s?.state;

  return (
    <div className="runner">
      {goal && (
        <div className="runner-goal">
          <span className="badge badge-brand">Program</span>
          <span>{goal}</span>
        </div>
      )}
      <div className="runner-grid">
        <div className="stack-sm" style={{ gap: 6 }}>
          <CodeBlock
            lang="c"
            title={file}
            lines={lines}
            active={s ? [s.line] : []}
            skipped={s?.skipped ?? []}
            dimmed={s ? lines.map((_, k) => k).filter((k) => k > s.line && execLines.has(k) && !s.skipped.includes(k)) : []}
          />
          {s && s.skipped.length > 0 && <span className="text-xs muted">Crossed-out lines were skipped: their condition was false.</span>}
        </div>
        <div className="stack-sm" style={{ gap: 10 }}>
          <span className="label">Memory</span>
          {state?.showStack ? (
            <StackView state={state} changed={s?.changed ?? []} reading={s ? keysInNote(s.note, state.env) : []} lines={lines} />
          ) : (
            <Vars frame={state} changed={s?.changed ?? []} reading={s ? keysInNote(s.note, state?.env ?? {}) : []} />
          )}
          {inputPresets && (
            <div className="stack-sm" style={{ gap: 6 }}>
              <span className="label">Try different input</span>
              <div className="presets">
                {inputPresets.map((p) => (
                  <button
                    key={p.label}
                    onClick={() => {
                      setInput(p.value);
                      setPlaying(false);
                      setI(-1);
                    }}
                    style={p.value === input ? { borderColor: 'var(--brand-600)', color: 'var(--brand-700)' } : undefined}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>
          )}
          {input !== undefined && (
            <>
              <span className="label">Keyboard input (what the user will type)</span>
              <div className="buffer-tiles">
                {(s ? s.input : input).split('').map((c, k) => (
                  <span key={k} className={`tile ${/\s/.test(c) ? 'ws' : ''}`}>
                    {c === '\n' ? '⏎' : c === ' ' ? '·' : c}
                  </span>
                ))}
                {s && !s.input && <span className="empty-buffer">(all input read)</span>}
              </div>
            </>
          )}
          <span className="label">Output</span>
          <div className="out-screen" style={{ minHeight: 90 }}>
            <span style={{ color: 'var(--code-muted)' }}>{`$ ./${file.replace(/\.c$/, '')}\n`}</span>
            {s?.out}
            {(!s || s.kind !== 'end') && <span className="cursor" aria-hidden />}
          </div>
        </div>
      </div>
      <div className="step-caption" aria-live="polite">
        <Robot mood={s ? MOOD[s.kind] : 'wave'} size={48} key={`robot-${i}`} />
        <span className="badge badge-brand">{s ? `Line ${s.line + 1}` : 'Ready'}</span>
        {s?.rounds.filter((r) => r.iter > 0).map((r, k) => (
          <span key={`${r.line}-${k}`} className="badge badge-warning round-chip" title={`Loop on line ${r.line + 1}`}>
            {s.rounds.length > 1 ? (k === 0 ? 'Outer' : 'Inner') + ' round' : 'Round'} {r.iter}
          </span>
        ))}
        <span className="anim-fade-up" key={`note-${i}`}>
          {s ? s.note : 'Press Run to watch the whole program, or go one line at a time with Next line.'}
        </span>
      </div>
      <div className="row">
        <button
          className="btn btn-primary btn-sm"
          onClick={() => {
            if (i >= last) setI(-1);
            setPlaying(!playing);
          }}
        >
          {playing ? <Pause /> : <Play />} {playing ? 'Pause' : i >= last ? 'Run again' : 'Run'}
        </button>
        <button className="btn btn-secondary btn-sm" onClick={() => { setPlaying(false); setI(Math.max(-1, i - 1)); }} disabled={i < 0}>
          <ChevronLeft /> Back
        </button>
        <button className="btn btn-secondary btn-sm" onClick={() => { setPlaying(false); setI(Math.min(last, i + 1)); }} disabled={i >= last}>
          Next line <ChevronRight />
        </button>
        <button className="btn btn-ghost btn-sm" onClick={() => { setPlaying(false); setI(last); }} disabled={i >= last}>
          <FastForward /> Skip to end
        </button>
        <button className="btn btn-ghost btn-sm" onClick={() => { setPlaying(false); setI(-1); }}>
          <RotateCcw /> Reset
        </button>
        <div className="seg speed-seg" aria-label="Speed">
          {(['slow', 'normal', 'fast'] as const).map((sp) => (
            <button key={sp} className={speed === sp ? 'on' : ''} onClick={() => setSpeed(sp)}>
              {sp === 'slow' ? 'Slow' : sp === 'normal' ? 'Normal' : 'Fast'}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
