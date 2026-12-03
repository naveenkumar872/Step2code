import { Callout, Quiz, Section } from '@/components/learn/LessonKit';
import { withScenes } from '@/components/learn/StoryScene';
import { postfixStory } from './stackhashStories';
import { CheatSheet, Doubts, FillBlanks, Formula, StoryMode, type StoryPanel } from '@/components/learn/EasyKit';
import { BugHunt, FlashCards, PredictOutput, type Bug, type Flashcard, type PredictLevel } from '@/components/learn/ExtraKit';
import { AlgoGame, ComplexityCard } from '@/components/learn/DsaGames';
import { CodeLab } from '@/components/learn/CodeLab';
import { MemRunner } from '@/components/learn/MemRunner';
import { MemTrace } from '@/components/learn/MemTrace';
import { DsaStepper, type DStep } from '@/components/learn/DsaFlow';
import { postfixGameSteps } from '@/components/learn/StackHashGames';
import { boxStep, frame, label, row, stack } from '@/components/learn/boxSteps';
import type { SText } from '@/components/learn/MemScene';
import type { LessonContentProps } from '../../LessonPage';

// ---------------------------------------------------------------------------
// Start here
// ---------------------------------------------------------------------------

const STORY: StoryPanel[] = [
  { mood: 'talk', title: 'How does a calculator think?', text: <>You type <code>8 - 2 * 3</code>. You know to do the × first. But how does a program know? One clever way: rewrite the expression so the order is <b>built in</b>, then use a stack.</> },
  { mood: 'think', title: 'Postfix: operator AFTER the numbers', text: <>Normal (<b>infix</b>) writing puts the operator between: <code>8 - 2</code>. <b>Postfix</b> puts it after: <code>8 2 -</code>. No brackets and no precedence rules are ever needed.</> },
  { mood: 'work', title: 'Numbers wait on a stack', text: <>Read left to right. A <b>number</b>? Push it. An <b>operator</b>? Pop two numbers, do the sum, push the answer back.</> },
  { mood: 'sad', title: 'Careful with the order', text: <>The first pop gives the RIGHT number (b), the second pop gives the LEFT number (a). For − and ÷ the order matters: <code>a - b</code>, not <code>b - a</code>.</> },
  { mood: 'happy', title: 'One number left', text: <>When the expression ends, exactly one number is left on the stack. That is the answer.</> },
  { mood: 'celebrate', title: 'Where it is used', text: <>Calculators, compilers and interpreters turn your expressions into postfix (also called <b>Reverse Polish Notation</b>) and evaluate them exactly like this.</> },
];

// ---------------------------------------------------------------------------
// Watch it
// ---------------------------------------------------------------------------

const CODE = [
  'int evalPostfix(char s[]) {',
  '    for (int i = 0; s[i] != \'\\0\'; i++) {',
  '        char c = s[i];',
  "        if (c >= '0' && c <= '9') {",
  "            push(c - '0');          // a number: push it",
  '        } else {',
  '            int b = pop();          // the RIGHT number comes off first',
  '            int a = pop();          // then the LEFT number',
  "            if (c == '+') push(a + b);",
  "            else if (c == '-') push(a - b);",
  "            else if (c == '*') push(a * b);",
  '            else push(a / b);',
  '        }',
  '    }',
  '    return pop();                   // the answer is the only thing left',
  '}',
];
const OP_LINE: Record<string, number> = { '+': 8, '-': 9, '*': 10, '/': 11 };
const SYM: Record<string, string> = { '+': '+', '-': '−', '*': '×', '/': '÷' };

function postfixSteps(s = '82-3*'): DStep[] {
  const chars = s.split('');
  const pic = (i: number, st: number[], o: { hot?: boolean; texts?: SText[] } = {}) => ({
    boxes: [
      ...row('e', chars, 40, 70, { name: (k) => `[${k}]`, hot: i >= 0 && i < chars.length ? [i] : [], tone: (k) => (k < i ? 'ghost' : 'val') }),
      ...stack('s', st, 440, 330, { slots: 3, hot: o.hot && st.length ? [st.length - 1] : [] }),
    ],
    groups: [frame('sf', 426, 166, 94, 178, 'stack')],
    texts: o.texts ?? [],
  });
  const S: DStep[] = [];
  const st: number[] = [];
  S.push(boxStep('The postfix expression', pic(-1, []), -1, <><b>8 2 - 3 *</b> is postfix for <code>(8 − 2) × 3</code>. Read it from left to right, using a stack for the numbers.</>, { kind: 'problem' }));
  chars.forEach((c, i) => {
    if (/\d/.test(c)) {
      st.push(Number(c));
      S.push(
        boxStep(`Read ${c}: push it`, pic(i, [...st], { hot: true }), 4, <>{c} is a number, so <b>push({c})</b>. Numbers wait on the stack until an operator needs them.</>, {
          mood: 'work',
          ask: i === 0 ? { q: <>The next character is <b>2</b>. What will happen to it?</>, options: ['push 2', 'pop 8', 'print 8'], answer: 0, explain: <>Right: every number is pushed. The stack becomes 8, 2.</> } : undefined,
        }),
      );
    } else {
      const b = st.pop()!;
      const a = st.pop()!;
      const r = c === '+' ? a + b : c === '-' ? a - b : c === '*' ? a * b : Math.trunc(a / b);
      S.push(
        boxStep(`Read ${SYM[c]}: pop b, then a`, pic(i, [...st], { texts: [label('lb', 40, 200, `b = ${b}  (popped first)`, 'big'), label('la', 40, 240, `a = ${a}  (popped second)`, 'big')] }), 7, <>{SYM[c]} is an operator: pop twice. The FIRST pop gives <b>b = {b}</b> (the right side), the second gives <b>a = {a}</b> (the left side).</>, {
          kind: 'check',
          mood: 'think',
          ask: c === '-' ? { q: <>a = {a}, b = {b}. What is pushed back for −?</>, options: [`${a - b}`, `${b - a}`, `${a + b}`], answer: 0, explain: <>a − b = {a} − {b} = {a - b}. The left number minus the right number.</> } : undefined,
        }),
      );
      st.push(r);
      S.push(boxStep(`Compute ${a} ${SYM[c]} ${b} = ${r}`, pic(i, [...st], { hot: true, texts: [label('lr', 40, 220, `${a} ${SYM[c]} ${b} = ${r}`, 'big')] }), OP_LINE[c], <><b>push(a {c} b)</b>: {a} {SYM[c]} {b} = {r} goes back on the stack, ready for the next operator.</>, { kind: 'rewrite', mood: 'happy' }));
    }
  });
  const ans = st.pop()!;
  S.push(boxStep('The answer is the last number', pic(chars.length, [], { texts: [label('ans', 40, 220, `answer = ${ans}`, 'big')] }), 14, <>The expression has ended and one number is left: <b>return pop()</b> gives <b>{ans}</b>. Check: (8 − 2) × 3 = 18. ✓</>, { kind: 'done', mood: 'celebrate', out: String(ans) }));
  return S;
}

// ---------------------------------------------------------------------------
// See it in a real program
// ---------------------------------------------------------------------------

const PROG = [
  '#include <stdio.h>',
  '',
  'int st[50];',
  'int top = -1;',
  'void push(int x) { st[++top] = x; }',
  'int pop() { return st[top--]; }',
  '',
  'int main() {',
  '    char s[] = "82-3*";',
  "    for (int i = 0; s[i] != '\\0'; i++) {",
  '        char c = s[i];',
  "        if (c >= '0' && c <= '9') push(c - '0');",
  '        else {',
  '            int b = pop();',
  '            int a = pop();',
  "            if (c == '+') push(a + b);",
  "            else if (c == '-') push(a - b);",
  "            else if (c == '*') push(a * b);",
  '            else push(a / b);',
  '        }',
  '    }',
  '    printf("answer = %d\\n", pop());',
  '    return 0;',
  '}',
];

// ---------------------------------------------------------------------------
// Code it yourself
// ---------------------------------------------------------------------------

const PRELUDE = ['#include <stdio.h>', '', 'int st[50];', 'int top = -1;', 'void push(int x) { st[++top] = x; }', 'int pop() { return st[top--]; }', ''];
const call = (e: string) => ['int main() {', `    printf("%d", evalPostfix("${e}"));`, '    return 0;', '}'];
const LAB = {
  prelude: PRELUDE,
  starter: ['int evalPostfix(char s[]) {', '    // s has single digits and + - * /', '    // use push() and pop() (already written above)', '    return 0;', '}'],
  sampleMain: call('23*5+'),
  tests: [
    { name: '2 3 * 5 +  =  11', main: call('23*5+'), expect: '11' },
    { name: '8 2 - 3 *  =  18 (order of −)', main: call('82-3*'), expect: '18' },
    { name: '9 3 /  =  3 (order of ÷)', main: call('93/'), expect: '3', hidden: true },
    { name: 'just one number', main: call('7'), expect: '7', hidden: true },
    { name: '1 2 + 3 4 + *  =  21', main: call('12+34+*'), expect: '21', hidden: true },
  ],
  hints: ["Loop over s until '\\0'. If c is a digit, push(c - '0').", 'Otherwise pop b FIRST, then a, and push the result of a (op) b.', 'At the end, return pop();'],
  solution: CODE.map((l) => l.replace(/\s+\/\/.*$/, '')),
};

const PREDICT: PredictLevel[] = [
  { code: ['printf("%d", evalPostfix("45+"));'], output: '9', explain: '4 + 5.' },
  { code: ['printf("%d", evalPostfix("52-"));'], output: '3', explain: 'b = 2 (popped first), a = 5: a − b = 3.' },
  { code: ['printf("%d", evalPostfix("234*+"));'], output: '14', explain: '3 4 * = 12 first, then 2 + 12 = 14. Postfix for 2 + 3 × 4.' },
  { code: ['// stack after reading "123" ?'], output: '1 2 3', explain: 'Three numbers pushed: 3 is on top.' },
];

const BUGS: Bug[] = [
  {
    code: ['int a = pop();', 'int b = pop();', "if (c == '-') push(a - b);"],
    question: '"52-" gives -3 instead of 3. Why?',
    options: ['The first pop is the RIGHT number: pop b first, then a', 'push is wrong', "c - '0' is wrong", 'Nothing wrong'],
    answer: 0,
    fix: ['int b = pop();', 'int a = pop();', "if (c == '-') push(a - b);"],
    explain: 'Last in, first out: 2 was pushed last, so it comes off first.',
  },
  {
    code: ["if (c >= '0' && c <= '9') push(c);"],
    question: '"23+" gives 101 instead of 5. Why?',
    options: ["c is a character: push(c - '0') to get its number value", 'Use pop', 'The loop is wrong', 'Nothing wrong'],
    answer: 0,
    fix: ["if (c >= '0' && c <= '9') push(c - '0');"],
    explain: "'2' is ASCII 50 and '3' is 51: 50 + 51 = 101. c - '0' turns '2' into 2.",
  },
  {
    code: ['int pop() { return st[--top]; }'],
    question: 'pop returns the wrong number. Why?',
    options: ['top is the index of the top item: return st[top--] (read, then move down)', 'st is too small', 'Use top++', 'Nothing wrong'],
    answer: 0,
    fix: ['int pop() { return st[top--]; }'],
    explain: '--top moves down BEFORE reading, so it skips the real top item.',
  },
];

const FLASH: Flashcard[] = [
  { front: 'Postfix', back: 'operator after the numbers: 8 2 - means 8 − 2' },
  { front: 'Read a number', back: "push(c - '0');" },
  { front: 'Read an operator', back: 'b = pop(); a = pop(); push(a op b);' },
  { front: 'Which pop is b?', back: 'the FIRST pop (the right-hand number)' },
  { front: 'The answer', back: 'the one number left: return pop();' },
  { front: 'Cost', back: 'O(n) time, O(n) stack space' },
];

const PANELS = withScenes(STORY, postfixStory());

export function PostfixEval({ complete }: LessonContentProps) {
  return (
    <>
      <Section eyebrow="Start here" title="The easy version first">
        <StoryMode id="postfix-eval" panels={PANELS} />
        <Formula
          label="For every character"
          code="number → push(n);     operator → b = pop(); a = pop(); push(a op b);"
          parts={[
            { text: 'number → push(n)', explain: 'numbers wait on the stack', color: '#8fe3b4' },
            { text: 'b = pop(); a = pop();', explain: 'right side first, then left', color: '#ff9e6b' },
            { text: 'push(a op b)', explain: 'the result goes back', color: '#7cb7ff' },
          ]}
        />
      </Section>

      <Section eyebrow="Watch it" title="Evaluate 8 2 - 3 *">
        <DsaStepper id="postfix-eval" code={CODE} steps={postfixSteps()} width={620} height={360} />
        <Callout kind="tip">Watch the order at the − sign: b (popped first) is 2 and a is 8, so the answer is 8 − 2, not 2 − 8.</Callout>
      </Section>

      <Section eyebrow="Be the algorithm" title="You run the calculator">
        <AlgoGame id="postfix-eval" title="Evaluate 3 4 + 2 *" steps={postfixGameSteps()} finish="Numbers are pushed, operators pop two and push one, and the last number is the answer." />
      </Section>

      <Section eyebrow="See it in a real program" title="A tiny postfix calculator">
        <MemRunner id="postfix-eval" file="postfix.c" goal="Evaluate &quot;82-3*&quot; with an array stack and print 18." lines={PROG} maxSteps={2500} />
      </Section>

      <Section eyebrow="Trace it" title="c and top, character by character">
        <MemTrace lines={PROG} watch={['c', 'top', 'st']} from={8} note="top goes up by 1 for every number and down by 1 for every operator (two pops, one push)." />
      </Section>

      <Section eyebrow="Code it yourself" title="Write evalPostfix()">
        <CodeLab mem id="postfix-eval" title="evalPostfix" task={<>Write <code>evalPostfix(s)</code> for single-digit postfix expressions with + − × ÷. push() and pop() are already written. The tests check the order for − and ÷.</>} {...LAB} />
      </Section>

      <Section eyebrow="Complexity" title="How fast is it?">
        <ComplexityCard name="Evaluate postfix" best="O(n)" avg="O(n)" worst="O(n)" space="O(n) for the stack" note="Each character is read once, and each push or pop is O(1). The stack holds at most about n/2 numbers." />
      </Section>

      <Section eyebrow="Guided practice" title="Complete the program">
        <FillBlanks
          id="postfix-eval"
          task={<>Complete the loop body.</>}
          lines={[
            ["if (c >= '0' && c <= '9') {"],
            ['    push(', { id: 'p1', options: ["c - '0'", 'c', "c + '0'", '0'], answer: "c - '0'", hint: 'Turn the character into its number.' }, ');'],
            ['} else {'],
            ['    int b = ', { id: 'p2', options: ['pop()', 'top', 'st[0]', 'push()'], answer: 'pop()', hint: 'The right-hand number.' }, ';'],
            ['    int a = pop();'],
            ["    if (c == '-') push(", { id: 'p3', options: ['a - b', 'b - a', 'a + b', 'b'], answer: 'a - b', hint: 'left minus right' }, ');'],
            ['}'],
          ]}
          output={'answer = 18'}
        />
      </Section>

      <Section eyebrow="Think like the computer" title="Predict the output">
        <PredictOutput id="postfix-eval" levels={PREDICT} />
      </Section>

      <Section eyebrow="Debugging" title="Bug hunt">
        <BugHunt id="postfix-eval" bugs={BUGS} />
      </Section>

      <Section eyebrow="Remember it" title="Flashcards">
        <FlashCards id="postfix-eval" cards={FLASH} />
      </Section>

      <Section eyebrow="Revise in 30 seconds" title="Cheat sheet and common doubts">
        <CheatSheet
          title="Postfix evaluation"
          rows={[
            { left: 'Number', right: "push(c - '0');" },
            { left: 'Operator', right: 'b = pop(); a = pop(); push(a op b);' },
            { left: 'End', right: 'return pop();' },
            { left: 'Example', right: '8 2 - 3 *  =  (8 − 2) × 3 = 18' },
          ]}
          trick={<b>"Numbers wait, operators work."</b>}
        />
        <Doubts
          items={[
            { q: 'What about numbers with more than one digit, like 12?', a: <p>Put a space between tokens ("12 3 +"). While reading digits, build the number: <code>n = n * 10 + (c - '0');</code> and push n when you reach a space or operator.</p> },
            { q: 'What is prefix (Polish) notation?', a: <p>The operator comes FIRST: <code>- 8 2</code>. Evaluate it the same way but read from RIGHT to left, and the first pop is a (the left number).</p> },
            { q: 'What if the expression is wrong, like "2+"?', a: <p>pop() on an empty stack. A real program checks <code>top &lt; 1</code> before popping two numbers and reports "invalid expression". At the end exactly one number must be left.</p> },
          ]}
        />
      </Section>

      <Quiz
        onComplete={complete}
        questions={[
          { q: 'In postfix, the operator comes…', options: ['before the numbers', 'between the numbers', 'after the numbers'], answer: 2, explain: '8 2 - means 8 − 2.' },
          { q: 'When an operator is read, the FIRST pop gives…', options: ['the left number (a)', 'the right number (b)', 'the answer'], answer: 1, explain: 'It was pushed last, so it comes off first.' },
          { q: '"52-" evaluates to…', options: ['3', '-3', '7', '52'], answer: 0, explain: 'a − b = 5 − 2.' },
          { q: 'Why is no precedence needed in postfix?', options: ['It only has +', 'The order of the operators already shows which runs first', 'It uses brackets', 'It is evaluated right to left'], answer: 1, explain: 'Each operator works on the numbers right before it.' },
        ]}
      />
    </>
  );
}
