import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { useProgress } from '@/lib/progress';
import { Controls, Slider, useRounds } from './LoopScenes';
import { Confetti, Robot } from './Robot';

// ---------------------------------------------------------------------------
// Shared pieces
// ---------------------------------------------------------------------------

type CellState = 'reading' | 'changed' | 'done' | 'oob' | 'dim' | 'garbage' | '';

/** A row of array boxes with indexes under them and optional pointer tags (i, j, max…). */
export function BoxRow({
  vals,
  name = 'a',
  state = {},
  ptrs = {},
  extra,
  top,
}: {
  vals: (number | string | null)[];
  name?: string;
  state?: Record<number, CellState>;
  ptrs?: Record<number, string>;
  extra?: ReactNode;
  top?: (k: number) => ReactNode;
}) {
  return (
    <div className="as-row" aria-label={`array ${name}`}>
      {vals.map((v, k) => (
        <div key={k} className="as-col">
          {top && <span className="as-top">{top(k)}</span>}
          <span className={`am-cell ${state[k] ?? ''}`}>
            <span className="am-val" key={`${k}-${v}`}>
              {v === null ? '?' : v}
            </span>
          </span>
          <span className="as-idx">
            {name}[{k}]
          </span>
          <span className="as-ptr">{ptrs[k] ?? ''}</span>
        </div>
      ))}
      {extra}
    </div>
  );
}

function Say({ mood, children }: { mood: 'happy' | 'think' | 'sad' | 'talk' | 'work' | 'celebrate'; children: ReactNode }) {
  return (
    <div className="row" style={{ gap: 10, flexWrap: 'nowrap', alignItems: 'center' }}>
      <Robot mood={mood} size={40} />
      <span className="text-sm">{children}</span>
    </div>
  );
}

function Seg<T extends string | number>({ value, options, onChange, label }: { value: T; options: T[]; onChange: (v: T) => void; label?: (v: T) => string }) {
  return (
    <div className="seg">
      {options.map((o) => (
        <button key={String(o)} className={value === o ? 'on' : ''} onClick={() => onChange(o)}>
          {label ? label(o) : String(o)}
        </button>
      ))}
    </div>
  );
}

// ---------------------------------------------------------------------------
// 1. Why arrays: 60 variables vs one array
// ---------------------------------------------------------------------------

export function LockerScene() {
  const { award } = useProgress();
  const [n, setN] = useState(5);
  const [useArr, setUseArr] = useState(false);
  const marks = [72, 45, 88, 61, 93, 57, 79, 66];
  useEffect(() => {
    if (useArr) award('arr-locker', 5, 'Saw why arrays exist');
  }, [useArr, award]);
  return (
    <div className="scene">
      <div className="scene-controls">
        <Slider id="as-ln" label="students" value={n} min={3} max={8} onChange={setN} />
        <Seg value={useArr ? 'array' : 'separate'} options={['separate', 'array']} onChange={(v) => setUseArr(v === 'array')} label={(v) => (v === 'array' ? 'One array' : 'Separate variables')} />
      </div>
      {!useArr ? (
        <>
          <div className="as-scatter">
            {Array.from({ length: n }, (_, k) => (
              <span key={k} className="as-loose" style={{ transform: `rotate(${(k % 3) - 1}deg) translateY(${(k % 2) * 6}px)` }}>
                <b>{marks[k]}</b>
                <small>m{k + 1}</small>
              </span>
            ))}
          </div>
          <div className="mini-code" style={{ justifySelf: 'center', fontSize: 13 }}>
            {`int ${Array.from({ length: n }, (_, k) => `m${k + 1}`).join(', ')};\n${Array.from({ length: Math.min(n, 3) }, (_, k) => `scanf("%d", &m${k + 1});`).join('\n')}${n > 3 ? `\n… ${n - 3} more scanf lines` : ''}`}
          </div>
          <Say mood="sad">
            {n} students = {n} names and {n} scanf lines. For 60 students that's 60 of each, and you can't use a loop because every name is different!
          </Say>
        </>
      ) : (
        <>
          <BoxRow vals={marks.slice(0, n)} name="marks" />
          <div className="mini-code" style={{ justifySelf: 'center', fontSize: 13 }}>{`int marks[${n}];\nfor (i = 0; i < ${n}; i++)\n    scanf("%d", &marks[i]);`}</div>
          <Say mood="happy">One name, numbered boxes, one loop. For 60 students, just change {n} to 60. Same 3 lines!</Say>
        </>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// 2. Index picker (with out-of-bounds)
// ---------------------------------------------------------------------------

export function IndexScene() {
  const { award } = useProgress();
  const vals = [45, 72, 38, 91, 60];
  const [i, setI] = useState(2);
  const oob = i < 0 || i >= vals.length;
  useEffect(() => {
    if (oob) award('arr-oob', 5, 'Found out-of-bounds');
  }, [oob, award]);
  const state: Record<number, CellState> = oob ? {} : { [i]: 'reading' };
  return (
    <div className="scene">
      <div className="scene-controls">
        <span className="text-sm">
          Pick the index i in <code>marks[i]</code>:
        </span>
        <Seg value={i} options={[-1, 0, 1, 2, 3, 4, 5, 6]} onChange={setI} />
      </div>
      <BoxRow
        vals={vals}
        name="marks"
        state={state}
        ptrs={oob ? {} : { [i]: '▲ i' }}
        extra={
          oob && i > 0 ? (
            <div className="as-col">
              <span className="am-cell oob">
                <span className="am-val">??</span>
              </span>
              <span className="as-idx">marks[{i}]</span>
              <span className="as-ptr">▲ i</span>
            </div>
          ) : undefined
        }
      />
      {oob ? (
        <Say mood="sad">
          <b>marks[{i}] is OUT OF BOUNDS.</b> This array has 5 boxes: marks[0] to marks[4]. C will NOT stop you. It reads whatever memory is there, or
          crashes. Keep 0 ≤ i ≤ 4.
        </Say>
      ) : (
        <Say mood="happy">
          <b>
            marks[{i}] = {vals[i]}
          </b>
          . Index {i} means "{i} box{i === 1 ? '' : 'es'} after the first one", so it's the {['1st', '2nd', '3rd', '4th', '5th'][i]} box.
        </Say>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// 3. Arrays in memory: addresses side by side
// ---------------------------------------------------------------------------

export function MemoryScene() {
  const { award } = useProgress();
  const [type, setType] = useState<'char' | 'int' | 'double'>('int');
  const [i, setI] = useState(2);
  const size = { char: 1, int: 4, double: 8 }[type];
  const base = 1000;
  const vals = type === 'char' ? ["'C'", "'O'", "'D'", "'E'", "'!'"] : type === 'int' ? [10, 20, 30, 40, 50] : [1.5, 2.5, 3.5, 4.5, 5.5];
  useEffect(() => {
    if (type !== 'int') award('arr-memory', 5, 'Explored array memory');
  }, [type, award]);
  return (
    <div className="scene">
      <div className="scene-controls">
        <Seg value={type} options={['char', 'int', 'double']} onChange={setType} label={(t) => `${t} (${{ char: 1, int: 4, double: 8 }[t]} B)`} />
        <span className="text-sm">i =</span>
        <Seg value={i} options={[0, 1, 2, 3, 4]} onChange={setI} />
      </div>
      <div className="as-mem">
        {vals.map((v, k) => (
          <div key={k} className={`as-memcell ${k === i ? 'on' : ''}`} style={{ flexGrow: size, minWidth: 18 * size + 34 }}>
            <span className="as-addr">{base + k * size}</span>
            <div className="as-bytes">
              {Array.from({ length: size }, (_, b) => (
                <span key={b} />
              ))}
            </div>
            <b className="as-memval">{v}</b>
            <span className="as-idx">a[{k}]</span>
          </div>
        ))}
      </div>
      <div className="as-formula">
        <code>&amp;a[{i}]</code> = start + i × sizeof({type}) = {base} + {i} × {size} = <b>{base + i * size}</b>
      </div>
      <Say mood="think">
        The boxes sit <b>side by side</b> with no gaps. To find a[{i}], C does not search: it jumps straight from the start by {i} × {size} bytes. That's
        why the first box is a[0]: it is <b>0 steps</b> from the start. sizeof(a) = 5 × {size} = {5 * size} bytes.
      </Say>
    </div>
  );
}

// ---------------------------------------------------------------------------
// 4. Filling an array with a loop
// ---------------------------------------------------------------------------

export function FillScene() {
  const { award } = useProgress();
  const inputs = [12, 7, 25, 3, 18];
  const r = useRounds(inputs.length, 800);
  useEffect(() => {
    if (r.done) award('arr-fill', 5, 'Filled an array with a loop');
  }, [r.done, award]);
  const cur = r.k - 1;
  const vals = inputs.map((v, k) => (k < r.k ? v : null));
  const state: Record<number, CellState> = {};
  inputs.forEach((_, k) => {
    state[k] = k === cur ? 'changed' : k < r.k ? 'done' : 'garbage';
  });
  return (
    <div className="scene">
      <Controls r={r} />
      <div className="as-input">
        <span className="text-xs muted">User types:</span>
        {inputs.map((v, k) => (
          <span key={k} className={k < r.k ? 'used' : ''}>
            {v}
          </span>
        ))}
      </div>
      <BoxRow vals={vals} state={state} ptrs={cur >= 0 && !r.done ? { [cur]: `▲ i = ${cur}` } : {}} />
      <div className="mini-code" style={{ justifySelf: 'center', fontSize: 13 }}>
        {`for (i = 0; i < 5; i++)\n    scanf("%d", &a[i]);   ${cur >= 0 ? `// i = ${cur}: a[${cur}] = ${inputs[cur]}` : ''}`}
      </div>
      <Say mood={r.done ? 'celebrate' : 'work'}>
        {r.k === 0
          ? 'Red ? boxes hold garbage. Press Run loop: each round, i picks the next box and scanf fills it.'
          : r.done
            ? 'All 5 boxes filled by ONE scanf line, run 5 times. The loop counter i is the box number.'
            : `Round ${r.k}: i = ${cur}, so scanf stores ${inputs[cur]} in a[${cur}].`}
      </Say>
    </div>
  );
}

// ---------------------------------------------------------------------------
// 5. Walk the array: sum, max, min, average
// ---------------------------------------------------------------------------

export function WalkScene() {
  const { award } = useProgress();
  const vals = [34, 78, 12, 91, 45, 60];
  const [mode, setMode] = useState<'sum' | 'max' | 'min'>('sum');
  const r = useRounds(vals.length, 750, [mode]);
  useEffect(() => {
    if (r.done) award(`arr-walk-${mode}`, 5, `Found the ${mode}`);
  }, [r.done, mode, award]);
  const seen = vals.slice(0, r.k);
  const acc = mode === 'sum' ? seen.reduce((a, b) => a + b, 0) : seen.length ? (mode === 'max' ? Math.max(...seen) : Math.min(...seen)) : null;
  const cur = r.k - 1;
  const bestIdx = acc !== null && mode !== 'sum' ? seen.indexOf(acc) : -1;
  const changedNow = cur >= 0 && (mode === 'sum' || bestIdx === cur);
  const state: Record<number, CellState> = {};
  vals.forEach((_, k) => {
    state[k] = k === cur ? 'reading' : k < r.k ? 'done' : '';
  });
  if (bestIdx >= 0) state[bestIdx] = 'changed';
  const varName = mode;
  return (
    <div className="scene">
      <Controls r={r}>
        <Seg value={mode} options={['sum', 'max', 'min']} onChange={setMode} />
      </Controls>
      <BoxRow vals={vals} state={state} ptrs={cur >= 0 && !r.done ? { [cur]: `▲ i = ${cur}` } : {}} />
      <div className="as-acc">
        <span className="text-xs muted">{varName} =</span>
        <b key={`${mode}-${acc}`} className={changedNow ? 'pop' : ''}>
          {acc ?? (mode === 'sum' ? 0 : 'a[0]')}
        </b>
        {mode === 'sum' && r.done && <span className="text-sm">average = {acc} / 6 = {((acc as number) / 6).toFixed(2)}</span>}
      </div>
      <div className="mini-code" style={{ justifySelf: 'center', fontSize: 13 }}>
        {mode === 'sum' ? 'sum = 0;\nfor (i = 0; i < n; i++)\n    sum += a[i];' : `${mode} = a[0];\nfor (i = 1; i < n; i++)\n    if (a[i] ${mode === 'max' ? '>' : '<'} ${mode}) ${mode} = a[i];`}
      </div>
      <Say mood={r.done ? 'celebrate' : 'think'}>
        {r.k === 0
          ? `Press Run loop. The pointer i visits every box once.`
          : r.done
            ? `Done: ${mode} = ${acc}. One loop visited all ${vals.length} boxes.`
            : mode === 'sum'
              ? `sum += a[${cur}] → add ${vals[cur]}, sum is now ${acc}.`
              : bestIdx === cur
                ? `a[${cur}] = ${vals[cur]} is ${mode === 'max' ? 'bigger' : 'smaller'} than the old ${mode}. New ${mode} = ${vals[cur]}!`
                : `a[${cur}] = ${vals[cur]} is not ${mode === 'max' ? 'bigger' : 'smaller'}. ${mode} stays ${acc}.`}
      </Say>
    </div>
  );
}

// ---------------------------------------------------------------------------
// 6. Linear search
// ---------------------------------------------------------------------------

export function SearchScene() {
  const { award } = useProgress();
  const vals = [23, 8, 42, 15, 42, 4];
  const [target, setTarget] = useState(15);
  const foundAt = vals.indexOf(target);
  const total = foundAt >= 0 ? foundAt + 1 : vals.length;
  const r = useRounds(total, 750, [target]);
  useEffect(() => {
    if (r.done) award('arr-search', 5, 'Searched an array');
  }, [r.done, award]);
  const cur = r.k - 1;
  const state: Record<number, CellState> = {};
  vals.forEach((_, k) => {
    if (k < r.k) state[k] = r.done && k === foundAt ? 'changed' : k === cur ? 'reading' : 'dim';
  });
  return (
    <div className="scene">
      <Controls r={r}>
        <span className="text-sm">Find:</span>
        <Seg value={target} options={[15, 42, 4, 99]} onChange={setTarget} />
      </Controls>
      <BoxRow vals={vals} state={state} ptrs={cur >= 0 ? { [cur]: `▲ i = ${cur}` } : {}} />
      <div className="chain">
        {vals.slice(0, r.k).map((v, k) => (
          <span key={`${target}-${k}`} className={v === target ? 'yes' : 'no'}>
            a[{k}] == {target}? {v === target ? 'YES' : 'no'}
          </span>
        ))}
      </div>
      <Say mood={r.done ? (foundAt >= 0 ? 'celebrate' : 'sad') : 'think'}>
        {r.k === 0
          ? 'Linear search: check each box from the left until you find it.'
          : r.done
            ? foundAt >= 0
              ? `Found ${target} at index ${foundAt} after ${total} comparison${total > 1 ? 's' : ''}. break stops the search${vals.lastIndexOf(target) !== foundAt ? ' (the second 42 is never even looked at)' : ''}.`
              : `Checked all ${vals.length} boxes: ${target} is not in the array. Print "not found" AFTER the loop.`
            : `a[${cur}] is ${vals[cur]}, not ${target}. Move to the next box.`}
      </Say>
    </div>
  );
}

// ---------------------------------------------------------------------------
// 7. Reverse with two pointers
// ---------------------------------------------------------------------------

export function ReverseScene() {
  const { award } = useProgress();
  const start = [1, 2, 3, 4, 5, 6];
  const [n, setN] = useState(6);
  const base = start.slice(0, n);
  const swaps = Math.floor(n / 2);
  const r = useRounds(swaps, 900, [n]);
  useEffect(() => {
    if (r.done) award('arr-reverse', 5, 'Reversed an array');
  }, [r.done, award]);
  const arr = [...base];
  for (let s = 0; s < r.k; s++) [arr[s], arr[n - 1 - s]] = [arr[n - 1 - s], arr[s]];
  const i = r.k;
  const j = n - 1 - r.k;
  const state: Record<number, CellState> = {};
  if (r.k > 0) {
    state[r.k - 1] = 'changed';
    state[n - r.k] = 'changed';
  }
  for (let s = 0; s < r.k - 1; s++) {
    state[s] = 'done';
    state[n - 1 - s] = 'done';
  }
  const ptrs: Record<number, string> = {};
  if (!r.done) {
    ptrs[i] = '▲ i';
    ptrs[j] = i === j ? '▲ i j' : '▲ j';
  }
  return (
    <div className="scene">
      <Controls r={r}>
        <Slider id="as-rn" label="n" value={n} min={3} max={6} onChange={setN} />
      </Controls>
      <BoxRow vals={arr} state={state} ptrs={ptrs} />
      <div className="mini-code" style={{ justifySelf: 'center', fontSize: 13 }}>{'i = 0; j = n - 1;\nwhile (i < j) {\n    t = a[i]; a[i] = a[j]; a[j] = t;\n    i++; j--;\n}'}</div>
      <Say mood={r.done ? 'celebrate' : 'work'}>
        {r.k === 0
          ? `i starts at the left end, j at the right end. Swap, then move both inwards.`
          : r.done
            ? `Reversed with only ${swaps} swap${swaps > 1 ? 's' : ''}. When i meets or passes j, every pair has been swapped${n % 2 ? ' (the middle box stays put)' : ''}.`
            : `Swapped a[${r.k - 1}] and a[${n - r.k}]. Now i = ${i}, j = ${j}.`}
      </Say>
    </div>
  );
}

// ---------------------------------------------------------------------------
// 8. Insert and delete: shifting elements
// ---------------------------------------------------------------------------

export function ShiftScene() {
  const { award } = useProgress();
  const base = [10, 20, 30, 40, 50];
  const [mode, setMode] = useState<'insert' | 'delete'>('insert');
  const [pos, setPos] = useState(1);
  const value = 99;
  // Precompute the snapshots.
  const snaps = useMemo(() => {
    const out: { arr: (number | null)[]; moved: number; note: string }[] = [];
    if (mode === 'insert') {
      const a: (number | null)[] = [...base, null];
      for (let k = base.length; k > pos; k--) {
        a[k] = a[k - 1];
        out.push({ arr: [...a], moved: k, note: `a[${k}] = a[${k - 1}]: move ${a[k]} one box to the RIGHT` });
      }
      a[pos] = value;
      out.push({ arr: [...a], moved: pos, note: `The gap at a[${pos}] is free: a[${pos}] = ${value}, and n becomes 6` });
    } else {
      const a: (number | null)[] = [...base];
      for (let k = pos; k < base.length - 1; k++) {
        a[k] = a[k + 1];
        out.push({ arr: [...a], moved: k, note: `a[${k}] = a[${k + 1}]: move ${a[k]} one box to the LEFT` });
      }
      a[base.length - 1] = null;
      out.push({ arr: [...a], moved: base.length - 1, note: 'n becomes 4. The last box is no longer used.' });
    }
    return out;
  }, [mode, pos]); // eslint-disable-line react-hooks/exhaustive-deps
  const r = useRounds(snaps.length, 850, [mode, pos]);
  useEffect(() => {
    if (r.done) award(`arr-${mode}`, 5, mode === 'insert' ? 'Inserted into an array' : 'Deleted from an array');
  }, [r.done, mode, award]);
  const cur = r.k > 0 ? snaps[r.k - 1] : null;
  const arr = cur ? cur.arr : mode === 'insert' ? [...base, null] : [...base];
  const state: Record<number, CellState> = {};
  arr.forEach((v, k) => {
    if (v === null) state[k] = 'dim';
  });
  if (cur) state[cur.moved] = 'changed';
  if (!cur) state[pos] = mode === 'delete' ? 'oob' : 'reading';
  return (
    <div className="scene">
      <Controls r={r}>
        <Seg value={mode} options={['insert', 'delete']} onChange={setMode} label={(m) => (m === 'insert' ? `Insert ${value}` : 'Delete')} />
        <span className="text-sm">at position</span>
        <Seg value={pos} options={[0, 1, 2, 3, 4]} onChange={setPos} />
      </Controls>
      <BoxRow vals={arr.map((v) => (v === null ? '' : v))} state={state} />
      <div className="mini-code" style={{ justifySelf: 'center', fontSize: 13 }}>
        {mode === 'insert'
          ? `for (i = n; i > ${pos}; i--)\n    a[i] = a[i - 1];   // shift right, from the END\na[${pos}] = ${value};\nn++;`
          : `for (i = ${pos}; i < n - 1; i++)\n    a[i] = a[i + 1];   // shift left\nn--;`}
      </div>
      <Say mood={r.done ? 'celebrate' : 'think'}>
        {cur
          ? cur.note
          : mode === 'insert'
            ? `To insert at a[${pos}], first make a gap: move every box from the end down to a[${pos}] one place right. Start from the END, or you overwrite values!`
            : `To delete a[${pos}] (${base[pos]}), slide every box after it one place left. The old value is overwritten.`}
      </Say>
    </div>
  );
}

// ---------------------------------------------------------------------------
// 9. Frequency count with a count[] array
// ---------------------------------------------------------------------------

export function FreqScene() {
  const { award } = useProgress();
  const vals = [2, 3, 2, 5, 3, 2, 1];
  const r = useRounds(vals.length, 700);
  useEffect(() => {
    if (r.done) award('arr-freq', 5, 'Counted frequencies');
  }, [r.done, award]);
  const count = [0, 0, 0, 0, 0, 0];
  vals.slice(0, r.k).forEach((v) => count[v]++);
  const cur = r.k - 1;
  const state: Record<number, CellState> = {};
  vals.forEach((_, k) => {
    state[k] = k === cur ? 'reading' : k < r.k ? 'done' : '';
  });
  return (
    <div className="scene">
      <Controls r={r} />
      <BoxRow vals={vals} state={state} ptrs={cur >= 0 && !r.done ? { [cur]: `▲ i` } : {}} />
      <div className="as-bars">
        {count.map((c, v) => (
          <div key={v} className={`as-bar ${cur >= 0 && vals[cur] === v && !r.done ? 'on' : ''}`}>
            <span className="as-bar-n">{c}</span>
            <span className="as-bar-fill" style={{ height: `${c * 22}px` }} />
            <span className="as-idx">count[{v}]</span>
          </div>
        ))}
      </div>
      <div className="mini-code" style={{ justifySelf: 'center', fontSize: 13 }}>{'for (i = 0; i < n; i++)\n    count[a[i]]++;   // the VALUE is used as an index'}</div>
      <Say mood={r.done ? 'celebrate' : 'think'}>
        {r.k === 0
          ? 'Each value picks its own counter box: value 2 → count[2]++. Press Run loop.'
          : r.done
            ? 'Done in one pass! 2 appears 3 times, 3 twice, 1 and 5 once. Values with count > 1 are duplicates.'
            : `a[${cur}] = ${vals[cur]}, so count[${vals[cur]}]++ → ${count[vals[cur]]}.`}
      </Say>
    </div>
  );
}

// ---------------------------------------------------------------------------
// 10. Bubble sort
// ---------------------------------------------------------------------------

export function BubbleScene() {
  const { award } = useProgress();
  const [startArr, setStartArr] = useState([5, 1, 4, 2, 8]);
  const steps = useMemo(() => {
    const a = [...startArr];
    const n = a.length;
    const out: { arr: number[]; j: number; swap: boolean; pass: number; sorted: number }[] = [];
    for (let i = 0; i < n - 1; i++) {
      for (let j = 0; j < n - 1 - i; j++) {
        const swap = a[j] > a[j + 1];
        if (swap) [a[j], a[j + 1]] = [a[j + 1], a[j]];
        out.push({ arr: [...a], j, swap, pass: i + 1, sorted: j === n - 2 - i ? i + 1 : i });
      }
    }
    return out;
  }, [startArr]);
  const r = useRounds(steps.length, 750, [startArr]);
  useEffect(() => {
    if (r.done) award('arr-bubble', 10, 'Watched bubble sort');
  }, [r.done, award]);
  const cur = r.k > 0 ? steps[r.k - 1] : null;
  const arr = cur ? cur.arr : startArr;
  const n = arr.length;
  const state: Record<number, CellState> = {};
  const sortedCount = r.done ? n : (cur?.sorted ?? 0);
  for (let k = n - sortedCount; k < n; k++) state[k] = 'done';
  if (cur && !r.done) {
    state[cur.j] = cur.swap ? 'changed' : 'reading';
    state[cur.j + 1] = cur.swap ? 'changed' : 'reading';
  }
  const shuffle = () => {
    const a = [9, 3, 7, 1, 6, 2].slice(0, 5 + Math.round(Math.random()));
    for (let k = a.length - 1; k > 0; k--) {
      const m = Math.floor(Math.random() * (k + 1));
      [a[k], a[m]] = [a[m], a[k]];
    }
    setStartArr(a);
  };
  return (
    <div className="scene">
      <Controls r={r}>
        <button className="btn btn-ghost btn-sm" onClick={shuffle}>
          New numbers
        </button>
      </Controls>
      <BoxRow
        vals={arr}
        state={state}
        ptrs={cur && !r.done ? { [cur.j]: '▲ j', [cur.j + 1]: 'j+1' } : {}}
        top={(k) => <span className="as-stick" style={{ height: `${arr[k] * 5 + 4}px` }} />}
      />
      <div className="row" style={{ gap: 14, justifyContent: 'center' }}>
        <span className="text-sm">
          Pass <b>{cur?.pass ?? 0}</b> of {n - 1}
        </span>
        <span className="text-sm">
          Comparisons <b>{r.k}</b>
        </span>
        <span className="text-sm">
          Swaps <b>{steps.slice(0, r.k).filter((s) => s.swap).length}</b>
        </span>
      </div>
      <Say mood={r.done ? 'celebrate' : 'think'}>
        {!cur
          ? 'Compare each neighbour pair. If the left one is bigger, swap them. After each pass, the biggest remaining number has "bubbled" to the end.'
          : r.done
            ? `Sorted: ${arr.join(' ')}. ${n} numbers needed ${n - 1} passes.`
            : cur.swap
              ? `a[${cur.j}] > a[${cur.j + 1}], so SWAP them.`
              : `a[${cur.j}] ≤ a[${cur.j + 1}]: already in order, no swap.`}
      </Say>
      {r.done && <Confetti count={12} />}
    </div>
  );
}

// ---------------------------------------------------------------------------
// 11. 2D arrays: walk, transpose, add
// ---------------------------------------------------------------------------

function Grid({ m, name, hl = {}, cls }: { m: (number | null)[][]; name: string; hl?: Record<string, CellState>; cls?: string }) {
  const cols = m[0].length;
  return (
    <div className={`as-gridwrap ${cls ?? ''}`}>
      <code className="as-gname">{name}</code>
      <div className="am-grid" style={{ gridTemplateColumns: `auto repeat(${cols}, minmax(40px, auto))` }}>
        <span />
        {Array.from({ length: cols }, (_, j) => (
          <span key={`c${j}`} className="am-head">
            [{j}]
          </span>
        ))}
        {m.map((row, i) => [
          <span key={`r${i}`} className="am-head row">
            [{i}]
          </span>,
          ...row.map((v, j) => (
            <span key={`${i}-${j}`} className={`am-cell ${hl[`${i},${j}`] ?? (v === null ? 'dim' : '')}`}>
              <span className="am-val" key={`${v}`}>
                {v ?? ''}
              </span>
            </span>
          )),
        ])}
      </div>
    </div>
  );
}

export function MatrixScene() {
  const { award } = useProgress();
  const A = [
    [1, 2, 3],
    [4, 5, 6],
  ];
  const B = [
    [10, 20, 30],
    [40, 50, 60],
  ];
  const [mode, setMode] = useState<'walk' | 'transpose' | 'add'>('walk');
  const cells = 6;
  const r = useRounds(cells, 700, [mode]);
  useEffect(() => {
    if (r.done) award(`arr-matrix-${mode}`, 5, 'Worked with a 2D array');
  }, [r.done, mode, award]);
  const cur = r.k - 1;
  const ci = cur >= 0 ? Math.floor(cur / 3) : -1;
  const cj = cur >= 0 ? cur % 3 : -1;
  const hlA: Record<string, CellState> = {};
  if (cur >= 0) {
    hlA[`${ci},${cj}`] = 'reading';
    if (mode === 'walk') for (let k = 0; k < cur; k++) hlA[`${Math.floor(k / 3)},${k % 3}`] = 'done';
  }
  const T: (number | null)[][] = [0, 1, 2].map((j) => [0, 1].map((i) => (i * 3 + j < r.k ? A[i][j] : null)));
  const C: (number | null)[][] = [0, 1].map((i) => [0, 1, 2].map((j) => (i * 3 + j < r.k ? A[i][j] + B[i][j] : null)));
  return (
    <div className="scene">
      <Controls r={r}>
        <Seg value={mode} options={['walk', 'transpose', 'add']} onChange={setMode} label={(m) => ({ walk: 'Row by row', transpose: 'Transpose', add: 'Add A + B' })[m]} />
      </Controls>
      <div className="as-mats">
        <Grid m={A} name="A[2][3]" hl={hlA} />
        {mode === 'add' && (
          <>
            <b className="as-op">+</b>
            <Grid m={B} name="B[2][3]" hl={cur >= 0 ? { [`${ci},${cj}`]: 'reading' } : {}} />
            <b className="as-op">=</b>
            <Grid m={C} name="C[2][3]" hl={cur >= 0 ? { [`${ci},${cj}`]: 'changed' } : {}} />
          </>
        )}
        {mode === 'transpose' && (
          <>
            <b className="as-op">→</b>
            <Grid m={T} name="T[3][2]" hl={cur >= 0 ? { [`${cj},${ci}`]: 'changed' } : {}} />
          </>
        )}
      </div>
      <div className="mini-code" style={{ justifySelf: 'center', fontSize: 13 }}>
        {`for (i = 0; i < 2; i++)          // rows\n    for (j = 0; j < 3; j++)      // columns\n        ${mode === 'walk' ? 'printf("%d ", A[i][j]);' : mode === 'transpose' ? 'T[j][i] = A[i][j];' : 'C[i][j] = A[i][j] + B[i][j];'}`}
      </div>
      <Say mood={r.done ? 'celebrate' : 'think'}>
        {cur < 0
          ? 'A 2D array is a table: the first index is the ROW, the second is the COLUMN. Two nested loops visit every cell.'
          : r.done
            ? mode === 'transpose'
              ? 'Rows became columns: a 2 × 3 matrix turns into 3 × 2.'
              : mode === 'add'
                ? 'Each C[i][j] is the sum of the boxes in the same position. Both matrices must be the same size.'
                : 'Row 0 first, then row 1: this is also the order the boxes sit in memory.'
            : `i = ${ci}, j = ${cj}: ${mode === 'walk' ? `A[${ci}][${cj}] = ${A[ci][cj]}` : mode === 'transpose' ? `T[${cj}][${ci}] = A[${ci}][${cj}] = ${A[ci][cj]}` : `C[${ci}][${cj}] = ${A[ci][cj]} + ${B[ci][cj]} = ${A[ci][cj] + B[ci][cj]}`}`}
      </Say>
    </div>
  );
}

// ---------------------------------------------------------------------------
// 12. 3D arrays: classes × students × subjects
// ---------------------------------------------------------------------------

export function CubeScene() {
  const { award } = useProgress();
  const [c, setC] = useState(1);
  const [s, setS] = useState(2);
  const [sub, setSub] = useState(3);
  const subjects = ['Maths', 'Physics', 'C', 'English'];
  const mark = (ci: number, si: number, bi: number) => 40 + ((ci * 31 + si * 17 + bi * 13) % 60);
  useEffect(() => {
    if (c === 0 && s === 0 && sub === 0) award('arr-cube', 5, 'Explored a 3D array');
  }, [c, s, sub, award]);
  const flat = c * 12 + s * 4 + sub;
  return (
    <div className="scene">
      <div className="scene-controls">
        <span className="text-sm">class</span>
        <Seg value={c} options={[0, 1]} onChange={setC} />
        <span className="text-sm">student</span>
        <Seg value={s} options={[0, 1, 2]} onChange={setS} />
        <span className="text-sm">subject</span>
        <Seg value={sub} options={[0, 1, 2, 3]} onChange={setSub} label={(b) => subjects[b]} />
      </div>
      <div className="as-mats">
        {[0, 1].map((ci) => (
          <div key={ci} className={`as-block ${ci === c ? 'on' : ''}`}>
            <span className="am-block-label">
              marks[{ci}] = class {ci === 0 ? 'A' : 'B'}
            </span>
            <Grid
              m={[0, 1, 2].map((si) => [0, 1, 2, 3].map((bi) => mark(ci, si, bi)))}
              name="students × subjects"
              hl={ci === c ? { [`${s},${sub}`]: 'changed', ...Object.fromEntries([0, 1, 2, 3].filter((b) => b !== sub).map((b) => [`${s},${b}`, 'reading' as CellState])) } : {}}
            />
          </div>
        ))}
      </div>
      <div className="as-formula">
        <code>
          marks[{c}][{s}][{sub}]
        </code>{' '}
        = class {c === 0 ? 'A' : 'B'}, student {s}, {subjects[sub]} = <b>{mark(c, s, sub)}</b>
      </div>
      <div className="as-flat" aria-label="memory order">
        {Array.from({ length: 24 }, (_, k) => (
          <span key={k} className={k === flat ? 'on' : Math.floor(k / 12) === c ? 'blk' : ''} />
        ))}
      </div>
      <Say mood="think">
        int marks[2][3][4] = 2 blocks × 3 rows × 4 columns = <b>24 boxes</b>. In memory they are still one long line: this box is number {c} × 12 + {s} × 4
        + {sub} = <b>{flat}</b>. Read the indexes from left to right: which block, which row, which column.
      </Say>
    </div>
  );
}
