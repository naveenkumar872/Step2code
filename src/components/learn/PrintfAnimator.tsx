import { useEffect, useState } from 'react';
import { Play, RotateCcw } from 'lucide-react';
import { formatPrintf, type CValue } from '@/lib/cprintf';
import { Robot } from './Robot';

const SPEC = /%[-+ 0#]*\d*(?:\.\d+)?(?:hh|h|ll|l|L)?[diufFeEgGxXocs]/g;
const COLORS = ['var(--brand-600)', 'var(--success-600)', 'var(--warning-500)', '#7a5af8', '#f04438'];

interface Arg {
  name: string;
  value: CValue;
}

type Seg = { kind: 'text'; text: string } | { kind: 'spec'; text: string; index: number };

function split(format: string): Seg[] {
  const segs: Seg[] = [];
  let last = 0;
  let index = 0;
  let m: RegExpExecArray | null;
  SPEC.lastIndex = 0;
  while ((m = SPEC.exec(format))) {
    if (m.index > last) segs.push({ kind: 'text', text: format.slice(last, m.index) });
    segs.push({ kind: 'spec', text: m[0], index: index++ });
    last = m.index + m[0].length;
  }
  if (last < format.length) segs.push({ kind: 'text', text: format.slice(last) });
  return segs;
}

const visible = (s: string) => s.replace(/\n/g, '\\n').replace(/\t/g, '\\t');

/**
 * Shows printf filling each format specifier with its value, one at a time.
 * `format` is the real (unescaped) format string.
 */
export function PrintfAnimator({ format, args }: { format: string; args: Arg[] }) {
  const segs = split(format);
  const specCount = segs.filter((s) => s.kind === 'spec').length;
  // step: -1 = not started, 0..specCount-1 = filling that spec, specCount = done
  const [step, setStep] = useState(-1);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!playing) return;
    if (step >= specCount) {
      setPlaying(false);
      return;
    }
    const t = window.setTimeout(() => setStep((s) => s + 1), step < 0 ? 200 : 1100);
    return () => window.clearTimeout(t);
  }, [playing, step, specCount]);

  const fill = (seg: Extract<Seg, { kind: 'spec' }>) => formatPrintf(seg.text, [args[seg.index].value]).output;

  // Output so far: text up to and including filled specs.
  let out = '';
  for (const seg of segs) {
    if (seg.kind === 'text') out += seg.text;
    else if (seg.index < step || step >= specCount) out += fill(seg);
    else break;
  }
  if (step < 0) out = '';

  return (
    <div className="card">
      <div className="card-body" style={{ gap: 14 }}>
        <div className="fill-line">
          <span className="tok-f" style={{ color: 'var(--gray-500)' }}>
            printf(
          </span>
          "
          {segs.map((seg, i) =>
            seg.kind === 'text' ? (
              <span key={i}>{visible(seg.text)}</span>
            ) : (
              <span
                key={i}
                className={`slot-chip ${seg.index < step || step >= specCount ? 'filled' : ''} ${seg.index === step ? 'traveling' : ''}`}
                style={{
                  background: seg.index < step || step >= specCount ? 'var(--gray-100)' : COLORS[seg.index % COLORS.length],
                  color: seg.index < step || step >= specCount ? 'var(--gray-900)' : '#fff',
                  outline: seg.index < step || step >= specCount ? `2px solid ${COLORS[seg.index % COLORS.length]}` : 'none',
                }}
              >
                {seg.index < step || step >= specCount ? fill(seg) : seg.text}
              </span>
            ),
          )}
          "
          {args.map((a, i) => (
            <span key={a.name}>
              ,{' '}
              <span
                className={`slot-chip ${i === step ? 'traveling' : ''}`}
                style={{ background: COLORS[i % COLORS.length], opacity: i < step || step >= specCount ? 0.35 : 1 }}
              >
                {a.name}
              </span>
            </span>
          ))}
          );
        </div>
        <div className="row" style={{ gap: 12, flexWrap: 'nowrap', alignItems: 'center' }}>
          <Robot mood={step < 0 ? 'idle' : step >= specCount ? 'happy' : 'work'} size={40} />
          <span className="text-sm muted anim-fade-up" key={step}>
            {step < 0
              ? 'Press Play to watch printf fill each placeholder.'
              : step >= specCount
                ? 'Done. Every placeholder was replaced by its value, in order.'
                : `Placeholder ${step + 1}: ${segs.find((s) => s.kind === 'spec' && s.index === step)?.text} takes the value of ${args[step].name}.`}
          </span>
        </div>
        <div className="out-screen">
          {out}
          <span className="cursor" aria-hidden />
        </div>
        <div className="row">
          <button
            className="btn btn-primary btn-sm"
            onClick={() => {
              setStep(-1);
              setPlaying(true);
            }}
            disabled={playing}
          >
            {step >= specCount ? <RotateCcw /> : <Play />} {step >= specCount ? 'Replay' : 'Play'}
          </button>
        </div>
      </div>
    </div>
  );
}

/** An output screen that types its text out character by character. */
export function TypeOut({ text, speed = 35 }: { text: string; speed?: number }) {
  const [n, setN] = useState(0);
  const [run, setRun] = useState(0);
  useEffect(() => {
    setN(0);
    const id = window.setInterval(() => {
      setN((k) => {
        if (k >= text.length) {
          window.clearInterval(id);
          return k;
        }
        return k + 1;
      });
    }, speed);
    return () => window.clearInterval(id);
  }, [text, speed, run]);
  return (
    <div className="stack-sm" style={{ gap: 6 }}>
      <div className="out-screen" style={{ tabSize: 8 }}>
        {text.slice(0, n)}
        <span className="cursor" aria-hidden />
      </div>
      <button className="btn btn-ghost btn-sm" style={{ width: 'fit-content' }} onClick={() => setRun((r) => r + 1)}>
        <Play /> Run again
      </button>
    </div>
  );
}
