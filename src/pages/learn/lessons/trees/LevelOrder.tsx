import { Callout, Quiz, Section } from '@/components/learn/LessonKit';
import { withScenes } from '@/components/learn/StoryScene';
import { levelStory } from './treeStories';
import { CheatSheet, Doubts, FillBlanks, Formula, StoryMode, type StoryPanel } from '@/components/learn/EasyKit';
import { BugHunt, FlashCards, PredictOutput, type Bug, type Flashcard, type PredictLevel } from '@/components/learn/ExtraKit';
import { AlgoGame, ComplexityCard } from '@/components/learn/DsaGames';
import { CodeLab } from '@/components/learn/CodeLab';
import { MemRunner } from '@/components/learn/MemRunner';
import { MemTrace } from '@/components/learn/MemTrace';
import { DsaStepper, type DStep } from '@/components/learn/DsaFlow';
import { levelGameSteps } from '@/components/learn/TreeGames';
import { bst, layout, treePic, treeStep } from '@/components/learn/treeSteps';
import type { SBox, SText, Tone } from '@/components/learn/MemScene';
import { bstMain, prelude } from './treeC';
import type { LessonContentProps } from '../../LessonPage';

const STORY: StoryPanel[] = [
  { mood: 'talk', title: 'Floor by floor', text: <>Imagine visiting a building <b>floor by floor</b>, left to right on each floor, instead of running down one staircase to the bottom. That is <b>level order</b> (also called breadth-first search, BFS).</> },
  { mood: 'think', title: 'Recursion goes deep', text: <>Pre/in/post order dive down one branch before coming back. Level order is different: first the root, then ALL of level 1, then ALL of level 2…</> },
  { mood: 'work', title: 'A queue keeps the order', text: <>Use a <b>queue</b> (Module 8): first in, first out. Put the root in. Then repeat: take the front node out, print it, and put its children at the back.</> },
  { mood: 'happy', title: 'Why it works', text: <>Children are added AFTER everything already waiting, so all nodes of one level come out before any node of the next level.</> },
  { mood: 'think', title: 'Our queue', text: <>A simple array of node pointers with two indexes: <code>front</code> (next to take out) and <code>rear</code> (next free slot). Empty when front == rear.</> },
  { mood: 'celebrate', title: 'Where BFS is used', text: <>Printing a tree level by level, finding the shortest path in a maze or a graph (Module 14), and "minimum depth of a tree" are all BFS.</> },
];

const CODE = [
  'void levelOrder(struct node *root) {',
  '    struct node *q[100];          // the queue: an array of node pointers',
  '    int front = 0, rear = 0;',
  '    if (root == NULL) return;',
  '    q[rear++] = root;             // start with the root',
  '    while (front < rear) {        // while the queue is not empty',
  '        struct node *cur = q[front++];        // take the front node out',
  '        printf("%d ", cur->data);',
  '        if (cur->left != NULL) q[rear++] = cur->left;    // children go',
  '        if (cur->right != NULL) q[rear++] = cur->right;  // to the back',
  '    }',
  '}',
];

function levelSteps(): DStep[] {
  const { tree, root } = bst([50, 30, 70, 20, 40, 60, 80]);
  const { pos, depth } = layout(tree, root);
  const qy = 70 + depth * 86 + 42 + 120; // below the printed row
  const q: string[] = [];
  let front = 0;
  const printed: number[] = [];
  const done = new Set<string>();
  const pic = (cur: string | null, newIds: string[] = []) => {
    const base = treePic(tree, root, { hot: cur ? [cur] : [], tone: Object.fromEntries([...done].map((d) => [d, 'good' as Tone])), visit: [...printed], visitLabel: 'printed:' });
    const boxes: SBox[] = q.map((id, i) => ({ id: `q.${i}`, x: 20 + i * 56, y: qy, w: 50, h: 36, text: String(tree[id].v), tone: i < front ? 'ghost' : newIds.includes(id) ? 'new' : 'val', name: i === front ? 'front' : undefined, hot: newIds.includes(id) }));
    const texts: SText[] = [{ id: 'ql', x: 20, y: qy - 40, text: 'queue (front → rear):', tone: 'muted' }];
    if (!q.length) boxes.push({ id: 'q.empty', x: 20, y: qy, w: 50, h: 36, text: '', tone: 'ghost' });
    void pos;
    return { ...base, boxes: [...base.boxes, ...boxes], texts: [...base.texts, ...texts] };
  };
  const S: DStep[] = [];
  S.push(treeStep('Level order of this tree', pic(null), 3, <>Print the nodes level by level: 50, then 30 70, then 20 40 60 80. A queue (bottom) keeps them in the right order.</>, { kind: 'problem' }));
  q.push(root);
  S.push(treeStep('Put the root in the queue', pic(null, [root]), 4, <><b>q[rear++] = root</b>: the queue holds just 50.</>, { mood: 'work' }));
  while (front < q.length) {
    const id = q[front++];
    const n = tree[id];
    printed.push(Number(n.v));
    done.add(id);
    const kids = [n.l, n.r].filter(Boolean) as string[];
    S.push(
      treeStep(`Take out ${n.v} and print it`, pic(id), 7, <><b>cur = q[front++]</b> takes {n.v} from the front, and it is printed.</>, {
        mood: 'work',
        out: printed.join(' '),
        ask: n.v === 30 ? { q: <>30 was taken out. Its children 20 and 40 will join the queue behind 70. Which node is printed next?</>, options: ['70', '20', '40'], answer: 0, explain: <>70: it has been waiting at the front since 50 was printed.</> } : undefined,
      }),
    );
    if (kids.length) {
      q.push(...kids);
      S.push(treeStep(`Add ${kids.map((k) => tree[k].v).join(' and ')} at the back`, pic(id, kids), 9, <>{n.v}'s children join the <b>back</b> of the queue, behind every node that is already waiting.</>, { kind: 'rewrite', mood: 'happy' }));
    }
  }
  S.push(treeStep('The queue is empty: done', pic(null), 5, <><b>front == rear</b>: nothing is waiting. Printed: <b>{printed.join(' ')}</b>, level by level.</>, { kind: 'done', mood: 'celebrate', out: printed.join(' ') }));
  return S;
}

const PROG = [
  ...prelude({ insert: true }),
  'void levelOrder(struct node *root) {',
  '    struct node *q[100];',
  '    int front = 0, rear = 0;',
  '    q[rear++] = root;',
  '    while (front < rear) {',
  '        struct node *cur = q[front++];',
  '        printf("%d ", cur->data);',
  '        if (cur->left != NULL) q[rear++] = cur->left;',
  '        if (cur->right != NULL) q[rear++] = cur->right;',
  '    }',
  '}',
  '',
  ...bstMain([50, 30, 70, 20, 40], ['levelOrder(root);']),
];

const LAB = {
  prelude: prelude({ insert: true }),
  starter: ['void levelOrder(struct node *root) {', '    // print the nodes level by level, left to right', '    // use an array of node pointers as a queue', '}'],
  sampleMain: bstMain([50, 30, 70, 20, 40, 60, 80], ['levelOrder(root);']),
  tests: [
    { name: 'full 7-node tree', main: bstMain([50, 30, 70, 20, 40, 60, 80], ['levelOrder(root);']), expect: '50 30 70 20 40 60 80' },
    { name: 'uneven tree', main: bstMain([8, 3, 10, 1, 6, 14], ['levelOrder(root);']), expect: '8 3 10 1 6 14' },
    { name: 'a straight line', main: bstMain([1, 2, 3], ['levelOrder(root);']), expect: '1 2 3', hidden: true },
    { name: 'empty tree', main: bstMain([], ['levelOrder(root);']), expect: '', hidden: true },
  ],
  hints: ['struct node *q[100]; int front = 0, rear = 0;  If root is NULL, return.', 'q[rear++] = root; then while (front < rear) { struct node *cur = q[front++]; print cur->data; }', 'Inside the loop, add cur->left and then cur->right to q[rear++] if they are not NULL.'],
  solution: CODE.map((l) => l.replace(/\s+\/\/.*$/, '')),
};

const PREDICT: PredictLevel[] = [
  { code: ['// tree: 2 (1, 3)', 'levelOrder(root);'], output: '2 1 3', explain: 'Root, then level 1 left to right.' },
  { code: ['// BST of 5, 3, 8, 4', 'levelOrder(root);'], output: '5 3 8 4', explain: '5 | 3 8 | 4.' },
  { code: ['// full tree, 3 levels', '// at most how many nodes are in the queue at once?'], output: '4', explain: 'The whole bottom level (4 leaves) can be waiting together.' },
  { code: ['// BST of 1, 2, 3, 4', 'levelOrder(root);'], output: '1 2 3 4', explain: 'A straight line: one node per level.' },
];

const BUGS: Bug[] = [
  {
    code: ['struct node *cur = q[rear - 1];', 'rear--;'],
    question: 'The nodes come out in a strange, deep-first order. Why?',
    options: ['Taking from the rear makes it a STACK: take from the front (q[front++])', 'q is too small', 'Use recursion', 'Nothing wrong'],
    answer: 0,
    fix: ['struct node *cur = q[front++];'],
    explain: 'Last-in-first-out goes deep (like DFS). Level order needs first-in-first-out.',
  },
  {
    code: ['q[rear++] = cur->left;', 'q[rear++] = cur->right;'],
    question: 'It crashes at the leaves. Why?',
    options: ['NULL children are added and later cur->data reads NULL: check != NULL first', 'Swap the lines', 'rear is wrong', 'Nothing wrong'],
    answer: 0,
    fix: ['if (cur->left != NULL) q[rear++] = cur->left;', 'if (cur->right != NULL) q[rear++] = cur->right;'],
    explain: 'Only real children go in the queue.',
  },
  {
    code: ['if (cur->right != NULL) q[rear++] = cur->right;', 'if (cur->left != NULL) q[rear++] = cur->left;'],
    question: 'Each level prints right to left. Why?',
    options: ['The right child is added first: add left first', 'front is wrong', 'Use a stack', 'Nothing wrong'],
    answer: 0,
    fix: ['if (cur->left != NULL) q[rear++] = cur->left;', 'if (cur->right != NULL) q[rear++] = cur->right;'],
    explain: 'The order children join the queue is the order they come out.',
  },
];

const FLASH: Flashcard[] = [
  { front: 'Level order', back: 'level by level, left to right (BFS)' },
  { front: 'Data structure', back: 'a queue: first in, first out' },
  { front: 'Start', back: 'q[rear++] = root;' },
  { front: 'Each round', back: 'cur = q[front++]; print; add left, then right' },
  { front: 'Queue empty when…', back: 'front == rear' },
  { front: 'Cost', back: 'O(n) time, O(width) queue space' },
];

const PANELS = withScenes(STORY, levelStory());

export function LevelOrder({ complete }: LessonContentProps) {
  return (
    <>
      <Section eyebrow="Start here" title="The easy version first">
        <StoryMode id="level-order" panels={PANELS} />
        <Formula
          label="Each round"
          code="cur = q[front++];     print(cur);     q[rear++] = cur->left, cur->right;"
          parts={[
            { text: 'cur = q[front++]', explain: 'take out the front node', color: '#7cb7ff' },
            { text: 'print(cur)', explain: 'visit it', color: '#8fe3b4' },
            { text: 'q[rear++] = children', explain: 'children wait at the back', color: '#ff9e6b' },
          ]}
        />
      </Section>

      <Section eyebrow="Watch it" title="Watch the queue">
        <DsaStepper id="level-order" code={CODE} steps={levelSteps()} width={560} height={480} />
        <Callout kind="tip">The queue at the bottom: nodes are taken from the left (front) and children join on the right (rear). Grey ones are already done.</Callout>
      </Section>

      <Section eyebrow="Be the algorithm" title="You run the queue">
        <AlgoGame id="level-order" title="Level order of a 7-node tree" steps={levelGameSteps()} finish="Take from the front, add children at the back: the levels come out one after another." />
      </Section>

      <Section eyebrow="See it in a real program" title="Level order with an array queue">
        <MemRunner id="level-order" file="level.c" goal="Insert 50, 30, 70, 20, 40 and print them level by level: 50 30 70 20 40." lines={PROG} maxSteps={3000} />
      </Section>

      <Section eyebrow="Trace it" title="front, rear and cur">
        <MemTrace lines={PROG} watch={['front', 'rear', 'cur']} from={24} note="front moves up by one per node printed; rear moves up by one per child added. The loop ends when they meet." />
      </Section>

      <Section eyebrow="Code it yourself" title="Write levelOrder()">
        <CodeLab mem id="level-order" title="levelOrder" task={<>Write <code>levelOrder(root)</code>: print the nodes level by level, left to right, using an array of node pointers as a queue. The tests include an uneven tree and an empty tree.</>} {...LAB} />
      </Section>

      <Section eyebrow="Complexity" title="How fast is it?">
        <ComplexityCard name="Level order (BFS)" best="O(n)" avg="O(n)" worst="O(n)" space="O(w): the widest level" note="Every node is added to the queue once and taken out once. The queue can hold a whole level at a time: for a full tree that is about n/2 nodes (the bottom level)." />
      </Section>

      <Section eyebrow="Guided practice" title="Complete the program">
        <FillBlanks
          id="level-order"
          task={<>Complete the queue loop.</>}
          lines={[
            ['q[rear++] = ', { id: 'l1', options: ['root', 'NULL', 'q', 'root->left'], answer: 'root', hint: 'Start with the root.' }, ';'],
            ['while (front ', { id: 'l2', options: ['<', '>', '==', '<='], answer: '<', hint: 'Not empty yet.' }, ' rear) {'],
            ['    struct node *cur = q[', { id: 'l3', options: ['front++', 'rear++', '--rear', 'front--'], answer: 'front++', hint: 'Take from the front.' }, '];'],
            ['    printf("%d ", cur->data);'],
            ['    if (cur->left != NULL) q[rear++] = ', { id: 'l4', options: ['cur->left', 'cur', 'root', 'cur->right'], answer: 'cur->left', hint: 'Left child first.' }, ';'],
            ['    if (cur->right != NULL) q[rear++] = cur->right;'],
            ['}'],
          ]}
          output={'50 30 70 20 40'}
        />
      </Section>

      <Section eyebrow="Think like the computer" title="Predict the output">
        <PredictOutput id="level-order" levels={PREDICT} />
      </Section>

      <Section eyebrow="Debugging" title="Bug hunt">
        <BugHunt id="level-order" bugs={BUGS} />
      </Section>

      <Section eyebrow="Remember it" title="Flashcards">
        <FlashCards id="level-order" cards={FLASH} />
      </Section>

      <Section eyebrow="Revise in 30 seconds" title="Cheat sheet and common doubts">
        <CheatSheet
          title="Level order"
          rows={[
            { left: 'Queue', right: 'struct node *q[100]; int front = 0, rear = 0;' },
            { left: 'Start', right: 'q[rear++] = root;' },
            { left: 'Loop', right: 'while (front < rear)' },
            { left: 'Take', right: 'cur = q[front++];' },
            { left: 'Add', right: 'left, then right (if not NULL)' },
          ]}
          trick={<b>"Front out, children to the back."</b>}
        />
        <Doubts
          items={[
            { q: 'How do I print each level on its own line?', a: <p>At the start of each round, <code>int size = rear - front;</code> is the number of nodes on this level. Take out exactly that many (adding their children), then print a newline.</p> },
            { q: 'What if the tree has more than 100 nodes?', a: <p>Make the array bigger, use a circular queue (Module 8) that reuses slots, or a linked-list queue (Module 9) with no fixed size.</p> },
            { q: 'BFS vs DFS?', a: <p>DFS (pre/in/post order) goes deep first and uses a stack (the call stack). BFS goes wide first and uses a queue. On graphs (Module 14), BFS finds the shortest path when every edge counts as 1.</p> },
          ]}
        />
      </Section>

      <Quiz
        onComplete={complete}
        questions={[
          { q: 'Level order uses a…', options: ['stack', 'queue', 'hash table'], answer: 1, explain: 'First in, first out.' },
          { q: 'Level order of 50 (30 (20, 40), 70) is…', options: ['50 30 70 20 40', '20 30 40 50 70', '50 30 20 40 70'], answer: 0, explain: 'Level by level.' },
          { q: 'After taking a node out, its children go…', options: ['to the front', 'to the back', 'nowhere'], answer: 1, explain: 'Behind everything waiting.' },
          { q: 'The loop stops when…', options: ['front == rear', 'cur is a leaf', 'rear == 100'], answer: 0, explain: 'The queue is empty.' },
        ]}
      />
    </>
  );
}
