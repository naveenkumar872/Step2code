import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Keyboard, RotateCcw } from 'lucide-react';
import { Robot } from '@/components/learn/Robot';
import { CheatSheet, Doubts, FillBlanks, Formula, MemBox, StoryMode, type StoryPanel } from '@/components/learn/EasyKit';
import { BugHunt, FlashCards } from '@/components/learn/ExtraKit';
import { MiniPrograms, SCANF_BUGS, SCANF_FLASH, WhoGetsWhat } from './extras/ScanfExtra';
import { Callout, Quiz, Section, Terminal, TryIt } from '@/components/learn/LessonKit';
import { CodeBlock } from '@/components/ui/CodeBlock';
import { formatPrintf } from '@/lib/cprintf';
import { scanOne, showBuffer, type ScanSpec } from '@/lib/cscanf';
import { useProgress } from '@/lib/progress';
import type { LessonContentProps } from '../LessonPage';

const PROGRAM = [
  '#include <stdio.h>',
  '',
  'int main() {',
  '    int age;',
  '    float height;',
  '    char section;',
  '',
  '    printf("Enter your age: ");',
  '    scanf("%d", &age);',
  '    printf("Enter your height (m): ");',
  '    scanf("%f", &height);',
  '    printf("Enter your section: ");',
  '    scanf(" %c", &section);',
  '',
  '    printf("\\nNext year you will be %d.\\n", age + 1);',
  '    printf("Height: %.2f m, Section %c\\n", height, section);',
  '    return 0;',
  '}',
];

type VarName = 'age' | 'height' | 'section';
type Op = { kind: 'print'; line: number; text: string } | { kind: 'scan'; line: number; spec: ScanSpec; v: VarName } | { kind: 'final'; line: number };

const OPS: Op[] = [
  { kind: 'print', line: 7, text: 'Enter your age: ' },
  { kind: 'scan', line: 8, spec: '%d', v: 'age' },
  { kind: 'print', line: 9, text: 'Enter your height (m): ' },
  { kind: 'scan', line: 10, spec: '%f', v: 'height' },
  { kind: 'print', line: 11, text: 'Enter your section: ' },
  { kind: 'scan', line: 12, spec: ' %c', v: 'section' },
  { kind: 'final', line: 14 },
];

// Values the variables happen to hold before scanf sets them.
const GARBAGE = { age: 32764, height: 0, section: 0 };

interface SimState {
  pc: number;
  buffer: string;
  screen: { text: string; typed?: boolean }[];
  vars: Record<VarName, { value: number; set: boolean }>;
  notes: { ok: boolean; text: string }[];
  activeLine: number | null;
  done: boolean;
  /** Characters scanf just took from the buffer (animated out). */
  taken: string;
  /** True when the last scanf could not read the buffer. */
  rejected: boolean;
  tick: number;
}

const fmtVar = (k: VarName, v: number) => (k === 'height' ? Number(v.toFixed(4)).toString() : k === 'section' ? (v ? `'${String.fromCharCode(v)}'` : '?') : String(v));

function initial(): SimState {
  return {
    pc: 0,
    buffer: '',
    screen: [],
    vars: { age: { value: GARBAGE.age, set: false }, height: { value: GARBAGE.height, set: false }, section: { value: GARBAGE.section, set: false } },
    notes: [],
    activeLine: 3,
    done: false,
    taken: '',
    rejected: false,
    tick: 0,
  };
}

function advance(s: SimState): SimState {
  const st: SimState = { ...s, screen: [...s.screen], vars: { ...s.vars }, notes: [...s.notes], taken: '', rejected: false, tick: s.tick + 1 };
  while (st.pc < OPS.length) {
    const op = OPS[st.pc];
    st.activeLine = op.line;
    if (op.kind === 'print') {
      st.screen.push({ text: op.text });
      st.pc++;
      continue;
    }
    if (op.kind === 'scan') {
      const r = scanOne(op.spec, st.buffer);
      if (r.status === 'need-input') return st; // wait for the keyboard
      if (r.status === 'ok') {
        st.taken += st.buffer.slice(0, st.buffer.length - r.rest.length);
        st.vars[op.v] = { value: r.value, set: true };
        st.notes.push({ ok: true, text: `scanf("${op.spec}") read ${fmtVar(op.v, r.value)} and stored it at &${op.v}.` });
      } else {
        st.rejected = true;
        st.notes.push({
          ok: false,
          text: `scanf("${op.spec}") expected a number but found "${r.rest.trim().slice(0, 12)}". It gave up: ${op.v} keeps its garbage value, and the text stays in the input buffer for the next scanf.`,
        });
      }
      st.buffer = r.rest;
      st.pc++;
      continue;
    }
    // final prints
    const { age, height, section } = st.vars;
    const out1 = formatPrintf('\nNext year you will be %d.\n', [{ type: 'int', value: (age.value + 1) | 0 }]).output;
    const out2 = formatPrintf('Height: %.2f m, Section %c\n', [
      { type: 'float', value: height.value },
      { type: 'char', value: section.value || 63 },
    ]).output;
    st.screen.push({ text: out1 + out2 });
    st.activeLine = 16;
    st.done = true;
    st.pc++;
  }
  return st;
}

export function Scanf({ complete }: LessonContentProps) {
  return (
    <>
      <Section eyebrow="Start here" title="The easy version first">
        <StoryMode id="scanf" panels={SCANF_STORY} />
        <Formula
          label="The only pattern you need"
          code={'scanf("%d", &variable);'}
          parts={[
            { text: '"%d"', explain: 'what kind of value to read', color: '#ffd98f' },
            { text: '&', explain: '"address of": where to store it', color: '#ff9e6b' },
            { text: 'variable', explain: 'the box that gets the value', color: '#7cb7ff' },
          ]}
        />
      </Section>

      <Section eyebrow="Recipe" title="Every input program has 4 steps">
        <div className="grid-4">
          {[
            ['1. Make the box', 'int age;', 'Declare a variable to hold the input.'],
            ['2. Ask', 'printf("Enter age: ");', 'Show a question so the user knows what to type.'],
            ['3. Read', 'scanf("%d", &age);', 'Wait for the user and store the value in the box.'],
            ['4. Use it', 'printf("%d", age + 1);', 'Now the value is yours to print or calculate with.'],
          ].map(([t, c, d], i) => (
            <div className="unit anim-fade-up" key={t} style={{ animationDelay: `${i * 120}ms` }}>
              <h4>{t}</h4>
              <div className="mini-code" style={{ fontSize: 12 }}>
                {c}
              </div>
              <p style={{ fontSize: 'var(--text-sm)' }}>{d}</p>
            </div>
          ))}
        </div>
        <div className="card table-wrap">
          <table className="table vs-table">
            <thead>
              <tr>
                <th />
                <th>printf</th>
                <th>scanf</th>
              </tr>
            </thead>
            <tbody>
              <tr><td>Job</td><td>Shows output on the screen</td><td>Reads input from the keyboard</td></tr>
              <tr><td>Direction</td><td>Memory → Screen</td><td>Keyboard → Memory</td></tr>
              <tr><td>Needs &?</td><td>No: printf("%d", age);</td><td>Yes: scanf("%d", &age);</td></tr>
              <tr><td>double</td><td>%f</td><td>%lf</td></tr>
              <tr><td>Shows text?</td><td>Yes, everything in quotes</td><td>No, it only waits</td></tr>
            </tbody>
          </table>
        </div>
        <Callout kind="remember">
          <b>printf Prints, scanf Saves.</b> To save something you need an address, so scanf needs <code>&amp;</code>.
        </Callout>
      </Section>

      <Section eyebrow="The idea" title="scanf reads what the user types">
        <p>
          <code>printf</code> sends values from memory <strong>to the screen</strong>. <code>scanf</code> (scan formatted) does the opposite: it takes what the
          user types on the <strong>keyboard</strong> and stores it <strong>in a variable</strong>.
        </p>
        <div className="grid-2" style={{ gap: 12 }}>
          <CodeBlock lang="c" lines={['int age;', 'printf("Enter your age: ");', 'scanf("%d", &age);', 'printf("You are %d\\n", age);']} />
          <Terminal lines={[{ text: 'Enter your age: 19' }, { text: 'You are 19' }]} />
        </div>
        <Callout kind="tip">Always print a message before scanf so the user knows what to type. scanf itself shows nothing; it just waits.</Callout>
      </Section>

      <Section eyebrow="The & symbol" title="Why scanf needs &">
        <p>
          <code>&amp;age</code> means <strong>"the address of age"</strong>: where its box is in memory. printf only needs a copy of the value to show it. But
          scanf has to put a new value <strong>inside</strong> the box, so it needs to know where the box is.
        </p>
        <div className="delivery" aria-hidden>
          <div className="stop">
            <Keyboard />
            <span>Keyboard</span>
          </div>
          <span className="parcel">19 → 0x7ffe10</span>
          <Robot mood="work" size={54} className="courier" />
          <div className="stop house">
            <span className="addr-tag">0x7ffe10</span>
            <b>age</b>
          </div>
        </div>
        <div className="addr-demo">
          <div className="mem-slot">
            <span className="v">19</span>
            <span className="n">age</span>
            <span className="a">lives at 0x7ffe10</span>
          </div>
          <span className="arrow addr-arrow">→</span>
          <div className="explain-card" style={{ fontSize: 'var(--text-sm)' }}>
            <span>
              <code>age</code> is the value: <b>19</b>
            </span>
            <span>
              <code>&amp;age</code> is the address: <b>0x7ffe10</b>
            </span>
          </div>
        </div>
        <Callout kind="analogy">
          A delivery person needs your <strong>address</strong>, not just your name, to bring a parcel to your room. scanf is the delivery person; &amp;age is
          the address it delivers to.
        </Callout>
      </Section>

      <Section eyebrow="Try it" title="Run a program that reads input">
        <p>
          This program reads an int, a float and a char. Type into the terminal and press Enter. Watch the memory boxes and the <strong>input buffer</strong>,
          the place where your typing waits until scanf reads it.
        </p>
        <TryIt title="Interactive terminal" hint="Try normal answers first. Then restart and try the experiments below the terminal.">
          <ConsoleSim />
        </TryIt>
      </Section>

      <Section eyebrow="Think like scanf" title="Who gets what?">
        <p>
          The user types something, and the program has some scanf lines. Which value lands in which variable? Predict it, then check. These 7 levels cover
          every tricky case you'll meet in labs and exams.
        </p>
        <WhoGetsWhat />
      </Section>

      <Section eyebrow="More than one value" title="Reading several values at once">
        <p>One scanf can read several values. The user can separate them with spaces or press Enter between them; both work.</p>
        <div className="grid-2" style={{ gap: 12 }}>
          <CodeBlock lang="c" lines={['int a, b;', 'printf("Enter two numbers: ");', 'scanf("%d %d", &a, &b);', 'printf("Sum = %d\\n", a + b);']} />
          <Terminal lines={[{ text: 'Enter two numbers: 12 30' }, { text: 'Sum = 42' }]} />
        </div>
      </Section>

      <Section eyebrow="Real programs" title="Use scanf in real mini apps">
        <p>
          This is what scanf is for: programs that work with <strong>your</strong> numbers. Pick an app, type your input, and watch the values go into memory
          and the answer come out.
        </p>
        <TryIt title="Run real programs" hint="Try the temperature converter with 37, then the simple interest with 10000, 7.5 and 2.">
          <MiniPrograms />
        </TryIt>
      </Section>

      <Section eyebrow="Guided practice" title="Complete the program">
        <FillBlanks
          id="scanf"
          task={<>Finish this program so it reads two whole numbers and prints their sum. Then try it with your own numbers.</>}
          lines={[
            ['int a, b;'],
            ['printf("Enter two numbers: ");'],
            [
              'scanf("',
              { id: 's1', options: ['%d %d', '%f %f', '%c %c', '%d, %d'], answer: '%d %d', hint: 'a and b are int, so use %d for each. A comma in the format would force the user to type a comma.' },
              '", ',
              { id: 's2', options: ['&a', 'a', '*a', '"a"'], answer: '&a', hint: 'scanf needs the address of the box: &a' },
              ', ',
              { id: 's3', options: ['&b', 'b', '&B', '"b"'], answer: '&b', hint: 'Same as a: &b. And C is case-sensitive, so B is a different name.' },
              ');',
            ],
            ['printf("Sum = ', { id: 's4', options: ['%d', '%f', '%s', '%c'], answer: '%d', hint: 'a + b of two ints is an int: %d' }, '\\n", a + b);'],
          ]}
          outputNode={<SumTry />}
        />
      </Section>

      <Section eyebrow="Avoid these" title="The five most common scanf mistakes">
        <MistakeCard
          title="1. Forgetting the &"
          bad='scanf("%d", age);'
          good='scanf("%d", &age);'
          output={[
            { kind: 'warn', text: "warning: format '%d' expects argument of type 'int *', but argument 2 has type 'int'" },
            { kind: 'cmd', text: './a.out' },
            { text: 'Enter your age: 19' },
            { kind: 'err', text: 'Segmentation fault (core dumped)' },
          ]}
          why="Without &, scanf gets the garbage value inside age and treats it as an address. It writes 19 to some random place in memory, and the program crashes."
        />
        <MistakeCard
          title="2. Using %f for a double"
          bad={'double salary;\nscanf("%f", &salary);'}
          good={'double salary;\nscanf("%lf", &salary);'}
          why="scanf needs %lf for double. %f writes a 4-byte float into an 8-byte double, so the value is wrong. (printf is fine with %f for both.)"
        />
        <MistakeCard
          title="3. %c reads the leftover Enter key"
          bad={'scanf("%d", &age);\nscanf("%c", &section);'}
          good={'scanf("%d", &age);\nscanf(" %c", &section);'}
          why='When you type 19 and press Enter, scanf takes 19 but leaves "\n" in the buffer. The next %c reads that "\n" instead of waiting. A space before %c tells scanf to skip spaces and new lines first.'
        />
        <MistakeCard
          title={'4. Putting \\n in the format'}
          bad={'scanf("%d\\n", &age);'}
          good='scanf("%d", &age);'
          why={"\\n inside scanf means 'skip all whitespace', so scanf keeps waiting until you type something that isn't a space or Enter. The program seems stuck."}
        />
        <MistakeCard
          title="5. Adding text to the format string"
          bad='scanf("Enter age: %d", &age);'
          good={'printf("Enter age: ");\nscanf("%d", &age);'}
          why="scanf does not print anything. Text in its format must be typed by the user exactly, otherwise reading fails. Put messages in printf."
        />
      </Section>

      <Section eyebrow="Debugging" title="Bug hunt: find the mistake">
        <p>Each program below has one classic scanf mistake. Find it, and see the fixed version.</p>
        <BugHunt id="scanf" bugs={SCANF_BUGS} />
      </Section>

      <Section eyebrow="Remember it" title="Flashcards">
        <p>Read the question, answer it in your head, then flip. Keep going until you know them all.</p>
        <FlashCards id="scanf" cards={SCANF_FLASH} />
      </Section>

      <Section eyebrow="Revise in 30 seconds" title="Cheat sheet and common doubts">
        <CheatSheet
          title="scanf in one look"
          rows={[
            { left: <code>int</code>, right: 'scanf("%d", &x);' },
            { left: <code>float</code>, right: 'scanf("%f", &x);' },
            { left: <code>double</code>, right: 'scanf("%lf", &x);   ← lf, not f' },
            { left: <code>char</code>, right: 'scanf(" %c", &ch);   ← space before %c' },
            { left: <code>two values</code>, right: 'scanf("%d %d", &a, &b);' },
            { left: <code>text</code>, right: 'scanf("%s", name);   ← no & for char arrays' },
          ]}
          trick={
            <>
              <b>printf Prints, scanf Saves.</b> Saving needs an address, so put <b>&amp;</b> before the variable. Always <b>ask</b> with printf before
              you <b>read</b> with scanf.
            </>
          }
        />
        <Doubts
          items={[
            {
              q: 'Why does scanf need & but printf does not?',
              a: (
                <p>
                  printf only reads a copy of the value to show it. scanf must <b>change</b> the variable, so it needs to know where the variable lives in
                  memory. <code>&amp;age</code> gives that address.
                </p>
              ),
            },
            {
              q: 'My program shows nothing and seems stuck. Why?',
              a: (
                <p>
                  It is probably waiting at scanf for you to type. Print a question before every scanf. Also check you did not write <code>\n</code> inside
                  the scanf format.
                </p>
              ),
            },
            {
              q: 'Why is my char input skipped?',
              a: (
                <p>
                  The Enter key from the previous input is still in the buffer, and <code>%c</code> reads it. Use <code>" %c"</code> with a space to skip it.
                </p>
              ),
            },
            {
              q: 'What happens if the user types letters instead of a number?',
              a: (
                <p>
                  scanf fails: the variable keeps its old (garbage) value and the letters stay in the buffer. Try it in the interactive terminal above with{' '}
                  <code>abc</code>.
                </p>
              ),
            },
            {
              q: 'Why %lf in scanf but %f in printf for double?',
              a: (
                <p>
                  In printf, a float is automatically turned into a double, so %f works for both. scanf writes straight into your box, so it must know the exact
                  size: %f for a 4-byte float, %lf for an 8-byte double.
                </p>
              ),
            },
          ]}
        />
      </Section>

      <Quiz
        onComplete={complete}
        questions={[
          {
            q: 'What does & mean in scanf("%d", &marks)?',
            options: ['AND', 'The address of marks', 'The value of marks', 'Read two numbers'],
            answer: 1,
            explain: '&marks is the address of marks in memory, so scanf knows where to store the number.',
          },
          {
            q: 'Which line correctly reads a double named weight?',
            options: ['scanf("%f", &weight);', 'scanf("%lf", weight);', 'scanf("%lf", &weight);', 'scanf("%d", &weight);'],
            answer: 2,
            explain: 'double needs %lf in scanf, and the variable needs &.',
          },
          {
            q: 'The user types abc when this runs. What happens?',
            code: <CodeBlock lang="c" lines={['int n;', 'scanf("%d", &n);']} />,
            options: ['n becomes 0', 'n becomes "abc"', 'scanf fails and n keeps its garbage value', 'The computer converts abc to a number'],
            answer: 2,
            explain: 'scanf cannot read a number from letters, so it stops. n is not changed and abc stays in the input buffer.',
          },
          {
            q: 'Why write " %c" (with a space) instead of "%c"?',
            options: ['To print a space', 'To skip the leftover newline and spaces before reading the character', 'To read two characters', 'It makes no difference'],
            answer: 1,
            explain: 'The space skips whitespace, including the Enter key left from the previous scanf.',
          },
        ]}
      />
    </>
  );
}

function ConsoleSim() {
  const { award } = useProgress();
  const [st, setSt] = useState<SimState>(() => advance(initial()));
  const [input, setInput] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const failed = st.notes.some((n) => !n.ok);

  useEffect(() => {
    if (st.done) award(failed ? 'scanf-fail' : 'scanf-run', 10, failed ? 'Saw scanf fail' : 'Read input with scanf');
  }, [st.done, failed, award]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const typed = input;
    setInput('');
    setSt((s) => advance({ ...s, buffer: s.buffer + typed + '\n', screen: [...s.screen, { text: typed + '\n', typed: true }] }));
    requestAnimationFrame(() => inputRef.current?.focus());
  };
  const restart = () => {
    setSt(advance(initial()));
    setInput('');
  };

  return (
    <div className="stack-sm" style={{ gap: 16 }}>
      <div className="trace">
        <CodeBlock lang="c" title="profile.c" lines={PROGRAM} active={st.activeLine !== null ? [st.activeLine] : []} />
        <div className="stack-sm">
          <span className="label">Memory</span>
          <div className="mem-box">
            {(['age', 'height', 'section'] as VarName[]).map((k, i) => {
              const v = st.vars[k];
              return (
                <div key={k} className={`ram-cell ${v.set ? 'fresh' : 'garbage'}`}>
                  <span className="addr">&amp;{k} = 0x7ffe{10 + i * 4}</span>
                  <span>{k}</span>
                  <span className={`val ${v.set ? 'anim-drop' : 'garbage-shimmer'}`} key={`${v.set}-${v.value}`}>
                    {v.set ? fmtVar(k, v.value) : 'garbage'}
                  </span>
                </div>
              );
            })}
          </div>
          <span className="label">Input buffer</span>
          <BufferTiles taken={st.taken} buffer={st.buffer} rejected={st.rejected} tick={st.tick} />
          <span className="text-xs muted">What you typed that scanf hasn't read yet. · is a space, \n is Enter.</span>
        </div>
      </div>

      <div className="row" style={{ gap: 12, flexWrap: 'nowrap' }}>
        <Robot key={`${st.tick}-${st.rejected}`} mood={st.done ? (failed ? 'sad' : 'celebrate') : st.rejected ? 'sad' : 'think'} size={48} />
        <span className="text-sm anim-fade-up" key={st.tick}>
          {st.done
            ? failed
              ? 'The program finished, but some values were garbage because scanf failed. Restart and try normal input.'
              : 'Every value reached its box. Nice!'
            : st.rejected
              ? 'scanf could not read that. The red characters are stuck in the buffer.'
              : 'I am waiting at scanf. Type in the terminal below and press Enter.'}
        </span>
      </div>
      <div className="console" onClick={() => inputRef.current?.focus()}>
        <span className="t-dim">$ ./profile{'\n'}</span>
        {st.screen.map((seg, i) => (
          <span key={i} className={seg.typed ? 'typed' : ''}>
            {seg.text}
          </span>
        ))}
        {!st.done && (
          <form onSubmit={submit}>
            <input ref={inputRef} id="scanf-input" value={input} onChange={(e) => setInput(e.target.value)} aria-label="Type your input and press Enter" autoComplete="off" spellCheck={false} />
          </form>
        )}
        {st.done && <span className="t-dim">{'\n'}Program finished.</span>}
      </div>

      {st.notes.length > 0 && (
        <div className="stack-sm" style={{ gap: 8 }} aria-live="polite">
          {st.notes.map((n, i) => (
            <div key={i} className={`diag ${n.ok ? 'warning' : 'error'}`} style={n.ok ? { background: 'var(--success-50)', borderColor: 'var(--success-100)' } : undefined}>
              <span>{n.text}</span>
            </div>
          ))}
        </div>
      )}

      <div className="row">
        <button className="btn btn-secondary" onClick={restart}>
          <RotateCcw /> Restart program
        </button>
      </div>
      <div className="stack-sm" style={{ gap: 6 }}>
        <span className="label">Experiments to try after a restart</span>
        <ul className="bullets text-sm" style={{ margin: 0, paddingLeft: 20, display: 'grid', gap: 4 }}>
          <li>
            Type everything on one line: <code>19 1.65 B</code>. All three scanf calls read from the buffer without waiting.
          </li>
          <li>
            Type letters for your age: <code>abc</code>. Watch scanf fail, and watch the next scanf fail too.
          </li>
          <li>
            Type <code>19.8</code> for your age. %d reads only 19 and leaves .8 for the height.
          </li>
        </ul>
      </div>
    </div>
  );
}

/** Runs the completed sum program with the student's own numbers. */
function SumTry() {
  const [a, setA] = useState('12');
  const [b, setB] = useState('30');
  const na = scanOne('%d', a + '\n');
  const nb = scanOne('%d', b + '\n');
  const ok = na.status === 'ok' && nb.status === 'ok';
  return (
    <div className="stack-sm" style={{ gap: 8 }}>
      <div className="row">
        <label className="field">
          You type a
          <input className="input input-sm" id="sum-a" value={a} onChange={(e) => setA(e.target.value)} />
        </label>
        <label className="field">
          You type b
          <input className="input input-sm" id="sum-b" value={b} onChange={(e) => setB(e.target.value)} />
        </label>
      </div>
      <div className="out-screen anim-fade-up" key={`${a}-${b}`}>
        {'Enter two numbers: '}
        <span style={{ color: 'var(--code-number)' }}>
          {a} {b}
        </span>
        {'\n'}
        {ok ? `Sum = ${((na.value + nb.value) | 0)}` : 'Sum = 32764   ← scanf failed, so the result is garbage'}
      </div>
    </div>
  );
}

const SCANF_STORY: StoryPanel[] = [
  {
    mood: 'talk',
    title: 'printf: I talk. scanf: I listen.',
    text: (
      <>
        printf sends words <b>out</b> to the screen. scanf takes what you type <b>in</b> from the keyboard and keeps it in a box in my memory.
      </>
    ),
    visual: (
      <>
        <div className="stack-sm" style={{ gap: 6, justifyItems: 'center' }}>
          <span className="badge badge-brand">printf</span>
          <span className="text-sm muted">Memory → Screen</span>
        </div>
        <span className="arrow-big">⇄</span>
        <div className="stack-sm" style={{ gap: 6, justifyItems: 'center' }}>
          <span className="badge badge-warning">scanf</span>
          <span className="text-sm muted">Keyboard → Memory</span>
        </div>
      </>
    ),
  },
  {
    mood: 'think',
    title: 'scanf just waits silently',
    text: (
      <>
        When I reach scanf, I stop and wait. I don't show anything. If you don't <b>ask a question with printf first</b>, the user sees an empty screen and
        has no idea what to type.
      </>
    ),
    visual: (
      <>
        <div className="stack-sm" style={{ gap: 6 }}>
          <span className="text-sm muted">Without a question</span>
          <div className="mini-screen">
            <span className="cursor" />
          </div>
        </div>
        <div className="stack-sm" style={{ gap: 6 }}>
          <span className="text-sm muted">With printf first</span>
          <div className="mini-screen">
            Enter your age: <span className="cursor" />
          </div>
        </div>
      </>
    ),
  },
  {
    mood: 'talk',
    title: 'Tell me what kind of value to expect',
    text: (
      <>
        Same blanks as printf: <b>%d</b> for a whole number, <b>%f</b> for a decimal, <b>%c</b> for one letter. This tells me how to read what you type.
      </>
    ),
    visual: (
      <>
        <MemBox type="%d" value="19" note="int" />
        <MemBox type="%f" value="1.65" note="float" />
        <MemBox type="%c" value="'B'" note="char" />
      </>
    ),
  },
  {
    mood: 'work',
    title: 'And tell me WHERE to put it: &',
    text: (
      <>
        <b>&amp;age</b> means "the address of the age box". I'm like a delivery person: I need the <b>address</b> to drop the value into the right box.
      </>
    ),
    visual: (
      <>
        <div className="mini-screen">
          Enter your age: <span className="typed">19</span>
        </div>
        <span className="arrow-big">→</span>
        <div className="mini-code">scanf("%d", &amp;age);</div>
        <span className="arrow-big">→</span>
        <MemBox type="int" name="age" value="19" note="at 0x7ffe10 (&age)" />
      </>
    ),
  },
  {
    mood: 'sad',
    title: 'Forget the & and I get lost',
    text: (
      <>
        Without <b>&amp;</b>, I don't know where the box is. I try to drop the value at some random place in memory, and the program crashes.
      </>
    ),
    visual: (
      <>
        <div className="mini-code">scanf("%d", age);</div>
        <span className="arrow-big">→</span>
        <div className="mini-screen" style={{ color: '#fda29b' }}>
          Segmentation fault
        </div>
      </>
    ),
  },
  {
    mood: 'celebrate',
    title: 'The 4-step recipe',
    text: (
      <>
        Make the box, ask the question, read the answer, use it. Every input program you write will follow this pattern.
      </>
    ),
    visual: <div className="mini-code">{'int age;                      // 1. box\nprintf("Enter your age: ");   // 2. ask\nscanf("%d", &age);            // 3. read\nprintf("Next year: %d", age + 1); // 4. use'}</div>,
  },
];

const tileText = (c: string) => (c === ' ' ? '·' : c === '\n' ? '\\n' : c);

/** The input buffer as tiles: chars scanf just took fly out, chars it rejected shake red. */
function BufferTiles({ taken, buffer, rejected, tick }: { taken: string; buffer: string; rejected: boolean; tick: number }) {
  const lead = rejected ? (buffer.match(/^\S+/)?.[0].length ?? 0) : 0;
  return (
    <div className="buffer-tiles" aria-label={`Input buffer: ${showBuffer(buffer)}`}>
      {taken.split('').map((c, i) => (
        <span key={`t-${tick}-${i}`} className="tile leaving" style={{ animationDelay: `${i * 60}ms` }}>
          {tileText(c)}
        </span>
      ))}
      {buffer.split('').map((c, i) => (
        <span key={`b-${tick}-${i}`} className={`tile ${/\s/.test(c) ? 'ws' : ''} ${i < lead ? 'rejected' : ''}`}>
          {tileText(c)}
        </span>
      ))}
      {!buffer && !taken && <span className="empty-buffer">(empty: scanf will wait for you to type)</span>}
    </div>
  );
}

function MistakeCard({ title, bad, good, why, output }: { title: string; bad: string; good: string; why: string; output?: { kind?: 'cmd' | 'out' | 'err' | 'warn' | 'dim'; text: string }[] }) {
  return (
    <div className="card">
      <div className="card-body" style={{ gap: 12 }}>
        <b>{title}</b>
        <div className="grid-2" style={{ gap: 12 }}>
          <div className="stack-sm" style={{ gap: 6 }}>
            <span className="badge badge-error" style={{ width: 'fit-content' }}>
              Wrong
            </span>
            <CodeBlock lang="c" lines={bad.split('\n')} showNumbers={false} />
          </div>
          <div className="stack-sm" style={{ gap: 6 }}>
            <span className="badge badge-success" style={{ width: 'fit-content' }}>
              Right
            </span>
            <CodeBlock lang="c" lines={good.split('\n')} showNumbers={false} />
          </div>
        </div>
        {output && <Terminal lines={output} />}
        <p className="text-sm" style={{ color: 'var(--gray-700)' }}>
          {why}
        </p>
      </div>
    </div>
  );
}
