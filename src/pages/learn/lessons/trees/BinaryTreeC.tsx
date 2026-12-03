import { Callout, Quiz, Section } from '@/components/learn/LessonKit';
import { withScenes } from '@/components/learn/StoryScene';
import { binaryCStory } from './treeStories';
import { CheatSheet, Doubts, FillBlanks, Formula, StoryMode, type StoryPanel } from '@/components/learn/EasyKit';
import { BugHunt, FlashCards, PredictOutput, type Bug, type Flashcard, type PredictLevel } from '@/components/learn/ExtraKit';
import { AlgoGame, ComplexityCard } from '@/components/learn/DsaGames';
import { CodeLab } from '@/components/learn/CodeLab';
import { MemRunner } from '@/components/learn/MemRunner';
import { MemTrace } from '@/components/learn/MemTrace';
import { DsaStepper, type DStep } from '@/components/learn/DsaFlow';
import { binaryCGameSteps } from '@/components/learn/TreeGames';
import { treePic, treeStep, type Tree } from '@/components/learn/treeSteps';
import { prelude } from './treeC';
import type { LessonContentProps } from '../../LessonPage';

const STORY: StoryPanel[] = [
  { mood: 'talk', title: 'Same idea as a linked list', text: <>In Module 9 every node was made with malloc and linked with <code>next</code>. A tree node is made the same way, but it has <b>two</b> links: <code>left</code> and <code>right</code>.</> },
  { mood: 'work', title: 'A helper: newNode()', text: <>Making a node always takes the same 4 lines (malloc, data, left = NULL, right = NULL), so we put them in one function: <code>newNode(x)</code>.</> },
  { mood: 'think', title: 'Linking', text: <>To hang a child under a node, set that node's pointer: <code>root-&gt;left = newNode(2);</code>. The arrow in the picture IS that pointer.</> },
  { mood: 'think', title: 'Walking down', text: <><code>root-&gt;left-&gt;right</code> means: start at root, go to its left child, then to THAT node's right child. Read it left to right like directions.</> },
  { mood: 'sad', title: 'NULL means "no child"', text: <>A new node starts with left and right set to NULL. Following a NULL pointer (<code>NULL-&gt;data</code>) crashes the program, so always know where the children end.</> },
  { mood: 'celebrate', title: 'Build any shape', text: <>With newNode and the two pointers you can build any binary tree. Next lessons visit every node (traversals) and keep values in order (search trees).</> },
];

const CODE = [
  'struct node *newNode(int x) {',
  '    struct node *n = malloc(sizeof(struct node));',
  '    n->data = x;',
  '    n->left = NULL;            // no children yet',
  '    n->right = NULL;',
  '    return n;',
  '}',
  '',
  'struct node *root = newNode(1);',
  'root->left = newNode(2);',
  'root->right = newNode(3);',
  'root->left->left = newNode(4);',
  'root->left->right = newNode(5);',
];

function buildSteps(): DStep[] {
  const t: Tree = {};
  const add = (id: string, v: number, parent?: string, side?: 'l' | 'r') => {
    t[id] = { id, v };
    if (parent && side) t[parent][side] = id;
  };
  const S: DStep[] = [];
  const snap = () => JSON.parse(JSON.stringify(t)) as Tree;
  S.push(treeStep('Goal: this shape', { boxes: [], arrows: [], groups: [], texts: [{ id: 'g', x: 40, y: 60, text: 'Build:   1  →  left 2 (with 4, 5),  right 3', tone: 'big' }] }, -1, <>We will build this tree node by node: 1 at the root, 2 and 3 below it, and 4 and 5 below 2.</>, { kind: 'problem' }));
  add('a', 1);
  S.push(treeStep('newNode(1): the root', treePic(snap(), 'a', { hot: ['a'], ptrs: [{ name: 'root', to: 'a', hot: true }] }), 8, <><b>newNode(1)</b> mallocs a node, stores 1, and sets left and right to NULL. root points to it.</>, { mood: 'work' }));
  add('b', 2, 'a', 'l');
  S.push(
    treeStep('root->left = newNode(2)', treePic(snap(), 'a', { hot: ['b'], hotEdge: ['b'], ptrs: [{ name: 'root', to: 'a' }] }), 9, <>A new node 2, and <b>root-&gt;left</b> now holds its address: the arrow from 1 down-left to 2.</>, {
      mood: 'happy',
      ask: { q: <>Next: <code>root-&gt;right = newNode(3);</code> Where will 3 appear?</>, options: ['below 1, on the right', 'below 2', 'above 1'], answer: 0, explain: <>root's right pointer: below 1, on the right.</> },
    }),
  );
  add('c', 3, 'a', 'r');
  S.push(treeStep('root->right = newNode(3)', treePic(snap(), 'a', { hot: ['c'], hotEdge: ['c'], ptrs: [{ name: 'root', to: 'a' }] }), 10, <>3 is the right child of the root.</>, { mood: 'work' }));
  add('d', 4, 'b', 'l');
  S.push(treeStep('root->left->left = newNode(4)', treePic(snap(), 'a', { hot: ['d'], hotEdge: ['b', 'd'], ptrs: [{ name: 'root', to: 'a' }] }), 11, <>Read it as directions: from root go <b>left</b> (to 2), then set 2's <b>left</b>: node 4.</>, { mood: 'work' }));
  add('e', 5, 'b', 'r');
  S.push(treeStep('root->left->right = newNode(5)', treePic(snap(), 'a', { hot: ['e'], hotEdge: ['b', 'e'], ptrs: [{ name: 'root', to: 'a' }] }), 12, <>From root go left (to 2), then set 2's <b>right</b>: node 5.</>, { mood: 'work' }));
  S.push(treeStep('Done: 5 nodes, 4 links', treePic(snap(), 'a', { ptrs: [{ name: 'root', to: 'a' }], tone: { c: 'good', d: 'good', e: 'good' } }), 12, <>The tree is built. 3, 4 and 5 are leaves (green): their left and right are still NULL from newNode. Every node is reachable from root.</>, { kind: 'done', mood: 'celebrate' }));
  return S;
}

const PROG = [
  ...prelude(),
  'int main() {',
  '    struct node *root = newNode(1);',
  '    root->left = newNode(2);',
  '    root->right = newNode(3);',
  '    root->left->left = newNode(4);',
  '    root->left->right = newNode(5);',
  '    printf("%d %d %d\\n", root->data, root->left->right->data, root->right->data);',
  '    return 0;',
  '}',
];

/** main() that checks the shape built by buildTree() with preorder and inorder printing. */
const PRINTERS = [
  'void pre(struct node *r) { if (r == NULL) return; printf("%d ", r->data); pre(r->left); pre(r->right); }',
  'void in(struct node *r) { if (r == NULL) return; in(r->left); printf("%d ", r->data); in(r->right); }',
  '',
];
const check = (what: 'pre' | 'in' | 'right') => [
  'int main() {',
  '    struct node *r = buildTree();',
  what === 'pre' ? '    pre(r);' : what === 'in' ? '    in(r);' : '    printf("%d", r->right->right->data);',
  '    return 0;',
  '}',
];
const LAB = {
  prelude: [...prelude(), ...PRINTERS],
  starter: ['// build:        10', '//              /  \\', '//             5    20', '//                    \\', '//                     30', 'struct node *buildTree() {', '    struct node *root = newNode(10);', '    // add 5, 20 and 30 in the right places', '    return root;', '}'],
  sampleMain: check('pre'),
  tests: [
    { name: 'preorder is 10 5 20 30', main: check('pre'), expect: '10 5 20 30' },
    { name: 'inorder is 5 10 20 30', main: check('in'), expect: '5 10 20 30' },
    { name: '30 is root->right->right', main: check('right'), expect: '30', hidden: true },
  ],
  hints: ['root->left = newNode(5);', 'root->right = newNode(20);', '30 hangs under 20 on the right: root->right->right = newNode(30);'],
  solution: ['struct node *buildTree() {', '    struct node *root = newNode(10);', '    root->left = newNode(5);', '    root->right = newNode(20);', '    root->right->right = newNode(30);', '    return root;', '}'],
};

const PREDICT: PredictLevel[] = [
  { code: ['// the tree built above: 1 (2 (4, 5), 3)', 'printf("%d", root->left->left->data);'], output: '4', explain: 'Left to 2, left to 4.' },
  { code: ['printf("%d", root->right->left == NULL);'], output: '1', explain: '3 is a leaf, so its left pointer is NULL.' },
  { code: ['struct node *p = root->left;', 'p->data = 9;', 'printf("%d", root->left->data);'], output: '9', explain: 'p and root->left point to the SAME node.' },
  { code: ['// how many newNode calls build a tree of 5 nodes?'], output: '5', explain: 'One malloc per node.' },
];

const BUGS: Bug[] = [
  {
    code: ['struct node *root = newNode(1);', 'root->left->left = newNode(4);'],
    question: 'This crashes at once. Why?',
    options: ['root->left is still NULL: create root->left first', 'newNode is wrong', '4 is too big', 'Nothing wrong'],
    answer: 0,
    fix: ['struct node *root = newNode(1);', 'root->left = newNode(2);', 'root->left->left = newNode(4);'],
    explain: 'root->left->left means "the left child OF root->left", which does not exist yet.',
  },
  {
    code: ['root->left = newNode(2);', 'root->left = newNode(3);'],
    question: 'Node 2 disappeared. Why?',
    options: ['The second line overwrites root->left: 3 should be root->right', 'newNode(3) failed', 'root is NULL', 'Nothing wrong'],
    answer: 0,
    fix: ['root->left = newNode(2);', 'root->right = newNode(3);'],
    explain: 'A pointer holds one address. The address of 2 is lost (and so is its memory: a leak).',
  },
  {
    code: ['struct node *newNode(int x) {', '    struct node n;', '    n.data = x;  n.left = NULL;  n.right = NULL;', '    return &n;', '}'],
    question: 'Nodes made by this newNode contain garbage later. Why?',
    options: ['n lives on the stack and dies when newNode returns: use malloc', 'Use n->data', 'Return n', 'Nothing wrong'],
    answer: 0,
    fix: ['struct node *newNode(int x) {', '    struct node *n = malloc(sizeof(struct node));', '    n->data = x;  n->left = NULL;  n->right = NULL;', '    return n;', '}'],
    explain: 'Returning the address of a local variable gives a dangling pointer (Module 9).',
  },
];

const FLASH: Flashcard[] = [
  { front: 'newNode(x)', back: 'malloc, data = x, left = right = NULL, return it' },
  { front: 'Hang a left child', back: 'p->left = newNode(x);' },
  { front: 'root->left->right', back: 'root, go left, then go right' },
  { front: 'A new node\'s children', back: 'NULL (no children yet)' },
  { front: 'Why malloc?', back: 'the node must live after the function returns' },
  { front: 'n nodes need…', back: 'n newNode calls, n − 1 links' },
];

const PANELS = withScenes(STORY, binaryCStory());

export function BinaryTreeC({ complete }: LessonContentProps) {
  return (
    <>
      <Section eyebrow="Start here" title="The easy version first">
        <StoryMode id="binary-tree-c" panels={PANELS} />
        <Formula
          label="Make a node and hang it"
          code="struct node *n = newNode(x);     parent->left = n;   // or ->right"
          parts={[
            { text: 'newNode(x)', explain: 'malloc + data + NULL children', color: '#8fe3b4' },
            { text: 'parent->left = n', explain: 'the arrow from parent to child', color: '#7cb7ff' },
          ]}
        />
      </Section>

      <Section eyebrow="Watch it" title="Build a tree node by node">
        <DsaStepper id="binary-tree-c" code={CODE} steps={buildSteps()} width={520} height={320} />
        <Callout kind="tip">Each line like <code>root-&gt;left-&gt;right = …</code> is directions: follow the arrows, then set the last pointer.</Callout>
      </Section>

      <Section eyebrow="Be the algorithm" title="You follow the pointers">
        <AlgoGame id="binary-tree-c" title="Walk root->left->right and friends" steps={binaryCGameSteps()} finish="Read pointer chains left to right, like directions, and never walk past a NULL." />
      </Section>

      <Section eyebrow="See it in a real program" title="Build 1 (2 (4, 5), 3)">
        <MemRunner id="binary-tree-c" file="build.c" goal="Build the 5-node tree with newNode and print 1 5 3." lines={PROG} maxSteps={2000} />
      </Section>

      <Section eyebrow="Trace it" title="root and the heap">
        <MemTrace lines={PROG} watch={['root']} from={14} note="root never changes after the first line: every other node is reached through root's pointers." />
      </Section>

      <Section eyebrow="Code it yourself" title="Build a given shape">
        <CodeLab mem id="binary-tree-c" title="buildTree" task={<>Write <code>buildTree()</code> to build the tree drawn in the comment (10 at the root, 5 left, 20 right, 30 under 20 on the right). The tests print it in two orders to check the shape.</>} {...LAB} />
      </Section>

      <Section eyebrow="Complexity" title="How much work?">
        <ComplexityCard name="Building a tree" best="O(1) per node with a pointer to the parent" avg="O(n) for n nodes" worst="O(n)" space="O(n) heap memory" note="Each node is one malloc of sizeof(struct node): an int and two pointers (12–24 bytes). Remember to free every node when the tree is no longer needed (postorder, lesson 3)." />
      </Section>

      <Section eyebrow="Guided practice" title="Complete the program">
        <FillBlanks
          id="binary-tree-c"
          task={<>Complete newNode and the links.</>}
          lines={[
            ['struct node *n = ', { id: 'b1', options: ['malloc(sizeof(struct node))', 'malloc(sizeof(n))', 'NULL', '&n'], answer: 'malloc(sizeof(struct node))', hint: 'A whole node on the heap.' }, ';'],
            ['n->left = ', { id: 'b2', options: ['NULL', 'n', '0x0', 'n->right'], answer: 'NULL', hint: 'No child yet.' }, ';'],
            ['n->right = NULL;'],
            ['root->left = newNode(2);'],
            ['root->', { id: 'b3', options: ['left->right', 'right->left', 'left', 'right'], answer: 'left->right', hint: '5 is the RIGHT child of 2.' }, ' = newNode(5);'],
          ]}
          output={'1 5 3'}
        />
      </Section>

      <Section eyebrow="Think like the computer" title="Predict the output">
        <PredictOutput id="binary-tree-c" levels={PREDICT} />
      </Section>

      <Section eyebrow="Debugging" title="Bug hunt">
        <BugHunt id="binary-tree-c" bugs={BUGS} />
      </Section>

      <Section eyebrow="Remember it" title="Flashcards">
        <FlashCards id="binary-tree-c" cards={FLASH} />
      </Section>

      <Section eyebrow="Revise in 30 seconds" title="Cheat sheet and common doubts">
        <CheatSheet
          title="Binary tree in C"
          rows={[
            { left: 'Node', right: 'int data; struct node *left, *right;' },
            { left: 'Make', right: 'newNode(x)  (left = right = NULL)' },
            { left: 'Link', right: 'p->left = newNode(x);' },
            { left: 'Walk', right: 'root->left->right' },
            { left: 'Leaf test', right: '!p->left && !p->right' },
          ]}
          trick={<b>"Make it, then hang it."</b>}
        />
        <Doubts
          items={[
            { q: 'Can I use typedef to write less?', a: <p>Yes: <code>typedef struct node Node;</code> then <code>Node *root;</code>. It is the same struct; this course writes struct node so you always see what it is.</p> },
            { q: 'Can a tree be stored in an array?', a: <p>Yes, for complete trees: node i has children 2i + 1 and 2i + 2. Heaps (Module 13) use exactly this. For general shapes, pointers are easier.</p> },
            { q: 'How do I free a tree?', a: <p>Free the children first, then the node: <code>void freeTree(p) {'{'} if (!p) return; freeTree(p-&gt;left); freeTree(p-&gt;right); free(p); {'}'}</code>. That is a postorder traversal (next lesson).</p> },
          ]}
        />
      </Section>

      <Quiz
        onComplete={complete}
        questions={[
          { q: 'newNode() sets left and right to…', options: ['NULL', 'the root', 'garbage'], answer: 0, explain: 'No children yet.' },
          { q: 'root->left->right is…', options: ['the right child of the left child of root', 'the left child of the right child', 'root\'s sibling'], answer: 0, explain: 'Read left to right.' },
          { q: 'Why build nodes with malloc?', options: ['it is faster', 'they must live after the function that made them returns', 'to save memory'], answer: 1, explain: 'Stack variables die at return.' },
          { q: 'root->left = newNode(2); root->left = newNode(3); leaves…', options: ['2 and 3 as children', 'only 3; 2 is lost', 'only 2'], answer: 1, explain: 'The pointer is overwritten.' },
        ]}
      />
    </>
  );
}
