import { useMemo, useState } from 'react';
import { Callout, Quiz, Section, TryIt } from '@/components/learn/LessonKit';
import { LiftScene, TicketScene } from '@/components/learn/CondScenes';
import { CheatSheet, Doubts, FillBlanks, Formula, StoryMode, type StoryPanel } from '@/components/learn/EasyKit';
import { BugHunt, FlashCards, PredictOutput, type Bug, type Flashcard, type PredictLevel } from '@/components/learn/ExtraKit';
import { SwitchMachine } from '@/components/learn/CondKit';
import { ExprStepper } from '@/components/learn/OpKit';
import { ProgramRunner } from '@/components/learn/ProgramRunner';
import { mk, type Env } from '@/lib/cexpr';
import { useProgress } from '@/lib/progress';
import { shuffle } from '@/lib/utils';
import type { LessonContentProps } from '../../LessonPage';

const TERNARY_ENV: Env = { a: mk('int', 12), b: mk('int', 30), marks: mk('int', 55), max: mk('int', 0) };

const STORY: StoryPanel[] = [
  {
    mood: 'talk',
    title: 'One value, many fixed choices',
    text: (
      <>
        In a lift you press <b>1, 2, 3 or 4</b>. At a canteen counter you say item <b>number 2</b>. When one value picks one of many <b>fixed</b> choices,{' '}
        <b>switch</b> is the neatest way to write it.
      </>
    ),
  },
  {
    mood: 'work',
    title: 'switch jumps straight to the match',
    text: (
      <>
        An else-if ladder asks question after question. A switch looks at the value once and <b>jumps directly</b> to the matching <b>case</b>, like pressing a
        lift button.
      </>
    ),
    visual: <div className="mini-code">{'switch (choice) {\n    case 1: …   ← jump here if choice is 1\n    case 2: …   ← jump here if choice is 2\n}'}</div>,
  },
  {
    mood: 'think',
    title: 'Cases are fixed values',
    text: (
      <>
        Each <b>case</b> must be a fixed whole number or a character, like <b>case 3:</b> or <b>case 'y':</b>. No ranges (like marks &gt;= 40), no variables,
        no decimals, no text.
      </>
    ),
  },
  {
    mood: 'sad',
    title: 'Forget break and it keeps going',
    text: (
      <>
        After a case runs, I keep running the <b>next cases too</b>, until I meet a <b>break</b>. That's called <b>fall-through</b>. Almost every case needs a
        break at the end.
      </>
    ),
    visual: <div className="mini-code">{'case 1: printf("Tea");\n        break;   ← stop here!\ncase 2: printf("Coffee");'}</div>,
  },
  {
    mood: 'happy',
    title: 'default catches everything else',
    text: (
      <>
        If no case matches, I jump to <b>default</b>. It's like the final else: perfect for "Invalid choice".
      </>
    ),
  },
  {
    mood: 'work',
    title: 'Try it: ride the switch lift',
    text: (
      <>
        Press a floor. The switch jumps <b>straight</b> to that case and break stops the lift there. Press 9: there is no case 9, so default runs.
      </>
    ),
    visual: <LiftScene />,
  },
  {
    mood: 'happy',
    title: 'Try it: ?: picks the ticket price',
    text: (
      <>
        Children under 12 pay ₹50, everyone else ₹100: <b>price = (age &lt; 12) ? 50 : 100;</b> Slide the age across 12.
      </>
    ),
    visual: <TicketScene />,
  },
  {
    mood: 'celebrate',
    title: 'Bonus: ?: for a quick choice',
    text: (
      <>
        When you only need to <b>pick a value</b>, use the ternary operator: <b>max = (a &gt; b) ? a : b;</b>. Read it as "is a &gt; b? if yes a, otherwise b".
      </>
    ),
  },
];

const CASES: { t: string; ok: boolean; why: string }[] = [
  { t: 'case 5:', ok: true, why: 'A fixed whole number: allowed.' },
  { t: "case 'A':", ok: true, why: 'A character is stored as a number: allowed.' },
  { t: 'case 2 + 3:', ok: true, why: 'A constant expression (always 5): allowed.' },
  { t: 'case x:', ok: false, why: 'x is a variable. Case labels must be fixed when the program is compiled.' },
  { t: 'case 1.5:', ok: false, why: 'Decimals are not allowed. Only int or char values.' },
  { t: 'case marks >= 40:', ok: false, why: 'switch cannot check ranges or conditions. Use an if-else ladder for that.' },
  { t: 'case "yes":', ok: false, why: 'Text (strings) is not allowed. Single characters like \'y\' are fine.' },
];

function CaseRules() {
  const { award } = useProgress();
  const items = useMemo(() => shuffle(CASES), []);
  const [ans, setAns] = useState<Record<string, boolean>>({});
  const pick = (t: string, v: boolean) => {
    const n = { ...ans, [t]: v };
    setAns(n);
    if (items.every((i) => n[i.t] === i.ok)) award('case-rules', 10, 'Knew every case rule');
  };
  return (
    <div className="sort-game">
      {items.map((i) => {
        const a = ans[i.t];
        const st = a === undefined ? '' : a === i.ok ? 'right' : 'wrong';
        return (
          <div key={`${i.t}-${a}`} className={`sort-item ${st} ${st === 'wrong' ? 'anim-shake' : ''}`}>
            <code style={{ background: 'transparent', border: 0, fontSize: 'var(--text-md)' }}>{i.t}</code>
            <div className="seg">
              <button className={a === true ? 'on' : ''} onClick={() => pick(i.t, true)}>
                Allowed
              </button>
              <button className={a === false ? 'on' : ''} onClick={() => pick(i.t, false)}>
                Not allowed
              </button>
            </div>
            {st && <div className="why text-sm">{i.why}</div>}
          </div>
        );
      })}
    </div>
  );
}

const CALC = [
  '#include <stdio.h>',
  '',
  'int main() {',
  '    int a = 12, b = 4;',
  '    char op;',
  '    printf("Operator (+ - * /): ");',
  '    scanf(" %c", &op);',
  '    switch (op) {',
  "        case '+':",
  '            printf("%d\\n", a + b);',
  '            break;',
  "        case '-':",
  '            printf("%d\\n", a - b);',
  '            break;',
  "        case '*':",
  '            printf("%d\\n", a * b);',
  '            break;',
  "        case '/':",
  '            printf("%d\\n", a / b);',
  '            break;',
  '        default:',
  '            printf("Unknown operator\\n");',
  '    }',
  '    return 0;',
  '}',
];

const VOWEL = [
  '#include <stdio.h>',
  '',
  'int main() {',
  '    char ch;',
  '    scanf(" %c", &ch);',
  '    switch (ch) {',
  "        case 'a':",
  "        case 'e':",
  "        case 'i':",
  "        case 'o':",
  "        case 'u':",
  '            printf("Vowel\\n");',
  '            break;',
  '        default:',
  '            printf("Consonant\\n");',
  '    }',
  '    return 0;',
  '}',
];

const PROGRAM = [
  '#include <stdio.h>',
  '',
  'int main() {',
  '    int day;',
  '    printf("Day number (1-7): ");',
  '    scanf("%d", &day);',
  '    switch (day) {',
  '        case 1: printf("Monday\\n"); break;',
  '        case 2: printf("Tuesday\\n"); break;',
  '        case 3: printf("Wednesday\\n"); break;',
  '        case 4: printf("Thursday\\n"); break;',
  '        case 5: printf("Friday\\n"); break;',
  '        case 6: printf("Saturday\\n"); break;',
  '        case 7: printf("Sunday\\n"); break;',
  '        default: printf("Invalid day\\n");',
  '    }',
  '    return 0;',
  '}',
];

const PREDICT: PredictLevel[] = [
  { code: ['int c = 2;', 'switch (c) {', '    case 1: printf("Tea\\n"); break;', '    case 2: printf("Coffee\\n"); break;', '    default: printf("None\\n");', '}'], output: 'Coffee\n', explain: 'switch jumps to case 2, prints Coffee, and break stops it.' },
  { code: ['int c = 1;', 'switch (c) {', '    case 1: printf("Tea\\n");', '    case 2: printf("Coffee\\n"); break;', '}'], output: 'Tea\nCoffee\n', explain: 'No break after case 1, so it falls through into case 2.' },
  { code: ['int c = 9;', 'switch (c) {', '    case 1: printf("Tea\\n"); break;', '    default: printf("Invalid\\n");', '}'], output: 'Invalid\n', explain: 'No case 9, so default runs.' },
  { code: ['int c = 9;', 'switch (c) {', '    case 1: printf("Tea\\n"); break;', '}', 'printf("Bye\\n");'], output: 'Bye\n', explain: 'No match and no default: nothing in the switch runs.' },
  { code: ["char g = 'B';", 'switch (g) {', "    case 'A': printf(\"Top\\n\"); break;", "    case 'B':", "    case 'C': printf(\"Good\\n\"); break;", '}'], output: 'Good\n', explain: "case 'B' is empty and falls through to case 'C' on purpose." },
  { code: ['int a = 7, b = 3;', 'int m = a > b ? a : b;', 'printf("%d\\n", m);'], output: '7\n', explain: 'a > b is true, so ?: picks a.' },
  { code: ['int marks = 35;', 'printf("%s\\n", marks >= 40 ? "Pass" : "Fail");'], output: 'Fail\n', explain: 'The condition is false, so ?: picks "Fail".' },
];

const BUGS: Bug[] = [
  {
    code: ['switch (choice) {', '    case 1: printf("Tea");', '    case 2: printf("Coffee");', '}'],
    question: 'Choosing 1 prints "TeaCoffee". Why?',
    options: ['Missing break after each case', 'Missing default', 'Use if instead', 'choice must be char'],
    answer: 0,
    fix: ['switch (choice) {', '    case 1: printf("Tea"); break;', '    case 2: printf("Coffee"); break;', '}'],
    explain: 'Without break, execution falls through into the next case.',
  },
  {
    code: ['switch (marks) {', '    case marks >= 40: printf("Pass"); break;', '}'],
    options: ['switch cannot check ranges; use if-else', 'Use == instead', 'Missing default', 'marks must be char'],
    answer: 0,
    fix: ['if (marks >= 40)', '    printf("Pass");'],
    explain: 'Cases must be fixed values. Ranges and conditions need an if-else ladder.',
  },
  {
    code: ['switch (price) {', '    case 9.99: printf("cheap"); break;', '}'],
    options: ['switch and case only work with int/char, not decimals', 'Missing break', 'Use 9,99', 'Missing default'],
    answer: 0,
    fix: ['if (price < 10.0)', '    printf("cheap");'],
    explain: 'switch needs a whole number or a character.',
  },
  {
    code: ['switch (day) {', '    case 1; printf("Mon"); break;', '}'],
    options: ['A case label ends with : not ;', 'Missing default', 'Use case(1)', 'day must be char'],
    answer: 0,
    fix: ['switch (day) {', '    case 1: printf("Mon"); break;', '}'],
    explain: 'case 1: uses a colon.',
  },
  {
    code: ['int x = 2;', 'switch (x) {', '    case x: printf("two"); break;', '}'],
    options: ['A case label cannot be a variable', 'Missing default', 'Use x == 2', 'Missing ;'],
    answer: 0,
    fix: ['int x = 2;', 'switch (x) {', '    case 2: printf("two"); break;', '}'],
    explain: 'Case labels must be constants the compiler knows in advance.',
  },
];

const FLASH: Flashcard[] = [
  { front: 'When is switch a good choice?', back: 'One int/char value picks one of many fixed choices' },
  { front: 'What does break do in a switch?', back: 'Stops and jumps out of the switch' },
  { front: 'What happens without break?', back: 'Fall-through: the next cases run too' },
  { front: 'When does default run?', back: 'When no case matches' },
  { front: 'Can a case be a range like marks >= 40?', back: 'No. Use if-else for ranges' },
  { front: 'Which types can switch use?', back: 'int and char (whole-number types). No float, no strings' },
  { front: <>What does <code>a &gt; b ? a : b</code> give?</>, back: 'The larger of a and b' },
  { front: 'How do you match several cases with one block?', back: "Stack the labels: case 'a': case 'e': … then the code" },
];

export function SwitchCase({ complete }: LessonContentProps) {
  return (
    <>
      <Section eyebrow="Start here" title="The easy version first">
        <StoryMode id="switch-case" panels={STORY} />
        <Formula
          label="The pattern"
          code="switch (value) { case 1: …; break; case 2: …; break; default: …; }"
          parts={[
            { text: 'switch (value)', explain: 'int or char to look at', color: '#7cb7ff' },
            { text: 'case 1:', explain: 'a fixed value to match', color: '#ffd98f' },
            { text: 'break;', explain: 'stop here', color: '#ff9e6b' },
            { text: 'default:', explain: 'no match', color: '#8fe3b4' },
          ]}
        />
      </Section>

      <Section eyebrow="See it happen" title="The canteen machine">
        <p>Press a number. The switch jumps straight to that case. Then switch to "Without break" and press 2.</p>
        <TryIt title="Switch machine" hint="Press 7 too: there is no case 7.">
          <SwitchMachine />
        </TryIt>
        <Callout kind="remember">
          An else-if ladder checks conditions one by one. A switch looks at the value once and jumps directly to the matching case, so long menus stay fast and
          neat.
        </Callout>
      </Section>

      <Section eyebrow="Rules" title="What can go after case?">
        <TryIt title="Allowed or not?" hint="Think: is it a fixed int or char?">
          <CaseRules />
        </TryIt>
        <div className="card table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Use switch when…</th>
                <th>Use if-else when…</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>One variable equals one of many fixed values</td>
                <td>You check ranges (marks &gt;= 75)</td>
              </tr>
              <tr>
                <td>Menu choices, day numbers, operators + − * /</td>
                <td>You combine conditions with &amp;&amp; or ||</td>
              </tr>
              <tr>
                <td>The value is an int or char</td>
                <td>The value is a float or text</td>
              </tr>
            </tbody>
          </table>
        </div>
      </Section>

      <Section eyebrow="Real program" title="A calculator with switch">
        <p>The user picks an operator, and the switch jumps to the right case. Try each operator, then "?".</p>
        <ProgramRunner
          id="calc-switch"
          file="calc.c"
          goal="Do + − * / on 12 and 4 depending on the chosen operator."
          lines={CALC}
          input={'*\n'}
          inputPresets={[
            { label: '+', value: '+\n' },
            { label: '-', value: '-\n' },
            { label: '*', value: '*\n' },
            { label: '/', value: '/\n' },
            { label: '?', value: '?\n' },
          ]}
        />
      </Section>

      <Section eyebrow="Fall-through on purpose" title="Many cases, one block">
        <p>
          Sometimes fall-through is useful. Stack several case labels together so they all share one block. Here all five vowels print "Vowel".
        </p>
        <ProgramRunner
          id="vowel-switch"
          file="vowel.c"
          goal="Say whether a letter is a vowel."
          lines={VOWEL}
          input={'e\n'}
          inputPresets={[
            { label: 'a', value: 'a\n' },
            { label: 'e', value: 'e\n' },
            { label: 'k', value: 'k\n' },
            { label: 'u', value: 'u\n' },
          ]}
        />
      </Section>

      <Section eyebrow="Bonus operator" title="?: picks one of two values">
        <p>
          The ternary operator is a tiny if-else that gives a <b>value</b>: <code>condition ? valueIfTrue : valueIfFalse</code>. Here a = 12, b = 30, marks =
          55.
        </p>
        <TryIt title="Ternary stepper" hint="Try the max example, then change it to a < b.">
          <ExprStepper
            id="ternary"
            env={TERNARY_ENV}
            initial="max = a > b ? a : b"
            presets={['max = a > b ? a : b', 'a < b ? a : b', 'marks >= 40 ? 1 : 0', 'marks % 2 == 0 ? 2 : 1']}
          />
        </TryIt>
        <Callout kind="tip">Use ?: only for short, simple choices. When each side does real work (several lines), write a normal if-else.</Callout>
      </Section>

      <Section eyebrow="See it in a real program" title="A complete C program">
        <p>Turn a day number into a name. Try a valid day and an invalid one.</p>
        <ProgramRunner
          id="switch-case"
          file="days.c"
          goal="Print the day name for a number 1 to 7."
          lines={PROGRAM}
          input={'3\n'}
          inputPresets={[
            { label: '1', value: '1\n' },
            { label: '3', value: '3\n' },
            { label: '7', value: '7\n' },
            { label: '9', value: '9\n' },
          ]}
        />
      </Section>

      <Section eyebrow="Guided practice" title="Complete the program">
        <FillBlanks
          id="switch-case"
          task={<>A canteen menu: 1 is Tea, 2 is Coffee, anything else is "Not on menu". The choice is 2.</>}
          lines={[
            ['int choice = 2;'],
            [{ id: 's1', options: ['switch', 'if', 'case', 'select'], answer: 'switch', hint: 'Start with switch (value).' }, ' (choice) {'],
            ['    case 1: printf("Tea\\n"); ', { id: 's2', options: ['break;', 'stop;', 'end;', 'exit;'], answer: 'break;', hint: 'Stop after this case: break;' }],
            ['    case 2: printf("Coffee\\n"); break;'],
            ['    ', { id: 's3', options: ['default:', 'else:', 'case:', 'other:'], answer: 'default:', hint: 'No match goes to default:' }, ' printf("Not on menu\\n");'],
            ['}'],
          ]}
          output={'Coffee\n'}
        />
      </Section>

      <Section eyebrow="Think like the computer" title="Predict the output">
        <PredictOutput id="switch-case" levels={PREDICT} />
      </Section>

      <Section eyebrow="Debugging" title="Bug hunt">
        <BugHunt id="switch-case" bugs={BUGS} />
      </Section>

      <Section eyebrow="Remember it" title="Flashcards">
        <FlashCards id="switch-case" cards={FLASH} />
      </Section>

      <Section eyebrow="Revise in 30 seconds" title="Cheat sheet and common doubts">
        <CheatSheet
          title="switch and ?:"
          rows={[
            { left: <code>switch (x)</code>, right: 'x must be int or char' },
            { left: <code>case 3:</code>, right: 'Fixed value + colon. No ranges, variables, decimals or strings' },
            { left: <code>break;</code>, right: 'Leave the switch. Forgetting it = fall-through' },
            { left: <code>default:</code>, right: 'Runs when no case matches (like the final else)' },
            { left: <code>case 'a': case 'e':</code>, right: 'Stacked labels share one block' },
            { left: <code>c ? x : y</code>, right: 'x if c is true, otherwise y' },
          ]}
          trick={
            <>
              <b>switch = lift buttons.</b> Press a floor (case), the lift goes straight there, and <b>break</b> is the door opening. No break = you ride on to the
              next floor!
            </>
          }
        />
        <Doubts
          items={[
            { q: 'Is default compulsory?', a: <p>No, but it's good practice to handle unexpected values like a wrong menu choice.</p> },
            { q: 'Does default have to be last?', a: <p>No, but put it last. It's easier to read, and the last case doesn't need a break.</p> },
            { q: 'Can I switch on a string?', a: <p>No. Only int and char. For strings you compare with strcmp in an if-else ladder.</p> },
            { q: 'Is switch faster than if-else?', a: <p>For many cases the compiler can make a switch jump directly, so it can be faster. Choose based on readability first.</p> },
          ]}
        />
      </Section>

      <Quiz
        onComplete={complete}
        questions={[
          { q: 'What does break do inside a switch?', options: ['Ends the program', 'Leaves the switch', 'Skips one case', 'Repeats the case'], answer: 1, explain: 'break jumps out of the switch.' },
          { q: 'choice = 1, and case 1 has no break before case 2. What runs?', options: ['Only case 1', 'case 1 and case 2', 'Only case 2', 'default'], answer: 1, explain: 'Fall-through: it keeps running into case 2 until a break.' },
          { q: 'Which can be a case label?', options: ['case x:', 'case 2.5:', "case 'Q':", 'case n > 3:'], answer: 2, explain: 'A fixed character is allowed.' },
          { q: 'What is 5 > 2 ? 10 : 20?', options: ['5', '10', '20', '1'], answer: 1, explain: 'The condition is true, so the value after ? is chosen.' },
        ]}
      />
    </>
  );
}
