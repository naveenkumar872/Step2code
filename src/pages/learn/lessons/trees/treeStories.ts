import type { SArrow, SBox, SText, Tone } from '@/components/learn/MemScene';
import { listFrame } from '@/components/learn/MemScene';
import { chain } from '@/components/learn/listSteps';
import { frame, label, row } from '@/components/learn/boxSteps';
import { bst, cloneTree, layout, treePic, type Tree, type TreePicOpts } from '@/components/learn/treeSteps';
import type { StoryFrame } from '@/components/learn/StoryScene';

/**
 * Small looping pictures for the Module 12 story pages (one list of frames per page).
 * They use the same tree drawing as the lessons' big animations.
 */

type Spec = [string | number, (Spec | null)?, (Spec | null)?];

/** A tree from a nested spec, e.g. [1, [2, [4], [5]], [3]]. Node ids are t<value>. */
function mk(spec: Spec): { tree: Tree; root: string } {
  const tree: Tree = {};
  const add = (s: Spec): string => {
    const id = `t${s[0]}`;
    tree[id] = { id, v: s[0] };
    if (s[1]) tree[id].l = add(s[1]);
    if (s[2]) tree[id].r = add(s[2]);
    return id;
  };
  return { tree, root: add(spec) };
}

type Pic = ReturnType<typeof treePic>;
const F = (pic: Pic | { boxes: SBox[]; arrows?: SArrow[]; texts?: SText[]; groups?: StoryFrame['groups'] }, cap: string): StoryFrame => ({ ...pic, cap });
const all = (ids: string[], t: Tone) => Object.fromEntries(ids.map((i) => [i, t])) as Record<string, Tone>;

/** A label under a node. */
function under(tree: Tree, root: string, id: string, text: string, tone: SText['tone'] = 'good', o: TreePicOpts = {}): SText {
  const p = layout(tree, root, o.x0, o.y0).pos[id];
  return { id: `u.${id}`, x: p.x + 4, y: p.y + 46, text, tone };
}
/** A label left of a level. */
const levelText = (y: number, text: string, tone: SText['tone'] = 'muted'): SText => ({ id: `lv.${text}`, x: 4, y: y + 12, text, tone });

/** NULL boxes under a node (its two empty children). */
function nulls(tree: Tree, root: string, id: string, o: TreePicOpts = {}, hot?: 'l' | 'r') {
  const p = layout(tree, root, o.x0, o.y0).pos[id];
  const boxes: SBox[] = [
    { id: `null.l.${id}`, x: p.x - 44, y: p.y + 86, w: 60, h: 30, text: 'NULL', tone: 'null', hot: hot === 'l' },
    { id: `null.r.${id}`, x: p.x + 38, y: p.y + 86, w: 60, h: 30, text: 'NULL', tone: 'null', hot: hot === 'r' },
  ];
  const arrows: SArrow[] = [
    { from: id, to: boxes[0].id, tone: hot === 'l' ? 'hot' : 'ghost' },
    { from: id, to: boxes[1].id, tone: hot === 'r' ? 'hot' : 'ghost' },
  ];
  return { boxes, arrows };
}
const plus = (a: Pic, b: { boxes: SBox[]; arrows?: SArrow[]; texts?: SText[] }): Pic => ({ ...a, boxes: [...a.boxes, ...b.boxes], arrows: [...a.arrows, ...(b.arrows ?? [])], texts: [...a.texts, ...(b.texts ?? [])] });

const B7 = [50, 30, 70, 20, 40, 60, 80];
const B5 = [40, 20, 60, 10, 30];

// ---------------------------------------------------------------------------
// Lesson 1: What is a tree?
// ---------------------------------------------------------------------------
export function basicsStory(): StoryFrame[][] {
  const fam = mk(['Dada', ['Papa', ['Me'], ['Sis']], ['Chacha', null, ['Cuz']]]);
  const o = { x0: 40 };
  const fp = (t: Partial<TreePicOpts>) => treePic(fam.tree, fam.root, { ...o, ...t });
  const lvl1 = ['tPapa', 'tChacha'];
  const lvl2 = ['tMe', 'tSis', 'tCuz'];

  const t3 = bst([10, 5, 20]);
  const listPic = listFrame(chain([10, 20, 30]), [{ name: 'head', to: 'n10', fixed: 'left' }]);

  const b = bst([50, 30, 70, 20, 40]);
  const bp = (t: Partial<TreePicOpts>) => treePic(b.tree, b.root, t);

  const b7 = bst(B7);
  const p7 = (t: Partial<TreePicOpts>) => treePic(b7.tree, b7.root, { x0: 110, ...t });

  const fs = mk(['C:', ['Docs', ['cv'], ['notes']], ['Games', null, ['chess']]]);
  const fsp = (t: Partial<TreePicOpts>) => treePic(fs.tree, fs.root, { x0: 40, ...t });

  return [
    [
      F(fp({ hot: ['tDada'], tone: { tDada: 'good' } }), 'The root (start) is at the TOP'),
      F(fp({ hot: lvl1, tone: { tDada: 'good', ...all(lvl1, 'new') } }), 'Its children are one level below'),
      F(fp({ hot: lvl2, tone: { tDada: 'good', ...all(lvl1, 'new'), ...all(lvl2, 'heap') } }), 'Grandchildren below them: the tree grows DOWN'),
    ],
    [
      F({ ...listPic, texts: [] }, 'A linked list: each node has ONE next'),
      F(treePic(t3.tree, t3.root, { hot: ['n5', 'n20'], hotEdge: ['n5', 'n20'], texts: [under(t3.tree, t3.root, 'n5', 'left'), under(t3.tree, t3.root, 'n20', 'right')] }), 'A binary tree: a LEFT and a RIGHT child'),
    ],
    [
      F(bp({ hot: ['n30'], tone: { n30: 'new' }, texts: [under(b.tree, b.root, 'n30', 'parent', 'note')] }), '30 is a parent…'),
      F(bp({ hot: ['n20', 'n40'], tone: { n30: 'new', n20: 'good', n40: 'good' }, texts: [under(b.tree, b.root, 'n20', 'child'), under(b.tree, b.root, 'n40', 'child')] }), '…20 and 40 are its children (siblings)'),
      F(bp({ hot: ['n20', 'n40', 'n70'], tone: all(['n20', 'n40', 'n70'], 'good'), texts: ['n20', 'n40', 'n70'].map((id) => under(b.tree, b.root, id, 'leaf')) }), 'No children? That node is a LEAF'),
    ],
    [
      F(bp({ hot: ['n50'] }), 'The whole tree, root 50'),
      F(bp({ hot: ['n30'], tone: all(['n30', 'n20', 'n40'], 'good'), texts: [under(b.tree, b.root, 'n20', 'left subtree')] }), '30 and everything below it: a tree too'),
      F(bp({ hot: ['n70'], tone: { n70: 'new' }, texts: [under(b.tree, b.root, 'n70', 'right subtree', 'note')] }), 'The right subtree (just 70 here)'),
    ],
    [
      F(p7({ hot: ['n50'], texts: [levelText(70, 'depth 0', 'good')] }), 'The root has depth 0'),
      F(p7({ hot: ['n30', 'n70'], texts: [levelText(70, 'depth 0'), levelText(156, 'depth 1', 'good')] }), 'One step down: depth 1'),
      F(p7({ hot: ['n20', 'n40', 'n60', 'n80'], texts: [levelText(70, 'depth 0'), levelText(156, 'depth 1'), levelText(242, 'depth 2', 'good')] }), 'Two steps down: depth 2'),
      F(p7({ tone: all(B7.map((v) => `n${v}`), 'good'), texts: [levelText(70, 'depth 0'), levelText(156, 'depth 1'), levelText(242, 'depth 2'), { id: 'h', x: 4, y: 300, text: 'height = 3 levels', tone: 'big' }] }), 'Three levels: height 3'),
    ],
    [
      F(fsp({ hot: ['tC:'] }), 'Your computer: a drive at the root…'),
      F(fsp({ hot: ['tDocs', 'tGames'], tone: all(['tDocs', 'tGames'], 'new') }), '…folders inside it…'),
      F(fsp({ hot: ['tcv', 'tnotes', 'tchess'], tone: { ...all(['tDocs', 'tGames'], 'new'), ...all(['tcv', 'tnotes', 'tchess'], 'good') } }), '…and files are the leaves'),
    ],
  ];
}

// ---------------------------------------------------------------------------
// Lesson 2: A binary tree in C
// ---------------------------------------------------------------------------
export function binaryCStory(): StoryFrame[][] {
  const nodeRow = (vals: string[], names: string[], hot: number[] = [], title = 'struct node') => ({
    boxes: row('nd', vals, 30, 60, { name: (i) => names[i], hot, tone: (i) => (vals[i] === 'NULL' ? 'null' : vals[i] === '?' ? 'garbage' : i === 0 ? 'val' : 'ptr') }),
    groups: [frame('g', 18, 8, 24 + vals.length * 64, 112, title, 'node')],
  });
  const shape = (spec: Spec, hot: string[] = [], hotEdge: string[] = []) => {
    const { tree, root } = mk(spec);
    return treePic(tree, root, { hot, hotEdge, tone: all(hot, 'new') });
  };
  const w = mk([1, [2, [4], [5]], [3]]);
  const wp = (id: string, name: string, hotEdge: string[] = []) => treePic(w.tree, w.root, { hot: [id], hotEdge, ptrs: [{ name, to: id, hot: true }] });
  const one = mk([7]);
  const o = { x0: 120 };

  return [
    [
      F(nodeRow(['5', 'NULL'], ['data', 'next'], [1], 'list node'), 'A list node: data + ONE link'),
      F(nodeRow(['5', 'NULL', 'NULL'], ['data', 'left', 'right'], [1, 2]), 'A tree node: data + TWO links'),
    ],
    [
      F(nodeRow(['?', '?', '?'], ['data', 'left', 'right'], [], 'malloc'), 'malloc gives a new node (garbage inside)'),
      F(nodeRow(['7', '?', '?'], ['data', 'left', 'right'], [0], 'newNode(7)'), 'n->data = 7;'),
      F(nodeRow(['7', 'NULL', 'NULL'], ['data', 'left', 'right'], [1, 2], 'newNode(7)'), 'left = right = NULL; return n;'),
    ],
    [
      F(shape([1]), 'root = newNode(1);'),
      F(shape([1, [2]], ['t2'], ['t2']), 'root->left = newNode(2);'),
      F(shape([1, [2], [3]], ['t3'], ['t3']), 'root->right = newNode(3);'),
    ],
    [
      F(wp('t1', 'p'), 'p = root: start at the top'),
      F(wp('t2', 'p', ['t2']), 'p = root->left: go to 2'),
      F(treePic(w.tree, w.root, { hot: ['t5'], hotEdge: ['t2', 't5'], tone: { t5: 'good' }, texts: [under(w.tree, w.root, 't5', 'p is here')] }), 'p = root->left->right: 2\'s right child, 5'),
    ],
    [
      F(plus(treePic(one.tree, one.root, o), nulls(one.tree, one.root, 't7', o)), 'A new node: both children are NULL'),
      F(plus(treePic(one.tree, one.root, { ...o, hot: ['t7'] }), nulls(one.tree, one.root, 't7', o, 'l')), 'NULL means "no child here"'),
      F(plus(treePic(one.tree, one.root, { ...o, tone: { t7: 'bad' }, texts: [{ id: 'x', x: 30, y: 210, text: 'root->left->data  →  crash!', tone: 'bad' }] }), nulls(one.tree, one.root, 't7', o, 'l')), 'Never read through a NULL'),
    ],
    [
      F(shape([1, null, [2, null, [3]]]), 'A straight line…'),
      F(shape([1, [2, [4], [5]], [3, [6], [7]]]), '…a full, bushy tree…'),
      F(shape([1, [2, null, [3, [4]]]]), '…or a zig-zag: any shape you like'),
    ],
  ];
}

// ---------------------------------------------------------------------------
// Lesson 3: Traversals
// ---------------------------------------------------------------------------
export function traversalStory(): StoryFrame[][] {
  const { tree, root } = bst(B5);
  const tp = (t: Partial<TreePicOpts>) => treePic(tree, root, t);
  const pre = [40, 20, 10, 30, 60];
  const s3 = bst([40, 20, 60]);
  const t3 = (order: number[], name: string) => treePic(s3.tree, s3.root, { visit: order, visitLabel: name, tone: all(order.map((v) => `n${v}`), 'good') });
  const leaf = bst([20, 10]);
  const lo = {};
  return [
    pre.map((_, k) => F(tp({ hot: [`n${pre[k]}`], tone: all(pre.slice(0, k + 1).map((v) => `n${v}`), 'good'), visit: pre.slice(0, k + 1), visitLabel: 'visited' }), k === pre.length - 1 ? 'Every node visited exactly once' : `Visit ${pre[k]}`)),
    [
      F(tp({ hot: ['n40'], tone: { n40: 'new' } }), 'Visit the node…'),
      F(tp({ tone: { n40: 'new', ...all(['n20', 'n10', 'n30'], 'good') }, texts: [under(tree, root, 'n10', 'left subtree')] }), '…then the left subtree (a smaller tree)…'),
      F(tp({ tone: { n40: 'new', ...all(['n20', 'n10', 'n30'], 'good'), n60: 'heap' }, hot: ['n60'] }), '…then the right subtree, the same way'),
    ],
    [F(t3([40, 20, 60], 'preorder'), 'Preorder: node FIRST → 40 20 60'), F(t3([20, 40, 60], 'inorder'), 'Inorder: node in the MIDDLE → 20 40 60'), F(t3([20, 60, 40], 'postorder'), 'Postorder: node LAST → 20 60 40')],
    [
      F(plus(treePic(leaf.tree, leaf.root, { hot: ['n10'] }), nulls(leaf.tree, leaf.root, 'n10', lo)), 'Leaf 10 still calls on its two children'),
      F(plus(treePic(leaf.tree, leaf.root, { hot: ['n10'] }), nulls(leaf.tree, leaf.root, 'n10', lo, 'l')), 'Left is NULL: return at once'),
      F(plus(treePic(leaf.tree, leaf.root, { hot: ['n10'] }), nulls(leaf.tree, leaf.root, 'n10', lo, 'r')), 'Right is NULL: return at once'),
    ],
    [
      F(tp({ hot: ['n40'], stack: ['visit(40)'] }), 'visit(40) goes on the stack'),
      F(tp({ hot: ['n20'], stack: ['visit(40)', 'visit(20)'] }), 'It waits while visit(20) runs'),
      F(tp({ hot: ['n10'], stack: ['visit(40)', 'visit(20)', 'visit(10)'] }), 'Deeper: visit(10)'),
      F(tp({ hot: ['n20'], tone: { n10: 'good' }, stack: ['visit(40)', 'visit(20)'] }), '10 is done: the stack shrinks back'),
    ],
    [
      F(tp({ visit: [10, 20, 30, 40, 60], visitLabel: 'inorder', tone: all(B5.map((v) => `n${v}`), 'good') }), 'Inorder of a search tree: SORTED'),
      F(tp({ tone: all(['n10', 'n30'], 'freed') }), 'Postorder deletes: leaves first…'),
      F(tp({ tone: all(['n10', 'n30', 'n20', 'n60'], 'freed') }), '…then their parents…'),
      F(tp({ tone: all(B5.map((v) => `n${v}`), 'freed') }), '…the root last: nothing is lost'),
    ],
  ];
}

// ---------------------------------------------------------------------------
// Lesson 4: Level order
// ---------------------------------------------------------------------------
export function levelStory(): StoryFrame[][] {
  const { tree, root } = bst(B7);
  const tp = (t: Partial<TreePicOpts>) => treePic(tree, root, t);
  const L0 = ['n50'];
  const L1 = ['n30', 'n70'];
  const L2 = ['n20', 'n40', 'n60', 'n80'];
  const q = (vals: number[], newFrom = 99) => ({ boxes: row('q', vals.map(String), 20, 430, { tone: (i) => (i >= newFrom ? 'new' : 'val') }), texts: [label('ql', 20, 406, 'queue (front on the left)', 'muted')] });
  const qf = (t: Partial<TreePicOpts>, vals: number[], cap: string, newFrom?: number) => F(plus(tp(t), q(vals, newFrom)), cap);
  const arr = (vals: (number | string)[], front: number, rear: number) => ({
    boxes: row('a', vals.map(String), 40, 70, { name: (i) => `[${i}]`, tone: (i) => (vals[i] === '' ? 'ghost' : i < front ? 'freed' : 'val'), hot: [front] }),
    texts: [label('f', 40 + front * 64 + 4, 122, '↑ front', 'good'), label('r', 40 + rear * 64 + 4, 146, '↑ rear', 'note')],
  });
  return [
    [
      F(tp({ hot: L0, tone: all(L0, 'good') }), 'Floor 0: the root'),
      F(tp({ hot: L1, tone: all([...L0, ...L1], 'good') }), 'Floor 1, left to right'),
      F(tp({ hot: L2, tone: all([...L0, ...L1, ...L2], 'good') }), 'Floor 2, left to right'),
    ],
    [
      F(tp({ hot: ['n20'], hotEdge: ['n30', 'n20'], tone: all(['n50', 'n30', 'n20'], 'new') }), 'Pre/in/post order dive down one branch'),
      F(tp({ hot: L1, tone: all([...L0, ...L1], 'good') }), 'Level order finishes the whole floor first'),
    ],
    [
      qf({}, [50], 'Start: the root waits in the queue'),
      qf({ hot: ['n50'], tone: { n50: 'good' }, visit: [50] }, [30, 70], 'Take 50 out, print it, add 30 and 70', 0),
      qf({ hot: ['n30'], tone: all(['n50', 'n30'], 'good'), visit: [50, 30] }, [70, 20, 40], 'Take 30, add its children 20 and 40', 1),
      qf({ hot: ['n70'], tone: all(['n50', 'n30', 'n70'], 'good'), visit: [50, 30, 70] }, [20, 40, 60, 80], 'Take 70, add 60 and 80', 2),
    ],
    [
      qf({ tone: all(L1, 'heap') }, [30, 70], 'Floor 1 is waiting in line'),
      qf({ tone: { ...all(L1, 'heap'), n20: 'new', n40: 'new' }, hot: ['n30'] }, [70, 20, 40], '30\'s children join at the BACK…', 1),
      qf({ tone: { n70: 'heap', ...all(L2, 'new') }, hot: ['n70'] }, [20, 40, 60, 80], '…so all of floor 1 leaves before floor 2', 0),
    ],
    [
      F(arr([50, '', '', '', '', ''], 0, 1), 'front = 0, rear = 1: one node waiting'),
      F(arr([50, 30, 70, '', '', ''], 1, 3), 'Took 50 (front++), added two (rear += 2)'),
      F(arr([50, 30, 70, 20, 40, ''], 2, 5), 'Took 30, added 20 and 40'),
      F(arr([50, 30, 70, 20, 40, ''], 5, 5), 'front == rear: the queue is empty, done'),
    ],
    [
      F(treePic(bst([50, 30, 70, 20, 40]).tree, 'n50', { hot: ['n50'] }), 'Minimum depth: search floor by floor'),
      F(treePic(bst([50, 30, 70, 20, 40]).tree, 'n50', { hot: ['n30', 'n70'], tone: { n70: 'good' }, texts: [under(bst([50, 30, 70, 20, 40]).tree, 'n50', 'n70', 'first leaf!')] }), 'The first leaf found is the closest one: depth 1'),
    ],
  ];
}

// ---------------------------------------------------------------------------
// Lesson 5: BST insert and search
// ---------------------------------------------------------------------------
export function bstStory(): StoryFrame[][] {
  const { tree, root } = bst(B7);
  const tp = (t: Partial<TreePicOpts>) => treePic(tree, root, t);
  const nums = [10, 20, 30, 40, 50, 60, 70, 80, 90];
  const line = (out: (v: number) => boolean, hot: number, ok = false) => ({ boxes: row('g', nums, 20, 60, { w: 46, hot: [nums.indexOf(hot)], tone: (i) => (ok && nums[i] === hot ? 'good' : out(nums[i]) ? 'freed' : 'val') }) });
  const ins = bst([...B7, 65]);
  const sorted = (n: number) => {
    const s = bst([1, 2, 3, 4, 5].slice(0, n));
    return treePic(s.tree, s.root, { hot: [`n${n}`], tone: { [`n${n}`]: 'new' } });
  };
  return [
    [
      F(line(() => false, 50), 'Guess 50 → "bigger!"'),
      F(line((v) => v <= 50, 70), 'Half thrown away. Guess 70 → "smaller!"'),
      F(line((v) => v <= 50 || v >= 70, 60, true), '60: found in 3 guesses'),
    ],
    [
      F(tp({ hot: ['n50'] }), 'Look at any node, say 50'),
      F(tp({ hot: ['n50'], tone: all(['n30', 'n20', 'n40'], 'good'), texts: [under(tree, root, 'n20', 'all < 50')] }), 'Everything on its left is smaller'),
      F(tp({ hot: ['n50'], tone: { ...all(['n30', 'n20', 'n40'], 'good'), ...all(['n70', 'n60', 'n80'], 'new') }, texts: [under(tree, root, 'n20', 'all < 50'), under(tree, root, 'n80', 'all > 50', 'note')] }), 'Everything on its right is bigger'),
    ],
    [
      F(tp({ hot: ['n50'], ptrs: [{ name: 'p', to: 'n50', hot: true }] }), 'Search 60: 60 > 50, go right'),
      F(tp({ hot: ['n70'], hotEdge: ['n70'], ptrs: [{ name: 'p', to: 'n70', hot: true }] }), '60 < 70, go left'),
      F(tp({ hot: ['n60'], hotEdge: ['n70', 'n60'], tone: { n60: 'good' }, ptrs: [{ name: 'p', to: 'n60', hot: true }] }), '60 == 60: found!'),
    ],
    [
      F(tp({ hot: ['n50'] }), 'Insert 65: walk like a search…'),
      F(tp({ hot: ['n60'], hotEdge: ['n70', 'n60'] }), '…50 → 70 → 60; 60\'s right is NULL…'),
      F(treePic(ins.tree, ins.root, { hot: ['n65'], hotEdge: ['n65'], tone: { n65: 'new' } }), '…so the new node hangs right there'),
    ],
    [
      F(tp({ hot: ['n50'], tone: all(['n30', 'n20', 'n40'], 'freed') }), '1 comparison: the whole left side is skipped'),
      F(tp({ hot: ['n70'], tone: all(['n30', 'n20', 'n40', 'n80'], 'freed') }), '2 comparisons: 80 is skipped too'),
      F(tp({ hot: ['n60'], tone: { ...all(['n30', 'n20', 'n40', 'n80'], 'freed'), n60: 'good' } }), '3 steps; 4 nodes never even looked at'),
    ],
    [F(sorted(1), 'Insert 1…'), F(sorted(2), '…then 2: it goes right…'), F(sorted(3), '…3 goes right again…'), F(sorted(5), 'Sorted input makes a LINE: search is slow, O(n)')],
  ];
}

// ---------------------------------------------------------------------------
// Lesson 6: BST delete
// ---------------------------------------------------------------------------
export function deleteStory(): StoryFrame[][] {
  const base = bst(B7);
  const tp = (t: Tree, tt: Partial<TreePicOpts>) => treePic(t, base.root, tt);
  const leafGone = cloneTree(base.tree);
  delete leafGone.n20;
  leafGone.n30 = { ...leafGone.n30, l: undefined };

  const one = bst([50, 30, 70, 60, 80, 65]);
  const oneGone = cloneTree(one.tree);
  delete oneGone.n60;
  oneGone.n70 = { ...oneGone.n70, l: 'n65' };

  const copied = cloneTree(base.tree);
  copied.n50 = { ...copied.n50, v: 60 };
  const done = cloneTree(copied);
  delete done.n60;
  done.n70 = { ...done.n70, l: undefined };

  const T = base.tree;
  return [
    [
      F(tp(T, { hot: ['n20'], tone: { n20: 'good' }, texts: [under(T, base.root, 'n20', 'easy')] }), 'A node at the bottom: easy to remove'),
      F(tp(T, { hot: ['n30'], tone: { n30: 'bad', n20: 'heap', n40: 'heap' }, texts: [under(T, base.root, 'n30', 'holds 20, 40', 'bad')] }), 'A node in the middle holds others up: tricky'),
    ],
    [F(tp(T, { hot: ['n20'], tone: { n20: 'bad' } }), 'Delete 20: it has no children'), F(tp(leafGone, { hot: ['n30'] }), 'Gone: 30\'s left becomes NULL')],
    [
      F(treePic(one.tree, one.root, { hot: ['n60'], tone: { n60: 'bad', n65: 'new' } }), 'Delete 60: it has ONE child, 65'),
      F(treePic(oneGone, one.root, { hot: ['n65'], hotEdge: ['n65'], tone: { n65: 'good' } }), '65 moves up: 70 now points to it'),
    ],
    [
      F(tp(T, { hot: ['n50'], tone: { n50: 'bad' } }), 'Delete 50: it has TWO children'),
      F(tp(T, { hot: ['n60'], hotEdge: ['n70', 'n60'], tone: { n50: 'bad', n60: 'new' } }), 'Successor: smallest on the right = 60'),
      F(tp(copied, { hot: ['n50'], tone: { n50: 'good', n60: 'freed' } }), 'Copy 60 into the root…'),
      F(tp(done, { hot: ['n50'], tone: { n50: 'good' } }), '…and delete the old 60 (a leaf)'),
    ],
    [
      F(tp(T, { tone: all(['n70', 'n60', 'n80'], 'heap'), hot: ['n60'], texts: [under(T, base.root, 'n60', 'smallest')] }), 'The smallest value on the right…'),
      F(tp(T, { visit: [20, 30, 40, 50, 60, 70, 80], visitLabel: 'inorder', tone: { n50: 'bad', n60: 'good' } }), '…is the next bigger value after 50: 60'),
    ],
    [
      F(tp(T, { hot: ['n50'], stack: ['del(50, 20)'] }), 'delete(root, 20) starts at 50: go left'),
      F(tp(T, { hot: ['n30'], stack: ['del(50, 20)', 'del(30, 20)'] }), 'Call on 30: go left again'),
      F(tp(T, { hot: ['n20'], tone: { n20: 'bad' }, stack: ['del(50, 20)', 'del(30, 20)', 'del(20, 20)'] }), 'Found 20: it returns NULL'),
      F(tp(leafGone, { hot: ['n30'], stack: ['del(50, 20)', 'del(30, 20)'] }), '30 stores it: root->left = NULL'),
    ],
  ];
}

// ---------------------------------------------------------------------------
// Lesson 7: Height, count, leaves, sum
// ---------------------------------------------------------------------------
export function heightStory(): StoryFrame[][] {
  const { tree, root } = bst(B5);
  const lab = (vals: Record<number, string>, tone: SText['tone'] = 'good') => Object.entries(vals).map(([v, t]) => under(tree, root, `n${v}`, t, tone));
  const done = (vals: number[]) => all(vals.map((v) => `n${v}`), 'good');
  const tp = (vals: Record<number, string>, hot: number[], extra: Partial<TreePicOpts> = {}) => treePic(tree, root, { texts: lab(vals), tone: done(Object.keys(vals).map(Number)), hot: hot.map((v) => `n${v}`), ...extra });
  return [
    [
      F(tp({ 10: '1', 30: '1', 60: '1' }, [10, 30, 60]), 'The bottom people each count just themselves'),
      F(tp({ 10: '1', 30: '1', 60: '1', 20: '1+1+1 = 3' }, [20]), '20 adds its two answers + 1'),
      F(tp({ 10: '1', 30: '1', 60: '1', 20: '3', 40: '3+1+1 = 5' }, [40]), 'The boss: 3 + 1 + herself = 5'),
    ],
    [
      F(tp({ 10: 'h=1', 30: 'h=1' }, [10, 30]), 'A leaf: 1 + max(0, 0) = 1'),
      F(tp({ 10: 'h=1', 30: 'h=1', 20: 'h=2' }, [20]), '20: 1 + max(1, 1) = 2'),
      F(tp({ 10: 'h=1', 30: 'h=1', 20: 'h=2', 60: 'h=1', 40: 'h=3' }, [40]), 'Root: 1 + max(2, 1) = 3'),
    ],
    [
      F(tp({ 10: 'c=1', 30: 'c=1', 20: 'c=3', 60: 'c=1', 40: 'c=5' }, []), 'count: 1 + left + right → 5'),
      F(tp({ 10: 's=10', 30: 's=30', 20: 's=60', 60: 's=60', 40: 's=160' }, []), 'sum: data + left + right → 160'),
    ],
    [
      F(treePic(tree, root, { hot: ['n10', 'n30', 'n60'], tone: done([10, 30, 60]), texts: lab({ 10: 'leaf', 30: 'leaf', 60: 'leaf' }) }), 'No children: each is 1 leaf'),
      F(treePic(tree, root, { hot: ['n40'], tone: done([10, 30, 60]), texts: [...lab({ 20: '1+1 = 2' }, 'note'), under(tree, root, 'n40', '2+1 = 3 leaves', 'good')] }), 'Parents just add: 3 leaves'),
    ],
    [
      F(tp({}, [10], { stack: ['h(40)', 'h(20)', 'h(10)'] }), 'Calls go DOWN the stack first…'),
      F(tp({ 10: '1' }, [20], { stack: ['h(40)', 'h(20)'] }), '…10 answers 1 and leaves the stack'),
      F(tp({ 10: '1', 30: '1', 20: '2' }, [40], { stack: ['h(40)'] }), '…20 answers 2…'),
      F(tp({ 10: '1', 30: '1', 20: '2', 60: '1', 40: '3' }, [40], { stack: [] }), '…answers flow UP to the root'),
    ],
    [
      F(treePic(tree, root, { hot: ['n40'], texts: [under(tree, root, 'n40', 'height 3')] }), 'Same pattern → height'),
      F(treePic(tree, root, { hot: ['n40'], texts: [under(tree, root, 'n40', 'count 5')] }), 'Same pattern → count'),
      F(treePic(tree, root, { hot: ['n40'], texts: [under(tree, root, 'n40', 'sum 160')] }), 'Same pattern → sum'),
      F(treePic(tree, root, { hot: ['n40'], texts: [under(tree, root, 'n40', 'max 60')] }), 'Same pattern → maximum'),
    ],
  ];
}

// ---------------------------------------------------------------------------
// Lesson 8: Interview questions
// ---------------------------------------------------------------------------
export function interviewStory(): StoryFrame[][] {
  const s = bst(B5);
  const m1 = cloneTree(s.tree);
  m1.n40 = { ...m1.n40, l: 'n60', r: 'n20' };
  const m2 = cloneTree(m1);
  m2.n20 = { ...m2.n20, l: 'n30', r: 'n10' };
  const inorder = (t: Tree): number[] => {
    const out: number[] = [];
    const go = (id?: string) => {
      if (!id) return;
      go(t[id].l);
      out.push(Number(t[id].v));
      go(t[id].r);
    };
    go(s.root);
    return out;
  };
  const mp = (t: Tree, hot: string[], cap: string) => F(treePic(t, s.root, { hot, visit: inorder(t), visitLabel: 'inorder' }), cap);

  const b7 = bst(B7);
  const bp = (t: Partial<TreePicOpts>) => treePic(b7.tree, b7.root, t);
  const marks = (a: number, b: number) => [under(b7.tree, b7.root, `n${a}`, 'a', 'note'), under(b7.tree, b7.root, `n${b}`, 'b', 'note')];

  const good = bst([40, 20, 60, 10]);
  const bad = bst([40, 20, 10, 5]);
  const lbl = (t: { tree: Tree; root: string }, v: Record<number, string>, tone: SText['tone']) => Object.entries(v).map(([k, x]) => under(t.tree, t.root, `n${k}`, x, tone));

  return [
    [
      mp(m2, ['n40'], 'Mirror a tree'),
      F(treePic(good.tree, good.root, { tone: all(['n40', 'n20', 'n60', 'n10'], 'good'), texts: lbl(good, { 40: 'balanced' }, 'good') }), 'Is it balanced?'),
      F(bp({ tone: { n20: 'new', n40: 'new', n30: 'good' }, texts: [under(b7.tree, b7.root, 'n30', 'ancestor')] }), 'Lowest common ancestor'),
    ],
    [mp(s.tree, [], 'The tree (inorder is sorted)'), mp(m1, ['n40'], 'Swap the children of 40…'), mp(m2, ['n20'], '…and of 20: inorder is now BACKWARDS')],
    [
      F(treePic(good.tree, good.root, { tone: all(['n40', 'n20', 'n60', 'n10'], 'good'), texts: lbl(good, { 40: 'left 2, right 1' }, 'good') }), 'Heights differ by 1 or less: balanced'),
      F(treePic(bad.tree, bad.root, { tone: { n40: 'bad' }, hot: ['n40'], texts: lbl(bad, { 40: 'left 3, right 0' }, 'bad') }), 'Differ by 3: NOT balanced'),
    ],
    [
      F(bp({ tone: { n20: 'new', n40: 'new' }, texts: marks(20, 40) }), 'Two cousins: 20 and 40'),
      F(bp({ tone: { n20: 'new', n40: 'new', n30: 'good' }, hot: ['n30'], hotEdge: ['n20', 'n40'], texts: marks(20, 40) }), 'Their closest shared grandparent: 30'),
    ],
    [
      F(bp({ hot: ['n50'], tone: { n60: 'new', n80: 'new' }, ptrs: [{ name: 'r', to: 'n50', hot: true }], texts: marks(60, 80) }), '60 and 80 are both bigger than 50: go right'),
      F(bp({ hot: ['n70'], hotEdge: ['n70'], tone: { n60: 'new', n80: 'new', n70: 'good' }, ptrs: [{ name: 'r', to: 'n70', hot: true }], texts: marks(60, 80) }), 'At 70 they split (60 left, 80 right): answer 70'),
    ],
    [
      F(bp({ tone: { ...all(['n30', 'n20', 'n40'], 'good'), ...all(['n70', 'n60', 'n80'], 'new') } }), 'Recursion on left and right'),
      F(bp({ hot: ['n50'], texts: [under(b7.tree, b7.root, 'n20', 'smaller'), under(b7.tree, b7.root, 'n80', 'bigger', 'note')] }), 'The BST rule'),
      F(bp({ texts: [under(b7.tree, b7.root, 'n50', 'h=3'), under(b7.tree, b7.root, 'n30', 'h=2'), under(b7.tree, b7.root, 'n70', 'h=2')] }), 'And height(): nothing new to learn'),
    ],
  ];
}
