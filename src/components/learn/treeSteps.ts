import type { ReactNode } from 'react';
import type { SArrow, SBox, SGroup, SText, Tone } from './MemScene';
import type { Ask, DStep } from './DsaFlow';
import type { RobotMood } from './Robot';

/**
 * Binary tree pictures for Module 12, in the same boxes-and-arrows style as the other DSA lessons.
 * A tree is a map of nodes; layout uses the in-order position for x and the depth for y, so it never overlaps.
 */
export interface TNode {
  id: string;
  v: number | string;
  l?: string;
  r?: string;
}
export type Tree = Record<string, TNode>;

/** Build a BST by inserting values in order. Node ids are n<value>. */
export function bst(values: number[]): { tree: Tree; root: string } {
  const tree: Tree = {};
  let root = '';
  for (const v of values) {
    const id = `n${v}`;
    tree[id] = { id, v };
    if (!root) {
      root = id;
      continue;
    }
    let cur = tree[root];
    for (;;) {
      if (v < Number(cur.v)) {
        if (!cur.l) {
          cur.l = id;
          break;
        }
        cur = tree[cur.l];
      } else {
        if (!cur.r) {
          cur.r = id;
          break;
        }
        cur = tree[cur.r];
      }
    }
  }
  return { tree, root };
}

/** A deep copy (trees are changed step by step). */
export const cloneTree = (t: Tree): Tree => Object.fromEntries(Object.entries(t).map(([k, n]) => [k, { ...n }]));

const NW = 54; // node box width
const NH = 42;
const DX = 70; // horizontal step between in-order positions
const DY = 86; // vertical step between levels

export interface TreePicOpts {
  hot?: string[];
  tone?: Record<string, Tone>;
  /** pointer variables: name → node id (or null for NULL) */
  ptrs?: { name: string; to: string | null; hot?: boolean }[];
  /** visited order (shown in an "output" row) */
  visit?: (number | string)[];
  visitLabel?: string;
  /** recursion: the call stack, bottom first */
  stack?: string[];
  /** arrows to highlight (child ids whose incoming arrow is hot) */
  hotEdge?: string[];
  texts?: SText[];
  x0?: number;
  y0?: number;
}

/** Positions of every node reachable from root. */
export function layout(tree: Tree, root: string | null, x0 = 60, y0 = 70) {
  const pos: Record<string, { x: number; y: number; depth: number }> = {};
  let k = 0;
  const walk = (id: string | undefined, d: number) => {
    if (!id || !tree[id]) return;
    walk(tree[id].l, d + 1);
    pos[id] = { x: x0 + k * DX, y: y0 + d * DY, depth: d };
    k++;
    walk(tree[id].r, d + 1);
  };
  if (root) walk(root, 0);
  return { pos, width: x0 + k * DX, depth: Math.max(0, ...Object.values(pos).map((p) => p.depth)) };
}

export function treePic(tree: Tree, root: string | null, o: TreePicOpts = {}) {
  const { pos, width, depth } = layout(tree, root, o.x0, o.y0);
  const boxes: SBox[] = [];
  const arrows: SArrow[] = [];
  const groups: SGroup[] = [];
  const texts: SText[] = [...(o.texts ?? [])];
  for (const [id, p] of Object.entries(pos)) {
    const n = tree[id];
    boxes.push({ id, x: p.x, y: p.y, w: NW, h: NH, text: String(n.v), tone: o.tone?.[id] ?? 'heap', hot: o.hot?.includes(id) });
    for (const c of [n.l, n.r]) if (c && pos[c]) arrows.push({ from: id, to: c, tone: o.hotEdge?.includes(c) ? 'hot' : 'normal' });
  }
  // pointer variables stand just above their node (several on one node line up)
  const used: Record<string, number> = {};
  for (const ptr of o.ptrs ?? []) {
    const key = ptr.to ?? '__null';
    const k = used[key] ?? 0;
    used[key] = k + 1;
    const target = ptr.to ? pos[ptr.to] : undefined;
    const x = target ? target.x - 64 - k * 70 : 10 + k * 76;
    const y = target ? target.y - 34 : (o.y0 ?? 70) - 46;
    const bid = `ptr.${ptr.name}`;
    boxes.push({ id: bid, x, y, w: 56, h: 30, name: ptr.name, text: ptr.to ? '●' : 'NULL', tone: ptr.to ? 'ptr' : 'null', hot: ptr.hot });
    if (target && ptr.to) arrows.push({ from: bid, to: ptr.to, tone: ptr.hot ? 'hot' : 'normal' });
  }
  const bottom = (o.y0 ?? 70) + depth * DY + NH;
  if (o.visit) {
    const y = bottom + 46;
    texts.push({ id: 'vl', x: 20, y: y - 22, text: o.visitLabel ?? 'visited:', tone: 'muted' });
    (o.visit.length ? o.visit : ['']).forEach((v, i) => boxes.push({ id: `vis.${i}`, x: 20 + i * 52, y, w: 46, h: 36, text: String(v), tone: v === '' ? 'ghost' : 'good', hot: i === o.visit!.length - 1 }));
  }
  if (o.stack) {
    const sx = Math.max(width + 30, 420);
    const n = Math.max(o.stack.length, 1);
    groups.push({ id: 'cs', x: sx - 10, y: (o.y0 ?? 70) - 30, w: 170, h: 30 + Math.max(n, 4) * 40, title: 'call stack', tone: 'zone' });
    o.stack.forEach((f, i) => {
      const y = (o.y0 ?? 70) - 6 + (Math.max(n, 4) - 1 - i) * 40;
      boxes.push({ id: `cs.${i}`, x: sx, y, w: 150, h: 32, text: f, tone: i === o.stack!.length - 1 ? 'new' : 'val', hot: i === o.stack!.length - 1 });
    });
  }
  return { boxes, arrows, groups, texts };
}

export interface TreeStepOpts {
  mood?: RobotMood;
  kind?: DStep['kind'];
  ask?: Ask;
  out?: string;
}

export function treeStep(title: string, pic: ReturnType<typeof treePic>, line: number, say: ReactNode, o: TreeStepOpts = {}): DStep {
  return { ...pic, title, line, say, mood: o.mood, kind: o.kind, ask: o.ask, out: o.out };
}
