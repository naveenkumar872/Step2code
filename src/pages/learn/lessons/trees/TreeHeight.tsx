import { Callout, Quiz, Section } from '@/components/learn/LessonKit';
import { withScenes } from '@/components/learn/StoryScene';
import { heightStory } from './treeStories';
import { CheatSheet, Doubts, FillBlanks, Formula, StoryMode, type StoryPanel } from '@/components/learn/EasyKit';
import { BugHunt, FlashCards, PredictOutput, type Bug, type Flashcard, type PredictLevel } from '@/components/learn/ExtraKit';
import { AlgoGame, ComplexityCard } from '@/components/learn/DsaGames';
import { CodeLab } from '@/components/learn/CodeLab';
import { MemRunner } from '@/components/learn/MemRunner';
import { MemTrace } from '@/components/learn/MemTrace';
import { StepperChooser, type DStep } from '@/components/learn/DsaFlow';
import { heightGameSteps } from '@/components/learn/TreeGames';
import { bst, layout, treePic, treeStep } from '@/components/learn/treeSteps';
import type { SText, Tone } from '@/components/learn/MemScene';
import { bstMain, prelude } from './treeC';
import type { LessonContentProps } from '../../LessonPage';

const STORY: StoryPanel[] = [
  { mood: 'talk', title: 'Ask your children', text: <>A manager wants to know how many people work under her. She asks her two team leads, adds their answers, and adds 1 for herself. The team leads do exactly the same with THEIR people. That is how tree questions are answered: <b>ask the subtrees, then combine</b>.</> },
  { mood: 'think', title: 'Height', text: <>height(node) = 1 + the bigger of height(left) and height(right). An empty tree (NULL) has height 0.</> },
  { mood: 'work', title: 'Count and sum', text: <>count(node) = 1 + count(left) + count(right). sum(node) = data + sum(left) + sum(right). Same shape, different combine step.</> },
  { mood: 'happy', title: 'Leaves', text: <>leaves(NULL) = 0. A node with no children is 1 leaf. Otherwise leaves(left) + leaves(right).</> },
  { mood: 'think', title: 'Answers flow upwards', text: <>The answers start at the bottom (the NULLs and leaves) and travel up the call stack, each node combining what its children returned. This is postorder thinking.</> },
  { mood: 'celebrate', title: 'One pattern, many questions', text: <>Maximum value, number of nodes at depth k, "is this tree balanced?", diameter… all use this same three-line pattern.</> },
];

const HEIGHT_CODE = [
  'int height(struct node *r) {',
  '    if (r == NULL) return 0;              // an empty tree has height 0',
  '    int hl = height(r->left);             // height of the left subtree',
  '    int hr = height(r->right);            // height of the right subtree',
  '    return 1 + (hl > hr ? hl : hr);       // this node + the taller side',
  '}',
];

const LEAVES_CODE = [
  'int leaves(struct node *r) {',
  '    if (r == NULL) return 0;                           // no node, no leaf',
  '    if (r->left == NULL && r->right == NULL) return 1; // a leaf',
  '    return leaves(r->left) + leaves(r->right);         // add up both sides',
  '}',
];

function recSteps(kind: 'height' | 'leaves'): DStep[] {
  const { tree, root } = bst([40, 20, 60, 10, 30, 70, 25]);
  const { pos } = layout(tree, root);
  const val: Record<string, number> = {};
  const stack: string[] = [];
  const S: DStep[] = [];
  const labels = (): SText[] => Object.entries(val).map(([id, v]) => ({ id: `v.${id}`, x: pos[id].x + 8, y: pos[id].y + 46, text: kind === 'height' ? `h=${v}` : `${v} leaf${v === 1 ? '' : 'ves'}`, tone: 'good' }));
  const pic = (cur: string | null, ret = false) => treePic(tree, root, { hot: cur ? [cur] : [], tone: Object.fromEntries(Object.keys(val).map((d) => [d, 'good' as Tone])), stack: [...stack], texts: labels(), ptrs: cur ? [{ name: 'r', to: cur, hot: ret }] : [] });
  S.push(treeStep(kind === 'height' ? 'What is the height?' : 'How many leaves?', pic(null), -1, kind === 'height' ? <>Each call asks its two subtrees for their height and adds 1. The green labels show the answers as they come back up.</> : <>Each call asks its two subtrees how many leaves they have and adds them up. A leaf answers 1.</>, { kind: 'problem' }));
  const rec = (id: string): number => {
    const n = tree[id];
    stack.push(`${kind}(${n.v})`);
    S.push(treeStep(`Call ${kind}(${n.v})`, pic(id), 0, <>A call for <b>{n.v}</b> goes on the stack. {n.l || n.r ? 'It must wait for its children\'s answers first.' : 'It is a leaf.'}</>, { mood: 'work' }));
    const l = n.l ? rec(n.l) : 0;
    const r = n.r ? rec(n.r) : 0;
    const isLeaf = !n.l && !n.r;
    const v = kind === 'height' ? 1 + Math.max(l, r) : isLeaf ? 1 : l + r;
    val[id] = v;
    stack.pop();
    S.push(
      treeStep(
        `${kind}(${n.v}) returns ${v}`,
        pic(id, true),
        kind === 'height' ? 4 : isLeaf ? 2 : 3,
        kind === 'height' ? <>Left gives {l}, right gives {r}{!n.l || !n.r ? ' (a NULL side counts 0)' : ''}. 1 + max({l}, {r}) = <b>{v}</b>.</> : isLeaf ? <>{n.v} has no children: it is <b>1</b> leaf.</> : <>Left subtree has {l}, right subtree has {r}: <b>{v}</b> leaves.</>,
        {
          kind: 'rewrite',
          mood: 'happy',
          ask:
            kind === 'height' && n.v === 30
              ? { q: <>20's children answered: 10 gives 1, 30 gives 2. What will height(20) return?</>, options: ['3', '2', '4'], answer: 0, explain: <>1 + max(1, 2) = 3.</> }
              : kind === 'leaves' && n.v === 25
                ? { q: <>25 is a leaf. How many leaves will leaves(30) return?</>, options: ['1', '2', '0'], answer: 0, explain: <>30 has only the leaf 25 below it: 1 leaf. 30 itself is not a leaf (it has a child).</> }
                : undefined,
        },
      ),
    );
    return v;
  };
  const total = rec(root);
  S.push(treeStep(kind === 'height' ? `Height = ${total}` : `${total} leaves`, pic(null), -1, kind === 'height' ? <>The root returns <b>{total}</b>: the longest path is 40 → 20 → 30 → 25, 4 levels. Every node was visited once.</> : <>The root returns <b>{total}</b>: the leaves are 10, 25 and 70.</>, { kind: 'done', mood: 'celebrate', out: String(total) }));
  return S;
}

const PROG = [
  ...prelude({ insert: true }),
  'int height(struct node *r) {',
  '    if (r == NULL) return 0;',
  '    int hl = height(r->left);',
  '    int hr = height(r->right);',
  '    return 1 + (hl > hr ? hl : hr);',
  '}',
  '',
  'int count(struct node *r) {',
  '    if (r == NULL) return 0;',
  '    return 1 + count(r->left) + count(r->right);',
  '}',
  '',
  ...bstMain([40, 20, 60, 10], ['printf("height %d, count %d\\n", height(root), count(root));']),
];

const LAB = {
  prelude: prelude({ insert: true }),
  starter: ['int height(struct node *r) {', '    // number of levels on the longest path; an empty tree is 0', '    return 0;', '}'],
  sampleMain: bstMain([40, 20, 60, 10, 30, 70, 25], ['printf("%d", height(root));']),
  tests: [
    { name: 'uneven tree → 4', main: bstMain([40, 20, 60, 10, 30, 70, 25], ['printf("%d", height(root));']), expect: '4' },
    { name: 'full tree of 7 → 3', main: bstMain([50, 30, 70, 20, 40, 60, 80], ['printf("%d", height(root));']), expect: '3' },
    { name: 'a line of 5 → 5', main: bstMain([1, 2, 3, 4, 5], ['printf("%d", height(root));']), expect: '5', hidden: true },
    { name: 'one node → 1', main: bstMain([9], ['printf("%d", height(root));']), expect: '1', hidden: true },
    { name: 'empty → 0', main: bstMain([], ['printf("%d", height(root));']), expect: '0', hidden: true },
  ],
  hints: ['Base case: if (r == NULL) return 0;', 'int hl = height(r->left); int hr = height(r->right);', 'return 1 + (hl > hr ? hl : hr);'],
  solution: HEIGHT_CODE.map((l) => l.replace(/\s+\/\/.*$/, '')),
};

const PREDICT: PredictLevel[] = [
  { code: ['// tree: 2 (1, 3)', 'printf("%d", height(root));'], output: '2', explain: '2 levels.' },
  { code: ['// BST of 8, 3, 10, 1', 'printf("%d", count(root));'], output: '4', explain: '1 + count(left) + count(right) adds every node.' },
  { code: ['// BST of 8, 3, 10, 1, 6', 'printf("%d", leaves(root));'], output: '3', explain: '1, 6 and 10.' },
  { code: ['// BST of 5, 3, 8', '// sum = data + sum(left) + sum(right)'], output: '16', explain: '5 + 3 + 8.' },
];

const BUGS: Bug[] = [
  {
    code: ['int height(struct node *r) {', '    if (r == NULL) return 0;', '    return height(r->left) + height(r->right);', '}'],
    question: 'Every tree gets height 0. Why?',
    options: ['It never adds 1 for the node, and it should take the MAX, not the sum', 'The base case is wrong', 'Use r->data', 'Nothing wrong'],
    answer: 0,
    fix: ['int height(struct node *r) {', '    if (r == NULL) return 0;', '    int hl = height(r->left), hr = height(r->right);', '    return 1 + (hl > hr ? hl : hr);', '}'],
    explain: 'Height follows the taller side and counts this level: 1 + max(…).',
  },
  {
    code: ['int leaves(struct node *r) {', '    if (r->left == NULL && r->right == NULL) return 1;', '    return leaves(r->left) + leaves(r->right);', '}'],
    question: 'This crashes on a node with only one child. Why?',
    options: ['The NULL side is called and r->left is read on NULL: add if (r == NULL) return 0; first', 'Use || instead', 'Return 0 for leaves', 'Nothing wrong'],
    answer: 0,
    fix: ['int leaves(struct node *r) {', '    if (r == NULL) return 0;', '    if (r->left == NULL && r->right == NULL) return 1;', '    return leaves(r->left) + leaves(r->right);', '}'],
    explain: 'A one-child node calls leaves(NULL) on its empty side.',
  },
  {
    code: ['int count(struct node *r) {', '    if (r == NULL) return 0;', '    return count(r->left) + count(r->right);', '}'],
    question: 'count always returns 0. Why?',
    options: ['The node itself is never counted: return 1 + …', 'Use height', 'Base case should return 1', 'Nothing wrong'],
    answer: 0,
    fix: ['int count(struct node *r) {', '    if (r == NULL) return 0;', '    return 1 + count(r->left) + count(r->right);', '}'],
    explain: 'Every node must add 1 for itself, otherwise only zeros are ever added.',
  },
];

const FLASH: Flashcard[] = [
  { front: 'height(NULL)', back: '0' },
  { front: 'height(node)', back: '1 + max(height(left), height(right))' },
  { front: 'count(node)', back: '1 + count(left) + count(right)' },
  { front: 'leaves(node)', back: 'leaf → 1, else leaves(left) + leaves(right)' },
  { front: 'sum(node)', back: 'data + sum(left) + sum(right)' },
  { front: 'Cost', back: 'O(n): every node once' },
];

const PANELS = withScenes(STORY, heightStory());

export function TreeHeight({ complete }: LessonContentProps) {
  return (
    <>
      <Section eyebrow="Start here" title="The easy version first">
        <StoryMode id="tree-height" panels={PANELS} />
        <Formula
          label="The pattern"
          code="if (r == NULL) return base;     a = f(left);  b = f(right);     return combine(r, a, b);"
          parts={[
            { text: 'return base', explain: 'answer for an empty tree', color: '#8fe3b4' },
            { text: 'a = f(left); b = f(right)', explain: 'ask both subtrees', color: '#7cb7ff' },
            { text: 'combine(r, a, b)', explain: 'height: 1 + max, count: 1 + a + b', color: '#ff9e6b' },
          ]}
        />
      </Section>

      <Section eyebrow="Watch it" title="Watch the answers climb up">
        <StepperChooser
          id="tree-height"
          width={680}
          height={460}
          examples={[
            { name: '1. Height', code: HEIGHT_CODE, steps: recSteps('height') },
            { name: '2. Count leaves', code: LEAVES_CODE, steps: recSteps('leaves') },
          ]}
        />
        <Callout kind="tip">The green labels appear from the bottom up: a node can only answer after both of its children have answered.</Callout>
      </Section>

      <Section eyebrow="Be the algorithm" title="You compute the answers">
        <AlgoGame id="tree-height" title="Height, count, leaves and sum" steps={heightGameSteps()} finish="Ask the subtrees, then combine: 1 + max for height, 1 + a + b for count, a + b for leaves." />
      </Section>

      <Section eyebrow="See it in a real program" title="Height and count of a small BST">
        <MemRunner id="tree-height" file="height.c" goal="Insert 40, 20, 60, 10 and print height 3, count 4." lines={PROG} maxSteps={4000} />
      </Section>

      <Section eyebrow="Trace it" title="hl and hr on the way back">
        <MemTrace lines={PROG} watch={['r', 'hl', 'hr']} from={24} note="hl and hr are filled in only after the child calls return: watch them appear from the leaves upwards." />
      </Section>

      <Section eyebrow="Code it yourself" title="Write height()">
        <CodeLab mem id="tree-height" title="height" task={<>Write <code>height(r)</code>: the number of levels on the longest path (an empty tree is 0, one node is 1). The tests include a straight line, one node and an empty tree.</>} {...LAB} />
      </Section>

      <Section eyebrow="Complexity" title="How fast is it?">
        <ComplexityCard name="Height, count, leaves, sum" best="O(n)" avg="O(n)" worst="O(n)" space="O(h) call stack" note="Each node is visited once and does O(1) work after its children answer. The stack is as deep as the tree is tall." />
      </Section>

      <Section eyebrow="Guided practice" title="Complete the program">
        <FillBlanks
          id="tree-height"
          task={<>Complete count and leaves.</>}
          lines={[
            ['int count(struct node *r) {'],
            ['    if (r == NULL) return ', { id: 'c1', options: ['0', '1', '-1', 'r'], answer: '0', hint: 'An empty tree has no nodes.' }, ';'],
            ['    return ', { id: 'c2', options: ['1 + count(r->left) + count(r->right)', 'count(r->left) + count(r->right)', '1', 'count(r->left)'], answer: '1 + count(r->left) + count(r->right)', hint: 'This node plus both sides.' }, ';'],
            ['}'],
            ['int leaves(struct node *r) {'],
            ['    if (r == NULL) return 0;'],
            ['    if (r->left == NULL && r->right == NULL) return ', { id: 'c3', options: ['1', '0', '2', 'r->data'], answer: '1', hint: 'A leaf counts as one.' }, ';'],
            ['    return leaves(r->left) + leaves(r->right);'],
            ['}'],
          ]}
          output={'height 3, count 4'}
        />
      </Section>

      <Section eyebrow="Think like the computer" title="Predict the output">
        <PredictOutput id="tree-height" levels={PREDICT} />
      </Section>

      <Section eyebrow="Debugging" title="Bug hunt">
        <BugHunt id="tree-height" bugs={BUGS} />
      </Section>

      <Section eyebrow="Remember it" title="Flashcards">
        <FlashCards id="tree-height" cards={FLASH} />
      </Section>

      <Section eyebrow="Revise in 30 seconds" title="Cheat sheet and common doubts">
        <CheatSheet
          title="Tree recursion"
          rows={[
            { left: 'Height', right: 'NULL → 0;  1 + max(hl, hr)' },
            { left: 'Count', right: 'NULL → 0;  1 + a + b' },
            { left: 'Leaves', right: 'NULL → 0; leaf → 1; a + b' },
            { left: 'Sum', right: 'NULL → 0;  data + a + b' },
            { left: 'Max value', right: 'NULL → INT_MIN;  max(data, a, b)' },
          ]}
          trick={<b>"Ask the children, then combine."</b>}
        />
        <Doubts
          items={[
            { q: 'What is the diameter of a tree?', a: <p>The longest path between ANY two nodes. At each node it could go through that node: height(left) + height(right) + 1. Compute heights and keep the biggest such sum: a famous interview question.</p> },
            { q: 'Why not compute height with a loop?', a: <p>You can, with level order: count how many levels the queue goes through. Recursion is shorter and shows the "ask the children" idea clearly.</p> },
            { q: 'Can these be done in one pass?', a: <p>Yes: return a struct with height, count and sum together, or pass pointers to counters. Each node is still visited once.</p> },
          ]}
        />
      </Section>

      <Quiz
        onComplete={complete}
        questions={[
          { q: 'height(NULL) is…', options: ['0', '1', '-1'], answer: 0, explain: 'An empty tree has no levels.' },
          { q: 'height(node) = …', options: ['height(left) + height(right)', '1 + max(height(left), height(right))', '1 + height(left)'], answer: 1, explain: 'This level plus the taller side.' },
          { q: 'count(node) = …', options: ['1 + count(left) + count(right)', 'count(left) * 2', '2'], answer: 0, explain: 'Every node counts itself.' },
          { q: 'These functions visit each node…', options: ['once', 'twice', 'log n times'], answer: 0, explain: 'O(n).' },
        ]}
      />
    </>
  );
}
