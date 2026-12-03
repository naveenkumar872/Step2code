import { Callout, Quiz, Section, TryIt } from '@/components/learn/LessonKit';
import { CheatSheet, Doubts, FillBlanks, Formula, StoryMode, type StoryPanel } from '@/components/learn/EasyKit';
import { BugHunt, FlashCards, PredictOutput, type Bug, type Flashcard, type PredictLevel } from '@/components/learn/ExtraKit';
import { CopyScene } from '@/components/learn/FunctionScenes';
import { ProgramRunner } from '@/components/learn/ProgramRunner';
import { CallTrace } from '@/components/learn/TraceTable';
import type { LessonContentProps } from '../../LessonPage';

const STORY: StoryPanel[] = [
  {
    mood: 'talk',
    title: 'A photocopy, not the original',
    text: (
      <>
        You give a <b>photocopy</b> of your marksheet to a friend. They scribble on it. Your original is untouched. C does the same with variables: the
        function gets a <b>copy</b> of the value. This is called <b>pass by value</b>.
      </>
    ),
  },
  {
    mood: 'work',
    title: 'Try it: change the copy',
    text: <>Run it: a = 99 changes only change()'s own box. Then switch to int marks[] to see the big exception.</>,
    visual: <CopyScene />,
  },
  {
    mood: 'sad',
    title: 'So swap(x, y) does not work!',
    text: (
      <>
        The famous lab surprise: a swap function swaps its own copies a and b perfectly… and then they are thrown away. x and y in main are unchanged.
      </>
    ),
  },
  {
    mood: 'happy',
    title: 'The fix: return the new value',
    text: (
      <>
        If you want main's variable to change, let the function <b>return</b> the new value and store it: <b>x = increase(x);</b>. (Swapping two values needs
        pointers, which come in the next module.)
      </>
    ),
  },
  {
    mood: 'think',
    title: 'Arrays are not copied',
    text: (
      <>
        An array argument passes the <b>address</b> of its first box, not a copy of all its boxes. So a function CAN change an array you pass to it.
      </>
    ),
  },
  {
    mood: 'celebrate',
    title: 'Copies keep you safe',
    text: <>Because ordinary values are copied, a function can't accidentally mess up your variables. Only arrays (and later, pointers) can be changed.</>,
  },
];

const SWAP = [
  '#include <stdio.h>',
  '',
  'void swap(int a, int b) {',
  '    int t = a;',
  '    a = b;',
  '    b = t;',
  '    printf("inside swap: a = %d, b = %d\\n", a, b);',
  '}',
  '',
  'int main() {',
  '    int x = 10, y = 20;',
  '    swap(x, y);',
  '    printf("in main: x = %d, y = %d\\n", x, y);',
  '    return 0;',
  '}',
];

const FIX = [
  '#include <stdio.h>',
  '',
  'int addBonus(int marks) {',
  '    marks = marks + 5;',
  '    return marks;',
  '}',
  '',
  'int main() {',
  '    int m = 60;',
  '    addBonus(m);',
  '    printf("Without storing: %d\\n", m);',
  '    m = addBonus(m);',
  '    printf("With m = addBonus(m): %d\\n", m);',
  '    return 0;',
  '}',
];

const ARR = [
  '#include <stdio.h>',
  '',
  'void addBonusAll(int a[], int n) {',
  '    for (int i = 0; i < n; i++) {',
  '        a[i] = a[i] + 5;',
  '    }',
  '}',
  '',
  'int main() {',
  '    int marks[3] = {60, 72, 85};',
  '    addBonusAll(marks, 3);',
  '    printf("%d %d %d\\n", marks[0], marks[1], marks[2]);',
  '    return 0;',
  '}',
];

const PREDICT: PredictLevel[] = [
  { code: ['void f(int x) { x = 0; }', '…', 'int a = 7;', 'f(a);', 'printf("%d", a);'], output: '7', explain: 'f changed its copy only.' },
  { code: ['int f(int x) { x = 0; return x; }', '…', 'int a = 7;', 'a = f(a);', 'printf("%d", a);'], output: '0', explain: 'The returned value is stored in a.' },
  { code: ['void z(int a[]) { a[0] = 0; }', '…', 'int b[2] = {5, 6};', 'z(b);', 'printf("%d", b[0]);'], output: '0', explain: 'Arrays are not copied.' },
  { code: ['void inc(int n) { n++; printf("%d ", n); }', '…', 'int n = 1;', 'inc(n); inc(n);', 'printf("%d", n);'], output: '2 2 1', explain: 'Each call gets a fresh copy of 1.' },
];

const BUGS: Bug[] = [
  {
    code: ['void doubleIt(int x) {', '    x = x * 2;', '}', '…', 'doubleIt(n);   // expected n to double'],
    options: ['Return the value and store it: n = doubleIt(n)', 'Use x++', 'Make x global', 'Nothing wrong'],
    answer: 0,
    fix: ['int doubleIt(int x) {', '    return x * 2;', '}', '…', 'n = doubleIt(n);'],
    explain: 'The change happens to the copy. Return it to keep it.',
  },
  {
    code: ['int addBonus(int m) { return m + 5; }', '…', 'addBonus(marks);', 'printf("%d", marks);'],
    question: 'marks is unchanged. Why?',
    options: ['The returned value was thrown away: marks = addBonus(marks);', 'Use void', 'Use m++', 'Use %f'],
    answer: 0,
    fix: ['marks = addBonus(marks);'],
    explain: 'A returned value must be stored (or used), otherwise it is lost.',
  },
];

const FLASH: Flashcard[] = [
  { front: 'Pass by value?', back: 'The function gets a COPY of the argument' },
  { front: 'Can a function change main’s int variable?', back: 'Not by itself. Return the new value and store it.' },
  { front: 'Why does swap(x, y) fail?', back: 'It swaps the copies a and b, which are then thrown away' },
  { front: 'Are arrays copied?', back: 'No: the function uses the same boxes, so it can change them' },
  { front: 'How do you swap correctly?', back: 'With pointers: swap(&x, &y) (next module)' },
  { front: 'x = f(x) means…', back: 'Use the returned value as the new x' },
];

export function PassByValue({ complete }: LessonContentProps) {
  return (
    <>
      <Section eyebrow="Start here" title="The easy version first">
        <StoryMode id="pass-by-value" panels={STORY} />
        <Formula
          label="Pass by value"
          code="f(x);  →  f gets a COPY of x      x = f(x);  →  keep the result"
          parts={[
            { text: 'f(x)', explain: "x itself can't change", color: '#7cb7ff' },
            { text: 'COPY', explain: 'a new box in f', color: '#ffd98f' },
            { text: 'x = f(x)', explain: 'how to get a change back', color: '#8fe3b4' },
          ]}
        />
      </Section>

      <Section eyebrow="Play with it" title="The copy and the original">
        <TryIt title="Copy vs shared array" hint="Run both modes and compare main's boxes at the end.">
          <CopyScene />
        </TryIt>
      </Section>

      <Section eyebrow="Program 1" title="Why swap() fails">
        <ProgramRunner id="fn-swap" file="swap.c" goal="A swap function that swaps... only its copies." lines={SWAP} />
        <Callout kind="mistake">Look at the memory panel while swap runs: a and b swap in swap's card, while x and y sit unchanged in main's card below.</Callout>
      </Section>

      <Section eyebrow="Trace it" title="Values going in and coming out">
        <CallTrace id="fn-swap" lines={SWAP} note="swap returns nothing, so nothing comes back to main." />
      </Section>

      <Section eyebrow="Program 2" title="The fix: return and store">
        <ProgramRunner id="fn-fix" file="bonus.c" goal="Calling addBonus(m) alone changes nothing; m = addBonus(m) does." lines={FIX} />
        <CallTrace id="fn-fix" lines={FIX} note="Both calls return 65, but only the second time is the value stored in m." />
      </Section>

      <Section eyebrow="Program 3" title="Arrays CAN be changed">
        <ProgramRunner id="fn-arr" file="bonusall.c" goal="A function adds 5 to every mark in main's array." lines={ARR} />
        <Callout kind="remember">The parameter card shows a[] while the function runs. When it returns, main's marks boxes light up: they really changed.</Callout>
      </Section>

      <Section eyebrow="Guided practice" title="Complete the program">
        <FillBlanks
          id="pass-by-value"
          task={<>Make main's price 10% higher using a function.</>}
          lines={[
            ['float raise(float p) {'],
            ['    ', { id: 'v1', options: ['return p * 1.1', 'p = p * 1.1', 'printf("%f", p * 1.1)', 'p * 1.1'], answer: 'return p * 1.1', hint: 'Send the new value back.' }, ';'],
            ['}'],
            ['…'],
            [{ id: 'v2', options: ['price = raise(price);', 'raise(price);', 'raise = price;', 'price(raise);'], answer: 'price = raise(price);', hint: 'Store the returned value.' }],
          ]}
          output={'price 100 → 110'}
        />
      </Section>

      <Section eyebrow="Think like the computer" title="Predict the output">
        <PredictOutput id="pass-by-value" levels={PREDICT} />
      </Section>

      <Section eyebrow="Debugging" title="Bug hunt">
        <BugHunt id="pass-by-value" bugs={BUGS} />
      </Section>

      <Section eyebrow="Remember it" title="Flashcards">
        <FlashCards id="pass-by-value" cards={FLASH} />
      </Section>

      <Section eyebrow="Revise in 30 seconds" title="Cheat sheet and common doubts">
        <CheatSheet
          title="Pass by value"
          rows={[
            { left: 'int, float, char', right: 'Copied into the function' },
            { left: 'Change inside', right: 'Only the copy changes' },
            { left: 'Keep a change', right: 'x = f(x);' },
            { left: 'Arrays', right: 'Not copied: changes are visible' },
            { left: 'swap(x, y)', right: 'Fails without pointers' },
            { left: 'Ignored return', right: 'Value is lost' },
          ]}
          trick={
            <>
              <b>"Values are photocopied, arrays are lent".</b>
            </>
          }
        />
        <Doubts
          items={[
            { q: 'Why are arrays treated differently?', a: <p>Copying a big array every call would be slow. C passes the address of its first box instead, so the function works on the original.</p> },
            { q: 'Can I stop a function changing my array?', a: <p>Yes: declare the parameter as const int a[]. Then the compiler refuses any change.</p> },
            { q: 'What is "call by reference"?', a: <p>Passing an address so the function can change the original. In C you do it with pointers: swap(&x, &y). Coming in the Pointers module!</p> },
          ]}
        />
      </Section>

      <Quiz
        onComplete={complete}
        questions={[
          { q: 'void f(int x) { x = 100; } … f(a); a was 3. a = ?', options: ['100', '3', '0', 'garbage'], answer: 1, explain: 'Only the copy changed.' },
          { q: 'How do you keep a change made by a function?', options: ['Call it twice', 'Return the value and store it', 'Use void', 'Rename the variable'], answer: 1, explain: 'x = f(x).' },
          { q: 'Can a function change the boxes of an array passed to it?', options: ['No', 'Yes', 'Only the first box', 'Only if it returns'], answer: 1, explain: 'Arrays are not copied.' },
          { q: 'Why does swap(x, y) fail?', options: ['Syntax error', 'It swaps copies', 'Swapping is impossible in C', 'It needs return'], answer: 1, explain: 'Pass by value.' },
        ]}
      />
    </>
  );
}
