import { useEffect, useState } from 'react';
import { Callout, Quiz, Section, TryIt } from '@/components/learn/LessonKit';
import { CheatSheet, Doubts, FillBlanks, Formula, StoryMode, type StoryPanel } from '@/components/learn/EasyKit';
import { BugHunt, FlashCards, PredictOutput, type Bug, type Flashcard, type PredictLevel } from '@/components/learn/ExtraKit';
import { Controls, Slider, useRounds } from '@/components/learn/LoopScenes';
import { ProgramRunner } from '@/components/learn/ProgramRunner';
import { TraceQuiz, TraceTable } from '@/components/learn/TraceTable';
import { useProgress } from '@/lib/progress';
import type { LessonContentProps } from '../../LessonPage';

// ---------------------------------------------------------------------------
// Animations
// ---------------------------------------------------------------------------

/** Factorial: multiply 1 × 2 × … × n, one round at a time. */
function FactScene() {
  const { award } = useProgress();
  const [n, setN] = useState(5);
  const r = useRounds(n, 600, [n]);
  let f = 1;
  for (let i = 1; i <= r.k; i++) f *= i;
  useEffect(() => {
    if (r.done) award('lab-fact-scene', 5, 'Watched factorial grow');
  }, [r.done, award]);
  return (
    <div className="scene">
      <Controls r={r}>
        <Slider id="lab-fn" label="n" value={n} min={1} max={8} onChange={setN} />
      </Controls>
      <div className="chain">
        {Array.from({ length: r.k }, (_, k) => (
          <span key={`${n}-${k}`}>
            {k > 0 ? '× ' : ''}
            {k + 1}
          </span>
        ))}
        <span className="res">= {r.k === 0 ? 1 : f}</span>
      </div>
      <span className="text-sm" style={{ textAlign: 'center' }}>
        {r.k === 0 ? `fact starts at 1 (not 0, or everything becomes 0). Press Run loop.` : `Round ${r.k}: fact = fact × ${r.k} → ${f}`}
        {r.done && ` So ${n}! = ${f}.`}
      </span>
    </div>
  );
}

/** Digit machine: peel off the last digit with % 10, shrink with / 10. */
function DigitScene() {
  const { award } = useProgress();
  const choices = [4729, 1234, 1221, 905];
  const [num, setNum] = useState(4729);
  const digits = String(num).split('').map(Number);
  const r = useRounds(digits.length, 900, [num]);
  // after k rounds:
  const left = Math.floor(num / 10 ** r.k);
  const taken = digits.slice(digits.length - r.k).reverse();
  const sum = taken.reduce((a, b) => a + b, 0);
  const rev = taken.reduce((a, b) => a * 10 + b, 0);
  useEffect(() => {
    if (r.done) award('lab-digit-scene', 5, 'Ran the digit machine');
  }, [r.done, award]);
  return (
    <div className="scene">
      <Controls r={r}>
        <div className="seg">
          {choices.map((c) => (
            <button key={c} className={num === c ? 'on' : ''} onClick={() => setNum(c)}>
              {c}
            </button>
          ))}
        </div>
      </Controls>
      <div className="digit-machine">
        <div className="dm-row" aria-label="n">
          <span className="text-sm" style={{ width: 70 }}>
            n =
          </span>
          {digits.map((d, k) => (
            <span key={`${num}-${k}`} className={`dm-digit ${k >= digits.length - r.k ? 'ghost' : ''} ${k === digits.length - r.k - 1 && !r.done ? 'pop' : ''}`}>
              {d}
            </span>
          ))}
        </div>
        <div className="dm-row">
          <span className="text-sm" style={{ width: 70 }}>
            taken
          </span>
          {taken.map((d, k) => (
            <span key={`${num}-t${k}`} className="dm-digit">
              {d}
            </span>
          ))}
          {taken.length === 0 && <span className="text-sm">nothing yet</span>}
        </div>
        <div className="chain">
          <span>n = {r.k === 0 ? num : left}</span>
          <span className="yes">sum = {sum}</span>
          <span className="yes">rev = {rev}</span>
        </div>
      </div>
      <span className="text-sm" style={{ textAlign: 'center' }}>
        {r.k === 0
          ? 'The orange digit is n % 10 (the last digit). Press Run loop.'
          : r.done
            ? `n is 0, so the loop stops. Sum of digits = ${sum}, reverse = ${rev}${rev === num ? ' (same as the number: a palindrome!)' : ''}.`
            : `Took ${taken[taken.length - 1]} with n % 10, then n = n / 10 → ${left}. sum += digit, rev = rev × 10 + digit.`}
      </span>
    </div>
  );
}

/** Prime check: try divisors 2, 3, … and stop at the first one that divides. */
function PrimeScene() {
  const { award } = useProgress();
  const [n, setN] = useState(29);
  const divs: number[] = [];
  let found = 0;
  for (let i = 2; i <= Math.floor(n / 2); i++) {
    divs.push(i);
    if (n % i === 0) {
      found = i;
      break;
    }
  }
  const r = useRounds(divs.length, 420, [n]);
  useEffect(() => {
    if (r.done) award('lab-prime-scene', 5, 'Checked a prime');
  }, [r.done, award]);
  return (
    <div className="scene">
      <Controls r={r}>
        <Slider id="lab-pn" label="n" value={n} min={2} max={60} onChange={setN} />
      </Controls>
      <div className="chain">
        {divs.slice(0, r.k).map((d) => (
          <span key={`${n}-${d}`} className={n % d === 0 ? 'no' : ''} title={`${n} % ${d} = ${n % d}`}>
            {n} % {d} = {n % d}
          </span>
        ))}
        {(r.done || divs.length === 0) && <span className={found ? 'no' : 'res'}>{found ? `${n} is NOT prime (break!)` : `${n} is PRIME`}</span>}
      </div>
      <span className="text-sm" style={{ textAlign: 'center' }}>
        {divs.length === 0
          ? `No divisors to try between 2 and ${Math.floor(n / 2)}, so ${n} is prime.`
          : r.k === 0
            ? `Try every i from 2 to ${Math.floor(n / 2)}. A remainder of 0 means i divides n, so n is not prime.`
            : found && r.done
              ? `${found} divides ${n}, so we stop immediately with break. No need to check the rest.`
              : r.done
                ? `No i gave remainder 0, so the flag stayed 1: prime.`
                : `Remainder is not 0, keep trying…`}
      </span>
    </div>
  );
}

/** Fibonacci: each term is the sum of the two before it. */
function FibScene() {
  const { award } = useProgress();
  const [n, setN] = useState(8);
  const terms: number[] = [];
  for (let i = 0, a = 0, b = 1; i < n; i++) {
    terms.push(a);
    [a, b] = [b, a + b];
  }
  const r = useRounds(n, 500, [n]);
  useEffect(() => {
    if (r.done) award('lab-fib-scene', 5, 'Built Fibonacci');
  }, [r.done, award]);
  return (
    <div className="scene">
      <Controls r={r}>
        <Slider id="lab-fibn" label="terms" value={n} min={3} max={12} onChange={setN} />
      </Controls>
      <div className="chain">
        {terms.slice(0, r.k).map((t, k) => (
          <span key={`${n}-${k}`} className={k === r.k - 1 ? 'res' : ''}>
            {t}
          </span>
        ))}
      </div>
      <span className="text-sm" style={{ textAlign: 'center' }}>
        {r.k < 3 ? 'Start with a = 0 and b = 1.' : `${terms[r.k - 3]} + ${terms[r.k - 2]} = ${terms[r.k - 1]}. Then a = b, b = next.`}
      </span>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Content
// ---------------------------------------------------------------------------

const STORY: StoryPanel[] = [
  {
    mood: 'talk',
    title: 'The lab exam classics',
    text: (
      <>
        Factorial, sum of digits, reverse, palindrome, prime, Fibonacci. These appear in <b>every</b> C lab and exam. Each one is just a loop pattern you
        already know.
      </>
    ),
  },
  {
    mood: 'work',
    title: 'Try it: the digit machine',
    text: (
      <>
        <b>n % 10</b> gives the last digit. <b>n / 10</b> removes it. Repeat until n is 0. That one trick solves sum of digits, reverse, palindrome and
        digit counting.
      </>
    ),
    visual: <DigitScene />,
  },
  {
    mood: 'think',
    title: 'Two families of programs',
    text: (
      <>
        <b>Counting programs</b> (factorial, Fibonacci, tables): you know the rounds, use <b>for</b>. <b>Digit programs</b> (reverse, sum of digits): loop
        until n becomes 0, use <b>while</b>.
      </>
    ),
  },
  {
    mood: 'happy',
    title: 'Prime = search with break',
    text: (
      <>
        Try every divisor. The moment one divides evenly, set a flag to 0 and <b>break</b>. If nothing divides, the number is prime.
      </>
    ),
  },
  {
    mood: 'sad',
    title: 'Save the original number',
    text: (
      <>
        The digit loop destroys n (it ends at 0). For a palindrome check you need the original, so copy it first: <b>orig = n;</b>
      </>
    ),
  },
  {
    mood: 'celebrate',
    title: 'You are lab-ready',
    text: <>Run each program below with different inputs, trace it, then try writing it yourself without looking.</>,
  },
];

const FACT = [
  '#include <stdio.h>',
  '',
  'int main() {',
  '    int n, fact = 1;',
  '    printf("Enter n: ");',
  '    scanf("%d", &n);',
  '    for (int i = 1; i <= n; i++) {',
  '        fact = fact * i;',
  '    }',
  '    printf("%d! = %d\\n", n, fact);',
  '    return 0;',
  '}',
];

const DSUM = [
  '#include <stdio.h>',
  '',
  'int main() {',
  '    int n, sum = 0, digit;',
  '    printf("Enter a number: ");',
  '    scanf("%d", &n);',
  '    while (n > 0) {',
  '        digit = n % 10;',
  '        sum = sum + digit;',
  '        n = n / 10;',
  '    }',
  '    printf("Sum of digits = %d\\n", sum);',
  '    return 0;',
  '}',
];

const REV = [
  '#include <stdio.h>',
  '',
  'int main() {',
  '    int n, orig, rev = 0;',
  '    printf("Enter a number: ");',
  '    scanf("%d", &n);',
  '    orig = n;',
  '    while (n > 0) {',
  '        rev = rev * 10 + n % 10;',
  '        n = n / 10;',
  '    }',
  '    printf("Reverse = %d\\n", rev);',
  '    if (rev == orig) printf("%d is a palindrome\\n", orig);',
  '    else printf("%d is not a palindrome\\n", orig);',
  '    return 0;',
  '}',
];

const PRIME = [
  '#include <stdio.h>',
  '',
  'int main() {',
  '    int n, isPrime = 1;',
  '    printf("Enter n: ");',
  '    scanf("%d", &n);',
  '    if (n < 2) isPrime = 0;',
  '    for (int i = 2; i <= n / 2; i++) {',
  '        if (n % i == 0) {',
  '            isPrime = 0;',
  '            break;',
  '        }',
  '    }',
  '    if (isPrime) printf("%d is prime\\n", n);',
  '    else printf("%d is not prime\\n", n);',
  '    return 0;',
  '}',
];

const FIB = [
  '#include <stdio.h>',
  '',
  'int main() {',
  '    int n, a = 0, b = 1, next;',
  '    printf("How many terms? ");',
  '    scanf("%d", &n);',
  '    for (int i = 1; i <= n; i++) {',
  '        printf("%d ", a);',
  '        next = a + b;',
  '        a = b;',
  '        b = next;',
  '    }',
  '    printf("\\n");',
  '    return 0;',
  '}',
];

const Q = ['#include <stdio.h>', '', 'int main() {', '    int n = 352, sum = 0;', '    while (n > 0) {', '        sum += n % 10;', '        n /= 10;', '    }', '    printf("%d\\n", sum);', '    return 0;', '}'];

const PREDICT: PredictLevel[] = [
  { code: ['int f = 1;', 'for (int i = 1; i <= 4; i++)', '    f *= i;', 'printf("%d", f);'], output: '24', explain: '1 × 2 × 3 × 4.' },
  { code: ['int n = 908, s = 0;', 'while (n > 0) {', '    s += n % 10;', '    n /= 10;', '}', 'printf("%d", s);'], output: '17', explain: '8 + 0 + 9.' },
  { code: ['int n = 120, r = 0;', 'while (n > 0) {', '    r = r * 10 + n % 10;', '    n /= 10;', '}', 'printf("%d", r);'], output: '21', explain: 'Reverse is 021, which is just 21 as an int.' },
  { code: ['int a = 0, b = 1, t;', 'for (int i = 1; i <= 6; i++) {', '    printf("%d ", a);', '    t = a + b; a = b; b = t;', '}'], output: '0 1 1 2 3 5 ', explain: 'The first 6 Fibonacci terms.' },
  { code: ['int n = 15, p = 1;', 'for (int i = 2; i <= n / 2; i++)', '    if (n % i == 0) { p = 0; break; }', 'printf("%d", p);'], output: '0', explain: '15 % 3 == 0, so 15 is not prime.' },
];

const BUGS: Bug[] = [
  {
    code: ['int fact = 0;', 'for (i = 1; i <= n; i++)', '    fact = fact * i;'],
    question: 'Factorial is always 0. Why?',
    options: ['fact must start at 1', 'Use i = 0', 'Use +', 'Use while'],
    answer: 0,
    fix: ['int fact = 1;', 'for (i = 1; i <= n; i++)', '    fact = fact * i;'],
    explain: '0 × anything = 0. Products start at 1, sums start at 0.',
  },
  {
    code: ['while (n > 0) {', '    rev = rev * 10 + n % 10;', '    n = n / 10;', '}', 'if (rev == n) printf("Palindrome");'],
    question: 'Never says palindrome. Why?',
    options: ['n is 0 after the loop; compare with a saved copy', 'Use n % 100', 'Use >=', 'rev must start at 1'],
    answer: 0,
    fix: ['orig = n;', 'while (n > 0) {', '    rev = rev * 10 + n % 10;', '    n = n / 10;', '}', 'if (rev == orig) printf("Palindrome");'],
    explain: 'The loop consumes n. Save it in orig before the loop.',
  },
  {
    code: ['for (i = 2; i <= n / 2; i++) {', '    if (n % i == 0) isPrime = 0;', '    else isPrime = 1;', '}'],
    question: 'Says 15 is prime. Why?',
    options: ['The else resets the flag in later rounds', 'Use i < n', 'Start at i = 1', 'Use %d'],
    answer: 0,
    fix: ['isPrime = 1;', 'for (i = 2; i <= n / 2; i++) {', '    if (n % i == 0) {', '        isPrime = 0;', '        break;', '    }', '}'],
    explain: '15 % 3 == 0 sets 0, but 15 % 4 != 0 sets it back to 1. Set the flag to 1 before the loop and only ever change it to 0.',
  },
];

const FLASH: Flashcard[] = [
  { front: 'Last digit of n?', back: <code>n % 10</code> },
  { front: 'Remove the last digit?', back: <code>n = n / 10</code> },
  { front: 'Reverse formula?', back: <code>rev = rev * 10 + n % 10</code> },
  { front: 'Factorial starts at…', back: '1 (products start at 1)' },
  { front: 'Palindrome check?', back: 'Reverse equals the original (save orig first)' },
  { front: 'Prime check idea?', back: 'Try divisors 2 to n/2; any remainder 0 → not prime (break)' },
  { front: 'Fibonacci update?', back: <code>next = a + b; a = b; b = next;</code> },
  { front: 'Biggest factorial an int can hold?', back: '12! (13! overflows; use long long for bigger)' },
];

export function LabPrograms({ complete }: LessonContentProps) {
  return (
    <>
      <Section eyebrow="Start here" title="The easy version first">
        <StoryMode id="lab-programs" panels={STORY} />
        <Formula
          label="The digit trick"
          code="while (n > 0) { d = n % 10;  use d;  n = n / 10; }"
          parts={[
            { text: 'n % 10', explain: 'last digit', color: '#ffd98f' },
            { text: 'use d', explain: 'sum += d / rev = rev*10 + d / count++', color: '#8fe3b4' },
            { text: 'n / 10', explain: 'drop the last digit', color: '#ff9e6b' },
          ]}
        />
      </Section>

      <Section eyebrow="Program 1" title="Factorial">
        <TryIt title="Watch the product grow" hint="Change n and run. Notice how fast it grows.">
          <FactScene />
        </TryIt>
        <ProgramRunner
          id="lab-fact"
          file="factorial.c"
          goal="Find n! = 1 × 2 × … × n."
          lines={FACT}
          input={'5\n'}
          inputPresets={[
            { label: '5', value: '5\n' },
            { label: '0', value: '0\n' },
            { label: '10', value: '10\n' },
          ]}
        />
        <TraceTable id="lab-fact" lines={FACT} loopLine={6} watch={['i', 'fact']} input={'5\n'} />
        <Callout kind="remember">0! = 1: with n = 0 the loop runs 0 times and fact stays 1. Correct by design.</Callout>
      </Section>

      <Section eyebrow="Program 2" title="Sum of digits">
        <ProgramRunner
          id="lab-dsum"
          file="digitsum.c"
          goal="Add the digits of a number."
          lines={DSUM}
          input={'4729\n'}
          inputPresets={[
            { label: '4729', value: '4729\n' },
            { label: '505', value: '505\n' },
            { label: '9', value: '9\n' },
          ]}
        />
        <TraceTable id="lab-dsum" lines={DSUM} loopLine={6} watch={['n', 'digit', 'sum']} input={'4729\n'} />
      </Section>

      <Section eyebrow="Program 3" title="Reverse and palindrome">
        <ProgramRunner
          id="lab-rev"
          file="reverse.c"
          goal="Reverse a number and check whether it is a palindrome."
          lines={REV}
          input={'1234\n'}
          inputPresets={[
            { label: '1234', value: '1234\n' },
            { label: '1221', value: '1221\n' },
            { label: '12321', value: '12321\n' },
          ]}
        />
        <TraceTable id="lab-rev" lines={REV} loopLine={7} watch={['n', 'rev']} input={'1234\n'} note="rev = rev × 10 + last digit: 0 → 4 → 43 → 432 → 4321." />
      </Section>

      <Section eyebrow="Program 4" title="Prime check">
        <TryIt title="Try the divisors" hint="Try 29 (prime), then 49 and 51 (not prime).">
          <PrimeScene />
        </TryIt>
        <ProgramRunner
          id="lab-prime"
          file="prime.c"
          goal="Check whether n is a prime number."
          lines={PRIME}
          input={'29\n'}
          inputPresets={[
            { label: '29', value: '29\n' },
            { label: '21', value: '21\n' },
            { label: '2', value: '2\n' },
            { label: '1', value: '1\n' },
          ]}
        />
        <TraceTable id="lab-prime" lines={PRIME} loopLine={7} watch={['i', 'isPrime']} input={'21\n'} note="Traced with 21: at i = 3 the remainder is 0, break runs and the table stops." />
      </Section>

      <Section eyebrow="Program 5" title="Fibonacci series">
        <TryIt title="Each term = the two before it" hint="Change the number of terms.">
          <FibScene />
        </TryIt>
        <ProgramRunner
          id="lab-fib"
          file="fibonacci.c"
          goal="Print the first n Fibonacci terms."
          lines={FIB}
          input={'8\n'}
          inputPresets={[
            { label: '8 terms', value: '8\n' },
            { label: '5 terms', value: '5\n' },
            { label: '12 terms', value: '12\n' },
          ]}
        />
        <TraceTable id="lab-fib" lines={FIB} loopLine={6} watch={['i', 'a', 'b']} input={'6\n'} />
      </Section>

      <Section eyebrow="Your turn" title="Trace it yourself">
        <TryIt title="Sum of digits of 352" hint="n loses a digit each round: 352, 35, 3, 0.">
          <TraceQuiz id="lab-q" lines={Q} loopLine={4} watch={['n', 'sum']} task="Fill n, sum and T/F at every check." />
        </TryIt>
      </Section>

      <Section eyebrow="Guided practice" title="Complete the program">
        <FillBlanks
          id="lab-programs"
          task={<>Reverse 123 to get 321.</>}
          lines={[
            ['int n = 123, rev = ', { id: 'l1', options: ['0', '1', 'n', '10'], answer: '0', hint: 'Nothing reversed yet.' }, ';'],
            ['while (n ', { id: 'l2', options: ['> 0', '< 0', '== 0', '>= 10'], answer: '> 0', hint: 'Stop when no digits are left.' }, ') {'],
            ['    rev = rev * 10 + n ', { id: 'l3', options: ['% 10', '/ 10', '* 10', '- 10'], answer: '% 10', hint: 'The last digit.' }, ';'],
            ['    n = n ', { id: 'l4', options: ['/ 10', '% 10', '- 1', '* 10'], answer: '/ 10', hint: 'Drop the last digit.' }, ';'],
            ['}'],
            ['printf("%d", rev);'],
          ]}
          output={'321'}
        />
      </Section>

      <Section eyebrow="Think like the computer" title="Predict the output">
        <PredictOutput id="lab-programs" levels={PREDICT} />
      </Section>

      <Section eyebrow="Debugging" title="Bug hunt">
        <BugHunt id="lab-programs" bugs={BUGS} />
      </Section>

      <Section eyebrow="Remember it" title="Flashcards">
        <FlashCards id="lab-programs" cards={FLASH} />
      </Section>

      <Section eyebrow="Revise in 30 seconds" title="Cheat sheet and common doubts">
        <CheatSheet
          title="Lab programs"
          rows={[
            { left: 'Factorial', right: <code>f = 1; for i 1..n: f *= i</code> },
            { left: 'Sum of digits', right: <code>while (n&gt;0) {'{'} s += n%10; n /= 10; {'}'}</code> },
            { left: 'Reverse', right: <code>rev = rev*10 + n%10; n /= 10;</code> },
            { left: 'Palindrome', right: 'orig = n first; rev == orig' },
            { left: 'Prime', right: 'flag = 1; any n % i == 0 → flag = 0, break' },
            { left: 'Fibonacci', right: <code>print a; next = a+b; a = b; b = next;</code> },
          ]}
          trick={
            <>
              <b>"% takes, / shakes"</b>: % 10 takes the last digit, / 10 shakes it off.
            </>
          }
        />
        <Doubts
          items={[
            { q: 'Why check only up to n / 2 for prime?', a: <p>No number bigger than n / 2 (except n) can divide n. Faster still: check while i * i &lt;= n.</p> },
            { q: 'What about negative numbers in reverse?', a: <p>The while (n &gt; 0) loop skips them. Handle the sign separately if needed.</p> },
            { q: 'Why does 13! give a strange answer?', a: <p>13! = 6,227,020,800 is too big for an int (max about 2.1 billion). Use <code>long long fact</code> with <code>%lld</code> for bigger values.</p> },
            { q: 'How do I count digits?', a: <p>Same digit loop with count++ (and use do-while so 0 counts as 1 digit).</p> },
            { q: 'What is an Armstrong number?', a: <p>Sum of the cubes of its digits equals the number (153 = 1 + 125 + 27). Same digit loop, with s += d * d * d.</p> },
          ]}
        />
      </Section>

      <Quiz
        onComplete={complete}
        questions={[
          { q: 'What is 4729 % 10?', options: ['4', '9', '472', '47'], answer: 1, explain: 'The last digit.' },
          { q: 'Why does factorial start with fact = 1?', options: ['Habit', '0 would make every product 0', 'C needs it', 'To count rounds'], answer: 1, explain: 'Products start at 1.' },
          { q: 'Reversing 560 gives…', options: ['065', '65', '560', '56'], answer: 1, explain: '0 → 6 → 65. Leading zeros vanish in an int.' },
          { q: 'Why save orig before reversing?', options: ['For speed', 'The loop makes n 0', 'printf needs it', 'It is not needed'], answer: 1, explain: 'You need the original to compare.' },
          { q: 'The 7th Fibonacci term (starting 0, 1, …) is…', options: ['5', '8', '13', '21'], answer: 1, explain: '0 1 1 2 3 5 8.' },
        ]}
      />
    </>
  );
}
