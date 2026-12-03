import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Cpu, MemoryStick, Play, RotateCcw } from 'lucide-react';
import { Callout, Quiz, Section, TryIt } from '@/components/learn/LessonKit';
import { CheatSheet, Doubts, FillBlanks, Formula, MemBox, StoryMode, type StoryPanel } from '@/components/learn/EasyKit';
import { FlashCards, PredictOutput, type Flashcard, type PredictLevel } from '@/components/learn/ExtraKit';
import { ProgramRunner } from '@/components/learn/ProgramRunner';
import { Robot } from '@/components/learn/Robot';
import { fmtVal, mk, trace } from '@/lib/cexpr';
import { useProgress } from '@/lib/progress';
import { shuffle } from '@/lib/utils';
import type { LessonContentProps } from '../../LessonPage';

const STORY: StoryPanel[] = [
  {
    mood: 'talk',
    title: 'An operator is an action symbol',
    text: (
      <>
        On a calculator you press <b>+</b>, <b>−</b> or <b>×</b> to say what to do with the numbers. In C, those action symbols are called <b>operators</b>.
        They tell me what to do with values.
      </>
    ),
    visual: (
      <div className="anatomy">
        <button className="">
          5<small>value</small>
        </button>
        <button className="on">
          +<small>operator</small>
        </button>
        <button className="">
          3<small>value</small>
        </button>
      </div>
    ),
  },
  {
    mood: 'work',
    title: 'Operands are the values it works on',
    text: (
      <>
        The values on each side of an operator are called <b>operands</b>. They can be numbers, variables, or even other calculations. In{' '}
        <b>price * qty</b>, the operator is <b>*</b> and the operands are <b>price</b> and <b>qty</b>.
      </>
    ),
    visual: (
      <div className="anatomy">
        <button>
          price<small>operand</small>
        </button>
        <button className="on">
          *<small>operator</small>
        </button>
        <button>
          qty<small>operand</small>
        </button>
      </div>
    ),
  },
  {
    mood: 'happy',
    title: 'Operator + operands = expression',
    text: (
      <>
        Put them together and you get an <b>expression</b>. Every expression gives back <b>one value</b>. If price is 200 and qty is 3,{' '}
        <b>price * qty</b> gives 600.
      </>
    ),
    visual: (
      <>
        <MemBox type="int" name="price" value="200" />
        <span className="arrow-big">*</span>
        <MemBox type="int" name="qty" value="3" />
        <span className="arrow-big">→</span>
        <MemBox type="int" value="600" note="the value of the expression" />
      </>
    ),
  },
  {
    mood: 'think',
    title: 'How many operands does it need?',
    text: (
      <>
        Some operators need one operand (<b>unary</b>, like <b>-x</b> or <b>x++</b>), most need two (<b>binary</b>, like <b>a + b</b>), and one special
        operator needs three (<b>ternary</b>: <b>a &gt; b ? a : b</b>).
      </>
    ),
    visual: <div className="mini-code">{'-x          unary    (1 operand)\na + b       binary   (2 operands)\nc ? a : b   ternary  (3 operands)'}</div>,
  },
  {
    mood: 'work',
    title: 'What happens inside me',
    text: (
      <>
        My <b>CPU</b> reads the operands from their boxes in <b>memory</b>, its <b>ALU</b> does the operation, and the answer is stored back in memory. Every
        operator, every time.
      </>
    ),
    visual: <div className="mini-code">{'1. fetch a from memory\n2. fetch b from memory\n3. ALU calculates a + b\n4. store the result'}</div>,
  },
  {
    mood: 'celebrate',
    title: 'C has 6 families of operators',
    text: <>Maths, comparing, logic, storing, counting by one, and a few special ones. You'll learn each family in the next lessons of this module.</>,
    visual: <div className="mini-code">{'Arithmetic   + - * / %\nRelational   < > <= >= == !=\nLogical      && || !\nAssignment   = += -= *= /= %=\nIncrement    ++ --\nOthers       sizeof  ?:  &'}</div>,
  },
];

// ------------- Anatomy of a statement -------------

const PARTS = [
  { text: 'total', kind: 'variable', explain: 'The variable that will store the final value of the expression.' },
  { text: '=', kind: 'operator', explain: 'Assignment operator. It stores the value of the right side into total. It runs LAST.' },
  { text: 'price', kind: 'operand', explain: 'An operand: a value the * operator works on. It is read from its box in memory.' },
  { text: '*', kind: 'operator', explain: 'Arithmetic operator: multiply. It runs before + (higher priority).' },
  { text: 'qty', kind: 'operand', explain: 'The second operand of *.' },
  { text: '+', kind: 'operator', explain: 'Arithmetic operator: add. Its operands are (price * qty) and tax.' },
  { text: 'tax', kind: 'operand', explain: 'The second operand of +.' },
  { text: ';', kind: 'end', explain: 'Ends the statement. Not an operator.' },
];

function Anatomy() {
  const { award } = useProgress();
  const [sel, setSel] = useState(3);
  const [seen, setSeen] = useState(new Set([3]));
  const p = PARTS[sel];
  return (
    <div className="stack-sm" style={{ gap: 14 }}>
      <div className="anatomy">
        {PARTS.map((x, i) => (
          <button
            key={i}
            className={i === sel ? 'on' : ''}
            onClick={() => {
              setSel(i);
              const s = new Set(seen).add(i);
              setSeen(s);
              if (s.size === PARTS.length) award('op-anatomy', 10, 'Found every part');
            }}
          >
            {x.text}
            <small>{x.kind}</small>
          </button>
        ))}
      </div>
      <div className="explain-card">
        <div className="row anim-fade-up" key={sel} style={{ alignItems: 'flex-start', flexWrap: 'nowrap' }}>
          <Robot mood="talk" size={40} />
          <div className="stack-sm" style={{ gap: 4 }}>
            <span className="part">
              {p.text} · {p.kind}
            </span>
            <p>{p.explain}</p>
          </div>
        </div>
      </div>
      <p className="text-sm muted">
        The <b>expression</b> is <code>price * qty + tax</code>. It has 3 operators (<code>=</code>, <code>*</code>, <code>+</code>) and 4 operands.
      </p>
    </div>
  );
}

// ------------- Operator machine: memory → ALU → memory -------------

const MACHINE_OPS = ['+', '-', '*', '/', '%', '>', '==', '&&'];

function OperatorMachine() {
  const { award } = useProgress();
  const [op, setOp] = useState('+');
  const [stage, setStage] = useState(0); // 0 idle, 1 fetch a, 2 fetch b, 3 compute, 4 store
  const [playing, setPlaying] = useState(false);
  const env = useMemo(() => ({ a: mk('int', 12), b: mk('int', 5) }), []);
  const res = trace(`a ${op} b`, env).value!;
  const captions = [
    `Press Play to watch the CPU work out a ${op} b.`,
    'Step 1: the CPU fetches the first operand, a = 12, from memory.',
    'Step 2: it fetches the second operand, b = 5.',
    `Step 3: the ALU applies the operator: 12 ${op} 5 = ${fmtVal(res)}.`,
    `Step 4: the result ${fmtVal(res)} is stored in memory, in the box result.`,
  ];

  useEffect(() => {
    if (!playing) return;
    if (stage >= 4) {
      setPlaying(false);
      award('op-machine', 10, 'Watched an operator run');
      return;
    }
    const t = window.setTimeout(() => setStage((s) => s + 1), stage === 0 ? 200 : 1300);
    return () => window.clearTimeout(t);
  }, [playing, stage, award]);

  return (
    <div className="stack-sm" style={{ gap: 14 }}>
      <div className="seg">
        {MACHINE_OPS.map((o) => (
          <button key={o} className={o === op ? 'on' : ''} onClick={() => { setOp(o); setStage(0); setPlaying(false); }} style={{ minWidth: 40 }}>
            {o}
          </button>
        ))}
      </div>
      <div className="op-machine">
        <div className="om-col">
          <div className="om-title">
            <MemoryStick aria-hidden /> Memory
          </div>
          <div className={`om-box ${stage === 1 ? 'hot' : ''}`}>
            <small>a</small>12
          </div>
          <div className={`om-box ${stage === 2 ? 'hot' : ''}`}>
            <small>b</small>5
          </div>
          <div className={`om-box result ${stage === 4 ? 'hot' : ''}`}>
            <small>result</small>
            <span key={stage >= 4 ? 'v' : 'e'} className={stage >= 4 ? 'anim-drop' : ''}>
              {stage >= 4 ? fmtVal(res) : '?'}
            </span>
          </div>
        </div>
        <div className="om-bus" aria-hidden>
          {stage === 1 && <span className="om-chip to-cpu">12</span>}
          {stage === 2 && <span className="om-chip to-cpu">5</span>}
          {stage === 4 && <span className="om-chip to-mem">{fmtVal(res)}</span>}
        </div>
        <div className="om-col">
          <div className="om-title">
            <Cpu aria-hidden /> CPU · ALU
          </div>
          <div className={`om-alu ${stage === 3 ? 'hot' : ''}`}>
            <span className="om-in">{stage >= 1 ? 12 : ' '}</span>
            <span className="om-op">{op}</span>
            <span className="om-in">{stage >= 2 ? 5 : ' '}</span>
            <span className="om-eq">=</span>
            <span className="om-out" key={stage >= 3 ? 'r' : 'q'}>
              {stage >= 3 ? <span className="alu-spin">{fmtVal(res)}</span> : '?'}
            </span>
          </div>
        </div>
      </div>
      <div className="step-caption" aria-live="polite">
        <Robot mood={stage === 4 ? 'happy' : stage === 3 ? 'think' : playing ? 'work' : 'wave'} size={44} />
        <span className="badge badge-brand">{stage === 0 ? 'Ready' : `Step ${stage} of 4`}</span>
        <span className="anim-fade-up" key={`${op}-${stage}`}>
          {captions[stage]}
        </span>
      </div>
      <div className="row">
        <button className="btn btn-primary btn-sm" onClick={() => { setStage(0); setPlaying(true); }} disabled={playing}>
          {stage === 4 ? <RotateCcw /> : <Play />} {stage === 4 ? 'Play again' : 'Play'}
        </button>
        <span className="text-sm muted">Try each operator. Notice that &gt;, == and &amp;&amp; give 1 or 0.</span>
      </div>
    </div>
  );
}

// ------------- Families -------------

const FAMILIES = [
  { name: 'Arithmetic', ops: '+  -  *  /  %', ex: 'a + b', gives: 'a number', link: 'arithmetic-operators' },
  { name: 'Relational', ops: '<  >  <=  >=  ==  !=', ex: 'a > b', gives: '1 or 0', link: 'relational-logical' },
  { name: 'Logical', ops: '&&  ||  !', ex: 'a > 0 && b > 0', gives: '1 or 0', link: 'relational-logical' },
  { name: 'Assignment', ops: '=  +=  -=  *=  /=  %=', ex: 'a += 5', gives: 'stores a value', link: 'assignment-operators' },
  { name: 'Increment / decrement', ops: '++  --', ex: 'a++', gives: 'adds or subtracts 1', link: 'increment-decrement' },
  { name: 'Others', ops: 'sizeof  ?:  &', ex: 'sizeof(int)', gives: 'size, choice, address', link: '' },
];

function Families() {
  const env = useMemo(() => ({ a: mk('int', 12), b: mk('int', 5) }), []);
  return (
    <div className="family-grid">
      {FAMILIES.map((f, i) => {
        const r = f.ex.startsWith('sizeof') ? null : trace(f.ex, env);
        return (
          <div className="family-card anim-fade-up" key={f.name} style={{ animationDelay: `${i * 80}ms` }}>
            <div className="fam-name">{f.name}</div>
            <div className="fam-ops">{f.ops}</div>
            <div className="text-sm">
              <code>{f.ex}</code> → <b>{r?.value ? fmtVal(r.value) : '4'}</b>
              <span className="muted"> ({f.gives})</span>
            </div>
            {f.link ? (
              <Link to={`/app/learn/${f.link}`} className="fam-link">
                Lesson <ArrowRight />
              </Link>
            ) : (
              <span className="fam-link muted">Later in the course</span>
            )}
          </div>
        );
      })}
    </div>
  );
}

// ------------- Sorting game -------------

const SYMBOLS: { s: string; fam: string }[] = [
  { s: '%', fam: 'Arithmetic' },
  { s: '==', fam: 'Relational' },
  { s: '&&', fam: 'Logical' },
  { s: '+=', fam: 'Assignment' },
  { s: '++', fam: 'Increment' },
  { s: '!=', fam: 'Relational' },
  { s: '!', fam: 'Logical' },
  { s: '*', fam: 'Arithmetic' },
  { s: '=', fam: 'Assignment' },
  { s: '--', fam: 'Increment' },
];
const FAM_NAMES = ['Arithmetic', 'Relational', 'Logical', 'Assignment', 'Increment'];

function SortGame() {
  const { award } = useProgress();
  const items = useMemo(() => shuffle(SYMBOLS), []);
  const [ans, setAns] = useState<Record<string, string>>({});
  const right = items.filter((x) => ans[x.s] === x.fam).length;
  const choose = (s: string, f: string) => {
    const n = { ...ans, [s]: f };
    setAns(n);
    if (items.every((x) => n[x.s] === x.fam)) award('op-sort', 15, 'Sorted every operator');
  };
  return (
    <div className="sort-game">
      {items.map((x) => {
        const a = ans[x.s];
        const st = a ? (a === x.fam ? 'right' : 'wrong') : '';
        return (
          <div key={`${x.s}-${a ?? ''}`} className={`sort-item ${st} ${st === 'wrong' ? 'anim-shake' : st === 'right' ? 'anim-pop' : ''}`}>
            <span className="val" style={{ fontSize: 'var(--text-xl)' }}>
              {x.s}
            </span>
            <div className="seg">
              {FAM_NAMES.map((f) => (
                <button key={f} className={a === f ? 'on' : ''} onClick={() => choose(x.s, f)} style={{ fontFamily: 'var(--font-body)', fontSize: 12 }}>
                  {f}
                </button>
              ))}
            </div>
          </div>
        );
      })}
      <span className="text-sm muted">
        {right} of {items.length} correct
      </span>
    </div>
  );
}

// ------------- Unary / binary / ternary -------------

const ARITY: { ex: string; n: 1 | 2 | 3 }[] = [
  { ex: '-x', n: 1 },
  { ex: 'a + b', n: 2 },
  { ex: '!done', n: 1 },
  { ex: 'count++', n: 1 },
  { ex: 'a * b', n: 2 },
  { ex: 'a > b ? a : b', n: 3 },
  { ex: 'x == y', n: 2 },
];

function ArityGame() {
  const { award } = useProgress();
  const [ans, setAns] = useState<Record<string, number>>({});
  const choose = (ex: string, n: number) => {
    const next = { ...ans, [ex]: n };
    setAns(next);
    if (ARITY.every((a) => next[a.ex] === a.n)) award('arity', 10, 'Counted operands');
  };
  return (
    <div className="sort-game">
      {ARITY.map((a) => {
        const p = ans[a.ex];
        const st = p ? (p === a.n ? 'right' : 'wrong') : '';
        return (
          <div key={`${a.ex}-${p ?? ''}`} className={`sort-item ${st} ${st === 'wrong' ? 'anim-shake' : ''}`}>
            <code style={{ fontSize: 'var(--text-md)', background: 'transparent', border: 0 }}>{a.ex}</code>
            <div className="seg">
              {[
                [1, 'Unary (1)'],
                [2, 'Binary (2)'],
                [3, 'Ternary (3)'],
              ].map(([n, l]) => (
                <button key={n} className={p === n ? 'on' : ''} onClick={() => choose(a.ex, n as number)} style={{ fontFamily: 'var(--font-body)', fontSize: 12 }}>
                  {l}
                </button>
              ))}
            </div>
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
  '    int a = 12, b = 5;',
  '    int sum = a + b;            // arithmetic',
  '    int bigger = a > b;         // relational',
  '    int both = a > 0 && b > 0;  // logical',
  '    a += 10;                    // assignment',
  '    b++;                        // increment',
  '    printf("sum=%d bigger=%d both=%d\\n", sum, bigger, both);',
  '    printf("a=%d b=%d\\n", a, b);',
  '    return 0;',
  '}',
];

const PREDICT: PredictLevel[] = [
  { code: ['int a = 12, b = 5;', 'printf("%d\\n", a + b);'], output: '17\n', explain: '+ adds its two operands.' },
  { code: ['int a = 12, b = 5;', 'printf("%d\\n", a > b);'], output: '1\n', explain: 'A relational operator gives 1 for yes.' },
  { code: ['int a = 12;', 'a += 3;', 'printf("%d\\n", a);'], output: '15\n', explain: 'The assignment operator += changes a.' },
  { code: ['int x = 4;', 'printf("%d\\n", -x);'], output: '-4\n', explain: 'Unary minus needs only one operand.' },
  { code: ['int a = 3, b = 0;', 'printf("%d\\n", a > 0 && b > 0);'], output: '0\n', explain: '&& needs both to be true; b > 0 is false.' },
  { code: ['printf("%d\\n", 2 + 3 * 4);'], output: '14\n', explain: 'Two operators: * runs before +. More about this in the Precedence lesson.' },
];

const FLASH: Flashcard[] = [
  { front: 'What is an operator?', back: 'A symbol that tells C what action to do with values, like + or ==' },
  { front: 'What is an operand?', back: 'A value an operator works on, like a and b in a + b' },
  { front: 'What is an expression?', back: 'Operators and operands together. It always gives one value.' },
  { front: <>How many operands does <code>a + b</code> have?</>, back: '2 (binary operator)' },
  { front: <>How many operands does <code>-x</code> have?</>, back: '1 (unary operator)' },
  { front: 'Which operator has 3 operands?', back: <>The ternary operator <code>?:</code></> },
  { front: 'Which part of the CPU does the operation?', back: 'The ALU (Arithmetic Logic Unit)' },
  { front: 'Name the 5 main families', back: 'Arithmetic, relational, logical, assignment, increment/decrement' },
];

export function WhatIsOperator({ complete }: LessonContentProps) {
  return (
    <>
      <Section eyebrow="Start here" title="The easy version first">
        <StoryMode id="what-is-operator" panels={STORY} />
        <Formula
          label="The pattern"
          code="result = operand1 operator operand2;"
          parts={[
            { text: 'operand', explain: 'a value', color: '#7cb7ff' },
            { text: 'operator', explain: 'the action symbol', color: '#ffd98f' },
            { text: 'expression', explain: 'operands + operator, gives a value', color: '#8fe3b4' },
          ]}
        />
      </Section>

      <Section eyebrow="Anatomy" title="Find the operators and operands">
        <p>
          Here is a real C statement. Click each part to see whether it is an operator, an operand or something else.
        </p>
        <TryIt title="Take the statement apart" hint="Click every part. Notice which operator runs first and which runs last.">
          <Anatomy />
        </TryIt>
      </Section>

      <Section eyebrow="How it works" title="What the computer does with an operator">
        <p>
          When C meets an operator, the CPU fetches each operand from memory, the <b>ALU</b> (the calculating part of the CPU) does the operation, and the result
          is stored back in memory. Pick an operator and press Play.
        </p>
        <TryIt title="Operator machine" hint="Try + first, then / and %, then > and ==.">
          <OperatorMachine />
        </TryIt>
        <Callout kind="remember">
          An operator never changes its operands by itself (except <code>=</code>, <code>+=</code>, <code>++</code> and <code>--</code>). <code>a + b</code>{' '}
          only <b>reads</b> a and b and gives a new value.
        </Callout>
      </Section>

      <Section eyebrow="The big picture" title="The families of operators">
        <p>
          C groups its operators into families. Here are all of them with a real result, using <code>a = 12</code> and <code>b = 5</code>. Each family has its
          own lesson in this module.
        </p>
        <Families />
      </Section>

      <Section eyebrow="Practice" title="Which family is it?">
        <TryIt title="Sort the operators" hint="Ask: does it calculate, compare, combine, store, or add 1?">
          <SortGame />
        </TryIt>
      </Section>

      <Section eyebrow="Practice" title="Unary, binary or ternary?">
        <p>Count the operands each operator needs.</p>
        <TryIt title="Count the operands">
          <ArityGame />
        </TryIt>
      </Section>

      <Section eyebrow="See it in a real program" title="Every family in one C program">
        <p>A complete C program that uses one operator from each family. Run it line by line and watch the memory boxes change.</p>
        <ProgramRunner id="what-is-operator" file="operators.c" lines={PROGRAM} goal="Use 5 kinds of operators on two numbers and print the results." />
      </Section>

      <Section eyebrow="Guided practice" title="Complete the program">
        <FillBlanks
          id="what-is-operator"
          task={<>Pick the right operator for each comment so the program prints the output below.</>}
          lines={[
            ['int a = 8, b = 2;'],
            ['int total = a ', { id: 'o1', options: ['+', '>', '=', '&&'], answer: '+', hint: 'The comment says "add them": arithmetic +' }, ' b;   // add them'],
            ['int same = a ', { id: 'o2', options: ['==', '=', '+=', '!'], answer: '==', hint: '"Are they equal?" is a comparison: ==' }, ' b;  // are they equal?'],
            ['a ', { id: 'o3', options: ['*=', '==', '*', '++'], answer: '*=', hint: '"Double a" means a = a * 2: *=' }, ' 2;              // double a'],
            ['printf("%d %d %d\\n", total, same, a);'],
          ]}
          output={'10 0 16\n'}
        />
      </Section>

      <Section eyebrow="Think like the computer" title="Predict the output">
        <PredictOutput id="what-is-operator" levels={PREDICT} />
      </Section>

      <Section eyebrow="Remember it" title="Flashcards">
        <FlashCards id="what-is-operator" cards={FLASH} />
      </Section>

      <Section eyebrow="Revise in 30 seconds" title="Cheat sheet and common doubts">
        <CheatSheet
          title="Operators in one look"
          rows={[
            { left: 'Operator', right: 'Action symbol: + - * / % == && = ++ …' },
            { left: 'Operand', right: 'The value it works on: a, b, 5, price' },
            { left: 'Expression', right: 'Operands + operators. Always gives one value' },
            { left: 'Unary', right: '1 operand: -x  !ok  x++' },
            { left: 'Binary', right: '2 operands: a + b  a > b' },
            { left: 'Ternary', right: '3 operands: c ? a : b' },
            { left: 'Inside the CPU', right: 'Fetch operands → ALU calculates → store result' },
          ]}
          trick={
            <>
              <b>OPERATOR = action, OPERAND = the thing acted on.</b> Like "cut" (action) and "apple" (thing).
            </>
          }
        />
        <Doubts
          items={[
            { q: 'Is = an operator?', a: <p>Yes. It is the assignment operator. It stores the value of the right side into the variable on the left.</p> },
            { q: 'Is ; an operator?', a: <p>No. The semicolon just ends a statement.</p> },
            { q: 'Can an operand be an expression?', a: <p>Yes. In <code>(a + b) * c</code>, the left operand of * is the whole expression a + b.</p> },
            { q: 'What is sizeof?', a: <p>An operator that tells you how many bytes a type or variable uses. <code>sizeof(int)</code> is usually 4.</p> },
            { q: 'What does the ternary operator do?', a: <p><code>cond ? x : y</code> gives x if cond is true, otherwise y. You'll use it after learning conditions.</p> },
          ]}
        />
      </Section>

      <Quiz
        onComplete={complete}
        questions={[
          { q: 'In total = price * qty;, which are the operators?', options: ['price and qty', '= and *', 'total and ;', 'Only *'], answer: 1, explain: '= (assignment) and * (multiply) are operators. price and qty are operands.' },
          { q: 'What is an operand?', options: ['A symbol like +', 'A value an operator works on', 'A type like int', 'A semicolon'], answer: 1, explain: 'Operands are the values, operators are the actions.' },
          { q: 'Which is a unary operator?', options: ['a + b', 'a == b', '!ok', 'a % b'], answer: 2, explain: '! works on just one operand.' },
          { q: 'Which part of the CPU does the calculation?', options: ['RAM', 'ALU', 'Keyboard', 'Compiler'], answer: 1, explain: 'The ALU (Arithmetic Logic Unit) does arithmetic and comparisons.' },
        ]}
      />
    </>
  );
}
