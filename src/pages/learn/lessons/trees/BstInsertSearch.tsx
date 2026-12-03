import { Callout, Quiz, Section } from '@/components/learn/LessonKit';
import { withScenes } from '@/components/learn/StoryScene';
import { bstStory } from './treeStories';
import { CheatSheet, Doubts, FillBlanks, Formula, StoryMode, type StoryPanel } from '@/components/learn/EasyKit';
import { BugHunt, FlashCards, PredictOutput, type Bug, type Flashcard, type PredictLevel } from '@/components/learn/ExtraKit';
import { AlgoGame, ComplexityCard } from '@/components/learn/DsaGames';
import { CodeLab } from '@/components/learn/CodeLab';
import { MemRunner } from '@/components/learn/MemRunner';
import { MemTrace } from '@/components/learn/MemTrace';
import { StepperChooser, type DStep } from '@/components/learn/DsaFlow';
import { bstGameSteps } from '@/components/learn/TreeGames';
import { bst, cloneTree, treePic, treeStep, type Tree } from '@/components/learn/treeSteps';
import type { SText, Tone } from '@/components/learn/MemScene';
import { bstMain, INORDER, prelude } from './treeC';
import type { LessonContentProps } from '../../LessonPage';

const STORY: StoryPanel[] = [
  { mood: 'talk', title: 'Guess my number', text: <>"I'm thinking of a number from 1 to 100." Each guess, I say "smaller" or "bigger". You throw away half the numbers every time: that is binary search (Module 8). A <b>binary search tree</b> (BST) builds that game into a tree.</> },
  { mood: 'think', title: 'The BST rule', text: <>For EVERY node: all values in its <b>left</b> subtree are <b>smaller</b>, and all values in its <b>right</b> subtree are <b>bigger</b>.</> },
  { mood: 'work', title: 'Search', text: <>Compare with the node. Equal? Found. Smaller? Go left. Bigger? Go right. Fell off the tree (NULL)? Not there.</> },
  { mood: 'work', title: 'Insert', text: <>Walk exactly like a search. When you fall off the tree, that NULL spot is where the new value belongs: hang a new node there.</> },
  { mood: 'happy', title: 'Only one path', text: <>Each comparison moves one level down and ignores a whole subtree. In a bushy tree of 1,000,000 values that is about 20 steps!</> },
  { mood: 'sad', title: 'The catch', text: <>Insert values that are already sorted (1, 2, 3, 4…) and every node goes right: the tree becomes a line and search is slow again (O(n)). Balanced trees (AVL, red-black) fix that.</> },
];

const INSERT_CODE = [
  'struct node *insert(struct node *root, int x) {',
  '    if (root == NULL) return newNode(x);      // empty spot: the new node goes here',
  '    if (x < root->data)',
  '        root->left = insert(root->left, x);   // smaller: go left',
  '    else',
  '        root->right = insert(root->right, x); // bigger: go right',
  '    return root;',
  '}',
];

const SEARCH_CODE = [
  'int search(struct node *root, int x) {',
  '    struct node *p = root;',
  '    while (p != NULL) {',
  '        if (x == p->data) return 1;     // found',
  '        if (x < p->data) p = p->left;   // smaller: go left',
  '        else p = p->right;              // bigger: go right',
  '    }',
  '    return 0;                           // fell off the tree: not there',
  '}',
];

function insertSteps(): DStep[] {
  const base = bst([50, 30, 70, 20, 40, 60, 80]);
  let tree: Tree = cloneTree(base.tree);
  const root = base.root;
  const S: DStep[] = [];
  const note = (t: string): SText[] => [{ id: 'n', x: 600, y: 90, text: t, tone: 'big' }];
  S.push(treeStep('A binary search tree', treePic(tree, root), -1, <>Left of every node: smaller. Right: bigger. Check 30: its left (20) is smaller, its right (40) bigger. We will insert <b>45</b> and then <b>65</b>.</>, { kind: 'problem' }));
  const doInsert = (x: number, path: string[], side: 'l' | 'r', ask?: boolean) => {
    path.forEach((id, k) => {
      const v = Number(tree[id].v);
      const goLeft = x < v;
      S.push(
        treeStep(`${x} vs ${v}: go ${goLeft ? 'left' : 'right'}`, treePic(tree, root, { hot: [id], tone: Object.fromEntries(path.slice(0, k).map((p) => [p, 'new' as Tone])), texts: note(`insert ${x}`) }), goLeft ? 3 : 5, <>{x} {goLeft ? '<' : '>'} {v}, so {x} belongs in the <b>{goLeft ? 'left' : 'right'}</b> subtree of {v}. The other side is never looked at.</>, {
          kind: 'check',
          mood: 'think',
          ask: ask && k === 1 ? { q: <>{x} is now compared with {v}. Then with which node?</>, options: [tree[path[2]] ? String(tree[path[2]].v) : 'NULL', '50', '80'], answer: 0, explain: <>{x} &gt; {v}, so go right, to {String(tree[path[2]]?.v)}.</> } : undefined,
        }),
      );
    });
    const last = path[path.length - 1];
    const id = `n${x}`;
    tree = cloneTree(tree);
    tree[id] = { id, v: x };
    tree[last][side] = id;
    S.push(treeStep(`NULL spot: ${x} goes here`, treePic(tree, root, { hot: [id], hotEdge: [id], tone: { [id]: 'new' }, texts: note(`insert ${x}`) }), 1, <>{tree[last].v}'s {side === 'l' ? 'left' : 'right'} pointer was NULL: <b>return newNode({x})</b>, and the call above stores it: <code>root-&gt;{side === 'l' ? 'left' : 'right'} = …</code>.</>, { kind: 'rewrite', mood: 'happy' }));
  };
  doInsert(45, ['n50', 'n30', 'n40'], 'r', true);
  doInsert(65, ['n50', 'n70', 'n60'], 'r');
  S.push(treeStep('Still a BST', treePic(tree, root), 6, <>Both new values sit where the BST rule wants them. Inorder would print 20 30 40 45 50 60 65 70 80: still sorted.</>, { kind: 'done', mood: 'celebrate' }));
  return S;
}

function searchSteps(): DStep[] {
  const { tree, root } = bst([50, 30, 70, 20, 40, 60, 80]);
  const S: DStep[] = [];
  const note = (t: string): SText[] => [{ id: 'n', x: 600, y: 90, text: t, tone: 'big' }];
  S.push(treeStep('Search the BST', treePic(tree, root), -1, <>First we search for <b>60</b> (it is there), then for <b>25</b> (it is not).</>, { kind: 'problem' }));
  const walk = (x: number, path: string[], found: boolean) => {
    path.forEach((id, k) => {
      const v = Number(tree[id].v);
      const eq = x === v;
      S.push(
        treeStep(eq ? `${x} == ${v}: found!` : `${x} vs ${v}: go ${x < v ? 'left' : 'right'}`, treePic(tree, root, { hot: [id], ptrs: [{ name: 'p', to: id, hot: true }], tone: eq ? { [id]: 'good' } : Object.fromEntries(path.slice(0, k).map((p) => [p, 'new' as Tone])), texts: note(`search ${x}`) }), eq ? 3 : x < v ? 4 : 5, eq ? <><b>return 1</b> after {k + 1} comparisons. We never looked at the other {7 - k - 1} nodes.</> : <>{x} {x < v ? '<' : '>'} {v}: <b>p = p-&gt;{x < v ? 'left' : 'right'}</b>.</>, {
          kind: eq ? 'done' : 'check',
          mood: eq ? 'celebrate' : 'think',
          ask: !found && k === 1 ? { q: <>25 vs 30. Where does p go next?</>, options: ['left, to 20', 'right, to 40', 'stop'], answer: 0, explain: <>25 &lt; 30: left, to 20.</> } : undefined,
        }),
      );
    });
    if (!found) S.push(treeStep('p is NULL: not found', treePic(tree, root, { ptrs: [{ name: 'p', to: null }], tone: Object.fromEntries(path.map((p) => [p, 'new' as Tone])), texts: note(`search ${x}`) }), 7, <>20's right is NULL, so p becomes NULL and the loop ends: <b>return 0</b>. If 25 were in the tree, it would have to be right there.</>, { kind: 'done', mood: 'happy' }));
  };
  walk(60, ['n50', 'n70', 'n60'], true);
  walk(25, ['n50', 'n30', 'n20'], false);
  return S;
}

const PROG = [
  ...prelude({ insert: true }),
  'int search(struct node *root, int x) {',
  '    struct node *p = root;',
  '    while (p != NULL) {',
  '        if (x == p->data) return 1;',
  '        if (x < p->data) p = p->left;',
  '        else p = p->right;',
  '    }',
  '    return 0;',
  '}',
  '',
  ...bstMain([50, 30, 70, 40], ['printf("%d %d\\n", search(root, 40), search(root, 45));']),
];

const LAB = {
  prelude: [...prelude(), ...INORDER, ''],
  starter: ['struct node *insert(struct node *root, int x) {', '    // put x in the right place and return the root', '    return root;', '}', '', 'int search(struct node *root, int x) {', '    // 1 if x is in the tree, else 0', '    return 0;', '}'],
  sampleMain: bstMain([50, 30, 70, 20, 40], ['inorder(root);']),
  tests: [
    { name: 'inorder after inserts is sorted', main: bstMain([50, 30, 70, 20, 40], ['inorder(root);']), expect: '20 30 40 50 70' },
    { name: 'search found / not found', main: bstMain([8, 3, 10, 6], ['printf("%d %d", search(root, 6), search(root, 7));']), expect: '1 0' },
    { name: 'search in an empty tree', main: bstMain([], ['printf("%d", search(root, 1));']), expect: '0', hidden: true },
    { name: 'sorted inserts make a line, still works', main: bstMain([1, 2, 3, 4], ['inorder(root);', 'printf("%d", search(root, 4));']), expect: '1 2 3 4 1', hidden: true },
  ],
  hints: ['insert: if (root == NULL) return newNode(x);', 'if (x < root->data) root->left = insert(root->left, x); else root->right = insert(root->right, x); return root;', 'search: walk p from root while p != NULL; compare and go left or right; return 0 at the end.'],
  solution: [...INSERT_CODE, '', ...SEARCH_CODE].map((l) => l.replace(/\s+\/\/.*$/, '')),
};

const PREDICT: PredictLevel[] = [
  { code: ['// insert 8, 3, 10, 1 into an empty BST', 'printf("%d", root->left->left->data);'], output: '1', explain: '1 < 8 → left (3), 1 < 3 → left.' },
  { code: ['// BST of 50, 30, 70', 'printf("%d", search(root, 30));'], output: '1', explain: 'Found after 2 comparisons.' },
  { code: ['// a balanced BST with 1023 nodes', '// at most how many comparisons to search?'], output: '10', explain: '10 levels (2¹⁰ − 1 = 1023).' },
  { code: ['// insert 1, 2, 3, 4, 5 (sorted)', '// height of the tree?'], output: '5', explain: 'Every node goes right: a straight line of 5 levels.' },
];

const BUGS: Bug[] = [
  {
    code: ['struct node *insert(struct node *root, int x) {', '    if (root == NULL) return newNode(x);', '    if (x < root->data) insert(root->left, x);', '    else insert(root->right, x);', '    return root;', '}'],
    question: 'Only the first value ever stays in the tree. Why?',
    options: ['The returned subtree is ignored: write root->left = insert(root->left, x)', 'newNode is wrong', 'Use <=', 'Nothing wrong'],
    answer: 0,
    fix: ['struct node *insert(struct node *root, int x) {', '    if (root == NULL) return newNode(x);', '    if (x < root->data) root->left = insert(root->left, x);', '    else root->right = insert(root->right, x);', '    return root;', '}'],
    explain: 'The new node is returned by the deepest call, but nobody stores it in the parent\'s pointer.',
  },
  {
    code: ['while (p != NULL) {', '    if (x == p->data) return 1;', '    if (x > p->data) p = p->left;', '    else p = p->right;', '}'],
    question: 'search fails for values that ARE in the tree. Why?',
    options: ['Directions are swapped: bigger goes RIGHT', 'Missing return 0', 'p should start at NULL', 'Nothing wrong'],
    answer: 0,
    fix: ['while (p != NULL) {', '    if (x == p->data) return 1;', '    if (x < p->data) p = p->left;', '    else p = p->right;', '}'],
    explain: 'The search must follow the same rule insert used: smaller left, bigger right.',
  },
  {
    code: ['root = NULL;', 'insert(root, 50);', 'insert(root, 30);'],
    question: 'root is still NULL after the inserts. Why?',
    options: ['insert returns the (new) root: root = insert(root, 50);', 'NULL cannot be a tree', 'Use search first', 'Nothing wrong'],
    answer: 0,
    fix: ['root = NULL;', 'root = insert(root, 50);', 'root = insert(root, 30);'],
    explain: 'Inserting into an empty tree creates the root, and only the return value carries it back.',
  },
];

const FLASH: Flashcard[] = [
  { front: 'BST rule', back: 'left subtree smaller, right subtree bigger (every node)' },
  { front: 'Search step', back: 'equal → found; smaller → left; bigger → right' },
  { front: 'Insert', back: 'search until NULL, put newNode(x) there' },
  { front: 'Inorder of a BST', back: 'sorted' },
  { front: 'Cost (balanced)', back: 'O(log n) search and insert' },
  { front: 'Cost (a line)', back: 'O(n): sorted inserts make a line' },
];

const PANELS = withScenes(STORY, bstStory());

export function BstInsertSearch({ complete }: LessonContentProps) {
  return (
    <>
      <Section eyebrow="Start here" title="The easy version first">
        <StoryMode id="bst-insert-search" panels={PANELS} />
        <Formula
          label="At every node"
          code="x == data → found      x < data → go left      x > data → go right"
          parts={[
            { text: 'x == data → found', explain: 'stop', color: '#8fe3b4' },
            { text: 'x < data → go left', explain: 'smaller side', color: '#7cb7ff' },
            { text: 'x > data → go right', explain: 'bigger side', color: '#ff9e6b' },
          ]}
        />
      </Section>

      <Section eyebrow="Watch it" title="Watch insert and search follow one path">
        <StepperChooser
          id="bst-insert-search"
          width={760}
          height={360}
          examples={[
            { name: '1. Insert 45 and 65', code: INSERT_CODE, steps: insertSteps() },
            { name: '2. Search 60 and 25', code: SEARCH_CODE, steps: searchSteps() },
          ]}
        />
        <Callout kind="tip">Count the orange nodes: each search or insert touches only ONE path from the root, never the whole tree.</Callout>
      </Section>

      <Section eyebrow="Be the algorithm" title="You find the way">
        <AlgoGame id="bst-insert-search" title="Insert 65, then search" steps={bstGameSteps()} finish="Smaller left, bigger right: one path down, and the NULL at the end is where new values go." />
      </Section>

      <Section eyebrow="See it in a real program" title="Build a BST and search it">
        <MemRunner id="bst-insert-search" file="bst.c" goal="Insert 50, 30, 70, 40, then search for 40 (found) and 45 (not found): prints 1 0." lines={PROG} maxSteps={3000} />
      </Section>

      <Section eyebrow="Trace it" title="p walking down">
        <MemTrace lines={PROG} watch={['x', 'p']} from={24} note="During search, p moves down one level per loop round and stops at the value or at NULL." />
      </Section>

      <Section eyebrow="Code it yourself" title="Write insert() and search()">
        <CodeLab mem id="bst-insert-search" title="insert and search" task={<>Write <code>insert(root, x)</code> (recursive, returns the root) and <code>search(root, x)</code> (1 or 0). The tests check the inorder order and searches, including an empty tree.</>} {...LAB} />
      </Section>

      <Section eyebrow="Complexity" title="How fast is it?">
        <ComplexityCard name="BST insert and search" best="O(1) (at the root)" avg="O(log n) for a bushy tree" worst="O(n) for a line" space="O(h) recursion for insert, O(1) for loop search" note="Each step goes down one level, so the cost is the height h. Random inserts usually give h ≈ 1.4 log₂ n; sorted inserts give h = n. Self-balancing trees keep h ≈ log n always." />
      </Section>

      <Section eyebrow="Guided practice" title="Complete the program">
        <FillBlanks
          id="bst-insert-search"
          task={<>Complete insert.</>}
          lines={[
            ['if (root == NULL) return ', { id: 's1', options: ['newNode(x)', 'NULL', 'root', 'x'], answer: 'newNode(x)', hint: 'The empty spot gets the new node.' }, ';'],
            ['if (x ', { id: 's2', options: ['<', '>', '==', '!='], answer: '<', hint: 'Smaller goes left.' }, ' root->data)'],
            ['    root->left = insert(', { id: 's3', options: ['root->left', 'root->right', 'root', 'NULL'], answer: 'root->left', hint: 'Continue in the left subtree.' }, ', x);'],
            ['else'],
            ['    root->right = insert(root->right, x);'],
            ['return ', { id: 's4', options: ['root', 'NULL', 'x', 'newNode(x)'], answer: 'root', hint: 'The root does not change here.' }, ';'],
          ]}
          output={'1 0'}
        />
      </Section>

      <Section eyebrow="Think like the computer" title="Predict the output">
        <PredictOutput id="bst-insert-search" levels={PREDICT} />
      </Section>

      <Section eyebrow="Debugging" title="Bug hunt">
        <BugHunt id="bst-insert-search" bugs={BUGS} />
      </Section>

      <Section eyebrow="Remember it" title="Flashcards">
        <FlashCards id="bst-insert-search" cards={FLASH} />
      </Section>

      <Section eyebrow="Revise in 30 seconds" title="Cheat sheet and common doubts">
        <CheatSheet
          title="BST"
          rows={[
            { left: 'Rule', right: 'left < node < right' },
            { left: 'Search', right: 'while (p) { == → 1; < → left; > → right }' },
            { left: 'Insert', right: 'NULL → newNode; recurse left/right; return root' },
            { left: 'Use it', right: 'root = insert(root, x);' },
            { left: 'Sorted print', right: 'inorder(root)' },
          ]}
          trick={<b>"Smaller left, bigger right, NULL means here."</b>}
        />
        <Doubts
          items={[
            { q: 'What about duplicate values?', a: <p>Decide one rule and keep it: here equal values go right (the else branch). Some programs ignore duplicates or keep a count in the node instead.</p> },
            { q: 'Is a BST better than a sorted array?', a: <p>Searching is O(log n) in both. But inserting into a sorted array shifts elements (O(n)), while a BST insert is just one new node at the end of a path (O(log n) when balanced).</p> },
            { q: 'How do I find the smallest value?', a: <p>Keep going left until left is NULL: <code>while (p-&gt;left) p = p-&gt;left;</code>. The biggest is all the way right. You will use this in the next lesson.</p> },
          ]}
        />
      </Section>

      <Quiz
        onComplete={complete}
        questions={[
          { q: 'In a BST, values in the left subtree are…', options: ['bigger', 'smaller', 'random'], answer: 1, explain: 'Smaller left, bigger right.' },
          { q: 'Searching for 45 at node 50 goes…', options: ['left', 'right', 'stops'], answer: 0, explain: '45 < 50.' },
          { q: 'Where does insert put a new value?', options: ['at the root', 'at the NULL spot where its search ends', 'at the end of the array'], answer: 1, explain: 'Search until NULL.' },
          { q: 'Inserting 1, 2, 3, 4, 5 in order gives…', options: ['a balanced tree', 'a straight line (slow)', 'an error'], answer: 1, explain: 'Every value goes right.' },
        ]}
      />
    </>
  );
}
