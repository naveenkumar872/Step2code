import { Callout, Quiz, Section, TryIt } from '@/components/learn/LessonKit';
import { CheatSheet, Doubts, FillBlanks, Formula, StoryMode, type StoryPanel } from '@/components/learn/EasyKit';
import { BugHunt, FlashCards, PredictOutput, type Bug, type Flashcard, type PredictLevel } from '@/components/learn/ExtraKit';
import { MachineScene } from '@/components/learn/FunctionScenes';
import { ProgramRunner } from '@/components/learn/ProgramRunner';
import { CallTrace, TraceTable } from '@/components/learn/TraceTable';
import type { LessonContentProps } from '../../LessonPage';

const STORY: StoryPanel[] = [
  {
    mood: 'talk',
    title: 'Lab programs, the function way',
    text: (
      <>
        Lab questions often say "write a <b>function</b> to check prime", "using functions, make a calculator". The logic is what you already know; the new skill
        is splitting it into clean functions.
      </>
    ),
  },
  {
    mood: 'think',
    title: 'One function, one job',
    text: (
      <>
        <b>isPrime(n)</b> only checks; it doesn't print. main decides what to do with the answer. That makes isPrime reusable: print primes, count primes,
        sum primes…
      </>
    ),
  },
  {
    mood: 'work',
    title: 'Try it: yes/no functions',
    text: <>isEven returns 1 or 0. Functions that answer yes/no are perfect inside if and while.</>,
    visual: <MachineScene />,
  },
  {
    mood: 'happy',
    title: 'Menu-driven programs',
    text: <>A do-while loop shows a menu, a switch picks the choice, and each case calls a small function. This is the classic "menu-driven calculator".</>,
  },
  {
    mood: 'sad',
    title: 'Don\'t print inside "check" functions',
    text: <>If isPrime prints "prime", you can't use it quietly to count primes. Return the answer, print in main.</>,
  },
  {
    mood: 'celebrate',
    title: 'You can build real programs now',
    text: <>Functions + loops + arrays + strings: that's enough to write a marks system, a quiz game, or a bank menu. Well done!</>,
  },
];

const PRIMES = [
  '#include <stdio.h>',
  '',
  'int isPrime(int n) {',
  '    if (n < 2) return 0;',
  '    for (int i = 2; i * i <= n; i++) {',
  '        if (n % i == 0) return 0;',
  '    }',
  '    return 1;',
  '}',
  '',
  'int main() {',
  '    int a, b, count = 0;',
  '    scanf("%d %d", &a, &b);',
  '    for (int k = a; k <= b; k++) {',
  '        if (isPrime(k)) {',
  '            printf("%d ", k);',
  '            count++;',
  '        }',
  '    }',
  '    printf("\\n%d primes\\n", count);',
  '    return 0;',
  '}',
];

const ARMSTRONG = [
  '#include <stdio.h>',
  '',
  'int cube(int d) {',
  '    return d * d * d;',
  '}',
  '',
  'int isArmstrong(int n) {',
  '    int sum = 0, t = n;',
  '    while (t > 0) {',
  '        sum += cube(t % 10);',
  '        t /= 10;',
  '    }',
  '    return sum == n;',
  '}',
  '',
  'int main() {',
  '    int nums[5] = {153, 200, 370, 371, 407};',
  '    for (int k = 0; k < 5; k++) {',
  '        if (isArmstrong(nums[k])) printf("%d is Armstrong\\n", nums[k]);',
  '        else printf("%d is not\\n", nums[k]);',
  '    }',
  '    return 0;',
  '}',
];

const CALC = [
  '#include <stdio.h>',
  '',
  'int add(int a, int b) { return a + b; }',
  'int sub(int a, int b) { return a - b; }',
  'int mul(int a, int b) { return a * b; }',
  'float divide(int a, int b) { return (float)a / b; }',
  '',
  'int main() {',
  '    int ch, a, b;',
  '    do {',
  '        printf("1.Add 2.Sub 3.Mul 4.Div 0.Exit: ");',
  '        scanf("%d", &ch);',
  '        if (ch >= 1 && ch <= 4) scanf("%d %d", &a, &b);',
  '        switch (ch) {',
  '            case 1: printf("= %d\\n", add(a, b)); break;',
  '            case 2: printf("= %d\\n", sub(a, b)); break;',
  '            case 3: printf("= %d\\n", mul(a, b)); break;',
  '            case 4: printf("= %.2f\\n", divide(a, b)); break;',
  '            case 0: printf("Bye!\\n"); break;',
  '            default: printf("Invalid choice\\n");',
  '        }',
  '    } while (ch != 0);',
  '    return 0;',
  '}',
];

const PREDICT: PredictLevel[] = [
  { code: ['// isPrime(1), isPrime(2), isPrime(9), isPrime(13)'], output: '0 1 0 1', explain: '1 is not prime; 9 = 3 × 3.' },
  { code: ['// 153: 1³ + 5³ + 3³ = ?'], output: '153', explain: '1 + 125 + 27 = 153: an Armstrong number.' },
  { code: ['int add(int a, int b) { return a + b; }', 'int mul(int a, int b) { return a * b; }', '…', 'printf("%d", mul(add(1, 2), add(3, 4)));'], output: '21', explain: '3 × 7.' },
];

const BUGS: Bug[] = [
  {
    code: ['int isPrime(int n) {', '    for (int i = 2; i < n; i++)', '        if (n % i == 0) return 0;', '        else return 1;', '}'],
    question: 'isPrime(9) returns 1. Why?',
    options: ['The else returns after checking only i = 2; return 1 after the loop instead', 'Use i <= n', 'Use n % 2', 'Nothing wrong'],
    answer: 0,
    fix: ['int isPrime(int n) {', '    if (n < 2) return 0;', '    for (int i = 2; i < n; i++)', '        if (n % i == 0) return 0;', '    return 1;', '}'],
    explain: 'Only decide "prime" after every divisor has been checked.',
  },
  {
    code: ['float divide(int a, int b) {', '    return a / b;', '}'],
    question: 'divide(7, 2) gives 3.00. Fix?',
    options: ['Cast first: (float)a / b', 'Use int return type', 'Use %d', 'Nothing wrong'],
    answer: 0,
    fix: ['float divide(int a, int b) {', '    return (float)a / b;', '}'],
    explain: 'a / b is int division before the conversion to float.',
  },
];

const FLASH: Flashcard[] = [
  { front: 'isPrime pattern?', back: 'n < 2 → 0; any divisor up to √n → 0; else 1' },
  { front: 'Armstrong (3 digits)?', back: 'Sum of cubes of the digits equals the number' },
  { front: 'Menu-driven program?', back: 'do { menu; read choice; switch → call a function } while (choice != 0)' },
  { front: 'Check functions should…', back: 'Return the answer, not print it' },
  { front: 'Function inside a condition?', back: 'if (isPrime(k)) …' },
  { front: 'Avoid divide by zero?', back: 'Check b != 0 before calling divide' },
];

export function FunctionLabs({ complete }: LessonContentProps) {
  return (
    <>
      <Section eyebrow="Start here" title="The easy version first">
        <StoryMode id="function-labs" panels={STORY} />
        <Formula
          label="Lab program shape"
          code="int check(int n) { … return 0/1; }      main: loop → if (check(k)) → print"
          parts={[
            { text: 'check()', explain: 'one job: answer yes/no', color: '#7cb7ff' },
            { text: 'main', explain: 'loops, prints, decides', color: '#8fe3b4' },
          ]}
        />
      </Section>

      <Section eyebrow="Program 1" title="All primes in a range">
        <ProgramRunner
          id="fn-primes"
          file="primes.c"
          goal="isPrime() checks one number; main uses it for a whole range."
          lines={PRIMES}
          input={'10 30\n'}
          inputPresets={[
            { label: '10 to 30', value: '10 30\n' },
            { label: '1 to 20', value: '1 20\n' },
            { label: '90 to 100', value: '90 100\n' },
          ]}
        />
        <TraceTable id="fn-primes" lines={PRIMES} loopLine={13} watch={['k', 'count']} input={'10 30\n'} note="One row per number k. count grows only when isPrime(k) returned 1." />
        <Callout kind="tip">i * i &lt;= n checks divisors only up to √n: if n had a bigger divisor, it would also have a smaller one we already checked.</Callout>
      </Section>

      <Section eyebrow="Program 2" title="Armstrong numbers (functions inside functions)">
        <ProgramRunner id="fn-armstrong" file="armstrong.c" goal="isArmstrong() uses cube() for each digit." lines={ARMSTRONG} />
        <Callout kind="remember">153, 370 and 371 are Armstrong numbers: e.g. 3³ + 7³ + 0³ = 27 + 343 + 0 = 370.</Callout>
      </Section>

      <Section eyebrow="Program 3" title="Menu-driven calculator">
        <ProgramRunner
          id="fn-calc"
          file="calculator.c"
          goal="A menu loop; each choice calls its own function."
          lines={CALC}
          input={'1\n12 8\n4\n7 2\n0\n'}
          inputPresets={[
            { label: 'Add, Divide, Exit', value: '1\n12 8\n4\n7 2\n0\n' },
            { label: 'Mul, Invalid, Exit', value: '3\n6 7\n9\n0\n' },
            { label: 'Exit at once', value: '0\n' },
          ]}
        />
        <CallTrace id="fn-calc" lines={CALC} input={'1\n12 8\n4\n7 2\n0\n'} note="Each menu choice calls exactly one function." />
      </Section>

      <Section eyebrow="Play with it" title="Yes/no functions">
        <TryIt title="Function machine" hint="isEven gives 1 or 0, ready for an if.">
          <MachineScene />
        </TryIt>
      </Section>

      <Section eyebrow="Guided practice" title="Complete the program">
        <FillBlanks
          id="function-labs"
          task={<>Write isPerfect(n): the sum of the divisors below n equals n (6 = 1 + 2 + 3).</>}
          lines={[
            ['int isPerfect(int n) {'],
            ['    int s = 0;'],
            ['    for (int i = 1; i < n; i++)'],
            ['        if (', { id: 'f1', options: ['n % i == 0', 'i % n == 0', 'n / i == 0', 'n == i'], answer: 'n % i == 0', hint: 'i divides n.' }, ') s += i;'],
            ['    return ', { id: 'f2', options: ['s == n', 's', 'n', '1'], answer: 's == n', hint: 'Yes/no answer.' }, ';'],
            ['}'],
          ]}
          output={'isPerfect(6) = 1, isPerfect(8) = 0'}
        />
      </Section>

      <Section eyebrow="Think like the computer" title="Predict the output">
        <PredictOutput id="function-labs" levels={PREDICT} />
      </Section>

      <Section eyebrow="Debugging" title="Bug hunt">
        <BugHunt id="function-labs" bugs={BUGS} />
      </Section>

      <Section eyebrow="Remember it" title="Flashcards">
        <FlashCards id="function-labs" cards={FLASH} />
      </Section>

      <Section eyebrow="Revise in 30 seconds" title="Cheat sheet and common doubts">
        <CheatSheet
          title="Function lab programs"
          rows={[
            { left: 'isPrime', right: 'return 0 on a divisor, 1 after the loop' },
            { left: 'isArmstrong', right: 'sum of cubes of digits == n' },
            { left: 'isPerfect', right: 'sum of proper divisors == n' },
            { left: 'gcd / lcm', right: 'Euclid; lcm = a / g * b' },
            { left: 'Calculator', right: 'do-while + switch + small functions' },
            { left: 'Style', right: 'Return answers; print in main' },
          ]}
          trick={
            <>
              <b>"Functions answer, main talks".</b>
            </>
          }
        />
        <Doubts
          items={[
            { q: 'Should every lab program use functions?', a: <p>When the question says so, yes. Even when it doesn't, small functions make your program easier to read and to debug.</p> },
            { q: 'Where should input happen?', a: <p>Usually in main (or a readX function). Keep calculation functions free of scanf and printf so they can be reused.</p> },
            { q: 'What comes after functions?', a: <p>Pointers! They let functions change your variables (a working swap!) and work with memory directly.</p> },
          ]}
        />
      </Section>

      <Quiz
        onComplete={complete}
        questions={[
          { q: 'isPrime should return 1…', options: ['as soon as one i does not divide n', 'after checking all divisors', 'when n is odd', 'never'], answer: 1, explain: 'Decide after the loop.' },
          { q: 'Menu loops usually use…', options: ['for', 'do-while', 'recursion', 'goto'], answer: 1, explain: 'The menu shows at least once.' },
          { q: 'Why should isPrime not print?', options: ['printf is slow', 'So it can be reused anywhere', 'It is illegal', 'No reason'], answer: 1, explain: 'Return answers, print in main.' },
          { q: 'Which is an Armstrong number?', options: ['123', '153', '200', '345'], answer: 1, explain: '1 + 125 + 27.' },
        ]}
      />
    </>
  );
}
