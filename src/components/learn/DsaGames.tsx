import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { mixOrder } from '@/lib/utils';
import { Eye, Gamepad2, RotateCcw } from 'lucide-react';
import { useProgress } from '@/lib/progress';
import { Slider } from './LoopScenes';
import { PlayBar, usePlayer } from './PlayBar';
import { bracketStates, BracketText, bracketTower, cqStates, PairView, pairStates, PtrArray, RingQueue, StackTower, WindowView, windowStates, type PMark } from './DsaVisuals';
import { Confetti, Robot } from './Robot';

// ===========================================================================
// The game engine: "Be the algorithm"
// ===========================================================================

export type Mark = 'reading' | 'changed' | 'done' | 'dim' | 'oob' | 'match' | 'pivot' | '';

export interface GameRow {
  label?: string;
  cells: (number | string)[];
  marks?: Record<number, Mark>;
  ptrs?: Record<number, string>;
  /** The student answers this step by clicking a box in this row. */
  clickable?: boolean;
  /** Draw the row as a vertical stack (top = last cell). */
  vertical?: boolean;
  /** Show index numbers under the boxes. */
  index?: boolean;
}

export interface GameStep {
  rows: GameRow[];
  prompt: ReactNode;
  ask: { kind: 'cell'; answer: number } | { kind: 'choice'; options: string[]; answer: string };
  /** Shown once the step is answered (or in watch mode). */
  why: string;
  /** Shown after a wrong answer. */
  hint?: string;
  code?: string;
  counters?: Record<string, number>;
  /** A custom picture for this step (instead of rows). pick is set when the student may click a box. */
  view?: (ctx: { pick?: (k: number) => void; reveal?: number; wrong?: number }) => ReactNode;
}

const ptrTone = (n: string) =>
  /^(low|left|L|front|i)$/.test(n) ? 'blue' : /^(high|right|R|rear|j)$/.test(n) ? 'purple' : /^(mid|key|pivot)$/.test(n) ? 'orange' : 'gray';

function PtrChips({ text }: { text?: string }) {
  const names = (text ?? '').replace(/▲/g, ' ').trim().split(/\s+/).filter(Boolean);
  return (
    <span className="as-ptr chips">
      {names.map((n) => (
        <span key={n} className={`ptr-chip c-${ptrTone(n)}`}>
          ▲ {n}
        </span>
      ))}
    </span>
  );
}

function Row({ row, onClick, reveal, wrong }: { row: GameRow; onClick?: (k: number) => void; reveal?: number; wrong?: number }) {
  const cells = row.cells.map((c, k) => {
    const m = row.marks?.[k] ?? '';
    const cls = `am-cell ${m} ${row.clickable ? 'game-click' : ''} ${reveal === k ? 'reveal' : ''} ${wrong === k ? 'wrong' : ''}`;
    const inner = (
      <span className="am-val" key={`${k}-${c}`}>
        {c === '' ? '' : String(c)}
      </span>
    );
    return (
      <div key={k} className="as-col">
        {row.clickable ? (
          <button className={cls} onClick={() => onClick?.(k)} aria-label={`${row.label ?? 'box'} ${k}: ${c}`}>
            {inner}
          </button>
        ) : (
          <span className={cls}>{inner}</span>
        )}
        {row.index !== false && <span className="as-idx">[{k}]</span>}
        <PtrChips text={row.ptrs?.[k]} />
      </div>
    );
  });
  return (
    <div className={`game-row ${row.vertical ? 'vertical' : ''}`}>
      {row.label && <span className="game-row-label">{row.label}</span>}
      <div className={row.vertical ? 'game-stack' : 'as-row'}>{row.vertical ? [...cells].reverse() : cells}</div>
    </div>
  );
}

/**
 * "Be the algorithm": the student performs every step (click a box or pick a move), the game
 * checks it. Watch mode plays the same steps automatically.
 */
export function AlgoGame({ id, title, steps, finish, intro }: { id: string; title: string; steps: GameStep[]; finish: ReactNode; intro?: ReactNode }) {
  const { award } = useProgress();
  const [mode, setMode] = useState<'try' | 'watch'>('try');
  const [k, setK] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [fb, setFb] = useState<{ ok: boolean; text: string; pick?: number | string } | null>(null);
  // watch mode: frame 2s = show step s, frame 2s+1 = show its answer, last frame = finished
  const wp = usePlayer(steps.length * 2 + 1, 1500);
  const watching = mode === 'watch';
  const cur = watching ? Math.floor(wp.t / 2) : k;
  const done = cur >= steps.length;
  const step = steps[Math.min(cur, steps.length - 1)];
  const shownFb = watching ? (wp.t % 2 === 1 && !done ? { ok: true, text: step.why, pick: step.ask.answer } : null) : fb;

  // the parent may rebuild the steps array on every render; only reset when the content changes
  const sig = useMemo(() => `${title}|${steps.map((s) => String(s.ask.answer)).join(',')}`, [title, steps]);
  const reset = (m: 'try' | 'watch') => {
    setMode(m);
    setK(0);
    setMistakes(0);
    setFb(null);
    wp.reset();
    if (m === 'watch') wp.play();
  };
  useEffect(() => reset('try'), [sig]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (done && mode === 'try' && steps.length) award(`game-${id}`, 15, `Played: ${title}`);
  }, [done, mode, steps.length, id, title, award]);

  const answer = (pick: number | string) => {
    if (watching || done || fb?.ok) return;
    if (pick === step.ask.answer) {
      setFb({ ok: true, text: step.why, pick });
      window.setTimeout(() => {
        setFb(null);
        setK((x) => x + 1);
      }, 1500);
    } else {
      setMistakes((m) => m + 1);
      setFb({ ok: false, text: step.hint ?? 'Not this one. Read the rule again and try once more.', pick });
    }
  };
  // choice buttons in a mixed order, fixed for each step (numbers stay sorted)
  const choiceKey = step && step.ask.kind === 'choice' ? step.ask.options.join('|') : '';
  const choiceOrder = useMemo(() => (step && step.ask.kind === 'choice' ? mixOrder(step.ask.options).map((i) => (step.ask as { options: string[] }).options[i]) : []), [choiceKey]); // eslint-disable-line react-hooks/exhaustive-deps
  const reveal = shownFb?.ok && step.ask.kind === 'cell' ? (step.ask.answer as number) : undefined;
  const wrong = shownFb && !shownFb.ok && typeof shownFb.pick === 'number' ? shownFb.pick : undefined;

  return (
    <div className="algo-game">
      <div className="game-head">
        <span className="badge badge-brand">
          <Gamepad2 /> Be the algorithm
        </span>
        <b>{title}</b>
        <div className="seg" style={{ marginLeft: 'auto' }}>
          <button className={mode === 'try' ? 'on' : ''} onClick={() => reset('try')}>
            <Gamepad2 /> Try it
          </button>
          <button className={watching ? 'on' : ''} onClick={() => reset('watch')}>
            <Eye /> Watch
          </button>
        </div>
      </div>
      {intro && <div className="text-sm">{intro}</div>}
      {watching && <PlayBar p={wp} label="Move" />}
      <div className="game-status">
        <span>
          Step <b>{Math.min(cur + 1, steps.length)}</b> / {steps.length}
        </span>
        {mode === 'try' && (
          <span>
            Mistakes <b>{mistakes}</b>
          </span>
        )}
        {Object.entries((done ? steps[steps.length - 1] : step)?.counters ?? {}).map(([name, v]) => (
          <span key={name}>
            {name} <b>{v}</b>
          </span>
        ))}
        {mode === 'try' && k > 0 && !done && (
          <button className="btn btn-ghost btn-sm game-restart" onClick={() => reset('try')}>
            <RotateCcw /> Start over
          </button>
        )}
      </div>
      {!done ? (
        <>
          <div className="game-board">
            {step.view
              ? step.view({ pick: step.ask.kind === 'cell' && !watching ? (x: number) => answer(x) : undefined, reveal, wrong })
              : step.rows.map((r, ri) => <Row key={ri} row={r} onClick={r.clickable && !watching ? answer : undefined} reveal={r.clickable ? reveal : undefined} wrong={r.clickable ? wrong : undefined} />)}
          </div>
          {step.code && <div className="mini-code" style={{ justifySelf: 'center', fontSize: 13 }}>{step.code}</div>}
          <div className="game-prompt">{step.prompt}</div>
          {step.ask.kind === 'choice' && (
            <div className="game-choices">
              {choiceOrder.map((o) => (
                <button
                  key={o}
                  className={`btn btn-sm ${shownFb && shownFb.pick === o ? (shownFb.ok ? 'btn-primary' : 'btn-danger-soft') : 'btn-secondary'}`}
                  onClick={() => answer(o)}
                  disabled={watching}
                >
                  {o}
                </button>
              ))}
            </div>
          )}
          {shownFb && (
            <div className={`game-fb ${shownFb.ok ? 'ok' : 'bad'} anim-fade-up`}>
              <Robot mood={shownFb.ok ? 'happy' : 'think'} size={36} />
              <span>
                {shownFb.ok ? (watching ? '' : 'Correct! ') : 'Not quite. '}
                {shownFb.text}
              </span>
            </div>
          )}
          {watching && !shownFb && <div className="game-fb wait">Thinking about the move… (press ⏭ to see it now)</div>}
        </>
      ) : (
        <div className="game-done anim-pop" style={{ position: 'relative' }}>
          {mode === 'try' && <Confetti count={14} />}
          <Robot mood="celebrate" size={52} />
          <div>
            <b>{mode === 'try' ? (mistakes === 0 ? 'Perfect run, no mistakes!' : `Done with ${mistakes} mistake${mistakes === 1 ? '' : 's'}.`) : 'That is the whole algorithm.'}</b>
            <div className="text-sm">{finish}</div>
          </div>
          <div className="row" style={{ gap: 8 }}>
            <button className="btn btn-secondary btn-sm" onClick={() => reset('try')}>
              <RotateCcw /> {mode === 'try' ? 'Play again' : 'Now try it yourself'}
            </button>
            {mode === 'watch' && (
              <button className="btn btn-ghost btn-sm" onClick={() => reset('watch')}>
                <Eye /> Watch again
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// ===========================================================================
// Step generators: one per algorithm
// ===========================================================================

const range = (a: number, b: number) => Array.from({ length: Math.max(0, b - a + 1) }, (_, k) => a + k);

/** Binary search: click the middle, then choose found / left / right. */
export function binarySearchSteps(a: number[], key: number): GameStep[] {
  const out: GameStep[] = [];
  let lo = 0;
  let hi = a.length - 1;
  let checks = 0;
  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2);
    const dim = Object.fromEntries(range(0, a.length - 1).filter((i) => i < lo || i > hi).map((i) => [i, 'dim' as Mark]));
    const ptrs: Record<number, string> = { [lo]: 'low', [hi]: lo === hi ? 'low high' : 'high' };
    out.push({
      rows: [{ cells: a, marks: dim, ptrs, clickable: true }],
      prompt: (
        <>
          Searching for <b>{key}</b> between low = {lo} and high = {hi}. Click the <b>middle</b> box: mid = (low + high) / 2.
        </>
      ),
      ask: { kind: 'cell', answer: mid },
      why: `mid = (${lo} + ${hi}) / 2 = ${mid} (integer division).`,
      hint: `Add low and high, divide by 2, drop the decimal: (${lo} + ${hi}) / 2.`,
      code: 'mid = (low + high) / 2;',
      counters: { comparisons: checks },
    });
    checks++;
    const ans = a[mid] === key ? 'Found it!' : key < a[mid] ? 'Go LEFT (high = mid − 1)' : 'Go RIGHT (low = mid + 1)';
    out.push({
      rows: [{ cells: a, marks: { ...dim, [mid]: 'reading' }, ptrs: { ...ptrs, [mid]: `${ptrs[mid] ?? ''} mid`.trim() } }],
      prompt: (
        <>
          a[mid] = a[{mid}] = <b>{a[mid]}</b>. We want <b>{key}</b>. What now?
        </>
      ),
      ask: { kind: 'choice', options: ['Found it!', 'Go LEFT (high = mid − 1)', 'Go RIGHT (low = mid + 1)'], answer: ans },
      why: a[mid] === key ? `${a[mid]} == ${key}: found at index ${mid}.` : key < a[mid] ? `${key} < ${a[mid]}, so it can only be on the LEFT. Throw away the right half.` : `${key} > ${a[mid]}, so it can only be on the RIGHT. Throw away the left half.`,
      hint: 'The array is sorted: smaller values are on the left, bigger on the right.',
      counters: { comparisons: checks },
    });
    if (a[mid] === key) return out;
    if (key < a[mid]) hi = mid - 1;
    else lo = mid + 1;
  }
  out.push({
    rows: [{ cells: a, marks: Object.fromEntries(range(0, a.length - 1).map((i) => [i, 'dim' as Mark])) }],
    prompt: (
      <>
        Now low = {lo} is bigger than high = {hi}. What does that mean?
      </>
    ),
    ask: { kind: 'choice', options: ['Not found', 'Search again', 'It is at low'], answer: 'Not found' },
    why: `No boxes are left between low and high, so ${key} is not in the array.`,
    counters: { comparisons: checks },
  });
  return out;
}

/** Selection sort: click the smallest box of the unsorted part each pass. */
export function selectionSteps(start: number[]): GameStep[] {
  const a = [...start];
  const out: GameStep[] = [];
  let comps = 0;
  let swaps = 0;
  for (let i = 0; i < a.length - 1; i++) {
    let m = i;
    for (let j = i + 1; j < a.length; j++) if (a[j] < a[m]) m = j;
    const marks: Record<number, Mark> = Object.fromEntries(range(0, i - 1).map((x) => [x, 'done' as Mark]));
    out.push({
      rows: [{ cells: [...a], marks, ptrs: { [i]: '▲ i' }, clickable: true }],
      prompt: (
        <>
          Pass {i + 1}: green boxes are already in place. Click the <b>smallest</b> number in the rest (from index {i}).
        </>
      ),
      ask: { kind: 'cell', answer: m },
      why: m === i ? `${a[m]} is already the smallest, so it stays at index ${i}.` : `${a[m]} is the smallest. It will be swapped with a[${i}] = ${a[i]}.`,
      hint: 'Only look at the boxes that are not green yet.',
      code: 'for (j = i + 1; j < n; j++)\n    if (a[j] < a[min]) min = j;',
      counters: { comparisons: comps, swaps },
    });
    comps += a.length - 1 - i;
    if (m !== i) {
      [a[i], a[m]] = [a[m], a[i]];
      swaps++;
    }
  }
  out[out.length - 1].counters = { comparisons: comps, swaps };
  return out;
}

/** Insertion sort: click where the current card belongs in the sorted part. */
export function insertionSteps(start: number[]): GameStep[] {
  const a = [...start];
  const out: GameStep[] = [];
  let shifts = 0;
  for (let i = 1; i < a.length; i++) {
    const key = a[i];
    let j = i - 1;
    while (j >= 0 && a[j] > key) j--;
    const pos = j + 1;
    const marks: Record<number, Mark> = Object.fromEntries(range(0, i - 1).map((x) => [x, 'done' as Mark]));
    marks[i] = 'pivot';
    out.push({
      rows: [{ cells: [...a], marks, ptrs: { [i]: '▲ key' }, clickable: true }],
      prompt: (
        <>
          The green part is sorted. The orange card is <b>key = {key}</b>. Click the box where it should go (the boxes from there to {i - 1} shift right).
        </>
      ),
      ask: { kind: 'cell', answer: pos },
      why: pos === i ? `${key} is bigger than everything before it, so it stays where it is.` : `${key} goes to index ${pos}: the ${i - pos} bigger number${i - pos > 1 ? 's' : ''} before it shift one place right.`,
      hint: 'Find the first green box that is BIGGER than the key; the key goes there. If none is bigger, it stays.',
      code: 'while (j >= 0 && a[j] > key) {\n    a[j + 1] = a[j];  j--;\n}\na[j + 1] = key;',
      counters: { shifts },
    });
    shifts += i - pos;
    a.splice(i, 1);
    a.splice(pos, 0, key);
  }
  out[out.length - 1].counters = { shifts };
  return out;
}

/** Merging two sorted halves: always take the smaller front card. */
export function mergeSteps(L: number[], R: number[]): GameStep[] {
  const out: GameStep[] = [];
  let i = 0;
  let j = 0;
  const res: number[] = [];
  while (i < L.length && j < R.length) {
    const takeL = L[i] <= R[j];
    out.push({
      rows: [
        { label: 'left', cells: L, marks: { ...Object.fromEntries(range(0, i - 1).map((x) => [x, 'dim' as Mark])), [i]: 'reading' }, ptrs: { [i]: '▲ i' } },
        { label: 'right', cells: R, marks: { ...Object.fromEntries(range(0, j - 1).map((x) => [x, 'dim' as Mark])), [j]: 'reading' }, ptrs: { [j]: '▲ j' } },
        { label: 'result', cells: [...res, ...Array(L.length + R.length - res.length).fill('')], marks: Object.fromEntries(res.map((_, x) => [x, 'done' as Mark])) },
      ],
      prompt: (
        <>
          Compare the front cards: <b>{L[i]}</b> (left) and <b>{R[j]}</b> (right). Which goes into the result next?
        </>
      ),
      ask: { kind: 'choice', options: [`Take ${L[i]} from left`, `Take ${R[j]} from right`], answer: takeL ? `Take ${L[i]} from left` : `Take ${R[j]} from right` },
      why: takeL ? `${L[i]} ≤ ${R[j]}: the smaller one goes first.` : `${R[j]} < ${L[i]}: the smaller one goes first.`,
      hint: 'Always take the SMALLER of the two front cards.',
      code: 'if (L[i] <= R[j]) res[k++] = L[i++];\nelse              res[k++] = R[j++];',
      counters: { comparisons: out.length },
    });
    if (takeL) res.push(L[i++]);
    else res.push(R[j++]);
  }
  const rest = i < L.length ? L.slice(i) : R.slice(j);
  out.push({
    rows: [
      { label: 'left', cells: L, marks: Object.fromEntries(range(0, i - 1).map((x) => [x, 'dim' as Mark])) },
      { label: 'right', cells: R, marks: Object.fromEntries(range(0, j - 1).map((x) => [x, 'dim' as Mark])) },
      { label: 'result', cells: [...res, ...Array(L.length + R.length - res.length).fill('')], marks: Object.fromEntries(res.map((_, x) => [x, 'done' as Mark])) },
    ],
    prompt: <>One side is empty. What happens to the cards left on the other side ({rest.join(', ')})?</>,
    ask: { kind: 'choice', options: ['Copy them to the end as they are', 'Sort them again first', 'Throw them away'], answer: 'Copy them to the end as they are' },
    why: 'They are already sorted and all bigger than what was taken, so just copy them.',
    counters: { comparisons: out.length },
  });
  return out;
}

/** Quick sort partition (last element is the pivot): move small values left. */
export function partitionSteps(start: number[]): GameStep[] {
  const a = [...start];
  const out: GameStep[] = [];
  const hiIdx = a.length - 1;
  const pivot = a[hiIdx];
  let i = -1;
  const picture = (cells: number[], i: number, j: number | null) => {
    const marks: Record<number, PMark> = { [hiIdx]: 'pivot' };
    for (let x = 0; x <= i; x++) marks[x] = 'done';
    if (j !== null) {
      for (let x = i + 1; x < j; x++) marks[x] = 'big';
      marks[j] = 'reading';
    } else for (let x = i + 1; x < hiIdx; x++) marks[x] = 'big';
    return ({ pick, reveal, wrong }: { pick?: (k: number) => void; reveal?: number; wrong?: number }) => (
      <div className="part-view">
        <PtrArray
          cells={cells}
          marks={marks}
          frame={i >= 0 ? { from: 0, to: i, color: 'green' } : undefined}
          ptrs={[
            { name: `pivot = ${pivot}`, at: hiIdx, color: 'orange' },
            ...(j !== null ? [{ name: 'j', at: j, color: 'purple' as const, side: 'bottom' as const }] : []),
            ...(i >= 0 ? [{ name: 'i', at: i, color: 'blue' as const, side: 'bottom' as const }] : []),
          ]}
          onPick={pick}
          reveal={reveal}
          wrong={wrong}
        />
        <div className="sx-legend">
          <i className="sx-sw small" /> smaller than {pivot} (left zone{i < 0 ? ': empty, i = −1' : `, up to i = ${i}`})
          <i className="sx-sw big" /> checked: {pivot} or bigger
          <i className="sx-sw pivot" /> pivot
        </div>
      </div>
    );
  };
  for (let j = 0; j < hiIdx; j++) {
    const small = a[j] < pivot;
    out.push({
      rows: [],
      view: picture([...a], i, j),
      prompt: (
        <>
          The <b>pivot is {pivot}</b> (orange, the last box). j points at a[{j}] = <b>{a[j]}</b>. Is it smaller than {pivot}?
        </>
      ),
      ask: { kind: 'choice', options: [`Smaller than ${pivot}: i++, swap into green`, `Not smaller: leave it`], answer: small ? `Smaller than ${pivot}: i++, swap into green` : `Not smaller: leave it` },
      why: small ? `${a[j]} < ${pivot}: the green zone grows (i becomes ${i + 1}) and a[${i + 1}] swaps with a[${j}].` : `${a[j]} ≥ ${pivot}: it belongs on the right of the pivot, leave it where it is.`,
      hint: `Only compare a[j] = ${a[j]} with the pivot ${pivot}.`,
      code: 'if (a[j] < pivot) { i++; swap(a[i], a[j]); }',
    });
    if (small) {
      i++;
      [a[i], a[j]] = [a[j], a[i]];
    }
  }
  out.push({
    rows: [],
    view: picture([...a], i, null),
    prompt: <>Every box is checked. Click the box where the <b>pivot {pivot}</b> must go: right after the green zone.</>,
    ask: { kind: 'cell', answer: i + 1 },
    why: `swap(a[${i + 1}], a[${hiIdx}]): the pivot goes to index ${i + 1}. Everything before it is smaller, everything after is bigger. It is now in its FINAL place.`,
    hint: 'Right after the last green box (index i + 1).',
    code: 'swap(a[i + 1], a[high]);   // pivot to its final place',
  });
  return out;
}

/** Balanced brackets with a stack. Numbers and signs are skipped: only brackets are moves. */
export function bracketSteps(text: string): GameStep[] {
  const states = bracketStates(text);
  const out: GameStep[] = [];
  for (let n = 1; n < states.length; n++) {
    const s = states[n];
    const before = states[n - 1].st;
    const view = { ...before, pos: s.action === 'end' ? text.length : s.st.pos, error: null, verdict: null };
    const picture = () => (
      <div className="viz-stage">
        <div className="br-left">
          <BracketText text={text} st={view} />
        </div>
        <StackTower items={bracketTower(text, before)} stamp={n} capacity={3} />
      </div>
    );
    if (s.action === 'end') {
      out.push({
        rows: [],
        view: picture,
        prompt: <>The expression is finished. The stack is {before.stack.length ? <b>NOT empty</b> : <b>empty</b>}. Balanced?</>,
        ask: { kind: 'choice', options: ['Balanced', 'Not balanced'], answer: before.stack.length ? 'Not balanced' : 'Balanced' },
        why: before.stack.length ? `'${before.stack.map((k) => text[k]).join(' ')}' was opened but never closed.` : 'Every bracket was closed, inside first. Balanced!',
        code: 'balanced = (top == -1);',
      });
      continue;
    }
    const c = s.ch;
    const top = before.stack.length ? text[before.stack[before.stack.length - 1]] : null;
    const answer = s.action === 'push' ? 'push it' : s.action === 'pop' ? 'pop: it matches the top' : 'NOT balanced';
    out.push({
      rows: [],
      view: picture,
      prompt: (
        <>
          Next bracket: <b className="br-big">{c}</b>
          {'([{'.includes(c) ? ' (an opening bracket)' : ` (a closing bracket; the top of the stack is ${top ? `'${top}'` : 'nothing'})`}. What happens?
        </>
      ),
      ask: { kind: 'choice', options: ['push it', 'pop: it matches the top', 'NOT balanced'], answer },
      why:
        s.action === 'push'
          ? `'${c}' opens a bracket: push it. It is now the top, so it must be closed first.`
          : s.action === 'pop'
            ? `'${c}' closes the '${top}' on top: a pair! Pop it.`
            : top
              ? `'${c}' cannot close '${top}'. The last opened bracket must be closed first. NOT balanced.`
              : `'${c}' closes, but nothing is open. NOT balanced.`,
      hint: 'Opening bracket → push. Closing bracket → it must be the partner of the TOP one.',
      code: '([{'.includes(c) ? 'push(c);' : 'if (st[top] == pair(c)) pop(); else return 0;',
    });
    if (s.action === 'mismatch' || s.action === 'empty') break;
  }
  return out;
}

/** Circular queue on a ring: click where rear (enqueue) or front (dequeue) points. */
export function circularQueueSteps(cap: number, ops: (number | 'deq')[]): GameStep[] {
  const states = cqStates(cap, ops);
  const mod = (x: number) => ((x % cap) + cap) % cap;
  const out: GameStep[] = [];
  for (let n = 1; n < states.length; n++) {
    const s = states[n];
    const b = states[n - 1].st;
    if (s.full) continue;
    const view = ({ pick, reveal, wrong }: { pick?: (k: number) => void; reveal?: number; wrong?: number }) => (
      <div className="viz-stage">
        <RingQueue cap={cap} q={b.q} frontPos={b.frontPos} rearPos={b.rearPos} count={b.count} onPick={pick} reveal={reveal} wrong={wrong} size={280} />
        <PtrArray
          cells={b.q}
          marks={Object.fromEntries(b.q.map((v, k) => [k, v === '' ? 'dim' : ''])) as Record<number, PMark>}
          ptrs={[{ name: 'front', at: mod(b.frontPos), color: 'orange' }, ...(b.rearPos >= 0 ? [{ name: 'rear', at: mod(b.rearPos), color: 'green' as const, side: 'bottom' as const }] : [])]}
          cell={44}
          onPick={pick}
          reveal={reveal}
          wrong={wrong}
        />
      </div>
    );
    if (s.op === 'deq') {
      out.push({
        rows: [],
        view,
        prompt: <>dequeue(): click the box whose value LEAVES the queue.</>,
        ask: { kind: 'cell', answer: s.at },
        why: `The FRONT value ${s.val} leaves (first in, first out). front moves to (${mod(b.frontPos)} + 1) % ${cap} = ${mod(s.st.frontPos)}.`,
        hint: 'A queue serves the OLDEST value: the one the orange "front" arrow points at.',
        code: `x = q[front];\nfront = (front + 1) % ${cap};`,
      });
    } else {
      out.push({
        rows: [],
        view,
        prompt: (
          <>
            enqueue(<b>{s.val}</b>): rear = ({b.rearPos < 0 ? -1 : mod(b.rearPos)} + 1) % {cap}. Click the box where {s.val} goes.
          </>
        ),
        ask: { kind: 'cell', answer: s.at },
        why: s.wrapped ? `(${cap - 1} + 1) % ${cap} = 0: rear WRAPS AROUND to box 0, reusing a free box!` : `rear moves to ${s.at}, and ${s.val} is stored there.`,
        hint: `Work out (${b.rearPos < 0 ? -1 : mod(b.rearPos)} + 1) % ${cap}: the box just after the green "rear" arrow (after the last box comes box 0).`,
        code: `rear = (rear + 1) % ${cap};\nq[rear] = ${s.val};`,
      });
    }
  }
  return out;
}

/** Two pointers: pair with a given sum in a sorted array. */
export function pairSumSteps(a: number[], target: number): GameStep[] {
  const states = pairStates(a, target);
  const out: GameStep[] = [];
  states.forEach((s, n) => {
    if (s.verdict === 'none') {
      out.push({
        rows: [],
        view: () => <PairView a={a} target={target} l={s.l} r={s.r} sum={null} verdict={null} />,
        prompt: <>L and R now point at the SAME box. What does that mean?</>,
        ask: { kind: 'choice', options: ['No pair adds up to the target', 'Add the number to itself', 'Start again'], answer: 'No pair adds up to the target' },
        why: `Every number was thrown away: no two numbers add up to ${target}.`,
        code: 'while (L < R) { … }   // loop ends',
      });
      return;
    }
    const ans = s.verdict === 'found' ? 'Found the pair!' : s.verdict === 'small' ? 'Too small: L moves right →' : 'Too big: R moves left ←';
    out.push({
      rows: [],
      view: () => <PairView a={a} target={target} l={s.l} r={s.r} sum={s.sum} verdict={null} />,
      prompt: (
        <>
          Target <b>{target}</b>. The sum is <b>{s.sum}</b>. Which move?
        </>
      ),
      ask: { kind: 'choice', options: ['Too small: L moves right →', 'Too big: R moves left ←', 'Found the pair!'], answer: ans },
      why:
        s.verdict === 'found'
          ? `${a[s.l]} + ${a[s.r]} = ${target}. Found in ${n + 1} checks instead of trying every pair.`
          : s.verdict === 'small'
            ? `${s.sum} < ${target}. To make the sum BIGGER, swap the small number for a bigger one: L moves right.`
            : `${s.sum} > ${target}. To make the sum SMALLER, swap the big number for a smaller one: R moves left.`,
      hint: 'The array is sorted. L moving right → bigger sum. R moving left → smaller sum.',
      code: 'if (sum == target) found;\nelse if (sum < target) L++;\nelse R--;',
    });
  });
  return out;
}

/** Sliding window: work out each new window sum from the old one. */
export function windowSteps(a: number[], k: number): GameStep[] {
  const states = windowStates(a, k);
  const out: GameStep[] = [];
  states.slice(1).forEach((s) => {
    const next = s.sum;
    const prev = s.prev as number;
    const opts = [next, prev + a[s.in as number], prev - a[s.out as number], next + 2].filter((v, x, arr) => arr.indexOf(v) === x).slice(0, 3);
    opts.sort((x, y) => x - y);
    out.push({
      rows: [],
      view: () => <WindowView a={a} k={k} from={s.from} outIdx={s.out} inIdx={s.in} />,
      prompt: (
        <>
          The old window's sum was <b>{prev}</b>. The frame slid right: <b className="c-red">{a[s.out as number]}</b> left, <b className="c-green">{a[s.in as number]}</b> entered. New sum?
        </>
      ),
      ask: { kind: 'choice', options: opts.map(String), answer: String(next) },
      why: `${prev} − ${a[s.out as number]} + ${a[s.in as number]} = ${next}. No need to add all ${k} numbers again!`,
      hint: 'New sum = old sum − the number that left + the number that entered.',
      code: 'sum = sum - a[i - k] + a[i];',
      counters: { 'best sum': states[states.indexOf(s) - 1].best },
    });
  });
  out[out.length - 1].counters = { 'best sum': states[states.length - 1].best };
  return out;
}

/** Prefix sums: fill the prefix array, then answer a range query. */
export function prefixSteps(a: number[], l: number, r: number): GameStep[] {
  const out: GameStep[] = [];
  const p: (number | '')[] = Array(a.length).fill('');
  let run = 0;
  for (let i = 0; i < a.length; i++) {
    run += a[i];
    const opts = [run, run - a[i], run + 1].filter((v, x, arr) => arr.indexOf(v) === x).sort((x, y) => x - y);
    out.push({
      rows: [
        { label: 'a', cells: a, marks: { [i]: 'reading' } },
        { label: 'prefix', cells: [...p], marks: { ...Object.fromEntries(range(0, i - 1).map((x) => [x, 'done' as Mark])), ...(i > 0 ? { [i - 1]: 'reading' } : {}) } },
      ],
      prompt: <>prefix[{i}] = {i === 0 ? 'a[0]' : `prefix[${i - 1}] + a[${i}]`} = ?</>,
      ask: { kind: 'choice', options: opts.map(String), answer: String(run) },
      why: i === 0 ? `prefix[0] = a[0] = ${run}.` : `${run - a[i]} + ${a[i]} = ${run}.`,
      hint: 'Add this number to the previous prefix value.',
      code: 'prefix[i] = prefix[i - 1] + a[i];',
    });
    p[i] = run;
  }
  const ans = (p[r] as number) - (l > 0 ? (p[l - 1] as number) : 0);
  const opts = [ans, p[r] as number, ans + (a[l] ?? 1)].filter((v, x, arr) => arr.indexOf(v) === x).sort((x, y) => x - y);
  out.push({
    rows: [
      { label: 'a', cells: a, marks: Object.fromEntries(range(l, r).map((x) => [x, 'reading' as Mark])) },
      { label: 'prefix', cells: [...p], marks: { [r]: 'changed', ...(l > 0 ? { [l - 1]: 'oob' } : {}) } },
    ],
    prompt: (
      <>
        Sum of a[{l}..{r}] in ONE step: prefix[{r}] {l > 0 ? `− prefix[${l - 1}]` : ''} = ?
      </>
    ),
    ask: { kind: 'choice', options: opts.map(String), answer: String(ans) },
    why: `${p[r]}${l > 0 ? ` − ${p[l - 1]}` : ''} = ${ans}. Any range sum is one subtraction once prefix is built.`,
    hint: 'Everything up to r, minus everything before l.',
    code: 'sum(l, r) = prefix[r] - prefix[l - 1];',
  });
  return out;
}

/** Kadane: extend the current run or start fresh. */
export function kadaneSteps(a: number[]): GameStep[] {
  const out: GameStep[] = [];
  let cur = a[0];
  let best = a[0];
  let start = 0;
  for (let i = 1; i < a.length; i++) {
    const ext = cur + a[i];
    const fresh = ext < a[i];
    const marks: Record<number, Mark> = {};
    for (let x = start; x < i; x++) marks[x] = 'done';
    marks[i] = 'reading';
    out.push({
      rows: [{ cells: a, marks, ptrs: { [i]: '▲ i' } }],
      prompt: (
        <>
          Current run sum = <b>{cur}</b>, next number = <b>{a[i]}</b>. Extend ({cur} + {a[i]} = {ext}) or start fresh at {a[i]}?
        </>
      ),
      ask: { kind: 'choice', options: [`Extend: ${ext}`, `Start fresh: ${a[i]}`], answer: fresh ? `Start fresh: ${a[i]}` : `Extend: ${ext}` },
      why: fresh ? `${a[i]} alone is bigger than ${ext}: the old run only drags it down, so start fresh.` : `${ext} ≥ ${a[i]}: keep the run going.`,
      hint: 'Pick whichever is bigger: cur + x or x alone.',
      code: 'cur = max(a[i], cur + a[i]);\nbest = max(best, cur);',
      counters: { cur, best },
    });
    if (fresh) {
      cur = a[i];
      start = i;
    } else cur = ext;
    best = Math.max(best, cur);
  }
  out[out.length - 1].counters = { cur, best };
  return out;
}

/** Big-O quiz: classify code. */
export function bigOSteps(items: { code: string; answer: string; why: string }[]): GameStep[] {
  return items.map((it) => ({
    rows: [],
    prompt: <>How does the number of steps grow with n?</>,
    code: it.code,
    ask: { kind: 'choice', options: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'], answer: it.answer },
    why: it.why,
    hint: 'Count the loops: none → O(1); one loop to n → O(n); a loop inside a loop → O(n²); halving each time → O(log n).',
  }));
}

// ===========================================================================
// Animations
// ===========================================================================

const GROWTH_N = [4, 8, 16, 32, 64, 128];

/** Big-O growth: how many steps for n items. Play doubles n; the slider sets any n. */
export function GrowthScene() {
  const { award } = useProgress();
  const [n, setN] = useState(16);
  const p = usePlayer(GROWTH_N.length, 1600, () => award('dsa-growth', 5, 'Compared growth rates'));
  useEffect(() => {
    if (p.playing || p.t > 0) setN(GROWTH_N[p.t]);
  }, [p.t, p.playing]);
  const rows = [
    { name: 'O(1)', steps: 1, ex: 'a[i], one formula' },
    { name: 'O(log n)', steps: Math.ceil(Math.log2(n)), ex: 'binary search' },
    { name: 'O(n)', steps: n, ex: 'one loop, linear search' },
    { name: 'O(n log n)', steps: Math.round(n * Math.log2(n)), ex: 'merge sort, quick sort' },
    { name: 'O(n²)', steps: n * n, ex: 'loop in a loop, bubble sort' },
  ];
  const max = n * n;
  return (
    <div className="scene viz">
      <PlayBar p={p} label="Doubling" />
      <div className="scene-controls">
        <Slider
          id="dsa-n"
          label="n (items)"
          value={n}
          min={4}
          max={128}
          onChange={(v) => {
            p.pause();
            setN(v);
          }}
        />
        <span className="text-sm muted">Play doubles n each step: 4 → 8 → 16 → … → 128</span>
      </div>
      <div className="growth">
        {rows.map((r) => (
          <div key={r.name} className="growth-row">
            <span className="growth-name">{r.name}</span>
            <div className="growth-track">
              <span className="growth-bar" style={{ width: `${Math.max(1.5, (r.steps / max) * 100)}%` }} />
            </div>
            <b className="growth-num" key={`${r.name}-${r.steps}`}>
              {r.steps.toLocaleString()}
            </b>
            <span className="growth-ex">{r.ex}</span>
          </div>
        ))}
      </div>
      <div className="viz-caption">
        <Robot mood={n > 60 ? 'sad' : 'think'} size={40} />
        <span>
          With <b>{n}</b> items, O(n²) needs <b>{(n * n).toLocaleString()}</b> steps but O(log n) only <b>{Math.ceil(Math.log2(n))}</b>. When n doubles, O(n) doubles, O(n²) becomes 4 times bigger,
          and O(log n) grows by just 1!
        </span>
      </div>
    </div>
  );
}

const RACE_A = Array.from({ length: 31 }, (_, k) => 3 + k * 3);

/** Linear vs binary search, one check per tick for both, with sliding pointers. */
export function SearchRaceScene() {
  const [key, setKey] = useState(78);
  return (
    <div className="scene viz">
      <div className="scene-controls">
        <span className="text-sm">Find:</span>
        <div className="seg">
          {[6, 48, 78, 93, 50].map((v) => (
            <button key={v} className={key === v ? 'on' : ''} onClick={() => setKey(v)}>
              {v === 50 ? '50 (not in list)' : v}
            </button>
          ))}
        </div>
      </div>
      <RacePlayer key={key} target={key} />
    </div>
  );
}

function RacePlayer({ target }: { target: number }) {
  const { award } = useProgress();
  const a = RACE_A;
  const lin = useMemo(() => {
    const s: number[] = [];
    for (let i = 0; i < a.length; i++) {
      s.push(i);
      if (a[i] === target) break;
    }
    return s;
  }, [a, target]);
  const bin = useMemo(() => {
    const s: { lo: number; hi: number; mid: number }[] = [];
    let lo = 0;
    let hi = a.length - 1;
    while (lo <= hi) {
      const mid = Math.floor((lo + hi) / 2);
      s.push({ lo, hi, mid });
      if (a[mid] === target) break;
      if (target < a[mid]) hi = mid - 1;
      else lo = mid + 1;
    }
    return s;
  }, [a, target]);
  const p = usePlayer(Math.max(lin.length, bin.length) + 1, 900, () => award('dsa-race', 5, 'Raced linear vs binary search'));
  const t = p.t;
  const lt = Math.min(t, lin.length);
  const bt = Math.min(t, bin.length);
  const linDone = lt === lin.length && t > 0;
  const binDone = bt === bin.length && t > 0;
  const linFound = a[lin[lin.length - 1]] === target;
  const binFound = a[bin[bin.length - 1].mid] === target;

  const lMarks: Record<number, PMark> = {};
  for (let i = 0; i < lt - 1; i++) lMarks[i] = 'dim';
  if (lt > 0) lMarks[lin[lt - 1]] = a[lin[lt - 1]] === target ? 'match' : linDone ? 'bad' : 'reading';
  const bc = bt > 0 ? bin[bt - 1] : null;
  const bMarks: Record<number, PMark> = {};
  if (bc) {
    a.forEach((_, i) => {
      if (i < bc.lo || i > bc.hi) bMarks[i] = 'dim';
    });
    bMarks[bc.mid] = a[bc.mid] === target ? 'match' : binDone ? 'bad' : 'reading';
  }
  const status = (done: boolean, found: boolean, idx: number) =>
    !done ? <span className="frame-badge">{t === 0 ? 'ready' : 'searching…'}</span> : found ? <span className="race-res ok">found at [{idx}] ✓</span> : <span className="race-res bad">not found ✗</span>;

  return (
    <>
      <PlayBar p={p} label="Check" />
      <div className="race-lane">
        <div className="race-head">
          <b>Linear search</b>
          <span className="frame-badge on">{lt} checks</span>
          {status(linDone, linFound, lin[lin.length - 1])}
        </div>
        <PtrArray cells={a} marks={lMarks} ptrs={lt > 0 ? [{ name: 'i', at: lin[lt - 1], color: 'orange' }] : []} cell={28} gap={3} index={false} />
        <span className="race-say">{lt === 0 ? 'Starts at the first box.' : `checks a[${lin[lt - 1]}] = ${a[lin[lt - 1]]}${a[lin[lt - 1]] === target ? ' = ' + target + ' ✓' : linDone ? ' ≠ ' + target + ', and that was the last box.' : ' ≠ ' + target + ', next box'}`}</span>
      </div>
      <div className="race-lane">
        <div className="race-head">
          <b>Binary search</b>
          <span className="frame-badge on">{bt} checks</span>
          {status(binDone, binFound, bin[bin.length - 1].mid)}
        </div>
        <PtrArray
          cells={a}
          marks={bMarks}
          ptrs={
            bc
              ? [
                  { name: 'mid', at: bc.mid, color: 'orange' },
                  { name: 'low', at: bc.lo, color: 'blue', side: 'bottom' },
                  { name: 'high', at: bc.hi, color: 'purple', side: 'bottom' },
                ]
              : []
          }
          cell={28}
          gap={3}
          index={false}
        />
        <span className="race-say">
          {!bc
            ? 'Starts in the MIDDLE.'
            : a[bc.mid] === target
              ? `a[${bc.mid}] = ${a[bc.mid]} = ${target} ✓`
              : binDone
                ? `a[${bc.mid}] = ${a[bc.mid]} ≠ ${target}, and no boxes are left between low and high.`
                : `a[${bc.mid}] = ${a[bc.mid]}: ${target} ${target < a[bc.mid] ? '<' : '>'} ${a[bc.mid]}, so throw away the ${target < a[bc.mid] ? 'RIGHT' : 'LEFT'} half.`}
        </span>
      </div>
      <div className="viz-caption">
        <Robot mood={linDone && binDone ? 'celebrate' : 'think'} size={40} />
        <span>
          {t === 0 ? (
            <>
              31 sorted numbers. Both searches make <b>one check per tick</b>. Press Play.
            </>
          ) : linDone && binDone ? (
            <>
              Linear needed <b>{lin.length}</b> checks, binary only <b>{bin.length}</b>. For 1,000,000 items: up to 1,000,000 checks vs just 20!
            </>
          ) : (
            <>Linear moves one box at a time. Binary looks at the middle and throws away HALF of what is left every check.</>
          )}
        </span>
      </div>
    </>
  );
}

/** Best / average / worst time and extra memory of an algorithm. */
export function ComplexityCard({ name, best, avg, worst, space, note }: { name: string; best: string; avg: string; worst: string; space: string; note?: ReactNode }) {
  return (
    <div className="cx-card">
      <div className="cx-title">
        <b>{name}</b>
        <span className="text-xs muted">complexity card</span>
      </div>
      <div className="cx-grid">
        {[
          ['Best case', best],
          ['Average', avg],
          ['Worst case', worst],
          ['Extra memory', space],
        ].map(([k, v]) => (
          <div key={k} className="cx-cell">
            <span>{k}</span>
            <b>{v}</b>
          </div>
        ))}
      </div>
      {note && <div className="text-sm">{note}</div>}
    </div>
  );
}

const MT_START = [38, 27, 43, 3, 9, 82, 10, 5];
const MT_RANK = Object.fromEntries([...MT_START].sort((x, y) => x - y).map((v, k) => [v, k]));
const mtTint = (v: number) => {
  const h = Math.round((MT_RANK[v] * 300) / 8);
  return { background: `hsl(${h} 85% 93%)`, borderColor: `hsl(${h} 65% 55%)` };
};
const MT_SPLIT = [1, 2, 4, 8].map((parts) => Array.from({ length: parts }, (_, k) => MT_START.slice((k * 8) / parts, ((k + 1) * 8) / parts)));
const MT_MERGE = [4, 2, 1].map((parts) => Array.from({ length: parts }, (_, k) => [...MT_START.slice((k * 8) / parts, ((k + 1) * 8) / parts)].sort((x, y) => x - y)));

/** How a merge of two sorted groups goes, in words. */
function mergeStory(L: number[], R: number[]) {
  const parts: string[] = [];
  let i = 0;
  let j = 0;
  while (i < L.length && j < R.length) {
    if (L[i] <= R[j]) parts.push(`${L[i]} vs ${R[j]} → take ${L[i++]}`);
    else parts.push(`${L[i]} vs ${R[j]} → take ${R[j++]}`);
  }
  const rest = [...L.slice(i), ...R.slice(j)];
  if (rest.length) parts.push(`copy the rest: ${rest.join(', ')}`);
  return parts;
}

type MTFrame = { kind: 'split'; level: number } | { kind: 'merge'; level: number; group: number };
const MT_FRAMES: MTFrame[] = [
  { kind: 'split', level: 0 },
  { kind: 'split', level: 1 },
  { kind: 'split', level: 2 },
  { kind: 'split', level: 3 },
  ...MT_MERGE.flatMap((lvl, L) => lvl.map((_, g) => ({ kind: 'merge' as const, level: L, group: g }))),
];

/** Merge sort as a tree: split level by level, then merge back up ONE PAIR AT A TIME. */
export function MergeTreeScene() {
  const { award } = useProgress();
  const p = usePlayer(MT_FRAMES.length, 2200, () => award('dsa-mergetree', 5, 'Watched merge sort'));
  const f = MT_FRAMES[p.t];
  const splitShown = f.kind === 'split' ? f.level : 3;
  // source row of the current merge: split row 3 for merge level 0, else the previous merge row
  const srcRow = f.kind === 'merge' ? (f.level === 0 ? { kind: 'split', idx: 3 } : { kind: 'merge', idx: f.level - 1 }) : null;
  const L = f.kind === 'merge' ? (f.level === 0 ? MT_SPLIT[3] : MT_MERGE[f.level - 1])[f.group * 2] : [];
  const R = f.kind === 'merge' ? (f.level === 0 ? MT_SPLIT[3] : MT_MERGE[f.level - 1])[f.group * 2 + 1] : [];
  const story = f.kind === 'merge' ? mergeStory(L, R) : [];

  const group = (g: number[], key: string, cls: string) => (
    <div key={key} className={`mt-group ${cls}`}>
      {g.map((v, vi) => (
        <span key={vi} className="mt-cell" style={cls.includes('ph') ? undefined : mtTint(v)}>
          {cls.includes('ph') ? '' : v}
        </span>
      ))}
    </div>
  );
  const rows: ReactNode[] = [];
  MT_SPLIT.slice(0, splitShown + 1).forEach((lvl, li) => {
    const isCur = f.kind === 'split' && f.level === li;
    const isSrc = srcRow?.kind === 'split' && srcRow.idx === li;
    rows.push(
      <div key={`s${li}`} className={`mt-level split ${isCur ? 'cur' : ''} ${isSrc ? 'src-row' : ''} ${!isCur && !isSrc ? 'old' : ''}`}>
        <span className="mt-tag">{li === 0 ? 'start' : `split ${li}`}</span>
        <div className="mt-groups">{lvl.map((g, gi) => group(g, `${li}-${gi}`, isSrc && f.kind === 'merge' && (gi === f.group * 2 || gi === f.group * 2 + 1) ? 'src' : ''))}</div>
      </div>,
    );
  });
  if (f.kind === 'merge') {
    for (let li = 0; li <= f.level; li++) {
      const isCur = li === f.level;
      const isSrc = srcRow?.kind === 'merge' && srcRow.idx === li;
      rows.push(
        <div key={`m${li}`} className={`mt-level merge ${isCur ? 'cur' : ''} ${!isCur && !isSrc ? 'old' : ''}`}>
          <span className="mt-tag">merge {li + 1}</span>
          <div className="mt-groups">
            {MT_MERGE[li].map((g, gi) => {
              if (!isCur) return group(g, `m${li}-${gi}`, isSrc && (gi === f.group * 2 || gi === f.group * 2 + 1) ? 'src' : '');
              if (gi < f.group) return group(g, `m${li}-${gi}`, '');
              if (gi === f.group) return group(g, `m${li}-${gi}-new`, 'new');
              return group(g, `m${li}-${gi}`, 'ph');
            })}
          </div>
        </div>,
      );
    }
  }
  const finished = p.t === MT_FRAMES.length - 1;
  return (
    <div className="scene viz">
      <PlayBar p={p} label="Step" />
      <div className="mt-levels">{rows}</div>
      {f.kind === 'merge' && (
        <div className="mt-story" key={p.t}>
          <b>
            Merging [{L.join(' ')}] + [{R.join(' ')}]:
          </b>
          {story.map((s, k) => (
            <span key={k} style={{ animationDelay: `${k * 0.25}s` }}>
              {s}
            </span>
          ))}
        </div>
      )}
      <div className="viz-caption">
        <Robot mood={finished ? 'celebrate' : 'think'} size={40} />
        <span>
          {f.kind === 'split'
            ? f.level === 0
              ? '8 unsorted numbers (each has its own colour, so you can follow it). Press Play, or step with ⏭.'
              : f.level === 3
                ? 'Every group has just 1 number, and a single number is already sorted! Now merge back up, two groups at a time.'
                : `Split every group into two halves (level ${f.level}).`
            : finished
              ? 'Sorted! 3 levels of splitting (log₂8 = 3) and 3 levels of merging, about n work per level: O(n log n).'
              : `The two orange groups are each sorted. Merge them by always taking the SMALLER front number. The result (green) is sorted too.`}
        </span>
      </div>
    </div>
  );
}
