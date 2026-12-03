import type { ReactNode } from 'react';
import type { SArrow, SBox, SGroup, SText, Tone } from './MemScene';
import type { Ask, DStep } from './DsaFlow';
import type { RobotMood } from './Robot';

/**
 * Pictures of arrays, stacks and hash tables for DsaStepper (Module 11),
 * drawn with the same boxes, cards and arrows as the memory lessons.
 */

export const CW = 56; // cell width
export const CH = 42; // cell height
export const GAP = 8;

export interface CellOpts {
  /** cells to highlight */
  hot?: number[];
  /** colour of each cell */
  tone?: (i: number) => Tone | undefined;
  /** small label above each cell (e.g. the index) */
  name?: (i: number) => string | undefined;
  /** small label below each cell */
  addr?: (i: number) => string | undefined;
  w?: number;
}

/** A horizontal row of cells: ids `${id}.0`, `${id}.1` … */
export function row(id: string, values: (string | number)[], x: number, y: number, o: CellOpts = {}): SBox[] {
  const w = o.w ?? CW;
  return values.map((v, i) => ({
    id: `${id}.${i}`,
    x: x + i * (w + GAP),
    y,
    w,
    h: CH,
    text: String(v),
    name: o.name?.(i),
    addr: o.addr?.(i),
    tone: o.tone?.(i) ?? (v === '' ? 'ghost' : 'val'),
    hot: o.hot?.includes(i),
  }));
}

/** A vertical stack, bottom at yBottom, top cell last: ids `${id}.0` (bottom) … */
export function stack(id: string, values: (string | number)[], x: number, yBottom: number, o: CellOpts & { slots?: number } = {}): SBox[] {
  const w = o.w ?? CW + 10;
  const slots = Math.max(o.slots ?? values.length, values.length);
  const boxes: SBox[] = [];
  for (let i = 0; i < slots; i++) {
    const v = values[i];
    boxes.push({
      id: `${id}.${i}`,
      x,
      y: yBottom - (i + 1) * (CH + 4),
      w,
      h: CH,
      text: v === undefined ? '' : String(v),
      tone: v === undefined ? 'ghost' : (o.tone?.(i) ?? 'val'),
      hot: o.hot?.includes(i),
    });
  }
  return boxes;
}

/** A card around some boxes (a titled frame: "stack", "output", "table"). */
export function frame(id: string, x: number, y: number, w: number, h: number, title: string, tone: SGroup['tone'] = 'zone'): SGroup {
  return { id, x, y, w, h, title, tone };
}

/** A small text label. */
export const label = (id: string, x: number, y: number, text: string, tone: SText['tone'] = 'note'): SText => ({ id, x, y, text, tone });

export interface BoxStepOpts {
  mood?: RobotMood;
  kind?: DStep['kind'];
  ask?: Ask;
  out?: string;
}

/** One step from raw boxes / cards / arrows / labels. */
export function boxStep(title: string, pic: { boxes: SBox[]; groups?: SGroup[]; arrows?: SArrow[]; texts?: SText[] }, line: number, say: ReactNode, o: BoxStepOpts = {}): DStep {
  return { boxes: pic.boxes, groups: pic.groups, arrows: pic.arrows, texts: pic.texts, title, line, say, mood: o.mood, kind: o.kind, ask: o.ask, out: o.out };
}

// ---------------------------------------------------------------------------
// hash table with chaining: table[i] boxes on the left, chains of nodes to the right
// ---------------------------------------------------------------------------

export interface Chains {
  /** bucket index → keys in that chain, first node first */
  [bucket: number]: number[];
}

export function chainPic(size: number, chains: Chains, o: { hotBucket?: number; hotKey?: number; newKey?: number; foundKey?: number; x0?: number; y0?: number } = {}) {
  const x0 = o.x0 ?? 70;
  const y0 = o.y0 ?? 30;
  const rowH = 64;
  const boxes: SBox[] = [];
  const groups: SGroup[] = [];
  const arrows: SArrow[] = [];
  const texts: SText[] = [];
  for (let b = 0; b < size; b++) {
    const y = y0 + b * rowH;
    const keys = chains[b] ?? [];
    boxes.push({ id: `t.${b}`, x: x0, y, w: 64, h: CH, name: b === 0 ? 'table[ ]' : undefined, text: keys.length ? '●' : 'NULL', tone: keys.length ? 'ptr' : 'null', hot: o.hotBucket === b });
    texts.push({ id: `ti.${b}`, x: x0 - 40, y: y + 12, text: `[${b}]`, tone: 'muted' });
    keys.forEach((k, j) => {
      const gx = x0 + 120 + j * 170;
      const gid = `k${k}`;
      const tone: SGroup['tone'] = o.newKey === k ? 'new' : o.foundKey === k ? 'found' : 'node';
      groups.push({ id: gid, x: gx, y: y - 6, w: 128, h: 54, tone, hot: o.hotKey === k });
      boxes.push({ id: `${gid}.key`, x: gx + 6, y: y + 2, w: 52, h: 38, text: String(k), tone: 'heap', hot: o.hotKey === k });
      const last = j === keys.length - 1;
      boxes.push({ id: `${gid}.next`, x: gx + 64, y: y + 2, w: 58, h: 38, text: last ? 'NULL' : '●', tone: last ? 'null' : 'ptr' });
      if (!last) arrows.push({ from: `${gid}.next`, to: `k${keys[j + 1]}` });
    });
    if (keys.length) arrows.push({ from: `t.${b}`, to: `k${keys[0]}`, tone: o.hotBucket === b ? 'hot' : 'normal' });
  }
  return { boxes, groups, arrows, texts };
}
