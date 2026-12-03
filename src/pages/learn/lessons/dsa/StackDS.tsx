import { Callout, Quiz, Section } from '@/components/learn/LessonKit';
import { CheatSheet, Doubts, FillBlanks, Formula, StoryMode, type StoryPanel } from '@/components/learn/EasyKit';
import { BugHunt, FlashCards, PredictOutput, type Bug, type Flashcard, type PredictLevel } from '@/components/learn/ExtraKit';
import { AlgoGame, bracketSteps, ComplexityCard } from '@/components/learn/DsaGames';
import { BracketScene, UndoStackScene } from '@/components/learn/DsaVisuals';
import { StackScene } from '@/components/learn/FunctionScenes';
import { CodeLab } from '@/components/learn/CodeLab';
import { ProgramRunner } from '@/components/learn/ProgramRunner';
import { CallTrace, TraceTable } from '@/components/learn/TraceTable';
import type { LessonContentProps } from '../../LessonPage';

const STORY: StoryPanel[] = [
  {
    mood: 'talk',
    title: 'A stack of plates',
    text: (
      <>
        You can only add a plate on <b>top</b> (push) and take the plate from the <b>top</b> (pop). The last plate added is the first one taken: <b>LIFO</b>,
        Last In First Out.
      </>
    ),
  },
  {
    mood: 'work',
    title: 'You use a stack every day: Undo',
    text: (
      <>
        Every time you type, the editor <b>pushes</b> that action on a stack. Ctrl+Z <b>pops</b> the top one, so the <b>last</b> thing you did is undone first. Press
        Play, or step with ⏭.
      </>
    ),
    visual: <UndoStackScene />,
  },
  {
    mood: 'work',
    title: 'You have seen one already!',
    text: <>The call stack from the functions module is a real stack: every call is pushed, every return pops.</>,
    visual: <StackScene />,
  },
  {
    mood: 'think',
    title: 'A stack with an array',
    text: (
      <>
        An array st[] plus an index <b>top</b> = −1 (empty). push: st[++top] = x. pop: return st[top--]. peek: st[top]. Everything is O(1).
      </>
    ),
    visual: <div className="mini-code">{'int st[5], top = -1;\npush(x):  st[++top] = x;\npop():    return st[top--];'}</div>,
  },
  {
    mood: 'sad',
    title: 'Overflow and underflow',
    text: (
      <>
        Pushing onto a full stack (top == SIZE − 1) is <b>overflow</b>. Popping an empty stack (top == −1) is <b>underflow</b>. Always check first.
      </>
    ),
  },
  {
    mood: 'happy',
    title: 'Where stacks are used',
    text: <>Undo/redo, browser back, matching brackets in code, reversing things, evaluating expressions, and the call stack itself.</>,
  },
  {
    mood: 'celebrate',
    title: 'Brackets, just like BODMAS',
    text: (
      <>
        In maths, {'{2×[3+(4−1)]}'} is solved from the <b>inside out</b>: the bracket opened <b>last</b> must close <b>first</b>. That is exactly a stack! Opening
        bracket → push. Closing bracket → it must be the partner of the top one, then pop. Watch it below the story.
      </>
    ),
  },
];

const STACK = [
  '#include <stdio.h>',
  '',
  'int st[5];',
  'int top = -1;',
  '',
  'void push(int x) {',
  '    if (top == 4) {',
  '        printf("Overflow! %d not pushed\\n", x);',
  '        return;',
  '    }',
  '    top++;',
  '    st[top] = x;',
  '}',
  '',
  'int pop() {',
  '    if (top == -1) {',
  '        printf("Underflow!\\n");',
  '        return -1;',
  '    }',
  '    int x = st[top];',
  '    top--;',
  '    return x;',
  '}',
  '',
  'int main() {',
  '    push(10);',
  '    push(20);',
  '    push(30);',
  '    printf("popped %d\\n", pop());',
  '    push(40);',
  '    printf("popped %d\\n", pop());',
  '    printf("popped %d\\n", pop());',
  '    printf("top is now %d\\n", top);',
  '    return 0;',
  '}',
];

const REV = [
  '#include <stdio.h>',
  '',
  'char st[20];',
  'int top = -1;',
  '',
  'int main() {',
  '    char s[20] = "STACK";',
  "    for (int i = 0; s[i] != '\\0'; i++) {",
  '        top++;',
  '        st[top] = s[i];',
  '    }',
  '    while (top >= 0) {',
  '        printf("%c", st[top]);',
  '        top--;',
  '    }',
  '    printf("\\n");',
  '    return 0;',
  '}',
];

const LAB = {
  starter: [
    'int isBalanced(char s[]) {',
    '    // return 1 if every bracket ( [ { is closed in the right order, else 0',
    '    char st[50];',
    '    int top = -1;',
    '    return 1;',
    '}',
  ],
  sampleMain: ['int main() {', '    char s[20] = "{[()]}";', '    printf("%d\\n", isBalanced(s));', '    return 0;', '}'],
  tests: [
    { name: '{[()]}', main: ['int main() {', '    char s[20] = "{[()]}";', '    printf("%d", isBalanced(s));', '    return 0;', '}'], expect: '1' },
    { name: '([)]', main: ['int main() {', '    char s[20] = "([)]";', '    printf("%d", isBalanced(s));', '    return 0;', '}'], expect: '0' },
    { name: '(()  (never closed)', main: ['int main() {', '    char s[20] = "(()";', '    printf("%d", isBalanced(s));', '    return 0;', '}'], expect: '0', hidden: true },
    { name: '())  (extra closing)', main: ['int main() {', '    char s[20] = "())";', '    printf("%d", isBalanced(s));', '    return 0;', '}'], expect: '0', hidden: true },
    { name: 'with other characters', main: ['int main() {', '    char s[30] = "a[b(c)d]{e}";', '    printf("%d", isBalanced(s));', '    return 0;', '}'], expect: '1', hidden: true },
  ],
  hints: [
    "Loop over s until '\\0'. If the char is ( [ or {, push it: st[++top] = s[i];",
    'If it is ) ] or }: if the stack is empty (top == -1) return 0. Otherwise the top must be the matching opener, then pop (top--); if it does not match return 0.',
    'After the loop, return 1 only if the stack is empty: return top == -1;',
  ],
  solution: [
    'int isBalanced(char s[]) {',
    '    char st[50];',
    '    int top = -1;',
    "    for (int i = 0; s[i] != '\\0'; i++) {",
    '        char c = s[i];',
    "        if (c == '(' || c == '[' || c == '{') {",
    '            top++;',
    '            st[top] = c;',
    "        } else if (c == ')' || c == ']' || c == '}') {",
    '            if (top == -1) return 0;',
    "            if (c == ')' && st[top] != '(') return 0;",
    "            if (c == ']' && st[top] != '[') return 0;",
    "            if (c == '}' && st[top] != '{') return 0;",
    '            top--;',
    '        }',
    '    }',
    '    return top == -1;',
    '}',
  ],
};

const PREDICT: PredictLevel[] = [
  { code: ['push(1); push(2); push(3);', 'pop(); pop();', '// top value now?'], output: '1', explain: '3 and 2 came off.' },
  { code: ['// stack of size 3: push 4 times', '// what happens on the 4th push?'], output: 'overflow', explain: 'top would go past SIZE − 1.' },
  { code: ['// reverse "ABC" with a stack'], output: 'CBA', explain: 'Push A, B, C; pop C, B, A.' },
  { code: ['// is "[(])" balanced?'], output: 'no', explain: "')' arrives when the top is '['." },
];

const BUGS: Bug[] = [
  {
    code: ['int pop() {', '    return st[top--];', '}'],
    options: ['Check for underflow first: if (top == -1)', 'Use ++top', 'Use st[0]', 'Nothing wrong'],
    answer: 0,
    fix: ['int pop() {', '    if (top == -1) { printf("Underflow"); return -1; }', '    return st[top--];', '}'],
    explain: 'Popping an empty stack reads st[-1]: out of bounds.',
  },
  {
    code: ['void push(int x) {', '    st[top] = x;', '    top++;', '}'],
    question: 'With top starting at -1, the first push crashes. Why?',
    options: ['Increase top FIRST, then store: st[++top] = x', 'top must start at 1', 'Use top--', 'Nothing wrong'],
    answer: 0,
    fix: ['void push(int x) {', '    top++;', '    st[top] = x;', '}'],
    explain: 'st[-1] is out of bounds. With top = -1 meaning "empty", increase before storing.',
  },
];

const FLASH: Flashcard[] = [
  { front: 'Stack rule?', back: 'LIFO: last in, first out' },
  { front: 'Empty stack?', back: 'top == -1' },
  { front: 'Full stack?', back: 'top == SIZE - 1' },
  { front: 'push?', back: 'st[++top] = x' },
  { front: 'pop?', back: 'return st[top--]' },
  { front: 'Time of push / pop?', back: 'O(1)' },
  { front: 'Stack uses?', back: 'Undo, back button, brackets, reversing, the call stack' },
];

export function StackDS({ complete }: LessonContentProps) {
  return (
    <>
      <Section eyebrow="Start here" title="The easy version first">
        <StoryMode id="stack-ds" panels={STORY} />
        <Formula
          label="Stack with an array"
          code="top = -1;   push: st[++top] = x;   pop: return st[top--];"
          parts={[
            { text: 'top = -1', explain: 'empty', color: '#7cb7ff' },
            { text: 'st[++top] = x', explain: 'add on top', color: '#8fe3b4' },
            { text: 'st[top--]', explain: 'take from the top', color: '#ff9e6b' },
          ]}
        />
      </Section>

      <Section eyebrow="See it in a real program" title="push and pop functions">
        <ProgramRunner id="dsa-stack" file="stack.c" goal="A stack of 5 ints with push, pop and checks." lines={STACK} />
        <CallTrace id="dsa-stack" lines={STACK} note="Each pop returns the most recently pushed value still on the stack." />
        <Callout kind="tip">The global card in the memory panel shows st[] and top changing with every push and pop.</Callout>
      </Section>

      <Section eyebrow="Trace it" title="Reverse a word with a stack">
        <ProgramRunner id="dsa-rev" file="reverse.c" goal="Push every letter, then pop them all." lines={REV} />
        <TraceTable id="dsa-rev" lines={REV} loopLine={11} watch={['top', 'st']} note="Popping prints the letters in reverse order: last in, first out." />
      </Section>

      <Section eyebrow="Watch it" title="Brackets with a stack, step by step">
        <BracketScene />
        <Callout kind="tip">Pick each example. Colours show the pairs: a dashed bracket is still open (on the stack), a filled one has found its partner.</Callout>
      </Section>

      <Section eyebrow="Be the algorithm" title="You check the brackets">
        <AlgoGame id="dsa-br1" title="Is 5×{2+[8−(1+3)]} balanced?" steps={bracketSteps('5×{2+[8−(1+3)]}')} finish="Every closing bracket matched the top of the stack, and the stack ended empty." />
        <AlgoGame id="dsa-br2" title="Is {(4+2]×3} balanced?" steps={bracketSteps('{(4+2]×3}')} finish="']' tried to close '(': the last opened bracket must be closed first, so NOT balanced." />
      </Section>

      <Section eyebrow="Code it yourself" title="Balanced brackets">
        <CodeLab id="dsa-balanced" title="isBalanced" task={<>Write <code>isBalanced(s)</code>: return <b>1</b> if every <code>( [ {'{'}</code> is closed by the matching bracket in the right order, otherwise <b>0</b>. Other characters are ignored. Use a char array as your stack.</>} {...LAB} />
      </Section>

      <Section eyebrow="Complexity" title="How fast is it?">
        <ComplexityCard name="Stack (array)" best="O(1)" avg="O(1)" worst="O(1)" space="O(n)" note="push, pop and peek are all one step. The size is fixed by the array; a linked-list stack (next module) can grow." />
      </Section>

      <Section eyebrow="Guided practice" title="Complete the program">
        <FillBlanks
          id="stack-ds"
          task={<>Complete push with an overflow check (SIZE = 10).</>}
          lines={[
            ['void push(int x) {'],
            ['    if (top == ', { id: 'k1', options: ['9', '10', '-1', '0'], answer: '9', hint: 'The last index of a 10-box array.' }, ') { printf("Overflow"); return; }'],
            ['    st[', { id: 'k2', options: ['++top', 'top++', 'top', '--top'], answer: '++top', hint: 'Increase first, then store.' }, '] = x;'],
            ['}'],
          ]}
          output={'push works until the stack is full'}
        />
      </Section>

      <Section eyebrow="Think like the computer" title="Predict the output">
        <PredictOutput id="stack-ds" levels={PREDICT} />
      </Section>

      <Section eyebrow="Debugging" title="Bug hunt">
        <BugHunt id="stack-ds" bugs={BUGS} />
      </Section>

      <Section eyebrow="Remember it" title="Flashcards">
        <FlashCards id="stack-ds" cards={FLASH} />
      </Section>

      <Section eyebrow="Revise in 30 seconds" title="Cheat sheet and common doubts">
        <CheatSheet
          title="Stack"
          rows={[
            { left: 'Rule', right: 'LIFO' },
            { left: 'Empty / full', right: 'top == -1 / top == SIZE − 1' },
            { left: 'push', right: 'check full, st[++top] = x' },
            { left: 'pop', right: 'check empty, return st[top--]' },
            { left: 'peek', right: 'st[top]' },
            { left: 'Time', right: 'O(1) each' },
          ]}
          trick={
            <>
              <b>"Plates: top only".</b>
            </>
          }
        />
        <Doubts
          items={[
            { q: 'Why is top −1 when empty?', a: <p>So that the first push (++top) puts the first item at index 0.</p> },
            { q: 'Can I see the bottom item?', a: <p>Not by the stack rules. A stack only gives access to the top. If you need the bottom, a stack is the wrong structure.</p> },
            { q: 'How do calculators use stacks?', a: <p>To evaluate expressions like 3 + 4 * 2: numbers and operators are pushed and popped in the right precedence order (postfix evaluation).</p> },
          ]}
        />
      </Section>

      <Quiz
        onComplete={complete}
        questions={[
          { q: 'Stack order?', options: ['FIFO', 'LIFO', 'Sorted', 'Random'], answer: 1, explain: 'Last in, first out.' },
          { q: 'push 5, push 7, pop, push 2, pop → popped values?', options: ['5 2', '7 2', '7 5', '2 7'], answer: 1, explain: '7 then 2.' },
          { q: 'Popping an empty stack is…', options: ['overflow', 'underflow', 'fine', 'a push'], answer: 1, explain: 'Nothing to take.' },
          { q: 'Time to push on an array stack?', options: ['O(1)', 'O(n)', 'O(log n)', 'O(n²)'], answer: 0, explain: 'One step.' },
        ]}
      />
    </>
  );
}
