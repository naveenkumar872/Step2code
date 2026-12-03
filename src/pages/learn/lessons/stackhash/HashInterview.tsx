import { Callout, Quiz, Section } from '@/components/learn/LessonKit';
import { withScenes } from '@/components/learn/StoryScene';
import { hashInterviewStory } from './stackhashStories';
import { CheatSheet, Doubts, FillBlanks, Formula, StoryMode, type StoryPanel } from '@/components/learn/EasyKit';
import { BugHunt, FlashCards, PredictOutput, type Bug, type Flashcard, type PredictLevel } from '@/components/learn/ExtraKit';
import { AlgoGame, ComplexityCard } from '@/components/learn/DsaGames';
import { CodeLab } from '@/components/learn/CodeLab';
import { MemRunner } from '@/components/learn/MemRunner';
import { MemTrace } from '@/components/learn/MemTrace';
import { StepperChooser, type DStep } from '@/components/learn/DsaFlow';
import { hashInterviewGameSteps } from '@/components/learn/StackHashGames';
import { boxStep, label, row } from '@/components/learn/boxSteps';
import type { Tone } from '@/components/learn/MemScene';
import type { LessonContentProps } from '../../LessonPage';

const STORY: StoryPanel[] = [
  { mood: 'talk', title: 'Remember what you have seen', text: <>Many interview questions sound like "find a pair", "find a repeat" or "do these have the same letters?". The slow answer compares everything with everything: <b>O(n²)</b>.</> },
  { mood: 'think', title: 'A memory with O(1) lookup', text: <>A hash table (or, when the values are small, a plain array used as one) answers "have I seen this before?" in about O(1). That turns the slow answer into <b>one pass</b>.</> },
  { mood: 'work', title: 'Two sum', text: <>Find two numbers that add up to a target. For each number, the partner we NEED is <code>target − a[i]</code>. Have we seen it? If yes, done. If no, remember a[i].</> },
  { mood: 'happy', title: 'Counting letters', text: <>For letters a to z, an array <code>count[26]</code> is a perfect hash table: <code>count[c - 'a']</code>. Anagrams have exactly the same counts.</> },
  { mood: 'think', title: 'First unique character', text: <>Count every letter first. Then scan the word again from the left: the first letter with count 1 is the answer.</> },
  { mood: 'celebrate', title: 'Space for time', text: <>Each trick uses some extra memory to save a lot of time. That trade is the heart of hashing, and interviewers love to ask about it.</> },
];

// ---------------------------------------------------------------------------
// Watch: two sum and anagram
// ---------------------------------------------------------------------------

const TWO_SUM_CODE = [
  '// values are 0..99, so an array of 100 works as the hash table',
  'int seen[100];                     // seen[v] = index of v, or -1',
  '',
  'void twoSum(int a[], int n, int target) {',
  '    for (int v = 0; v < 100; v++) seen[v] = -1;',
  '    for (int i = 0; i < n; i++) {',
  '        int need = target - a[i];  // the partner we need',
  '        if (need >= 0 && need < 100 && seen[need] != -1) {',
  '            printf("%d %d\\n", seen[need], i);   // found the pair',
  '            return;',
  '        }',
  '        seen[a[i]] = i;            // remember a[i] for later',
  '    }',
  '    printf("none\\n");',
  '}',
];

function twoSumSteps(): DStep[] {
  const a = [4, 9, 1, 6, 3];
  const target = 10;
  const seen: string[] = [];
  const pic = (i: number, o: { need?: number; hotSeen?: number; found?: boolean } = {}) => ({
    boxes: [
      ...row('a', a, 40, 70, { name: (k) => `a[${k}]`, hot: i >= 0 ? [i] : [], tone: (k) => (k < i ? 'ghost' : o.found && (k === i || String(a[k]) === seen[o.hotSeen ?? -1]?.split('→')[0]) ? 'good' : 'val') }),
      ...row('seen', seen.length ? seen : [''], 40, 230, { w: 70, name: () => undefined, hot: o.hotSeen !== undefined ? [o.hotSeen] : [], tone: (k) => (o.found && k === o.hotSeen ? 'good' : seen.length ? 'heap' : 'ghost') }),
    ],
    texts: [label('t', 40, 22, `target = ${target}`, 'big'), label('sl', 40, 200, 'seen (value → index)', 'muted'), ...(o.need !== undefined ? [label('need', 360, 150, `need = ${target} − ${a[i]} = ${o.need}`, 'big')] : [])],
  });
  const S: DStep[] = [];
  S.push(boxStep('Find two numbers that add up to 10', pic(-1), 3, <>Which two numbers in 4 9 1 6 3 add up to <b>10</b>? Checking every pair would be O(n²). We will do it in ONE pass.</>, { kind: 'problem' }));
  for (let i = 0; i < a.length; i++) {
    const need = target - a[i];
    const hit = seen.findIndex((s) => s.startsWith(`${need}→`));
    S.push(
      boxStep(`a[${i}] = ${a[i]}: need ${need}`, pic(i, { need, hotSeen: hit >= 0 ? hit : undefined }), 6, hit >= 0 ? <>We need <b>{need}</b>, and seen says {need} was at index {seen[hit].split('→')[1]}!</> : <>We need <b>{need}</b> to make 10. Look it up in seen: it is not there{seen.length ? '' : ' (seen is empty)'}.</>, {
        kind: 'check',
        mood: 'think',
        ask: i === 2 ? { q: <>a[2] = 1, so we need 9. seen holds 4→0 and 9→1. Found?</>, options: ['Yes: indexes 1 and 2', 'No'], answer: 0, explain: <>Yes: 9 was seen at index 1, and 9 + 1 = 10.</> } : undefined,
      }),
    );
    if (hit >= 0) {
      S.push(boxStep(`Found: a[${seen[hit].split('→')[1]}] + a[${i}] = 10`, pic(i, { hotSeen: hit, found: true }), 8, <>Print <b>{seen[hit].split('→')[1]} {i}</b>: {need} + {a[i]} = 10. We looked at 3 numbers, and each lookup was one array access.</>, { kind: 'done', mood: 'celebrate', out: `${seen[hit].split('→')[1]} ${i}` }));
      break;
    }
    seen.push(`${a[i]}→${i}`);
    S.push(boxStep(`Remember ${a[i]} → ${i}`, pic(i, { hotSeen: seen.length - 1 }), 11, <><b>seen[{a[i]}] = {i}</b>: if a later number needs {a[i]}, we will find it in O(1).</>, { kind: 'rewrite', mood: 'work' }));
  }
  return S;
}

const ANAGRAM_CODE = [
  'int isAnagram(char a[], char b[]) {',
  '    int count[26];',
  '    for (int i = 0; i < 26; i++) count[i] = 0;',
  "    for (int i = 0; a[i] != '\\0'; i++) count[a[i] - 'a']++;   // +1 for a",
  "    for (int i = 0; b[i] != '\\0'; i++) count[b[i] - 'a']--;   // -1 for b",
  '    for (int i = 0; i < 26; i++)',
  '        if (count[i] != 0) return 0;     // some letter does not match',
  '    return 1;                            // every count is back to 0',
  '}',
];

function anagramSteps(): DStep[] {
  const A = 'listen';
  const B = 'silent';
  const letters = [...new Set((A + B).split(''))].sort();
  const count: Record<string, number> = Object.fromEntries(letters.map((l) => [l, 0]));
  const pic = (word: 'a' | 'b' | 'none', i: number, hotLetter?: string, tone?: Record<number, Tone>) => ({
    boxes: [
      ...row('wa', A.split(''), 40, 60, { name: (k) => (k === 0 ? 'a' : undefined), hot: word === 'a' ? [i] : [], tone: (k) => (word === 'b' || word === 'none' || k < i ? 'ghost' : 'val') }),
      ...row('wb', B.split(''), 440, 60, { name: (k) => (k === 0 ? 'b' : undefined), hot: word === 'b' ? [i] : [], tone: (k) => (word === 'none' || (word === 'b' && k < i) ? 'ghost' : 'val') }),
      ...row('c', letters.map((l) => count[l]), 40, 220, { name: (k) => `${letters[k]}`, hot: hotLetter ? [letters.indexOf(hotLetter)] : [], tone: (k) => tone?.[k] ?? 'heap' }),
    ],
    texts: [label('cl', 40, 180, "count[c - 'a'] (only the letters used are shown)", 'muted')],
  });
  const S: DStep[] = [];
  S.push(boxStep('Are "listen" and "silent" anagrams?', pic('none', -1), 0, <>Anagrams use exactly the same letters the same number of times. Sorting both words would work (O(n log n)), but counting is O(n).</>, { kind: 'problem' }));
  A.split('').forEach((c, i) => {
    count[c]++;
    S.push(boxStep(`a: ${c} → count[${c}] + 1`, pic('a', i, c), 3, <>Letter <b>{c}</b> of "listen": <code>count['{c}' - 'a']++</code> → {count[c]}.</>, { mood: 'work' }));
  });
  B.split('').forEach((c, i) => {
    count[c]--;
    S.push(
      boxStep(`b: ${c} → count[${c}] − 1`, pic('b', i, c), 4, <>Letter <b>{c}</b> of "silent": <code>count['{c}' - 'a']--</code> → {count[c]}.</>, {
        mood: 'work',
        ask: i === 2 ? { q: <>After all of "silent" is done, what will every count be?</>, options: ['0', '1', '-1'], answer: 0, explain: <>0: each letter added once by "listen" is taken away once by "silent".</> } : undefined,
      }),
    );
  });
  S.push(boxStep('Every count is 0: anagrams!', pic('none', -1, undefined, Object.fromEntries(letters.map((_, k) => [k, 'good'])) as Record<number, Tone>), 7, <>All counts are back to 0, so <b>return 1</b>. "cat" and "car" would leave t = +1 and r = −1: return 0.</>, { kind: 'done', mood: 'celebrate', out: '1' }));
  return S;
}

// ---------------------------------------------------------------------------
// See it in a real program + code it yourself (first unique character)
// ---------------------------------------------------------------------------

const PROG = [
  '#include <stdio.h>',
  '',
  'int firstUnique(char s[]) {',
  '    int count[26];',
  '    for (int i = 0; i < 26; i++) count[i] = 0;',
  "    for (int i = 0; s[i] != '\\0'; i++) count[s[i] - 'a']++;",
  "    for (int i = 0; s[i] != '\\0'; i++)",
  "        if (count[s[i] - 'a'] == 1) return i;",
  '    return -1;',
  '}',
  '',
  'int main() {',
  '    char s[] = "sweets";',
  '    printf("first unique: index %d\\n", firstUnique(s));',
  '    return 0;',
  '}',
];

const call = (w: string) => ['int main() {', `    printf("%d", firstUnique("${w}"));`, '    return 0;', '}'];
const LAB = {
  prelude: ['#include <stdio.h>', ''],
  starter: ['int firstUnique(char s[]) {', '    // s has only a-z', '    // return the index of the first letter that appears exactly once, or -1', '    return -1;', '}'],
  sampleMain: call('sweets'),
  tests: [
    { name: '"sweets" → 1 (w)', main: call('sweets'), expect: '1' },
    { name: '"aabb" → -1', main: call('aabb'), expect: '-1' },
    { name: '"leetcode" → 0 (l)', main: call('leetcode'), expect: '0', hidden: true },
    { name: '"loveleetcode" → 2 (v)', main: call('loveleetcode'), expect: '2', hidden: true },
    { name: 'one letter', main: call('x'), expect: '0', hidden: true },
  ],
  hints: ['int count[26]; set all to 0, then count[s[i] - \'a\']++ for every letter.', 'Scan the WORD again (not the count array) from i = 0.', "Return the first i where count[s[i] - 'a'] == 1; after the loop return -1."],
  solution: PROG.slice(2, 10),
};

const PREDICT: PredictLevel[] = [
  { code: ['// a = {3, 5, 2, 8}, target 10', 'twoSum(a, 4, 10);'], output: '2 3', explain: '8 needs 2, and 2 was seen at index 2.' },
  { code: ['printf("%d", isAnagram("night", "thing"));'], output: '1', explain: 'Same letters: n i g h t.' },
  { code: ['printf("%d", isAnagram("aab", "abb"));'], output: '0', explain: 'a appears twice in the first, once in the second.' },
  { code: ['printf("%d", firstUnique("abcab"));'], output: '2', explain: 'a and b appear twice; c (index 2) once.' },
];

const BUGS: Bug[] = [
  {
    code: ['for (int i = 0; i < n; i++) {', '    seen[a[i]] = i;', '    int need = target - a[i];', '    if (seen[need] != -1) { print(seen[need], i); return; }', '}'],
    question: 'For target 10 and a = {5, 1}, it prints "0 0" (5 + 5) even though there is only one 5. Why?',
    options: ['a[i] is remembered BEFORE the lookup, so it pairs with itself: look up first, then remember', 'need is wrong', 'seen is too small', 'Nothing wrong'],
    answer: 0,
    fix: ['for (int i = 0; i < n; i++) {', '    int need = target - a[i];', '    if (seen[need] != -1) { print(seen[need], i); return; }', '    seen[a[i]] = i;', '}'],
    explain: 'Only numbers BEFORE i should be in seen when we look up the partner.',
  },
  {
    code: ['int count[26];', "for (int i = 0; s[i]; i++) count[s[i] - 'a']++;"],
    question: 'The counts are random large numbers. Why?',
    options: ['count is never set to 0 first', "Use s[i] + 'a'", 'Use 25', 'Nothing wrong'],
    answer: 0,
    fix: ['int count[26];', 'for (int i = 0; i < 26; i++) count[i] = 0;', "for (int i = 0; s[i]; i++) count[s[i] - 'a']++;"],
    explain: 'A local array starts with garbage. (int count[26] = {0}; also works.)',
  },
  {
    code: ['// first unique', 'for (int i = 0; i < 26; i++)', '    if (count[i] == 1) return i;'],
    question: 'For "zebra" this returns the index of a, not z. Why?',
    options: ['It scans the alphabet, not the word: scan s from the left instead', 'count is wrong', 'Use == 0', 'Nothing wrong'],
    answer: 0,
    fix: ['// first unique', "for (int i = 0; s[i] != '\\0'; i++)", "    if (count[s[i] - 'a'] == 1) return i;"],
    explain: '"First" means first in the WORD, so walk the word again.',
  },
];

const FLASH: Flashcard[] = [
  { front: 'Two sum: for each a[i]…', back: 'need = target − a[i]; seen? found : remember a[i]' },
  { front: 'Letter → index', back: "c - 'a'  (a = 0 … z = 25)" },
  { front: 'Anagram test', back: '+1 for every letter of a, −1 for b, all counts 0?' },
  { front: 'First unique', back: 'count all, then scan the WORD for count 1' },
  { front: 'Brute force cost', back: 'O(n²) pairs' },
  { front: 'With hashing', back: 'O(n) time, some extra space' },
];

const PANELS = withScenes(STORY, hashInterviewStory());

export function HashInterview({ complete }: LessonContentProps) {
  return (
    <>
      <Section eyebrow="Start here" title="The easy version first">
        <StoryMode id="hash-interview" panels={PANELS} />
        <Formula
          label="Two sum, for each a[i]"
          code="need = target - a[i];     if (seen[need]) found;     seen[a[i]] = i;"
          parts={[
            { text: 'need = target - a[i]', explain: 'the partner we want', color: '#7cb7ff' },
            { text: 'if (seen[need]) found', explain: 'O(1) lookup', color: '#8fe3b4' },
            { text: 'seen[a[i]] = i', explain: 'remember for later', color: '#ff9e6b' },
          ]}
        />
      </Section>

      <Section eyebrow="Watch it" title="Watch hashing save time">
        <StepperChooser
          id="hash-interview"
          width={820}
          height={300}
          examples={[
            { name: '1. Two sum', code: TWO_SUM_CODE, steps: twoSumSteps() },
            { name: '2. Anagram check', code: ANAGRAM_CODE, steps: anagramSteps() },
          ]}
        />
        <Callout kind="tip">In two sum, we never compare two numbers with each other: we only ask seen "do you have the partner?".</Callout>
      </Section>

      <Section eyebrow="Be the algorithm" title="You use the hash table">
        <AlgoGame id="hash-interview" title="Two sum, anagram, first unique" steps={hashInterviewGameSteps()} finish="Remember what you have seen, and every question becomes one quick lookup." />
      </Section>

      <Section eyebrow="See it in a real program" title="First unique character">
        <MemRunner id="hash-interview" file="unique.c" goal="Count the letters of &quot;sweets&quot;, then find the first letter that appears once: index 1 (w)." lines={PROG} maxSteps={2500} />
      </Section>

      <Section eyebrow="Trace it" title="The counts, then the scan">
        <MemTrace lines={PROG} watch={['i', 'count']} from={3} note="The first loop fills count; the second loop walks the word again and stops at the first letter whose count is 1." />
      </Section>

      <Section eyebrow="Code it yourself" title="Write firstUnique()">
        <CodeLab mem id="hash-interview" title="firstUnique" task={<>Write <code>firstUnique(s)</code>: return the index of the first letter that appears exactly once, or −1. Use a count array (O(n)).</>} {...LAB} />
      </Section>

      <Section eyebrow="Complexity" title="How fast is it?">
        <ComplexityCard name="Two sum · anagram · first unique" best="O(n)" avg="O(n)" worst="O(n)" space="O(k): the size of the table (26 letters, or the value range)" note="Brute force: two sum checks every pair (O(n²)); anagrams by sorting cost O(n log n). One pass with a hash table (or a count array) is O(n)." />
      </Section>

      <Section eyebrow="Guided practice" title="Complete the program">
        <FillBlanks
          id="hash-interview"
          task={<>Complete the anagram check.</>}
          lines={[
            ["for (int i = 0; a[i] != '\\0'; i++) count[", { id: 'a1', options: ["a[i] - 'a'", 'a[i]', "a[i] + 'a'", 'i'], answer: "a[i] - 'a'", hint: 'Letter to index 0..25.' }, ']++;'],
            ["for (int i = 0; b[i] != '\\0'; i++) count[b[i] - 'a']", { id: 'a2', options: ['--', '++', '= 0', '*= 2'], answer: '--', hint: 'Take away for the second word.' }, ';'],
            ['for (int i = 0; i < 26; i++)'],
            ['    if (count[i] != ', { id: 'a3', options: ['0', '1', '-1', '26'], answer: '0', hint: 'Every count must be back to 0.' }, ') return 0;'],
            ['return 1;'],
          ]}
          output={'1'}
        />
      </Section>

      <Section eyebrow="Think like the computer" title="Predict the output">
        <PredictOutput id="hash-interview" levels={PREDICT} />
      </Section>

      <Section eyebrow="Debugging" title="Bug hunt">
        <BugHunt id="hash-interview" bugs={BUGS} />
      </Section>

      <Section eyebrow="Remember it" title="Flashcards">
        <FlashCards id="hash-interview" cards={FLASH} />
      </Section>

      <Section eyebrow="Revise in 30 seconds" title="Cheat sheet and common doubts">
        <CheatSheet
          title="Hashing patterns"
          rows={[
            { left: 'Pair with sum', right: 'need = target − x; seen?' },
            { left: 'Same letters', right: 'count[26]: +1 / −1, all 0' },
            { left: 'First unique', right: 'count, then scan the word' },
            { left: 'Duplicates', right: 'seen[x] already set → repeat' },
            { left: 'Letter index', right: "c - 'a'" },
          ]}
          trick={<b>"Remember what you have seen."</b>}
        />
        <Doubts
          items={[
            { q: 'What if the numbers are big or negative?', a: <p>Then an array of 100 is not enough. Use a real hash table (last two lessons) with key % SIZE, or shift negative values by adding an offset. The idea stays the same.</p> },
            { q: 'What is an LRU cache?', a: <p>A small memory that throws away the Least Recently Used item when it is full. It combines a <b>hash table</b> (find any item in O(1)) with a <b>doubly linked list</b> (move an item to the front, drop the last one, in O(1)). It is a famous interview design question that uses Modules 9, 10 and 11 together.</p> },
            { q: 'Two sum on a SORTED array?', a: <p>Then you do not even need a hash table: use two pointers from both ends (Module 8) and move the left one up if the sum is too small, the right one down if too big. O(n) time and O(1) space.</p> },
          ]}
        />
      </Section>

      <Quiz
        onComplete={complete}
        questions={[
          { q: 'Two sum, target 9, a[i] = 4. We look up…', options: ['4', '5', '9', '13'], answer: 1, explain: 'need = 9 − 4 = 5.' },
          { q: 'Why look up BEFORE remembering a[i]?', options: ['speed', 'so a number does not pair with itself', 'to save memory'], answer: 1, explain: 'Only earlier numbers should be in seen.' },
          { q: 'count[s[i] - \'a\'] for s[i] = \'c\' uses index…', options: ['3', '2', '99'], answer: 1, explain: "'c' − 'a' = 2." },
          { q: 'Hashing usually makes these problems…', options: ['O(n²)', 'O(n log n)', 'O(n)'], answer: 2, explain: 'One pass with O(1) lookups.' },
        ]}
      />
    </>
  );
}
