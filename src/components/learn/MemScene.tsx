import { useState, type CSSProperties, type ReactNode } from 'react';
import { useProgress } from '@/lib/progress';
import { PlayBar, usePlayer } from './PlayBar';
import { Robot, type RobotMood } from './Robot';

// ===========================================================================
// A small animation engine for memory pictures: boxes that slide, cards
// (stack frames, structs, heap nodes) and pointer arrows that bend smoothly
// to their new target. Every scene is just a list of frames.
// ===========================================================================

export type Tone = 'val' | 'ptr' | 'null' | 'garbage' | 'heap' | 'freed' | 'new' | 'lost' | 'good' | 'bad' | 'pad' | 'ghost';

export interface SBox {
  id: string;
  x: number;
  y: number;
  w?: number;
  h?: number;
  text: string;
  name?: string;
  addr?: string;
  tone?: Tone;
  hot?: boolean;
}
export interface SGroup {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  title?: string;
  addr?: string;
  tone?: 'stack' | 'heap' | 'node' | 'freed' | 'lost' | 'new' | 'frame' | 'running' | 'struct' | 'found' | 'zone';
  hot?: boolean;
}
export interface SArrow {
  from: string;
  to: string;
  tone?: 'normal' | 'hot' | 'dangling' | 'ghost' | 'copy';
  via?: 'top' | 'bottom';
}
export interface SText {
  id: string;
  x: number;
  y: number;
  text: string;
  tone?: 'note' | 'good' | 'bad' | 'muted' | 'big';
}
export interface SFrame {
  boxes: SBox[];
  groups?: SGroup[];
  arrows?: SArrow[];
  texts?: SText[];
  line: number;
  say: ReactNode;
  mood?: RobotMood;
  out?: string;
}

const BW = 64;
const BH = 40;

type Rect = { x: number; y: number; w: number; h: number };

function arrowPath(a: Rect, b: Rect, via?: 'top' | 'bottom', self = false): string {
  if (self) {
    const sx = a.x + a.w;
    const sy = a.y + a.h / 2;
    const tx = b.x + b.w / 2;
    const ty = b.y;
    return `M ${sx} ${sy} C ${sx + 60} ${sy}, ${tx + 40} ${ty - 70}, ${tx} ${ty}`;
  }
  const acx = a.x + a.w / 2;
  const acy = a.y + a.h / 2;
  const bcx = b.x + b.w / 2;
  const bcy = b.y + b.h / 2;
  if (via === 'top' || via === 'bottom') {
    const top = via === 'top';
    const sy = top ? a.y : a.y + a.h;
    const ty = top ? b.y : b.y + b.h;
    const lift = top ? Math.min(sy, ty) - 46 : Math.max(sy, ty) + 46;
    return `M ${acx} ${sy} C ${acx} ${lift}, ${bcx} ${lift}, ${bcx} ${ty}`;
  }
  const dx = bcx - acx;
  const dy = bcy - acy;
  if (Math.abs(dy) > Math.abs(dx) * 0.75) {
    const down = dy > 0;
    const sy = down ? a.y + a.h : a.y;
    const ty = down ? b.y : b.y + b.h;
    const m = (ty - sy) / 2;
    return `M ${acx} ${sy} C ${acx} ${sy + m}, ${bcx} ${ty - m}, ${bcx} ${ty}`;
  }
  const right = dx > 0;
  const sx = right ? a.x + a.w : a.x;
  const tx = right ? b.x : b.x + b.w;
  const m = (tx - sx) / 2;
  return `M ${sx} ${acy} C ${sx + m} ${acy}, ${tx - m} ${bcy}, ${tx} ${bcy}`;
}

export function SceneStage({ f, width, height, pickable, onPick, reveal, wrong }: { f: SFrame; width: number; height: number; pickable?: string[]; onPick?: (k: number) => void; reveal?: number; wrong?: number }) {
  const pickIdx = (id: string) => (pickable ? pickable.indexOf(id) : -1);
  const pickCls = (id: string) => {
    const k = pickIdx(id);
    if (k < 0) return '';
    return `${onPick ? 'pickable' : ''} ${reveal === k ? 'picked-ok' : ''} ${wrong === k ? 'picked-bad' : ''}`;
  };
  const rects = new Map<string, Rect>();
  // a box with an address label underneath: arrows stop below the label
  f.boxes.forEach((b) => rects.set(b.id, { x: b.x, y: b.name ? b.y - 16 : b.y, w: b.w ?? BW, h: (b.h ?? BH) + (b.addr ? 16 : 0) + (b.name ? 16 : 0) }));
  (f.groups ?? []).forEach((g) => rects.set(g.id, { x: g.x, y: g.y, w: g.w, h: g.h }));
  const parentOf = (boxId: string) => (f.groups ?? []).find((g) => boxId.startsWith(g.id + '.'))?.id;
  return (
    <div className="pa-scroll">
      <div className="ms-stage" style={{ width, height }}>
        {(f.groups ?? []).map((g) => (
          <div key={g.id} className={`ms-group t-${g.tone ?? 'frame'} ${g.hot ? 'hot' : ''} ${pickCls(g.id)}`} style={{ left: g.x, top: g.y, width: g.w, height: g.h }} onClick={onPick && pickIdx(g.id) >= 0 ? () => onPick(pickIdx(g.id)) : undefined}>
            {g.title && <span className="ms-gtitle">{g.title}</span>}
            {g.addr && <span className="ms-gaddr">{g.addr}</span>}
          </div>
        ))}
        {f.boxes.map((b) => (
          <div key={b.id} className={`ms-box t-${b.tone ?? 'val'} ${b.hot ? 'hot' : ''} ${pickCls(b.id)}`} style={{ left: b.x, top: b.y, width: b.w ?? BW, height: b.h ?? BH }} onClick={onPick && pickIdx(b.id) >= 0 ? () => onPick(pickIdx(b.id)) : undefined}>
            {b.name && <span className="ms-name">{b.name}</span>}
            <span className="ms-val" key={b.text}>
              {b.text}
            </span>
            {b.tone === 'null' && <span className="ms-ground">⏚</span>}
            {b.addr && <span className="ms-addr">{b.addr}</span>}
          </div>
        ))}
        {(f.texts ?? []).map((t) => (
          <span key={t.id} className={`ms-text t-${t.tone ?? 'note'}`} style={{ left: t.x, top: t.y }}>
            {t.text}
          </span>
        ))}
        <svg className="ms-svg" width={width} height={height} aria-hidden>
          <defs>
            {['normal', 'hot', 'dangling', 'ghost', 'copy'].map((t) => (
              <marker key={t} id={`ms-h-${t}`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                <path d="M0,0 L10,5 L0,10 z" className={`ms-head t-${t}`} />
              </marker>
            ))}
          </defs>
          {(f.arrows ?? []).map((a, i, all) => {
            // one arrow per start box keeps its key (so it slides to a new target); a second arrow from the same box (a tree node's right child) gets its own key
            const nth = all.slice(0, i).filter((o) => o.from === a.from).length;
            const key = nth ? `${a.from}#${nth}` : a.from;
            const r1 = rects.get(a.from);
            const r2 = rects.get(a.to);
            if (!r1 || !r2) return null;
            const d = arrowPath(r1, r2, a.via, parentOf(a.from) === a.to);
            const tone = a.tone ?? 'normal';
            return <path key={key} className={`ms-arrow t-${tone}`} style={{ d: `path("${d}")` } as CSSProperties} markerEnd={`url(#ms-h-${tone})`} />;
          })}
        </svg>
      </div>
    </div>
  );
}

export function CodePanel({ code, line }: { code: string[]; line: number }) {
  return (
    <div className="sx-code ms-code">
      {code.map((l, k) => (
        <div key={k} className={`sx-line ${k === line ? 'on' : ''}`}>
          <span>{k + 1}</span>
          <code>{l || ' '}</code>
        </div>
      ))}
    </div>
  );
}

/** A complete animated scene: play bar, picture, the code with the running line, output and a caption. */
export function MemScene({ id, code, frames, width, height, legend, ms = 1900 }: { id: string; code: string[]; frames: SFrame[]; width: number; height: number; legend?: ReactNode; ms?: number }) {
  const { award } = useProgress();
  const p = usePlayer(frames.length, ms, () => award(`scene-${id}`, 5, 'Watched a memory animation'));
  const f = frames[p.t];
  return (
    <div className="scene viz">
      <PlayBar p={p} />
      <div className="ms-layout">
        <SceneStage f={f} width={width} height={height} />
        <div className="ms-side">
          <CodePanel code={code} line={f.line} />
          {f.out !== undefined && (
            <div className="out-screen ms-out">
              <span style={{ color: 'var(--code-muted)' }}>output: </span>
              {f.out}
            </div>
          )}
        </div>
      </div>
      {legend && <div className="sx-legend">{legend}</div>}
      <div className="viz-caption">
        <Robot mood={f.mood ?? 'talk'} size={40} />
        <span key={p.t} className="anim-fade-up">
          {f.say}
        </span>
      </div>
    </div>
  );
}

/** Several examples of one idea: buttons pick the example, each has its own frames. */
export function SceneChooser({ id, examples, width, height, legend }: { id: string; examples: { name: string; code: string[]; frames: SFrame[] }[]; width: number; height: number; legend?: ReactNode }) {
  const [k, setK] = useState(0);
  return (
    <div className="ms-chooser">
      <div className="scene-controls">
        <div className="seg">
          {examples.map((e, i) => (
            <button key={e.name} className={k === i ? 'on' : ''} onClick={() => setK(i)}>
              {e.name}
            </button>
          ))}
        </div>
      </div>
      <MemScene key={k} id={`${id}-${k}`} code={examples[k].code} frames={examples[k].frames} width={width} height={height} legend={legend} />
    </div>
  );
}

// ===========================================================================
// Linked-list pictures: describe nodes and pointer variables, get boxes + arrows.
// ===========================================================================

export interface LNode {
  id: string;
  data: string;
  /** another node id, null for NULL, '?' for garbage */
  next: string | null;
  prev?: string | null;
  col: number;
  row?: number;
  tone?: 'node' | 'new' | 'lost' | 'freed' | 'found';
  addr?: string;
  hot?: ('data' | 'next' | 'prev')[];
}
export interface LPtr {
  name: string;
  /** node id, null = NULL, '?' = garbage */
  to: string | null;
  /** 'left' = a fixed box on the left of the row (head, top, front) */
  fixed?: 'left' | 'right';
  /** where to stand when it is NULL / garbage (column) */
  col?: number;
  hot?: boolean;
  /** stand below the nodes instead of above */
  below?: boolean;
  dangling?: boolean;
}

export const L = { x0: 150, col: 190, row0: 118, row1: 252, top: 26, bottom: 360 };

export function listFrame(nodes: LNode[], ptrs: LPtr[], opts: { doubly?: boolean } = {}): Pick<SFrame, 'boxes' | 'groups' | 'arrows'> {
  const boxes: SBox[] = [];
  const groups: SGroup[] = [];
  const arrows: SArrow[] = [];
  const nodeW = opts.doubly ? 196 : 140;
  const pos = (n: LNode) => ({ x: L.x0 + n.col * L.col, y: n.row === 1 ? L.row1 : L.row0 });
  const sameRow = (n: LNode, id: string) => (nodes.find((m) => m.id === id)?.row ?? 0) === (n.row ?? 0);
  for (const n of nodes) {
    const { x, y } = pos(n);
    groups.push({ id: n.id, x, y, w: nodeW, h: 62, tone: n.tone ?? 'node', addr: n.addr, hot: !!n.hot?.length });
    let bx = x + 8;
    const vis = n.tone !== 'freed';
    if (opts.doubly) {
      const pv = n.prev === undefined ? null : n.prev;
      boxes.push({ id: `${n.id}.prev`, x: bx, y: y + 14, w: 52, h: 38, name: 'prev', text: pv === '?' ? '?' : pv ? '●' : 'NULL', tone: pv === '?' ? 'garbage' : pv ? 'ptr' : 'null', hot: n.hot?.includes('prev') });
      if (vis && pv && pv !== '?') arrows.push({ from: `${n.id}.prev`, to: pv, tone: n.hot?.includes('prev') ? 'hot' : 'normal', via: sameRow(n, pv) ? 'bottom' : undefined });
      bx += 58;
    }
    boxes.push({ id: `${n.id}.data`, x: bx, y: y + 14, w: 56, h: 38, name: 'data', text: n.data, tone: n.data === '?' ? 'garbage' : 'heap', hot: n.hot?.includes('data') });
    bx += 62;
    boxes.push({ id: `${n.id}.next`, x: bx, y: y + 14, w: 62, h: 38, name: 'next', text: n.next === '?' ? '?' : n.next ? '●' : 'NULL', tone: n.next === '?' ? 'garbage' : n.next ? 'ptr' : 'null', hot: n.hot?.includes('next') });
    if (vis && n.next && n.next !== '?') arrows.push({ from: `${n.id}.next`, to: n.next, tone: n.hot?.includes('next') ? 'hot' : n.tone === 'lost' ? 'dangling' : 'normal', via: opts.doubly && sameRow(n, n.next) && n.next !== n.id ? 'top' : undefined });
  }
  // pointer variables
  const byNode = new Map<string, number>();
  for (const p of ptrs) {
    let x: number;
    let y: number;
    const target = p.to && p.to !== '?' ? nodes.find((n) => n.id === p.to) : undefined;
    if (p.fixed === 'left') {
      x = 14;
      y = (target?.row === 1 ? L.row1 : L.row0) + 12;
      const used = byNode.get('__left') ?? 0;
      byNode.set('__left', used + 1);
      y += used * 78;
    } else if (p.fixed === 'right') {
      x = L.x0 + (Math.max(...nodes.map((n) => n.col), 0) + 1) * L.col;
      y = L.row0 + 12;
    } else {
      const col = target ? target.col : p.col ?? 0;
      const key = `${col}-${p.below ? 'b' : 't'}`;
      const used = byNode.get(key) ?? 0;
      byNode.set(key, used + 1);
      x = L.x0 + col * L.col + used * 74;
      y = p.below ? L.bottom : target?.row === 1 ? L.row1 - 100 : L.top;
    }
    const isNull = p.to === null;
    boxes.push({ id: `ptr.${p.name}`, x, y, w: 66, h: 40, name: p.name, text: p.to === '?' ? '?' : isNull ? 'NULL' : '●', tone: p.to === '?' ? 'garbage' : isNull ? 'null' : 'ptr', hot: p.hot });
    if (target) arrows.push({ from: `ptr.${p.name}`, to: target.id, tone: p.dangling ? 'dangling' : p.hot ? 'hot' : 'normal' });
  }
  return { boxes, groups, arrows };
}
