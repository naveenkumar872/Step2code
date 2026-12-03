import { Callout, Quiz, Section } from '@/components/learn/LessonKit';
import { withScenes } from '@/components/learn/StoryScene';
import { infixStory } from './stackhashStories';
import { CheatSheet, Doubts, FillBlanks, Formula, StoryMode, type StoryPanel } from '@/components/learn/EasyKit';
import { BugHunt, FlashCards, PredictOutput, type Bug, type Flashcard, type PredictLevel } from '@/components/learn/ExtraKit';
import { AlgoGame, ComplexityCard } from '@/components/learn/DsaGames';
import { CodeLab } from '@/components/learn/CodeLab';
import { MemRunner } from '@/components/learn/MemRunner';
import { MemTrace } from '@/components/learn/MemTrace';
import { StepperChooser, type DStep } from '@/components/learn/DsaFlow';
import { infixGameSteps } from '@/components/learn/StackHashGames';
import { boxStep, frame, label, row, stack } from '@/components/learn/boxSteps';
import type { LessonContentProps } from '../../LessonPage';

const STORY: StoryPanel[] = [
  { mood: 'talk', title: 'Humans write infix', text: <>We write <code>a + b * c</code> with the operator in the middle (<b>infix</b>). We know × comes before + because of <b>precedence</b>. A computer prefers postfix (last lesson), where the order is built in.</> },
  { mood: 'think', title: 'The goal', text: <>Turn <code>a + b * c</code> into <code>a b c * +</code>. The letters (operands) keep their order. Only the operators move.</> },
  { mood: 'work', title: 'Letters go straight out', text: <>Read left to right. A letter goes <b>straight to the output</b>. An operator waits on a <b>stack</b> until we know whether something stronger comes after it.</> },
  { mood: 'think', title: 'Who leaves the stack?', text: <>Before pushing a new operator, pop every operator on top that is <b>at least as strong</b> (× ÷ are stronger than + −). Those must run first, so they go to the output first.</> },
  { mood: 'happy', title: 'Brackets', text: <><code>(</code> is pushed and acts like a wall. <code>)</code> pops everything down to the matching <code>(</code>, then the brackets disappear: postfix never needs them.</> },
  { mood: 'celebrate', title: 'Shunting yard', text: <>This method is Dijkstra's <b>shunting-yard algorithm</b>, named after a railway yard where wagons wait on a side track. Compilers use it to read your expressions.</> },
];

const CODE = [
  'void toPostfix(char s[], char out[]) {',
  '    int k = 0;',
  "    for (int i = 0; s[i] != '\\0'; i++) {",
  '        char c = s[i];',
  "        if (c >= 'a' && c <= 'z') out[k++] = c;       // operand: straight out",
  "        else if (c == '(') push(c);",
  "        else if (c == ')') {",
  "            while (peek() != '(') out[k++] = pop();     // until the (",
  '            pop();                                      // throw the ( away',
  '        } else {',
  '            while (top >= 0 && prec(peek()) >= prec(c))',
  '                out[k++] = pop();                       // at least as strong: out first',
  '            push(c);',
  '        }',
  '    }',
  '    while (top >= 0) out[k++] = pop();                  // empty the stack',
  "    out[k] = '\\0';",
  '}',
];

const prec = (c: string) => (c === '*' || c === '/' ? 2 : c === '+' || c === '-' ? 1 : 0);
const SYM: Record<string, string> = { '+': '+', '-': '−', '*': '×', '/': '÷', '(': '(', ')': ')' };

function infixSteps(s: string, result: string): DStep[] {
  const chars = s.split('');
  const pic = (i: number, st: string[], out: string, hotOut = false, hotStack = false, note?: string) => ({
    boxes: [
      ...row('in', chars, 40, 60, { name: (k) => `[${k}]`, hot: i >= 0 && i < chars.length ? [i] : [], tone: (k) => (k < i ? 'ghost' : 'val') }),
      ...row('out', out ? out.split('') : [''], 40, 250, { hot: hotOut && out ? [out.length - 1] : [], tone: () => 'good' }),
      ...stack('op', st, 560, 330, { slots: 4, hot: hotStack && st.length ? [st.length - 1] : [] }),
    ],
    groups: [frame('opf', 546, 120, 94, 224, 'operators'), frame('outf', 26, 222, 500, 84, 'output (postfix)')],
    texts: note ? [label('note', 40, 160, note, 'big')] : [],
  });
  const S: DStep[] = [];
  const st: string[] = [];
  let out = '';
  S.push(boxStep('The infix expression', pic(-1, [], ''), -1, <>Turn <b>{s}</b> into postfix. Letters go to the output; operators wait on the stack in the box on the right.</>, { kind: 'problem' }));
  chars.forEach((c, i) => {
    if (/[a-z]/.test(c)) {
      out += c;
      S.push(boxStep(`Read ${c}: to the output`, pic(i, [...st], out, true), 4, <>{c} is an operand (a letter): it goes <b>straight to the output</b>.</>, { mood: 'work' }));
    } else if (c === '(') {
      st.push(c);
      S.push(boxStep('Read (: push it', pic(i, [...st], out, false, true), 5, <>( is pushed. It works like a <b>wall</b>: nothing below it can be popped until the matching ) arrives.</>, { mood: 'work' }));
    } else if (c === ')') {
      while (st[st.length - 1] !== '(') {
        const x = st.pop()!;
        out += x;
        S.push(boxStep(`Read ): pop ${SYM[x]} to the output`, pic(i, [...st], out, true), 7, <>) pops operators to the output until it reaches the (. {SYM[x]} goes out.</>, { kind: 'rewrite', mood: 'work' }));
      }
      st.pop();
      S.push(boxStep('Throw the brackets away', pic(i, [...st], out), 8, <>The ( is popped and thrown away. Postfix never needs brackets: the order of the output already shows what runs first.</>, { mood: 'happy' }));
    } else {
      let first = true;
      while (st.length && prec(st[st.length - 1]) >= prec(c)) {
        const x = st.pop()!;
        out += x;
        S.push(
          boxStep(`Read ${SYM[c]}: ${SYM[x]} leaves first`, pic(i, [...st], out, true, false, `${SYM[x]} is at least as strong as ${SYM[c]}`), 11, <>{SYM[c]} wants to go on the stack, but the top is <b>{SYM[x]}</b>, which is at least as strong. {SYM[x]} must run first, so it goes to the output.</>, {
            kind: 'rewrite',
            mood: 'think',
            ask: first && s === 'a+b*c-d' ? { q: <>After × goes out, the top is +. − is about to be pushed. Will + come off too?</>, options: ['Yes: + is as strong as −', 'No'], answer: 0, explain: <>Yes: + and − are equally strong, and the one on the left runs first, so + goes out too.</> } : undefined,
          }),
        );
        first = false;
      }
      const stronger = st.length ? st[st.length - 1] : null;
      st.push(c);
      S.push(
        boxStep(`Push ${SYM[c]}`, pic(i, [...st], out, false, true), 12, stronger && stronger !== '(' ? <>The top ({SYM[stronger]}) is weaker than {SYM[c]}, so it stays. Push {SYM[c]} on top of it.</> : stronger === '(' ? <>The top is (, a wall: push {SYM[c]} on top of it.</> : <>The stack is empty: push {SYM[c]}.</>, {
          mood: 'work',
          ask: c === '*' && s === 'a+b*c-d' ? { q: <>Next is c (a letter). Where does it go?</>, options: ['to the output', 'onto the stack'], answer: 0, explain: <>Letters always go straight to the output.</> } : undefined,
        }),
      );
    }
  });
  while (st.length) {
    const x = st.pop()!;
    out += x;
    S.push(boxStep(`End: pop ${SYM[x]}`, pic(chars.length, [...st], out, true), 15, <>The input has ended: pop what is left on the stack, top first. {SYM[x]} goes out.</>, { kind: 'rewrite', mood: 'work' }));
  }
  S.push(boxStep(`Done: ${result}`, pic(chars.length, [], out), 16, <>The postfix is <b>{out.split('').join(' ')}</b>. Evaluate it with last lesson's stack and you get the same answer as {s} with normal precedence.</>, { kind: 'done', mood: 'celebrate', out }));
  return S;
}

const PROG = [
  '#include <stdio.h>',
  '',
  'char st[50];',
  'int top = -1;',
  'void push(char c) { st[++top] = c; }',
  'char pop() { return st[top--]; }',
  'char peek() { return st[top]; }',
  'int prec(char c) {',
  "    if (c == '*' || c == '/') return 2;",
  "    if (c == '+' || c == '-') return 1;",
  '    return 0;',
  '}',
  '',
  'int main() {',
  '    char s[] = "a+b*c";',
  '    char out[20];',
  '    int k = 0;',
  "    for (int i = 0; s[i] != '\\0'; i++) {",
  '        char c = s[i];',
  "        if (c >= 'a' && c <= 'z') out[k++] = c;",
  '        else {',
  '            while (top >= 0 && prec(peek()) >= prec(c)) out[k++] = pop();',
  '            push(c);',
  '        }',
  '    }',
  '    while (top >= 0) out[k++] = pop();',
  "    out[k] = '\\0';",
  '    printf("%s\\n", out);',
  '    return 0;',
  '}',
];

const PRELUDE = [
  '#include <stdio.h>',
  '',
  'char st[50];',
  'int top = -1;',
  'void push(char c) { st[++top] = c; }',
  'char pop() { return st[top--]; }',
  'char peek() { return st[top]; }',
  'int prec(char c) {',
  "    if (c == '*' || c == '/') return 2;",
  "    if (c == '+' || c == '-') return 1;",
  '    return 0;   // ( has the lowest precedence',
  '}',
  '',
];
const call = (e: string) => ['int main() {', '    char out[50];', `    toPostfix("${e}", out);`, '    printf("%s", out);', '    return 0;', '}'];
const LAB = {
  prelude: PRELUDE,
  starter: ['void toPostfix(char s[], char out[]) {', '    // letters a-z, + - * / and ( )', '    // write the postfix into out and end it with \'\\0\'', "    out[0] = '\\0';", '}'],
  sampleMain: call('a+b*c'),
  tests: [
    { name: 'a+b*c', main: call('a+b*c'), expect: 'abc*+' },
    { name: 'a*b+c', main: call('a*b+c'), expect: 'ab*c+' },
    { name: 'brackets (a+b)*c', main: call('(a+b)*c'), expect: 'ab+c*', hidden: true },
    { name: 'same strength a-b+c', main: call('a-b+c'), expect: 'ab-c+', hidden: true },
    { name: 'a+b*(c-d)/e', main: call('a+b*(c-d)/e'), expect: 'abcd-*e/+', hidden: true },
  ],
  hints: [
    'A letter: out[k++] = c;  "(": push(c);',
    '")": while (peek() != \'(\') out[k++] = pop();  then pop() once more to drop the (.',
    'An operator: while (top >= 0 && prec(peek()) >= prec(c)) out[k++] = pop(); then push(c). At the end empty the stack and write out[k] = \'\\0\';',
  ],
  solution: CODE.map((l) => l.replace(/\s+\/\/.*$/, '')),
};

const PREDICT: PredictLevel[] = [
  { code: ['toPostfix("a-b", out);'], output: 'ab-', explain: 'Letters out, then the operator at the end.' },
  { code: ['toPostfix("a*b-c", out);'], output: 'ab*c-', explain: '− arrives while × is on top: × is stronger, so it goes out first.' },
  { code: ['toPostfix("a*(b-c)", out);'], output: 'abc-*', explain: 'The brackets make − run first.' },
  { code: ['toPostfix("a+b+c", out);'], output: 'ab+c+', explain: 'Equal strength: the left + runs first, so it is popped when the second + arrives.' },
];

const BUGS: Bug[] = [
  {
    code: ['while (top >= 0 && prec(peek()) > prec(c))', '    out[k++] = pop();', 'push(c);'],
    question: '"a-b+c" becomes "abc+-" (wrong). Why?',
    options: ['Use >= : an operator of EQUAL strength on the stack must leave first', 'prec is wrong', 'Use top > 0', 'Nothing wrong'],
    answer: 0,
    fix: ['while (top >= 0 && prec(peek()) >= prec(c))', '    out[k++] = pop();', 'push(c);'],
    explain: 'a − b + c means (a − b) + c: the left operator runs first, so − must be popped before + is pushed.',
  },
  {
    code: ["else if (c == ')') {", "    while (peek() != '(') out[k++] = pop();", '}'],
    question: 'After brackets, a "(" appears in the output. Why?',
    options: ['The ( is never popped: add pop(); after the while loop', 'Use push instead', 'prec of ( is wrong', 'Nothing wrong'],
    answer: 0,
    fix: ["else if (c == ')') {", "    while (peek() != '(') out[k++] = pop();", '    pop();', '}'],
    explain: 'The ( stays on the stack and is written out at the end.',
  },
  {
    code: ['for (…) { … }', 'printf("%s", out);'],
    question: 'Operators are missing from the end of the output. Why?',
    options: ['The stack is never emptied: while (top >= 0) out[k++] = pop(); and end with \'\\0\'', 'k is wrong', 'Letters are wrong', 'Nothing wrong'],
    answer: 0,
    fix: ['for (…) { … }', 'while (top >= 0) out[k++] = pop();', "out[k] = '\\0';", 'printf("%s", out);'],
    explain: 'Operators still waiting on the stack must be written out when the input ends.',
  },
];

const FLASH: Flashcard[] = [
  { front: 'Operand (letter)', back: 'straight to the output' },
  { front: 'Operator', back: 'pop operators at least as strong, then push it' },
  { front: 'Precedence', back: '× ÷ = 2,  + − = 1,  ( = 0' },
  { front: '(', back: 'push it (a wall)' },
  { front: ')', back: 'pop to the output until (, then drop the (' },
  { front: 'End of input', back: 'pop everything that is left' },
];

const PANELS = withScenes(STORY, infixStory());

export function InfixPostfix({ complete }: LessonContentProps) {
  return (
    <>
      <Section eyebrow="Start here" title="The easy version first">
        <StoryMode id="infix-postfix" panels={PANELS} />
        <Formula
          label="When an operator arrives"
          code="while (top is at least as strong) out ← pop();     push(op);"
          parts={[
            { text: 'top is at least as strong', explain: 'it must run first', color: '#ff9e6b' },
            { text: 'out ← pop()', explain: 'send it to the output', color: '#8fe3b4' },
            { text: 'push(op)', explain: 'the new operator waits', color: '#7cb7ff' },
          ]}
        />
      </Section>

      <Section eyebrow="Watch it" title="Watch the operators wait">
        <StepperChooser
          id="infix-postfix"
          width={680}
          height={360}
          examples={[
            { name: '1. a + b × c − d', code: CODE, steps: infixSteps('a+b*c-d', 'a b c × + d −') },
            { name: '2. (a + b) × c', code: CODE, steps: infixSteps('(a+b)*c', 'a b + c ×') },
          ]}
        />
        <Callout kind="tip">In example 1, watch × stay on top of + (it is stronger), and then both leave when − arrives.</Callout>
      </Section>

      <Section eyebrow="Be the algorithm" title="You move the operators">
        <AlgoGame id="infix-postfix" title="Convert a + b × c" steps={infixGameSteps()} finish="Letters out, operators wait, stronger ones leave first: a b c × +." />
      </Section>

      <Section eyebrow="See it in a real program" title="Convert a + b × c">
        <MemRunner id="infix-postfix" file="infix.c" goal="Convert &quot;a+b*c&quot; to postfix and print abc*+." lines={PROG} maxSteps={2500} />
      </Section>

      <Section eyebrow="Trace it" title="c, top and the output">
        <MemTrace lines={PROG} watch={['c', 'top', 'out']} from={13} note="Letters make the output grow at once; operators make top go up, and come out later." />
      </Section>

      <Section eyebrow="Code it yourself" title="Write toPostfix()">
        <CodeLab mem id="infix-postfix" title="toPostfix" task={<>Write <code>toPostfix(s, out)</code>: letters, + − × ÷ and brackets. push, pop, peek and prec are ready above. The tests include brackets and operators of equal strength.</>} {...LAB} />
      </Section>

      <Section eyebrow="Complexity" title="How fast is it?">
        <ComplexityCard name="Infix to postfix" best="O(n)" avg="O(n)" worst="O(n)" space="O(n) for the stack and output" note="Every character is read once, and every operator is pushed once and popped once." />
      </Section>

      <Section eyebrow="Guided practice" title="Complete the program">
        <FillBlanks
          id="infix-postfix"
          task={<>Complete the operator part.</>}
          lines={[
            ['} else {'],
            ['    while (top >= 0 && prec(peek()) ', { id: 'i1', options: ['>=', '>', '<', '=='], answer: '>=', hint: 'At least as strong.' }, ' prec(c))'],
            ['        out[k++] = ', { id: 'i2', options: ['pop()', 'c', 'peek()', 'push(c)'], answer: 'pop()', hint: 'Send the top to the output.' }, ';'],
            ['    ', { id: 'i3', options: ['push(c)', 'pop()', 'out[k++] = c', 'top++'], answer: 'push(c)', hint: 'The new operator waits.' }, ';'],
            ['}'],
          ]}
          output={'abc*+'}
        />
      </Section>

      <Section eyebrow="Think like the computer" title="Predict the output">
        <PredictOutput id="infix-postfix" levels={PREDICT} />
      </Section>

      <Section eyebrow="Debugging" title="Bug hunt">
        <BugHunt id="infix-postfix" bugs={BUGS} />
      </Section>

      <Section eyebrow="Remember it" title="Flashcards">
        <FlashCards id="infix-postfix" cards={FLASH} />
      </Section>

      <Section eyebrow="Revise in 30 seconds" title="Cheat sheet and common doubts">
        <CheatSheet
          title="Infix → postfix"
          rows={[
            { left: 'Letter', right: 'out[k++] = c;' },
            { left: 'Operator', right: 'pop while prec(top) >= prec(c); push(c);' },
            { left: '(', right: 'push(c);' },
            { left: ')', right: 'pop until (, then drop the (' },
            { left: 'End', right: 'pop all;  out[k] = \'\\0\';' },
          ]}
          trick={<b>"Stronger or equal leaves first."</b>}
        />
        <Doubts
          items={[
            { q: 'What about the power operator ^ ?', a: <p>^ is stronger than × and goes RIGHT to left: <code>2^3^2</code> means <code>2^(3^2)</code>. So for ^ use <code>&gt;</code> instead of <code>&gt;=</code> when comparing with another ^.</p> },
            { q: 'Why do letters keep their order?', a: <p>Postfix only changes WHEN an operator runs, never the order of the operands. a − b must stay a − b, so a must come before b.</p> },
            { q: 'Can I convert and evaluate in one go?', a: <p>Yes: use two stacks, one for numbers and one for operators. Each time an operator leaves the operator stack, apply it to the top two numbers instead of writing it out.</p> },
          ]}
        />
      </Section>

      <Quiz
        onComplete={complete}
        questions={[
          { q: 'In infix to postfix, letters go…', options: ['onto the stack', 'straight to the output', 'to the end'], answer: 1, explain: 'Operands keep their order.' },
          { q: '+ is on top and × arrives. What happens?', options: ['+ goes out, × is pushed', '× is pushed on top of +', 'both go out'], answer: 1, explain: '× is stronger, so + must wait.' },
          { q: 'a + b × c in postfix is…', options: ['a b + c ×', 'a b c × +', '+ a × b c'], answer: 1, explain: '× runs first.' },
          { q: 'What does ) do?', options: ['push itself', 'pop to the output until (, then drop the (', 'end the program'], answer: 1, explain: 'Brackets disappear in postfix.' },
        ]}
      />
    </>
  );
}
