import { Callout, Quiz, Section } from '@/components/learn/LessonKit';
import { withScenes } from '@/components/learn/StoryScene';
import { chainingStory } from './stackhashStories';
import { CheatSheet, Doubts, FillBlanks, Formula, StoryMode, type StoryPanel } from '@/components/learn/EasyKit';
import { BugHunt, FlashCards, PredictOutput, type Bug, type Flashcard, type PredictLevel } from '@/components/learn/ExtraKit';
import { AlgoGame, ComplexityCard } from '@/components/learn/DsaGames';
import { CodeLab } from '@/components/learn/CodeLab';
import { MemRunner } from '@/components/learn/MemRunner';
import { MemTrace } from '@/components/learn/MemTrace';
import { DsaStepper, type DStep } from '@/components/learn/DsaFlow';
import { chainGameSteps } from '@/components/learn/StackHashGames';
import { boxStep, chainPic, label, type Chains } from '@/components/learn/boxSteps';
import type { LessonContentProps } from '../../LessonPage';

const STORY: StoryPanel[] = [
  { mood: 'talk', title: 'Finding a phone number', text: <>Looking for one name in a list of 1000 names means checking up to 1000 entries. A phone book is faster: names are split by their <b>first letter</b>, so you jump straight to one small section.</> },
  { mood: 'think', title: 'A hash function picks the section', text: <>A <b>hash table</b> does the same with numbers. A <b>hash function</b> turns a key into a bucket number. The simplest one is <code>key % SIZE</code>: with SIZE = 5, key 12 goes to bucket 2.</> },
  { mood: 'work', title: 'Jump, do not search', text: <>To insert or find a key, compute its bucket and go <b>straight there</b>. We never look at the other buckets.</> },
  { mood: 'sad', title: 'Collisions', text: <>12 % 5 = 2, but 7 % 5 = 2 too. Two keys want the same bucket: a <b>collision</b>. With a good hash function they are rare, but they always happen sometimes.</> },
  { mood: 'happy', title: 'Chaining', text: <>Each bucket holds a small <b>linked list</b> (a chain). A key that collides just joins that chain. Inserting at the FRONT is O(1), like Module 9.</> },
  { mood: 'celebrate', title: 'Almost O(1)', text: <>If the keys spread evenly, every chain stays short, so insert and search take about the same time however many keys there are. That is why hash tables are everywhere.</> },
];

const CODE = [
  '#define SIZE 5',
  'struct node *table[SIZE];          // every bucket starts as NULL',
  'int hash(int key) { return key % SIZE; }',
  '',
  'void insert(int key) {',
  '    int h = hash(key);             // which bucket?',
  '    struct node *n = malloc(sizeof(struct node));',
  '    n->key = key;',
  '    n->next = table[h];            // n goes in FRONT of that chain',
  '    table[h] = n;',
  '}',
  '',
  'int search(int key) {',
  '    for (struct node *p = table[hash(key)]; p != NULL; p = p->next)',
  '        if (p->key == key) return 1;   // found',
  '    return 0;                          // not in this chain',
  '}',
];

function chainSteps(): DStep[] {
  const S: DStep[] = [];
  const ch: Chains = {};
  const copy = () => Object.fromEntries(Object.entries(ch).map(([k, v]) => [k, [...v]])) as Chains;
  S.push(boxStep('An empty hash table', chainPic(5, {}), 1, <>5 buckets, table[0] to table[4], all NULL. hash(key) = key % 5 decides the bucket.</>, { kind: 'problem' }));
  const inserts = [12, 7, 15, 9, 22];
  inserts.forEach((k) => {
    const h = k % 5;
    const collide = (ch[h] ?? []).length > 0;
    S.push(
      boxStep(`hash(${k}) = ${k} % 5 = ${h}`, { ...chainPic(5, copy(), { hotBucket: h }), texts: [...chainPic(5, copy()).texts, label('h', 470, 330, `${k} % 5 = ${h}`, 'big')] }, 5, collide ? <>{k} % 5 = {h}. Bucket {h} already has a chain: a <b>collision</b>. No problem with chaining.</> : <>{k} % 5 = {h}: {k} goes in bucket {h}. We go straight there.</>, {
        kind: 'check',
        mood: collide ? 'think' : 'work',
        ask: k === 7 ? { q: <>Where does 7 go? (7 % 5)</>, options: ['bucket 2', 'bucket 7', 'bucket 0'], answer: 0, explain: <>7 % 5 = 2: the same bucket as 12. A collision!</> } : undefined,
      }),
    );
    ch[h] = [k, ...(ch[h] ?? [])];
    S.push(boxStep(`Insert ${k} at the front of chain ${h}`, chainPic(5, copy(), { hotBucket: h, newKey: k }), 9, collide ? <><b>n-&gt;next = table[{h}]</b> (the old first node), then <b>table[{h}] = n</b>. {k} is now first in chain {h}. Inserting at the front is O(1).</> : <>The new node's next is NULL (the bucket was empty), and table[{h}] now points to it.</>, { kind: 'rewrite', mood: 'happy' }));
  });
  // search 22: found at the front
  S.push(boxStep('search(22): go to bucket 2', chainPic(5, copy(), { hotBucket: 2 }), 13, <>22 % 5 = 2, so 22 can ONLY be in chain 2. Buckets 0, 1, 3 and 4 are never looked at.</>, { kind: 'check', mood: 'think' }));
  S.push(boxStep('22 found at once', chainPic(5, copy(), { hotBucket: 2, foundKey: 22 }), 14, <>The first node of chain 2 is 22: <b>return 1</b>. One step!</>, { kind: 'done', mood: 'happy' }));
  // search 17: walk chain 2
  [22, 7, 12].forEach((k, j) =>
    S.push(
      boxStep(j === 0 ? 'search(17): walk chain 2' : `Compare ${k}`, chainPic(5, copy(), { hotBucket: 2, hotKey: k }), 14, <>{k} is not 17{j < 2 ? ', move to the next node.' : ', and the chain ends here.'}</>, {
        kind: 'check',
        mood: 'think',
        ask: j === 0 ? { q: <>17 % 5 = 2. How many nodes will we compare before giving up?</>, options: ['3 (the whole chain)', '5 (every key)', '1'], answer: 0, explain: <>Only chain 2: 22, 7 and 12. The other 2 keys are never touched.</> } : undefined,
      }),
    ),
  );
  S.push(boxStep('17 not found', chainPic(5, copy(), { hotBucket: 2 }), 15, <>The chain ended without 17: <b>return 0</b>. We compared 3 keys, not all 5. With a bigger table and a good spread, chains stay this short.</>, { kind: 'done', mood: 'celebrate' }));
  return S;
}

const PROG = [
  '#include <stdio.h>',
  '#include <stdlib.h>',
  '#define SIZE 5',
  '',
  'struct node {',
  '    int key;',
  '    struct node *next;',
  '};',
  'struct node *table[SIZE];',
  '',
  'int hash(int key) { return key % SIZE; }',
  '',
  'void insert(int key) {',
  '    int h = hash(key);',
  '    struct node *n = malloc(sizeof(struct node));',
  '    n->key = key;',
  '    n->next = table[h];',
  '    table[h] = n;',
  '}',
  '',
  'int search(int key) {',
  '    for (struct node *p = table[hash(key)]; p != NULL; p = p->next)',
  '        if (p->key == key) return 1;',
  '    return 0;',
  '}',
  '',
  'int main() {',
  '    for (int i = 0; i < SIZE; i++) table[i] = NULL;',
  '    insert(12);',
  '    insert(7);',
  '    insert(9);',
  '    printf("%d %d\\n", search(7), search(17));',
  '    return 0;',
  '}',
];

const PRELUDE = ['#include <stdio.h>', '#include <stdlib.h>', '#define SIZE 5', '', 'struct node {', '    int key;', '    struct node *next;', '};', 'struct node *table[SIZE];', '', 'int hash(int key) { return key % SIZE; }', ''];
const run = (ins: number[], finds: number[]) => [
  'int main() {',
  '    for (int i = 0; i < SIZE; i++) table[i] = NULL;',
  ...ins.map((k) => `    insert(${k});`),
  ...finds.map((k) => `    printf("%d ", search(${k}));`),
  '    return 0;',
  '}',
];
const LAB = {
  prelude: PRELUDE,
  starter: ['void insert(int key) {', '    // put key in bucket hash(key), at the FRONT of its chain', '}', '', 'int search(int key) {', '    // return 1 if key is in the table, else 0', '    return 0;', '}'],
  sampleMain: run([12, 7, 9], [7, 17, 9]),
  tests: [
    { name: 'insert 12 7 9, search 7 17 9', main: run([12, 7, 9], [7, 17, 9]), expect: '1 0 1' },
    { name: 'long chain in one bucket', main: run([5, 10, 15, 20], [15, 25, 5]), expect: '1 0 1' },
    { name: 'empty table', main: run([], [3]), expect: '0', hidden: true },
    { name: 'key 0 and big keys', main: run([0, 104, 33], [0, 104, 34]), expect: '1 1 0', hidden: true },
  ],
  hints: ['insert: int h = hash(key); malloc a node; n->key = key;', 'Front of the chain: n->next = table[h]; table[h] = n;', 'search: for (struct node *p = table[hash(key)]; p != NULL; p = p->next) if (p->key == key) return 1; then return 0;'],
  solution: [
    'void insert(int key) {',
    '    int h = hash(key);',
    '    struct node *n = malloc(sizeof(struct node));',
    '    n->key = key;',
    '    n->next = table[h];',
    '    table[h] = n;',
    '}',
    '',
    'int search(int key) {',
    '    for (struct node *p = table[hash(key)]; p != NULL; p = p->next)',
    '        if (p->key == key) return 1;',
    '    return 0;',
    '}',
  ],
};

const PREDICT: PredictLevel[] = [
  { code: ['// SIZE 5', 'printf("%d", hash(23));'], output: '3', explain: '23 % 5 = 3.' },
  { code: ['// SIZE 5: insert 4, 9, 14', '// how many keys are in bucket 4?'], output: '3', explain: '4, 9 and 14 all give remainder 4: one chain of 3.' },
  { code: ['// SIZE 5: insert 1 then 6', '// which key is FIRST in chain 1?'], output: '6', explain: 'We insert at the front, so the newest key comes first.' },
  { code: ['// SIZE 5: keys 3, 8, 13', 'printf("%d", search(18));'], output: '0', explain: '18 % 5 = 3: chain 3 has 13, 8, 3 but not 18.' },
];

const BUGS: Bug[] = [
  {
    code: ['void insert(int key) {', '    int h = hash(key);', '    struct node *n = malloc(sizeof(struct node));', '    n->key = key;', '    table[h] = n;', '}'],
    question: 'After a collision, the older keys in that bucket disappear. Why?',
    options: ['n->next = table[h]; is missing: the old chain is lost', 'hash is wrong', 'malloc is wrong', 'Nothing wrong'],
    answer: 0,
    fix: ['void insert(int key) {', '    int h = hash(key);', '    struct node *n = malloc(sizeof(struct node));', '    n->key = key;', '    n->next = table[h];', '    table[h] = n;', '}'],
    explain: 'Link the new node to the old chain BEFORE making it the first node, like insertFront in Module 9.',
  },
  {
    code: ['int search(int key) {', '    for (int b = 0; b < SIZE; b++)', '        for (struct node *p = table[b]; p; p = p->next)', '            if (p->key == key) return 1;', '    return 0;', '}'],
    question: 'This works, but it is slow. What is wrong?',
    options: ['It searches every bucket: only bucket hash(key) can hold the key', 'It should return the node', 'It needs malloc', 'Nothing wrong'],
    answer: 0,
    fix: ['int search(int key) {', '    for (struct node *p = table[hash(key)]; p; p = p->next)', '        if (p->key == key) return 1;', '    return 0;', '}'],
    explain: 'Searching everything turns O(1) back into O(n): the whole point of hashing is lost.',
  },
  {
    code: ['struct node *table[SIZE];', 'int main() {', '    insert(12);', '    …'],
    question: 'Inside a function (not global), this table crashes. Why?',
    options: ['A local array holds garbage: set every table[i] = NULL first', 'SIZE is too small', 'insert is wrong', 'Nothing wrong'],
    answer: 0,
    fix: ['struct node *table[SIZE];', 'int main() {', '    for (int i = 0; i < SIZE; i++) table[i] = NULL;', '    insert(12);', '    …'],
    explain: 'Globals start as 0/NULL, but locals do not. Always start every bucket as NULL to be safe.',
  },
];

const FLASH: Flashcard[] = [
  { front: 'Hash function', back: 'key → bucket number, e.g. key % SIZE' },
  { front: 'Collision', back: 'two keys get the same bucket' },
  { front: 'Chaining', back: 'each bucket holds a linked list of its keys' },
  { front: 'Insert', back: 'n->next = table[h]; table[h] = n;  O(1)' },
  { front: 'Search', back: 'walk only chain hash(key)' },
  { front: 'Average cost', back: 'about O(1) if chains stay short' },
];

const PANELS = withScenes(STORY, chainingStory());

export function HashChaining({ complete }: LessonContentProps) {
  return (
    <>
      <Section eyebrow="Start here" title="The easy version first">
        <StoryMode id="hash-chaining" panels={PANELS} />
        <Formula
          label="Insert a key"
          code="h = key % SIZE;     n->next = table[h];     table[h] = n;"
          parts={[
            { text: 'h = key % SIZE', explain: 'which bucket', color: '#7cb7ff' },
            { text: 'n->next = table[h]', explain: 'hold on to the old chain', color: '#8fe3b4' },
            { text: 'table[h] = n', explain: 'n is the new first node', color: '#ff9e6b' },
          ]}
        />
      </Section>

      <Section eyebrow="Watch it" title="Watch keys find their buckets">
        <DsaStepper id="hash-chaining" code={CODE} steps={chainSteps()} width={720} height={380} />
        <Callout kind="tip">Bucket 2 gets three keys (12, 7, 22). Searching for 17 still only walks that one short chain.</Callout>
      </Section>

      <Section eyebrow="Be the algorithm" title="You place the keys">
        <AlgoGame id="hash-chaining" title="Hash table with 5 buckets" steps={chainGameSteps()} finish="key % 5 picks the bucket, collisions join the chain, and search only walks one chain." />
      </Section>

      <Section eyebrow="See it in a real program" title="Insert 12, 7, 9 and search">
        <MemRunner id="hash-chaining" file="hash.c" goal="Build the table, then search for 7 (found) and 17 (not found): prints 1 0." lines={PROG} maxSteps={2500} />
      </Section>

      <Section eyebrow="Trace it" title="Buckets and the walker">
        <MemTrace lines={PROG} watch={['h', 'p', 'table']} from={26} note="h is the bucket each key goes to. During search, p walks only the chain of that one bucket." />
      </Section>

      <Section eyebrow="Code it yourself" title="Write insert() and search()">
        <CodeLab mem id="hash-chaining" title="insert and search" task={<>Write <code>insert(key)</code> (front of the chain in bucket hash(key)) and <code>search(key)</code> (1 if found, else 0). The tests make a long chain in one bucket and try an empty table.</>} {...LAB} />
      </Section>

      <Section eyebrow="Complexity" title="How fast is it?">
        <ComplexityCard name="Hash table with chaining" best="O(1)" avg="O(1 + n/SIZE)" worst="O(n) (all keys in one chain)" space="O(n + SIZE)" note="n/SIZE is the load factor: the average chain length. Keep it small (grow the table when it passes about 1) and every operation is about O(1). A bad hash function that sends every key to one bucket gives a plain linked list: O(n)." />
      </Section>

      <Section eyebrow="Guided practice" title="Complete the program">
        <FillBlanks
          id="hash-chaining"
          task={<>Complete insert and search.</>}
          lines={[
            ['int h = ', { id: 'h1', options: ['key % SIZE', 'key / SIZE', 'SIZE % key', 'key'], answer: 'key % SIZE', hint: 'The remainder picks the bucket.' }, ';'],
            ['n->next = ', { id: 'h2', options: ['table[h]', 'NULL', 'n', 'table'], answer: 'table[h]', hint: 'The old first node of that chain.' }, ';'],
            ['table[h] = ', { id: 'h3', options: ['n', 'n->next', 'key', 'NULL'], answer: 'n', hint: 'n is the new first node.' }, ';'],
            ['// search:'],
            ['for (struct node *p = ', { id: 'h4', options: ['table[hash(key)]', 'table[0]', 'table', 'NULL'], answer: 'table[hash(key)]', hint: 'Only one bucket.' }, '; p != NULL; p = p->next)'],
          ]}
          output={'1 0'}
        />
      </Section>

      <Section eyebrow="Think like the computer" title="Predict the output">
        <PredictOutput id="hash-chaining" levels={PREDICT} />
      </Section>

      <Section eyebrow="Debugging" title="Bug hunt">
        <BugHunt id="hash-chaining" bugs={BUGS} />
      </Section>

      <Section eyebrow="Remember it" title="Flashcards">
        <FlashCards id="hash-chaining" cards={FLASH} />
      </Section>

      <Section eyebrow="Revise in 30 seconds" title="Cheat sheet and common doubts">
        <CheatSheet
          title="Chaining"
          rows={[
            { left: 'Table', right: 'struct node *table[SIZE];  (all NULL)' },
            { left: 'Hash', right: 'key % SIZE' },
            { left: 'Insert', right: 'n->next = table[h]; table[h] = n;' },
            { left: 'Search', right: 'walk table[hash(key)] only' },
            { left: 'Delete', right: 'unlink from that chain (prev and cur)' },
          ]}
          trick={<b>"Jump to the bucket, then walk a short chain."</b>}
        />
        <Doubts
          items={[
            { q: 'Why is SIZE often a prime number?', a: <p>With key % SIZE, keys that share a pattern (like all multiples of 10) spread out better when SIZE is prime. With SIZE 10, keys 10, 20, 30 would all land in bucket 0.</p> },
            { q: 'How do I hash a string?', a: <p>Turn it into a number first, mixing every character: <code>h = 0; for each c: h = h * 31 + c;</code> then use <code>h % SIZE</code>. Multiplying by 31 makes "ab" and "ba" give different numbers.</p> },
            { q: 'What happens as the table fills up?', a: <p>Chains get longer. Real hash tables keep the load factor (keys ÷ SIZE) small by making a bigger table, often twice the size, and re-inserting every key. That is called rehashing.</p> },
          ]}
        />
      </Section>

      <Quiz
        onComplete={complete}
        questions={[
          { q: 'With SIZE 7, key 30 goes to bucket…', options: ['2', '4', '3'], answer: 0, explain: '30 % 7 = 2.' },
          { q: 'A collision means…', options: ['the table is full', 'two keys get the same bucket', 'a key is lost'], answer: 1, explain: 'Chaining puts both in that bucket\'s list.' },
          { q: 'Where does insert put the new node?', options: ['at the end of the chain', 'at the front of the chain', 'in a new bucket'], answer: 1, explain: 'Front insert is O(1).' },
          { q: 'search(key) looks at…', options: ['every bucket', 'only bucket hash(key)', 'bucket 0 first'], answer: 1, explain: 'That is what makes it fast.' },
        ]}
      />
    </>
  );
}
