import { Callout, Quiz, Section } from '@/components/learn/LessonKit';
import { withScenes } from '@/components/learn/StoryScene';
import { probingStory } from './stackhashStories';
import { CheatSheet, Doubts, FillBlanks, Formula, StoryMode, type StoryPanel } from '@/components/learn/EasyKit';
import { BugHunt, FlashCards, PredictOutput, type Bug, type Flashcard, type PredictLevel } from '@/components/learn/ExtraKit';
import { AlgoGame, ComplexityCard } from '@/components/learn/DsaGames';
import { CodeLab } from '@/components/learn/CodeLab';
import { MemRunner } from '@/components/learn/MemRunner';
import { MemTrace } from '@/components/learn/MemTrace';
import { DsaStepper, type DStep } from '@/components/learn/DsaFlow';
import { probeGameSteps } from '@/components/learn/StackHashGames';
import { boxStep, label, row } from '@/components/learn/boxSteps';
import type { Tone } from '@/components/learn/MemScene';
import type { LessonContentProps } from '../../LessonPage';

const STORY: StoryPanel[] = [
  { mood: 'talk', title: 'Car parking', text: <>Your ticket says "slot 3". You drive there, but someone is already parked. What do you do? You take the <b>next free slot</b>: 4, then 5… That is <b>linear probing</b>.</> },
  { mood: 'think', title: 'No chains this time', text: <>Last lesson each bucket had a linked list. Here the table is a plain array, one key per slot. A collision means: walk forward until an empty slot.</> },
  { mood: 'work', title: 'Wrap around', text: <>After the last slot comes slot 0 again: <code>h = (h + 1) % SIZE</code>. Like a round car park.</> },
  { mood: 'think', title: 'Searching follows the same path', text: <>To find a key, start at its home slot and walk forward the same way. Reaching an <b>empty</b> slot means "not here": the key would have been placed there.</> },
  { mood: 'sad', title: 'Clusters', text: <>Keys that collide park next to each other, making a long block (a <b>cluster</b>). New keys landing anywhere in the block must walk past all of it. Searches get slow.</> },
  { mood: 'celebrate', title: 'Load factor', text: <>Load factor = filled slots ÷ SIZE. Keep it below about <b>0.7</b>: when it gets higher, make a bigger table and re-insert every key (<b>rehash</b>).</> },
];

const CODE = [
  '#define SIZE 7',
  'int table[SIZE];                  // -1 means an empty slot',
  '',
  'void insert(int key) {',
  '    int h = key % SIZE;           // the home slot',
  '    while (table[h] != -1)        // slot taken?',
  '        h = (h + 1) % SIZE;       // try the next one (wrap round)',
  '    table[h] = key;',
  '}',
  '',
  'int search(int key) {',
  '    int h = key % SIZE;',
  '    while (table[h] != -1) {      // an empty slot ends the search',
  '        if (table[h] == key) return h;',
  '        h = (h + 1) % SIZE;',
  '    }',
  '    return -1;                    // not in the table',
  '}',
];

function probeSteps(): DStep[] {
  const SIZE = 7;
  const t: (number | string)[] = Array(SIZE).fill('');
  const filled = () => t.filter((v) => v !== '').length;
  const pic = (o: { hot?: number[]; tone?: Record<number, Tone>; note?: string; key?: string } = {}) => ({
    boxes: row('t', t, 40, 110, { name: (k) => `[${k}]`, hot: o.hot, tone: (k) => o.tone?.[k] ?? (t[k] === '' ? 'ghost' : 'val') }),
    texts: [
      ...(o.key ? [label('key', 40, 40, o.key, 'big')] : []),
      ...(o.note ? [label('note', 40, 200, o.note, 'note')] : []),
      label('lf', 40, 240, `load factor = ${filled()} / ${SIZE} = ${(filled() / SIZE).toFixed(2)}`, filled() / SIZE > 0.7 ? 'bad' : 'muted'),
    ],
  });
  const S: DStep[] = [];
  S.push(boxStep('An empty table of 7 slots', pic(), 1, <>Every slot holds −1 (shown empty). The home slot of a key is <b>key % 7</b>.</>, { kind: 'problem' }));
  const inserts = [10, 17, 24, 5, 20];
  inserts.forEach((k) => {
    let h = k % SIZE;
    const path: number[] = [];
    S.push(
      boxStep(`Insert ${k}: home slot ${h}`, pic({ hot: [h], key: `insert ${k}:  ${k} % 7 = ${h}` }), 4, <>{k} % 7 = {h}. Its home slot is {h}.{t[h] !== '' ? ` But slot ${h} is taken by ${t[h]}.` : ''}</>, {
        kind: 'check',
        mood: 'think',
        ask: k === 24 ? { q: <>Slots 3 and 4 are taken. Where will 24 end up?</>, options: ['slot 5', 'slot 3', 'slot 0'], answer: 0, explain: <>3 is full, 4 is full, 5 is empty: 24 goes to 5.</> } : undefined,
      }),
    );
    while (t[h] !== '') {
      path.push(h);
      const nh = (h + 1) % SIZE;
      S.push(boxStep(`Slot ${h} is taken: try ${nh}`, pic({ hot: [nh], tone: Object.fromEntries(path.map((p) => [p, 'bad'])) as Record<number, Tone>, key: `insert ${k}`, note: nh < h ? `wrap round: (${h} + 1) % 7 = 0` : undefined }), 6, nh < h ? <>Slot {h} is the last one and it is taken, so <b>wrap round</b>: (h + 1) % 7 = 0.</> : <>Slot {h} holds {t[h]}: <b>h = (h + 1) % 7</b> moves to slot {nh}.</>, { mood: 'work' }));
      h = nh;
    }
    t[h] = k;
    S.push(boxStep(`${k} goes in slot ${h}`, pic({ hot: [h], tone: { [h]: 'good' }, key: `insert ${k}` }), 7, path.length ? <>Slot {h} is empty: <b>table[{h}] = {k}</b>. It needed {path.length + 1} tries because of the collisions.</> : <>Slot {h} is empty: <b>table[{h}] = {k}</b>, first try.</>, { kind: 'rewrite', mood: 'happy' }));
  });
  // search 24
  [3, 4, 5].forEach((h, j) =>
    S.push(boxStep(j === 0 ? 'search(24): start at slot 3' : `Check slot ${h}`, pic({ hot: [h], tone: j === 2 ? { 5: 'good' } : undefined, key: 'search 24:  24 % 7 = 3' }), 13, j < 2 ? <>Slot {h} holds {t[h]}, not 24. Keep walking.</> : <>Slot 5 holds 24: <b>found</b>, return 5. We followed the same path insert used.</>, { kind: j === 2 ? 'done' : 'check', mood: j === 2 ? 'happy' : 'think' })),
  );
  // search 31: 3,4,5,6,0 full, 1 empty
  S.push(
    boxStep('search(31): start at slot 3', pic({ hot: [3], key: 'search 31:  31 % 7 = 3' }), 11, <>31 % 7 = 3 too. Slots 3, 4, 5, 6 and 0 are a long block of keys (a <b>cluster</b>).</>, {
      kind: 'check',
      mood: 'think',
      ask: { q: <>31 is NOT in the table. When does the search stop?</>, options: ['at the first empty slot (1)', 'after checking all 7 slots', 'at slot 3'], answer: 0, explain: <>At slot 1, the first empty slot. If 31 were in the table, insert would have put it there or before.</> },
    }),
  );
  S.push(boxStep('Walk the cluster', pic({ hot: [4, 5, 6, 0], key: 'search 31' }), 14, <>4, 5, 6, 0: none is 31. Clusters make searches walk far.</>, { mood: 'work' }));
  S.push(boxStep('Empty slot: not found', pic({ hot: [1], tone: { 1: 'bad' }, key: 'search 31' }), 16, <>Slot 1 is empty: <b>return −1</b>. It took 6 checks. The load factor is 0.71: time to grow the table.</>, { kind: 'done', mood: 'celebrate' }));
  return S;
}

const PROG = [
  '#include <stdio.h>',
  '#define SIZE 7',
  '',
  'int table[SIZE];',
  '',
  'void insert(int key) {',
  '    int h = key % SIZE;',
  '    while (table[h] != -1) h = (h + 1) % SIZE;',
  '    table[h] = key;',
  '}',
  '',
  'int main() {',
  '    for (int i = 0; i < SIZE; i++) table[i] = -1;',
  '    insert(10);',
  '    insert(17);',
  '    insert(24);',
  '    for (int i = 0; i < SIZE; i++) printf("%d ", table[i]);',
  '    printf("\\n");',
  '    return 0;',
  '}',
];

const PRELUDE = ['#include <stdio.h>', '#define SIZE 7', '', 'int table[SIZE];   // -1 = empty', ''];
const run = (ins: number[], finds: number[]) => [
  'int main() {',
  '    for (int i = 0; i < SIZE; i++) table[i] = -1;',
  ...ins.map((k) => `    insert(${k});`),
  ...finds.map((k) => `    printf("%d ", search(${k}));`),
  '    return 0;',
  '}',
];
const LAB = {
  prelude: PRELUDE,
  starter: ['void insert(int key) {', '    // linear probing: home slot key % SIZE, then the next free slot', '}', '', 'int search(int key) {', '    // return the slot index of key, or -1', '    return -1;', '}'],
  sampleMain: run([10, 17, 24], [24, 3]),
  tests: [
    { name: 'collisions 10 17 24', main: run([10, 17, 24], [24, 3]), expect: '5 -1' },
    { name: 'no collision', main: run([1, 2, 3], [2, 6]), expect: '2 -1' },
    { name: 'wrap round', main: run([6, 13, 20], [20, 13]), expect: '1 0', hidden: true },
    { name: 'search walks past other keys', main: run([3, 10, 4], [4, 17]), expect: '5 -1', hidden: true },
  ],
  hints: ['insert: int h = key % SIZE; while (table[h] != -1) h = (h + 1) % SIZE; table[h] = key;', 'search: start at key % SIZE and walk while table[h] != -1.', 'Inside the search loop: if (table[h] == key) return h; h = (h + 1) % SIZE; After the loop return -1.'],
  solution: CODE.slice(3).map((l) => l.replace(/\s+\/\/.*$/, '')),
};

const PREDICT: PredictLevel[] = [
  { code: ['// SIZE 7, empty table', 'insert(9);  // which slot?'], output: '2', explain: '9 % 7 = 2, and it is free.' },
  { code: ['// SIZE 7: 9 is in slot 2', 'insert(16);  // which slot?'], output: '3', explain: '16 % 7 = 2 is taken, so slot 3.' },
  { code: ['// SIZE 7: slots 5 and 6 taken', 'insert(12);  // which slot?'], output: '0', explain: '12 % 7 = 5, 6 taken too, wrap round to 0.' },
  { code: ['// 5 of 7 slots filled', '// load factor (2 decimals)?'], output: '0.71', explain: '5 ÷ 7 = 0.71: time to grow the table.' },
];

const BUGS: Bug[] = [
  {
    code: ['while (table[h] != -1)', '    h = h + 1;'],
    question: 'Inserting near the end of the table writes outside the array. Why?',
    options: ['No wrap round: use h = (h + 1) % SIZE', 'Start h at 0', 'Use == -1', 'Nothing wrong'],
    answer: 0,
    fix: ['while (table[h] != -1)', '    h = (h + 1) % SIZE;'],
    explain: 'After slot SIZE − 1 the index must go back to 0, or it runs past the end of the array.',
  },
  {
    code: ['int search(int key) {', '    int h = key % SIZE;', '    if (table[h] == key) return h;', '    return -1;', '}'],
    question: 'search(24) says -1, but 24 IS in the table. Why?',
    options: ['It only checks the home slot: walk forward like insert did', 'Use key / SIZE', 'table is wrong', 'Nothing wrong'],
    answer: 0,
    fix: ['int search(int key) {', '    int h = key % SIZE;', '    while (table[h] != -1) {', '        if (table[h] == key) return h;', '        h = (h + 1) % SIZE;', '    }', '    return -1;', '}'],
    explain: '24 collided and was placed further along. Search must follow the same path.',
  },
  {
    code: ['// delete 17:', 'int h = search(17);', 'table[h] = -1;'],
    question: 'After this delete, search(24) fails even though 24 is still there. Why?',
    options: ['The new hole stops the search early: mark deleted slots with a special value (a tombstone) instead of -1', 'search is wrong', 'Use free', 'Nothing wrong'],
    answer: 0,
    fix: ['// delete 17:', 'int h = search(17);', 'table[h] = -2;   // "deleted": search keeps walking, insert may reuse it'],
    explain: '24 sits after 17 in the cluster. An empty slot in the middle makes search think the cluster ended.',
  },
];

const FLASH: Flashcard[] = [
  { front: 'Linear probing', back: 'collision? try the next slot: h = (h + 1) % SIZE' },
  { front: 'Empty slot marker', back: '-1 (or any value that is never a key)' },
  { front: 'Search stops at…', back: 'the key (found) or an empty slot (not found)' },
  { front: 'Cluster', back: 'a block of filled slots that keeps growing' },
  { front: 'Load factor', back: 'filled ÷ SIZE; keep it below about 0.7' },
  { front: 'Rehash', back: 'make a bigger table and re-insert every key' },
];

const PANELS = withScenes(STORY, probingStory());

export function HashProbing({ complete }: LessonContentProps) {
  return (
    <>
      <Section eyebrow="Start here" title="The easy version first">
        <StoryMode id="hash-probing" panels={PANELS} />
        <Formula
          label="Insert with linear probing"
          code="h = key % SIZE;     while (taken) h = (h + 1) % SIZE;     table[h] = key;"
          parts={[
            { text: 'h = key % SIZE', explain: 'the home slot', color: '#7cb7ff' },
            { text: 'h = (h + 1) % SIZE', explain: 'next slot, wrap round', color: '#ff9e6b' },
            { text: 'table[h] = key', explain: 'park in the free slot', color: '#8fe3b4' },
          ]}
        />
      </Section>

      <Section eyebrow="Watch it" title="Watch the keys park">
        <DsaStepper id="hash-probing" code={CODE} steps={probeSteps()} width={520} height={280} />
        <Callout kind="tip">10, 17 and 24 all want slot 3. Watch them pile up into 3, 4, 5: that block is a cluster, and 5 and 20 make it longer.</Callout>
      </Section>

      <Section eyebrow="Be the algorithm" title="You park the keys">
        <AlgoGame id="hash-probing" title="Linear probing, SIZE 7" steps={probeGameSteps()} finish="Home slot first, then step forward with wrap round, and grow the table before it gets too full." />
      </Section>

      <Section eyebrow="See it in a real program" title="Insert 10, 17 and 24">
        <MemRunner id="hash-probing" file="probe.c" goal="Three keys with the same home slot end up in 3, 4 and 5: prints -1 -1 -1 10 17 24 -1." lines={PROG} maxSteps={2000} />
      </Section>

      <Section eyebrow="Trace it" title="h walking forward">
        <MemTrace lines={PROG} watch={['h', 'table']} from={11} note="Each insert starts h at the home slot; collisions make h step forward one slot at a time." />
      </Section>

      <Section eyebrow="Code it yourself" title="Write insert() and search()">
        <CodeLab mem id="hash-probing" title="probing insert and search" task={<>Write <code>insert(key)</code> and <code>search(key)</code> with linear probing (SIZE 7, −1 = empty). search returns the slot or −1. The tests include wrapping round the end.</>} {...LAB} />
      </Section>

      <Section eyebrow="Complexity" title="How fast is it?">
        <ComplexityCard name="Linear probing" best="O(1)" avg="O(1) while the load factor is low" worst="O(n) (one big cluster)" space="O(SIZE), no pointers" note="Probing keeps everything in one array, which is fast for the memory cache. But as the table fills, clusters grow and probes get long, so tables grow (rehash) at about 0.7 full." />
      </Section>

      <Section eyebrow="Guided practice" title="Complete the program">
        <FillBlanks
          id="hash-probing"
          task={<>Complete search with linear probing.</>}
          lines={[
            ['int h = ', { id: 'q1', options: ['key % SIZE', '0', 'key', 'SIZE - 1'], answer: 'key % SIZE', hint: 'Start at the home slot.' }, ';'],
            ['while (table[h] != ', { id: 'q2', options: ['-1', 'key', '0', 'h'], answer: '-1', hint: 'An empty slot ends the search.' }, ') {'],
            ['    if (table[h] == key) return ', { id: 'q3', options: ['h', 'key', '1', 'table[h]'], answer: 'h', hint: 'The slot index.' }, ';'],
            ['    h = ', { id: 'q4', options: ['(h + 1) % SIZE', 'h + 1', 'h - 1', 'key % SIZE'], answer: '(h + 1) % SIZE', hint: 'Next slot, wrap round.' }, ';'],
            ['}'],
            ['return -1;'],
          ]}
          output={'5 -1'}
        />
      </Section>

      <Section eyebrow="Think like the computer" title="Predict the output">
        <PredictOutput id="hash-probing" levels={PREDICT} />
      </Section>

      <Section eyebrow="Debugging" title="Bug hunt">
        <BugHunt id="hash-probing" bugs={BUGS} />
      </Section>

      <Section eyebrow="Remember it" title="Flashcards">
        <FlashCards id="hash-probing" cards={FLASH} />
      </Section>

      <Section eyebrow="Revise in 30 seconds" title="Cheat sheet and common doubts">
        <CheatSheet
          title="Linear probing"
          rows={[
            { left: 'Home slot', right: 'h = key % SIZE;' },
            { left: 'Collision', right: 'h = (h + 1) % SIZE;' },
            { left: 'Search stops', right: 'key found, or empty slot' },
            { left: 'Delete', right: 'mark as "deleted" (tombstone), not empty' },
            { left: 'Grow', right: 'load factor > 0.7 → rehash' },
          ]}
          trick={<b>"Slot taken? Park in the next one."</b>}
        />
        <Doubts
          items={[
            { q: 'Chaining or probing: which is better?', a: <p>Chaining copes well with a full table and makes delete easy. Probing uses one plain array (no malloc, no pointers), which is faster in practice while the table is not too full. Many real libraries use probing.</p> },
            { q: 'What is quadratic probing?', a: <p>Instead of trying h+1, h+2, h+3…, try h+1, h+4, h+9… (squares). Colliding keys spread out more, so clusters stay smaller.</p> },
            { q: 'Can search loop forever?', a: <p>Yes, if the table is completely full and the key is missing: there is no empty slot to stop at. Never let the table fill up (grow it at 0.7), or count the probes and stop after SIZE.</p> },
          ]}
        />
      </Section>

      <Quiz
        onComplete={complete}
        questions={[
          { q: 'Linear probing: slot h is taken. Next try…', options: ['h − 1', '(h + 1) % SIZE', 'key % SIZE again'], answer: 1, explain: 'Step forward and wrap round.' },
          { q: 'A search for a missing key stops at…', options: ['the home slot', 'the first empty slot', 'the last slot'], answer: 1, explain: 'The key would have been placed there.' },
          { q: 'Load factor 6 / 10 = 0.6. Grow the table?', options: ['Not yet', 'Yes, now'], answer: 0, explain: 'Usually at about 0.7.' },
          { q: 'Why not just set a deleted slot to -1?', options: ['It wastes memory', 'It can break searches for keys after it in the cluster', 'It is slower'], answer: 1, explain: 'Use a "deleted" marker.' },
        ]}
      />
    </>
  );
}
