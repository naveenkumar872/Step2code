import { useMemo, useState } from 'react';
import { useProgress } from '@/lib/progress';
import { CodeBlock } from '@/components/ui/CodeBlock';
import { PlayBar, usePlayer } from './PlayBar';
import { Robot } from './Robot';

/**
 * Big-O in two easy parts.
 * Part 1 (BigOWatch): real items on cards, ONE kind of code at a time. Every step is something you can
 *   see happen (a jump, a visit, a cut, a compare), with a step counter and the code line lit.
 * Part 2 (BigODoubling): the step counts side by side when n doubles: same, +1, ×2, ×4.
 */

const MARKS = [42, 17, 88, 35, 61, 9, 74, 50];
const SORTED = [9, 17, 35, 42, 50, 61, 74, 88];
const log2 = (n: number) => Math.round(Math.log2(n));

type ModeId = 'o1' | 'olog' | 'on' | 'on2';

interface WFrame {
  /** card being worked on */
  hot?: number;
  /** cards already handled */
  done?: number[];
  /** cards thrown away (halving) */
  gone?: number[];
  /** for loop-in-a-loop: rows of the compare table that are finished, and the row being filled */
  rowsDone?: number;
  row?: number;
  count: number;
  line: number;
  say: string;
}

interface Mode {
  id: ModeId;
  name: string;
  tab: string;
  code: string[];
  values: (n: number) => number[];
  frames: (n: number) => WFrame[];
  summary: (n: number) => string;
  tone: string;
}

const range = (k: number) => Array.from({ length: k }, (_, i) => i);

const MODES: Mode[] = [
  {
    id: 'o1',
    name: 'O(1)',
    tab: 'O(1): jump',
    tone: 'green',
    code: ['x = a[2];      // jump straight to box 2'],
    values: (n) => MARKS.slice(0, n),
    frames: (n) => [
      { count: 0, line: -1, say: `We have ${n} marks. We want the mark in box 2.` },
      { hot: 2, count: 1, line: 0, say: `a[2] jumps straight to box 2: ${MARKS[2]}. Just 1 step. With ${n} boxes or 4,000 boxes, it is still 1 step.` },
    ],
    summary: () => '1 step, whatever n is',
  },
  {
    id: 'olog',
    name: 'O(log n)',
    tab: 'O(log n): cut in half',
    tone: 'blue',
    code: ['while (left > 1)', '    left = left / 2;   // throw half away'],
    values: (n) => SORTED.slice(0, n),
    frames: (n) => {
      const f: WFrame[] = [{ count: 0, line: -1, say: `${n} sorted marks. Like binary search, every step throws away HALF of what is left.` }];
      let size = n;
      let k = 0;
      while (size > 1) {
        size = size / 2;
        k++;
        f.push({ hot: size - 1, gone: range(n).filter((i) => i >= size), count: k, line: 1, say: `Cut ${k}: ${size * 2} → ${size} left. The grey half is never looked at again.` });
      }
      f.push({ done: [0], gone: range(n).filter((i) => i >= 1), count: k, line: -1, say: `Only ${k} cuts for ${n} items. Double the items and you need just ONE more cut.` });
      return f;
    },
    summary: (n) => `${log2(n)} steps for ${n} items`,
  },
  {
    id: 'on',
    name: 'O(n)',
    tab: 'O(n): visit each',
    tone: 'yellow',
    code: ['for (int i = 0; i < n; i++)', '    total = total + a[i];'],
    values: (n) => MARKS.slice(0, n),
    frames: (n) => {
      const f: WFrame[] = [{ count: 0, line: -1, say: `Add up all ${n} marks. A loop has to visit every box once.` }];
      let total = 0;
      for (let i = 0; i < n; i++) {
        total += MARKS[i];
        f.push({ hot: i, done: range(i), count: i + 1, line: 1, say: `i = ${i}: add a[${i}] = ${MARKS[i]} (total ${total}). Step ${i + 1}.` });
      }
      f.push({ done: range(n), count: n, line: -1, say: `${n} items took ${n} steps. Double the items and the steps double too.` });
      return f;
    },
    summary: (n) => `${n} steps for ${n} items`,
  },
  {
    id: 'on2',
    name: 'O(n²)',
    tab: 'O(n²): compare every pair',
    tone: 'red',
    code: ['for (int i = 0; i < n; i++)', '    for (int j = 0; j < n; j++)', '        compare(a[i], a[j]);'],
    values: (n) => MARKS.slice(0, n),
    frames: (n) => {
      const f: WFrame[] = [{ count: 0, line: -1, rowsDone: 0, say: `Compare every mark with every mark (like checking for duplicates). Each square in the table is one compare.` }];
      for (let i = 0; i < n; i++) {
        f.push({ hot: i, rowsDone: i, row: i, count: (i + 1) * n, line: 2, say: `i = ${i}: compare a[${i}] = ${MARKS[i]} with all ${n} marks → ${n} more steps (total ${(i + 1) * n}).` });
      }
      f.push({ rowsDone: n, count: n * n, line: -1, say: `${n} × ${n} = ${n * n} steps. A loop inside a loop: double the items and the steps become 4 times bigger!` });
      return f;
    },
    summary: (n) => `${n * n} steps for ${n} items`,
  },
];

function Cards({ values, f, tone }: { values: number[]; f: WFrame; tone: string }) {
  return (
    <div className="bw-cards">
      {values.map((v, i) => {
        const cls = f.gone?.includes(i) ? 'gone' : f.hot === i ? 'hot' : f.done?.includes(i) ? 'done' : '';
        return (
          <div key={i} className={`bw-card t-${tone} ${cls}`}>
            <small>a[{i}]</small>
            <b>{v}</b>
            {f.hot === i && <span className="bw-arrow">▲</span>}
          </div>
        );
      })}
    </div>
  );
}

function CompareTable({ values, f }: { values: number[]; f: WFrame }) {
  const n = values.length;
  return (
    <div className="bw-table-wrap">
      <table className="bw-table" aria-label="compare table: one square per compare">
        <thead>
          <tr>
            <th className="bw-corner">i \ j</th>
            {values.map((v, j) => (
              <th key={j}>{v}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {range(n).map((i) => {
            const filled = i < (f.rowsDone ?? 0) || i === f.row;
            return (
              <tr key={i} className={i === f.row ? 'cur' : ''}>
                <th>{values[i]}</th>
                {range(n).map((j) => (
                  <td key={j} className={filled ? (i === f.row ? 'new' : 'on') : ''} style={i === f.row ? { animationDelay: `${j * 60}ms` } : undefined}>
                    {filled ? '✓' : ''}
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function WatchRun({ mode, n }: { mode: Mode; n: number }) {
  const { award } = useProgress();
  const frames = useMemo(() => mode.frames(n), [mode, n]);
  const values = useMemo(() => mode.values(n), [mode, n]);
  const p = usePlayer(frames.length, mode.id === 'on2' ? 1500 : 1300, () => award(`bigo-watch-${mode.id}`, 3, `Watched ${mode.name}`));
  const f = frames[p.t];
  const end = p.t === frames.length - 1;
  return (
    <>
      <PlayBar p={p} label="Step" />
      <div className="bw-stage">
        <div className="bw-left">
          <Cards values={values} f={f} tone={mode.tone} />
          {mode.id === 'on2' && <CompareTable values={values} f={f} />}
        </div>
        <div className="bw-side">
          <CodeBlock lang="c" lines={mode.code} active={f.line >= 0 ? [f.line] : []} />
          <div className={`bw-counter t-${mode.tone} ${end ? 'end' : ''}`}>
            <small>steps so far</small>
            <b key={f.count}>{f.count}</b>
            <small>
              n = {n} items · {mode.name}
            </small>
          </div>
        </div>
      </div>
      <div className="viz-caption">
        <Robot mood={end ? (mode.id === 'on2' ? 'sad' : 'celebrate') : 'think'} size={40} />
        <span>{f.say}</span>
      </div>
    </>
  );
}

/** Part 1: one kind of code at a time, on real items. */
export function BigOWatch() {
  const [mode, setMode] = useState<ModeId>('on');
  const [n, setN] = useState(8);
  const m = MODES.find((x) => x.id === mode)!;
  return (
    <div className="scene viz bw">
      <div className="bw-top">
        <div className="seg bw-tabs" role="tablist" aria-label="Kind of code">
          {MODES.map((x) => (
            <button key={x.id} role="tab" aria-selected={mode === x.id} className={mode === x.id ? 'on' : ''} onClick={() => setMode(x.id)}>
              {x.tab}
            </button>
          ))}
        </div>
        <div className="seg" aria-label="Number of items">
          {[4, 8].map((k) => (
            <button key={k} className={n === k ? 'on' : ''} onClick={() => setN(k)}>
              n = {k}
            </button>
          ))}
        </div>
      </div>
      <WatchRun key={`${mode}-${n}`} mode={m} n={n} />
      <p className="bw-tip text-sm muted">
        Try the same code with <b>n = 4</b> and then <b>n = 8</b>: does the step count stay the same, go up by one, double, or get 4 times bigger?
      </p>
    </div>
  );
}

const DN = [4, 8, 16, 32];
const DROWS = [
  { name: 'O(1)', f: () => 1, chip: 'same', tone: 'green', ex: 'a[i]' },
  { name: 'O(log n)', f: (n: number) => log2(n), chip: '+1', tone: 'blue', ex: 'binary search' },
  { name: 'O(n)', f: (n: number) => n, chip: '×2', tone: 'yellow', ex: 'one loop' },
  { name: 'O(n²)', f: (n: number) => n * n, chip: '×4', tone: 'red', ex: 'loop in a loop' },
];

/** Part 2: what happens to the step count when n doubles. */
export function BigODoubling() {
  const { award } = useProgress();
  const p = usePlayer(DN.length, 2200, () => award('dsa-growth', 5, 'Compared growth rates'));
  const [big, setBig] = useState(false);
  const shown = p.t;
  const n = DN[shown];
  const prev = DN[shown - 1];
  return (
    <div className="scene viz bd">
      <PlayBar p={p} label="n doubles" />
      <div className="bd-table-wrap">
        <table className="bd-table">
          <thead>
            <tr>
              <th>code</th>
              {DN.map((k, c) => (
                <th key={k} className={c === shown ? 'cur' : c > shown ? 'hide' : ''}>
                  n = {k}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {DROWS.map((r) => (
              <tr key={r.name}>
                <th>
                  <b className={`bd-name t-${r.tone}`}>{r.name}</b>
                  <small>{r.ex}</small>
                </th>
                {DN.map((k, c) => (
                  <td key={k} className={c === shown ? 'cur' : c > shown ? 'hide' : ''}>
                    {c <= shown && (
                      <>
                        <b key={`${r.name}-${k}-${c === shown}`}>{r.f(k).toLocaleString()}</b>
                        {c > 0 && <span className={`bd-chip t-${r.tone}`}>{r.chip}</span>}
                      </>
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="viz-caption">
        <Robot mood={shown === 0 ? 'think' : 'talk'} size={40} />
        <span>
          {shown === 0 ? (
            <>Start with n = 4 items. Press Play: each step DOUBLES n. Watch what happens to each row.</>
          ) : (
            <>
              n went from {prev} to {n}. O(1) stayed <b>1</b>. O(log n) went up by just <b>one</b> ({log2(prev)} → {log2(n)}). O(n) <b>doubled</b> ({prev} → {n}). O(n²) became <b>4 times</b> bigger ({prev * prev} → {n * n}).
            </>
          )}
        </span>
      </div>
      <div className="bo-big">
        <button type="button" className="btn btn-secondary btn-sm" onClick={() => setBig((b) => !b)} aria-expanded={big}>
          {big ? 'Hide' : 'What if n = 1,000,000?'}
        </button>
        {big && (
          <div className="bo-big-table">
            <p className="text-sm muted">A computer that does about 1 million steps per second, with 1,000,000 items:</p>
            {[
              ['O(1)', '1 step', 'instant', 'green'],
              ['O(log n)', '20 steps', 'instant', 'blue'],
              ['O(n)', '1,000,000 steps', 'about 1 second', 'yellow'],
              ['O(n log n)', '20,000,000 steps', 'about 20 seconds', 'orange'],
              ['O(n²)', '1,000,000,000,000 steps', 'about 11 DAYS', 'red'],
            ].map(([name, steps, time, tone]) => (
              <div key={name} className="bo-big-row">
                <b className={`bd-name t-${tone}`}>{name}</b>
                <span>{steps}</span>
                <b className={tone === 'red' ? 'bad' : ''}>{time}</b>
              </div>
            ))}
            <p className="text-sm">For big n, how the steps GROW matters far more than how fast the computer is.</p>
          </div>
        )}
      </div>
    </div>
  );
}
