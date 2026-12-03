import { useMemo, useState } from 'react';
import { CheckCircle2, XCircle } from 'lucide-react';
import { Callout, Quiz, Section, TryIt } from '@/components/learn/LessonKit';
import { EligibilityScene, DeliveryScene } from '@/components/learn/CondScenes';
import { CheatSheet, Doubts, FillBlanks, Formula, StoryMode, type StoryPanel } from '@/components/learn/EasyKit';
import { BugHunt, FlashCards, PredictOutput, type Bug, type Flashcard, type PredictLevel } from '@/components/learn/ExtraKit';
import { ConditionBuilder } from '@/components/learn/CondKit';
import { ExprStepper, ResultTable } from '@/components/learn/OpKit';
import { ProgramRunner } from '@/components/learn/ProgramRunner';
import { mk, type Env } from '@/lib/cexpr';
import { useProgress } from '@/lib/progress';
import { shuffle } from '@/lib/utils';
import type { LessonContentProps } from '../../LessonPage';

const TABLE_ENV: Env = { marks: mk('int', 72), age: mk('int', 19) };
const TRUTHY_ENV: Env = { lives: mk('int', 3), coins: mk('int', 0) };
const TRAP_ENV: Env = { x: mk('int', 3) };
const COMBO_ENV: Env = { marks: mk('int', 72), attendance: mk('int', 68), feePaid: mk('int', 1) };

const STORY: StoryPanel[] = [
  {
    mood: 'talk',
    title: 'A condition is an expression inside ( )',
    text: (
      <>
        Whatever you put inside <b>if ( )</b> is worked out to a single number. If that number is <b>non-zero</b>, the condition is true. If it is{' '}
        <b>0</b>, it is false. Operators are how you build that question.
      </>
    ),
    visual: <div className="mini-code">{'if ( marks >= 40 )\n     └── worked out to 1 or 0'}</div>,
  },
  {
    mood: 'work',
    title: 'Relational operators ask the question',
    text: (
      <>
        To compare two values, use <b>&gt; &lt; &gt;= &lt;= == !=</b>. Each one gives 1 (yes) or 0 (no). These are the most common conditions.
      </>
    ),
    visual: <div className="mini-code">{'marks >= 40     at least 40?\nage < 18        younger than 18?\npin == 4321     is it exactly 4321?\nch != \'q\'       not the letter q?'}</div>,
  },
  {
    mood: 'think',
    title: 'Logical operators join questions',
    text: (
      <>
        Need two checks at once? Join them. <b>&&</b> = both must be yes. <b>||</b> = at least one yes. <b>!</b> flips yes and no.
      </>
    ),
    visual: <div className="mini-code">{'attendance >= 75 && marks >= 40\nisStudent == 1 || age < 12\n!(lives == 0)'}</div>,
  },
  {
    mood: 'happy',
    title: 'Any non-zero number counts as yes',
    text: (
      <>
        C doesn't need a comparison at all: <b>if (lives)</b> means "if lives is not 0". And <b>if (!lives)</b> means "if lives is 0".
      </>
    ),
    visual: <div className="mini-code">{'if (lives)      same as  if (lives != 0)\nif (!lives)     same as  if (lives == 0)'}</div>,
  },
  {
    mood: 'sad',
    title: 'Three traps to avoid',
    text: (
      <>
        <b>if (x = 5)</b> stores instead of comparing. <b>if (1 &lt; x &lt; 10)</b> doesn't check a range. <b>if (x == 1 || 2)</b> is always true. You'll see
        why below.
      </>
    ),
  },
  {
    mood: 'work',
    title: 'Try it: && needs BOTH to pass',
    text: (
      <>
        Move both sliders. The red part of the condition is the one that failed. With <b>&&</b>, a single failing part makes the whole condition FALSE.
      </>
    ),
    visual: <EligibilityScene />,
  },
  {
    mood: 'happy',
    title: 'Try it: || needs only ONE to pass',
    text: (
      <>
        Free delivery if the bill is ₹199 or more <b>or</b> you are a member. Make just one part true and watch the truck go.
      </>
    ),
    visual: <DeliveryScene />,
  },
  {
    mood: 'celebrate',
    title: 'Read your condition out loud',
    text: (
      <>
        Translate English to C word by word: "<b>marks at least 40 and attendance at least 75</b>" becomes <b>marks &gt;= 40 && attendance &gt;= 75</b>.
        Write the variable again on each side of && and ||.
      </>
    ),
  },
];

const TRANSLATE: { en: string; options: string[]; answer: string; why: string }[] = [
  { en: 'age is at least 18', options: ['age >= 18', 'age > 18', 'age => 18', 'age = 18'], answer: 'age >= 18', why: '"At least" includes 18 itself, so >=. And it is written >= (not =>).' },
  {
    en: 'marks is between 40 and 100',
    options: ['marks >= 40 && marks <= 100', '40 <= marks <= 100', 'marks >= 40 || marks <= 100', 'marks >= 40 && <= 100'],
    answer: 'marks >= 40 && marks <= 100',
    why: 'Both checks must be true (&&), and marks must be written in each part.',
  },
  { en: 'n is even', options: ['n % 2 == 0', 'n / 2 == 0', 'n % 2 = 0', 'n == even'], answer: 'n % 2 == 0', why: 'Even numbers leave no remainder when divided by 2. Compare with ==.' },
  {
    en: "ch is 'a' or 'e'",
    options: ["ch == 'a' || ch == 'e'", "ch == 'a' || 'e'", "ch == 'a' && ch == 'e'", 'ch == "ae"'],
    answer: "ch == 'a' || ch == 'e'",
    why: "Each comparison is separate. ch == 'a' || 'e' is always true because 'e' is non-zero.",
  },
  {
    en: 'day is not 6 and not 7 (a weekday)',
    options: ['day != 6 && day != 7', 'day != 6 || day != 7', '!day == 6', 'day != 6, 7'],
    answer: 'day != 6 && day != 7',
    why: 'Both "not 6" and "not 7" must hold. With || it would be true for every day.',
  },
  {
    en: 'n is divisible by both 3 and 5',
    options: ['n % 3 == 0 && n % 5 == 0', 'n % 3 == 0 || n % 5 == 0', 'n / 3 && n / 5', 'n % 15'],
    answer: 'n % 3 == 0 && n % 5 == 0',
    why: 'Divisible means remainder 0. "Both" means &&.',
  },
  { en: 'there are lives left', options: ['lives > 0', 'lives = 0', 'lives == 0', '!lives'], answer: 'lives > 0', why: 'Lives left means more than 0. (Writing just lives would also work.)' },
];

function TranslateGame() {
  const { award } = useProgress();
  const items = useMemo(() => TRANSLATE.map((t) => ({ ...t, options: shuffle(t.options) })), []);
  const [ans, setAns] = useState<Record<string, string>>({});
  const done = items.filter((i) => ans[i.en] === i.answer).length;
  const pick = (en: string, o: string) => {
    const n = { ...ans, [en]: o };
    setAns(n);
    if (items.every((i) => n[i.en] === i.answer)) award('translate', 20, 'Translated English to C');
  };
  return (
    <div className="stack-sm" style={{ gap: 12 }}>
      {items.map((i, k) => {
        const a = ans[i.en];
        const right = a === i.answer;
        return (
          <div className={`sort-item ${a ? (right ? 'right' : 'wrong') : ''}`} key={i.en} style={{ gridTemplateColumns: '1fr' }}>
            <div>
              <span className="what">
                {k + 1}. In English
              </span>
              <div style={{ fontWeight: 700 }}>"{i.en}"</div>
            </div>
            <div className="chips">
              {i.options.map((o) => (
                <button key={o} className={`chip ${a === o ? (right ? 'correct' : 'wrong') : ''}`} onClick={() => pick(i.en, o)} disabled={right} style={{ fontFamily: 'var(--font-mono)' }}>
                  {o}
                </button>
              ))}
            </div>
            {a && (
              <div className="why row" style={{ gap: 8 }}>
                {right ? <CheckCircle2 style={{ width: 18, color: 'var(--success-600)' }} /> : <XCircle style={{ width: 18, color: 'var(--error-600)' }} />}
                {right ? i.why : 'Not quite. Read the English again word by word.'}
              </div>
            )}
          </div>
        );
      })}
      <span className="text-sm muted">
        {done} of {items.length} correct
      </span>
    </div>
  );
}

const PROGRAM = [
  '#include <stdio.h>',
  '',
  'int main() {',
  '    int year;',
  '    printf("Enter a year: ");',
  '    scanf("%d", &year);',
  '    if ((year % 4 == 0 && year % 100 != 0) || year % 400 == 0) {',
  '        printf("%d is a leap year\\n", year);',
  '    } else {',
  '        printf("%d is not a leap year\\n", year);',
  '    }',
  '    return 0;',
  '}',
];

const PREDICT: PredictLevel[] = [
  { code: ['int marks = 72;', 'if (marks >= 40 && marks <= 100)', '    printf("Valid pass\\n");'], output: 'Valid pass\n', explain: 'Both parts are true.' },
  { code: ['int age = 10;', 'if (age < 12 || age >= 60)', '    printf("Discount\\n");'], output: 'Discount\n', explain: 'age < 12 is true, so || is true.' },
  { code: ['int lives = 2;', 'if (lives)', '    printf("Keep playing\\n");'], output: 'Keep playing\n', explain: '2 is non-zero, so it counts as true.' },
  { code: ['int coins = 0;', 'if (!coins)', '    printf("No coins\\n");'], output: 'No coins\n', explain: 'coins is 0, so !coins is 1 (true).' },
  { code: ['int x = 3;', 'if (x == 1 || 2)', '    printf("Yes\\n");', 'else', '    printf("No\\n");'], output: 'Yes\n', explain: 'x == 1 is 0, but 2 on its own is non-zero, so || is true. Always "Yes"!' },
  { code: ['int n = 15;', 'if (n % 3 == 0 && n % 5 == 0)', '    printf("FizzBuzz\\n");'], output: 'FizzBuzz\n', explain: '15 is divisible by both 3 and 5.' },
];

const BUGS: Bug[] = [
  {
    code: ['int x = 3;', 'if (x = 0)', '    printf("zero");'],
    question: 'This never prints, and x becomes 0. Why?',
    options: ['= stores 0 (false); to compare use ==', 'zero must be in quotes', 'Use === ', 'Missing braces'],
    answer: 0,
    fix: ['int x = 3;', 'if (x == 0)', '    printf("zero");'],
    explain: 'x = 0 stores 0 and gives 0, which is false. == only compares.',
  },
  {
    code: ['if (1 <= day <= 7)', '    printf("valid day");'],
    options: ['Chained comparison is always true; use day >= 1 && day <= 7', 'Use =< instead', 'day must be char', 'Missing else'],
    answer: 0,
    fix: ['if (day >= 1 && day <= 7)', '    printf("valid day");'],
    explain: '1 <= day gives 0 or 1, and 0 or 1 is always <= 7.',
  },
  {
    code: ["if (ch == 'y' || 'Y')", '    printf("yes");'],
    options: ["Each part needs a full comparison: ch == 'y' || ch == 'Y'", 'Use && instead', "Use \"y\" instead of 'y'", 'Nothing is wrong'],
    answer: 0,
    fix: ["if (ch == 'y' || ch == 'Y')", '    printf("yes");'],
    explain: "'Y' alone is non-zero, so the condition is always true.",
  },
  {
    code: ['if (age >= 18 and age <= 60)', '    printf("working age");'],
    options: ['C uses && not the word and', 'Use || instead', 'Use => ', 'age must be float'],
    answer: 0,
    fix: ['if (age >= 18 && age <= 60)', '    printf("working age");'],
    explain: 'and/or/not are Python words. C uses && || !.',
  },
  {
    code: ['if (marks > = 40)', '    printf("pass");'],
    options: ['>= is one operator with no space', 'Use => ', 'Use == 40', '40 must be "40"'],
    answer: 0,
    fix: ['if (marks >= 40)', '    printf("pass");'],
    explain: '>= <= == != are written without spaces inside.',
  },
];

const FLASH: Flashcard[] = [
  { front: 'What must a condition become?', back: 'A number: non-zero means true, 0 means false' },
  { front: 'Which operators compare?', back: <code>&gt; &lt; &gt;= &lt;= == !=</code> },
  { front: 'Which operators join conditions?', back: <code>&amp;&amp; || !</code> },
  { front: <>Same as <code>if (lives != 0)</code>?</>, back: <code>if (lives)</code> },
  { front: <>Same as <code>if (lives == 0)</code>?</>, back: <code>if (!lives)</code> },
  { front: 'How to check 1 to 7 inclusive?', back: <code>day &gt;= 1 &amp;&amp; day &lt;= 7</code> },
  { front: <>Why is <code>x == 1 || 2</code> always true?</>, back: '2 on its own is non-zero (true)' },
  { front: 'How to check n is even?', back: <code>n % 2 == 0</code> },
];

export function WritingConditions({ complete }: LessonContentProps) {
  return (
    <>
      <Section eyebrow="Start here" title="The easy version first">
        <StoryMode id="writing-conditions" panels={STORY} />
        <Formula
          label="How a condition is built"
          code="if ( value  >=  value  &&  value  !=  value )"
          parts={[
            { text: '> < >= <= == !=', explain: 'relational: compare two values', color: '#7cb7ff' },
            { text: '&& || !', explain: 'logical: join or flip questions', color: '#ffd98f' },
            { text: 'result', explain: 'non-zero = true, 0 = false', color: '#8fe3b4' },
          ]}
        />
      </Section>

      <Section eyebrow="The operators" title="Operators you use inside conditions">
        <p>
          Here <code>marks = 72</code> and <code>age = 19</code>. Each condition is worked out to 1 or 0.
        </p>
        <ResultTable
          env={TABLE_ENV}
          rows={[
            { expr: 'marks >= 40', note: 'Read: "marks is at least 40"' },
            { expr: 'marks < 35', note: 'Read: "marks is less than 35"' },
            { expr: 'age == 18', note: 'Read: "age is exactly 18"' },
            { expr: 'age != 18', note: 'Read: "age is not 18"' },
            { expr: 'marks >= 40 && age >= 18', note: 'AND: both must be true' },
            { expr: 'marks > 90 || age < 20', note: 'OR: one is enough' },
            { expr: '!(age >= 18)', note: 'NOT: flips the answer' },
          ]}
        />
      </Section>

      <Section eyebrow="Build your own" title="Condition builder">
        <p>Build a condition from parts. You'll see the C code, the English meaning, how C works it out, and whether the if block would run.</p>
        <TryIt title="Build and test a condition" hint="Try: age >= 18 && marks >= 40. Then switch && to ||.">
          <ConditionBuilder />
        </TryIt>
      </Section>

      <Section eyebrow="Practice" title="English to C">
        <p>Most mistakes happen when turning an English rule into C. Pick the correct C condition for each rule.</p>
        <TryIt title="Translate the rule">
          <TranslateGame />
        </TryIt>
      </Section>

      <Section eyebrow="Step by step" title="How C checks a combined condition">
        <p>
          A student has <code>marks = 72</code>, <code>attendance = 68</code> and <code>feePaid = 1</code>. Watch C check each part, left to right, and stop early
          when the answer is already decided.
        </p>
        <TryIt title="Condition stepper" hint="Compare the first two: same parts, different order.">
          <ExprStepper
            id="combo-cond"
            env={COMBO_ENV}
            initial="marks >= 40 && attendance >= 75 && feePaid"
            presets={['marks >= 40 && attendance >= 75 && feePaid', 'attendance >= 75 && marks >= 40', 'marks >= 90 || attendance >= 60', '!(attendance >= 75)']}
          />
        </TryIt>
      </Section>

      <Section eyebrow="Zero and non-zero" title="Any number can be a condition">
        <ExprStepper id="truthy-cond" env={TRUTHY_ENV} initial="lives" presets={['lives', '!lives', 'lives != 0', 'coins', '!coins', 'lives && coins']} />
        <Callout kind="tip">
          <code>if (lives)</code> and <code>if (lives != 0)</code> mean the same. Beginners should use the full comparison until it feels natural.
        </Callout>
      </Section>

      <Section eyebrow="Watch out" title="Conditions that compile but are wrong">
        <p>
          <code>x</code> is 3. Each of these compiles without errors, but gives a surprising answer. Step through them.
        </p>
        <TryIt title="Trap detector" hint="All four look reasonable. Only two are correct.">
          <ExprStepper id="trap-cond" env={TRAP_ENV} initial="x == 1 || 2" presets={['x == 1 || 2', 'x == 1 || x == 2', '1 < x < 2', 'x = 0']} />
        </TryIt>
        <Callout kind="mistake">
          <code>x == 1 || 2</code> is always true, <code>1 &lt; x &lt; 2</code> doesn't check a range, and <code>x = 0</code> changes x. Write each comparison
          in full: <code>x == 1 || x == 2</code>, <code>x &gt; 1 &amp;&amp; x &lt; 2</code>, <code>x == 0</code>.
        </Callout>
      </Section>

      <Section eyebrow="See it in a real program" title="A complete C program">
        <p>
          The leap-year rule is a famous combined condition: divisible by 4 but not by 100, <b>or</b> divisible by 400. Try each year and watch the
          condition line.
        </p>
        <ProgramRunner
          id="writing-conditions"
          file="leap.c"
          goal="Check if a year is a leap year with && and ||."
          lines={PROGRAM}
          input={'2024\n'}
          inputPresets={[
            { label: '2024', value: '2024\n' },
            { label: '1900', value: '1900\n' },
            { label: '2000', value: '2000\n' },
            { label: '2023', value: '2023\n' },
          ]}
        />
      </Section>

      <Section eyebrow="Guided practice" title="Complete the program">
        <FillBlanks
          id="writing-conditions"
          task={<>A shop gives a discount if the bill is ₹500 or more, OR if the customer is a member. Here the bill is 300 but the customer is a member.</>}
          lines={[
            ['int bill = 300, isMember = 1;'],
            [
              'if (bill ',
              { id: 'c1', options: ['>=', '=>', '>', '='], answer: '>=', hint: '"500 or more" includes 500: >=' },
              ' 500 ',
              { id: 'c2', options: ['||', '&&', '|', 'or'], answer: '||', hint: 'Either rule is enough: ||' },
              ' isMember ',
              { id: 'c3', options: ['==', '=', '!=', '>='], answer: '==', hint: 'Ask "is it equal to 1?": ==' },
              ' 1) {',
            ],
            ['    printf("Discount!\\n");'],
            ['}'],
          ]}
          output={'Discount!\n'}
        />
      </Section>

      <Section eyebrow="Think like the computer" title="Predict the output">
        <PredictOutput id="writing-conditions" levels={PREDICT} />
      </Section>

      <Section eyebrow="Debugging" title="Bug hunt">
        <BugHunt id="writing-conditions" bugs={BUGS} />
      </Section>

      <Section eyebrow="Remember it" title="Flashcards">
        <FlashCards id="writing-conditions" cards={FLASH} />
      </Section>

      <Section eyebrow="Revise in 30 seconds" title="Cheat sheet and common doubts">
        <CheatSheet
          title="Writing conditions"
          rows={[
            { left: <code>a &gt;= b</code>, right: 'Compare: gives 1 or 0' },
            { left: <code>a == b</code>, right: 'Equal (two =). One = stores!' },
            { left: <code>A &amp;&amp; B</code>, right: 'Both must be true' },
            { left: <code>A || B</code>, right: 'At least one true' },
            { left: <code>!A</code>, right: 'Flip true/false' },
            { left: <code>x &gt;= 1 &amp;&amp; x &lt;= 7</code>, right: 'Range check (never 1 <= x <= 7)' },
            { left: <code>if (x)</code>, right: 'True when x is non-zero' },
          ]}
          trick={
            <>
              <b>Say it in English, then translate word by word.</b> "and" → <code>&amp;&amp;</code>, "or" → <code>||</code>, "not" → <code>!</code>, "is" →{' '}
              <code>==</code>. Repeat the variable on each side.
            </>
          }
        />
        <Doubts
          items={[
            { q: 'Can I use brackets inside a condition?', a: <p>Yes, and you should whenever you mix && and ||: <code>(a &amp;&amp; b) || c</code>.</p> },
            { q: 'Which is checked first in a && b || c?', a: <p>&& before ||. So it is (a && b) || c. Add brackets to make it clear.</p> },
            { q: 'Can I compare text with ==?', a: <p>No. For whole strings you need <code>strcmp</code> (later). Single characters are fine: <code>ch == 'y'</code>.</p> },
            { q: 'Can I compare decimals with ==?', a: <p>Avoid it: 0.1 + 0.2 == 0.3 is false because decimals are approximate. Compare with a small tolerance instead.</p> },
          ]}
        />
      </Section>

      <Quiz
        onComplete={complete}
        questions={[
          { q: 'Which is the correct C for "x is between 10 and 20 (inclusive)"?', options: ['10 <= x <= 20', 'x >= 10 && x <= 20', 'x >= 10 || x <= 20', 'x > 10 && < 20'], answer: 1, explain: 'Two full comparisons joined with &&.' },
          { q: 'When is if (count) true?', options: ['Only when count is 1', 'When count is non-zero', 'When count is 0', 'Never'], answer: 1, explain: 'Any non-zero value is true.' },
          { q: 'x is 5. What is x == 1 || 2?', options: ['0', '1', '2', 'Error'], answer: 1, explain: 'x == 1 is 0, but 2 is non-zero, so || gives 1.' },
          { q: 'Which operator joins two conditions that must BOTH be true?', options: ['||', '!', '&&', '=='], answer: 2, explain: '&& is AND.' },
        ]}
      />
    </>
  );
}
