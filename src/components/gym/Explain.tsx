import { useMemo } from 'react';
import { PlayBar, usePlayer } from '@/components/learn/PlayBar';
import { Robot } from '@/components/learn/Robot';
import type { FigurePuzzle, SeriesPuzzle } from '@/data/gym/types';
import { Figure } from './Figure';

const BOX = 60;
const GAP = 30;
const STEP = BOX + GAP;
const TOP = 70;

/** The series with arcs drawn one by one between the terms, then the answer filled in. */
export function SeriesExplain({ p, autoPlay = true }: { p: SeriesPuzzle; autoPlay?: boolean }) {
  const qi = p.terms.indexOf('?');
  const frames = p.links.length + 2;
  const pl = usePlayer(frames, 1500, undefined, autoPlay);
  const t = pl.t;
  const shown = Math.min(t, p.links.length);
  const cur = t >= 1 && t <= p.links.length ? p.links[t - 1] : null;
  const filled = t === frames - 1 || (cur && cur.to === qi);
  const term = (i: number) => (i === qi ? (filled ? p.answer : '?') : p.terms[i]);
  const hasBottom = p.links.some((l) => l.side === 'bottom');
  const width = p.terms.length * STEP - GAP;
  const height = TOP + BOX + (hasBottom ? 70 : 20);
  const cx = (i: number) => i * STEP + BOX / 2;
  const arc = (a: number, b: number, side: 'top' | 'bottom') => {
    const h = 22 + Math.abs(b - a) * 12;
    if (side === 'top') return `M ${cx(a)} ${TOP - 4} C ${cx(a)} ${TOP - 4 - h}, ${cx(b)} ${TOP - 4 - h}, ${cx(b) - 2} ${TOP - 6}`;
    const y = TOP + BOX + 4;
    return `M ${cx(a)} ${y} C ${cx(a)} ${y + h}, ${cx(b)} ${y + h}, ${cx(b) - 2} ${y + 2}`;
  };
  let say: string;
  if (t === 0) say = 'Look at how each term turns into the next one. Press Play, or step with ⏭.';
  else if (cur) {
    const from = cur.from.map(term).join(' and ');
    say = cur.say ?? (cur.to === qi ? `Use the same rule on the last term: ${from} → ${cur.label} → ${p.answer}.` : `${from} → ${term(cur.to)}: ${cur.label}`);
  } else say = `Answer: ${p.answer}. ${p.rule}`;
  return (
    <div className="gym-explain">
      <PlayBar p={pl} />
      <div className="pa-scroll">
        <div className="gx-stage" style={{ width, height }}>
          <svg width={width} height={height} className="gx-svg" aria-hidden>
            <defs>
              <marker id="gx-h" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                <path d="M0,0 L10,5 L0,10 z" fill="#2970ff" />
              </marker>
              <marker id="gx-hh" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                <path d="M0,0 L10,5 L0,10 z" fill="#f08a24" />
              </marker>
            </defs>
            {p.links.slice(0, shown).map((l, k) => {
              const hot = k === t - 1;
              const side = l.side ?? 'top';
              return l.from.map((a, j) => (
                <path key={`${k}-${j}`} d={arc(a, l.to, side)} className={`gx-arc ${hot ? 'hot' : ''} ${j < l.from.length - 1 ? 'faint' : ''}`} markerEnd={`url(#${hot ? 'gx-hh' : 'gx-h'})`} />
              ));
            })}
          </svg>
          {p.links.slice(0, shown).map((l, k) => {
            const side = l.side ?? 'top';
            const a = l.from[l.from.length - 1];
            const h = 22 + Math.abs(l.to - a) * 12;
            const x = (cx(a) + cx(l.to)) / 2;
            const y = side === 'top' ? TOP - 4 - h * 0.75 - 12 : TOP + BOX + 4 + h * 0.75 - 10;
            return (
              <span key={`lbl-${k}`} className={`gx-label ${k === t - 1 ? 'hot' : ''}`} style={{ left: x, top: y }}>
                {l.label}
              </span>
            );
          })}
          {p.terms.map((_, i) => {
            const hl = cur && (cur.to === i || cur.from.includes(i));
            return (
              <span key={i} className={`gx-term ${i === qi ? (filled ? 'answer' : 'blank') : ''} ${hl ? 'hl' : ''}`} style={{ left: i * STEP, top: TOP, width: BOX, height: BOX }}>
                <span key={term(i)} className="gx-val">
                  {term(i)}
                </span>
              </span>
            );
          })}
        </div>
      </div>
      <div className="viz-caption">
        <Robot mood={t === frames - 1 ? 'celebrate' : 'think'} size={40} />
        <span key={t} className="anim-fade-up">
          {say}
        </span>
      </div>
    </div>
  );
}

export function FigureGrid({ p, filled, hl = [], label, onCell }: { p: FigurePuzzle; filled: boolean; hl?: [number, number][]; label?: string; onCell?: () => void }) {
  const cols = Math.max(...p.grid.map((r) => r.length));
  return (
    <div className="gx-grid" style={{ gridTemplateColumns: `repeat(${cols}, 84px)`, ['--cols' as string]: cols }}>
      {p.grid.map((row, r) =>
        row.map((f, c) => {
          const on = hl.some(([a, b]) => a === r && b === c);
          return (
            <span key={`${r}-${c}`} className={`gx-cell ${f ? '' : filled ? 'answer' : 'blank'} ${on ? 'hl' : ''}`} onClick={!f ? onCell : undefined}>
              {f ? <Figure f={f} /> : filled ? <Figure f={p.options[p.answer]} /> : <b>?</b>}
            </span>
          );
        }),
      )}
      {label && <span className="gx-rowlabel">{label}</span>}
    </div>
  );
}

/** A picture puzzle explained row by row, then the missing picture filled in. */
export function FigureExplain({ p, autoPlay = true }: { p: FigurePuzzle; autoPlay?: boolean }) {
  const frames = p.steps.length + 2;
  const pl = usePlayer(frames, 1800, undefined, autoPlay);
  const t = pl.t;
  const step = t >= 1 && t <= p.steps.length ? p.steps[t - 1] : null;
  const filled = t === frames - 1 || (!!step && step.hl.some(([r, c]) => !p.grid[r][c]));
  const say = useMemo(() => (t === 0 ? 'Look for what changes from one picture to the next. Press Play.' : step ? step.say : `Answer: option ${p.answer + 1}. ${p.rule}`), [t, step, p]);
  return (
    <div className="gym-explain">
      <PlayBar p={pl} />
      <FigureGrid p={p} filled={filled} hl={step?.hl ?? []} label={step?.label} />
      <div className="viz-caption">
        <Robot mood={t === frames - 1 ? 'celebrate' : 'think'} size={40} />
        <span key={t} className="anim-fade-up">
          {say}
        </span>
      </div>
    </div>
  );
}
