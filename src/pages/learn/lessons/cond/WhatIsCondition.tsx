import { useMemo, useState } from 'react';
import { Play } from 'lucide-react';
import { Callout, Quiz, Section, TryIt } from '@/components/learn/LessonKit';
import { RainScene, AtmScene } from '@/components/learn/CondScenes';
import { CheatSheet, Doubts, FillBlanks, Formula, MemBox, StoryMode, type StoryPanel } from '@/components/learn/EasyKit';
import { BugHunt, FlashCards, PredictOutput, type Bug, type Flashcard, type PredictLevel } from '@/components/learn/ExtraKit';
import { DecisionFlow } from '@/components/learn/CondKit';
import { ProgramRunner } from '@/components/learn/ProgramRunner';
import { CodeBlock } from '@/components/ui/CodeBlock';
import { useProgress } from '@/lib/progress';
import { shuffle } from '@/lib/utils';
import type { LessonContentProps } from '../../LessonPage';

const STORY: StoryPanel[] = [
  {
    mood: 'talk',
    title: 'You make decisions all day',
    text: (
      <>
        "<b>If</b> it's raining, I take an umbrella. <b>Otherwise</b>, I wear sunglasses." You check something, then choose what to do. That's a{' '}
        <b>decision</b>.
      </>
    ),
    visual: <div className="mini-code">{'Is it raining?\n  yes → take umbrella\n  no  → wear sunglasses'}</div>,
  },
  {
    mood: 'think',
    title: 'A condition is a yes/no question',
    text: (
      <>
        The thing you check ("is it raining?") is called a <b>condition</b>. It can only be answered <b>yes</b> or <b>no</b>. In C, yes is <b>1 (true)</b>{' '}
        and no is <b>0 (false)</b>.
      </>
    ),
    visual: (
      <>
        <MemBox type="question" value="raining?" />
        <span className="arrow-big">→</span>
        <MemBox type="answer" value="1 or 0" />
      </>
    ),
  },
  {
    mood: 'work',
    title: 'Programs need decisions too',
    text: (
      <>
        An ATM asks: "is the balance enough?" If yes, it gives cash. If no, it shows "Insufficient balance". Without conditions, a program could never
        choose.
      </>
    ),
    visual: <div className="mini-code">{'balance >= amount ?\n  yes → give cash\n  no  → "Insufficient balance"'}</div>,
  },
  {
    mood: 'talk',
    title: 'The program path splits',
    text: (
      <>
        Until now, every line ran from top to bottom. With a condition, the program reaches a <b>junction</b> and takes <b>one</b> road. The other road is
        skipped completely.
      </>
    ),
    visual: <div className="mini-code">{'        ┌── yes → this code\ncheck ──┤\n        └── no  → that code\n            ↓\n      program continues'}</div>,
  },
  {
    mood: 'happy',
    title: 'In C, you write it with if',
    text: (
      <>
        <b>if</b> is the C word for a decision. The condition goes inside <b>( )</b>, and the code to run when it's true goes inside <b>{'{ }'}</b>.
      </>
    ),
    visual: <div className="mini-code">{'if (raining == 1) {\n    printf("Take umbrella");\n}'}</div>,
  },
  {
    mood: 'work',
    title: 'Try it: rain or sun?',
    text: (
      <>
        Flip the switch. When <b>raining is 1</b>, the condition is TRUE and the if block runs: umbrella. When it is <b>0</b>, it is FALSE and the else block
        runs: sunglasses.
      </>
    ),
    visual: <RainScene />,
  },
  {
    mood: 'think',
    title: 'Try it: what happens at the ATM?',
    text: (
      <>
        Move the amount. If <b>balance &gt;= amount</b> is TRUE, the cash comes out. If it is FALSE, that block is skipped and you only see a message.
      </>
    ),
    visual: <AtmScene />,
  },
  {
    mood: 'celebrate',
    title: 'Every app is full of conditions',
    text: <>Wrong password? Game over? Free delivery? Night mode? All of these are conditions. After this module, you can write them all.</>,
  },
];

const DECISIONS = [
  { life: 'Take an umbrella', q: 'Is it raining?', c: 'raining == 1' },
  { life: 'Enter the exam hall', q: 'Is attendance at least 75%?', c: 'attendance >= 75' },
  { life: 'Unlock the phone', q: 'Is the PIN correct?', c: 'pin == 4321' },
  { life: 'Free delivery', q: 'Is the bill ₹199 or more?', c: 'bill >= 199' },
  { life: 'Switch on dark mode', q: 'Is it 7 PM or later?', c: 'hour >= 19' },
  { life: 'Game over', q: 'Are the lives finished?', c: 'lives == 0' },
];

function RainFlow() {
  const { award } = useProgress();
  const [raining, setRaining] = useState(true);
  const [run, setRun] = useState(0);
  return (
    <div className="flow-panel">
      <RainScene
        value={raining}
        onToggle={(v) => {
          setRaining(v);
          setRun((r) => r + 1);
          award('rain-flow', 10, 'Made a decision');
        }}
      />
      <div className="row" style={{ justifyContent: 'center' }}>
        <button className="btn btn-secondary btn-sm" onClick={() => setRun((r) => r + 1)}>
          <Play /> Play the flowchart again
        </button>
      </div>
      <div className="compare-2" style={{ alignItems: 'center' }}>
        <DecisionFlow question="raining == 1 ?" yesText="Take umbrella" noText="Wear sunglasses" answer={raining} runKey={run} />
        <CodeBlock
          lang="c"
          lines={['if (raining == 1) {', '    printf("Take umbrella");', '} else {', '    printf("Wear sunglasses");', '}']}
          active={raining ? [0, 1] : [2, 3]}
          skipped={raining ? [2, 3] : [1]}
        />
      </div>
    </div>
  );
}

function AtmFlow() {
  const { award } = useProgress();
  const [balance, setBalance] = useState(5000);
  const [amount, setAmount] = useState(2000);
  const [run, setRun] = useState(0);
  const ok = balance >= amount;
  const touch = () => {
    setRun((r) => r + 1);
    award('atm-flow', 10, 'Ran the ATM decision');
  };
  return (
    <div className="flow-panel">
      <div className="row" style={{ gap: 24 }}>
        <label className="field" style={{ minWidth: 180 }}>
          balance = ₹{balance}
          <input className="range" id="atm-balance" type="range" min={0} max={10000} step={500} value={balance} onChange={(e) => { setBalance(Number(e.target.value)); touch(); }} />
        </label>
        <label className="field" style={{ minWidth: 180 }}>
          amount = ₹{amount}
          <input className="range" id="atm-amount" type="range" min={500} max={10000} step={500} value={amount} onChange={(e) => { setAmount(Number(e.target.value)); touch(); }} />
        </label>
      </div>
      <DecisionFlow question="balance >= amount ?" yesText="Give ₹ cash" noText="Insufficient balance" answer={ok} runKey={run} />
      <div className="text-sm" style={{ textAlign: 'center' }}>
        {balance} &gt;= {amount} is <b>{ok ? '1 (true)' : '0 (false)'}</b>, so the ball goes down the <b>{ok ? 'YES' : 'NO'}</b> path.
      </div>
    </div>
  );
}

const CANDIDATES = [
  { t: 'Is the traffic light red?', yes: true },
  { t: 'printf("Hello");', yes: false },
  { t: 'marks >= 40', yes: true },
  { t: 'x = 5', yes: false },
  { t: 'age == 18', yes: true },
  { t: 'total = a + b', yes: false },
  { t: 'lives != 0', yes: true },
];

function IsCondition() {
  const { award } = useProgress();
  const items = useMemo(() => shuffle(CANDIDATES), []);
  const [ans, setAns] = useState<Record<string, boolean>>({});
  const pick = (t: string, v: boolean) => {
    const n = { ...ans, [t]: v };
    setAns(n);
    if (items.every((i) => n[i.t] === i.yes)) award('is-condition', 10, 'Spotted every condition');
  };
  return (
    <div className="sort-game">
      {items.map((i) => {
        const a = ans[i.t];
        const st = a === undefined ? '' : a === i.yes ? 'right' : 'wrong';
        return (
          <div key={`${i.t}-${a}`} className={`sort-item ${st} ${st === 'wrong' ? 'anim-shake' : ''}`}>
            <code style={{ background: 'transparent', border: 0, fontSize: 'var(--text-md)' }}>{i.t}</code>
            <div className="seg">
              <button className={a === true ? 'on' : ''} onClick={() => pick(i.t, true)}>
                Condition
              </button>
              <button className={a === false ? 'on' : ''} onClick={() => pick(i.t, false)}>
                Not a condition
              </button>
            </div>
            {st && (
              <div className="why text-sm">
                {i.yes
                  ? 'Yes: it can only be answered yes (1) or no (0).'
                  : i.t.includes('=') && !i.t.includes('==')
                    ? 'No: a single = stores a value. It is an instruction, not a question.'
                    : 'No: this is an action, not a yes/no question.'}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

const PROGRAM = [
  '#include <stdio.h>',
  '',
  'int main() {',
  '    int balance = 5000, amount;',
  '    printf("Enter amount: ");',
  '    scanf("%d", &amount);',
  '    if (balance >= amount) {',
  '        balance -= amount;',
  '        printf("Take your cash. Balance: %d\\n", balance);',
  '    } else {',
  '        printf("Insufficient balance\\n");',
  '    }',
  '    printf("Thank you!\\n");',
  '    return 0;',
  '}',
];

const PREDICT: PredictLevel[] = [
  { code: ['int raining = 1;', 'if (raining == 1)', '    printf("Umbrella\\n");'], output: 'Umbrella\n', explain: 'raining == 1 is true, so the printf runs.' },
  { code: ['int raining = 0;', 'if (raining == 1)', '    printf("Umbrella\\n");', 'printf("Bye\\n");'], output: 'Bye\n', explain: 'The condition is false, so only the line after the if runs.' },
  { code: ['int marks = 35;', 'if (marks >= 40)', '    printf("Pass\\n");', 'else', '    printf("Fail\\n");'], output: 'Fail\n', explain: '35 >= 40 is false, so the else part runs.' },
  { code: ['int hour = 20;', 'if (hour >= 19)', '    printf("Dark mode\\n");'], output: 'Dark mode\n', explain: '20 >= 19 is true.' },
  { code: ['int lives = 0;', 'if (lives == 0)', '    printf("Game over\\n");', 'printf("Score saved\\n");'], output: 'Game over\nScore saved\n', explain: 'The if runs, then the program continues with the next line as usual.' },
];

const BUGS: Bug[] = [
  {
    code: ['if marks >= 40', '    printf("Pass");'],
    options: ['The condition must be inside ( )', 'Missing else', 'Use = instead of >=', 'printf needs &'],
    answer: 0,
    fix: ['if (marks >= 40)', '    printf("Pass");'],
    explain: 'In C the condition always goes inside round brackets: if ( condition ).',
  },
  {
    code: ['If (age >= 18)', '    printf("Can vote");'],
    options: ['if must be lowercase', 'Missing semicolon after )', 'Use => ', 'Use [ ] instead of ( )'],
    answer: 0,
    fix: ['if (age >= 18)', '    printf("Can vote");'],
    explain: 'C keywords are lowercase. If with a capital I is not the keyword if.',
  },
  {
    code: ['int pin = 1234;', 'if (pin = 4321)', '    printf("Unlocked");'],
    question: 'The phone unlocks with any PIN. Why?',
    options: ['= stores 4321 in pin (true); compare with ==', 'pin must be char', 'Missing else', '4321 is too big'],
    answer: 0,
    fix: ['int pin = 1234;', 'if (pin == 4321)', '    printf("Unlocked");'],
    explain: 'pin = 4321 changes pin and gives 4321, which is non-zero, so always true. A condition needs ==.',
  },
];

const FLASH: Flashcard[] = [
  { front: 'What is a condition?', back: 'A yes/no question the program checks, like marks >= 40' },
  { front: 'In C, what does a condition give?', back: '1 for true (yes), 0 for false (no)' },
  { front: 'Which C keyword makes a decision?', back: <code>if</code> },
  { front: 'Where does the condition go?', back: <>Inside round brackets: <code>if (condition)</code></> },
  { front: 'What happens to the code of the path not taken?', back: 'It is skipped completely' },
  { front: 'After the if finishes, what runs?', back: 'The next line after the if, as normal' },
  { front: <>Is <code>x = 5</code> a condition?</>, back: 'No. It stores a value. x == 5 is a condition.' },
  { front: 'Name 3 real-life conditions in apps', back: 'Correct password? Enough balance? Lives left?' },
];

export function WhatIsCondition({ complete }: LessonContentProps) {
  return (
    <>
      <Section eyebrow="Start here" title="The easy version first">
        <StoryMode id="what-is-condition" panels={STORY} />
        <Formula
          label="The pattern"
          code="if (condition) { code that runs only when it is true }"
          parts={[
            { text: 'if', explain: 'the decision word', color: '#7cb7ff' },
            { text: '(condition)', explain: 'a yes/no question → 1 or 0', color: '#ffd98f' },
            { text: '{ }', explain: 'what to do when the answer is yes', color: '#8fe3b4' },
          ]}
        />
      </Section>

      <Section eyebrow="Real life" title="Decisions you make every day">
        <p>Each everyday decision has a yes/no question behind it. Here is how each one looks as a C condition.</p>
        <div className="decide-grid">
          {DECISIONS.map((d, i) => (
            <div className="decide-card anim-fade-up" key={d.life} style={{ animationDelay: `${i * 80}ms` }}>
              <span className="muted">To decide: {d.life}</span>
              <span className="q">{d.q}</span>
              <code>{d.c}</code>
            </div>
          ))}
        </div>
      </Section>

      <Section eyebrow="See it happen" title="The program chooses a path">
        <p>Flip the switch and watch the ball. The condition is checked once, and the program goes down only one road. The other road is skipped.</p>
        <TryIt title="Umbrella or sunglasses?" hint="Flip raining between 1 and 0. Watch Bit, the ball and the code.">
          <RainFlow />
        </TryIt>
        <Callout kind="remember">
          A condition only decides <b>which</b> code runs. After the chosen block finishes, both roads join again and the program carries on with the next line.
        </Callout>
      </Section>

      <Section eyebrow="Real life" title="The ATM decision">
        <p>Move the balance and the amount. The ATM checks one condition every time you withdraw money.</p>
        <TryIt title="ATM flowchart" hint="Make the amount bigger than the balance.">
          <AtmFlow />
        </TryIt>
      </Section>

      <Section eyebrow="Practice" title="Is it a condition?">
        <p>A condition must be a question that gives yes or no. Decide for each one.</p>
        <TryIt title="Condition or not?">
          <IsCondition />
        </TryIt>
      </Section>

      <Section eyebrow="See it in a real program" title="A complete C program">
        <p>
          An ATM program. Run it, then press <b>Withdraw 8000</b> and run it again. Watch which lines are skipped (crossed out) each time.
        </p>
        <ProgramRunner
          id="what-is-condition"
          file="atm.c"
          goal="Give cash only if the balance is enough."
          lines={PROGRAM}
          input={'2000\n'}
          inputPresets={[
            { label: 'Withdraw 2000', value: '2000\n' },
            { label: 'Withdraw 8000', value: '8000\n' },
            { label: 'Withdraw 5000', value: '5000\n' },
          ]}
        />
      </Section>

      <Section eyebrow="Guided practice" title="Complete the program">
        <FillBlanks
          id="what-is-condition"
          task={<>Print "You can vote" only if age is 18 or more. Age is 19, so it should print.</>}
          lines={[
            ['int age = 19;'],
            [{ id: 'w1', options: ['if', 'If', 'when', 'check'], answer: 'if', hint: 'The C keyword is all lowercase: if' }, ' (age ', { id: 'w2', options: ['>=', '=', '=>', '>'], answer: '>=', hint: '"18 or more" includes 18: >=' }, ' 18) {'],
            ['    printf("You can vote\\n");'],
            ['}'],
          ]}
          output={'You can vote\n'}
        />
      </Section>

      <Section eyebrow="Think like the computer" title="Predict the output">
        <PredictOutput id="what-is-condition" levels={PREDICT} />
      </Section>

      <Section eyebrow="Debugging" title="Bug hunt">
        <BugHunt id="what-is-condition" bugs={BUGS} />
      </Section>

      <Section eyebrow="Remember it" title="Flashcards">
        <FlashCards id="what-is-condition" cards={FLASH} />
      </Section>

      <Section eyebrow="Revise in 30 seconds" title="Cheat sheet and common doubts">
        <CheatSheet
          title="Conditions in one look"
          rows={[
            { left: 'Condition', right: 'A yes/no question, like marks >= 40' },
            { left: 'True', right: '1 (any non-zero value)' },
            { left: 'False', right: '0' },
            { left: <code>if (cond)</code>, right: 'Runs its block only when cond is true' },
            { left: 'Path not taken', right: 'Skipped completely' },
            { left: 'After the if', right: 'The program continues with the next line' },
          ]}
          trick={
            <>
              <b>Question in ( ), answer in {'{ }'}</b>. The ( ) asks, the {'{ }'} acts.
            </>
          }
        />
        <Doubts
          items={[
            { q: 'Does an if run more than once?', a: <p>No. It checks the condition once and runs its block at most once. Repeating is what loops do (Module 4).</p> },
            { q: 'Can a condition be just a variable, like if (x)?', a: <p>Yes. It is true when x is non-zero and false when x is 0.</p> },
            { q: 'What if I need "otherwise"?', a: <p>Use <code>else</code>. You'll learn it in the if-else lesson.</p> },
            { q: 'Is there a "then" keyword like in some languages?', a: <p>No. In C you just write the block right after the ( ).</p> },
          ]}
        />
      </Section>

      <Quiz
        onComplete={complete}
        questions={[
          { q: 'What is a condition?', options: ['Any line of code', 'A yes/no question the program checks', 'A variable', 'A loop'], answer: 1, explain: 'A condition is answered with 1 (yes) or 0 (no).' },
          { q: 'What value does C use for "false"?', options: ['-1', '0', '1', 'false is not allowed'], answer: 1, explain: '0 is false; any non-zero value is true.' },
          { q: 'Which is a correct condition in C?', options: ['if marks > 40', 'if (marks > 40)', 'IF (marks > 40)', 'if [marks > 40]'], answer: 1, explain: 'Lowercase if with the condition inside ( ).' },
          { q: 'The condition is false and there is no else. What happens?', options: ['Error', 'The program stops', 'The block is skipped and the program continues', 'The block runs anyway'], answer: 2, explain: 'Nothing inside the if runs; the program continues after it.' },
        ]}
      />
    </>
  );
}
