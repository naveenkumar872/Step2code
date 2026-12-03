import { Callout, Quiz, Section } from '@/components/learn/LessonKit';
import { withScenes } from '@/components/learn/StoryScene';
import { deleteStory } from './treeStories';
import { CheatSheet, Doubts, FillBlanks, Formula, StoryMode, type StoryPanel } from '@/components/learn/EasyKit';
import { BugHunt, FlashCards, PredictOutput, type Bug, type Flashcard, type PredictLevel } from '@/components/learn/ExtraKit';
import { AlgoGame, ComplexityCard } from '@/components/learn/DsaGames';
import { CodeLab } from '@/components/learn/CodeLab';
import { MemRunner } from '@/components/learn/MemRunner';
import { MemTrace } from '@/components/learn/MemTrace';
import { StepperChooser, type DStep } from '@/components/learn/DsaFlow';
import { deleteGameSteps } from '@/components/learn/TreeGames';
import { bst, cloneTree, treePic, treeStep, type Tree } from '@/components/learn/treeSteps';
import type { SText, Tone } from '@/components/learn/MemScene';
import { bstMain, INORDER, INSERT, prelude } from './treeC';
import type { LessonContentProps } from '../../LessonPage';

const STORY: StoryPanel[] = [
  { mood: 'talk', title: 'Removing a name from the tree', text: <>Insert was easy: the new node always goes at the bottom. Delete is trickier, because the node we remove might be in the middle, holding up other nodes.</> },
  { mood: 'happy', title: 'Case 1: a leaf', text: <>No children? Just remove it. Its parent's pointer becomes NULL.</> },
  { mood: 'work', title: 'Case 2: one child', text: <>One child? The child moves up and takes the deleted node's place, like a son taking over his father's shop. The parent now points to the child.</> },
  { mood: 'think', title: 'Case 3: two children', text: <>Two children? We cannot hang two subtrees on one pointer. Trick: find the <b>in-order successor</b> (the smallest value in the right subtree), copy its value into this node, then delete the successor instead.</> },
  { mood: 'think', title: 'Why the successor?', text: <>It is the next bigger value. Everything on the left is still smaller and everything on the right still bigger, so the BST rule holds. And the successor has no left child, so deleting it is case 1 or 2.</> },
  { mood: 'celebrate', title: 'Recursion does the walking', text: <>The function walks down like a search, and each call returns the (maybe new) root of its subtree, so the parent's pointer is updated automatically.</> },
];

const CODE = [
  'struct node *deleteNode(struct node *root, int x) {',
  '    if (root == NULL) return NULL;                            // not in the tree',
  '    if (x < root->data) root->left = deleteNode(root->left, x);',
  '    else if (x > root->data) root->right = deleteNode(root->right, x);',
  '    else {                                                    // found it',
  '        if (root->left == NULL) {                             // no left child:',
  '            struct node *t = root->right;                     // the right child',
  '            free(root);                                       // (or NULL) moves up',
  '            return t;',
  '        }',
  '        if (root->right == NULL) {                            // no right child:',
  '            struct node *t = root->left;                      // the left child moves up',
  '            free(root);',
  '            return t;',
  '        }',
  '        struct node *s = minNode(root->right);                // two children: the successor',
  '        root->data = s->data;                                 // copy its value up',
  '        root->right = deleteNode(root->right, s->data);       // delete it below',
  '    }',
  '    return root;',
  '}',
];

const VALUES = [50, 30, 70, 20, 40, 60, 80, 65];
const note = (t: string): SText[] => [{ id: 'n', x: 640, y: 90, text: t, tone: 'big' }];

function walk(S: DStep[], tree: Tree, root: string, x: number, path: string[], label: string) {
  path.forEach((id, k) => {
    const v = Number(tree[id].v);
    S.push(treeStep(`${x} vs ${v}: go ${x < v ? 'left' : 'right'}`, treePic(tree, root, { hot: [id], tone: Object.fromEntries(path.slice(0, k).map((p) => [p, 'new' as Tone])), texts: note(label) }), x < v ? 2 : 3, <>{x} {x < v ? '<' : '>'} {v}: the call continues in the {x < v ? 'left' : 'right'} subtree, and will store the result in {v}'s {x < v ? 'left' : 'right'} pointer.</>, { kind: 'check', mood: 'think' }));
  });
}

function leafSteps(): DStep[] {
  const b = bst(VALUES);
  let tree = cloneTree(b.tree);
  const S: DStep[] = [];
  S.push(treeStep('Delete 20 (a leaf)', treePic(tree, b.root, { hot: ['n20'], texts: note('delete 20') }), -1, <>20 has no children. This is the easy case.</>, { kind: 'problem' }));
  walk(S, tree, b.root, 20, ['n50', 'n30'], 'delete 20');
  S.push(treeStep('Found 20: no left child', treePic(tree, b.root, { hot: ['n20'], tone: { n20: 'bad' }, texts: note('delete 20') }), 6, <>20's left is NULL, so <b>t = root-&gt;right</b>, which is NULL too (a leaf). free(20) and return NULL.</>, { kind: 'check', mood: 'work' }));
  tree = cloneTree(tree);
  delete tree.n20;
  tree.n30.l = undefined;
  S.push(treeStep('30\'s left becomes NULL', treePic(tree, b.root, { hot: ['n30'], texts: note('delete 20') }), 2, <>Back in the call for 30: <b>root-&gt;left = NULL</b> (the returned value). 20 is gone and the tree is still a BST.</>, { kind: 'done', mood: 'celebrate' }));
  return S;
}

function oneChildSteps(): DStep[] {
  const b = bst(VALUES);
  let tree = cloneTree(b.tree);
  const S: DStep[] = [];
  S.push(treeStep('Delete 60 (one child)', treePic(tree, b.root, { hot: ['n60'], texts: note('delete 60') }), -1, <>60 has one child: 65 on its right.</>, { kind: 'problem' }));
  walk(S, tree, b.root, 60, ['n50', 'n70'], 'delete 60');
  S.push(
    treeStep('Found 60: no left child', treePic(tree, b.root, { hot: ['n60'], tone: { n60: 'bad', n65: 'new' }, texts: note('delete 60') }), 6, <>60's left is NULL, so <b>t = 60's right</b>, which is 65. free(60) and return 65.</>, {
      kind: 'check',
      mood: 'work',
      ask: { q: <>After 60 is removed, what will 70's left pointer point to?</>, options: ['65', 'NULL', '50'], answer: 0, explain: <>65: the child moves up into 60's place.</> },
    }),
  );
  tree = cloneTree(tree);
  delete tree.n60;
  tree.n70.l = 'n65';
  S.push(treeStep('65 moves up', treePic(tree, b.root, { hot: ['n65'], hotEdge: ['n65'], texts: note('delete 60') }), 2, <>The call for 70 stores the returned 65: <b>root-&gt;left = 65</b>. 65 &lt; 70, so the BST rule still holds.</>, { kind: 'done', mood: 'celebrate' }));
  return S;
}

function twoChildSteps(): DStep[] {
  const b = bst(VALUES);
  let tree = cloneTree(b.tree);
  const S: DStep[] = [];
  S.push(treeStep('Delete 50 (two children)', treePic(tree, b.root, { hot: ['n50'], texts: note('delete 50') }), -1, <>50 is the root and has two children. We cannot just remove it: who would hold 30 and 70?</>, { kind: 'problem' }));
  S.push(treeStep('Found 50: two children', treePic(tree, b.root, { hot: ['n50'], tone: { n50: 'bad' }, texts: note('delete 50') }), 15, <>Neither child is NULL. Find the <b>in-order successor</b>: the smallest value in 50's RIGHT subtree.</>, { kind: 'check', mood: 'think' }));
  S.push(
    treeStep('Go right once, then left', treePic(tree, b.root, { hot: ['n70', 'n60'], tone: { n60: 'good' }, hotEdge: ['n70', 'n60'], texts: note('delete 50') }), 15, <><b>minNode(root-&gt;right)</b>: go right to 70, then left as far as possible: 60. It is the smallest value bigger than 50.</>, {
      mood: 'work',
      ask: { q: <>50's value will be replaced by the successor's. What will the root show?</>, options: ['60', '65', '40'], answer: 0, explain: <>60: copy the successor's value into the node we are deleting.</> },
    }),
  );
  tree = cloneTree(tree);
  tree.n50.v = 60;
  S.push(treeStep('Copy 60 into the root', treePic(tree, b.root, { hot: ['n50'], tone: { n50: 'new', n60: 'bad' }, texts: note('delete 50') }), 16, <><b>root-&gt;data = s-&gt;data</b>: the root now holds 60. Now there are two 60s, so delete the OLD 60 from the right subtree.</>, { kind: 'rewrite', mood: 'happy' }));
  S.push(treeStep('Delete the old 60 below', treePic(tree, b.root, { hot: ['n70'], tone: { n60: 'bad' }, texts: note('delete 60 below') }), 17, <><b>root-&gt;right = deleteNode(root-&gt;right, 60)</b>: in the right subtree, 60 &lt; 70 goes left to the old 60. It has only a right child (65): the one-child case.</>, { kind: 'check', mood: 'think' }));
  tree = cloneTree(tree);
  delete tree.n60;
  tree.n70.l = 'n65';
  S.push(treeStep('Done: still a BST', treePic(tree, b.root, { hot: ['n50', 'n65'], hotEdge: ['n65'] }), 19, <>65 moved up under 70, and the root holds 60. Inorder: 20 30 40 60 65 70 80, still sorted, and 50 is gone.</>, { kind: 'done', mood: 'celebrate' }));
  return S;
}

const MIN_NODE = ['struct node *minNode(struct node *r) {', '    while (r->left != NULL) r = r->left;', '    return r;', '}', ''];

const PROG = [
  ...prelude({ insert: true, inorder: true }),
  ...MIN_NODE,
  ...CODE.map((l) => l.replace(/\s+\/\/.*$/, '')),
  '',
  ...bstMain([50, 30, 70, 60, 80], ['root = deleteNode(root, 50);', 'inorder(root);']),
];

const LAB = {
  prelude: [...prelude(), ...INSERT, '', ...INORDER, '', ...MIN_NODE],
  starter: ['struct node *deleteNode(struct node *root, int x) {', '    // 3 cases: a leaf, one child, two children (use minNode)', '    // return the (maybe new) root of this subtree', '    return root;', '}'],
  sampleMain: bstMain(VALUES, ['root = deleteNode(root, 50);', 'inorder(root);']),
  tests: [
    { name: 'two children (the root)', main: bstMain(VALUES, ['root = deleteNode(root, 50);', 'inorder(root);']), expect: '20 30 40 60 65 70 80' },
    { name: 'a leaf', main: bstMain(VALUES, ['root = deleteNode(root, 20);', 'inorder(root);']), expect: '30 40 50 60 65 70 80' },
    { name: 'one child', main: bstMain(VALUES, ['root = deleteNode(root, 60);', 'inorder(root);']), expect: '20 30 40 50 65 70 80', hidden: true },
    { name: 'value not in the tree', main: bstMain([5, 3, 8], ['root = deleteNode(root, 4);', 'inorder(root);']), expect: '3 5 8', hidden: true },
    { name: 'delete the only node', main: bstMain([9], ['root = deleteNode(root, 9);', 'inorder(root);', 'printf("%d", root == NULL);']), expect: '1', hidden: true },
  ],
  hints: [
    'Walk like a search: if x < root->data, root->left = deleteNode(root->left, x); same for the right. Return root at the end.',
    'Found, and root->left == NULL: save t = root->right, free(root), return t. Same idea when root->right == NULL.',
    'Two children: s = minNode(root->right); root->data = s->data; root->right = deleteNode(root->right, s->data);',
  ],
  solution: CODE.map((l) => l.replace(/\s+\/\/.*$/, '')),
};

const PREDICT: PredictLevel[] = [
  { code: ['// BST of 8, 3, 10', 'root = deleteNode(root, 3);', 'inorder(root);'], output: '8 10', explain: '3 is a leaf: just removed.' },
  { code: ['// BST of 8, 3, 10, 14', 'root = deleteNode(root, 10);', 'printf("%d", root->right->data);'], output: '14', explain: '10 had one child (14), which moves up.' },
  { code: ['// BST of 8, 3, 10, 9', 'root = deleteNode(root, 8);', 'printf("%d", root->data);'], output: '9', explain: 'Two children: the successor (smallest on the right) is 9.' },
  { code: ['// the in-order successor never has…'], output: 'a left child', explain: 'It is the leftmost node of the right subtree, so its left is NULL.' },
];

const BUGS: Bug[] = [
  {
    code: ['if (root->left == NULL) {', '    free(root);', '    return root->right;', '}'],
    question: 'Sometimes the tree gets corrupted after deleting. Why?',
    options: ['root->right is read after free: save it in t first', 'free needs two arguments', 'Return NULL', 'Nothing wrong'],
    answer: 0,
    fix: ['if (root->left == NULL) {', '    struct node *t = root->right;', '    free(root);', '    return t;', '}'],
    explain: 'After free, the node\'s fields are not yours any more.',
  },
  {
    code: ['struct node *s = minNode(root->right);', 'root->data = s->data;'],
    question: 'After deleting a node with two children, one value appears twice. Why?',
    options: ['The successor is copied but never deleted: root->right = deleteNode(root->right, s->data);', 'minNode is wrong', 'Use the left subtree', 'Nothing wrong'],
    answer: 0,
    fix: ['struct node *s = minNode(root->right);', 'root->data = s->data;', 'root->right = deleteNode(root->right, s->data);'],
    explain: 'Copying the value is only half the job: the old successor node must go.',
  },
  {
    code: ['deleteNode(root, 50);', 'inorder(root);'],
    question: 'Deleting the root or a lone node crashes inorder. Why?',
    options: ['The root may change: root = deleteNode(root, 50);', 'inorder is wrong', 'Delete children first', 'Nothing wrong'],
    answer: 0,
    fix: ['root = deleteNode(root, 50);', 'inorder(root);'],
    explain: 'If the root node itself is freed, main must take the new root that is returned.',
  },
];

const FLASH: Flashcard[] = [
  { front: 'Delete a leaf', back: 'free it; parent pointer becomes NULL' },
  { front: 'Delete with one child', back: 'the child moves up into its place' },
  { front: 'Delete with two children', back: 'copy the successor\'s value, then delete the successor' },
  { front: 'In-order successor', back: 'go right once, then left as far as possible' },
  { front: 'Before free', back: 'save the child pointer you still need' },
  { front: 'Call it as', back: 'root = deleteNode(root, x);' },
];

const PANELS = withScenes(STORY, deleteStory());

export function BstDelete({ complete }: LessonContentProps) {
  return (
    <>
      <Section eyebrow="Start here" title="The easy version first">
        <StoryMode id="bst-delete" panels={PANELS} />
        <Formula
          label="The three cases"
          code="leaf → remove      one child → child moves up      two children → copy successor, delete it"
          parts={[
            { text: 'leaf → remove', explain: 'return NULL', color: '#8fe3b4' },
            { text: 'one child → child moves up', explain: 'return the child', color: '#7cb7ff' },
            { text: 'two children → copy successor', explain: 'then delete the successor', color: '#ff9e6b' },
          ]}
        />
      </Section>

      <Section eyebrow="Watch it" title="Watch the three cases">
        <StepperChooser
          id="bst-delete"
          width={800}
          height={380}
          examples={[
            { name: '1. A leaf (20)', code: CODE, steps: leafSteps() },
            { name: '2. One child (60)', code: CODE, steps: oneChildSteps() },
            { name: '3. Two children (50)', code: CODE, steps: twoChildSteps() },
          ]}
        />
        <Callout kind="tip">In case 3, notice that the node at the top is not freed: its VALUE changes to 60, and the old 60 node lower down is the one removed.</Callout>
      </Section>

      <Section eyebrow="Be the algorithm" title="You pick the case">
        <AlgoGame id="bst-delete" title="Delete a leaf, a one-child node and the root" steps={deleteGameSteps()} finish="Leaf: remove. One child: it moves up. Two children: the successor's value moves up and the successor is deleted." />
      </Section>

      <Section eyebrow="See it in a real program" title="Delete the root">
        <MemRunner id="bst-delete" file="delete.c" goal="Build 50 30 70 60 80, delete 50 (two children) and print 30 60 70 80." lines={PROG} maxSteps={4000} />
      </Section>

      <Section eyebrow="Trace it" title="root on every call">
        <MemTrace lines={PROG} watch={['x', 'root']} from={36} note="Each call compares x with its root and goes down one side; the found node is either freed or gets its successor's value." />
      </Section>

      <Section eyebrow="Code it yourself" title="Write deleteNode()">
        <CodeLab mem id="bst-delete" title="deleteNode" task={<>Write <code>deleteNode(root, x)</code> with all three cases. insert, inorder and minNode are ready above. The tests delete the root, a leaf, a one-child node, a missing value and the only node.</>} {...LAB} />
      </Section>

      <Section eyebrow="Complexity" title="How fast is it?">
        <ComplexityCard name="BST delete" best="O(1) for a root with one child" avg="O(log n) for a bushy tree" worst="O(n) for a line" space="O(h) recursion" note="Finding the node and its successor both walk down one path, so delete costs O(height), like search and insert." />
      </Section>

      <Section eyebrow="Guided practice" title="Complete the program">
        <FillBlanks
          id="bst-delete"
          task={<>Complete the found-it part.</>}
          lines={[
            ['if (root->left == NULL) {'],
            ['    struct node *t = ', { id: 'd1', options: ['root->right', 'root->left', 'NULL', 'root'], answer: 'root->right', hint: 'The child that moves up.' }, ';'],
            ['    free(root);  return t;'],
            ['}'],
            ['struct node *s = minNode(', { id: 'd2', options: ['root->right', 'root->left', 'root', 's'], answer: 'root->right', hint: 'Smallest of the RIGHT subtree.' }, ');'],
            ['root->data = ', { id: 'd3', options: ['s->data', 'NULL', 'x', 's'], answer: 's->data', hint: 'Copy the successor\'s value.' }, ';'],
            ['root->right = deleteNode(root->right, ', { id: 'd4', options: ['s->data', 'x', 'root->data + 1', '0'], answer: 's->data', hint: 'Delete the old successor.' }, ');'],
          ]}
          output={'30 60 70 80'}
        />
      </Section>

      <Section eyebrow="Think like the computer" title="Predict the output">
        <PredictOutput id="bst-delete" levels={PREDICT} />
      </Section>

      <Section eyebrow="Debugging" title="Bug hunt">
        <BugHunt id="bst-delete" bugs={BUGS} />
      </Section>

      <Section eyebrow="Remember it" title="Flashcards">
        <FlashCards id="bst-delete" cards={FLASH} />
      </Section>

      <Section eyebrow="Revise in 30 seconds" title="Cheat sheet and common doubts">
        <CheatSheet
          title="BST delete"
          rows={[
            { left: 'Walk', right: 'root->left = deleteNode(root->left, x) …' },
            { left: 'No left', right: 't = root->right; free(root); return t;' },
            { left: 'No right', right: 't = root->left; free(root); return t;' },
            { left: 'Two children', right: 's = minNode(root->right); copy; delete s below' },
            { left: 'Call', right: 'root = deleteNode(root, x);' },
          ]}
          trick={<b>"Leaf goes, child climbs, successor swaps."</b>}
        />
        <Doubts
          items={[
            { q: 'Can I use the predecessor instead?', a: <p>Yes: the BIGGEST value in the LEFT subtree (go left once, then right as far as possible) works just as well. Some programs alternate to keep the tree balanced.</p> },
            { q: 'Why does the "no left child" case also handle leaves?', a: <p>A leaf has no left child, so it enters that branch and returns root-&gt;right, which is NULL. One check covers two cases.</p> },
            { q: 'Can I delete without recursion?', a: <p>Yes, with a parent pointer: walk down keeping track of the parent, then change the parent's left or right directly. It is longer, but uses O(1) extra space.</p> },
          ]}
        />
      </Section>

      <Quiz
        onComplete={complete}
        questions={[
          { q: 'Deleting a leaf…', options: ['needs the successor', 'just removes it', 'moves its parent'], answer: 1, explain: 'Case 1.' },
          { q: 'A node with ONE child is replaced by…', options: ['its child', 'NULL', 'the root'], answer: 0, explain: 'The child moves up.' },
          { q: 'The in-order successor is…', options: ['the biggest in the left subtree', 'the smallest in the right subtree', 'the parent'], answer: 1, explain: 'Right once, then all the way left.' },
          { q: 'Why save t before free(root)?', options: ['speed', 'root\'s fields cannot be read after free', 'to print it'], answer: 1, explain: 'Use-after-free.' },
        ]}
      />
    </>
  );
}
