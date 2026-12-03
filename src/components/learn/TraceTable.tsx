import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, ChevronRight, Eye, Pause, Play, RotateCcw } from 'lucide-react';
import { CodeBlock } from '@/components/ui/CodeBlock';
import { fmtVal } from '@/lib/cexpr';
import { allIndexes, runProgram, type ProgState, type ProgStep } from '@/lib/cprog';
import { useProgress } from '@/lib/progress';
import { charFace } from './ArrayMem';
import { Confetti, Robot } from './Robot';

export interface TraceRow {
  round: number;
  values: Record<string, string>;
  chain: string;
  yes: boolean;
  out: string;
  checkStep: number;
  /** Watched arrays: their boxes before this round and after it (missing on the final FALSE check). */
  arrays: Record<string, { dims: number[]; before: string[]; after?: string[] }>;
}

/** Every box of a watched array as text, in memory order ('?' for garbage). */
function arrayCells(st: ProgState, name: string): string[] | null {
  const arr = st.arrays?.[name];
  if (!arr) return null;
  return allIndexes(arr.dims).map((ix) => {
    const k = name + ix.map((x) => `[${x}]`).join('');
    if (st.garbage.includes(k)) return '?';
    return arr.type === 'char' ? charFace(st.env[k].v) : fmtVal(st.env[k]);
  });
}

/** For text: cut every row just after its '\0', so "Hi" shows as H i \0, not 20 boxes. */
function trimChars(dims: number[], lists: string[][]): { dims: number[]; lists: string[][] } {
  const cols = dims[dims.length - 1];
  const rows = lists[0].length / cols;
  let width = 1;
  for (const l of lists)
    for (let r = 0; r < rows; r++) {
      const row = l.slice(r * cols, (r + 1) * cols);
      const z = row.indexOf('\\0');
      width = Math.max(width, z < 0 ? Math.min(cols, 8) : z + 1);
    }
  return {
    dims: [...dims.slice(0, -1), width],
    lists: lists.map((l) => Array.from({ length: rows }, (_, r) => l.slice(r * cols, r * cols + width)).flat()),
  };
}

/**
 * Builds a dry-run table from a program: one row per check of the loop on `loopLine`.
 * `post` is for do-while loops, where the body runs before the check.
 */
export function buildTrace(steps: ProgStep[], loopLine: number, watch: string[], post = false): TraceRow[] {
  const checks = steps.map((s, k) => ({ s, k })).filter(({ s }) => s.loop?.line === loopLine);
  return checks.map(({ s, k }, idx) => {
    const val = (name: string) => {
      const st = s.state;
      if (st.strings[name] !== undefined) return `"${st.strings[name]}"`;
      const arr = st.arrays?.[name];
      if (arr) {
        // whole array in one cell: 1D "5 1 4", 2D rows split by |
        const cols = arr.dims[arr.dims.length - 1];
        const cells = allIndexes(arr.dims).map((ix) => {
          const k = name + ix.map((x) => `[${x}]`).join('');
          return st.garbage.includes(k) ? '?' : fmtVal(st.env[k]);
        });
        const rows: string[] = [];
        for (let r = 0; r < cells.length; r += cols) rows.push(cells.slice(r, r + cols).join(' '));
        return rows.join(' | ');
      }
      if (!st.env[name]) return '–';
      return st.garbage.includes(name) ? '?' : fmtVal(st.env[name]);
    };
    // the state before and after this round, for watched arrays
    let beforeState: ProgState = s.state;
    let afterState: ProgState | undefined;
    if (post) {
      afterState = s.state;
      beforeState = idx > 0 ? steps[checks[idx - 1].k].state : (steps.slice(0, k).reverse().find((x) => x.kind === 'jump' && x.note.startsWith('do:'))?.state ?? s.state);
    } else if (s.loop!.yes) {
      afterState = idx + 1 < checks.length ? steps[checks[idx + 1].k].state : endOfLoopStep(steps, k, loopLine).state;
    }
    const arrays: TraceRow['arrays'] = {};
    for (const w of watch) {
      const before = arrayCells(beforeState, w);
      if (!before) continue;
      const after = afterState ? (arrayCells(afterState, w) ?? undefined) : undefined;
      const info = s.state.arrays[w];
      if (info.type === 'char') {
        const t = trimChars(info.dims, after ? [before, after] : [before]);
        arrays[w] = { dims: t.dims, before: t.lists[0], after: t.lists[1] };
      } else arrays[w] = { dims: info.dims, before, after };
    }
    let roundOut: string;
    if (post) {
      // do-while: this round's output was printed BEFORE this check
      let prev = '';
      if (idx > 0) prev = steps[checks[idx - 1].k].out;
      else {
        for (let j = k; j >= 0; j--) if (steps[j].kind === 'jump' && steps[j].note.startsWith('do:')) {
          prev = steps[j].out;
          break;
        }
      }
      roundOut = s.out.slice(prev.length);
    } else {
      const next = idx + 1 < checks.length ? steps[checks[idx + 1].k].out : endOfLoopOut(steps, k, loopLine);
      roundOut = next.slice(s.out.length);
    }
    return {
      round: s.loop!.iter,
      values: Object.fromEntries(watch.map((w) => [w, val(w)])),
      chain: s.loop!.chain,
      yes: s.loop!.yes,
      out: roundOut,
      checkStep: k,
      arrays,
    };
  });
}

/** The last step still inside the loop (the moment it finished). */
function endOfLoopStep(steps: ProgStep[], from: number, loopLine: number) {
  let last = steps[from];
  for (let k = from; k < steps.length; k++) {
    if (!steps[k].rounds.some((r) => r.line === loopLine) && k > from) break;
    last = steps[k];
  }
  return last;
}
const endOfLoopOut = (steps: ProgStep[], from: number, loopLine: number) => endOfLoopStep(steps, from, loopLine).out;

const vis = (s: string) => s.replace(/\n/g, '\\n') || '—';

/** One array in a trace row: its boxes before the round and after it, with changed boxes highlighted. */
function TraceArray({ dims, before, after }: { dims: number[]; before: string[]; after?: string[] }) {
  const cols = dims[dims.length - 1];
  const line = (cells: string[], label: string, compare?: string[], mark?: 'old' | 'chg') => (
    <div className="ta-line">
      <span className="ta-label">{label}</span>
      <div className="ta-cells" style={{ gridTemplateColumns: `repeat(${cols}, minmax(28px, auto))` }}>
        {cells.map((c, i) => (
          <span key={i} className={`ta-cell ${compare && compare[i] !== c ? mark : ''} ${c === '?' ? 'garbage' : ''}`}>
            {c}
          </span>
        ))}
      </div>
    </div>
  );
  if (!after) return <div className="ta">{line(before, 'final')}</div>;
  const same = after.every((c, i) => c === before[i]);
  return (
    <div className="ta">
      {line(before, 'before', after, 'old')}
      {same ? <span className="ta-same">after: no box changed</span> : line(after, 'after', before, 'chg')}
    </div>
  );
}

/**
 * Keeps the trace table no taller than the code beside it: a long table scrolls inside its box
 * instead of stretching the page. Returns refs for the code wrapper and the table box.
 */
function useCappedTable(follow: unknown) {
  const codeRef = useRef<HTMLDivElement>(null);
  const tableRef = useRef<HTMLDivElement>(null);
  const [cap, setCap] = useState(360);
  useEffect(() => {
    const el = codeRef.current;
    if (!el) return;
    const measure = () => setCap(Math.max(300, Math.round(el.getBoundingClientRect().height)));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  // Keep the newest row in view inside the box (without scrolling the page).
  useEffect(() => {
    const box = tableRef.current;
    const row = box?.querySelector('tr.cur-row') as HTMLElement | null;
    if (!box || !row) return;
    const b = box.getBoundingClientRect();
    const r = row.getBoundingClientRect();
    if (r.bottom > b.bottom) box.scrollTop += r.bottom - b.bottom + 8;
    else if (r.top < b.top + 44) box.scrollTop -= b.top + 44 - r.top;
  }, [follow]);
  return { codeRef, tableRef, style: { maxHeight: cap } };
}

/** Fills a dry-run table one round at a time, next to the code. */
export function TraceTable({
  id,
  lines,
  loopLine,
  watch,
  input,
  post = false,
  note,
  maxSteps = 700,
}: {
  id: string;
  lines: string[];
  loopLine: number;
  watch: string[];
  input?: string;
  post?: boolean;
  note?: string;
  maxSteps?: number;
}) {
  const { award } = useProgress();
  const steps = useMemo(() => runProgram(lines, input, maxSteps), [lines, input, maxSteps]);
  const rows = useMemo(() => buildTrace(steps, loopLine, watch, post), [steps, loopLine, watch, post]);
  const [shown, setShown] = useState(0);
  const [playing, setPlaying] = useState(false);
  const done = shown >= rows.length;

  useEffect(() => {
    if (!playing) return;
    if (done) {
      setPlaying(false);
      return;
    }
    const t = window.setTimeout(() => setShown((n) => n + 1), 1100);
    return () => window.clearTimeout(t);
  }, [playing, shown, done]);
  useEffect(() => {
    if (done && rows.length) award(`trace-${id}`, 10, 'Traced a loop');
  }, [done, rows.length, id, award]);

  const cur = shown > 0 ? rows[shown - 1] : null;
  const capped = useCappedTable(shown);
  const finalOut = steps[steps.length - 1]?.out ?? '';

  return (
    <div className="trace-box">
      <div className="trace-grid">
        <div ref={capped.codeRef} style={{ minWidth: 0 }}>
          <CodeBlock lang="c" lines={lines} active={cur ? [loopLine] : []} />
        </div>
        <div className="stack-sm" style={{ gap: 10, minWidth: 0 }}>
          <div className="table-wrap card trace-scroll" ref={capped.tableRef} style={capped.style}>
            <table className="table trace-table">
              <thead>
                <tr>
                  <th>Round</th>
                  {watch.map((w) => (
                    <th key={w}>{rows[0]?.arrays[w] ? `${w} (before → after this round)` : w}</th>
                  ))}
                  <th>Condition</th>
                  <th>{post ? 'Printed before check' : 'Printed this round'}</th>
                </tr>
              </thead>
              <tbody>
                {rows.slice(0, shown).map((r, k) => (
                  <tr key={k} className={`anim-fade-up ${r.yes ? '' : 'stop-row'} ${k === shown - 1 ? 'cur-row' : ''}`}>
                    <td>{r.round}</td>
                    {watch.map((w) => (
                      <td key={w} className="mono-cell">
                        {r.arrays[w] ? <TraceArray {...r.arrays[w]} /> : r.values[w]}
                      </td>
                    ))}
                    <td className="mono-cell">
                      <span className={`cond-pill ${r.yes ? 'yes' : 'no'}`}>{r.yes ? 'TRUE' : 'FALSE'}</span> <span className="muted">{r.chain.split('  →  ').slice(-2).join(' → ')}</span>
                    </td>
                    <td className="mono-cell">{r.yes || post ? vis(r.out) : 'loop ends'}</td>
                  </tr>
                ))}
                {shown === 0 && (
                  <tr>
                    <td colSpan={watch.length + 3} className="muted" style={{ textAlign: 'center' }}>
                      Press "Next round" to fill the first row.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          {done && (
            <div className="result-row anim-pop" style={{ position: 'relative' }}>
              <Confetti count={14} />
              <Robot mood="celebrate" size={44} />
              <div>
                <b>
                  {rows.filter((r) => r.yes).length} round{rows.filter((r) => r.yes).length === 1 ? '' : 's'} ran, then the condition became false.
                </b>
                <div className="text-sm">
                  Full output: <code style={{ whiteSpace: 'pre-wrap' }}>{vis(finalOut)}</code>
                </div>
              </div>
            </div>
          )}
          {note && <span className="text-sm muted">{note}</span>}
        </div>
      </div>
      <div className="row">
        <button className="btn btn-primary btn-sm" onClick={() => { if (done) setShown(0); setPlaying(!playing); }}>
          {playing ? <Pause /> : <Play />} {playing ? 'Pause' : done ? 'Fill again' : 'Fill automatically'}
        </button>
        <button className="btn btn-secondary btn-sm" onClick={() => { setPlaying(false); setShown((n) => Math.min(rows.length, n + 1)); }} disabled={done}>
          Next round <ChevronRight />
        </button>
        <button className="btn btn-ghost btn-sm" onClick={() => { setPlaying(false); setShown(rows.length); }} disabled={done}>
          <Eye /> Show all
        </button>
        <button className="btn btn-ghost btn-sm" onClick={() => { setPlaying(false); setShown(0); }}>
          <RotateCcw /> Clear
        </button>
      </div>
    </div>
  );
}

/** Student fills the dry-run table themselves, then checks it. */
export function TraceQuiz({ id, lines, loopLine, watch, input, task, maxSteps = 700 }: { id: string; lines: string[]; loopLine: number; watch: string[]; input?: string; task: string; maxSteps?: number }) {
  const { award } = useProgress();
  const steps = useMemo(() => runProgram(lines, input, maxSteps), [lines, input, maxSteps]);
  const rows = useMemo(() => buildTrace(steps, loopLine, watch), [steps, loopLine, watch]);
  const [vals, setVals] = useState<Record<string, string>>({});
  const [checked, setChecked] = useState(false);
  const key = (r: number, c: string) => `${r}-${c}`;
  const cellOk = (r: number, c: string) => {
    const want = c === '__cond' ? (rows[r].yes ? 'T' : 'F') : rows[r].values[c];
    const got = (vals[key(r, c)] ?? '').trim().toUpperCase().replace(/^TRUE$/, 'T').replace(/^FALSE$/, 'F').replace(/^1$/, c === '__cond' ? 'T' : '1').replace(/^0$/, c === '__cond' ? 'F' : '0');
    return got === String(want).toUpperCase();
  };
  const all = rows.every((_, r) => [...watch, '__cond'].every((c) => cellOk(r, c)));
  const capped = useCappedTable(null);
  const check = () => {
    setChecked(true);
    if (all) award(`trace-quiz-${id}`, 25, 'Filled a trace table');
  };
  return (
    <div className="trace-box">
      <div className="text-sm">{task}</div>
      <div className="trace-grid">
        <div ref={capped.codeRef} style={{ minWidth: 0 }}>
          <CodeBlock lang="c" lines={lines} />
        </div>
        <div className="table-wrap card trace-scroll" ref={capped.tableRef} style={capped.style}>
          <table className="table trace-table">
            <thead>
              <tr>
                <th>Round</th>
                {watch.map((w) => (
                  <th key={w}>{w}</th>
                ))}
                <th>Condition (T/F)</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r, k) => (
                <tr key={k}>
                  <td>{r.round}</td>
                  {[...watch, '__cond'].map((c) => {
                    const ok = checked ? cellOk(k, c) : null;
                    return (
                      <td key={c}>
                        <input
                          className={`trace-input ${ok === true ? 'ok' : ok === false ? 'bad' : ''}`}
                          id={`tq-${id}-${k}-${c}`}
                          value={vals[key(k, c)] ?? ''}
                          onChange={(e) => {
                            setVals({ ...vals, [key(k, c)]: e.target.value });
                            setChecked(false);
                          }}
                          aria-label={`Round ${r.round} ${c === '__cond' ? 'condition' : c}`}
                          placeholder={c === '__cond' ? 'T/F' : '?'}
                        />
                        {checked && ok === false && <div className="text-xs" style={{ color: 'var(--error-700)' }}>{c === '__cond' ? (r.yes ? 'T' : 'F') : r.values[c]}</div>}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <div className="row">
        <button className="btn btn-primary btn-sm" onClick={check}>
          <Check /> Check my table
        </button>
        {checked && (
          <span className={`text-sm anim-fade-up`} style={{ color: all ? 'var(--success-700)' : 'var(--error-700)', fontWeight: 600 }}>
            {all ? 'Perfect dry run! Every value is right.' : 'Some cells are wrong. The right value is shown under each red cell.'}
          </span>
        )}
      </div>
    </div>
  );
}

/**
 * A call trace for functions: every call (→) and return (←) in order, indented by how deep the
 * call stack is. Fills one row at a time next to the code, like the loop trace table.
 */
export function CallTrace({ id, lines, input, fn, note, maxSteps = 700 }: { id: string; lines: string[]; input?: string; fn?: string; note?: string; maxSteps?: number }) {
  const { award } = useProgress();
  const steps = useMemo(() => runProgram(lines, input, maxSteps), [lines, input, maxSteps]);
  const rows = useMemo(() => steps.filter((s) => s.call && (!fn || s.call.fn === fn)), [steps, fn]);
  const [shown, setShown] = useState(0);
  const [playing, setPlaying] = useState(false);
  const done = shown >= rows.length;
  useEffect(() => {
    if (!playing) return;
    if (done) {
      setPlaying(false);
      return;
    }
    const t = window.setTimeout(() => setShown((n) => n + 1), 900);
    return () => window.clearTimeout(t);
  }, [playing, shown, done]);
  useEffect(() => {
    if (done && rows.length) award(`calltrace-${id}`, 10, 'Traced function calls');
  }, [done, rows.length, id, award]);
  const cur = shown > 0 ? rows[shown - 1] : null;
  const capped = useCappedTable(shown);
  const maxDepth = Math.max(1, ...rows.slice(0, shown).map((r) => r.call!.depth));
  const calls = rows.filter((r) => r.call!.type === 'call').length;
  return (
    <div className="trace-box">
      <div className="trace-grid">
        <div ref={capped.codeRef} style={{ minWidth: 0 }}>
          <CodeBlock lang="c" lines={lines} active={cur ? [cur.line] : []} />
        </div>
        <div className="stack-sm" style={{ gap: 10, minWidth: 0 }}>
          <div className="table-wrap card trace-scroll" ref={capped.tableRef} style={capped.style}>
            <table className="table trace-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>What happens (indent = depth of the call stack)</th>
                  <th>Stack size</th>
                </tr>
              </thead>
              <tbody>
                {rows.slice(0, shown).map((r, k) => {
                  const c = r.call!;
                  return (
                    <tr key={k} className={`anim-fade-up ${k === shown - 1 ? 'cur-row' : ''}`}>
                      <td>{k + 1}</td>
                      <td className="mono-cell">
                        <span className="ct-line" style={{ paddingLeft: (c.depth - 1) * 22 }}>
                          {c.type === 'call' ? (
                            <>
                              <span className="ct-arrow call">→</span> call <b>{c.fn}({c.args})</b>
                            </>
                          ) : (
                            <>
                              <span className="ct-arrow ret">←</span> <b>{c.fn}({c.args})</b> {c.value !== undefined ? <>returns <span className="ct-val">{c.value}</span></> : 'finishes'}
                            </>
                          )}
                        </span>
                      </td>
                      <td>
                        <span className="ct-depth">
                          {Array.from({ length: maxDepth }, (_, d) => (
                            <i key={d} className={d < (c.type === 'call' ? c.depth : c.depth - 1) + 1 ? 'on' : ''} />
                          ))}
                        </span>
                      </td>
                    </tr>
                  );
                })}
                {shown === 0 && (
                  <tr>
                    <td colSpan={3} className="muted" style={{ textAlign: 'center' }}>
                      Press "Next step" to see the first call.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          {done && rows.length > 0 && (
            <div className="result-row anim-pop" style={{ position: 'relative' }}>
              <Confetti count={14} />
              <Robot mood="celebrate" size={44} />
              <div>
                <b>
                  {calls} call{calls === 1 ? '' : 's'} in total. Every call that started also finished, in reverse order.
                </b>
              </div>
            </div>
          )}
          {note && <span className="text-sm muted">{note}</span>}
        </div>
      </div>
      <div className="row">
        <button className="btn btn-primary btn-sm" onClick={() => { if (done) setShown(0); setPlaying(!playing); }}>
          {playing ? <Pause /> : <Play />} {playing ? 'Pause' : done ? 'Play again' : 'Play the calls'}
        </button>
        <button className="btn btn-secondary btn-sm" onClick={() => { setPlaying(false); setShown((n) => Math.min(rows.length, n + 1)); }} disabled={done}>
          Next step <ChevronRight />
        </button>
        <button className="btn btn-ghost btn-sm" onClick={() => { setPlaying(false); setShown(rows.length); }} disabled={done}>
          <Eye /> Show all
        </button>
        <button className="btn btn-ghost btn-sm" onClick={() => { setPlaying(false); setShown(0); }}>
          <RotateCcw /> Clear
        </button>
      </div>
    </div>
  );
}
