import type { ReactNode } from 'react';
import { L, listFrame, type LNode, type LPtr, type SText } from './MemScene';
import type { Ask, DStep } from './DsaFlow';
import type { RobotMood } from './Robot';

/**
 * Write a linked-list animation as a list of steps (for DsaStepper).
 * Uses the same node boxes and arrows as the Module 9 lessons, so every list in the course looks the same.
 */
export const addr = (k: number) => `0x${(0x1000 + k * 16).toString(16)}`;

/** Nodes for values in a row: ids n<value> (or n0, n1 … when values repeat), linked in order. */
export function chain(vals: (number | string)[], o: { firstCol?: number; row?: 0 | 1; ids?: string[]; circular?: boolean } = {}): LNode[] {
  const ids = o.ids ?? vals.map((v) => `n${v}`);
  return vals.map((v, k) => ({
    id: ids[k],
    data: String(v),
    next: k + 1 < vals.length ? ids[k + 1] : o.circular ? ids[0] : null,
    col: (o.firstCol ?? 0) + k,
    row: o.row,
    addr: addr(k + (o.row === 1 ? 8 : 0)),
  }));
}

/** Change one node (returns a new array). */
export const setNode = (nodes: LNode[], id: string, patch: Partial<LNode>) => nodes.map((n) => (n.id === id ? { ...n, ...patch } : n));
/** Remove all "hot" marks. */
export const cool = (nodes: LNode[]) => nodes.map((n) => ({ ...n, hot: undefined }));

export interface StepOpts {
  mood?: RobotMood;
  kind?: DStep['kind'];
  ask?: Ask;
  out?: string;
  texts?: SText[];
  doubly?: boolean;
}

/** One step: a title, the picture (nodes + pointer variables), the C line that runs, and what Bit says. */
export function listStep(title: string, nodes: LNode[], ptrs: LPtr[], line: number, say: ReactNode, o: StepOpts = {}): DStep {
  const f = listFrame(nodes, ptrs, { doubly: o.doubly });
  // an arrow that jumps back over other nodes (a loop / circular list) goes round underneath them
  const col = new Map(nodes.map((n) => [n.id, { col: n.col, row: n.row ?? 0 }]));
  f.arrows = (f.arrows ?? []).map((a) => {
    const fromNode = a.from.split('.')[0];
    const from = col.get(fromNode);
    const to = col.get(a.to);
    if (a.from.endsWith('.next') && from && to && from.row === to.row && from.col - to.col >= 2) return { ...a, via: 'bottom' as const };
    if (a.from.endsWith('.next') && fromNode === a.to) return { ...a, via: 'bottom' as const };
    return a;
  });
  // one row of nodes only: pointers drawn "below" sit just under the row instead of far down
  if (!nodes.some((n) => n.row === 1)) f.boxes = f.boxes.map((b) => (b.id.startsWith('ptr.') && b.y === L.bottom ? { ...b, y: L.row0 + 104 } : b));
  return { ...f, title, line, say, mood: o.mood, kind: o.kind, ask: o.ask, out: o.out, texts: o.texts };
}
