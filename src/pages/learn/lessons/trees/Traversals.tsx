import { Callout, Quiz, Section } from '@/components/learn/LessonKit';
import { withScenes } from '@/components/learn/StoryScene';
import { traversalStory } from './treeStories';
import { CheatSheet, Doubts, FillBlanks, Formula, StoryMode, type StoryPanel } from '@/components/learn/EasyKit';
import { BugHunt, FlashCards, PredictOutput, type Bug, type Flashcard, type PredictLevel } from '@/components/learn/ExtraKit';
import { AlgoGame, ComplexityCard } from '@/components/learn/DsaGames';
import { CodeLab } from '@/components/learn/CodeLab';
import { MemRunner } from '@/components/learn/MemRunner';
import { MemTrace } from '@/components/learn/MemTrace';
import { StepperChooser, type DStep } from '@/components/learn/DsaFlow';
import { traversalGameSteps } from '@/components/learn/TreeGames';
import { bst, treePic, treeStep } from '@/components/learn/treeSteps';
import type { Tone } from '@/components/learn/MemScene';
import { bstMain, prelude } from './treeC';
import type { LessonContentProps } from '../../LessonPage';

const STORY: StoryPanel[] = [
  { mood: 'talk', title: 'Visit every node once', text: <>A list is walked with one loop. A tree branches, so we need a plan to visit every node exactly once. Such a plan is called a <b>traversal</b>.</> },
  { mood: 'think', title: 'The tree inside the tree', text: <>Every node has a left subtree and a right subtree. So "visit the tree" = "visit the node, visit the left subtree, visit the right subtree". The subtrees are visited the <b>same way</b>: recursion!</> },
  { mood: 'work', title: 'Three orders', text: <>The only difference is WHEN the node itself is printed: <b>pre</b>order (node first), <b>in</b>order (node in the middle), <b>post</b>order (node last). Left always comes before right.</> },
  { mood: 'happy', title: 'Stop at NULL', text: <>The base case is an empty subtree: <code>if (r == NULL) return;</code>. Leaves call the function on their two NULL children, which return at once.</> },
  { mood: 'think', title: 'The call stack', text: <>Each recursive call waits on the <b>call stack</b> until its children are done. Watch the stack grow as we go down and shrink as we come back up.</> },
  { mood: 'celebrate', title: 'Why three?', text: <>Preorder copies a tree (parents first). Inorder of a search tree prints values <b>sorted</b>. Postorder deletes a tree (children before parents).</> },
];

const CODES: Record<'pre' | 'in' | 'post', string[]> = {
  pre: ['void preorder(struct node *r) {', '    if (r == NULL) return;        // empty subtree: nothing to do', '    printf("%d ", r->data);       // 1. the node', '    preorder(r->left);            // 2. the left subtree', '    preorder(r->right);           // 3. the right subtree', '}'],
  in: ['void inorder(struct node *r) {', '    if (r == NULL) return;', '    inorder(r->left);             // 1. the left subtree', '    printf("%d ", r->data);       // 2. the node', '    inorder(r->right);            // 3. the right subtree', '}'],
  post: ['void postorder(struct node *r) {', '    if (r == NULL) return;', '    postorder(r->left);           // 1. the left subtree', '    postorder(r->right);          // 2. the right subtree', '    printf("%d ", r->data);       // 3. the node', '}'],
};
const PRINT_LINE = { pre: 2, in: 3, post: 4 };

function traverseSteps(order: 'pre' | 'in' | 'post'): DStep[] {
  const { tree, root } = bst([40, 20, 60, 10, 30]);
  const name = `${order}order`;
  const visit: number[] = [];
  const stack: string[] = [];
  const done = new Set<string>();
  const S: DStep[] = [];
  const pic = (cur: string | null, hotPrint = false) =>
    treePic(tree, root, {
      hot: cur ? [cur] : [],
      tone: Object.fromEntries([...done].map((d) => [d, 'good' as Tone])),
      visit: [...visit],
      visitLabel: 'printed:',
      stack: [...stack],
      ptrs: cur ? [{ name: 'r', to: cur, hot: hotPrint }] : [],
    });
  S.push(treeStep(`${name}(root)`, pic(null), -1, <>We call <b>{name}(root)</b> on this tree. Green = printed. The call stack on the right shows which calls are waiting.</>, { kind: 'problem' }));
  const rec = (id: string) => {
    const n = tree[id];
    stack.push(`${name}(${n.v})`);
    const leaf = !n.l && !n.r;
    S.push(treeStep(`Call ${name}(${n.v})`, pic(id), 0, <>A new call for node <b>{n.v}</b> goes on top of the stack.{leaf ? ' It is a leaf: its two child calls get NULL and return at once.' : ''}</>, { mood: 'work' }));
    const printIt = () => {
      visit.push(Number(n.v));
      done.add(id);
      S.push(
        treeStep(`Print ${n.v}`, pic(id, true), PRINT_LINE[order], order === 'pre' ? <>Preorder prints the node <b>first</b>, before its subtrees: <b>{n.v}</b>.</> : order === 'in' ? <>The left subtree of {n.v} is finished, so inorder prints <b>{n.v}</b> now, before going right.</> : <>Both subtrees of {n.v} are finished, so postorder prints <b>{n.v}</b> last.</>, {
          kind: 'rewrite',
          mood: 'happy',
          out: visit.join(' '),
          ask:
            order === 'in' && n.v === 10
              ? { q: <>10 is printed. Which number will inorder print next?</>, options: ['20', '30', '40'], answer: 0, explain: <>20: after its left subtree (10) is done, inorder prints the node itself.</> }
              : order === 'post' && n.v === 30
                ? { q: <>30 is printed. What comes next in postorder?</>, options: ['20', '60', '40'], answer: 0, explain: <>20: both its subtrees (10 and 30) are done, so now 20 itself.</> }
                : order === 'pre' && n.v === 40
                  ? { q: <>40 is printed first. Which node is printed second?</>, options: ['20', '60', '10'], answer: 0, explain: <>20: preorder goes into the LEFT subtree next and prints its root first.</> }
                  : undefined,
        }),
      );
    };
    if (order === 'pre') printIt();
    if (n.l) rec(n.l);
    if (order === 'in') printIt();
    if (n.r) rec(n.r);
    if (order === 'post') printIt();
    stack.pop();
  };
  rec(root);
  S.push(treeStep(`Done: ${visit.join(' ')}`, pic(null), 5, order === 'in' ? <>Inorder printed <b>{visit.join(' ')}</b>: sorted, because this is a binary search tree (smaller values on the left).</> : order === 'pre' ? <>Preorder printed <b>{visit.join(' ')}</b>: every parent before its children.</> : <>Postorder printed <b>{visit.join(' ')}</b>: every child before its parent, the root last.</>, { kind: 'done', mood: 'celebrate', out: visit.join(' ') }));
  return S;
}

const PROG = [
  ...prelude({ insert: true }),
  'void inorder(struct node *r) {',
  '    if (r == NULL) return;',
  '    inorder(r->left);',
  '    printf("%d ", r->data);',
  '    inorder(r->right);',
  '}',
  '',
  ...bstMain([40, 20, 60], ['inorder(root);']),
];

const LAB = {
  prelude: prelude({ insert: true }),
  starter: ['void postorder(struct node *r) {', '    // left subtree, right subtree, then the node', '}'],
  sampleMain: bstMain([40, 20, 60, 10, 30], ['postorder(root);']),
  tests: [
    { name: '40 20 60 10 30 → 10 30 20 60 40', main: bstMain([40, 20, 60, 10, 30], ['postorder(root);']), expect: '10 30 20 60 40' },
    { name: 'a straight line 1 2 3', main: bstMain([1, 2, 3], ['postorder(root);']), expect: '3 2 1' },
    { name: 'one node', main: bstMain([7], ['postorder(root);']), expect: '7', hidden: true },
    { name: 'empty tree', main: bstMain([], ['postorder(root);']), expect: '', hidden: true },
  ],
  hints: ['Base case first: if (r == NULL) return;', 'Then postorder(r->left); postorder(r->right);', 'Print r->data LAST.'],
  solution: CODES.post.map((l) => l.replace(/\s+\/\/.*$/, '')),
};

const PREDICT: PredictLevel[] = [
  { code: ['// tree: 2 (1, 3)', 'preorder(root);'], output: '2 1 3', explain: 'Node, left, right.' },
  { code: ['// tree: 2 (1, 3)', 'postorder(root);'], output: '1 3 2', explain: 'Left, right, node.' },
  { code: ['// BST of 8, 3, 10, 1, 6', 'inorder(root);'], output: '1 3 6 8 10', explain: 'Inorder of a BST is sorted.' },
  { code: ['// tree with 5 nodes', '// how many times is preorder called (including NULL calls)?'], output: '11', explain: '5 real nodes + 6 NULL children (a tree with n nodes has n + 1 NULL links).' },
];

const BUGS: Bug[] = [
  {
    code: ['void inorder(struct node *r) {', '    inorder(r->left);', '    printf("%d ", r->data);', '    inorder(r->right);', '}'],
    question: 'This crashes on every tree. Why?',
    options: ['No base case: add if (r == NULL) return; first', 'Wrong order', 'Use a loop', 'Nothing wrong'],
    answer: 0,
    fix: ['void inorder(struct node *r) {', '    if (r == NULL) return;', '    inorder(r->left);', '    printf("%d ", r->data);', '    inorder(r->right);', '}'],
    explain: 'At a leaf, inorder(NULL) is called and NULL->left crashes.',
  },
  {
    code: ['void preorder(struct node *r) {', '    if (r == NULL) return;', '    printf("%d ", r->data);', '    preorder(r->left);', '    preorder(r->left);', '}'],
    question: 'Right subtrees are never printed. Why?',
    options: ['The second call should be preorder(r->right)', 'Missing return', 'Print last', 'Nothing wrong'],
    answer: 0,
    fix: ['void preorder(struct node *r) {', '    if (r == NULL) return;', '    printf("%d ", r->data);', '    preorder(r->left);', '    preorder(r->right);', '}'],
    explain: 'Copy-paste bug: the left subtree is visited twice.',
  },
  {
    code: ['void freeTree(struct node *r) {', '    if (r == NULL) return;', '    free(r);', '    freeTree(r->left);', '    freeTree(r->right);', '}'],
    question: 'Freeing a tree like this can crash. Why?',
    options: ['r->left is read after free(r): free the children first (postorder)', 'free takes two arguments', 'Use inorder', 'Nothing wrong'],
    answer: 0,
    fix: ['void freeTree(struct node *r) {', '    if (r == NULL) return;', '    freeTree(r->left);', '    freeTree(r->right);', '    free(r);', '}'],
    explain: 'After free(r) the node\'s memory is gone, including its left and right pointers.',
  },
];

const FLASH: Flashcard[] = [
  { front: 'Preorder', back: 'node, left, right' },
  { front: 'Inorder', back: 'left, node, right (sorted for a BST)' },
  { front: 'Postorder', back: 'left, right, node (root last)' },
  { front: 'Base case', back: 'if (r == NULL) return;' },
  { front: 'Free a tree', back: 'postorder: children first, then free(node)' },
  { front: 'Cost', back: 'O(n) time, O(height) stack space' },
];

const PANELS = withScenes(STORY, traversalStory());

export function Traversals({ complete }: LessonContentProps) {
  return (
    <>
      <Section eyebrow="Start here" title="The easy version first">
        <StoryMode id="traversals" panels={PANELS} />
        <Formula
          label="Where the print goes"
          code="pre: print, L, R      in: L, print, R      post: L, R, print"
          parts={[
            { text: 'pre: print, L, R', explain: 'node first', color: '#8fe3b4' },
            { text: 'in: L, print, R', explain: 'node in the middle', color: '#7cb7ff' },
            { text: 'post: L, R, print', explain: 'node last', color: '#ff9e6b' },
          ]}
        />
      </Section>

      <Section eyebrow="Watch it" title="Watch the recursion visit every node">
        <StepperChooser
          id="traversals"
          width={640}
          height={380}
          examples={[
            { name: '1. Preorder', code: CODES.pre, steps: traverseSteps('pre') },
            { name: '2. Inorder', code: CODES.in, steps: traverseSteps('in') },
            { name: '3. Postorder', code: CODES.post, steps: traverseSteps('post') },
          ]}
        />
        <Callout kind="tip">Watch the call stack on the right: going down adds a call, finishing a node removes it. The order of the visits never changes; only the moment of printing does.</Callout>
      </Section>

      <Section eyebrow="Be the algorithm" title="You predict the visits">
        <AlgoGame id="traversals" title="Pre, in and post order of a 7-node tree" steps={traversalGameSteps()} finish="Same walk, three moments to print: before, between or after the subtrees." />
      </Section>

      <Section eyebrow="See it in a real program" title="Inorder of a small BST">
        <MemRunner id="traversals" file="inorder.c" goal="Insert 40, 20, 60 and print them in order: 20 40 60." lines={PROG} maxSteps={3000} />
      </Section>

      <Section eyebrow="Trace it" title="r on every call">
        <MemTrace lines={PROG} watch={['r']} from={24} note="Each row shows r in the call that is running. r becomes NULL at the bottom of every branch, and the call returns at once." />
      </Section>

      <Section eyebrow="Code it yourself" title="Write postorder()">
        <CodeLab mem id="traversals" title="postorder" task={<>Write <code>postorder(r)</code>: print the left subtree, then the right subtree, then the node. The tests include a straight-line tree, one node and an empty tree.</>} {...LAB} />
      </Section>

      <Section eyebrow="Complexity" title="How fast is it?">
        <ComplexityCard name="Tree traversal" best="O(n)" avg="O(n)" worst="O(n)" space="O(h) call stack (h = height)" note="Every node is visited exactly once. The call stack holds one call per level on the current path: about log n for a bushy tree, but n for a tree that is a straight line." />
      </Section>

      <Section eyebrow="Guided practice" title="Complete the program">
        <FillBlanks
          id="traversals"
          task={<>Complete inorder.</>}
          lines={[
            ['void inorder(struct node *r) {'],
            ['    if (r == ', { id: 'v1', options: ['NULL', '0', 'root', 'r->left'], answer: 'NULL', hint: 'The empty subtree.' }, ') return;'],
            ['    inorder(', { id: 'v2', options: ['r->left', 'r->right', 'r', 'NULL'], answer: 'r->left', hint: 'Left first.' }, ');'],
            ['    printf("%d ", ', { id: 'v3', options: ['r->data', 'r', 'data', 'r->left->data'], answer: 'r->data', hint: 'The node in the middle.' }, ');'],
            ['    inorder(r->right);'],
            ['}'],
          ]}
          output={'20 40 60'}
        />
      </Section>

      <Section eyebrow="Think like the computer" title="Predict the output">
        <PredictOutput id="traversals" levels={PREDICT} />
      </Section>

      <Section eyebrow="Debugging" title="Bug hunt">
        <BugHunt id="traversals" bugs={BUGS} />
      </Section>

      <Section eyebrow="Remember it" title="Flashcards">
        <FlashCards id="traversals" cards={FLASH} />
      </Section>

      <Section eyebrow="Revise in 30 seconds" title="Cheat sheet and common doubts">
        <CheatSheet
          title="Traversals"
          rows={[
            { left: 'Preorder', right: 'print; pre(L); pre(R);' },
            { left: 'Inorder', right: 'in(L); print; in(R);' },
            { left: 'Postorder', right: 'post(L); post(R); print;' },
            { left: 'Base case', right: 'if (r == NULL) return;' },
          ]}
          trick={<b>"PRE = before, IN = in between, POST = after."</b>}
        />
        <Doubts
          items={[
            { q: 'Can I traverse without recursion?', a: <p>Yes, with your own stack (Module 8): push the root; pop a node, print it, push its right child then its left child. That gives preorder. Inorder and postorder need a little more care.</p> },
            { q: 'Can I rebuild a tree from its traversals?', a: <p>Preorder alone is not enough, but preorder + inorder (with distinct values) gives exactly one tree: the first preorder value is the root, and it splits the inorder list into the left and right subtrees. A classic interview question.</p> },
            { q: 'What about level by level?', a: <p>That is the 4th traversal, level order, and it uses a queue instead of recursion. Next lesson!</p> },
          ]}
        />
      </Section>

      <Quiz
        onComplete={complete}
        questions={[
          { q: 'Preorder of 2 (1, 3) is…', options: ['1 2 3', '2 1 3', '1 3 2'], answer: 1, explain: 'Node first.' },
          { q: 'Which traversal prints a BST in sorted order?', options: ['preorder', 'inorder', 'postorder'], answer: 1, explain: 'Left (smaller), node, right (bigger).' },
          { q: 'To free every node safely, use…', options: ['preorder', 'inorder', 'postorder'], answer: 2, explain: 'Children before the parent.' },
          { q: 'The base case of a traversal is…', options: ['a leaf', 'r == NULL', 'the root'], answer: 1, explain: 'An empty subtree.' },
        ]}
      />
    </>
  );
}
