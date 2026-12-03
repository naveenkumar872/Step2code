import { Callout, Quiz, Section } from '@/components/learn/LessonKit';
import { withScenes } from '@/components/learn/StoryScene';
import { interviewStory } from './treeStories';
import { CheatSheet, Doubts, FillBlanks, Formula, StoryMode, type StoryPanel } from '@/components/learn/EasyKit';
import { BugHunt, FlashCards, PredictOutput, type Bug, type Flashcard, type PredictLevel } from '@/components/learn/ExtraKit';
import { AlgoGame, ComplexityCard } from '@/components/learn/DsaGames';
import { CodeLab } from '@/components/learn/CodeLab';
import { MemRunner } from '@/components/learn/MemRunner';
import { MemTrace } from '@/components/learn/MemTrace';
import { StepperChooser, type DStep } from '@/components/learn/DsaFlow';
import { treeInterviewGameSteps } from '@/components/learn/TreeGames';
import { bst, cloneTree, layout, treePic, treeStep } from '@/components/learn/treeSteps';
import type { SText, Tone } from '@/components/learn/MemScene';
import { bstMain, prelude } from './treeC';
import type { LessonContentProps } from '../../LessonPage';

const STORY: StoryPanel[] = [
  { mood: 'talk', title: 'Three famous questions', text: <>Interviewers love trees because short recursive answers show clear thinking. Today: <b>mirror</b> a tree, check if it is <b>balanced</b>, and find the <b>lowest common ancestor</b> in a BST.</> },
  { mood: 'think', title: 'Mirror', text: <>Stand the tree in front of a mirror: left and right swap at EVERY node. So: swap this node's two children, then mirror both subtrees.</> },
  { mood: 'work', title: 'Balanced', text: <>A tree is balanced when, at every node, the left and right heights differ by at most 1. Use height() from the last lesson.</> },
  { mood: 'think', title: 'Common ancestor', text: <>In a family tree, the lowest common ancestor of two cousins is the closest grandparent they share. In a BST, it is the first node where the two values go different ways.</> },
  { mood: 'happy', title: 'BST makes it easy', text: <>If both values are smaller than the node, the answer is on the left. Both bigger: on the right. Otherwise they split here, so this node IS the answer.</> },
  { mood: 'celebrate', title: 'Same skills', text: <>All three use what you already know: recursion on left and right, the BST rule, and height. Nothing new to memorise, only new combinations.</> },
];

const MIRROR_CODE = [
  'void mirror(struct node *r) {',
  '    if (r == NULL) return;                 // nothing to flip',
  '    struct node *t = r->left;              // swap the two children',
  '    r->left = r->right;',
  '    r->right = t;',
  '    mirror(r->left);                       // then flip both subtrees',
  '    mirror(r->right);',
  '}',
];

const LCA_CODE = [
  'struct node *lca(struct node *r, int a, int b) {',
  '    while (r != NULL) {',
  '        if (a < r->data && b < r->data) r = r->left;        // both on the left',
  '        else if (a > r->data && b > r->data) r = r->right;  // both on the right',
  '        else return r;                                      // they split here',
  '    }',
  '    return NULL;',
  '}',
];

function mirrorSteps(): DStep[] {
  const start = bst([40, 20, 60, 10, 30]);
  let tree = start.tree;
  const root = start.root;
  const done: string[] = [];
  const S: DStep[] = [];
  const pic = (cur: string | null, stack: string[]) =>
    treePic(tree, root, { hot: cur ? [cur] : [], tone: Object.fromEntries(done.map((d) => [d, 'good' as Tone])), stack, ptrs: cur ? [{ name: 'r', to: cur, hot: true }] : [], visit: Object.keys(tree).length ? inorder() : [], visitLabel: 'inorder' });
  const inorder = (): number[] => {
    const out: number[] = [];
    const go = (id?: string) => {
      if (!id) return;
      go(tree[id].l);
      out.push(Number(tree[id].v));
      go(tree[id].r);
    };
    go(root);
    return out;
  };
  S.push(treeStep('Mirror this tree', pic(null, []), -1, <>Inorder now prints 10 20 30 40 60 (sorted). After mirroring, every left and right swap, so inorder will print it <b>backwards</b>.</>, { kind: 'problem' }));
  const stack: string[] = [];
  const rec = (id: string) => {
    const n = tree[id];
    stack.push(`mirror(${n.v})`);
    tree = cloneTree(tree);
    const before = `${tree[id].l ? tree[tree[id].l!].v : 'NULL'} | ${tree[id].r ? tree[tree[id].r!].v : 'NULL'}`;
    const t = tree[id].l;
    tree[id].l = tree[id].r;
    tree[id].r = t;
    done.push(id);
    const after = `${tree[id].l ? tree[tree[id].l!].v : 'NULL'} | ${tree[id].r ? tree[tree[id].r!].v : 'NULL'}`;
    S.push(
      treeStep(
        `Swap the children of ${n.v}`,
        pic(id, [...stack]),
        4,
        n.l || n.r ? <>Children were <b>{before}</b>, now <b>{after}</b>. The whole subtrees moved with them.</> : <>{n.v} is a leaf: swapping NULL and NULL changes nothing.</>,
        {
          kind: 'rewrite',
          mood: 'work',
          ask:
            n.v === 40
              ? { q: <>We just swapped at 40. The 20-subtree is now on the right. Which node gets its children swapped next?</>, options: ['60 (now the left child)', '20', '10'], answer: 0, explain: <>The code calls mirror(r-&gt;left) next, and the left child is now 60.</> }
              : undefined,
        },
      ),
    );
    if (tree[id].l) rec(tree[id].l!);
    if (tree[id].r) rec(tree[id].r!);
    stack.pop();
  };
  rec(root);
  S.push(treeStep('Mirrored!', pic(null, []), -1, <>Every node swapped once. Inorder now prints <b>60 40 30 20 10</b>: exactly backwards. O(n) time.</>, { kind: 'done', mood: 'celebrate', out: '60 40 30 20 10' }));
  return S;
}

function lcaSteps(a: number, b: number): DStep[] {
  const { tree, root } = bst([50, 30, 70, 20, 40, 60, 80]);
  const { pos } = layout(tree, root);
  const S: DStep[] = [];
  const marks = (): SText[] => [a, b].map((v) => ({ id: `m${v}`, x: pos[`n${v}`].x + 4, y: pos[`n${v}`].y + 62, text: v === a ? 'a' : 'b', tone: 'note' as const }));
  const base = { [`n${a}`]: 'new' as Tone, [`n${b}`]: 'new' as Tone };
  S.push(treeStep(`lca(${a}, ${b})`, treePic(tree, root, { tone: base, texts: marks() }), -1, <>Find the lowest node that has both <b>{a}</b> and <b>{b}</b> below it (a node counts as its own ancestor).</>, {
    kind: 'problem',
    ask: a === 60 ? { q: <>We start at 50. 60 and 80 are both bigger than 50. Where do we go?</>, options: ['right', 'left', 'stop here'], answer: 0, explain: <>Both are in the right subtree.</> } : undefined,
  }));
  let id: string | undefined = root;
  const path: string[] = [];
  while (id) {
    const v: number = Number(tree[id].v);
    const left: boolean = a < v && b < v;
    const right: boolean = a > v && b > v;
    const tone = { ...base, ...Object.fromEntries(path.map((p) => [p, 'old' as Tone])) };
    if (left || right) {
      S.push(
        treeStep(`${a} and ${b} both ${left ? '<' : '>'} ${v}`, treePic(tree, root, { hot: [id], tone, texts: marks(), ptrs: [{ name: 'r', to: id, hot: true }] }), left ? 2 : 3, <>Both values are {left ? 'smaller' : 'bigger'} than {v}, so both live in the {left ? 'left' : 'right'} subtree: <b>r = r-&gt;{left ? 'left' : 'right'}</b>.</>, {
          mood: 'think',
          ask: path.length === 0 && a === 20 ? { q: <>Next stop is 30. 20 &lt; 30 but 40 &gt; 30. What happens there?</>, options: ['30 is the answer', 'Go left', 'Go right'], answer: 0, explain: <>The values split at 30, so 30 is their lowest common ancestor.</> } : undefined,
        }),
      );
      path.push(id);
      id = left ? tree[id].l : tree[id].r;
    } else {
      S.push(
        treeStep(`They split at ${v}: answer`, treePic(tree, root, { hot: [id], tone: { ...tone, [id]: 'good' }, texts: marks(), ptrs: [{ name: 'r', to: id, hot: true }] }), 4, a === v || b === v ? <>{v} is one of the two values itself, so it is the ancestor of the other: <b>return {v}</b>.</> : <>{a} goes left of {v} and {b} goes right. They part ways here, so <b>{v}</b> is the lowest common ancestor.</>, {
          kind: 'done',
          mood: 'celebrate',
          out: String(v),
        }),
      );
      break;
    }
  }
  return S;
}

const PROG = [
  ...prelude({ insert: true, inorder: true }),
  ...MIRROR_CODE.map((l) => l.replace(/\s+\/\/.*$/, '')),
  '',
  ...LCA_CODE.map((l) => l.replace(/\s+\/\/.*$/, '')),
  '',
  ...bstMain([40, 20, 60, 10, 30], ['printf("lca %d\\n", lca(root, 10, 30)->data);', 'mirror(root);', 'inorder(root);']),
];

const LAB = {
  prelude: prelude({ insert: true, inorder: true }),
  starter: ['void mirror(struct node *r) {', '    // swap left and right at every node', '}'],
  sampleMain: bstMain([40, 20, 60, 10, 30], ['mirror(root);', 'inorder(root);']),
  tests: [
    { name: '40 20 60 10 30 → backwards', main: bstMain([40, 20, 60, 10, 30], ['mirror(root);', 'inorder(root);']), expect: '60 40 30 20 10' },
    { name: 'root now has 60 on the left', main: bstMain([40, 20, 60], ['mirror(root);', 'printf("%d", root->left->data);']), expect: '60' },
    { name: 'mirror twice → back to normal', main: bstMain([5, 3, 8, 1, 4], ['mirror(root);', 'mirror(root);', 'inorder(root);']), expect: '1 3 4 5 8', hidden: true },
    { name: 'a line 1 2 3', main: bstMain([1, 2, 3], ['mirror(root);', 'inorder(root);']), expect: '3 2 1', hidden: true },
    { name: 'empty tree', main: bstMain([], ['mirror(root);', 'printf("ok");']), expect: 'ok', hidden: true },
  ],
  hints: ['Base case: if (r == NULL) return;', 'Swap with a temp: struct node *t = r->left; r->left = r->right; r->right = t;', 'Then call mirror(r->left); and mirror(r->right);'],
  solution: MIRROR_CODE.map((l) => l.replace(/\s+\/\/.*$/, '')),
};

const PREDICT: PredictLevel[] = [
  { code: ['// BST of 50, 30, 70, 20, 40', 'printf("%d", lca(root, 20, 40)->data);'], output: '30', explain: '20 goes left of 30, 40 goes right.' },
  { code: ['// BST of 50, 30, 70, 20, 40', 'printf("%d", lca(root, 20, 70)->data);'], output: '50', explain: 'They split at the root.' },
  { code: ['// BST of 50, 30, 70, 20, 40', 'printf("%d", lca(root, 30, 20)->data);'], output: '30', explain: '30 is the ancestor of 20 (and of itself).' },
  { code: ['// BST of 2, 1, 3', 'mirror(root); inorder(root);'], output: '3 2 1', explain: 'Mirrored inorder is backwards.' },
];

const BUGS: Bug[] = [
  {
    code: ['void mirror(struct node *r) {', '    if (r == NULL) return;', '    r->left = r->right;', '    r->right = r->left;', '    mirror(r->left);', '    mirror(r->right);', '}'],
    question: 'After this "swap", both children point to the old right child. Why?',
    options: ['The old left was overwritten before it was saved: use a temp variable', 'Recursion order is wrong', 'Base case missing', 'Nothing wrong'],
    answer: 0,
    fix: ['void mirror(struct node *r) {', '    if (r == NULL) return;', '    struct node *t = r->left;', '    r->left = r->right;', '    r->right = t;', '    mirror(r->left);', '    mirror(r->right);', '}'],
    explain: 'The classic swap needs a third variable to hold one value.',
  },
  {
    code: ['struct node *lca(struct node *r, int a, int b) {', '    while (r != NULL) {', '        if (a < r->data || b < r->data) r = r->left;', '        else if (a > r->data && b > r->data) r = r->right;', '        else return r;', '    }', '    return NULL;', '}'],
    question: 'lca(20, 40) on 50(30(20, 40), 70) returns 20 instead of 30. Why?',
    options: ['|| goes left when only ONE value is smaller: it must be && (both smaller)', 'Use recursion', 'Return r->left', 'Nothing wrong'],
    answer: 0,
    fix: ['struct node *lca(struct node *r, int a, int b) {', '    while (r != NULL) {', '        if (a < r->data && b < r->data) r = r->left;', '        else if (a > r->data && b > r->data) r = r->right;', '        else return r;', '    }', '    return NULL;', '}'],
    explain: 'Move only when BOTH values are on the same side; otherwise this node is the split point.',
  },
  {
    code: ['int balanced(struct node *r) {', '    if (r == NULL) return 1;', '    int d = height(r->left) - height(r->right);', '    return d >= -1 && d <= 1;', '}'],
    question: 'A tree whose root looks fine but has a lopsided subtree is reported balanced. Why?',
    options: ['It only checks the root: also require balanced(r->left) && balanced(r->right)', 'd should be squared', 'Base case should be 0', 'Nothing wrong'],
    answer: 0,
    fix: ['int balanced(struct node *r) {', '    if (r == NULL) return 1;', '    int d = height(r->left) - height(r->right);', '    return d >= -1 && d <= 1 && balanced(r->left) && balanced(r->right);', '}'],
    explain: 'Balanced means EVERY node passes the check, not only the root.',
  },
];

const FLASH: Flashcard[] = [
  { front: 'Mirror', back: 'swap left/right, then mirror both subtrees' },
  { front: 'Inorder after mirror', back: 'reverse of the original' },
  { front: 'Balanced', back: 'at every node |h(left) − h(right)| ≤ 1' },
  { front: 'LCA in a BST', back: 'both smaller → left, both bigger → right, else here' },
  { front: 'LCA cost', back: 'O(h)' },
  { front: 'Mirror cost', back: 'O(n)' },
];

const PANELS = withScenes(STORY, interviewStory());

export function TreeInterview({ complete }: LessonContentProps) {
  return (
    <>
      <Section eyebrow="Start here" title="The easy version first">
        <StoryMode id="tree-interview" panels={PANELS} />
        <Formula
          label="LCA in a BST"
          code="both < r->data → go left     both > r->data → go right     otherwise → return r"
          parts={[
            { text: 'both < r->data → go left', explain: 'the answer is in the left subtree', color: '#7cb7ff' },
            { text: 'both > r->data → go right', explain: 'the answer is in the right subtree', color: '#ff9e6b' },
            { text: 'otherwise → return r', explain: 'they split here (or one of them IS r)', color: '#8fe3b4' },
          ]}
        />
      </Section>

      <Section eyebrow="Watch it" title="Mirror a tree, then find common ancestors">
        <StepperChooser
          id="tree-interview"
          width={680}
          height={460}
          examples={[
            { name: '1. Mirror', code: MIRROR_CODE, steps: mirrorSteps() },
            { name: '2. LCA of 20 and 40', code: LCA_CODE, steps: lcaSteps(20, 40) },
            { name: '3. LCA of 60 and 80', code: LCA_CODE, steps: lcaSteps(60, 80) },
          ]}
        />
        <Callout kind="tip">LCA never visits the other side of the tree: it follows one path down, so it costs O(h), like a search.</Callout>
      </Section>

      <Section eyebrow="Be the algorithm" title="Interview warm-up">
        <AlgoGame id="tree-interview" title="Mirror, balanced and LCA" steps={treeInterviewGameSteps()} finish="Swap and recurse to mirror; check heights at every node for balance; follow the split point for LCA." />
      </Section>

      <Section eyebrow="See it in a real program" title="LCA, then mirror">
        <MemRunner id="tree-interview" file="interview.c" goal="Print lca 20 for 10 and 30, then mirror and print 60 40 30 20 10." lines={PROG} maxSteps={4000} />
      </Section>

      <Section eyebrow="Trace it" title="Watch the swap at each node">
        <MemTrace lines={PROG} watch={['r', 't']} from={26} note="t holds the old left child just long enough for the swap." />
      </Section>

      <Section eyebrow="Code it yourself" title="Write mirror()">
        <CodeLab mem id="tree-interview" title="mirror" task={<>Write <code>mirror(r)</code> so that left and right are swapped at every node. The tests print the inorder afterwards (it should come out backwards).</>} {...LAB} />
      </Section>

      <Section eyebrow="Complexity" title="How fast is it?">
        <ComplexityCard name="Mirror / LCA in a BST" best="O(1) LCA at root" avg="O(n) mirror, O(log n) LCA" worst="O(n) both" space="O(h)" note="Mirror touches every node once. LCA walks one path, like a BST search. The simple balanced() check is O(n²) in the worst case because it recomputes heights; returning height and balance together makes it O(n)." />
      </Section>

      <Section eyebrow="Guided practice" title="Complete the program">
        <FillBlanks
          id="tree-interview"
          task={<>Complete lca for a BST.</>}
          lines={[
            ['struct node *lca(struct node *r, int a, int b) {'],
            ['    while (r != NULL) {'],
            ['        if (a < r->data ', { id: 'l1', options: ['&&', '||', '==', ','], answer: '&&', hint: 'BOTH values must be smaller.' }, ' b < r->data) r = r->left;'],
            ['        else if (a > r->data && b > r->data) r = ', { id: 'l2', options: ['r->right', 'r->left', 'NULL', 'r'], answer: 'r->right', hint: 'Both bigger: go right.' }, ';'],
            ['        else return ', { id: 'l3', options: ['r', 'NULL', 'r->left', 'a'], answer: 'r', hint: 'They split here.' }, ';'],
            ['    }'],
            ['    return NULL;'],
            ['}'],
          ]}
          output={'lca 20\n60 40 30 20 10'}
        />
      </Section>

      <Section eyebrow="Think like the computer" title="Predict the output">
        <PredictOutput id="tree-interview" levels={PREDICT} />
      </Section>

      <Section eyebrow="Debugging" title="Bug hunt">
        <BugHunt id="tree-interview" bugs={BUGS} />
      </Section>

      <Section eyebrow="Remember it" title="Flashcards">
        <FlashCards id="tree-interview" cards={FLASH} />
      </Section>

      <Section eyebrow="Revise in 30 seconds" title="Cheat sheet and common doubts">
        <CheatSheet
          title="Tree interview patterns"
          rows={[
            { left: 'Mirror', right: 'swap(l, r); mirror(l); mirror(r)' },
            { left: 'Balanced', right: '|h(l) − h(r)| ≤ 1 at every node' },
            { left: 'LCA (BST)', right: 'follow until a and b split' },
            { left: 'Same tree?', right: 'both NULL, or equal data && same(l) && same(r)' },
            { left: 'Diameter', right: 'max over nodes of h(l) + h(r) + 1' },
          ]}
          trick={<b>"Recurse on both sides, combine at the node."</b>}
        />
        <Doubts
          items={[
            { q: 'What about LCA in a normal binary tree (not a BST)?', a: <p>Without the BST rule, search both sides: if a and b are found in different subtrees, the current node is the answer; if both are on one side, return that side's result. Still O(n).</p> },
            { q: 'Why is the simple balanced() slow?', a: <p>At every node it calls height(), which walks the whole subtree again. Return the height from the same recursion (or −1 for "not balanced") and it becomes one O(n) pass.</p> },
            { q: 'Does mirror() work on a BST?', a: <p>Yes, but the result is no longer a BST in the usual sense: bigger values are now on the left. Inorder prints it in descending order.</p> },
          ]}
        />
      </Section>

      <Quiz
        onComplete={complete}
        questions={[
          { q: 'After mirroring a BST, inorder prints…', options: ['descending order', 'ascending order', 'level order'], answer: 0, explain: 'Left and right swap everywhere.' },
          { q: 'In a BST, lca(a, b) is the first node where…', options: ['a and b go different ways (or it equals one of them)', 'a == b', 'it is a leaf'], answer: 0, explain: 'That is the split point.' },
          { q: 'Balanced means…', options: ['heights differ by at most 1 at every node', 'the root has two children', 'all leaves at the same depth'], answer: 0, explain: 'The check applies to every node.' },
          { q: 'LCA in a BST costs…', options: ['O(h)', 'O(n²)', 'O(1) always'], answer: 0, explain: 'One path down, like search.' },
        ]}
      />
    </>
  );
}
