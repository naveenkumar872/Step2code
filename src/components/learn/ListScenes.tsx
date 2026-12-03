import type { ReactNode } from 'react';
import { listFrame, MemScene, SceneChooser, type LNode, type LPtr, type SFrame, type SText } from './MemScene';
import type { RobotMood } from './Robot';

// A tiny helper to film a linked-list story frame by frame.
function film(doubly = false) {
  const frames: SFrame[] = [];
  let out = '';
  return {
    frames,
    shot(nodes: LNode[], ptrs: LPtr[], line: number, say: ReactNode, o: { mood?: RobotMood; print?: string; texts?: SText[] } = {}) {
      if (o.print) out += o.print;
      frames.push({ ...listFrame(nodes, ptrs, { doubly }), line, say, mood: o.mood, out, texts: o.texts });
    },
  };
}
const addr = (k: number) => `0x${(0x1000 + k * 16).toString(16)}`;
/** A chain of nodes: values → ids n10, n20 … linked in order, placed in columns 0, 1, 2 … */
const chain = (vals: number[], firstCol = 0): LNode[] => vals.map((v, k) => ({ id: `n${v}`, data: String(v), next: k + 1 < vals.length ? `n${vals[k + 1]}` : null, col: firstCol + k, addr: addr(k) }));
const set = (nodes: LNode[], id: string, patch: Partial<LNode>) => nodes.map((n) => (n.id === id ? { ...n, ...patch } : n));
const W = 900;
const H = 420;

// ===========================================================================
// Lesson 5: build a list, then walk it
// ===========================================================================

const BUILD_CODE = [
  'struct node *a = malloc(sizeof(struct node));',
  'struct node *b = malloc(sizeof(struct node));',
  'struct node *c = malloc(sizeof(struct node));',
  'a->data = 10;  b->data = 20;  c->data = 30;',
  'a->next = b;',
  'b->next = c;',
  'c->next = NULL;',
  'struct node *head = a;',
  'struct node *p = head;',
  'while (p != NULL) {',
  '    printf("%d -> ", p->data);',
  '    p = p->next;',
  '}',
  'printf("NULL");',
];

export function ListBuildScene() {
  const f = film();
  const A: LNode = { id: 'n10', data: '?', next: '?', col: 0, addr: addr(0), tone: 'new' };
  const B: LNode = { id: 'n20', data: '?', next: '?', col: 1, addr: addr(1), tone: 'new' };
  const C: LNode = { id: 'n30', data: '?', next: '?', col: 2, addr: addr(2), tone: 'new' };
  f.shot([], [], -1, <>A <b>linked list</b> is a chain of <b>nodes</b>. Each node is a small struct on the heap: a <b>data</b> box and a <b>next</b> box that holds the address of the next node.</>);
  f.shot([A], [{ name: 'a', to: 'n10', hot: true }], 0, <>malloc makes one node on the heap. Its data and next hold garbage for now. Pointer a points to it.</>, { mood: 'work' });
  f.shot([{ ...A, tone: 'node' }, B], [{ name: 'a', to: 'n10' }, { name: 'b', to: 'n20', hot: true }], 1, <>A second node, pointed to by b. Notice: nodes are NOT next to each other like an array; they can be anywhere on the heap.</>);
  f.shot([{ ...A, tone: 'node' }, { ...B, tone: 'node' }, C], [{ name: 'a', to: 'n10' }, { name: 'b', to: 'n20' }, { name: 'c', to: 'n30', hot: true }], 2, <>A third node, pointed to by c.</>);
  const nd = [
    { ...A, tone: 'node' as const, data: '10', hot: ['data' as const] },
    { ...B, tone: 'node' as const, data: '20', hot: ['data' as const] },
    { ...C, tone: 'node' as const, data: '30', hot: ['data' as const] },
  ];
  const abc: LPtr[] = [{ name: 'a', to: 'n10' }, { name: 'b', to: 'n20' }, { name: 'c', to: 'n30' }];
  f.shot(nd, abc, 3, <>Fill in the data of each node with -&gt;.</>, { mood: 'work' });
  let ns: LNode[] = nd.map((n) => ({ ...n, hot: undefined }));
  ns = set(ns, 'n10', { next: 'n20', hot: ['next'] });
  f.shot(ns, abc, 4, <><b>a-&gt;next = b</b>: put b's address (0x1010) into the first node's next box. Now the first node <b>knows where</b> the second one is: an arrow!</>, { mood: 'happy' });
  ns = set(set(ns, 'n10', { hot: undefined }), 'n20', { next: 'n30', hot: ['next'] });
  f.shot(ns, abc, 5, <>b-&gt;next = c links the second node to the third.</>);
  ns = set(set(ns, 'n20', { hot: undefined }), 'n30', { next: null, hot: ['next'] });
  f.shot(ns, abc, 6, <>c-&gt;next = <b>NULL</b>: the last node points to nothing. NULL marks the end of the chain.</>);
  ns = set(ns, 'n30', { hot: undefined });
  f.shot(ns, [{ name: 'head', to: 'n10', fixed: 'left', hot: true }, ...abc], 7, <><b>head</b> stores the address of the FIRST node. From head we can reach every node by following the arrows, so head is all we need to keep.</>, { mood: 'happy' });
  const head: LPtr = { name: 'head', to: 'n10', fixed: 'left' };
  f.shot(ns, [head, { name: 'p', to: 'n10', hot: true }], 8, <>To walk the list, copy head into a walker pointer <b>p</b>. (Never walk with head itself, or you lose the start.)</>);
  const order = ['n10', 'n20', 'n30'];
  order.forEach((id, k) => {
    const val = id.slice(1);
    f.shot(ns, [head, { name: 'p', to: id }], 9, <>Check p != NULL: p = {addr(k)}, so TRUE: run the loop body.</>, { mood: 'think' });
    f.shot(set(ns, id, { hot: ['data'] }), [head, { name: 'p', to: id }], 10, <>Print p-&gt;data: follow p's arrow and read <b>{val}</b>.</>, { print: `${val} -> ` });
    const nxt = order[k + 1];
    f.shot(set(ns, id, { hot: ['next'] }), [head, nxt ? { name: 'p', to: nxt, hot: true } : { name: 'p', to: null, col: 3, hot: true }], 11, nxt ? <><b>p = p-&gt;next</b>: copy the address in this node's next box into p. p jumps to the next node.</> : <>p = p-&gt;next: the last node's next is NULL, so p becomes NULL.</>, { mood: 'work' });
  });
  f.shot(ns, [head, { name: 'p', to: null, col: 3 }], 9, <>Check p != NULL: p is NULL, so FALSE: the walk is over.</>, { mood: 'think' });
  f.shot(ns, [head, { name: 'p', to: null, col: 3 }], 13, <>Print NULL. We visited every node once: walking a list is <b>O(n)</b>. Unlike an array, there is no a[i]: to reach node i you must follow i arrows.</>, { mood: 'celebrate', print: 'NULL' });
  return <MemScene id="list-build" code={BUILD_CODE} frames={f.frames} width={W} height={H} ms={1900} />;
}

// ===========================================================================
// Lesson 6: insert at the beginning, at the end, after a node, and the WRONG order
// ===========================================================================

export function ListInsertScene() {
  const base = chain([10, 20, 30]);
  const head: LPtr = { name: 'head', to: 'n10', fixed: 'left' };

  // at the beginning
  const beg = film();
  {
    const nn: LNode = { id: 'n5', data: '?', next: '?', col: 0, row: 1, tone: 'new', addr: '0x1030' };
    const np = (hot = false): LPtr => ({ name: 'newNode', to: 'n5', below: true, hot });
    beg.shot(base, [head], -1, <>The list 10 → 20 → 30. We want to add <b>5</b> at the very beginning.</>);
    beg.shot([...base, nn], [head, np(true)], 0, <>malloc a new node (orange). It is not part of the list yet.</>, { mood: 'work' });
    beg.shot([...base, { ...nn, data: '5', hot: ['data'] }], [head, np()], 1, <>Put 5 in its data box.</>);
    beg.shot([...base, { ...nn, data: '5', next: 'n10', hot: ['next'] }], [head, np()], 2, <><b>newNode-&gt;next = head</b>: the new node points to the current first node (10). Nothing is lost: head still points to 10 too.</>, { mood: 'happy' });
    beg.shot([...base, { ...nn, data: '5', next: 'n10' }], [{ ...head, to: 'n5', hot: true }, np()], 3, <><b>head = newNode</b>: head now points to the new node. Done!</>, { mood: 'happy' });
    beg.shot([{ ...nn, data: '5', next: 'n10', row: 0, tone: 'node' }, ...base.map((n) => ({ ...n, col: n.col + 1 }))], [{ ...head, to: 'n5' }, np()], 3, <>Same arrows, redrawn in a line: 5 → 10 → 20 → 30. Only <b>2 pointers</b> changed, however long the list is: <b>O(1)</b>.</>, { mood: 'celebrate' });
  }

  // at the end
  const end = film();
  {
    const nn: LNode = { id: 'n40', data: '?', next: '?', col: 3, row: 1, tone: 'new', addr: '0x1030' };
    const np: LPtr = { name: 'newNode', to: 'n40', below: true };
    end.shot(base, [head], -1, <>Add <b>40</b> at the end of 10 → 20 → 30.</>);
    end.shot([...base, nn], [head, { ...np, hot: true }], 0, <>malloc the new node.</>, { mood: 'work' });
    end.shot([...base, { ...nn, data: '40', hot: ['data'] }], [head, np], 1, <>data = 40.</>);
    end.shot([...base, { ...nn, data: '40', next: null, hot: ['next'] }], [head, np], 2, <>next = NULL: it will be the new last node.</>);
    const n40: LNode = { ...nn, data: '40', next: null };
    end.shot([...base, n40], [head, { name: 'temp', to: 'n10', hot: true }, np], 3, <>We need the LAST node. Start a walker temp at head.</>);
    ['n10', 'n20'].forEach((id, k) => {
      end.shot([...set(base, id, { hot: ['next'] }), n40], [head, { name: 'temp', to: id }, np], 4, <>Check temp-&gt;next != NULL: node {id.slice(1)} has a next, so keep walking.</>, { mood: 'think' });
      end.shot([...base, n40], [head, { name: 'temp', to: ['n20', 'n30'][k], hot: true }, np], 5, <>temp = temp-&gt;next.</>, { mood: 'work' });
    });
    end.shot([...set(base, 'n30', { hot: ['next'] }), n40], [head, { name: 'temp', to: 'n30' }, np], 4, <>temp-&gt;next is NULL: temp is on the last node. Stop.</>, { mood: 'think' });
    end.shot([...set(base, 'n30', { next: 'n40', hot: ['next'] }), n40], [head, { name: 'temp', to: 'n30' }, np], 6, <><b>temp-&gt;next = newNode</b>: the old last node now points to 40.</>, { mood: 'happy' });
    end.shot([...set(base, 'n30', { next: 'n40' }), { ...n40, row: 0, tone: 'node' }], [head, { name: 'temp', to: 'n30' }, np], 6, <>10 → 20 → 30 → 40. We had to walk all n nodes to find the end: <b>O(n)</b>. (Keeping a <b>tail</b> pointer would make it O(1).)</>, { mood: 'celebrate' });
  }

  // after a node
  const mid = film();
  const wrong = film();
  for (const w of [false, true]) {
    const f = w ? wrong : mid;
    const nn: LNode = { id: 'n25', data: '?', next: '?', col: 1.5, row: 1, tone: 'new', addr: '0x1030' };
    const np: LPtr = { name: 'newNode', to: 'n25', below: true };
    f.shot(base, [head], -1, <>Insert <b>25</b> between 20 and 30{w ? ', but with the two key lines in the WRONG order' : ''}.</>, { mood: w ? 'think' : 'talk' });
    f.shot(base, [head, { name: 'temp', to: 'n10', hot: true }], 0, <>temp starts at head.</>);
    f.shot(base, [head, { name: 'temp', to: 'n20', hot: true }], 1, <>temp = temp-&gt;next: temp is on 20, the node we insert after.</>, { mood: 'work' });
    f.shot([...base, nn], [head, { name: 'temp', to: 'n20' }, { ...np, hot: true }], 2, <>malloc the new node.</>);
    const n25: LNode = { ...nn, data: '25' };
    f.shot([...base, { ...n25, hot: ['data'] }], [head, { name: 'temp', to: 'n20' }, np], 3, <>data = 25.</>);
    const t: LPtr = { name: 'temp', to: 'n20' };
    if (!w) {
      f.shot([...base, { ...n25, next: 'n30', hot: ['next'] }], [head, t, np], 4, <><b>FIRST</b> newNode-&gt;next = temp-&gt;next: the new node grabs the rest of the list (30). Now two arrows point to 30, so nothing can be lost.</>, { mood: 'happy' });
      f.shot([...set(base, 'n20', { next: 'n25', hot: ['next'] }), { ...n25, next: 'n30' }], [head, t, np], 5, <><b>THEN</b> temp-&gt;next = newNode: 20 now points to 25.</>, { mood: 'happy' });
      f.shot(
        [...set(base, 'n20', { next: 'n25' }).map((n) => (n.id === 'n30' ? { ...n, col: 3 } : n)), { ...n25, next: 'n30', col: 2, row: 0, tone: 'node' }],
        [head, t, np],
        5,
        <>10 → 20 → 25 → 30. Two pointer changes, no shifting of other nodes (an array would have to move every later element).</>,
        { mood: 'celebrate' },
      );
    } else {
      f.shot([...set(base, 'n20', { next: 'n25', hot: ['next'] }).map((n) => (n.id === 'n30' ? { ...n, tone: 'lost' as const } : n)), { ...n25 }], [head, t, np], 4, <>✗ temp-&gt;next = newNode runs FIRST: 20 now points to 25… and <b>nobody points to 30 any more</b>. The address of 30 is LOST (red).</>, {
        mood: 'sad',
        texts: [{ id: 'lost', x: 520, y: 200, text: 'LOST: no arrow leads to 30', tone: 'bad' }],
      });
      f.shot([...set(base, 'n20', { next: 'n25' }).map((n) => (n.id === 'n30' ? { ...n, tone: 'lost' as const } : n)), { ...n25, next: 'n25', hot: ['next'] }], [head, t, np], 5, <>newNode-&gt;next = temp-&gt;next: but temp-&gt;next is now newNode ITSELF! 25 points to itself, so walking the list loops forever: 10 → 20 → 25 → 25 → 25 …</>, {
        mood: 'sad',
        texts: [{ id: 'lost', x: 520, y: 200, text: 'LOST: no arrow leads to 30', tone: 'bad' }, { id: 'loop', x: 300, y: 395, text: 'endless loop!', tone: 'bad' }],
      });
      f.shot([...set(base, 'n20', { next: 'n25' }).map((n) => (n.id === 'n30' ? { ...n, tone: 'lost' as const } : n)), { ...n25, next: 'n25' }], [head, t, np], 5, <>Rule: <b>connect the new node to the rest FIRST</b>, then link it in. Swap these two lines and everything works.</>, { mood: 'think' });
    }
  }
  const midCode = ['struct node *temp = head;', 'temp = temp->next;', 'struct node *newNode = malloc(sizeof(struct node));', 'newNode->data = 25;', 'newNode->next = temp->next;', 'temp->next = newNode;'];
  const wrongCode = ['struct node *temp = head;', 'temp = temp->next;', 'struct node *newNode = malloc(sizeof(struct node));', 'newNode->data = 25;', 'temp->next = newNode;          // ✗ too early', 'newNode->next = temp->next;    // = newNode!'];
  return (
    <SceneChooser
      id="list-insert"
      width={W}
      height={H}
      examples={[
        { name: 'At the beginning', code: ['struct node *newNode = malloc(sizeof(struct node));', 'newNode->data = 5;', 'newNode->next = head;', 'head = newNode;'], frames: beg.frames },
        { name: 'At the end', code: ['struct node *newNode = malloc(sizeof(struct node));', 'newNode->data = 40;', 'newNode->next = NULL;', 'struct node *temp = head;', 'while (temp->next != NULL)', '    temp = temp->next;', 'temp->next = newNode;'], frames: end.frames },
        { name: 'After a node', code: midCode, frames: mid.frames },
        { name: '✗ Wrong order', code: wrongCode, frames: wrong.frames },
      ]}
    />
  );
}

// ===========================================================================
// Lesson 7: delete the first node, delete a value, search
// ===========================================================================

export function ListDeleteScene() {
  // delete first
  const first = film();
  {
    const base = chain([10, 20, 30]);
    first.shot(base, [{ name: 'head', to: 'n10', fixed: 'left' }], -1, <>Delete the FIRST node of 10 → 20 → 30.</>);
    first.shot(base, [{ name: 'head', to: 'n10', fixed: 'left' }, { name: 'temp', to: 'n10', hot: true }], 0, <>temp = head: remember the node we are going to free.</>);
    first.shot(base, [{ name: 'head', to: 'n20', fixed: 'left', hot: true }, { name: 'temp', to: 'n10' }], 1, <><b>head = head-&gt;next</b>: the list now starts at 20. The old first node is still on the heap, held only by temp.</>, { mood: 'work' });
    first.shot(set(base, 'n10', { tone: 'freed' }), [{ name: 'head', to: 'n20', fixed: 'left' }, { name: 'temp', to: 'n10', dangling: true }], 2, <><b>free(temp)</b> gives the node's memory back. temp is now dangling (red dashed).</>, { mood: 'think' });
    first.shot(base.filter((n) => n.id !== 'n10').map((n) => ({ ...n, col: n.col - 1 })), [{ name: 'head', to: 'n20', fixed: 'left' }, { name: 'temp', to: null, col: 2.6 }], 3, <>temp = NULL. The list is 20 → 30. Deleting the first node is <b>O(1)</b>. (Freeing head BEFORE moving it would lose the whole list!)</>, { mood: 'celebrate' });
  }
  // delete a value in the middle
  const midDel = film();
  {
    const base = chain([10, 20, 30, 40]);
    const head: LPtr = { name: 'head', to: 'n10', fixed: 'left' };
    midDel.shot(base, [head], -1, <>Delete the node holding <b>30</b>. We need TWO walkers: cur finds the node, prev stays one step behind (its next must change).</>);
    midDel.shot(base, [head, { name: 'prev', to: 'n10', hot: true }], 0, <>prev = head.</>);
    midDel.shot(base, [head, { name: 'prev', to: 'n10' }, { name: 'cur', to: 'n20', hot: true }], 1, <>cur = head-&gt;next.</>);
    midDel.shot(set(base, 'n20', { hot: ['data'] }), [head, { name: 'prev', to: 'n10' }, { name: 'cur', to: 'n20' }], 2, <>Check cur-&gt;data != 30: 20 != 30, TRUE: keep walking.</>, { mood: 'think' });
    midDel.shot(base, [head, { name: 'prev', to: 'n20', hot: true }, { name: 'cur', to: 'n20' }], 3, <>prev = cur.</>);
    midDel.shot(base, [head, { name: 'prev', to: 'n20' }, { name: 'cur', to: 'n30', hot: true }], 4, <>cur = cur-&gt;next.</>);
    midDel.shot(set(base, 'n30', { hot: ['data'] }), [head, { name: 'prev', to: 'n20' }, { name: 'cur', to: 'n30' }], 2, <>Check: 30 != 30 is FALSE. Found it: cur is on 30, prev on 20.</>, { mood: 'think' });
    const by = set(set(base, 'n20', { next: 'n40', hot: ['next'] }), 'n30', { row: 1, tone: 'lost' });
    midDel.shot(by, [head, { name: 'prev', to: 'n20' }, { name: 'cur', to: 'n30' }], 6, <><b>prev-&gt;next = cur-&gt;next</b>: 20 now points straight to 40, skipping 30. 30 drops out of the chain.</>, { mood: 'happy' });
    midDel.shot(set(by, 'n30', { tone: 'freed' }), [head, { name: 'prev', to: 'n20' }, { name: 'cur', to: 'n30', dangling: true }], 7, <><b>free(cur)</b>: give 30's memory back.</>);
    midDel.shot(chain([10, 20, 40]), [head, { name: 'prev', to: 'n20' }], 7, <>10 → 20 → 40. Finding the node took O(n) steps; the delete itself is just one pointer change.</>, { mood: 'celebrate' });
  }
  // search
  const search = film();
  {
    const base = chain([10, 20, 30, 40]);
    const head: LPtr = { name: 'head', to: 'n10', fixed: 'left' };
    const pos = (k: number): SText[] => [{ id: 'pos', x: 14, y: 300, text: `pos = ${k}`, tone: 'big' }];
    search.shot(base, [head], -1, <>Search for <b>30</b> and report its position.</>);
    search.shot(base, [head, { name: 'p', to: 'n10', hot: true }], 0, <>p = head.</>);
    search.shot(base, [head, { name: 'p', to: 'n10' }], 1, <>pos = 1.</>, { texts: pos(1) });
    ['n10', 'n20'].forEach((id, k) => {
      search.shot(set(base, id, { hot: ['data'] }), [head, { name: 'p', to: id }], 2, <>p != NULL and p-&gt;data ({id.slice(1)}) != 30: keep going.</>, { mood: 'think', texts: pos(k + 1) });
      search.shot(base, [head, { name: 'p', to: ['n20', 'n30'][k], hot: true }], 3, <>p = p-&gt;next.</>, { texts: pos(k + 1) });
      search.shot(base, [head, { name: 'p', to: ['n20', 'n30'][k] }], 4, <>pos++.</>, { texts: pos(k + 2) });
    });
    search.shot(set(base, 'n30', { hot: ['data'], tone: 'found' }), [head, { name: 'p', to: 'n30' }], 2, <>p-&gt;data is 30: the condition is FALSE, so the loop stops on the node we want.</>, { mood: 'happy', texts: pos(3) });
    search.shot(set(base, 'n30', { tone: 'found' }), [head, { name: 'p', to: 'n30' }], 6, <>p is not NULL, so it was found at position 3. Searching a list is O(n), and even if the list is sorted, binary search can't jump to the middle.</>, { mood: 'celebrate', texts: pos(3), print: 'found at position 3' });
  }
  return (
    <SceneChooser
      id="list-delete"
      width={W}
      height={H}
      examples={[
        { name: 'Delete the first node', code: ['struct node *temp = head;', 'head = head->next;', 'free(temp);', 'temp = NULL;'], frames: first.frames },
        { name: 'Delete 30 (middle)', code: ['struct node *prev = head;', 'struct node *cur = head->next;', 'while (cur->data != 30) {', '    prev = cur;', '    cur = cur->next;', '}', 'prev->next = cur->next;', 'free(cur);'], frames: midDel.frames },
        { name: 'Search for 30', code: ['struct node *p = head;', 'int pos = 1;', 'while (p != NULL && p->data != 30) {', '    p = p->next;', '    pos++;', '}', 'if (p != NULL) printf("found at position %d", pos);', 'else printf("not found");'], frames: search.frames },
      ]}
    />
  );
}

// ===========================================================================
// Lesson 8: stack and queue with a list, and a doubly linked list
// ===========================================================================

export function ListStackQueueScene() {
  // stack: push / pop at the head
  const st = film();
  {
    let list: number[] = [];
    const nodes = (vals: number[]): LNode[] => chain(vals);
    const top = (v: number | null, hot = false): LPtr => ({ name: 'top', to: v === null ? null : `n${v}`, fixed: 'left', hot, col: 0 });
    st.shot([], [top(null)], -1, <>A <b>stack</b> made of nodes: push and pop both happen at the FRONT of the list, where <b>top</b> points. No size limit: it grows with malloc.</>);
    for (const x of [10, 20, 30]) {
      const nn: LNode = { id: `n${x}`, data: '?', next: '?', col: 0, row: 1, tone: 'new', addr: '0x1030' };
      const cur = nodes(list).map((n) => ({ ...n }));
      const t = list.length ? list[0] : null;
      st.shot([...cur, nn], [top(t), { name: 'n', to: nn.id, below: true, hot: true }], 1, <>push({x}): malloc a node.</>, { mood: 'work' });
      st.shot([...cur, { ...nn, data: String(x), hot: ['data'] }], [top(t), { name: 'n', to: nn.id, below: true }], 2, <>n-&gt;data = {x}.</>);
      st.shot([...cur, { ...nn, data: String(x), next: t === null ? null : `n${t}`, hot: ['next'] }], [top(t), { name: 'n', to: nn.id, below: true }], 3, <>n-&gt;next = top: the new node points to the old top {t === null ? '(NULL: the stack was empty)' : `(${t})`}.</>);
      st.shot([...cur, { ...nn, data: String(x), next: t === null ? null : `n${t}` }], [top(x, true), { name: 'n', to: nn.id, below: true }], 4, <>top = n: the new node is the new top. O(1).</>, { mood: 'happy' });
      list = [x, ...list];
      st.shot(nodes(list), [top(x)], 4, <>Stack now (top first): {list.join(' → ')} → NULL.</>);
    }
    const cur = nodes(list);
    st.shot(cur, [top(30), { name: 't', to: 'n30', hot: true }], 7, <>pop(): t = top.</>, { mood: 'work' });
    st.shot(set(cur, 'n30', { hot: ['data'] }), [top(30), { name: 't', to: 'n30' }], 8, <>x = t-&gt;data = 30.</>, { texts: [{ id: 'x', x: 14, y: 300, text: 'x = 30', tone: 'big' }] });
    st.shot(cur, [top(20, true), { name: 't', to: 'n30' }], 9, <>top = top-&gt;next: top moves to 20.</>, { texts: [{ id: 'x', x: 14, y: 300, text: 'x = 30', tone: 'big' }] });
    st.shot(set(cur, 'n30', { tone: 'freed' }), [top(20), { name: 't', to: 'n30', dangling: true }], 10, <>free(t): the old top node is given back.</>, { texts: [{ id: 'x', x: 14, y: 300, text: 'x = 30', tone: 'big' }] });
    st.shot(chain([20, 10]), [top(20)], 11, <>return 30: the LAST pushed came out FIRST (LIFO). Push and pop are both O(1).</>, { mood: 'celebrate', print: '30' });
  }
  // queue: enqueue at the rear, dequeue at the front
  const q = film();
  {
    let list: number[] = [];
    const fr = (v: number | null, hot = false): LPtr => ({ name: 'front', to: v === null ? null : `n${v}`, fixed: 'left', hot });
    const rr = (v: number | null, hot = false, col = 0): LPtr => ({ name: 'rear', to: v === null ? null : `n${v}`, hot, col });
    q.shot([], [fr(null), rr(null)], -1, <>A <b>queue</b> made of nodes: join at the <b>rear</b>, leave from the <b>front</b>. Two pointers, and both operations are O(1).</>);
    for (const x of [10, 20, 30]) {
      const col = list.length;
      const cur = chain(list);
      const nn: LNode = { id: `n${x}`, data: String(x), next: null, col, row: 1, tone: 'new', addr: addr(col) };
      const f0 = list.length ? list[0] : null;
      const r0 = list.length ? list[list.length - 1] : null;
      q.shot([...cur, { ...nn, hot: ['data', 'next'] }], [fr(f0), rr(r0), { name: 'n', to: nn.id, below: true, hot: true }], 2, <>enqueue({x}): malloc a node with data {x} and next = NULL.</>, { mood: 'work' });
      if (r0 === null) {
        q.shot([nn], [fr(x, true), rr(x, true), { name: 'n', to: nn.id, below: true }], 3, <>The queue was empty, so front = rear = n.</>, { mood: 'happy' });
      } else {
        q.shot([...set(cur, `n${r0}`, { next: nn.id, hot: ['next'] }), nn], [fr(f0), rr(r0), { name: 'n', to: nn.id, below: true }], 4, <>rear-&gt;next = n: the last node links to the new one.</>);
        q.shot([...set(cur, `n${r0}`, { next: nn.id }), nn], [fr(f0), rr(x, true), { name: 'n', to: nn.id, below: true }], 4, <>rear = n: the new node is the rear.</>, { mood: 'happy' });
      }
      list = [...list, x];
      q.shot(chain(list), [fr(list[0]), rr(x)], 5, <>Queue (front first): {list.join(' → ')}.</>);
    }
    const cur = chain(list);
    q.shot(cur, [fr(10), rr(30), { name: 't', to: 'n10', hot: true }], 7, <>dequeue(): t = front (10, the oldest).</>, { mood: 'work' });
    q.shot(cur, [fr(20, true), rr(30), { name: 't', to: 'n10' }], 8, <>front = front-&gt;next: 20 is now at the front.</>);
    q.shot(set(cur, 'n10', { tone: 'freed' }), [fr(20), rr(30), { name: 't', to: 'n10', dangling: true }], 10, <>Read x = 10, then free(t).</>);
    q.shot(chain([20, 30]), [fr(20), rr(30)], 11, <>return 10: FIRST in, FIRST out. No "queue full" any more: it grows as long as malloc has memory.</>, { mood: 'celebrate', print: '10' });
  }
  // doubly linked list: insert in the middle
  const d = film(true);
  {
    const base: LNode[] = [
      { id: 'n10', data: '10', prev: null, next: 'n20', col: 0, addr: addr(0) },
      { id: 'n20', data: '20', prev: 'n10', next: 'n30', col: 1, addr: addr(1) },
      { id: 'n30', data: '30', prev: 'n20', next: null, col: 2, addr: addr(2) },
    ];
    const head: LPtr = { name: 'head', to: 'n10', fixed: 'left' };
    const cur: LPtr = { name: 'cur', to: 'n20' };
    const nn: LNode = { id: 'n25', data: '?', prev: '?', next: '?', col: 1.5, row: 1, tone: 'new', addr: '0x1030' };
    const np: LPtr = { name: 'n', to: 'n25', below: true };
    d.shot(base, [head, cur], -1, <>A <b>doubly</b> linked list: every node has <b>prev</b> AND <b>next</b>, so you can walk both ways (like the browser's back and forward). We insert 25 after cur (20).</>);
    d.shot([...base, nn], [head, cur, { ...np, hot: true }], 0, <>malloc the new node.</>, { mood: 'work' });
    d.shot([...base, { ...nn, data: '25', hot: ['data'] }], [head, cur, np], 1, <>data = 25.</>);
    d.shot([...base, { ...nn, data: '25', prev: 'n20', hot: ['prev'] }], [head, cur, np], 2, <>n-&gt;prev = cur: back-link to 20.</>);
    d.shot([...base, { ...nn, data: '25', prev: 'n20', next: 'n30', hot: ['next'] }], [head, cur, np], 3, <>n-&gt;next = cur-&gt;next: forward-link to 30. (New node first, as always.)</>);
    d.shot([...set(base, 'n30', { prev: 'n25', hot: ['prev'] }), { ...nn, data: '25', prev: 'n20', next: 'n30' }], [head, cur, np], 4, <>cur-&gt;next-&gt;prev = n: 30's back-link now points to 25.</>, { mood: 'work' });
    d.shot([...set(set(base, 'n30', { prev: 'n25' }), 'n20', { next: 'n25', hot: ['next'] }), { ...nn, data: '25', prev: 'n20', next: 'n30' }], [head, cur, np], 5, <>cur-&gt;next = n: 20's forward link points to 25. Done.</>, { mood: 'happy' });
    d.shot(
      [...set(set(base, 'n30', { prev: 'n25', col: 3 }), 'n20', { next: 'n25' }), { ...nn, data: '25', prev: 'n20', next: 'n30', row: 0, col: 2, tone: 'node' }],
      [head, cur, np],
      5,
      <>10 ⇄ 20 ⇄ 25 ⇄ 30. A doubly linked list changes <b>4 pointers</b> instead of 2, but it can go backwards and delete a node without a prev walker.</>,
      { mood: 'celebrate' },
    );
  }
  return (
    <SceneChooser
      id="list-sq"
      width={W}
      height={H}
      examples={[
        { name: 'Stack: push & pop', code: ['void push(int x) {', '    struct node *n = malloc(sizeof(struct node));', '    n->data = x;', '    n->next = top;', '    top = n;', '}', 'int pop() {', '    struct node *t = top;', '    int x = t->data;', '    top = top->next;', '    free(t);', '    return x;', '}'], frames: st.frames },
        { name: 'Queue: enqueue & dequeue', code: ['void enqueue(int x) {', '    struct node *n = malloc(sizeof(struct node));', '    n->data = x;  n->next = NULL;', '    if (rear == NULL) front = rear = n;', '    else { rear->next = n;  rear = n; }', '}', 'int dequeue() {', '    struct node *t = front;', '    front = front->next;', '    if (front == NULL) rear = NULL;', '    int x = t->data;  free(t);', '    return x;', '}'], frames: q.frames },
        { name: 'Doubly linked list', code: ['struct node *n = malloc(sizeof(struct node));', 'n->data = 25;', 'n->prev = cur;', 'n->next = cur->next;', 'cur->next->prev = n;', 'cur->next = n;'], frames: d.frames },
      ]}
    />
  );
}
