import { useMemo, useState, type ReactNode } from 'react';
import { useProgress } from '@/lib/progress';
import { PlayBar, usePlayer } from './PlayBar';
import { Robot } from './Robot';

// ===========================================================================
// Building blocks
// ===========================================================================

export type PColor = 'blue' | 'orange' | 'green' | 'purple' | 'red' | 'gray';
export type PMark = 'reading' | 'changed' | 'done' | 'dim' | 'oob' | 'pivot' | 'match' | 'bad' | 'big' | '';

export interface Ptr {
  name: string;
  at: number;
  color?: PColor;
  side?: 'top' | 'bottom';
}

const LANE = 28;

/**
 * An array whose pointers are arrows that SLIDE from box to box, with an optional
 * window frame that slides too. Boxes can be clickable for the games.
 */
export function PtrArray({
  cells,
  marks = {},
  ptrs = [],
  frame,
  cell = 48,
  gap = 6,
  index = true,
  onPick,
  reveal,
  wrong,
  notes,
}: {
  cells: (number | string)[];
  marks?: Record<number, PMark>;
  ptrs?: Ptr[];
  frame?: { from: number; to: number; color?: PColor };
  cell?: number;
  gap?: number;
  index?: boolean;
  onPick?: (k: number) => void;
  reveal?: number;
  wrong?: number;
  /** small text shown above a box, e.g. "−2" / "+6" */
  notes?: Record<number, { text: string; tone: 'in' | 'out' }>;
}) {
  const step = cell + gap;
  const width = cells.length * step - gap;
  const shown = ptrs.filter((p) => p.at >= 0 && p.at < cells.length);
  const level: number[] = [];
  const seen: Record<string, number> = {};
  shown.forEach((p, k) => {
    const key = `${p.side ?? 'top'}:${p.at}`;
    level[k] = seen[key] ?? 0;
    seen[key] = level[k] + 1;
  });
  const lv = (side: 'top' | 'bottom') => Math.max(0, ...shown.map((p, k) => ((p.side ?? 'top') === side ? level[k] + 1 : 0)));
  const topLv = Math.max(lv('top'), notes ? 1 : 0);
  const botLv = lv('bottom');
  const topPad = topLv * LANE + (topLv ? 4 : 0);
  return (
    <div className="pa-scroll">
      <div className="pa" style={{ width, paddingTop: topPad, paddingBottom: botLv * LANE + (botLv ? 4 : 0) }}>
        <div className="pa-cells" style={{ gap }}>
          {cells.map((c, k) => {
            const cls = `pa-cell ${marks[k] ?? ''} ${reveal === k ? 'reveal' : ''} ${wrong === k ? 'wrong' : ''} ${onPick ? 'pick' : ''}`;
            const inner = (
              <span key={String(c)} className="pa-val">
                {String(c)}
              </span>
            );
            return onPick ? (
              <button key={k} className={cls} style={{ width: cell, height: cell }} onClick={() => onPick(k)} aria-label={`box ${k}: ${c}`}>
                {inner}
              </button>
            ) : (
              <span key={k} className={cls} style={{ width: cell, height: cell }}>
                {inner}
              </span>
            );
          })}
        </div>
        {index && (
          <div className="pa-idx" style={{ gap }}>
            {cells.map((_, k) => (
              <span key={k} style={{ width: cell }}>
                [{k}]
              </span>
            ))}
          </div>
        )}
        {frame && (
          <span
            className={`pa-frame c-${frame.color ?? 'orange'}`}
            style={{ left: frame.from * step - 6, width: (frame.to - frame.from + 1) * step - gap + 12, top: topPad - 6, height: cell + 12 }}
          />
        )}
        {notes &&
          Object.entries(notes).map(([k, n]) => (
            <span key={`${k}-${n.text}`} className={`pa-note ${n.tone}`} style={{ left: Number(k) * step + cell / 2, top: topPad - LANE }}>
              {n.text}
            </span>
          ))}
        {shown.map((p, k) => {
          const side = p.side ?? 'top';
          const x = p.at * step + cell / 2;
          const style = side === 'top' ? { left: x, top: (topLv - 1 - level[k]) * LANE } : { left: x, bottom: level[k] * LANE };
          return (
            <span key={`${side}-${p.name}`} className={`pa-ptr ${side} c-${p.color ?? 'blue'}`} style={style}>
              {side === 'top' ? (
                <>
                  <b>{p.name}</b>
                  <i>▼</i>
                </>
              ) : (
                <>
                  <i>▲</i>
                  <b>{p.name}</b>
                </>
              )}
            </span>
          );
        })}
      </div>
    </div>
  );
}

export interface TowerItem {
  key: string;
  label: ReactNode;
  tone?: PColor;
}

/** A stack drawn as a jar: items go in at the top and come out of the top. */
export function StackTower({ items, popped, stamp, title = 'stack', capacity }: { items: TowerItem[]; popped?: TowerItem | null; stamp: number; title?: string; capacity?: number }) {
  return (
    <div className="st-wrap">
      <span className="st-title">{title}</span>
      <div className="st-ghost-zone">
        {popped && (
          <span key={`ghost-${stamp}`} className={`st-item ghost t-${popped.tone ?? 'blue'}`}>
            {popped.label}
          </span>
        )}
      </div>
      <div className="st-jar" style={capacity ? { minHeight: capacity * 44 + 10 } : undefined}>
        {items.length === 0 && <span className="st-empty">empty</span>}
        {items.map((it, k) => (
          <div key={it.key} className={`st-row ${k === items.length - 1 ? 'top' : ''}`}>
            <span className="st-index">[{k}]</span>
            <span className={`st-item t-${it.tone ?? 'blue'}`}>{it.label}</span>
            {k === items.length - 1 && <span className="st-toplabel">← TOP</span>}
          </div>
        ))}
      </div>
      <span className="st-topval">
        top = <b>{items.length - 1}</b>
      </span>
    </div>
  );
}

/**
 * A circular queue drawn as a ring. frontPos / rearPos are counted moves (they only grow),
 * so the arrows travel round the ring, even across the wrap from the last box to box 0.
 */
export function RingQueue({
  cap,
  q,
  frontPos,
  rearPos,
  count,
  onPick,
  reveal,
  wrong,
  flash,
  size = 310,
}: {
  cap: number;
  q: (number | string)[];
  frontPos: number;
  rearPos: number;
  count: number;
  onPick?: (k: number) => void;
  reveal?: number;
  wrong?: number;
  flash?: { at: number; kind: 'in' | 'out' };
  size?: number;
}) {
  const c = size / 2;
  const R = c - 56;
  const deg = 360 / cap;
  return (
    <div className="rq" style={{ width: size, height: size }}>
      <span className="rq-ring" style={{ width: R * 2, height: R * 2, left: c - R, top: c - R }} />
      {q.map((v, k) => {
        const a = ((k * deg - 90) * Math.PI) / 180;
        const x = c + R * Math.cos(a);
        const y = c + R * Math.sin(a);
        const cls = `rq-slot ${v === '' ? 'free' : ''} ${flash?.at === k ? `flash-${flash.kind}` : ''} ${reveal === k ? 'reveal' : ''} ${wrong === k ? 'wrong' : ''} ${onPick ? 'pick' : ''}`;
        const inner = (
          <>
            <span className="rq-i">[{k}]</span>
            <span key={String(v)} className="rq-v">
              {v === '' ? '' : String(v)}
            </span>
          </>
        );
        const style = { left: x - 25, top: y - 25 };
        return onPick ? (
          <button key={k} className={cls} style={style} onClick={() => onPick(k)} aria-label={`box ${k}`}>
            {inner}
          </button>
        ) : (
          <span key={k} className={cls} style={style}>
            {inner}
          </span>
        );
      })}
      <span className="rq-arm" style={{ left: c, top: c, transform: `rotate(${frontPos * deg}deg)` }}>
        <span className="rq-line c-orange" style={{ height: Math.max(8, R - 80), top: -(R - 27) }} />
        <span className="rq-chip c-orange" style={{ transform: `translate(-50%, -50%) translateY(-44px) rotate(${-frontPos * deg}deg)` }}>
          front
        </span>
      </span>
      <span className="rq-arm" style={{ left: c, top: c, transform: `rotate(${rearPos * deg}deg)` }}>
        <span className="rq-chip c-green" style={{ transform: `translate(-50%, -50%) translateY(${-(R + 42)}px) rotate(${-rearPos * deg}deg)` }}>
          {rearPos < 0 ? "rear = −1" : "rear"}
        </span>
      </span>
      <span className="rq-dot" style={{ left: c, top: c }} title={`${count} of ${cap} boxes used`} />
    </div>
  );
}

function Caption({ mood, children }: { mood: 'talk' | 'think' | 'happy' | 'sad' | 'celebrate' | 'work'; children: ReactNode }) {
  return (
    <div className="viz-caption">
      <Robot mood={mood} size={40} />
      <span>{children}</span>
    </div>
  );
}

// ===========================================================================
// Stack: undo in a text editor
// ===========================================================================

export function UndoStackScene() {
  const { award } = useProgress();
  const frames = useMemo(() => {
    const ops: (string | 'undo')[] = ['C', 'A', 'T', 'undo', 'R', 'undo', 'undo'];
    const out: { text: string; items: TowerItem[]; popped: TowerItem | null; key: string; say: ReactNode; code: string; mood: 'talk' | 'happy' | 'think' }[] = [
      { text: '', items: [], popped: null, key: '', say: 'An empty document and an empty undo stack. Every action you do is pushed on the stack.', code: 'int top = -1;   // empty', mood: 'talk' },
    ];
    let items: TowerItem[] = [];
    let text = '';
    ops.forEach((op, n) => {
      if (op === 'undo') {
        const last = items[items.length - 1];
        items = items.slice(0, -1);
        text = text.slice(0, -1);
        out.push({
          text,
          items,
          popped: last,
          key: 'Ctrl+Z',
          say: (
            <>
              <b>Ctrl+Z (undo)!</b> Which action is undone? The <b>LAST</b> one: "{String(last.key.split('-')[0])}". pop() takes the item from the <b>TOP</b>. Last in, first out.
            </>
          ),
          code: 'x = st[top];  top--;   // pop',
          mood: 'think',
        });
      } else {
        const it: TowerItem = { key: `${op}-${n}`, label: `typed ${op}`, tone: (['blue', 'green', 'purple', 'orange'] as PColor[])[n % 4] };
        items = [...items, it];
        text += op;
        out.push({
          text,
          items,
          popped: null,
          key: op,
          say: (
            <>
              You type <b>{op}</b>. The editor remembers it: <b>push</b> "typed {op}" on <b>top</b> of the stack.
            </>
          ),
          code: `top++;  st[top] = '${op}';   // push`,
          mood: 'happy',
        });
      }
    });
    return out;
  }, []);
  const p = usePlayer(frames.length, 1700, () => award('dsa-undo', 5, 'Watched the undo stack'));
  const f = frames[p.t];
  return (
    <div className="scene viz">
      <PlayBar p={p} />
      <div className="viz-stage">
        <div className="undo-editor">
          <div className="undo-bar">
            <span />
            <span />
            <span />
            notes.txt
          </div>
          <div className="undo-text">
            {f.text}
            <span className="undo-cursor" />
          </div>
          <div className="undo-keys">
            {f.key && (
              <span key={`k-${p.t}`} className={`undo-key ${f.key === 'Ctrl+Z' ? 'undo' : ''}`}>
                {f.key}
              </span>
            )}
          </div>
        </div>
        <StackTower items={f.items} popped={f.popped} stamp={p.t} title="undo stack" capacity={3} />
      </div>
      <div className="mini-code viz-code">{f.code}</div>
      <Caption mood={f.mood}>{f.say}</Caption>
    </div>
  );
}

// ===========================================================================
// Stack: brackets (like BODMAS)
// ===========================================================================

const OPEN = '([{';
const CLOSE = ')]}';
const PAIR: Record<string, string> = { ')': '(', ']': '[', '}': '{' };
const TONE: Record<string, PColor> = { '(': 'blue', ')': 'blue', '[': 'green', ']': 'green', '{': 'orange', '}': 'orange' };

export interface BracketState {
  pos: number;
  stack: number[];
  matched: Set<number>;
  error: number | null;
  verdict: 'balanced' | 'mismatch' | 'unclosed' | null;
}

/** One state per bracket read (numbers and signs are skipped), plus the end check. */
export function bracketStates(text: string) {
  const out: { st: BracketState; action: 'start' | 'push' | 'pop' | 'mismatch' | 'empty' | 'end'; ch: string; popped: number | null }[] = [];
  const stack: number[] = [];
  const matched = new Set<number>();
  out.push({ st: { pos: -1, stack: [], matched: new Set(), error: null, verdict: null }, action: 'start', ch: '', popped: null });
  for (let k = 0; k < text.length; k++) {
    const c = text[k];
    if (OPEN.includes(c)) {
      stack.push(k);
      out.push({ st: { pos: k, stack: [...stack], matched: new Set(matched), error: null, verdict: null }, action: 'push', ch: c, popped: null });
    } else if (CLOSE.includes(c)) {
      const top = stack[stack.length - 1];
      if (top !== undefined && text[top] === PAIR[c]) {
        stack.pop();
        matched.add(top);
        matched.add(k);
        out.push({ st: { pos: k, stack: [...stack], matched: new Set(matched), error: null, verdict: null }, action: 'pop', ch: c, popped: top });
      } else {
        out.push({ st: { pos: k, stack: [...stack], matched: new Set(matched), error: k, verdict: 'mismatch' }, action: top === undefined ? 'empty' : 'mismatch', ch: c, popped: null });
        return out;
      }
    }
  }
  out.push({ st: { pos: text.length, stack: [...stack], matched: new Set(matched), error: null, verdict: stack.length ? 'unclosed' : 'balanced' }, action: 'end', ch: '', popped: null });
  return out;
}

export function BracketText({ text, st }: { text: string; st: BracketState }) {
  return (
    <div className="br-text">
      {[...text].map((c, k) => {
        const isB = OPEN.includes(c) || CLOSE.includes(c);
        const cls = !isB
          ? 'plain'
          : st.error === k
            ? 'err'
            : st.matched.has(k)
              ? `matched t-${TONE[c]}`
              : st.stack.includes(k)
                ? `open t-${TONE[c]}`
                : k < st.pos
                  ? ''
                  : 'later';
        return (
          <span key={k} className={`br-ch ${cls} ${st.pos === k ? 'cur' : ''} ${isB ? 'b' : ''}`}>
            {c}
            {st.pos === k && <i className="br-arrow">▲</i>}
          </span>
        );
      })}
    </div>
  );
}

export function bracketTower(text: string, st: BracketState): TowerItem[] {
  return st.stack.map((k) => ({ key: `b-${k}`, label: <span className="br-plate">{text[k]}</span>, tone: TONE[text[k]] }));
}

const BR_EXAMPLES = [
  { name: '✓ Balanced', text: '{2×[3+(4−1)]}' },
  { name: '✗ Wrong order', text: '[2×(3+4])' },
  { name: '✗ Never closed', text: '((2+3)×4' },
];

export function BracketScene() {
  const [ex, setEx] = useState(0);
  return (
    <div className="scene viz">
      <div className="scene-controls">
        <span className="text-sm">Example:</span>
        <div className="seg">
          {BR_EXAMPLES.map((e, k) => (
            <button key={e.name} className={ex === k ? 'on' : ''} onClick={() => setEx(k)}>
              {e.name}
            </button>
          ))}
        </div>
      </div>
      <BracketPlayer key={ex} text={BR_EXAMPLES[ex].text} />
    </div>
  );
}

function BracketPlayer({ text }: { text: string }) {
  const { award } = useProgress();
  const states = useMemo(() => bracketStates(text), [text]);
  const p = usePlayer(states.length, 1800, () => award('dsa-brackets', 5, 'Watched bracket matching'));
  const s = states[p.t];
  const top = s.st.stack.length ? text[s.st.stack[s.st.stack.length - 1]] : null;
  let say: ReactNode;
  let mood: 'talk' | 'happy' | 'think' | 'sad' | 'celebrate' = 'talk';
  if (s.action === 'start') say = <>Read the expression left to right, like you solve BODMAS. Numbers and signs don't matter here, only the <b>brackets</b>.</>;
  else if (s.action === 'push') {
    say = (
      <>
        <b>'{s.ch}'</b> OPENS a bracket → <b>push</b> it. It is now on TOP: the next closing bracket must close <b>this one first</b>.
      </>
    );
    mood = 'happy';
  } else if (s.action === 'pop') {
    say = (
      <>
        <b>'{s.ch}'</b> CLOSES. The top of the stack is <b>'{PAIR[s.ch]}'</b>: they are a pair! → <b>pop</b> it. This pair is done (same colour).
      </>
    );
    mood = 'happy';
  } else if (s.action === 'mismatch') {
    say = (
      <>
        <b>'{s.ch}'</b> closes, but the TOP is <b>'{top}'</b>. The last bracket opened was '{top}', so it must be closed FIRST with '{CLOSE[OPEN.indexOf(top!)]}'. → <b>NOT balanced</b>.
      </>
    );
    mood = 'sad';
  } else if (s.action === 'empty') {
    say = (
      <>
        <b>'{s.ch}'</b> closes, but the stack is EMPTY: nothing was opened. → <b>NOT balanced</b>.
      </>
    );
    mood = 'sad';
  } else {
    say =
      s.st.verdict === 'balanced' ? (
        <>
          The expression is over and the stack is <b>empty</b>: every bracket was closed, inside first. → <b>BALANCED ✓</b>
        </>
      ) : (
        <>
          The expression is over but the stack still holds <b>'{s.st.stack.map((k) => text[k]).join(' ')}'</b>: opened, never closed. → <b>NOT balanced</b>.
        </>
      );
    mood = s.st.verdict === 'balanced' ? 'celebrate' : 'sad';
  }
  return (
    <>
      <PlayBar p={p} />
      <div className="viz-stage">
        <div className="br-left">
          <BracketText text={text} st={s.st} />
          {s.st.verdict && <span className={`br-verdict ${s.st.verdict === 'balanced' ? 'ok' : 'bad'}`}>{s.st.verdict === 'balanced' ? 'BALANCED ✓' : 'NOT BALANCED ✗'}</span>}
          <div className="br-legend">
            <span className="br-ch b open t-blue">(</span> open, waiting on the stack
            <span className="br-ch b matched t-green">]</span> closed pair
          </div>
        </div>
        <StackTower items={bracketTower(text, s.st)} popped={s.action === 'pop' && s.popped !== null ? { key: 'g', label: <span className="br-plate">{text[s.popped]}</span>, tone: TONE[text[s.popped]] } : null} stamp={p.t} capacity={3} />
      </div>
      <div className="mini-code viz-code">{s.action === 'push' ? 'push(c);' : s.action === 'pop' ? 'if (st[top] == pair(c)) pop();' : s.action === 'end' ? 'balanced = (top == -1);' : s.action === 'start' ? 'for each character c:' : 'return 0;   // not balanced'}</div>
      <Caption mood={mood}>{say}</Caption>
    </>
  );
}

// ===========================================================================
// Queue: a line at the ticket counter
// ===========================================================================

const PERSON_COLORS = ['#2970ff', '#039855', '#f08a24', '#9b51e0', '#d92d20', '#0e9384'];

export function QueueLineScene() {
  const { award } = useProgress();
  const frames = useMemo(() => {
    const ops: (number | 'serve')[] = [10, 20, 30, 'serve', 40, 'serve', 50];
    let line: number[] = [];
    const out: { line: number[]; left: number | null; joined: number | null; say: ReactNode; code: string }[] = [
      { line: [], left: null, joined: null, say: 'The ticket counter opens. The line (queue) is empty.', code: 'front = 0;  rear = -1;' },
    ];
    for (const op of ops) {
      if (op === 'serve') {
        const who = line[0];
        line = line.slice(1);
        out.push({ line, left: who, joined: null, say: <>The counter serves the <b>FRONT</b> person: token <b>{who}</b> came first, so leaves first. Everyone moves up. <b>First In, First Out.</b></>, code: 'x = q[front];  front++;   // dequeue' });
      } else {
        line = [...line, op];
        out.push({ line, left: null, joined: op, say: <>Token <b>{op}</b> arrives and joins at the <b>REAR</b> (the back). Nobody can cut the line!</>, code: `rear++;  q[rear] = ${op};   // enqueue` });
      }
    }
    return out;
  }, []);
  const p = usePlayer(frames.length, 1700, () => award('dsa-queue-line', 5, 'Watched a queue'));
  const f = frames[p.t];
  const STEP = 74;
  return (
    <div className="scene viz">
      <PlayBar p={p} />
      <div className="ql-stage">
        <div className="ql-counter">
          <span>🎫</span>
          <b>Counter</b>
        </div>
        <div className="ql-line" style={{ width: 4 * STEP + 20 }}>
          {f.left !== null && (
            <span key={`p-${f.left}`} className="ql-person leaving" style={{ left: -STEP, ['--pc' as string]: PERSON_COLORS[(f.left / 10) % 6] }}>
              <span className="ql-head" />
              <span className="ql-body">{f.left}</span>
            </span>
          )}
          {f.line.map((id, k) => (
            <span key={`p-${id}`} className={`ql-person ${f.joined === id ? 'joining' : ''}`} style={{ left: 10 + k * STEP, ['--pc' as string]: PERSON_COLORS[(id / 10) % 6] }}>
              <span className="ql-head" />
              <span className="ql-body">{id}</span>
            </span>
          ))}
          {f.line.length > 0 && (
            <span className="ql-tag c-orange" style={{ left: 10 + 26 }}>
              FRONT
            </span>
          )}
          {f.line.length > 0 && (
            <span className="ql-tag c-green low" style={{ left: 10 + (f.line.length - 1) * STEP + 26 }}>
              REAR
            </span>
          )}
          {f.line.length === 0 && <span className="ql-empty">empty line</span>}
        </div>
        <span className="ql-join">← join here</span>
      </div>
      <div className="mini-code viz-code">{f.code}</div>
      <Caption mood={f.left !== null ? 'happy' : 'talk'}>{f.say}</Caption>
    </div>
  );
}

// ===========================================================================
// Circular queue on a ring
// ===========================================================================

export interface CQState {
  q: (number | '')[];
  frontPos: number;
  rearPos: number;
  count: number;
}

export function cqStates(cap: number, ops: (number | 'deq')[]) {
  const q: (number | '')[] = Array(cap).fill('');
  let frontPos = 0;
  let rearPos = -1;
  let count = 0;
  const mod = (x: number) => ((x % cap) + cap) % cap;
  const out: { st: CQState; op: number | 'deq' | null; at: number; val: number | ''; full: boolean; wrapped: boolean; say: string }[] = [
    { st: { q: [...q], frontPos, rearPos, count }, op: null, at: -1, val: '', full: false, wrapped: false, say: '' },
  ];
  for (const op of ops) {
    if (op === 'deq') {
      const at = mod(frontPos);
      const val = q[at];
      q[at] = '';
      frontPos++;
      count--;
      out.push({ st: { q: [...q], frontPos, rearPos, count }, op, at, val, full: false, wrapped: mod(frontPos) === 0, say: '' });
    } else if (count === cap) {
      out.push({ st: { q: [...q], frontPos, rearPos, count }, op, at: -1, val: op, full: true, wrapped: false, say: '' });
    } else {
      const before = rearPos < 0 ? -1 : mod(rearPos);
      rearPos++;
      const at = mod(rearPos);
      q[at] = op;
      count++;
      out.push({ st: { q: [...q], frontPos, rearPos, count }, op, at, val: op, full: false, wrapped: before === cap - 1, say: '' });
    }
  }
  return out;
}

const CQ_DEMO: (number | 'deq')[] = [10, 20, 30, 40, 'deq', 'deq', 50, 60, 70, 'deq'];

export function CircularQueueScene({ cap = 5, ops = CQ_DEMO }: { cap?: number; ops?: (number | 'deq')[] }) {
  const { award } = useProgress();
  const states = useMemo(() => cqStates(cap, ops), [cap, ops]);
  const p = usePlayer(states.length, 1800, () => award('dsa-cq-ring', 5, 'Watched a circular queue'));
  const s = states[p.t];
  const mod = (x: number) => ((x % cap) + cap) % cap;
  const prev = states[Math.max(0, p.t - 1)].st;
  let say: ReactNode = (
    <>
      An empty circular queue with {cap} boxes. front = 0, rear = −1. Think of the boxes on a <b>ring</b>: after box {cap - 1} comes box 0 again.
    </>
  );
  let code = 'front = 0;  rear = -1;  count = 0;';
  if (s.op === 'deq') {
    say = (
      <>
        dequeue(): the FRONT item <b>{s.val}</b> leaves. front moves on: ({mod(prev.frontPos)} + 1) % {cap} = <b>{mod(s.st.frontPos)}</b>.{s.wrapped && <b> front wrapped around to 0!</b>}
      </>
    );
    code = `x = q[front];\nfront = (front + 1) % ${cap};  count--;`;
  } else if (s.full) {
    say = (
      <>
        enqueue({s.val}): count = {cap}, every box is used. <b>Queue full</b>, {s.val} is rejected.
      </>
    );
    code = `if (count == ${cap}) { printf("full"); return; }`;
  } else if (s.op !== null) {
    say = s.wrapped ? (
      <>
        enqueue({s.val}): rear = ({cap - 1} + 1) % {cap} = <b>0</b>. rear <b>WRAPS AROUND</b> to box 0, which became free when 10 left. No space is wasted!
      </>
    ) : (
      <>
        enqueue({s.val}): rear = ({prev.rearPos < 0 ? -1 : mod(prev.rearPos)} + 1) % {cap} = <b>{mod(s.st.rearPos)}</b>, then store {s.val} there.
      </>
    );
    code = `rear = (rear + 1) % ${cap};\nq[rear] = ${s.val};  count++;`;
  }
  return (
    <div className="scene viz">
      <PlayBar p={p} />
      <div className="viz-stage">
        <RingQueue cap={cap} q={s.st.q} frontPos={s.st.frontPos} rearPos={s.st.rearPos} count={s.st.count} flash={s.at >= 0 ? { at: s.at, kind: s.op === 'deq' ? 'out' : 'in' } : undefined} />
        <div className="cq-side">
          <div className="tp-score">
            <span>
              count <b>{s.st.count}</b> / {cap}
            </span>
            <span>
              front = <b>{mod(s.st.frontPos)}</b>
            </span>
            <span>
              rear = <b>{s.st.rearPos < 0 ? -1 : mod(s.st.rearPos)}</b>
            </span>
          </div>
          <span className="text-xs muted">The same queue as a normal array:</span>
          <PtrArray
            cells={s.st.q}
            marks={Object.fromEntries(s.st.q.map((v, k) => [k, v === '' ? 'dim' : ''])) as Record<number, PMark>}
            ptrs={[
              { name: 'front', at: mod(s.st.frontPos), color: 'orange', side: 'top' },
              ...(s.st.rearPos >= 0 ? [{ name: 'rear', at: mod(s.st.rearPos), color: 'green' as PColor, side: 'bottom' as const }] : []),
            ]}
            cell={46}
          />
          <div className="mini-code viz-code">{code}</div>
        </div>
      </div>
      <Caption mood={s.full ? 'sad' : s.wrapped ? 'celebrate' : 'talk'}>{say}</Caption>
    </div>
  );
}

// ===========================================================================
// Two pointers: pair with a given sum
// ===========================================================================

export function pairStates(a: number[], target: number) {
  const out: { l: number; r: number; sum: number | null; verdict: 'small' | 'big' | 'found' | 'none' | null }[] = [];
  let l = 0;
  let r = a.length - 1;
  while (l < r) {
    const s = a[l] + a[r];
    const v = s === target ? 'found' : s < target ? 'small' : 'big';
    out.push({ l, r, sum: s, verdict: v });
    if (v === 'found') return out;
    if (v === 'small') l++;
    else r--;
  }
  out.push({ l, r, sum: null, verdict: 'none' });
  return out;
}

export function PairView({ a, target, l, r, sum, verdict, onPick, reveal, wrong }: { a: number[]; target: number; l: number; r: number; sum: number | null; verdict: 'small' | 'big' | 'found' | 'none' | null; onPick?: (k: number) => void; reveal?: number; wrong?: number }) {
  const marks: Record<number, PMark> = {};
  a.forEach((_, k) => {
    if (k < l || k > r) marks[k] = 'dim';
  });
  if (verdict === 'found') {
    marks[l] = 'match';
    marks[r] = 'match';
  } else if (verdict !== 'none') {
    marks[l] = 'reading';
    marks[r] = 'reading';
  }
  return (
    <div className="tp-view">
      <PtrArray
        cells={a}
        marks={marks}
        ptrs={[
          { name: 'L', at: l, color: 'blue' },
          { name: 'R', at: r, color: 'purple' },
        ]}
        onPick={onPick}
        reveal={reveal}
        wrong={wrong}
      />
      {sum !== null && (
        <div className="tp-eq" key={`${l}-${r}`}>
          <span>
            a[L] + a[R] = <b className="c-blue">{a[l]}</b> + <b className="c-purple">{a[r]}</b> = <b>{sum}</b>
          </span>
          {verdict && (
            <span className={`tp-cmp ${verdict}`}>
              {verdict === 'found' ? `${sum} = ${target} ✓ found!` : verdict === 'small' ? `${sum} < ${target}: too small → L moves right` : `${sum} > ${target}: too big → R moves left`}
            </span>
          )}
        </div>
      )}
      {verdict === 'none' && <div className="tp-eq"><span className="tp-cmp big">L and R met: no pair adds up to {target}.</span></div>}
    </div>
  );
}

const TP_A = [1, 3, 4, 6, 8, 11, 13, 15];

export function TwoPointerScene() {
  const [target, setTarget] = useState(17);
  return (
    <div className="scene viz">
      <div className="scene-controls">
        <span className="text-sm">Find two numbers that add up to:</span>
        <div className="seg">
          {[17, 21, 25].map((v) => (
            <button key={v} className={target === v ? 'on' : ''} onClick={() => setTarget(v)}>
              {v}
            </button>
          ))}
        </div>
      </div>
      <PairPlayer key={target} target={target} />
    </div>
  );
}

function PairPlayer({ target }: { target: number }) {
  const { award } = useProgress();
  const states = useMemo(() => pairStates(TP_A, target), [target]);
  const frames = useMemo(() => [{ l: 0, r: TP_A.length - 1, sum: null as number | null, verdict: null as 'small' | 'big' | 'found' | 'none' | null }, ...states], [states]);
  const p = usePlayer(frames.length, 1900, () => award('dsa-two-ptr', 5, 'Watched two pointers'));
  const f = frames[p.t];
  const checks = f.sum === null ? Math.max(0, p.t - 1) : p.t;
  return (
    <>
      <PlayBar p={p} label="Check" />
      <PairView a={TP_A} target={target} l={f.l} r={f.r} sum={f.sum} verdict={f.verdict} />
      <div className="tp-score">
        <span>
          checks so far <b>{checks}</b>
        </span>
        <span>
          trying every pair would need up to <b>28</b>
        </span>
      </div>
      <Caption mood={f.verdict === 'found' ? 'celebrate' : f.verdict === 'none' ? 'sad' : 'think'}>
        {p.t === 0 ? (
          <>
            The array is <b>sorted</b>. Put <b className="c-blue">L</b> on the smallest number and <b className="c-purple">R</b> on the biggest. Press Play.
          </>
        ) : f.verdict === 'small' ? (
          <>The sum is too small. Moving R left would only make it smaller, so the only useful move is <b>L one step right</b> (a bigger number). {TP_A[f.l]} is thrown away for good.</>
        ) : f.verdict === 'big' ? (
          <>The sum is too big. Moving L right would only make it bigger, so the only useful move is <b>R one step left</b> (a smaller number). {TP_A[f.r]} is thrown away for good.</>
        ) : f.verdict === 'found' ? (
          <>
            Found {TP_A[f.l]} + {TP_A[f.r]} = {target} with only {checks} checks. Each check threw one number away, so at most n − 1 checks: <b>O(n)</b>.
          </>
        ) : (
          <>L and R met in the middle: every number was thrown away, so no pair works. Still only O(n) checks.</>
        )}
      </Caption>
    </>
  );
}

// ===========================================================================
// Sliding window
// ===========================================================================

export function windowStates(a: number[], k: number) {
  let sum = a.slice(0, k).reduce((x, y) => x + y, 0);
  let best = sum;
  let bestAt = 0;
  const out: { from: number; sum: number; best: number; bestAt: number; out: number | null; in: number | null; prev: number | null }[] = [{ from: 0, sum, best, bestAt, out: null, in: null, prev: null }];
  for (let i = k; i < a.length; i++) {
    const prev = sum;
    sum = sum - a[i - k] + a[i];
    if (sum > best) {
      best = sum;
      bestAt = i - k + 1;
    }
    out.push({ from: i - k + 1, sum, best, bestAt, out: i - k, in: i, prev });
  }
  return out;
}

export function WindowView({ a, k, from, outIdx, inIdx, bestAt, final }: { a: number[]; k: number; from: number; outIdx: number | null; inIdx: number | null; bestAt?: number; final?: boolean }) {
  const marks: Record<number, PMark> = {};
  for (let x = from; x < from + k; x++) marks[x] = final && bestAt === from ? 'match' : 'reading';
  if (outIdx !== null) marks[outIdx] = 'oob';
  if (inIdx !== null) marks[inIdx] = 'changed';
  const notes: Record<number, { text: string; tone: 'in' | 'out' }> = {};
  if (outIdx !== null) notes[outIdx] = { text: `−${a[outIdx]}`, tone: 'out' };
  if (inIdx !== null) notes[inIdx] = { text: `+${a[inIdx]}`, tone: 'in' };
  return <PtrArray cells={a} marks={marks} frame={{ from, to: from + k - 1, color: final ? 'green' : 'orange' }} notes={notes} />;
}

export function SlidingWindowScene({ a = [2, 1, 5, 1, 3, 2, 6, 1], k = 3 }: { a?: number[]; k?: number }) {
  const { award } = useProgress();
  const states = useMemo(() => windowStates(a, k), [a, k]);
  const frames = useMemo(() => [...states, { ...states[states.length - 1], from: states[states.length - 1].bestAt, out: null, in: null, prev: null, final: true }], [states]);
  const p = usePlayer(frames.length, 1800, () => award('dsa-window-scene', 5, 'Watched a sliding window'));
  const f = frames[p.t] as (typeof frames)[number] & { final?: boolean };
  return (
    <div className="scene viz">
      <PlayBar p={p} label="Slide" />
      <WindowView a={a} k={k} from={f.from} outIdx={f.out} inIdx={f.in} bestAt={f.bestAt} final={f.final} />
      <div className="tp-eq">
        {f.prev === null ? (
          <span>
            {f.final ? 'best window' : 'first window'}: {a.slice(f.from, f.from + k).join(' + ')} = <b>{f.final ? f.best : f.sum}</b>
          </span>
        ) : (
          <span>
            sum = {f.prev} <b className="c-red">− {a[f.out!]}</b> <b className="c-green">+ {a[f.in!]}</b> = <b>{f.sum}</b>
          </span>
        )}
        <span className="tp-cmp found">best so far: {f.best}</span>
      </div>
      <Caption mood={f.final ? 'celebrate' : 'think'}>
        {p.t === 0 ? (
          <>
            The orange frame covers {k} neighbours. Add them once: {f.sum}. Now slide the frame right, one box at a time.
          </>
        ) : f.final ? (
          <>
            The best {k} in a row start at index {f.bestAt}, total <b>{f.best}</b>. Every slide cost 2 steps (one −, one +) instead of adding {k} numbers again.
          </>
        ) : (
          <>
            Slide! <b className="c-red">{a[f.out!]}</b> leaves on the left, <b className="c-green">{a[f.in!]}</b> enters on the right. The middle numbers stay, so: new sum = old − leaving + entering.
          </>
        )}
      </Caption>
    </div>
  );
}
