import { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, FastForward, Pause, Play, RotateCcw } from 'lucide-react';
import { useProgress } from '@/lib/progress';
import { runMem, type MStep } from '@/lib/cmem';
import { CodeBlock } from '@/components/ui/CodeBlock';
import { MemoryView } from './MemoryView';
import { Robot, type RobotMood } from './Robot';

const MOOD: Record<MStep['kind'], RobotMood> = { start: 'wave', decl: 'work', print: 'talk', scan: 'think', calc: 'work', end: 'celebrate', error: 'sad', check: 'think', jump: 'work' };

/**
 * A C program with pointers / structs / malloc that runs one line at a time.
 * Memory shows the stack frames and the heap, with arrows for every pointer.
 */
export function MemRunner({
  id,
  file,
  lines,
  input: initialInput,
  goal,
  inputPresets,
  maxSteps = 1500,
}: {
  id: string;
  file: string;
  lines: string[];
  input?: string;
  goal?: string;
  inputPresets?: { label: string; value: string }[];
  maxSteps?: number;
}) {
  const { award } = useProgress();
  const [input, setInput] = useState(initialInput);
  const steps = useMemo(() => runMem(lines, input ?? '', maxSteps), [lines, input, maxSteps]);
  const [i, setI] = useState(-1);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState<'slow' | 'normal' | 'fast'>('slow');
  const delay = speed === 'slow' ? 1700 : speed === 'normal' ? 900 : 320;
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

  return (
    <div className="runner mem-runner">
      {goal && (
        <div className="runner-goal">
          <span className="badge badge-brand">Program</span>
          <span>{goal}</span>
        </div>
      )}
      <div className="runner-grid mem-grid">
        <div className="stack-sm" style={{ gap: 6 }}>
          <CodeBlock lang="c" title={file} lines={lines} active={s ? [s.line] : []} skipped={[]} dimmed={s ? lines.map((_, k) => k).filter((k) => k > s.line && execLines.has(k)) : []} />
        </div>
        <div className="stack-sm" style={{ gap: 10, minWidth: 0 }}>
          <span className="label">Memory</span>
          <MemoryView mem={s ? s.mem : { globals: [], frames: [], heap: [] }} changed={s?.changed ?? []} />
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
              <span className="label">Keyboard input</span>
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
          <div className="out-screen" style={{ minHeight: 70 }}>
            <span style={{ color: 'var(--code-muted)' }}>{`$ ./${file.replace(/\.c$/, '')}\n`}</span>
            {s?.out}
            {(!s || s.kind !== 'end') && <span className="cursor" aria-hidden />}
          </div>
        </div>
      </div>
      <div className={`step-caption ${s?.kind === 'error' ? 'is-error' : ''}`} aria-live="polite">
        <Robot mood={s ? MOOD[s.kind] : 'wave'} size={48} key={`robot-${i}`} />
        <span className="badge badge-brand">{s ? `Line ${s.line + 1}` : 'Ready'}</span>
        <span className="anim-fade-up" key={`note-${i}`}>
          {s ? s.note : 'Press Run to watch the program, or go one line at a time with Next line. Arrows show where each pointer points.'}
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
