import { useMemo, useState } from 'react';
import { CheckCircle2, XCircle } from 'lucide-react';
import { Callout, Quiz, Section, Terminal, TryIt } from '@/components/learn/LessonKit';
import { CodeBlock } from '@/components/ui/CodeBlock';
import { useProgress } from '@/lib/progress';
import { shuffle } from '@/lib/utils';
import type { LessonContentProps } from '../LessonPage';
import { CheatSheet, Doubts, FillBlanks, MemBox, StoryMode, type StoryPanel } from '@/components/learn/EasyKit';
import { Robot } from '@/components/learn/Robot';
import { FlashCards } from '@/components/learn/ExtraKit';
import { AsciiExplorer, BitViewer, DATA_FLASH, IdCardDecoder, Odometer } from './extras/DataTypesExtra';

const STORY: StoryPanel[] = [
  {
    mood: 'talk',
    title: 'My memory is a shelf of boxes',
    text: (
      <>
        Every value you give me goes into a box in memory. But before I make the box, I always ask one question: <b>what kind of thing is it?</b>
      </>
    ),
    visual: (
      <>
        <MemBox type="?" value=" " />
        <MemBox type="?" value=" " />
        <MemBox type="?" value=" " />
      </>
    ),
  },
  {
    mood: 'happy',
    title: 'Whole numbers go in an int box',
    text: (
      <>
        Your age, your roll number, marks out of 100, number of students. No decimal point? Use <b>int</b>.
      </>
    ),
    visual: (
      <>
        <MemBox type="int" name="age" value="19" size={4} note="4 bytes" />
        <MemBox type="int" name="roll" value="23" size={4} note="4 bytes" />
      </>
    ),
  },
  {
    mood: 'talk',
    title: 'Numbers with a point go in a float box',
    text: (
      <>
        Price ₹15.50, height 1.68 m, CGPA 8.47. Has a decimal point? Use <b>float</b>. Need it super exact, like π to 15 digits? Use the bigger box:{' '}
        <b>double</b>.
      </>
    ),
    visual: (
      <>
        <MemBox type="float" name="price" value="15.50" size={4} note="4 bytes · ~7 digits" />
        <MemBox type="double" name="pi" value="3.14159265358979" size={8} note="8 bytes · ~16 digits" />
      </>
    ),
  },
  {
    mood: 'wave',
    title: 'One letter goes in a tiny char box',
    text: (
      <>
        Grade A, section B, answer y or n. Just one character, written in single quotes: <b>'A'</b>. This is a <b>char</b>, my smallest box.
      </>
    ),
    visual: (
      <>
        <MemBox type="char" name="grade" value="'A'" size={1} note="1 byte" />
        <MemBox type="char" name="answer" value="'y'" size={1} note="1 byte" />
      </>
    ),
  },
  {
    mood: 'sad',
    title: 'Wrong box? Things get lost',
    text: (
      <>
        If you put <b>85.75</b> into an int box, the decimal part doesn't fit. It just falls off, and the box keeps only <b>85</b>. No warning!
      </>
    ),
    visual: (
      <>
        <div className="cut-demo" aria-hidden>
          <span className="keep">85</span>
          <span className="scissors">✂</span>
          <span className="drop">.75</span>
        </div>
        <MemBox type="int" name="marks" value="85" bad note="lost .75" />
      </>
    ),
  },
  {
    mood: 'celebrate',
    title: 'Now say it in C',
    text: (
      <>
        Type first, then name, then value. That's all a declaration is. You now know the 4 basic boxes of C!
      </>
    ),
    visual: <div className="mini-code">{"int   age   = 19;\nfloat price = 15.50;\nchar  grade = 'A';\ndouble pi   = 3.14159265358979;"}</div>,
  },
];

type TypeName = 'int' | 'float' | 'double' | 'char';

const TYPES: Record<TypeName, { stores: string; bytes: number; range: string; spec: string; decl: string; uses: string; precision?: string }> = {
  int: {
    stores: 'Whole numbers, positive or negative, with no decimal point.',
    bytes: 4,
    range: '-2,147,483,648 to 2,147,483,647',
    spec: '%d',
    decl: 'int age = 19;',
    uses: 'Age, roll number, marks, number of students, year',
  },
  float: {
    stores: 'Numbers with a decimal point, with about 6–7 correct digits.',
    bytes: 4,
    range: 'about ±3.4 × 10³⁸',
    spec: '%f',
    decl: 'float price = 15.50;',
    uses: 'Price, percentage, height, temperature, CGPA',
    precision: '6–7 digits',
  },
  double: {
    stores: 'Decimal numbers with double the precision of float: about 15–16 correct digits.',
    bytes: 8,
    range: 'about ±1.7 × 10³⁰⁸',
    spec: '%lf (scanf) · %f (printf)',
    decl: 'double pi = 3.141592653589793;',
    uses: 'Scientific values, bank interest, distances, anything needing accuracy',
    precision: '15–16 digits',
  },
  char: {
    stores: 'A single character: a letter, digit or symbol. Stored as a number (its ASCII code).',
    bytes: 1,
    range: '-128 to 127',
    spec: '%c',
    decl: "char grade = 'A';",
    uses: "Grade 'A', answer 'y' or 'n', gender 'F', section 'B'",
  },
};

const GAME = [
  { what: 'Your age', val: '19', answer: 'int', why: 'Age is a whole number. Use int.' },
  { what: 'Price of a samosa', val: '15.50', answer: 'float', why: 'It has a decimal part, so it needs float (or double).' },
  { what: 'Exam grade', val: "'A'", answer: 'char', why: 'A single letter is a char. Notice the single quotes.' },
  { what: 'Value of π to 15 digits', val: '3.141592653589793', answer: 'double', why: 'float only keeps 6–7 correct digits. For 15 digits you need double.' },
  { what: 'Students in your college', val: '2450', answer: 'int', why: 'A count of things is always a whole number: int.' },
  { what: 'Your CGPA', val: '8.47', answer: 'float', why: 'CGPA has decimals. float is enough for two decimal places.' },
] as const;

export function DataTypes({ complete }: LessonContentProps) {
  return (
    <>
      <Section eyebrow="Start here" title="The easy version first">
        <StoryMode id="data-types" panels={STORY} />
      </Section>

      <Section eyebrow="Why types?" title="Every value needs the right container">
        <p>
          Before C stores a value, it needs to know two things: <strong>how much memory</strong> to set aside, and <strong>what kind of value</strong> it is (whole
          number, decimal, or character). The <strong>data type</strong> tells it both.
        </p>
        <Callout kind="analogy">
          You don't pour tea into an envelope or post a letter in a water bottle. Each thing has a container that fits it. In C, <code>int</code>,{' '}
          <code>float</code>, <code>double</code> and <code>char</code> are the containers.
        </Callout>
      </Section>

      <Section eyebrow="The four basic types" title="int, float, double and char">
        <p>Click each type to see what it stores, how much memory it uses and when to use it.</p>
        <TypeExplorer />
        <p className="text-sm muted">Sizes shown are for most modern 64-bit computers. You can check them yourself with sizeof:</p>
        <div className="grid-2" style={{ gap: 12 }}>
          <CodeBlock lang="c" lines={['printf("%zu\\n", sizeof(int));', 'printf("%zu\\n", sizeof(float));', 'printf("%zu\\n", sizeof(double));', 'printf("%zu\\n", sizeof(char));']} />
          <Terminal lines={[{ text: '4' }, { text: '4' }, { text: '8' }, { text: '1' }]} />
        </div>
      </Section>

      <Section eyebrow="Look inside" title="What the box really holds: bits">
        <p>
          Every box is made of tiny switches called <strong>bits</strong>, each 0 or 1. Pick a type and a value to see the exact switches the computer uses.
          This is why an int needs 4 bytes and a char only 1.
        </p>
        <TryIt title="Bit viewer" hint="Try int 19, then -1. Then try float 0.1 and see that it isn't exactly 0.1.">
          <BitViewer />
        </TryIt>
      </Section>

      <Section eyebrow="char up close" title="Every character is a number">
        <p>
          A char box stores a small number, and every letter has its own number called its <strong>ASCII code</strong>. Click any character to see its number
          and its bits.
        </p>
        <TryIt title="ASCII explorer" hint="Compare 'A' and 'a'. What's the difference between them?">
          <AsciiExplorer />
        </TryIt>
      </Section>

      <Section eyebrow="Never confused again" title="Find the type in 3 questions">
        <p>Not sure which type to use? Answer these questions about your value, and Bit will tell you the type.</p>
        <TryIt title="Type finder" hint="Pick an example value or answer the questions yourself.">
          <TypeFinder />
        </TryIt>
      </Section>

      <Section eyebrow="Practice" title="Choose the right type">
        <TryIt title="Pick a data type for each value" hint="Think: whole number, decimal, very precise decimal, or a single character?">
          <TypeGame />
        </TryIt>
      </Section>

      <Section eyebrow="Real life" title="Decode your college ID card">
        <p>
          Every app you use stores data in these types. Here is a student ID card. Click each field and decide which C type it should be. Watch out for the
          tricky ones!
        </p>
        <IdCardDecoder />
        <Callout kind="tip">
          A new type appears here: <strong>text</strong>. Many characters together, like a name, are stored as a <code>char</code> array:{' '}
          <code>char name[30];</code>. You'll learn arrays later; for now remember that text is printed with <code>%s</code>.
        </Callout>
      </Section>

      <Section eyebrow="Watch out" title="What happens with the wrong type">
        <p>
          If you put a decimal number in an <code>int</code>, C does not round it and does not complain. It silently <strong>drops everything after the
          decimal point</strong>.
        </p>
        <TryIt title="Store a decimal in an int" hint="Type any decimal number.">
          <Truncation />
        </TryIt>
        <p>
          The same happens with precision. <code>float</code> only keeps about 7 correct digits, so long decimals get changed. <code>double</code> keeps about 16.
        </p>
        <div className="grid-2" style={{ gap: 12 }}>
          <CodeBlock lang="c" lines={['float  f = 3.141592653589793;', 'double d = 3.141592653589793;', 'printf("%.10f\\n", f);', 'printf("%.10f\\n", d);']} />
          <Terminal
            lines={[
              { text: Math.fround(3.141592653589793).toFixed(10) + '   ← float: wrong after 7 digits' },
              { text: (3.141592653589793).toFixed(10) + '   ← double: correct' },
            ]}
          />
        </div>
        <Callout kind="mistake">
          <code>int percentage = 87.6;</code> stores <strong>87</strong>. Choose <code>float</code> for anything that can have a decimal part, like marks out of
          100 with half marks, percentages or money.
        </Callout>
        <Callout kind="remember" title="char is secretly a number">
          Every character has a number called its <strong>ASCII code</strong>. <code>'A'</code> is 65, <code>'B'</code> is 66, <code>'a'</code> is 97 and{' '}
          <code>'0'</code> is 48. That is why a char takes only 1 byte.
        </Callout>
      </Section>

      <Section eyebrow="Box too small?" title="Overflow: when the number doesn't fit">
        <p>
          Every type has a biggest value. Go one past it and the number <strong>wraps around</strong> to the most negative value, like a bike's distance meter
          rolling from 99999 back to 00000. Keep adding and watch.
        </p>
        <TryIt title="Overflow meter" hint="Start with char: it overflows quickly, after 127.">
          <Odometer />
        </TryIt>
      </Section>

      <Section eyebrow="Going further" title="Size modifiers">
        <p>You can make int bigger, smaller or positive-only with these keywords. You will mostly use plain int, but you will see these in programs:</p>
        <div className="card table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Type</th>
                <th>Size</th>
                <th>Range</th>
                <th>Specifier</th>
              </tr>
            </thead>
            <tbody>
              <tr><td className="strong"><code>short</code></td><td>2 bytes</td><td>-32,768 to 32,767</td><td><code>%hd</code></td></tr>
              <tr><td className="strong"><code>int</code></td><td>4 bytes</td><td>about ±2.1 billion</td><td><code>%d</code></td></tr>
              <tr><td className="strong"><code>unsigned int</code></td><td>4 bytes</td><td>0 to 4,294,967,295</td><td><code>%u</code></td></tr>
              <tr><td className="strong"><code>long long</code></td><td>8 bytes</td><td>about ±9.2 × 10¹⁸</td><td><code>%lld</code></td></tr>
            </tbody>
          </table>
        </div>
        <Callout kind="tip">
          A 10-digit mobile number like 9876543210 is bigger than the largest int (about 2.1 billion). Use <code>long long</code>, or better, store it as text,
          because you never do maths with a phone number.
        </Callout>
      </Section>

      <Section eyebrow="Guided practice" title="Complete the program">
        <FillBlanks
          id="data-types"
          task={
            <>
              A student profile needs: age <b>19</b>, height <b>1.68</b> m, section <b>'B'</b> and the speed of light <b>299792458.0</b> m/s (very precise). Pick
              the right type for each line.
            </>
          }
          lines={[
            [{ id: 't1', options: ['int', 'float', 'double', 'char'], answer: 'int', hint: 'Age is a whole number.' }, ' age = 19;'],
            [{ id: 't2', options: ['int', 'float', 'double', 'char'], answer: 'float', hint: 'Height has a decimal point. A normal decimal fits in a float.' }, ' height = 1.68;'],
            [{ id: 't3', options: ['int', 'float', 'double', 'char'], answer: 'char', hint: "A single letter in single quotes is a char." }, " section = 'B';"],
            [{ id: 't4', options: ['int', 'float', 'double', 'char'], answer: 'double', hint: 'This needs many correct digits, which only double can keep.' }, ' light = 299792458.0;'],
          ]}
        />
      </Section>

      <Section eyebrow="Remember it" title="Flashcards">
        <p>Read the question, answer it in your head, then flip. Mark the ones you knew. Keep going until you know them all.</p>
        <FlashCards id="data-types" cards={DATA_FLASH} />
      </Section>

      <Section eyebrow="Revise in 30 seconds" title="Cheat sheet and common doubts">
        <CheatSheet
          title="Data types in one look"
          rows={[
            { left: <code>int</code>, right: 'Whole numbers · 4 bytes · age, marks, count · %d' },
            { left: <code>float</code>, right: 'Decimals · 4 bytes · about 7 digits · price, height · %f' },
            { left: <code>double</code>, right: 'Precise decimals · 8 bytes · about 16 digits · π, science · %lf / %f' },
            { left: <code>char</code>, right: "One character · 1 byte · 'A', 'y' · %c" },
          ]}
          trick={
            <>
              <b>int</b> = <b>int</b>eger (whole). <b>float</b> = the decimal point "floats". <b>double</b> = <b>double</b> the precision.{' '}
              <b>char</b> = <b>char</b>acter. Ask: <i>Letter? Decimal? Very precise?</i>
            </>
          }
        />
        <Doubts
          items={[
            {
              q: 'Why not just use double for everything?',
              a: (
                <p>
                  You can, and it works. But double uses twice the memory of float, and for whole numbers int is faster and exact. Choosing the right type
                  shows the reader what kind of value it is.
                </p>
              ),
            },
            {
              q: 'Is 5.0 an int?',
              a: (
                <p>
                  No. Any number with a decimal point is a decimal value in C, even if the decimal part is zero. <code>5</code> is an int, <code>5.0</code> is a
                  double.
                </p>
              ),
            },
            {
              q: "Why does char use 'single quotes' and text use \"double quotes\"?",
              a: (
                <p>
                  Single quotes hold exactly one character: <code>'A'</code>. Double quotes hold text (a string) of any length: <code>"Aditi"</code>. Writing{' '}
                  <code>'Aditi'</code> is a mistake.
                </p>
              ),
            },
            {
              q: 'Can int store my phone number?',
              a: (
                <p>
                  No. int stops at about 2.1 billion, and a 10-digit number like 9876543210 is bigger. Store phone numbers as text, since you never do maths with
                  them.
                </p>
              ),
            },
            {
              q: 'What happens if a number is too big for int?',
              a: (
                <p>
                  It <b>overflows</b>: the value wraps around to a negative number. 2147483647 + 1 becomes −2147483648. C does not warn you at run time.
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
            q: 'Which data type should store the number of books in a library?',
            options: ['int', 'float', 'char', 'double'],
            answer: 0,
            explain: 'A count is always a whole number, so int is the right choice.',
          },
          {
            q: 'What value is stored here?',
            code: <CodeBlock lang="c" lines={['int marks = 92.8;']} showNumbers={false} />,
            options: ['92.8', '93', '92', 'An error'],
            answer: 2,
            explain: 'int drops the decimal part without rounding. 92.8 becomes 92.',
          },
          {
            q: 'How much memory does a char use?',
            options: ['1 byte', '2 bytes', '4 bytes', '8 bytes'],
            answer: 0,
            explain: 'A char is 1 byte (8 bits), enough for the 128 ASCII characters.',
          },
          {
            q: 'You need 12 correct decimal places for a physics value. Which type?',
            options: ['float', 'int', 'double', 'char'],
            answer: 2,
            explain: 'float keeps only 6–7 correct digits. double keeps about 15–16.',
          },
        ]}
      />
    </>
  );
}

function TypeExplorer() {
  const [sel, setSel] = useState<TypeName>('int');
  const t = TYPES[sel];
  return (
    <div className="stack-sm" style={{ gap: 16 }}>
      <div className="type-grid" role="tablist">
        {(Object.keys(TYPES) as TypeName[]).map((k) => (
          <button key={k} role="tab" aria-selected={sel === k} className={`type-card ${sel === k ? 'on' : ''}`} onClick={() => setSel(k)}>
            <span className="kw">{k}</span>
            <span className="ex">{TYPES[k].decl}</span>
            <span className="bytes" aria-label={`${TYPES[k].bytes} bytes`} key={sel === k ? 'on' : 'off'}>
              {Array.from({ length: TYPES[k].bytes }, (_, i) => (
                <i key={i} style={{ animationDelay: `${i * 70}ms` }} />
              ))}
            </span>
          </button>
        ))}
      </div>
      <div className="card anim-fade-up" key={sel}>
        <div className="card-body" style={{ gap: 14 }}>
          <div className="row" style={{ gap: 14 }}>
            <span className="label">In memory:</span>
            <span className="bytes big">
              {Array.from({ length: t.bytes }, (_, i) => (
                <i key={i} style={{ animationDelay: `${150 + i * 110}ms` }} title={`byte ${i + 1}`} />
              ))}
            </span>
            <span className="text-sm muted">
              {t.bytes} × 8 = {t.bytes * 8} bits
            </span>
          </div>
          <p style={{ fontSize: 'var(--text-lg)', color: 'var(--gray-800)' }}>
            <code>{sel}</code> stores {t.stores.charAt(0).toLowerCase() + t.stores.slice(1)}
          </p>
          <div className="type-detail">
            <div className="kv">
              <span>SIZE</span>
              <b>
                {t.bytes} byte{t.bytes > 1 ? 's' : ''} ({t.bytes * 8} bits)
              </b>
            </div>
            <div className="kv">
              <span>RANGE</span>
              <b>{t.range}</b>
            </div>
            <div className="kv">
              <span>FORMAT SPECIFIER</span>
              <b>{t.spec}</b>
            </div>
            {t.precision && (
              <div className="kv">
                <span>CORRECT DIGITS</span>
                <b>{t.precision}</b>
              </div>
            )}
          </div>
          <div className="text-sm">
            <b>Use it for: </b>
            <span className="muted">{t.uses}</span>
          </div>
          <CodeBlock lang="c" lines={[t.decl]} showNumbers={false} />
        </div>
      </div>
    </div>
  );
}

const FINDER_QS = [
  { q: "Is it a single letter, digit or symbol, like 'A', 'y' or '#'?", yes: 'char' as const },
  { q: 'Does it have (or could it have) a decimal point, like 49.50?', no: 'int' as const },
  { q: 'Do you need more than 7 correct digits, like π = 3.14159265358979?', yes: 'double' as const, no: 'float' as const },
];
const FINDER_EXAMPLES: { label: string; answers: boolean[] }[] = [
  { label: 'Age 19', answers: [false, false] },
  { label: 'Price 49.50', answers: [false, true, false] },
  { label: "Grade 'A'", answers: [true] },
  { label: 'π to 15 digits', answers: [false, true, true] },
  { label: 'Temperature 36.6', answers: [false, true, false] },
  { label: 'Students 2450', answers: [false, false] },
];
const FINDER_WHY: Record<TypeName, string> = {
  char: 'One character fits in a char. Remember the single quotes.',
  int: 'A whole number with no decimal part goes in an int.',
  float: 'A decimal value that needs about 7 digits or fewer fits in a float.',
  double: 'Lots of correct digits need the bigger, more precise double.',
};

function TypeFinder() {
  const { award } = useProgress();
  const [answers, setAnswers] = useState<boolean[]>([]);
  const [example, setExample] = useState<string | null>(null);

  let result: TypeName | null = null;
  answers.forEach((a, i) => {
    const q = FINDER_QS[i];
    if (!result) result = a ? (q.yes ?? null) : (q.no ?? null);
  });
  const shown = result ? answers.length : Math.min(answers.length + 1, FINDER_QS.length);

  const answer = (i: number, v: boolean) => {
    const next = [...answers.slice(0, i), v];
    setAnswers(next);
    setExample(null);
    award('type-finder', 5, 'Used the type finder');
  };

  return (
    <div className="finder">
      <div className="presets">
        {FINDER_EXAMPLES.map((e) => (
          <button
            key={e.label}
            onClick={() => {
              setAnswers(e.answers);
              setExample(e.label);
              award('type-finder', 5, 'Used the type finder');
            }}
          >
            {e.label}
          </button>
        ))}
        <button onClick={() => { setAnswers([]); setExample(null); }}>Start over</button>
      </div>
      {FINDER_QS.slice(0, shown).map((q, i) => (
        <div className="finder-q anim-fade-up" key={`${i}-${example}`}>
          <span className="q-num">{i + 1}</span>
          <span style={{ flex: '1 1 240px' }}>{q.q}</span>
          <div className="seg answered">
            <button className={answers[i] === true ? 'on' : ''} onClick={() => answer(i, true)}>
              Yes
            </button>
            <button className={answers[i] === false ? 'on' : ''} onClick={() => answer(i, false)}>
              No
            </button>
          </div>
        </div>
      ))}
      {result && (
        <div className="finder-result anim-pop" key={`${result}-${example}`}>
          <Robot mood="happy" size={56} />
          <div>
            <div className="text-sm muted">{example ? `${example} →` : 'Use'}</div>
            <div className="kw">{result}</div>
            <div className="text-sm">{FINDER_WHY[result as TypeName]}</div>
          </div>
        </div>
      )}
    </div>
  );
}

function TypeGame() {
  const { award } = useProgress();
  const items = useMemo(() => shuffle([...GAME]), []);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const correct = items.filter((it) => answers[it.what] === it.answer).length;
  const choose = (what: string, type: string) => {
    const next = { ...answers, [what]: type };
    setAnswers(next);
    if (items.every((it) => next[it.what] === it.answer)) award('type-game', 15, 'Picked every type right');
  };
  return (
    <div className="sort-game">
      {items.map((it) => {
        const a = answers[it.what];
        const state = a ? (a === it.answer ? 'right' : 'wrong') : '';
        return (
          <div key={`${it.what}-${a ?? ''}`} className={`sort-item ${state} ${state === 'wrong' ? 'anim-shake' : state === 'right' ? 'anim-pop' : ''}`}>
            <div>
              <div className="what">{it.what}</div>
              <div className="val">{it.val}</div>
            </div>
            <div className="seg" role="radiogroup" aria-label={`Type for ${it.what}`}>
              {(['int', 'float', 'double', 'char'] as const).map((t) => (
                <button key={t} role="radio" aria-checked={a === t} className={a === t ? 'on' : ''} onClick={() => choose(it.what, t)}>
                  {t}
                </button>
              ))}
            </div>
            {state && (
              <div className="why row" style={{ gap: 8 }}>
                {state === 'right' ? <CheckCircle2 style={{ width: 18, color: 'var(--success-600)' }} /> : <XCircle style={{ width: 18, color: 'var(--error-600)' }} />}
                {state === 'right' ? it.why : `Not ${a}. Is the value a whole number, a decimal, or a character?`}
              </div>
            )}
          </div>
        );
      })}
      <p className="text-sm muted">
        {correct} of {items.length} correct
      </p>
    </div>
  );
}

function Truncation() {
  const [v, setV] = useState('85.75');
  const num = Number(v);
  const valid = v.trim() !== '' && Number.isFinite(num);
  const asInt = valid ? Math.trunc(num) : null;
  return (
    <div className="stack-sm" style={{ gap: 14 }}>
      <label className="field">
        Value
        <input className="input" id="trunc-value" style={{ width: 160 }} value={v} onChange={(e) => setV(e.target.value)} />
      </label>
      <div className="grid-2" style={{ gap: 12 }}>
        <CodeBlock lang="c" lines={[`int   x = ${valid ? v : '?'};`, `float y = ${valid ? v : '?'};`, 'printf("%d\\n", x);', 'printf("%f\\n", y);']} />
        <Terminal lines={valid ? [{ text: String(asInt) }, { text: Math.fround(num).toFixed(6) }] : [{ kind: 'err', text: 'Type a number like 85.75' }]} />
      </div>
      {valid && !Number.isInteger(num) && v.includes('.') && (
        <>
          <div className="cut-demo" key={v} aria-hidden>
            <span className="keep">{v.split('.')[0]}</span>
            <span className="scissors">✂</span>
            <span className="drop">.{v.split('.')[1]}</span>
            <span className="muted text-sm" style={{ fontFamily: 'var(--font-body)', fontWeight: 500, marginLeft: 16 }}>
              → int keeps {asInt}
            </span>
          </div>
          <p className="text-sm">
            The int kept <b>{asInt}</b>. The <b>.{v.split('.')[1]}</b> part was cut off and thrown away, not rounded.
          </p>
        </>
      )}
    </div>
  );
}
