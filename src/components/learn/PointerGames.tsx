import type { GameStep } from './DsaGames';
import { listFrame, SceneStage, type LNode, type LPtr, type SArrow, type SBox, type SFrame, type SGroup } from './MemScene';

const pic = (boxes: SBox[], arrows: SArrow[] = [], w = 520, h = 210) => {
  const f: SFrame = { boxes, arrows, line: -1, say: '' };
  return () => <SceneStage f={f} width={w} height={h} />;
};
const cell = (id: string, x: number, y: number, text: string, addr: string, more: Partial<SBox> = {}): SBox => ({ id, x, y, text, name: id, addr, ...more });

/** Lesson 1: follow the arrows. */
export function pointerBasicsSteps(): GameStep[] {
  const X = (v: string) => cell('x', 40, 50, v, '0x100');
  const Y = (v: string) => cell('y', 170, 50, v, '0x104');
  const P = (v: string) => cell('p', 330, 50, v, '0x108', { tone: 'ptr', w: 76 });
  const Q = (v: string) => cell('q', 330, 150, v, '0x110', { tone: 'ptr', w: 76 });
  return [
    {
      rows: [],
      view: pic([X('4'), Y('9'), P('0x100')], [{ from: 'p', to: 'x', via: 'top' }]),
      prompt: <>p holds 0x100. What does <code>printf("%d", *p)</code> print?</>,
      ask: { kind: 'choice', options: ['4', '9', '0x100'], answer: '4' },
      why: '*p follows the arrow to x and reads it: 4. (Printing p itself would show the address.)',
      hint: '*p means "the value in the box p points to".',
      code: 'printf("%d", *p);',
    },
    {
      rows: [],
      view: pic([X('4'), Y('9'), P('0x100')], [{ from: 'p', to: 'x', via: 'top' }]),
      prompt: <>Now <code>*p = 7;</code> runs. Which box changes?</>,
      ask: { kind: 'choice', options: ['x', 'y', 'p'], answer: 'x' },
      why: '*p = 7 writes into the box p points to, which is x. p itself still holds 0x100.',
      hint: 'Follow the arrow.',
      code: '*p = 7;',
    },
    {
      rows: [],
      view: pic([X('7'), Y('9'), P('0x100')], [{ from: 'p', to: 'x', via: 'top' }]),
      prompt: <>Next: <code>p = &y;</code> Then what is <code>*p</code>?</>,
      ask: { kind: 'choice', options: ['9', '7', '0x104'], answer: '9' },
      why: 'p = &y stores 0x104 in p, so p now points to y, and *p is 9.',
      hint: '&y is the address of y.',
      code: 'p = &y;',
    },
    {
      rows: [],
      view: pic([X('7'), Y('9'), P('0x104')], [{ from: 'p', to: 'y', via: 'top' }]),
      prompt: <><code>int *q = p;</code> copies p into q. Where does q point?</>,
      ask: { kind: 'choice', options: ['y', 'x', 'p'], answer: 'y' },
      why: 'q gets a copy of the ADDRESS in p (0x104), so q points to y too. Two pointers, one box.',
      hint: 'Copying a pointer copies the address it holds.',
      code: 'int *q = p;',
    },
    {
      rows: [],
      view: pic([X('7'), Y('9'), P('0x104'), Q('0x104')], [{ from: 'p', to: 'y', via: 'top' }, { from: 'q', to: 'y' }]),
      prompt: <><code>*q = *q + 1;</code> runs. Now what are x and y?</>,
      ask: { kind: 'choice', options: ['x = 7, y = 10', 'x = 8, y = 9', 'x = 7, y = 9'], answer: 'x = 7, y = 10' },
      why: 'q points to y: read 9, add 1, write 10 back into y. And *p is now 10 too, because p points to the same box.',
      hint: 'Follow q’s arrow.',
      code: '*q = *q + 1;',
    },
    {
      rows: [],
      view: pic([X('7'), Y('10'), P('0x104'), Q('0x104')], [{ from: 'p', to: 'y', via: 'top' }, { from: 'q', to: 'y' }]),
      prompt: <>What does <code>printf("%p", p)</code> print?</>,
      ask: { kind: 'choice', options: ['0x104', '10', '0x108'], answer: '0x104' },
      why: '%p prints the pointer itself: the address it holds, 0x104. (0x108 is the address OF p.)',
      hint: 'No * here: the pointer value is an address.',
      code: 'printf("%p", p);',
    },
  ];
}

// ---------------------------------------------------------------------------
// Linked lists: click the node a pointer lands on, choose which arrow to set
// ---------------------------------------------------------------------------

const listPic = (nodes: LNode[], ptrs: LPtr[], pickable?: string[], h = 330, w = 900) =>
  ({ pick, reveal, wrong }: { pick?: (k: number) => void; reveal?: number; wrong?: number }) => {
    const f = { ...listFrame(nodes, ptrs), line: -1, say: '' };
    return <SceneStage f={f} width={w} height={h} pickable={pickable} onPick={pick} reveal={reveal} wrong={wrong} />;
  };

const chain = (vals: number[], addr0 = 0x1000): LNode[] =>
  vals.map((v, k) => ({ id: `n${v}`, data: String(v), next: k + 1 < vals.length ? `n${vals[k + 1]}` : null, col: k, addr: `0x${(addr0 + k * 16).toString(16)}` }));

/** Lesson 5: walking a list with p = p->next. */
export function traverseSteps(): GameStep[] {
  const vals = [12, 7, 30, 5];
  const nodes = chain(vals);
  const ids = nodes.map((n) => n.id);
  const out: GameStep[] = [];
  out.push({
    rows: [],
    view: listPic(nodes, [{ name: 'head', to: 'n12', fixed: 'left' }], ids),
    prompt: <><code>struct node *p = head;</code> Click the node p points to.</>,
    ask: { kind: 'cell', answer: 0 },
    why: 'p gets a copy of head: the address of the first node (12).',
    hint: 'Follow the head arrow.',
    code: 'struct node *p = head;',
  });
  for (let k = 0; k < 3; k++) {
    out.push({
      rows: [],
      view: listPic(nodes, [{ name: 'head', to: 'n12', fixed: 'left' }, { name: 'p', to: ids[k] }], ids),
      prompt: <><code>p = p-&gt;next;</code> Click where p lands.</>,
      ask: { kind: 'cell', answer: k + 1 },
      why: `p->next is the address stored in node ${vals[k]}'s next box: node ${vals[k + 1]}.`,
      hint: 'Follow the arrow that leaves p’s node from its next box.',
      code: 'p = p->next;',
    });
  }
  out.push({
    rows: [],
    view: listPic(nodes, [{ name: 'head', to: 'n12', fixed: 'left' }, { name: 'p', to: 'n5' }], ids),
    prompt: <>p is on the last node. After <code>p = p-&gt;next;</code> what is p?</>,
    ask: { kind: 'choice', options: ['NULL', 'head', 'the first node again'], answer: 'NULL' },
    why: 'The last node’s next is NULL, so p becomes NULL and while (p != NULL) stops.',
    code: 'p = p->next;',
  });
  out.push({
    rows: [],
    view: listPic(nodes, [{ name: 'head', to: 'n12', fixed: 'left' }, { name: 'p', to: null, col: 4 }], ids),
    prompt: <>While walking, which pointer must NEVER be moved, or the list is lost?</>,
    ask: { kind: 'choice', options: ['head', 'p', 'the last next'], answer: 'head' },
    why: 'head is the only way to find the list. Always walk with a copy (p, temp) and leave head alone.',
    code: 'struct node *p = head;   // walk with a copy',
  });
  return out;
}

/** Lesson 6: the safe order of pointer changes when inserting after a node. */
export function insertOrderSteps(): GameStep[] {
  const nodes = chain([10, 20, 30]);
  const nn: LNode = { id: 'nn', data: '25', next: '?', col: 1.5, row: 1, tone: 'new', addr: '0x1030' };
  const ptrs: LPtr[] = [
    { name: 'head', to: 'n10', fixed: 'left' },
    { name: 'temp', to: 'n20' },
    { name: 'newNode', to: 'nn', below: true },
  ];
  return [
    {
      rows: [],
      view: listPic([...nodes, nn], ptrs, undefined, 420),
      prompt: <>We want 10 → 20 → <b>25</b> → 30. temp is on 20. Which line must run FIRST?</>,
      ask: { kind: 'choice', options: ['newNode->next = temp->next;', 'temp->next = newNode;'], answer: 'newNode->next = temp->next;' },
      why: 'First let the new node hold on to the rest of the list (30). If we changed temp->next first, nobody would remember where 30 is.',
      hint: 'Which order keeps the address of 30 safe?',
      code: '// insert 25 after temp',
    },
    {
      rows: [],
      view: listPic([...nodes, { ...nn, next: 'n30', hot: ['next'] }], ptrs, undefined, 420),
      prompt: <>newNode-&gt;next now points to 30. What runs next?</>,
      ask: { kind: 'choice', options: ['temp->next = newNode;', 'head = newNode;', 'newNode->next = NULL;'], answer: 'temp->next = newNode;' },
      why: 'Now 20 can safely point to the new node: 10 → 20 → 25 → 30.',
      code: 'newNode->next = temp->next;',
    },
    {
      rows: [],
      view: listPic([...nodes.map((n) => (n.id === 'n20' ? { ...n, next: 'nn', hot: ['next' as const] } : n)), { ...nn, next: 'n30' }], ptrs, undefined, 420),
      prompt: <>How many arrows had to change to insert in the middle?</>,
      ask: { kind: 'choice', options: ['2', '1', 'every node after it'], answer: '2' },
      why: 'Only 2 pointers change, whatever the length of the list. No shifting like in an array: inserting (once you are at the spot) is O(1).',
      code: 'temp->next = newNode;',
    },
  ];
}

/** Lesson 7: delete a node by bypassing it. */
export function deleteSteps(): GameStep[] {
  const nodes = chain([10, 20, 30, 40]);
  const ids = nodes.map((n) => n.id);
  return [
    {
      rows: [],
      view: listPic(nodes, [{ name: 'head', to: 'n10', fixed: 'left' }, { name: 'prev', to: 'n20' }, { name: 'cur', to: 'n30' }], ids),
      prompt: <>We delete 30 (cur). <code>prev-&gt;next = cur-&gt;next;</code> Click the node prev-&gt;next will point to.</>,
      ask: { kind: 'cell', answer: 3 },
      why: 'cur->next is 40, so 20 now skips over 30 and points straight to 40.',
      hint: 'cur->next is the node after cur.',
      code: 'prev->next = cur->next;',
    },
    {
      rows: [],
      view: listPic(
        nodes.map((n) => (n.id === 'n20' ? { ...n, next: 'n40', hot: ['next' as const] } : n.id === 'n30' ? { ...n, row: 1, tone: 'lost' as const } : n)),
        [{ name: 'head', to: 'n10', fixed: 'left' }, { name: 'prev', to: 'n20' }, { name: 'cur', to: 'n30' }],
        undefined,
        400,
      ),
      prompt: <>30 is out of the chain. What must happen to it now?</>,
      ask: { kind: 'choice', options: ['free(cur);', 'cur = NULL; only', 'nothing'], answer: 'free(cur);' },
      why: 'The node still uses heap memory. free(cur) gives it back; otherwise it is a memory leak.',
      code: 'free(cur);',
    },
    {
      rows: [],
      view: listPic(chain([10, 20, 30]), [{ name: 'head', to: 'n10', fixed: 'left' }, { name: 'temp', to: 'n10' }], undefined),
      prompt: <>Deleting the FIRST node: after <code>temp = head;</code>, which line comes next?</>,
      ask: { kind: 'choice', options: ['head = head->next;', 'free(head);', 'head = NULL;'], answer: 'head = head->next;' },
      why: 'Move head to the second node first, then free(temp). Freeing head first would lose the rest of the list.',
      code: 'temp = head;',
    },
  ];
}

// ---------------------------------------------------------------------------
// Lesson 2: pointer arithmetic on an array
// ---------------------------------------------------------------------------

const arrPic = (vals: number[], p: number | null, pickable: boolean) =>
  ({ pick, reveal, wrong }: { pick?: (k: number) => void; reveal?: number; wrong?: number }) => {
    const boxes: SBox[] = vals.map((v, i) => ({ id: `a${i}`, x: 30 + i * 90, y: 60, w: 70, text: String(v), name: `a[${i}]`, addr: `0x${(0x100 + i * 4).toString(16)}` }));
    const arrows: SArrow[] = [];
    if (p !== null) {
      boxes.push({ id: 'p', x: 30 + p * 90, y: 170, w: 70, text: `0x${(0x100 + p * 4).toString(16)}`, name: 'p', tone: 'ptr' });
      arrows.push({ from: 'p', to: `a${p}` });
    }
    const f: SFrame = { boxes, arrows, line: -1, say: '' };
    return <SceneStage f={f} width={500} height={240} pickable={pickable ? vals.map((_, i) => `a${i}`) : undefined} onPick={pick} reveal={reveal} wrong={wrong} />;
  };

export function pointerArraySteps(): GameStep[] {
  const a = [5, 15, 25, 35, 45];
  return [
    { rows: [], view: arrPic(a, null, true), prompt: <><code>int *p = a + 1;</code> Click the box p points to.</>, ask: { kind: 'cell', answer: 1 }, why: 'a is the address of a[0]; a + 1 is one int further: a[1].', hint: 'a means &a[0].', code: 'int *p = a + 1;' },
    { rows: [], view: arrPic(a, 1, false), prompt: <>p holds 0x104. What address is <code>p + 2</code>?</>, ask: { kind: 'choice', options: ['0x10c', '0x106', '0x108'], answer: '0x10c' }, why: 'p + 2 moves 2 ints = 2 × 4 bytes: 0x104 + 8 = 0x10c, which is a[3].', hint: 'Each int is 4 bytes.', code: 'p + 2' },
    { rows: [], view: arrPic(a, 1, false), prompt: <>What is <code>*(p + 2)</code>?</>, ask: { kind: 'choice', options: ['35', '25', '17'], answer: '35' }, why: 'p + 2 points to a[3] = 35. (Not *p + 2, which would be 15 + 2 = 17!)', code: 'printf("%d", *(p + 2));' },
    { rows: [], view: arrPic(a, 1, true), prompt: <><code>p++; p++;</code> Click where p is now.</>, ask: { kind: 'cell', answer: 3 }, why: 'Each p++ moves one int forward: a[1] → a[2] → a[3].', code: 'p++; p++;' },
    { rows: [], view: arrPic(a, 3, false), prompt: <><code>a[i]</code> is exactly the same as…</>, ask: { kind: 'choice', options: ['*(a + i)', '*a + i', '&a + i'], answer: '*(a + i)' }, why: 'C turns a[i] into *(a + i): start at a, move i boxes, look inside.', code: 'a[i] == *(a + i)' },
    { rows: [], view: arrPic(a, 3, false), prompt: <>p points to a[3]. What is <code>p - a</code>?</>, ask: { kind: 'choice', options: ['3', '12', '0x10c'], answer: '3' }, why: 'Subtracting two pointers gives the number of BOXES between them, not bytes: 3.', code: 'printf("%ld", p - a);' },
  ];
}

// ---------------------------------------------------------------------------
// Lesson 3: structs
// ---------------------------------------------------------------------------

const structPic = (roll: string, marks: string, withP: boolean) => {
  const boxes: SBox[] = [
    { id: 's.roll', x: 60, y: 70, w: 70, text: roll, name: 'roll' },
    { id: 's.marks', x: 160, y: 70, w: 70, text: marks, name: 'marks' },
  ];
  const arrows: SArrow[] = [];
  if (withP) {
    boxes.push({ id: 'p', x: 340, y: 70, w: 72, text: '0x100', name: 'p', tone: 'ptr' });
    arrows.push({ from: 'p', to: 's' });
  }
  const f: SFrame = { boxes, arrows, groups: [{ id: 's', x: 40, y: 30, w: 210, h: 110, title: 'struct student s', tone: 'struct', addr: '0x100' }], line: -1, say: '' };
  return () => <SceneStage f={f} width={460} height={170} />;
};

export function structSteps(): GameStep[] {
  return [
    { rows: [], view: structPic('7', '80', false), prompt: <>How do you set the marks of <b>s</b> to 95?</>, ask: { kind: 'choice', options: ['s.marks = 95;', 's->marks = 95;', 'marks = 95;'], answer: 's.marks = 95;' }, why: 's is a struct variable, so use the dot.', code: 'struct student s;' },
    { rows: [], view: structPic('7', '95', true), prompt: <>p = &amp;s. Which one reads the roll through p?</>, ask: { kind: 'choice', options: ['p->roll', 'p.roll', '*p.roll'], answer: 'p->roll' }, why: 'p is a pointer to a struct: use -> (or (*p).roll). *p.roll is wrong because . binds before *.', code: 'struct student *p = &s;' },
    { rows: [], view: structPic('7', '95', true), prompt: <><code>p-&gt;marks += 5;</code> What is s.marks now?</>, ask: { kind: 'choice', options: ['100', '95', '5'], answer: '100' }, why: 'p points to s, so p->marks IS s.marks: 95 + 5 = 100.', code: 'p->marks += 5;' },
    { rows: [], view: structPic('7', '100', false), prompt: <><code>struct student t = s; t.marks = 0;</code> What is s.marks?</>, ask: { kind: 'choice', options: ['100', '0'], answer: '100' }, why: 'Assigning a struct COPIES every field. t is a separate box; changing it does not touch s.', code: 'struct student t = s;' },
    { rows: [], view: structPic('7', '100', false), prompt: <>A function must change a student’s marks. Which parameter should it take?</>, ask: { kind: 'choice', options: ['struct student *s', 'struct student s'], answer: 'struct student *s' }, why: 'With a pointer the function changes the original. A struct parameter is only a copy (and copying big structs is slow).', code: 'void addBonus(struct student *s)' },
  ];
}

// ---------------------------------------------------------------------------
// Lesson 4: malloc and free
// ---------------------------------------------------------------------------

const heapPic = (state: 'none' | 'alloc' | 'freed') => {
  const boxes: SBox[] = [{ id: 'p', x: 50, y: 90, w: 76, text: state === 'none' ? '?' : '0x1000', name: 'p (int *)', tone: state === 'none' ? 'garbage' : state === 'freed' ? 'bad' : 'ptr' }];
  const arrows: SArrow[] = [];
  const groups: SGroup[] = [
    { id: 'st', x: 20, y: 30, w: 150, h: 150, title: 'STACK', tone: 'stack' },
    { id: 'hp', x: 230, y: 30, w: 250, h: 150, title: 'HEAP', tone: 'heap' },
  ];
  if (state !== 'none') {
    groups.push({ id: 'blk', x: 260, y: 75, w: 190, h: 70, title: state === 'freed' ? 'freed' : '20 bytes', tone: state === 'freed' ? 'freed' : 'node' });
    arrows.push({ from: 'p', to: 'blk', tone: state === 'freed' ? 'dangling' : 'normal' });
  }
  const f: SFrame = { boxes, arrows, groups, line: -1, say: '' };
  return () => <SceneStage f={f} width={500} height={200} />;
};

export function heapSteps(): GameStep[] {
  return [
    { rows: [], view: heapPic('none'), prompt: <>You need room for 5 ints. Which call asks for the right size?</>, ask: { kind: 'choice', options: ['malloc(5 * sizeof(int))', 'malloc(5)', 'malloc(sizeof(5))'], answer: 'malloc(5 * sizeof(int))' }, why: 'malloc counts BYTES: 5 ints × 4 bytes = 20 bytes. malloc(5) gives only 5 bytes.', code: 'int *p = malloc(5 * sizeof(int));' },
    { rows: [], view: heapPic('alloc'), prompt: <>What does malloc give back?</>, ask: { kind: 'choice', options: ['The address of the new block', 'The value 0', 'A copy of the array'], answer: 'The address of the new block' }, why: 'malloc returns the starting address on the heap (or NULL if there is no memory).', code: 'p = malloc(…);' },
    { rows: [], view: heapPic('alloc'), prompt: <>What should you check right after malloc?</>, ask: { kind: 'choice', options: ['if (p == NULL)', 'if (p == 0x1000)', 'nothing'], answer: 'if (p == NULL)' }, why: 'If the system has no memory, malloc returns NULL. Using a NULL pointer crashes.', code: 'if (p == NULL) { printf("No memory"); return 1; }' },
    { rows: [], view: heapPic('alloc'), prompt: <>The function that called malloc returns. Does the heap block disappear too?</>, ask: { kind: 'choice', options: ['No, it stays until free()', 'Yes, like local variables'], answer: 'No, it stays until free()' }, why: 'Heap memory lives until YOU free it. That is why malloc lets a function create something that outlives it (like list nodes).', code: 'return p;' },
    { rows: [], view: heapPic('freed'), prompt: <>After <code>free(p);</code> what does p hold?</>, ask: { kind: 'choice', options: ['The same old address (dangling)', 'NULL automatically', '0'], answer: 'The same old address (dangling)' }, why: 'free does not change p. It still holds 0x1000, but that memory is no longer yours. Set p = NULL yourself.', code: 'free(p);' },
  ];
}

/** Lesson 8: stack and queue made of nodes. */
export function listStackQueueSteps(): GameStep[] {
  const st = chain([30, 20, 10]);
  const ids = st.map((n) => n.id);
  return [
    { rows: [], view: listPic(st, [{ name: 'top', to: 'n30', fixed: 'left' }], ids), prompt: <>Stack (top first). <code>pop()</code> removes which node? Click it.</>, ask: { kind: 'cell', answer: 0 }, why: 'A stack takes from the top: 30, the last one pushed.', hint: 'Follow top.', code: 'pop();' },
    { rows: [], view: listPic(st, [{ name: 'top', to: 'n30', fixed: 'left' }], undefined), prompt: <><code>push(40)</code>: the new node's next must point to…</>, ask: { kind: 'choice', options: ['the old top (30)', 'NULL', 'the bottom (10)'], answer: 'the old top (30)' }, why: 'n->next = top; then top = n. The new node goes in front of the old top.', code: 'n->next = top;  top = n;' },
    { rows: [], view: listPic(chain([10, 20, 30]), [{ name: 'front', to: 'n10', fixed: 'left' }, { name: 'rear', to: 'n30' }], ['n10', 'n20', 'n30']), prompt: <>Queue. <code>dequeue()</code> removes which node? Click it.</>, ask: { kind: 'cell', answer: 0 }, why: 'A queue serves the oldest first: the node at front (10).', hint: 'Follow front.', code: 'dequeue();' },
    { rows: [], view: listPic(chain([10, 20, 30]), [{ name: 'front', to: 'n10', fixed: 'left' }, { name: 'rear', to: 'n30' }], undefined), prompt: <><code>enqueue(40)</code>: which pointer changes FIRST?</>, ask: { kind: 'choice', options: ['rear->next = n', 'front = n', 'rear = NULL'], answer: 'rear->next = n' }, why: 'Link the old last node to the new node, then move rear to it. front does not change.', code: 'rear->next = n;  rear = n;' },
    { rows: [], view: listPic(chain([10, 20, 30]), [{ name: 'front', to: 'n10', fixed: 'left' }, { name: 'rear', to: 'n30' }], undefined), prompt: <>Why is a linked-list queue better than an array queue?</>, ask: { kind: 'choice', options: ['It never gets "full" and needs no %', 'It is always faster to print', 'It uses less memory per item'], answer: 'It never gets "full" and needs no %' }, why: 'Nodes are made on demand with malloc. (Each node does need extra memory for its next pointer.)', code: '' },
  ];
}
