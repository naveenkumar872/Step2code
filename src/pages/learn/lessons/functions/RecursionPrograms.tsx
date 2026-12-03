import { Callout, Quiz, Section, TryIt } from '@/components/learn/LessonKit';
import { CheatSheet, Doubts, FillBlanks, Formula, StoryMode, type StoryPanel } from '@/components/learn/EasyKit';
import { BugHunt, FlashCards, PredictOutput, type Bug, type Flashcard, type PredictLevel } from '@/components/learn/ExtraKit';
import { FibTreeScene } from '@/components/learn/FunctionScenes';
import { ProgramRunner } from '@/components/learn/ProgramRunner';
import { CallTrace } from '@/components/learn/TraceTable';
import type { LessonContentProps } from '../../LessonPage';

const STORY: StoryPanel[] = [
  {
    mood: 'talk',
    title: 'The recursion recipe',
    text: (
      <>
        For every problem ask two questions. <b>1.</b> What is the tiniest version I can answer straight away? <b>2.</b> If a friend solved the slightly smaller
        version, how would I use their answer?
      </>
    ),
  },
  {
    mood: 'work',
    title: 'Try it: Fibonacci calls itself twice',
    text: <>fib(n) = fib(n − 1) + fib(n − 2). Each call makes two more, so the calls form a tree. Count how many times fib(1) appears!</>,
    visual: <FibTreeScene />,
  },
  {
    mood: 'think',
    title: 'Digits: n / 10 is the smaller problem',
    text: (
      <>
        sumDigits(4729) = 9 + sumDigits(472). The last digit is n % 10; the rest of the number is n / 10. The base case is 0.
      </>
    ),
  },
  {
    mood: 'happy',
    title: 'Power: b^e = b × b^(e − 1)',
    text: <>power(2, 5) = 2 × power(2, 4) = … = 2 × 2 × 2 × 2 × 2 × power(2, 0), and power(b, 0) = 1.</>,
  },
  {
    mood: 'sad',
    title: 'Two calls can be slow',
    text: <>fib(30) makes over a million calls because it recomputes the same values again and again. A loop does it in 30 steps. Recursion isn't always best!</>,
  },
  {
    mood: 'celebrate',
    title: 'GCD: Euclid, 2300 years old',
    text: <>gcd(a, b) = gcd(b, a % b), and gcd(a, 0) = a. One of the oldest algorithms in the world, in two lines of C.</>,
  },
];

const FIB = [
  '#include <stdio.h>',
  '',
  'int fib(int n) {',
  '    if (n < 2) return n;',
  '    return fib(n - 1) + fib(n - 2);',
  '}',
  '',
  'int main() {',
  '    printf("fib(4) = %d\\n", fib(4));',
  '    return 0;',
  '}',
];

const POWER = [
  '#include <stdio.h>',
  '',
  'int power(int b, int e) {',
  '    if (e == 0) return 1;',
  '    return b * power(b, e - 1);',
  '}',
  '',
  'int main() {',
  '    int b, e;',
  '    scanf("%d %d", &b, &e);',
  '    printf("%d^%d = %d\\n", b, e, power(b, e));',
  '    return 0;',
  '}',
];

const DIGITS = [
  '#include <stdio.h>',
  '',
  'int sumDigits(int n) {',
  '    if (n == 0) return 0;',
  '    return n % 10 + sumDigits(n / 10);',
  '}',
  '',
  'void printReverse(int n) {',
  '    if (n == 0) return;',
  '    printf("%d", n % 10);',
  '    printReverse(n / 10);',
  '}',
  '',
  'int main() {',
  '    int n = 4729;',
  '    printf("Sum of digits of %d = %d\\n", n, sumDigits(n));',
  '    printf("Reversed: ");',
  '    printReverse(n);',
  '    printf("\\n");',
  '    return 0;',
  '}',
];

const GCD = [
  '#include <stdio.h>',
  '',
  'int gcd(int a, int b) {',
  '    if (b == 0) return a;',
  '    return gcd(b, a % b);',
  '}',
  '',
  'int main() {',
  '    int a, b;',
  '    scanf("%d %d", &a, &b);',
  '    int g = gcd(a, b);',
  '    printf("GCD = %d, LCM = %d\\n", g, a / g * b);',
  '    return 0;',
  '}',
];

const PREDICT: PredictLevel[] = [
  { code: ['// fib(0..6) with fib(n) = fib(n-1) + fib(n-2)'], output: '0 1 1 2 3 5 8', explain: 'Each term adds the two before it.' },
  { code: ['int f(int n) { if (n == 0) return 0; return n % 10 + f(n / 10); }', '…', 'printf("%d", f(305));'], output: '8', explain: '5 + 0 + 3.' },
  { code: ['// gcd(12, 18) → gcd(18, 12) → gcd(12, 6) → gcd(6, 0)'], output: '6', explain: 'When b is 0, a is the answer.' },
  { code: ['int p(int b, int e) { if (e == 0) return 1; return b * p(b, e - 1); }', '…', 'printf("%d", p(3, 3));'], output: '27', explain: '3 × 3 × 3 × 1.' },
];

const BUGS: Bug[] = [
  {
    code: ['int fib(int n) {', '    return fib(n - 1) + fib(n - 2);', '}'],
    options: ['Add the base case: if (n < 2) return n;', 'Use n + 1', 'Use one call', 'Nothing wrong'],
    answer: 0,
    fix: ['int fib(int n) {', '    if (n < 2) return n;', '    return fib(n - 1) + fib(n - 2);', '}'],
    explain: 'fib(1) and fib(0) must be answered directly.',
  },
  {
    code: ['int sumDigits(int n) {', '    if (n == 0) return 0;', '    return n % 10 + sumDigits(n % 10);', '}'],
    question: 'sumDigits(42) never ends. Why?',
    options: ['The smaller problem is n / 10, not n % 10', 'Use n == 1', 'Use +=', 'Nothing wrong'],
    answer: 0,
    fix: ['    return n % 10 + sumDigits(n / 10);'],
    explain: 'n % 10 is a single digit that never reaches 0 (unless it is 0).',
  },
];

const FLASH: Flashcard[] = [
  { front: 'fib recursively?', back: 'fib(n) = fib(n−1) + fib(n−2), fib(0)=0, fib(1)=1' },
  { front: 'power recursively?', back: 'power(b, e) = b × power(b, e−1), power(b, 0) = 1' },
  { front: 'Sum of digits recursively?', back: 'n % 10 + sumDigits(n / 10), base 0' },
  { front: 'gcd recursively?', back: 'gcd(a, b) = gcd(b, a % b), gcd(a, 0) = a' },
  { front: 'LCM from GCD?', back: 'a / gcd × b' },
  { front: 'Why is recursive fib slow?', back: 'It recomputes the same values many times' },
];

export function RecursionPrograms({ complete }: LessonContentProps) {
  return (
    <>
      <Section eyebrow="Start here" title="The easy version first">
        <StoryMode id="recursion-programs" panels={STORY} />
        <Formula
          label="Four classics"
          code="fib(n-1) + fib(n-2)     b * power(b, e-1)     n%10 + sumDigits(n/10)     gcd(b, a%b)"
          parts={[
            { text: 'fib', explain: 'two calls each time', color: '#7cb7ff' },
            { text: 'power', explain: 'smaller exponent', color: '#ffd98f' },
            { text: 'sumDigits', explain: 'drop the last digit', color: '#8fe3b4' },
            { text: 'gcd', explain: 'Euclid', color: '#ff9e6b' },
          ]}
        />
      </Section>

      <Section eyebrow="Play with it" title="The Fibonacci call tree">
        <TryIt title="fib(n) as a tree" hint="Set n = 5 and count the green fib(1) boxes.">
          <FibTreeScene />
        </TryIt>
      </Section>

      <Section eyebrow="Program 1" title="Fibonacci">
        <ProgramRunner id="fn-fib" file="fib.c" goal="fib(4) using two recursive calls." lines={FIB} />
        <CallTrace id="fn-fib" lines={FIB} note="9 calls just for fib(4). fib(2) is computed twice, fib(1) three times." />
      </Section>

      <Section eyebrow="Program 2" title="Power">
        <ProgramRunner
          id="fn-power"
          file="power.c"
          goal="b to the power e, recursively."
          lines={POWER}
          input={'2 5\n'}
          inputPresets={[
            { label: '2 5', value: '2 5\n' },
            { label: '3 4', value: '3 4\n' },
            { label: '7 0', value: '7 0\n' },
          ]}
        />
        <CallTrace id="fn-power" lines={POWER} input={'2 5\n'} />
      </Section>

      <Section eyebrow="Program 3" title="Digits: sum and reverse">
        <ProgramRunner id="fn-digits" file="digits.c" goal="sumDigits returns a value; printReverse prints on the way down." lines={DIGITS} />
        <CallTrace id="fn-digits" lines={DIGITS} />
      </Section>

      <Section eyebrow="Program 4" title="GCD and LCM (Euclid)">
        <ProgramRunner
          id="fn-gcd"
          file="gcd.c"
          goal="The greatest common divisor in two lines."
          lines={GCD}
          input={'48 18\n'}
          inputPresets={[
            { label: '48 18', value: '48 18\n' },
            { label: '17 5', value: '17 5\n' },
            { label: '100 75', value: '100 75\n' },
          ]}
        />
        <CallTrace id="fn-gcd" lines={GCD} input={'48 18\n'} note="gcd(48, 18) → gcd(18, 12) → gcd(12, 6) → gcd(6, 0) = 6. Each call's answer is passed straight back down." />
        <Callout kind="tip">a / g * b instead of a * b / g avoids very large numbers in between.</Callout>
      </Section>

      <Section eyebrow="Guided practice" title="Complete the program">
        <FillBlanks
          id="recursion-programs"
          task={<>Count the digits of n recursively.</>}
          lines={[
            ['int countDigits(int n) {'],
            ['    if (n < 10) return ', { id: 'q1', options: ['1', '0', 'n', '10'], answer: '1', hint: 'A one-digit number has 1 digit.' }, ';'],
            ['    return 1 + countDigits(', { id: 'q2', options: ['n / 10', 'n % 10', 'n - 1', 'n'], answer: 'n / 10', hint: 'Drop the last digit.' }, ');'],
            ['}'],
          ]}
          output={'countDigits(4729) = 4'}
        />
      </Section>

      <Section eyebrow="Think like the computer" title="Predict the output">
        <PredictOutput id="recursion-programs" levels={PREDICT} />
      </Section>

      <Section eyebrow="Debugging" title="Bug hunt">
        <BugHunt id="recursion-programs" bugs={BUGS} />
      </Section>

      <Section eyebrow="Remember it" title="Flashcards">
        <FlashCards id="recursion-programs" cards={FLASH} />
      </Section>

      <Section eyebrow="Revise in 30 seconds" title="Cheat sheet and common doubts">
        <CheatSheet
          title="Recursion programs"
          rows={[
            { left: 'Factorial', right: 'n * fact(n−1); fact(1) = 1' },
            { left: 'Fibonacci', right: 'fib(n−1) + fib(n−2); n < 2 → n' },
            { left: 'Power', right: 'b * power(b, e−1); e = 0 → 1' },
            { left: 'Sum of digits', right: 'n%10 + f(n/10); 0 → 0' },
            { left: 'GCD', right: 'gcd(b, a%b); b = 0 → a' },
            { left: 'Reverse print', right: 'print n%10, then f(n/10)' },
          ]}
          trick={
            <>
              <b>"Tiniest case first, then trust the smaller call".</b>
            </>
          }
        />
        <Doubts
          items={[
            { q: 'How do I make fib fast?', a: <p>Use a loop (keep the last two values), or remember computed values in an array ("memoization").</p> },
            { q: 'Why print n % 10 BEFORE the call for reverse?', a: <p>The last digit must appear first. Printing after the call would print the digits in normal order.</p> },
            { q: 'Do exams ask recursion?', a: <p>Very often: write factorial/fib/gcd recursively, and "predict the output" of a recursive function. Trace it with a call tree.</p> },
          ]}
        />
      </Section>

      <Quiz
        onComplete={complete}
        questions={[
          { q: 'fib(5) = ?', options: ['3', '5', '8', '13'], answer: 1, explain: '0 1 1 2 3 5.' },
          { q: 'Base case of power(b, e)?', options: ['e == 1 → b', 'e == 0 → 1', 'b == 0 → 0', 'none'], answer: 1, explain: 'Anything to the power 0 is 1.' },
          { q: 'gcd(20, 8) → gcd(8, 4) → …', options: ['gcd(4, 0) = 4', 'gcd(4, 8)', '8', '2'], answer: 0, explain: '8 % 4 = 0.' },
          { q: 'Smaller problem for digit functions?', options: ['n − 1', 'n / 10', 'n % 10', 'n * 10'], answer: 1, explain: 'Drop the last digit.' },
        ]}
      />
    </>
  );
}
