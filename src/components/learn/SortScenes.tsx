import { useMemo, type ReactNode } from 'react';
import { useProgress } from '@/lib/progress';
import { PlayBar, usePlayer } from './PlayBar';
import type { PColor } from './DsaVisuals';
import { Robot } from './Robot';

// ===========================================================================
// Animated sorting: bars that really move, the C code with the running line lit,
// pointer labels, coloured zones and live counters.
// ===========================================================================

type SMark = 'cmp' | 'min' | 'key' | 'done' | 'swap' | 'pivot' | 'small' | 'big' | 'dim' | 'shift' | '';

interface SPtr {
  name: string;
  at: number;
  color: PColor;
}

interface SZone {
  from: number;
  to: number;
  label: string;
  color: PColor;
}

interface SFrame {
  order: number[];
  marks: Record<number, SMark>;
  ptrs: SPtr[];
  zones: SZone[];
  lifted?: number;
  line: number;
  say: ReactNode;
  counters: Record<string, number>;
  mood?: 'talk' | 'think' | 'happy' | 'celebrate';
}

const SEL_CODE = ['for (i = 0; i < n - 1; i++) {', '    min = i;', '    for (j = i + 1; j < n; j++)', '        if (a[j] < a[min]) min = j;', '    swap(a[i], a[min]);', '}'];

function selectionFrames(a: number[]): SFrame[] {
  const order = a.map((_, k) => k);
  const done = new Set<number>();
  const out: SFrame[] = [];
  let comps = 0;
  let swaps = 0;
  const base = () => Object.fromEntries([...done].map((id) => [id, 'done' as SMark])) as Record<number, SMark>;
  const sorted = (i: number): SZone[] => (i > 0 ? [{ from: 0, to: i - 1, label: 'sorted ✓', color: 'green' }] : []);
  out.push({ order: [...order], marks: {}, ptrs: [], zones: [], line: -1, say: <>Selection sort: in every pass, find the <b>smallest</b> number of the unsorted part and swap it to the front of that part.</>, counters: { comparisons: 0, swaps: 0 } });
  for (let i = 0; i < a.length - 1; i++) {
    let m = i;
    out.push({
      order: [...order],
      marks: { ...base(), [order[i]]: 'min' },
      ptrs: [
        { name: 'i', at: i, color: 'blue' },
        { name: 'min', at: i, color: 'orange' },
      ],
      zones: sorted(i),
      line: 1,
      say: (
        <>
          <b>Pass {i + 1}.</b> Start by guessing that a[{i}] = <b>{a[order[i]]}</b> is the smallest: min = {i}.
        </>
      ),
      counters: { comparisons: comps, swaps },
    });
    for (let j = i + 1; j < a.length; j++) {
      comps++;
      const less = a[order[j]] < a[order[m]];
      out.push({
        order: [...order],
        marks: { ...base(), [order[m]]: 'min', [order[j]]: 'cmp' },
        ptrs: [
          { name: 'i', at: i, color: 'blue' },
          { name: 'min', at: m, color: 'orange' },
          { name: 'j', at: j, color: 'purple' },
        ],
        zones: sorted(i),
        line: 3,
        say: less ? (
          <>
            Is a[j] = <b>{a[order[j]]}</b> smaller than a[min] = <b>{a[order[m]]}</b>? <b>Yes!</b> New smallest: min = {j}.
          </>
        ) : (
          <>
            Is a[j] = <b>{a[order[j]]}</b> smaller than a[min] = <b>{a[order[m]]}</b>? No, min stays {m}.
          </>
        ),
        counters: { comparisons: comps, swaps },
        mood: 'think',
      });
      if (less) m = j;
    }
    if (m !== i) {
      const x = order[i];
      order[i] = order[m];
      order[m] = x;
      swaps++;
      out.push({
        order: [...order],
        marks: { ...base(), [order[i]]: 'swap', [order[m]]: 'swap' },
        ptrs: [
          { name: 'i', at: i, color: 'blue' },
          { name: 'min', at: m, color: 'orange' },
        ],
        zones: sorted(i),
        line: 4,
        say: (
          <>
            Swap a[{i}] and a[{m}]: the smallest, <b>{a[order[i]]}</b>, moves to box {i}. Box {i} is now final.
          </>
        ),
        counters: { comparisons: comps, swaps },
        mood: 'happy',
      });
    } else {
      out.push({
        order: [...order],
        marks: { ...base(), [order[i]]: 'swap' },
        ptrs: [{ name: 'i', at: i, color: 'blue' }],
        zones: sorted(i),
        line: 4,
        say: (
          <>
            min is still {i}: <b>{a[order[i]]}</b> was already the smallest, so it stays where it is.
          </>
        ),
        counters: { comparisons: comps, swaps },
      });
    }
    done.add(order[i]);
  }
  done.add(order[a.length - 1]);
  out.push({ order: [...order], marks: base(), ptrs: [], zones: [{ from: 0, to: a.length - 1, label: 'sorted ✓', color: 'green' }], line: -1, say: <>Sorted! {comps} comparisons and only {swaps} swaps. The last number needs no pass of its own.</>, counters: { comparisons: comps, swaps }, mood: 'celebrate' });
  return out;
}

const INS_CODE = ['for (i = 1; i < n; i++) {', '    key = a[i];  j = i - 1;', '    while (j >= 0 && a[j] > key) {', '        a[j + 1] = a[j];  j--;', '    }', '    a[j + 1] = key;', '}'];

function insertionFrames(a: number[]): SFrame[] {
  const order = a.map((_, k) => k);
  const out: SFrame[] = [];
  let comps = 0;
  let shifts = 0;
  const sorted = (to: number): SZone[] => [{ from: 0, to, label: 'sorted part', color: 'green' }];
  const okMarks = (to: number, extra: Record<number, SMark> = {}) => ({ ...Object.fromEntries(order.slice(0, to + 1).map((id) => [id, 'small' as SMark])), ...extra });
  out.push({ order: [...order], marks: okMarks(0), ptrs: [], zones: sorted(0), line: -1, say: <>Like sorting playing cards in your hand. One card alone is already "sorted", so start with the second card.</>, counters: { comparisons: 0, shifts: 0 } });
  for (let i = 1; i < a.length; i++) {
    const key = order[i];
    const kv = a[key];
    let pos = i;
    out.push({
      order: [...order],
      marks: okMarks(i - 1, { [key]: 'key' }),
      ptrs: [{ name: 'j', at: i - 1, color: 'purple' }],
      zones: sorted(i - 1),
      lifted: key,
      line: 1,
      say: (
        <>
          Pick up the next card: <b>key = {kv}</b> (lifted up). Compare it with the cards on its left, starting at j = {i - 1}.
        </>
      ),
      counters: { comparisons: comps, shifts },
    });
    let j = i - 1;
    for (;;) {
      if (j < 0) {
        out.push({ order: [...order], marks: okMarks(i, { [key]: 'key' }), ptrs: [], zones: sorted(i - 1), lifted: key, line: 2, say: <>j = −1: there are no more cards on the left. Stop.</>, counters: { comparisons: comps, shifts }, mood: 'think' });
        break;
      }
      comps++;
      const big = a[order[j]] > kv;
      out.push({
        order: [...order],
        marks: okMarks(i, { [key]: 'key', [order[j]]: 'cmp' }),
        ptrs: [{ name: 'j', at: j, color: 'purple' }],
        zones: sorted(i - 1),
        lifted: key,
        line: 2,
        say: big ? (
          <>
            Is a[j] = <b>{a[order[j]]}</b> bigger than key {kv}? <b>Yes</b>, so it must move one box right to make room.
          </>
        ) : (
          <>
            Is a[j] = <b>{a[order[j]]}</b> bigger than key {kv}? <b>No</b>, so the key belongs just after it. Stop.
          </>
        ),
        counters: { comparisons: comps, shifts },
        mood: 'think',
      });
      if (!big) break;
      const moved = order[j];
      order[pos] = moved;
      order[j] = key;
      pos = j;
      shifts++;
      out.push({
        order: [...order],
        marks: okMarks(i, { [key]: 'key', [moved]: 'shift' }),
        ptrs: [{ name: 'j', at: j, color: 'purple' }],
        zones: sorted(i - 1),
        lifted: key,
        line: 3,
        say: (
          <>
            <b>{a[moved]}</b> slides one box right (a[j + 1] = a[j]). Then j--.
          </>
        ),
        counters: { comparisons: comps, shifts },
      });
      j--;
    }
    out.push({
      order: [...order],
      marks: okMarks(i, { [key]: 'swap' }),
      ptrs: [],
      zones: sorted(i),
      line: 5,
      say: (
        <>
          Drop the key <b>{kv}</b> into the gap at box {pos}. The sorted part is now {i + 1} cards long.
        </>
      ),
      counters: { comparisons: comps, shifts },
      mood: 'happy',
    });
  }
  out.push({ order: [...order], marks: Object.fromEntries(order.map((id) => [id, 'done' as SMark])), ptrs: [], zones: sorted(a.length - 1), line: -1, say: <>Sorted with {comps} comparisons and {shifts} shifts. On an almost-sorted list there would be almost no shifts: that's insertion sort's superpower.</>, counters: { comparisons: comps, shifts }, mood: 'celebrate' });
  return out;
}

const QS_CODE = [
  'void quickSort(int a[], int low, int high) {',
  '    if (low >= high) return;',
  '    pivot = a[high];  i = low - 1;',
  '    for (j = low; j < high; j++)',
  '        if (a[j] < pivot) { i++; swap(a[i], a[j]); }',
  '    swap(a[i + 1], a[high]);   p = i + 1;',
  '    quickSort(a, low, p - 1);',
  '    quickSort(a, p + 1, high);',
  '}',
];

function quickFrames(a: number[]): SFrame[] {
  const order = a.map((_, k) => k);
  const done = new Set<number>();
  const out: SFrame[] = [];
  let comps = 0;
  let swaps = 0;
  const marksIn = (low: number, high: number, extra: Record<number, SMark>) => {
    const m: Record<number, SMark> = {};
    order.forEach((id, pos) => {
      if (done.has(id)) m[id] = 'done';
      else if (pos < low || pos > high) m[id] = 'dim';
    });
    return { ...m, ...extra };
  };
  out.push({ order: [...order], marks: {}, ptrs: [], zones: [], line: -1, say: <>Quick sort picks a <b>pivot</b> (here: the last number of the part), puts everything smaller on its left, everything bigger on its right, then does the same to each side.</>, counters: { comparisons: 0, swaps: 0 } });
  const qs = (low: number, high: number) => {
    if (low > high) return;
    if (low === high) {
      done.add(order[low]);
      out.push({ order: [...order], marks: marksIn(low, high, { [order[low]]: 'done' }), ptrs: [], zones: [{ from: low, to: high, label: '1 item', color: 'blue' }], line: 1, say: <>A part with just one number (<b>{a[order[low]]}</b>) is already sorted: it is in its final place ✓.</>, counters: { comparisons: comps, swaps } });
      return;
    }
    const pid = order[high];
    const pv = a[pid];
    let i = low - 1;
    const zones = (j: number): SZone[] => [
      ...(i >= low ? [{ from: low, to: i, label: `< ${pv}`, color: 'green' as PColor }] : []),
      ...(j - 1 >= i + 1 ? [{ from: i + 1, to: j - 1, label: `≥ ${pv}`, color: 'purple' as PColor }] : []),
    ];
    const ptrs = (j: number | null): SPtr[] => [
      { name: 'pivot', at: high, color: 'orange' },
      ...(j !== null ? [{ name: 'j', at: j, color: 'purple' as PColor }] : []),
      ...(i >= low ? [{ name: 'i', at: i, color: 'blue' as PColor }] : []),
    ];
    out.push({
      order: [...order],
      marks: marksIn(low, high, { [pid]: 'pivot' }),
      ptrs: ptrs(null),
      zones: [{ from: low, to: high, label: `quickSort(${low}, ${high})`, color: 'blue' }],
      line: 2,
      say: (
        <>
          Sort boxes {low} to {high}. The <b>pivot</b> is the last one: <b>{pv}</b> (orange). i = {low - 1}: the green "smaller than {pv}" zone is still empty.
        </>
      ),
      counters: { comparisons: comps, swaps },
    });
    for (let j = low; j < high; j++) {
      comps++;
      const small = a[order[j]] < pv;
      out.push({
        order: [...order],
        marks: marksIn(low, high, { [pid]: 'pivot', [order[j]]: 'cmp' }),
        ptrs: ptrs(j),
        zones: zones(j),
        line: 4,
        say: small ? (
          <>
            Is a[j] = <b>{a[order[j]]}</b> smaller than the pivot {pv}? <b>Yes</b> → it belongs in the green zone.
          </>
        ) : (
          <>
            Is a[j] = <b>{a[order[j]]}</b> smaller than the pivot {pv}? <b>No</b> → leave it, it belongs on the right.
          </>
        ),
        counters: { comparisons: comps, swaps },
        mood: 'think',
      });
      if (small) {
        i++;
        if (i !== j) {
          const x = order[i];
          order[i] = order[j];
          order[j] = x;
          swaps++;
        }
        out.push({
          order: [...order],
          marks: marksIn(low, high, { [pid]: 'pivot', [order[i]]: 'swap', ...(i !== j ? { [order[j]]: 'swap' } : {}) }),
          ptrs: ptrs(j),
          zones: zones(j + 1),
          line: 4,
          say:
            i !== j ? (
              <>
                i++ → i = {i}. Swap a[{i}] and a[{j}]: <b>{a[order[i]]}</b> joins the green zone, and {a[order[j]]} moves to the right side.
              </>
            ) : (
              <>
                i++ → i = {i}. i and j are the same box, so <b>{a[order[i]]}</b> is already in the green zone (it swaps with itself).
              </>
            ),
          counters: { comparisons: comps, swaps },
          mood: 'happy',
        });
      }
    }
    const p = i + 1;
    if (p !== high) {
      const x = order[p];
      order[p] = order[high];
      order[high] = x;
      swaps++;
    }
    done.add(pid);
    out.push({
      order: [...order],
      marks: marksIn(low, high, { [pid]: 'done', ...(p !== high ? { [order[high]]: 'swap' } : {}) }),
      ptrs: [{ name: 'p', at: p, color: 'orange' }],
      zones: [...(p - 1 >= low ? [{ from: low, to: p - 1, label: `< ${pv}`, color: 'green' as PColor }] : []), ...(p + 1 <= high ? [{ from: p + 1, to: high, label: `≥ ${pv}`, color: 'purple' as PColor }] : [])],
      line: 5,
      say: (
        <>
          Put the pivot right after the green zone: swap a[{p}] and a[{high}]. <b>{pv}</b> is now in its <b>FINAL place ✓</b>: everything left of it is smaller, everything right is bigger.
        </>
      ),
      counters: { comparisons: comps, swaps },
      mood: 'happy',
    });
    if (p - 1 > low) out.push({ order: [...order], marks: marksIn(low, p - 1, {}), ptrs: [], zones: [{ from: low, to: p - 1, label: 'left part', color: 'blue' }], line: 6, say: <>Now sort the LEFT part (boxes {low} to {p - 1}) the same way.</>, counters: { comparisons: comps, swaps } });
    qs(low, p - 1);
    if (high > p + 1) out.push({ order: [...order], marks: marksIn(p + 1, high, {}), ptrs: [], zones: [{ from: p + 1, to: high, label: 'right part', color: 'blue' }], line: 7, say: <>Now sort the RIGHT part (boxes {p + 1} to {high}) the same way.</>, counters: { comparisons: comps, swaps } });
    qs(p + 1, high);
  };
  qs(0, a.length - 1);
  out.push({ order: [...order], marks: Object.fromEntries(order.map((id) => [id, 'done' as SMark])), ptrs: [], zones: [{ from: 0, to: a.length - 1, label: 'sorted ✓', color: 'green' }], line: -1, say: <>Sorted! Every pivot landed in its final place, and no merging was needed. {comps} comparisons, {swaps} swaps.</>, counters: { comparisons: comps, swaps }, mood: 'celebrate' });
  return out;
}

const KINDS = {
  selection: { code: SEL_CODE, frames: selectionFrames, name: 'Selection sort' },
  insertion: { code: INS_CODE, frames: insertionFrames, name: 'Insertion sort' },
  quick: { code: QS_CODE, frames: quickFrames, name: 'Quick sort' },
};

const STEP = 62;
const LANE = 24;

function SortStage({ values, f }: { values: number[]; f: SFrame }) {
  const n = values.length;
  const max = Math.max(...values);
  const pos: Record<number, number> = {};
  f.order.forEach((id, p) => (pos[id] = p));
  const lvl: number[] = [];
  const seen: Record<number, number> = {};
  f.ptrs.forEach((p, k) => {
    lvl[k] = seen[p.at] ?? 0;
    seen[p.at] = lvl[k] + 1;
  });
  const lanes = Math.max(1, ...lvl.map((x) => x + 1));
  const bottom = lanes * LANE + 22;
  const height = bottom + 44 + 120 + 40 + 22;
  return (
    <div className="pa-scroll">
      <div className="sx-stage" style={{ width: n * STEP, height }}>
        {f.zones.map((z) => (
          <div key={`${z.label}-${z.from}`} className={`sx-zone c-${z.color}`} style={{ left: z.from * STEP + 2, width: (z.to - z.from + 1) * STEP - 4, bottom: bottom - 6, top: 0 }}>
            <span>{z.label}</span>
          </div>
        ))}
        {values.map((v, id) => {
          const m = f.marks[id] ?? '';
          return (
            <div key={id} className={`sx-item ${m ? `m-${m}` : ''} ${f.lifted === id ? 'lifted' : ''}`} style={{ left: pos[id] * STEP + (STEP - 48) / 2, bottom }}>
              <span className="sx-bar" style={{ height: 18 + (v / max) * 102 }} />
              <span className="sx-val">{v}</span>
              {m === 'pivot' && <span className="sx-tag">pivot</span>}
              {m === 'key' && <span className="sx-tag key">key</span>}
            </div>
          );
        })}
        {values.map((_, k) => (
          <span key={`i${k}`} className="sx-idx" style={{ left: k * STEP, width: STEP, bottom: lanes * LANE + 2 }}>
            [{k}]
          </span>
        ))}
        {f.ptrs.map((p, k) => (
          <span key={p.name} className={`sx-ptr c-${p.color}`} style={{ left: p.at * STEP + STEP / 2, bottom: (lanes - 1 - lvl[k]) * LANE }}>
            ▲ {p.name}
          </span>
        ))}
      </div>
    </div>
  );
}

export function SortScene({ kind, values }: { kind: keyof typeof KINDS; values: number[] }) {
  const { award } = useProgress();
  const K = KINDS[kind];
  const sig = values.join(',');
  const frames = useMemo(() => K.frames(values), [K, sig]); // eslint-disable-line react-hooks/exhaustive-deps
  const p = usePlayer(frames.length, 1500, () => award(`dsa-sortscene-${kind}`, 5, `Watched ${K.name}`));
  const f = frames[p.t];
  return (
    <div className="scene viz">
      <PlayBar p={p} />
      <div className="sx-layout">
        <SortStage values={values} f={f} />
        <div className="sx-side">
          <div className="sx-code">
            {K.code.map((l, k) => (
              <div key={k} className={`sx-line ${k === f.line ? 'on' : ''}`}>
                <span>{k + 1}</span>
                <code>{l}</code>
              </div>
            ))}
          </div>
          <div className="tp-score">
            {Object.entries(f.counters).map(([k, v]) => (
              <span key={k}>
                {k} <b>{v}</b>
              </span>
            ))}
          </div>
        </div>
      </div>
      <div className="sx-legend">
        {kind === 'selection' && (
          <>
            <i className="sx-sw min" /> current smallest (min) <i className="sx-sw cmp" /> being compared <i className="sx-sw done" /> final place
          </>
        )}
        {kind === 'insertion' && (
          <>
            <i className="sx-sw key" /> key (lifted card) <i className="sx-sw cmp" /> being compared <i className="sx-sw shift" /> shifted right <i className="sx-sw small" /> sorted part
          </>
        )}
        {kind === 'quick' && (
          <>
            <i className="sx-sw pivot" /> pivot <i className="sx-sw cmp" /> being compared <i className="sx-sw small" /> smaller zone <i className="sx-sw big" /> bigger zone <i className="sx-sw done" /> final place
          </>
        )}
      </div>
      <div className="viz-caption">
        <Robot mood={f.mood ?? 'talk'} size={40} />
        <span>{f.say}</span>
      </div>
    </div>
  );
}
