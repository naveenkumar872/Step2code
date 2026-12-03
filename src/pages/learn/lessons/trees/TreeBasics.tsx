import { Callout, Quiz, Section } from '@/components/learn/LessonKit';
import { withScenes } from '@/components/learn/StoryScene';
import { basicsStory } from './treeStories';
import { CheatSheet, Doubts, FillBlanks, Formula, StoryMode, type StoryPanel } from '@/components/learn/EasyKit';
import { BugHunt, FlashCards, PredictOutput, type Bug, type Flashcard, type PredictLevel } from '@/components/learn/ExtraKit';
import { AlgoGame, ComplexityCard } from '@/components/learn/DsaGames';
import { CodeLab } from '@/components/learn/CodeLab';
import { MemRunner } from '@/components/learn/MemRunner';
import { MemTrace } from '@/components/learn/MemTrace';
import { DsaStepper, type DStep } from '@/components/learn/DsaFlow';
import { basicsGameSteps } from '@/components/learn/TreeGames';
import { bst, treePic, treeStep } from '@/components/learn/treeSteps';
import type { Tone } from '@/components/learn/MemScene';
import { prelude } from './treeC';
import type { LessonContentProps } from '../../LessonPage';

const STORY: StoryPanel[] = [
  { mood: 'talk', title: 'A family tree, upside down', text: <>Think of a family tree: grandparents at the top, then their children, then grandchildren. In computing we draw trees <b>upside down</b>: the start (the <b>root</b>) is at the top and the tree grows downwards.</> },
  { mood: 'think', title: 'Not a line any more', text: <>A linked list is a line: each node has ONE next. In a <b>binary tree</b> each node can have up to <b>two</b> children: a <b>left</b> child and a <b>right</b> child.</> },
  { mood: 'work', title: 'Family words', text: <>A node's children are below it; the node above is its <b>parent</b>. Children of the same parent are <b>siblings</b>. A node with no children is a <b>leaf</b>.</> },
  { mood: 'think', title: 'Trees inside trees', text: <>Any node together with everything below it is a tree too: a <b>subtree</b>. The root's left child starts the <b>left subtree</b>. This is why tree code is often recursive.</> },
  { mood: 'happy', title: 'Depth and height', text: <><b>Depth</b> of a node: how many steps down from the root (root depth 0). <b>Height</b> of the tree: how many levels it has on its longest path.</> },
  { mood: 'celebrate', title: 'Trees are everywhere', text: <>Folders on your computer, the HTML of a web page, a family tree, an exam's chapter-topic list, and the fast searching in databases are all trees.</> },
];

const CODE = [
  'struct node {',
  '    int data;',
  '    struct node *left;     // the left child, or NULL',
  '    struct node *right;    // the right child, or NULL',
  '};',
  '',
  'struct node *root;        // the top node of the tree',
];

function wordSteps(): DStep[] {
  const { tree, root } = bst([50, 30, 70, 20, 40, 60, 80]);
  const all = Object.keys(tree);
  const tone = (ids: string[], t: Tone = 'good'): Record<string, Tone> => Object.fromEntries(ids.map((i) => [i, t]));
  const S: DStep[] = [];
  S.push(treeStep('A binary tree', treePic(tree, root), -1, <>7 nodes joined by arrows. Every arrow goes DOWN from a node to one of its children. Each node has at most 2 children.</>, { kind: 'problem' }));
  S.push(treeStep('The root', treePic(tree, root, { hot: ['n50'], ptrs: [{ name: 'root', to: 'n50', hot: true }] }), 6, <><b>50 is the root</b>: the only node with no parent. The program keeps a pointer <code>root</code> to it, and reaches every other node from there.</>, { mood: 'work' }));
  S.push(treeStep('Children: left and right', treePic(tree, root, { hot: ['n30', 'n70'], hotEdge: ['n30', 'n70'], tone: tone(['n50'], 'new') }), 2, <>50 has two <b>children</b>: 30 on the <b>left</b> (its left pointer) and 70 on the <b>right</b> (its right pointer).</>, { mood: 'work' }));
  S.push(
    treeStep('Parent', treePic(tree, root, { hot: ['n30'], tone: tone(['n20', 'n40'], 'new'), hotEdge: ['n20', 'n40'] }), 2, <>30 is the <b>parent</b> of 20 and 40. 20 and 40 are <b>siblings</b>: they share a parent.</>, {
      mood: 'work',
      ask: { q: <>Who is the parent of 60?</>, options: ['70', '50', '80'], answer: 0, explain: <>70: its left pointer points to 60.</> },
    }),
  );
  S.push(treeStep('Leaves', treePic(tree, root, { tone: tone(['n20', 'n40', 'n60', 'n80']) }), 3, <><b>Leaves</b> have no children: both their left and right pointers are NULL. Here: 20, 40, 60 and 80. The others (50, 30, 70) are <b>internal</b> nodes.</>, { kind: 'check', mood: 'happy' }));
  S.push(treeStep('Subtrees', treePic(tree, root, { tone: { ...tone(['n30', 'n20', 'n40']), ...tone(['n70', 'n60', 'n80'], 'new') } }), 2, <>30 with 20 and 40 is the <b>left subtree</b> of 50 (green). 70 with 60 and 80 is the <b>right subtree</b> (orange). Each subtree is a small tree of its own.</>, { mood: 'think' }));
  S.push(
    treeStep('Depth of a node', treePic(tree, root, { hot: ['n40'], hotEdge: ['n30', 'n40'] }), -1, <>The <b>depth</b> of 40 is the number of arrows from the root: 50 → 30 → 40 is 2 arrows, so depth 2. The root has depth 0.</>, {
      kind: 'check',
      mood: 'think',
      ask: { q: <>What is the depth of 70?</>, options: ['1', '2', '0'], answer: 0, explain: <>One arrow from the root: depth 1.</> },
    }),
  );
  S.push(treeStep('Height of the tree', treePic(tree, root, { hot: all }), -1, <>The tree has 3 <b>levels</b> (50 | 30 70 | 20 40 60 80), so its <b>height</b> is 3. (Some books count arrows instead and say 2: always check which one is meant.)</>, { kind: 'done', mood: 'celebrate' }));
  return S;
}

const PROG = [
  '#include <stdio.h>',
  '#include <stdlib.h>',
  '',
  'struct node {',
  '    int data;',
  '    struct node *left;',
  '    struct node *right;',
  '};',
  '',
  'int main() {',
  '    struct node *root = malloc(sizeof(struct node));',
  '    struct node *a = malloc(sizeof(struct node));',
  '    struct node *b = malloc(sizeof(struct node));',
  '    root->data = 50;  a->data = 30;  b->data = 70;',
  '    root->left = a;',
  '    root->right = b;',
  '    a->left = NULL;  a->right = NULL;',
  '    b->left = NULL;  b->right = NULL;',
  '    printf("root %d, left %d, right %d\\n", root->data, root->left->data, root->right->data);',
  '    return 0;',
  '}',
];

const LAB = {
  prelude: prelude(),
  starter: ['int countChildren(struct node *n) {', '    // return 0, 1 or 2: how many children n has', '    return 0;', '}'],
  sampleMain: ['int main() {', '    struct node *r = newNode(1);', '    r->left = newNode(2);', '    printf("%d", countChildren(r));', '    return 0;', '}'],
  tests: [
    { name: 'only a left child', main: ['int main() {', '    struct node *r = newNode(1);', '    r->left = newNode(2);', '    printf("%d", countChildren(r));', '    return 0;', '}'], expect: '1' },
    { name: 'two children', main: ['int main() {', '    struct node *r = newNode(1);', '    r->left = newNode(2);', '    r->right = newNode(3);', '    printf("%d", countChildren(r));', '    return 0;', '}'], expect: '2' },
    { name: 'a leaf', main: ['int main() {', '    printf("%d", countChildren(newNode(5)));', '    return 0;', '}'], expect: '0', hidden: true },
    { name: 'only a right child', main: ['int main() {', '    struct node *r = newNode(1);', '    r->right = newNode(9);', '    printf("%d", countChildren(r));', '    return 0;', '}'], expect: '1', hidden: true },
  ],
  hints: ['Start with int c = 0;', 'if (n->left != NULL) c++;  and the same for n->right.', 'return c;'],
  solution: ['int countChildren(struct node *n) {', '    int c = 0;', '    if (n->left != NULL) c++;', '    if (n->right != NULL) c++;', '    return c;', '}'],
};

const PREDICT: PredictLevel[] = [
  { code: ['// tree: 50 (30, 70)', 'printf("%d", root->right->data);'], output: '70', explain: 'The right child of the root.' },
  { code: ['// tree: 50 (30 (20, 40), 70)', 'printf("%d", root->left->right->data);'], output: '40', explain: 'Left to 30, then right to 40.' },
  { code: ['// a binary tree with 3 levels, full', '// how many nodes at most?'], output: '7', explain: '1 + 2 + 4 = 7. Each level can hold twice as many as the one above.' },
  { code: ['// node 20 is a leaf', 'printf("%d", n20->left == NULL);'], output: '1', explain: 'A leaf has no children: both pointers are NULL (true = 1).' },
];

const BUGS: Bug[] = [
  {
    code: ['struct node *n = malloc(sizeof(struct node));', 'n->data = 5;', '// n->left and n->right are never set'],
    question: 'Later code crashes when it walks to n->left. Why?',
    options: ['left and right hold garbage: set them to NULL', 'data should be 0', 'malloc is wrong', 'Nothing wrong'],
    answer: 0,
    fix: ['struct node *n = malloc(sizeof(struct node));', 'n->data = 5;', 'n->left = NULL;', 'n->right = NULL;'],
    explain: 'malloc does not clear memory. A garbage pointer looks like a real child and leads anywhere.',
  },
  {
    code: ['int isLeaf(struct node *n) {', '    return n->left == NULL || n->right == NULL;', '}'],
    question: 'A node with only a left child is called a leaf. Why?',
    options: ['A leaf needs BOTH pointers NULL: use &&', 'Use !=', 'n is NULL', 'Nothing wrong'],
    answer: 0,
    fix: ['int isLeaf(struct node *n) {', '    return n->left == NULL && n->right == NULL;', '}'],
    explain: 'With ||, one missing child is enough to say "leaf", which is wrong.',
  },
  {
    code: ['struct node {', '    int data;', '    struct node left;', '    struct node right;', '};'],
    question: 'This does not compile. Why?',
    options: ['A struct cannot contain itself: use pointers struct node *left, *right', 'data must be first', 'Use typedef', 'Nothing wrong'],
    answer: 0,
    fix: ['struct node {', '    int data;', '    struct node *left;', '    struct node *right;', '};'],
    explain: 'A node holding whole nodes would be infinitely big. It holds the ADDRESSES of its children.',
  },
];

const FLASH: Flashcard[] = [
  { front: 'Root', back: 'the top node; it has no parent' },
  { front: 'Leaf', back: 'a node with no children (left and right are NULL)' },
  { front: 'Binary tree', back: 'each node has at most 2 children: left and right' },
  { front: 'Subtree', back: 'a node with everything below it' },
  { front: 'Depth of a node', back: 'arrows from the root (root = 0)' },
  { front: 'Height of the tree', back: 'number of levels on the longest path' },
];

const PANELS = withScenes(STORY, basicsStory());

export function TreeBasics({ complete }: LessonContentProps) {
  return (
    <>
      <Section eyebrow="Start here" title="The easy version first">
        <StoryMode id="tree-basics" panels={PANELS} />
        <Formula
          label="A tree node in C"
          code="struct node {  int data;  struct node *left;  struct node *right;  };"
          parts={[
            { text: 'int data', explain: 'the value stored', color: '#8fe3b4' },
            { text: 'struct node *left', explain: 'address of the left child', color: '#7cb7ff' },
            { text: 'struct node *right', explain: 'address of the right child', color: '#ff9e6b' },
          ]}
        />
      </Section>

      <Section eyebrow="Watch it" title="Tree words, one at a time">
        <DsaStepper id="tree-basics" code={CODE} steps={wordSteps()} width={560} height={340} />
        <Callout kind="tip">Every word here describes a position: root (top), leaf (bottom), parent (above), child (below), sibling (same parent).</Callout>
      </Section>

      <Section eyebrow="Be the algorithm" title="You name the parts">
        <AlgoGame id="tree-basics" title="Find root, parent, leaves and height" steps={basicsGameSteps()} finish="Root at the top, leaves at the bottom, and every node starts a subtree of its own." />
      </Section>

      <Section eyebrow="See it in a real program" title="Build a tiny tree by hand">
        <MemRunner id="tree-basics" file="tree.c" goal="Make a root with a left and a right child and print all three values." lines={PROG} maxSteps={1500} />
      </Section>

      <Section eyebrow="Trace it" title="root and its children">
        <MemTrace lines={PROG} watch={['root', 'a', 'b']} from={10} note="root, a and b each point to a node on the heap; root->left and root->right then point to a and b." />
      </Section>

      <Section eyebrow="Code it yourself" title="Count the children">
        <CodeLab mem id="tree-basics" title="countChildren" task={<>Write <code>countChildren(n)</code>: return how many children node n has: 0 (a leaf), 1 or 2. newNode() is ready above and sets both children to NULL.</>} {...LAB} />
      </Section>

      <Section eyebrow="Complexity" title="How big can a tree get?">
        <ComplexityCard name="Binary tree sizes" best="height ≈ log₂ n (bushy, balanced)" avg="depends on the shape" worst="height = n (a straight line)" space="O(n) nodes" note="A full tree with h levels holds 2ʰ − 1 nodes: 3 levels hold 7, 10 levels hold 1023, 20 levels over a million. That is why bushy trees can be searched so fast (Module 12, lesson 5)." />
      </Section>

      <Section eyebrow="Guided practice" title="Complete the program">
        <FillBlanks
          id="tree-basics"
          task={<>Write isLeaf and link two children.</>}
          lines={[
            ['int isLeaf(struct node *n) {'],
            ['    return n->left == NULL ', { id: 't1', options: ['&&', '||', '==', '!='], answer: '&&', hint: 'BOTH children missing.' }, ' n->right == NULL;'],
            ['}'],
            ['root->', { id: 't2', options: ['left', 'right', 'next', 'data'], answer: 'left', hint: 'The smaller child goes left here.' }, ' = newNode(30);'],
            ['root->right = ', { id: 't3', options: ['newNode(70)', 'NULL', '70', 'root'], answer: 'newNode(70)', hint: 'A new node.' }, ';'],
          ]}
          output={'root 50, left 30, right 70'}
        />
      </Section>

      <Section eyebrow="Think like the computer" title="Predict the output">
        <PredictOutput id="tree-basics" levels={PREDICT} />
      </Section>

      <Section eyebrow="Debugging" title="Bug hunt">
        <BugHunt id="tree-basics" bugs={BUGS} />
      </Section>

      <Section eyebrow="Remember it" title="Flashcards">
        <FlashCards id="tree-basics" cards={FLASH} />
      </Section>

      <Section eyebrow="Revise in 30 seconds" title="Cheat sheet and common doubts">
        <CheatSheet
          title="Tree words"
          rows={[
            { left: 'Root', right: 'top node, no parent' },
            { left: 'Leaf', right: 'left == NULL && right == NULL' },
            { left: 'Children', right: 'n->left, n->right' },
            { left: 'Depth', right: 'arrows from the root' },
            { left: 'Height', right: 'levels on the longest path' },
          ]}
          trick={<b>"Root on top, leaves at the bottom."</b>}
        />
        <Doubts
          items={[
            { q: 'Can a node have more than 2 children?', a: <p>In a general tree, yes (like folders). A <b>binary</b> tree allows at most 2. Most interview and exam questions use binary trees.</p> },
            { q: 'Is a linked list a tree?', a: <p>Yes, a very thin one: every node has at most one child. That is the worst shape for searching (height n).</p> },
            { q: 'Height: count nodes or arrows?', a: <p>Both are used! "Levels/nodes on the longest path" (a single node has height 1) or "arrows on the longest path" (a single node has height 0). This course counts levels; just be consistent.</p> },
          ]}
        />
      </Section>

      <Quiz
        onComplete={complete}
        questions={[
          { q: 'A node with no children is a…', options: ['root', 'leaf', 'parent'], answer: 1, explain: 'Both pointers are NULL.' },
          { q: 'In a binary tree, a node has at most…', options: ['1 child', '2 children', 'any number'], answer: 1, explain: 'left and right.' },
          { q: 'The root…', options: ['has no parent', 'has no children', 'is always a leaf'], answer: 0, explain: 'It is the top.' },
          { q: 'Why does a node store POINTERS to its children?', options: ['to save typing', 'a struct cannot contain itself; it stores addresses', 'for speed only'], answer: 1, explain: 'Addresses link the nodes.' },
        ]}
      />
    </>
  );
}
