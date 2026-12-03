import type { GameStep } from './DsaGames';
import { SceneStage } from './MemScene';
import { bst, treePic, type Tree, type TreePicOpts } from './treeSteps';

// ===========================================================================
// "Be the algorithm" games for Module 12 (trees). The student clicks nodes.
// ===========================================================================

const T7 = () => bst([50, 30, 70, 20, 40, 60, 80]);
const IDS = ['n20', 'n30', 'n40', 'n50', 'n60', 'n70', 'n80']; // left to right
const idx = (id: string) => IDS.indexOf(id);

/** A tree picture for a game step; pickable = node ids the student may click. */
const pic = (tree: Tree, root: string | null, o: TreePicOpts = {}, pickable?: string[], w = 560, h = 300) =>
  ({ pick, reveal, wrong }: { pick?: (k: number) => void; reveal?: number; wrong?: number }) => {
    const p = treePic(tree, root, o);
    return (
      <div className="game-pic-scroll">
        <SceneStage f={{ ...p, line: -1, say: '' }} width={w} height={h} pickable={pickable} onPick={pick} reveal={reveal} wrong={wrong} />
      </div>
    );
  };

export function basicsGameSteps(): GameStep[] {
  const { tree, root } = T7();
  return [
    { rows: [], view: pic(tree, root, {}, IDS), prompt: <>Click the <b>root</b> of this tree.</>, ask: { kind: 'cell', answer: idx('n50') }, why: '50 is the root: the only node with no parent, at the top.', hint: 'The node at the very top.', code: 'struct node *root;' },
    { rows: [], view: pic(tree, root, {}, IDS), prompt: <>Click the <b>parent</b> of 40.</>, ask: { kind: 'cell', answer: idx('n30') }, why: '30 points down to 40, so 30 is its parent (and 40 is a child of 30).', code: '30->right == 40' },
    { rows: [], view: pic(tree, root), prompt: <>How many <b>leaves</b> (nodes with no children) does it have?</>, ask: { kind: 'choice', options: ['4', '3', '7'], answer: '4' }, why: '20, 40, 60 and 80 have no children: 4 leaves.', code: 'left == NULL && right == NULL' },
    { rows: [], view: pic(tree, root, { hot: ['n30', 'n20', 'n40'] }), prompt: <>The orange part is the <b>left subtree</b> of which node?</>, ask: { kind: 'choice', options: ['50', '30', '20'], answer: '50' }, why: '30 with its children 20 and 40 hangs off 50\'s left pointer: it is 50\'s left subtree.', code: 'root->left' },
    { rows: [], view: pic(tree, root), prompt: <>Counting levels of nodes, what is the <b>height</b> of this tree?</>, ask: { kind: 'choice', options: ['3', '2', '7'], answer: '3' }, why: 'The longest path from the root down has 3 nodes (for example 50 → 30 → 20), so the height is 3 levels.', code: 'height = levels on the longest path' },
  ];
}

export function binaryCGameSteps(): GameStep[] {
  const { tree, root } = T7();
  return [
    { rows: [], view: pic(tree, root, { ptrs: [{ name: 'root', to: 'n50' }] }, IDS), prompt: <>Click the node <code>root-&gt;left</code>.</>, ask: { kind: 'cell', answer: idx('n30') }, why: 'Follow root\'s left pointer: 30.', code: 'root->left' },
    { rows: [], view: pic(tree, root, { ptrs: [{ name: 'root', to: 'n50' }] }, IDS), prompt: <>Click <code>root-&gt;left-&gt;right</code>.</>, ask: { kind: 'cell', answer: idx('n40') }, why: 'Left to 30, then right to 40.', code: 'root->left->right' },
    { rows: [], view: pic(tree, root, { ptrs: [{ name: 'root', to: 'n50' }] }, IDS), prompt: <>Click <code>root-&gt;right-&gt;left</code>.</>, ask: { kind: 'cell', answer: idx('n60') }, why: 'Right to 70, then left to 60.', code: 'root->right->left' },
    { rows: [], view: pic(tree, root), prompt: <>What is <code>root-&gt;left-&gt;left-&gt;left</code>?</>, ask: { kind: 'choice', options: ['NULL', '20', '10'], answer: 'NULL' }, why: '50 → 30 → 20, and 20 is a leaf, so its left pointer is NULL.', code: '20->left == NULL' },
    { rows: [], view: pic(tree, root), prompt: <>A new node 10 must hang under 20 on the left. Which line?</>, ask: { kind: 'choice', options: ['root->left->left->left = newNode(10);', 'root->left = newNode(10);', 'root = newNode(10);'], answer: 'root->left->left->left = newNode(10);' }, why: 'Walk to 20 (left, left), then set ITS left pointer. Setting root->left would cut off 30\'s whole subtree.', code: 'newNode(10)' },
  ];
}

export function traversalGameSteps(): GameStep[] {
  const { tree, root } = T7();
  return [
    { rows: [], view: pic(tree, root, {}, IDS), prompt: <><b>Preorder</b> (node, left, right): click the FIRST node printed.</>, ask: { kind: 'cell', answer: idx('n50') }, why: 'Preorder prints the node before its subtrees, so the root comes first.', code: 'print; pre(left); pre(right);' },
    { rows: [], view: pic(tree, root, {}, IDS), prompt: <><b>Inorder</b> (left, node, right): click the FIRST node printed.</>, ask: { kind: 'cell', answer: idx('n20') }, why: 'Inorder goes left as far as possible first: 20.', code: 'in(left); print; in(right);' },
    { rows: [], view: pic(tree, root, {}, IDS), prompt: <><b>Postorder</b> (left, right, node): click the LAST node printed.</>, ask: { kind: 'cell', answer: idx('n50') }, why: 'Postorder prints a node after both subtrees, so the root comes last.', code: 'post(left); post(right); print;' },
    { rows: [], view: pic(tree, root), prompt: <>Inorder of this tree prints…</>, ask: { kind: 'choice', options: ['20 30 40 50 60 70 80', '50 30 20 40 70 60 80', '20 40 30 60 80 70 50'], answer: '20 30 40 50 60 70 80' }, why: 'Inorder of a binary search tree is always SORTED.', code: 'inorder(root);' },
    { rows: [], view: pic(tree, root), prompt: <>And postorder prints…</>, ask: { kind: 'choice', options: ['20 40 30 60 80 70 50', '20 30 40 50 60 70 80', '50 30 20 40 70 60 80'], answer: '20 40 30 60 80 70 50' }, why: 'Children before parents: 20 40 then 30, 60 80 then 70, and finally 50.', code: 'postorder(root);' },
  ];
}

export function levelGameSteps(): GameStep[] {
  const { tree, root } = T7();
  return [
    { rows: [], view: pic(tree, root, {}, IDS), prompt: <>Level order uses a queue that starts with the root. Click the first node printed.</>, ask: { kind: 'cell', answer: idx('n50') }, why: 'The root is dequeued and printed first; its children are enqueued.', code: 'q[rear++] = root;' },
    { rows: [], view: pic(tree, root, { tone: { n50: 'good' } }), prompt: <>50 was printed and its children were added. What is in the queue now (front first)?</>, ask: { kind: 'choice', options: ['30 70', '70 30', '20 40 60 80'], answer: '30 70' }, why: 'Left child first, then right child: 30, 70.', code: 'enqueue(left); enqueue(right);' },
    { rows: [], view: pic(tree, root, { tone: { n50: 'good', n30: 'good' } }, IDS), prompt: <>50 and 30 are printed. Click the NEXT node printed.</>, ask: { kind: 'cell', answer: idx('n70') }, why: '70 is at the front of the queue (20 and 40 joined behind it).', hint: 'A queue is first in, first out.', code: 'cur = q[front++];' },
    { rows: [], view: pic(tree, root), prompt: <>The whole level order is…</>, ask: { kind: 'choice', options: ['50 30 70 20 40 60 80', '20 30 40 50 60 70 80', '50 30 20 40 70 60 80'], answer: '50 30 70 20 40 60 80' }, why: 'Level by level, left to right: 50 | 30 70 | 20 40 60 80.', code: 'levelOrder(root);' },
  ];
}

export function bstGameSteps(): GameStep[] {
  const { tree, root } = T7();
  return [
    { rows: [], view: pic(tree, root, { hot: ['n50'] }), prompt: <>Insert <b>65</b>. At 50: go left or right?</>, ask: { kind: 'choice', options: ['right', 'left'], answer: 'right' }, why: '65 > 50: bigger values go right.', code: 'if (x < root->data) left else right' },
    { rows: [], view: pic(tree, root, { hot: ['n70'] }), prompt: <>At 70?</>, ask: { kind: 'choice', options: ['left', 'right'], answer: 'left' }, why: '65 < 70: smaller values go left.', code: 'root->left = insert(root->left, x)' },
    { rows: [], view: pic(tree, root, { hot: ['n60'] }), prompt: <>At 60? Its children are NULL.</>, ask: { kind: 'choice', options: ['65 becomes 60\'s right child', '65 becomes 60\'s left child', '65 replaces 60'], answer: '65 becomes 60\'s right child' }, why: '65 > 60 and 60\'s right is NULL: a new node goes there.', code: 'if (root == NULL) return newNode(x);' },
    { rows: [], view: pic(tree, root, {}, IDS), prompt: <>Search for <b>40</b>. Click the node where the search STOPS.</>, ask: { kind: 'cell', answer: idx('n40') }, why: '50 → left to 30 → right to 40: found after 3 comparisons.', code: 'return search(root->right, x);' },
    { rows: [], view: pic(tree, root), prompt: <>Searching for 45 (not in the tree). How many nodes are compared?</>, ask: { kind: 'choice', options: ['3', '7', '1'], answer: '3' }, why: '50, 30, 40, then 40\'s right is NULL: stop. Only one path is checked, not all 7 nodes.', code: 'if (root == NULL) return 0;' },
  ];
}

export function deleteGameSteps(): GameStep[] {
  const { tree, root } = T7();
  const { tree: t2, root: r2 } = bst([50, 30, 70, 20, 60, 80]);
  return [
    { rows: [], view: pic(tree, root, { hot: ['n20'] }), prompt: <>Delete <b>20</b> (a leaf). What happens?</>, ask: { kind: 'choice', options: ['Just remove it: 30\'s left becomes NULL', 'Move 40 into its place', 'Delete the whole subtree'], answer: 'Just remove it: 30\'s left becomes NULL' }, why: 'Case 1, no children: free it and return NULL to the parent.', code: 'if (left == NULL) return right;  // right is NULL too' },
    { rows: [], view: pic(t2, r2, { hot: ['n30'] }), prompt: <>Delete <b>30</b>, which has ONE child (20). What replaces it?</>, ask: { kind: 'choice', options: ['its child 20 moves up', 'nothing', '50'], answer: 'its child 20 moves up' }, why: 'Case 2, one child: return that child to the parent, so 50\'s left now points to 20.', code: 'struct node *t = root->left; free(root); return t;' },
    { rows: [], view: pic(tree, root, { hot: ['n50'] }, IDS), prompt: <>Delete <b>50</b> (two children). Click the node whose value replaces 50: the smallest in the RIGHT subtree.</>, ask: { kind: 'cell', answer: idx('n60') }, why: '60 is the in-order successor: the smallest value bigger than 50. Everything left is still smaller, everything right still bigger.', hint: 'Go right once, then left as far as possible.', code: 's = minNode(root->right);' },
    { rows: [], view: pic(tree, root, { hot: ['n60'] }), prompt: <>50's value becomes 60. What happens to the old 60 node?</>, ask: { kind: 'choice', options: ['It is deleted from the right subtree', 'It stays: two 60s', 'It moves to the left'], answer: 'It is deleted from the right subtree' }, why: 'root->right = deleteNode(root->right, 60). The successor never has a left child, so it is a leaf or has one child: an easy delete.', code: 'root->right = deleteNode(root->right, s->data);' },
  ];
}

export function heightGameSteps(): GameStep[] {
  const { tree, root } = bst([50, 30, 70, 20, 40, 60, 80, 10]);
  return [
    { rows: [], view: pic(tree, root), prompt: <>height(NULL) = 0 and height(node) = 1 + the bigger child height. What is height(20)?</>, ask: { kind: 'choice', options: ['2', '1', '3'], answer: '2' }, why: '20 has the child 10 (height 1), so 1 + 1 = 2.', code: 'return 1 + max(height(left), height(right));' },
    { rows: [], view: pic(tree, root), prompt: <>Height of the whole tree?</>, ask: { kind: 'choice', options: ['4', '3', '8'], answer: '4' }, why: 'The longest path is 50 → 30 → 20 → 10: 4 levels.', code: 'height(root)' },
    { rows: [], view: pic(tree, root), prompt: <>How many nodes in total (count)?</>, ask: { kind: 'choice', options: ['8', '7', '4'], answer: '8' }, why: 'count = 1 + count(left) + count(right) adds every node once: 8.', code: 'return 1 + count(left) + count(right);' },
    { rows: [], view: pic(tree, root), prompt: <>How many leaves?</>, ask: { kind: 'choice', options: ['4', '5', '3'], answer: '4' }, why: '10, 40, 60 and 80. (20 is not a leaf any more: it has 10.)', code: 'if (!left && !right) return 1;' },
    { rows: [], view: pic(tree, root), prompt: <>Sum of all values?</>, ask: { kind: 'choice', options: ['360', '350', '300'], answer: '360' }, why: '50 + 30 + 70 + 20 + 40 + 60 + 80 + 10 = 360.', code: 'return root->data + sum(left) + sum(right);' },
  ];
}

export function treeInterviewGameSteps(): GameStep[] {
  const { tree, root } = T7();
  const { tree: chainT, root: chainR } = bst([10, 20, 30]);
  return [
    { rows: [], view: pic(tree, root), prompt: <><b>Mirror</b> the tree (swap left and right everywhere). What is root's left child after?</>, ask: { kind: 'choice', options: ['70', '30', '80'], answer: '70' }, why: 'The children of 50 swap: 70 is now on the left.', code: 'swap(root->left, root->right);' },
    { rows: [], view: pic(tree, root), prompt: <>After mirroring, inorder prints…</>, ask: { kind: 'choice', options: ['80 70 60 50 40 30 20', '20 30 40 50 60 70 80', '50 70 30 …'], answer: '80 70 60 50 40 30 20' }, why: 'Mirroring reverses the inorder order.', code: 'mirror(root); inorder(root);' },
    { rows: [], view: pic(chainT, chainR, {}, undefined, 420, 300), prompt: <>Is this tree <b>balanced</b> (every node's left and right heights differ by at most 1)?</>, ask: { kind: 'choice', options: ['No', 'Yes'], answer: 'No' }, why: 'At 10: left height 0, right height 2. They differ by 2. It is really a linked list.', code: 'abs(hl - hr) <= 1' },
    { rows: [], view: pic(tree, root, { hot: ['n20', 'n40'] }, IDS), prompt: <>Lowest common ancestor (LCA) of <b>20</b> and <b>40</b>: click it.</>, ask: { kind: 'cell', answer: idx('n30') }, why: 'In a BST: both are smaller than 50 (go left); at 30 one is smaller and one is bigger, so they split here: 30.', code: 'else return root;  // they split here' },
    { rows: [], view: pic(tree, root, { hot: ['n20', 'n80'] }, IDS), prompt: <>LCA of <b>20</b> and <b>80</b>?</>, ask: { kind: 'cell', answer: idx('n50') }, why: '20 < 50 < 80: they split right at the root.', code: 'lca(root, 20, 80)' },
  ];
}
