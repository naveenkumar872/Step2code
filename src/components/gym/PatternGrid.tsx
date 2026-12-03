import { PlayBar, usePlayer } from '@/components/learn/PlayBar';
import { Robot } from '@/components/learn/Robot';
import { CodePanel } from '@/components/learn/MemScene';
import type { PatternSpec, RelFrame, ThinkPuzzle } from '@/data/gym/types';

export const cellKey = (r: number, c: number) => `${r}-${c}`;

/** Cells of row r that are printed, and how many blanks come before the first one. */
export function rowInfo(spec: PatternSpec, r: number) {
  const vals = Array.from({ length: spec.cols }, (_, k) => spec.cell(r, k + 1));
  const filled = vals.filter(Boolean);
  const lead = vals.findIndex(Boolean);
  return { vals, filled, spaces: lead < 0 ? spec.cols : lead };
}

const show = (v: string) => (v === '*' ? '★' : v);

/**
 * The pattern on a grid with row (i) and column (j) numbers.
 * rows: how many rows to show. In draw mode, rows after `fixed` are empty clickable cells.
 */
export function PatternGrid({
  spec,
  rows,
  fixed = rows,
  picked,
  onToggle,
  bad,
  focus,
  spaceRow,
  hotRow,
  rel,
}: {
  spec: PatternSpec;
  rows: number;
  fixed?: number;
  picked?: Set<string>;
  onToggle?: (k: string) => void;
  bad?: Set<string>;
  focus?: [number, number];
  /** a row whose leading spaces are being placed (shown as dots) */
  spaceRow?: number;
  hotRow?: number;
  /** a "why" step: arrows between cells and highlighted cells */
  rel?: RelFrame;
}) {
  const size = spec.cols > 9 ? 34 : 40;
  const nRows = Math.max(rows, fixed);
  const G = 4;
  const cx = (c: number) => 34 + G + (c - 1) * (size + G) + size / 2;
  const cy = (r: number) => 22 + G + (r - 1) * (size + G) + size / 2;
  const relCells = new Set((rel?.cells ?? []).map(([r, c]) => cellKey(r, c)));
  // during a "why" step, everything not involved fades so the arrows are easy to read
  const involved = new Set([...relCells, ...(rel?.arcs ?? []).flatMap((a) => [cellKey(...a.from), cellKey(...a.to)])]);
  const W = 34 + spec.cols * (size + G);
  const H = 22 + nRows * (size + G);
  return (
    <div className="pa-scroll pg-wrap">
      {rel?.tag && (
        <span key={rel.tag} className="pg-tag">
          {rel.tag}
        </span>
      )}
      <div className="pg" style={{ gridTemplateColumns: `34px repeat(${spec.cols}, ${size}px)`, gridTemplateRows: `22px repeat(${nRows}, ${size}px)`, paddingTop: rel?.arcs?.length ? 30 : 0 }}>
        {rel?.arcs && (
          <svg className="pg-arcs" width={W} height={H + 30} style={{ top: 0 }} aria-hidden>
            <defs>
              <marker id="pg-h" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                <path d="M0,0 L10,5 L0,10 z" fill="#f08a24" />
              </marker>
            </defs>
            {rel.arcs.map((a, k) => {
              const [r1, c1] = a.from;
              const [r2, c2] = a.to;
              const x1 = cx(c1);
              const x2 = cx(c2);
              const y1 = cy(r1) + 30;
              const y2 = cy(r2) + 30;
              const d =
                r1 === r2
                  ? `M ${x1} ${y1 - size / 2 + 2} Q ${(x1 + x2) / 2} ${y1 - size / 2 - 26} ${x2} ${y2 - size / 2 + 2}`
                  : `M ${x1} ${y1 + size / 2 - 4} Q ${(x1 + x2) / 2 + 14} ${(y1 + y2) / 2} ${x2} ${y2 - size / 2 + 4}`;
              return <path key={k} d={d} className="pg-arc" style={{ animationDelay: `${k * 0.12}s` }} markerEnd="url(#pg-h)" />;
            })}
          </svg>
        )}
        {rel?.arcs?.map((a, k) => {
          const [r1, c1] = a.from;
          const [r2, c2] = a.to;
          const x = (cx(c1) + cx(c2)) / 2 + (r1 === r2 ? 0 : 14);
          const y = r1 === r2 ? cy(r1) + 30 - size / 2 - 26 : (cy(r1) + cy(r2)) / 2 + 30 - 10;
          return (
            <span key={`l${k}`} className="pg-arc-label" style={{ left: x, top: y - 10, animationDelay: `${k * 0.12}s` }}>
              {a.label}
            </span>
          );
        })}
        <span className="pg-corner">i \ j</span>
        {Array.from({ length: spec.cols }, (_, k) => (
          <span key={`h${k}`} className="pg-head">
            {k + 1}
          </span>
        ))}
        {Array.from({ length: Math.max(rows, fixed) }, (_, ri) => {
          const r = ri + 1;
          const drawing = r > fixed;
          const info = rowInfo(spec, r);
          return [
            <span key={`r${r}`} className={`pg-head row ${hotRow === r ? 'hot' : ''}`}>
              {r}
            </span>,
            ...info.vals.map((v, ci) => {
              const c = ci + 1;
              const k = cellKey(r, c);
              const isFocus = focus && focus[0] === r && focus[1] === c;
              if (drawing) {
                if (r > rows) return <span key={k} className="pg-cell hidden" style={{ height: size }} />;
                const on = picked?.has(k);
                return (
                  <button key={k} className={`pg-cell draw ${on ? 'on' : ''} ${bad?.has(k) ? 'bad' : ''}`} style={{ height: size }} onClick={() => onToggle?.(k)} aria-label={`row ${r} column ${c}`}>
                    {on ? '★' : ''}
                  </button>
                );
              }
              const sp = spaceRow === r && c <= info.spaces;
              const val = spaceRow === r ? '' : v;
              return (
                <span key={k} className={`pg-cell ${val ? 'full' : ''} ${isFocus ? 'focus' : ''} ${sp ? 'space' : ''} ${hotRow === r && val ? 'hot' : ''} ${relCells.has(k) ? 'rel' : ''} ${rel && !involved.has(k) ? 'faded' : ''} ${rel?.arcs && involved.has(k) && !relCells.has(k) ? 'end' : ''}`} style={{ height: size }}>
                  {sp ? '·' : val ? <span className="pg-v">{show(val)}</span> : ''}
                </span>
              );
            }),
          ];
        })}
      </div>
    </div>
  );
}

const COL_NAME = { spaces: 'spaces', stars: 'printed', count: 'how many', first: 'first', last: 'last' } as const;

/**
 * Builds the pattern row by row: leading spaces, then the printed cells, while a table of
 * "row i → spaces / stars" grows and the matching C line lights up.
 */
export function PatternExplain({ spec, focus, rule }: { spec: PatternSpec; focus?: [number, number]; rule: string }) {
  // frames: intro, then for each row (an optional "spaces" frame) + a "cells" frame, then the end
  const frames: { r: number; phase: 'intro' | 'space' | 'cell' | 'rel' | 'end'; k?: number }[] = [{ r: 0, phase: 'intro' }];
  for (let r = 1; r <= spec.rows; r++) {
    if (spec.lit.space !== undefined && rowInfo(spec, r).spaces > 0) frames.push({ r, phase: 'space' });
    frames.push({ r, phase: 'cell' });
  }
  (spec.relations ?? []).forEach((_, k) => frames.push({ r: spec.rows, phase: 'rel', k }));
  frames.push({ r: spec.rows, phase: 'end' });
  const pl = usePlayer(frames.length, 1300, undefined, true);
  const f = frames[pl.t];
  const done = f.phase === 'cell' || f.phase === 'end' || f.phase === 'rel' ? f.r : f.r - 1;
  const line = f.phase === 'space' ? spec.lit.space! : f.phase === 'cell' || f.phase === 'rel' ? spec.lit.cell : -1;
  const rel = f.phase === 'rel' ? spec.relations![f.k!] : undefined;
  const info = f.r > 0 ? rowInfo(spec, f.r) : null;
  const say =
    f.phase === 'intro'
      ? 'Watch the pattern being built one row at a time. The table on the right collects the numbers we need for the loops.'
      : f.phase === 'space'
        ? `Row ${f.r}: first print ${info!.spaces} space${info!.spaces === 1 ? '' : 's'} (the dots).`
        : f.phase === 'cell'
          ? spec.rowSay?.(f.r) ?? `Row ${f.r}: ${info!.filled.length} printed.`
          : rel
            ? rel.say
          : focus
            ? `${rule} The cell at row ${focus[0]}, column ${focus[1]} is ${show(spec.cell(focus[0], focus[1]))}.`
            : rule;
  const value = (r: number, col: (typeof spec.table)[number]) => {
    const x = rowInfo(spec, r);
    if (col === 'spaces') return String(x.spaces);
    if (col === 'stars' || col === 'count') return String(x.filled.length);
    if (col === 'first') return show(x.filled[0] ?? '');
    return show(x.filled[x.filled.length - 1] ?? '');
  };
  return (
    <div className="gym-explain">
      <PlayBar p={pl} label="Step" />
      <div className="pg-layout">
        <PatternGrid spec={spec} rows={f.phase === 'space' ? f.r : done} fixed={f.phase === 'space' ? f.r : done} spaceRow={f.phase === 'space' ? f.r : undefined} hotRow={f.phase === 'cell' ? f.r : undefined} focus={f.phase === 'end' ? focus : undefined} rel={rel} />
        <table className="pg-table">
          <thead>
            <tr>
              <th>row i</th>
              {spec.table.map((c) => (
                <th key={c}>{COL_NAME[c]}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: Math.max(0, f.phase === 'space' ? f.r - 1 : done) }, (_, k) => (
              <tr key={k} className={k + 1 === f.r && f.phase === 'cell' ? 'hot' : ''}>
                <td>{k + 1}</td>
                {spec.table.map((c) => (
                  <td key={c}>{value(k + 1, c)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        <CodePanel code={spec.code} line={line} />
      </div>
      <div className="viz-caption">
        <Robot mood={f.phase === 'end' ? 'celebrate' : 'think'} size={40} />
        <span key={pl.t} className="anim-fade-up">
          {say}
        </span>
      </div>
    </div>
  );
}

/** A strategy walkthrough: a table that grows step by step, then the answer. */
export function ThinkExplain({ p }: { p: ThinkPuzzle }) {
  const pl = usePlayer(p.frames.length, 2200, undefined, true);
  const f = p.frames[pl.t];
  return (
    <div className="gym-explain">
      <PlayBar p={pl} label="Step" />
      <div className="tk-stage">
        <span className="tk-strategy">Strategy: {p.strategy}</span>
        {f.head && f.rows && (
          <table className="pg-table tk-table">
            <thead>
              <tr>
                {f.head.map((h) => (
                  <th key={h}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {f.rows.map((row, k) => (
                <tr key={k} className={`${k === f.hl ? 'hot' : ''} ${k === f.rows!.length - 1 ? 'new' : ''}`}>
                  {row.map((c, j) => (
                    <td key={j}>{c}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {f.big && (
          <span key={f.big} className="tk-big">
            {f.big}
          </span>
        )}
      </div>
      <div className="viz-caption">
        <Robot mood={f.big ? 'celebrate' : 'think'} size={40} />
        <span key={pl.t} className="anim-fade-up">
          {f.say}
        </span>
      </div>
    </div>
  );
}
