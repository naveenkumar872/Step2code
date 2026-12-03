import type { GameStep } from './DsaGames';
import { listFrame, SceneStage, type LNode, type LPtr } from './MemScene';
import { chain, setNode } from './listSteps';

// ===========================================================================
// "Be the algorithm" games for Module 10 (linked lists, deeper).
// The student makes each move: pick the next line, or click the node a pointer moves to.
// ===========================================================================

/** A list picture for a game step. pickable = node ids the student may click (answer = index in this list). */
const listPic = (nodes: LNode[], ptrs: LPtr[], pickable?: string[], h = 330, w = 1000) =>
  ({ pick, reveal, wrong }: { pick?: (k: number) => void; reveal?: number; wrong?: number }) => {
    const f = { ...listFrame(nodes, ptrs), line: -1, say: '' };
    // arrows that jump back over nodes go round underneath
    const col = new Map(nodes.map((n) => [n.id, n]));
    f.arrows = (f.arrows ?? []).map((a) => {
      const from = col.get(a.from.split('.')[0]);
      const to = col.get(a.to);
      return from && to && a.from.endsWith('.next') && (from.row ?? 0) === (to.row ?? 0) && from.col - to.col >= 2 ? { ...a, via: 'bottom' as const } : a;
    });
    return (
      <div className="game-pic-scroll">
        <SceneStage f={f} width={w} height={h} pickable={pickable} onPick={pick} reveal={reveal} wrong={wrong} />
      </div>
    );
  };

// ---------------------------------------------------------------------------
// Lesson 1: reverse. The middle of the work: 10 is already reversed, cur is at 20.
// ---------------------------------------------------------------------------

export function reverseGameSteps(): GameStep[] {
  const base = setNode(chain([10, 20, 30, 40]), 'n10', { next: null });
  const ids = base.map((n) => n.id);
  const head: LPtr = { name: 'head', to: 'n10', fixed: 'left' };
  const prev = (to: string | null): LPtr => ({ name: 'prev', to, below: true, col: 0 });
  return [
    {
      rows: [],
      view: listPic(base, [head, prev('n10'), { name: 'cur', to: 'n20' }], undefined, 300),
      prompt: <>10 is already reversed (it points to NULL). cur is on 20. Which line must run FIRST?</>,
      ask: { kind: 'choice', options: ['next = cur->next;', 'cur->next = prev;', 'prev = cur;'], answer: 'next = cur->next;' },
      why: 'Save the rest of the list first. If cur->next changed first, the address of 30 would be lost.',
      hint: 'Which line keeps the address of 30 safe?',
      code: '// inside while (cur != NULL)',
    },
    {
      rows: [],
      view: listPic(setNode(base, 'n20', { hot: ['next'] }), [head, prev('n10'), { name: 'cur', to: 'n20' }, { name: 'next', to: 'n30' }], ids, 300),
      prompt: <>next holds 30. Now <code>cur-&gt;next = prev;</code> Click the node 20 will point to.</>,
      ask: { kind: 'cell', answer: 0 },
      why: 'prev is 10, so 20 now points back to 10. The reversed part is 20 → 10.',
      hint: 'prev is the node just behind cur.',
      code: 'next = cur->next;',
    },
    {
      rows: [],
      view: listPic(setNode(base, 'n20', { next: 'n10', hot: ['next'] }), [head, prev('n10'), { name: 'cur', to: 'n20' }, { name: 'next', to: 'n30' }], undefined, 300),
      prompt: <>20 points back to 10. What runs next?</>,
      ask: { kind: 'choice', options: ['prev = cur;', 'cur = next;', 'head = cur;'], answer: 'prev = cur;' },
      why: 'prev moves up to 20 first. If cur moved first, we would lose the way back to 20.',
      hint: 'Move the pointer that is behind before the one in front.',
      code: 'cur->next = prev;',
    },
    {
      rows: [],
      view: listPic(setNode(base, 'n20', { next: 'n10' }), [head, { name: 'prev', to: 'n20', below: true }, { name: 'cur', to: 'n20' }, { name: 'next', to: 'n30' }], ids, 300),
      prompt: <>prev is on 20. Now <code>cur = next;</code> Click the node cur moves to.</>,
      ask: { kind: 'cell', answer: 2 },
      why: 'next was 30, so cur moves to 30. The loop goes round again: save, turn, step, step.',
      hint: 'cur takes the value that was saved in next.',
      code: 'prev = cur;',
    },
    {
      rows: [],
      view: listPic(
        [40, 30, 20, 10].map((v, k, a) => ({ id: `n${v}`, data: String(v), next: k + 1 < a.length ? `n${a[k + 1]}` : null, col: k })),
        [{ name: 'prev', to: 'n40', below: true }, { name: 'cur', to: null, col: 4 }, { name: 'head', to: 'n10' }],
        undefined,
        300,
      ),
      prompt: <>The loop has finished: cur is NULL. Which pointer must the function return?</>,
      ask: { kind: 'choice', options: ['prev', 'head', 'cur'], answer: 'prev' },
      why: 'prev is on 40, the new first node. head still points to 10, which is now the LAST node, and cur is NULL.',
      code: 'cur = next;   // … loop ends',
    },
  ];
}

// ---------------------------------------------------------------------------
// Lesson 2: fast and slow
// ---------------------------------------------------------------------------

export function fastSlowGameSteps(): GameStep[] {
  const ns = chain([10, 20, 30, 40, 50, 60, 70]);
  const ids = ns.map((n) => n.id);
  const head: LPtr = { name: 'head', to: 'n10', fixed: 'left' };
  const P = (s: string, f: string): LPtr[] => [head, { name: 'slow', to: s, below: true }, { name: 'fast', to: f }];
  const W = 1500;
  return [
    {
      rows: [],
      view: listPic(ns, P('n10', 'n10'), ids, 300, W),
      prompt: <>Seven nodes. Both start at 10. After ONE round, click where <b>fast</b> is.</>,
      ask: { kind: 'cell', answer: 2 },
      why: 'fast = fast->next->next: two steps, 10 → 20 → 30.',
      hint: 'fast takes 2 steps per round.',
      code: 'slow = slow->next; fast = fast->next->next;',
    },
    {
      rows: [],
      view: listPic(ns, P('n20', 'n30'), ids, 300, W),
      prompt: <>slow is on 20, fast on 30. After the NEXT round, click where <b>slow</b> is.</>,
      ask: { kind: 'cell', answer: 2 },
      why: 'slow takes 1 step: 20 → 30. (fast goes 30 → 50.)',
      hint: 'slow takes 1 step per round.',
      code: 'slow = slow->next;',
    },
    {
      rows: [],
      view: listPic(ns, P('n30', 'n50'), undefined, 300, W),
      prompt: <>slow on 30, fast on 50. fast-&gt;next is 60, not NULL. Does the loop run again?</>,
      ask: { kind: 'choice', options: ['Yes', 'No'], answer: 'Yes' },
      why: 'Both fast and fast->next are not NULL, so the loop runs: slow → 40, fast → 70.',
      code: 'while (fast != NULL && fast->next != NULL)',
    },
    {
      rows: [],
      view: listPic(setNode(ns, 'n70', { hot: ['next'] }), P('n40', 'n70'), ids, 300, W),
      prompt: <>fast is on 70 and its next is NULL, so the loop stops. Click the <b>middle</b> node that is returned.</>,
      ask: { kind: 'cell', answer: 3 },
      why: 'slow is on 40, the 4th of 7 nodes: the middle. fast walked the whole list while slow walked half.',
      hint: 'The function returns slow.',
      code: 'return slow;',
    },
    {
      rows: [],
      view: listPic(setNode(chain([10, 20, 30, 40, 50]), 'n50', { next: 'n20' }), [head, { name: 'slow', to: 'n40', below: true }, { name: 'fast', to: 'n40' }], undefined, 330, 1100),
      prompt: <>Another list: 50 points back to 20. slow and fast are both on 40. What does hasCycle return?</>,
      ask: { kind: 'choice', options: ['1 (a loop)', '0 (no loop)'], answer: '1 (a loop)' },
      why: 'slow == fast can only happen when fast has gone round a loop and caught up. Without a loop, fast would reach NULL first.',
      code: 'if (slow == fast) return 1;',
    },
  ];
}

// ---------------------------------------------------------------------------
// Lesson 3: merge
// ---------------------------------------------------------------------------

export function mergeGameSteps(): GameStep[] {
  const A = chain([5, 9, 12], { firstCol: 1, row: 0 });
  const B = chain([3, 7, 15], { firstCol: 1, row: 1 });
  const dummy: LNode = { id: 'dm', data: '–', next: null, col: 0, row: 0, tone: 'new', addr: 'dummy' };
  const nodes = (links: Record<string, string>) => [dummy, ...A, ...B].map((n) => (links[n.id] ? { ...n, next: links[n.id], hot: ['next' as const] } : n));
  const P = (a: string | null, b: string | null, tail: string): LPtr[] => [
    { name: 'a', to: a, col: a ? undefined : 4 },
    { name: 'b', to: b, below: true, col: b ? undefined : 4 },
    { name: 'tail', to: tail, below: ['dm', 'n3', 'n7', 'n15'].includes(tail) ? true : undefined },
  ];
  const all = ['n5', 'n9', 'n12', 'n3', 'n7', 'n15'];
  return [
    {
      rows: [],
      view: listPic(nodes({}), P('n5', 'n3', 'dm'), all, 420),
      prompt: <>a = 5 → 9 → 12, b = 3 → 7 → 15. tail is on dummy. Click the node that is linked FIRST.</>,
      ask: { kind: 'cell', answer: 3 },
      why: '3 < 5, so 3 (from b) is the smallest: tail->next = b; b moves to 7.',
      hint: 'Compare the first node of a with the first node of b.',
      code: 'if (a->data <= b->data) … else …',
    },
    {
      rows: [],
      view: listPic(nodes({ dm: 'n3' }), P('n5', 'n7', 'n3'), all, 420),
      prompt: <>Now a is on 5 and b is on 7. tail is on 3. Click the node linked next.</>,
      ask: { kind: 'cell', answer: 0 },
      why: '5 < 7, so 3 now points to 5 and a moves to 9.',
      hint: 'The smaller of 5 and 7.',
      code: 'tail->next = b; b = b->next; tail = tail->next;',
    },
    {
      rows: [],
      view: listPic(nodes({ dm: 'n3', n3: 'n5' }), P('n9', 'n7', 'n5'), undefined, 420),
      prompt: <>a on 9, b on 7. Which line runs?</>,
      ask: { kind: 'choice', options: ['tail->next = b;  b = b->next;', 'tail->next = a;  a = a->next;'], answer: 'tail->next = b;  b = b->next;' },
      why: '7 < 9, so take from b.',
      code: 'tail = tail->next;',
    },
    {
      rows: [],
      view: listPic(nodes({ dm: 'n3', n3: 'n5', n5: 'n7', n7: 'n9', n9: 'n12' }), P(null, 'n15', 'n12'), undefined, 420),
      prompt: <>Later: a is NULL (used up), b is on 15, tail on 12. What is the last line before return?</>,
      ask: { kind: 'choice', options: ['tail->next = b;', 'a loop that copies b', 'tail->next = NULL;'], answer: 'tail->next = b;' },
      why: 'One pointer change glues the whole rest of b (15) onto the answer.',
      code: '// the while loop has ended',
    },
    {
      rows: [],
      view: listPic([3, 5, 7, 9, 12, 15].map((v, k, arr) => ({ id: `n${v}`, data: String(v), next: k + 1 < arr.length ? `n${arr[k + 1]}` : null, col: k })), [{ name: 'dummy.next', to: 'n3', fixed: 'left' }], undefined, 260, 1300),
      prompt: <>The answer is 3 → 5 → 7 → 9 → 12 → 15. What does merge return?</>,
      ask: { kind: 'choice', options: ['dummy.next', '&dummy', 'tail'], answer: 'dummy.next' },
      why: 'dummy is only a helper. The real first node (3) hangs off dummy.next.',
      code: 'tail->next = (a != NULL) ? a : b;',
    },
  ];
}

// ---------------------------------------------------------------------------
// Lesson 4: circular
// ---------------------------------------------------------------------------

export function circularGameSteps(): GameStep[] {
  const ring = chain([10, 20, 30, 40], { circular: true });
  const ids = ring.map((n) => n.id);
  const head: LPtr = { name: 'head', to: 'n10', fixed: 'left' };
  return [
    {
      rows: [],
      view: listPic(ring, [head, { name: 'p', to: 'n30' }], ids, 330),
      prompt: <>A circular list. p is on 30. After <code>p = p-&gt;next;</code> twice, click where p is.</>,
      ask: { kind: 'cell', answer: 0 },
      why: '30 → 40 → back to 10. In a ring you can keep walking forever.',
      hint: 'The last node points back to the first.',
      code: 'p = p->next;  p = p->next;',
    },
    {
      rows: [],
      view: listPic(ring, [head, { name: 'p', to: 'n10' }], undefined, 330),
      prompt: <>We print with a do-while. p is back on 10 after printing 10 20 30 40. Does the loop run again?</>,
      ask: { kind: 'choice', options: ['No: p == head, stop', 'Yes: p is not NULL'], answer: 'No: p == head, stop' },
      why: 'The stopping rule for a ring is "back at head", not "NULL": every node printed exactly once.',
      code: '} while (p != head);',
    },
    {
      rows: [],
      view: listPic([...ring, { id: 'n50', data: '50', next: '?', col: 3, row: 1, tone: 'new' }], [{ name: 'tail', to: 'n40' }, { name: 'n', to: 'n50', below: true }], undefined, 420),
      prompt: <>Insert 50 at the end. tail is the last node (40). Which line FIRST?</>,
      ask: { kind: 'choice', options: ['n->next = tail->next;', 'tail->next = n;', 'tail = n;'], answer: 'n->next = tail->next;' },
      why: 'First n holds on to the first node (10, which is tail->next). Changing tail->next first would lose the way to 10.',
      hint: 'Which line keeps the address of the first node safe?',
      code: '// insert at the end of a circular list',
    },
    {
      rows: [],
      view: listPic([...ring, { id: 'n50', data: '50', next: 'n10', col: 3, row: 1, tone: 'new', hot: ['next'] }], [{ name: 'tail', to: 'n40' }, { name: 'n', to: 'n50', below: true }], [...ids, 'n50'], 420),
      prompt: <>n points to 10. Now <code>tail-&gt;next = n;</code> Click the node 40 will point to.</>,
      ask: { kind: 'cell', answer: 4 },
      why: '40 now points to the new node 50, and 50 points to 10: the ring is 10 → 20 → 30 → 40 → 50 → 10.',
      hint: 'n is the new node.',
      code: 'n->next = tail->next;',
    },
    {
      rows: [],
      view: listPic(chain([10, 20, 30, 40, 50], { circular: true }), [{ name: 'tail', to: 'n40' }], undefined, 330, 1100),
      prompt: <>Last step of insert at the end?</>,
      ask: { kind: 'choice', options: ['tail = n;  (return n)', 'head = n;', 'nothing'], answer: 'tail = n;  (return n)' },
      why: '50 is the new last node, so tail must move to it. Insert was O(1): no walking.',
      code: 'tail->next = n;',
    },
  ];
}

// ---------------------------------------------------------------------------
// Lesson 5: remove the n-th from the end, palindrome
// ---------------------------------------------------------------------------

export function interviewGameSteps(): GameStep[] {
  const ns = chain([10, 20, 30, 40, 50, 60]);
  const ids = ns.map((n) => n.id);
  const head: LPtr = { name: 'head', to: 'n10', fixed: 'left' };
  const W = 1300;
  return [
    {
      rows: [],
      view: listPic(ns, [head, { name: 'fast', to: 'n10' }, { name: 'slow', to: 'n10', below: true }], ids, 300, W),
      prompt: <>Remove the <b>3rd</b> node from the end. fast first moves n = 3 steps. Click where fast is then.</>,
      ask: { kind: 'cell', answer: 3 },
      why: '3 steps: 10 → 20 → 30 → 40. Now the gap between slow and fast is 3.',
      hint: 'Count 3 arrows from 10.',
      code: 'for (int i = 0; i < n; i++) fast = fast->next;',
    },
    {
      rows: [],
      view: listPic(ns, [head, { name: 'fast', to: 'n40' }, { name: 'slow', to: 'n10', below: true }], ids, 300, W),
      prompt: <>Both now move together until fast is the LAST node (60). Click where slow stops.</>,
      ask: { kind: 'cell', answer: 2 },
      why: 'fast moves 40 → 50 → 60 (2 steps), so slow moves 10 → 20 → 30. slow is right BEFORE the node to remove (40).',
      hint: 'The gap of 3 stays the same while they walk.',
      code: 'while (fast->next != NULL) { fast = fast->next; slow = slow->next; }',
    },
    {
      rows: [],
      view: listPic(setNode(ns, 'n40', { tone: 'lost' }), [head, { name: 'slow', to: 'n30', below: true }, { name: 'gone', to: 'n40' }], undefined, 300, W),
      prompt: <>gone = slow-&gt;next is 40. Which line takes 40 out of the list?</>,
      ask: { kind: 'choice', options: ['slow->next = gone->next;', 'gone->next = NULL;', 'slow = gone;'], answer: 'slow->next = gone->next;' },
      why: '30 now skips over 40 and points straight to 50. Then free(gone).',
      code: 'struct node *gone = slow->next;',
    },
    {
      rows: [],
      view: listPic(chain([1, 2, 3, 3, 2, 1], { ids: ['a', 'b', 'c', 'd', 'e', 'f'] }), [{ name: 'head', to: 'a', fixed: 'left' }], undefined, 260, W),
      prompt: <>Palindrome check on 1 2 3 3 2 1. After finding the middle, what do we do with the SECOND half?</>,
      ask: { kind: 'choice', options: ['Reverse it', 'Sort it', 'Delete it'], answer: 'Reverse it' },
      why: 'Reversing 3 → 2 → 1 into 1 → 2 → 3 lets us walk it from the end, side by side with the first half.',
      code: 'struct node *second = reverse(slow->next);',
    },
    {
      rows: [],
      view: listPic(chain([1, 2, 3, 4, 2, 1], { ids: ['a', 'b', 'c', 'd', 'e', 'f'] }), [{ name: 'head', to: 'a', fixed: 'left' }], undefined, 260, W),
      prompt: <>Is 1 2 3 4 2 1 a palindrome?</>,
      ask: { kind: 'choice', options: ['No', 'Yes'], answer: 'No' },
      why: '1=1 and 2=2 match, but 3 and 4 do not: return 0 at the first mismatch.',
      code: 'if (p1->data != p2->data) return 0;',
    },
  ];
}
