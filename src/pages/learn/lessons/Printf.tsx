import { useEffect, useState, type ReactNode } from 'react';
import { CheckCircle2, Eye, EyeOff } from 'lucide-react';
import { Callout, Quiz, Section, Terminal, TryIt } from '@/components/learn/LessonKit';
import { CodeBlock } from '@/components/ui/CodeBlock';
import { formatPrintf, runPrintfLine, type CValue } from '@/lib/cprintf';
import { useProgress } from '@/lib/progress';
import { PrintfAnimator, TypeOut } from '@/components/learn/PrintfAnimator';
import { Robot } from '@/components/learn/Robot';
import { CheatSheet, Doubts, FillBlanks, Formula, MemBox, StoryMode, type StoryPanel } from '@/components/learn/EasyKit';
import { BugHunt, FlashCards, PredictOutput } from '@/components/learn/ExtraKit';
import { CursorWalker, PRINTF_BUGS, PRINTF_FLASH, PRINTF_PREDICT, ReceiptBuilder } from './extras/PrintfExtra';
import type { LessonContentProps } from '../LessonPage';

const PRINTF_STORY: StoryPanel[] = [
  {
    mood: 'talk',
    title: 'printf is how I talk',
    text: (
      <>
        Whatever you put inside the double quotes, I say it on the screen, <b>exactly</b> as written. Spaces, spelling, everything.
      </>
    ),
    visual: (
      <>
        <div className="mini-code">printf("Hello, friend!");</div>
        <span className="arrow-big">→</span>
        <div className="mini-screen">Hello, friend!</div>
      </>
    ),
  },
  {
    mood: 'think',
    title: 'I never press Enter on my own',
    text: (
      <>
        Two printf lines without <b>\n</b> end up stuck together. <b>\n</b> means "press Enter". Put it where you want the next line to start.
      </>
    ),
    visual: (
      <>
        <div className="stack-sm" style={{ gap: 6 }}>
          <div className="mini-code">{'printf("Hi");\nprintf("Bye");'}</div>
          <div className="mini-screen">HiBye</div>
        </div>
        <div className="stack-sm" style={{ gap: 6 }}>
          <div className="mini-code">{'printf("Hi\\n");\nprintf("Bye\\n");'}</div>
          <div className="mini-screen">{'Hi\nBye'}</div>
        </div>
      </>
    ),
  },
  {
    mood: 'talk',
    title: 'To say a value, leave a blank',
    text: (
      <>
        It's like a form: <b>Age: ____</b>. In printf, the blank is written <b>%d</b> (a blank for a whole number). I'll fill it in later.
      </>
    ),
    visual: (
      <div className="form-blank">
        Age: <span className="blank-line">%d</span> years
      </div>
    ),
  },
  {
    mood: 'work',
    title: 'Then tell me which box fills the blank',
    text: (
      <>
        After the text, put a comma and the variable name. I open that box, take the value, and put it in the blank.
      </>
    ),
    visual: (
      <>
        <MemBox type="int" name="age" value="19" />
        <span className="arrow-big">→</span>
        <div className="mini-code">printf("Age: %d years", age);</div>
        <span className="arrow-big">→</span>
        <div className="mini-screen">Age: 19 years</div>
      </>
    ),
  },
  {
    mood: 'happy',
    title: 'Many blanks? I fill them in order',
    text: (
      <>
        First blank gets the first value, second blank gets the second. Each blank must match its type: <b>%s</b> for text, <b>%d</b> for int, <b>%c</b>{' '}
        for char, <b>%f</b> for decimals.
      </>
    ),
    visual: (
      <>
        <div className="mini-code">printf("%s got %d, grade %c", name, marks, grade);</div>
        <span className="arrow-big">→</span>
        <div className="mini-screen">Aditi got 87, grade A</div>
      </>
    ),
  },
  {
    mood: 'celebrate',
    title: 'Make decimals neat with %.2f',
    text: (
      <>
        <b>%f</b> always shows 6 decimals. Add <b>.2</b> to keep only 2, perfect for money: <b>%.2f</b>.
      </>
    ),
    visual: (
      <>
        <div className="stack-sm" style={{ gap: 6 }}>
          <div className="mini-code">printf("%f", price);</div>
          <div className="mini-screen">49.500000</div>
        </div>
        <div className="stack-sm" style={{ gap: 6 }}>
          <div className="mini-code">printf("%.2f", price);</div>
          <div className="mini-screen">49.50</div>
        </div>
      </>
    ),
  },
];

const LAB_VARS: Record<string, CValue> = {
  age: { type: 'int', value: 19 },
  marks: { type: 'int', value: 87 },
  a: { type: 'int', value: 7 },
  b: { type: 'int', value: 2 },
  price: { type: 'float', value: Math.fround(49.99) },
  cgpa: { type: 'float', value: Math.fround(8.47) },
  grade: { type: 'char', value: 65 },
  name: { type: 'string', value: 'Aditi' },
};
const LAB_DECLS = ['int age = 19, marks = 87, a = 7, b = 2;', 'float price = 49.99, cgpa = 8.47;', "char grade = 'A';", 'char name[] = "Aditi";'];

const PRESETS = [
  'printf("Hello, %s!\\n", name);',
  'printf("Age: %d, Grade: %c\\n", age, grade);',
  'printf("Price: %.2f\\n", price);',
  'printf("Next year: %d\\n", age + 1);',
  'printf("%d / %d = %d\\n", a, b, a / b);',
  'printf("Name\\tMarks\\n%s\\t%d\\n", name, marks);',
  'printf("[%5d] [%-5d] [%05d]\\n", age, age, age);',
  'printf("%d\\n", price);',
];

const CHALLENGES = [
  { id: 'c1', target: 'Welcome, Aditi!\n', hint: 'Use %s with the variable name, and end with \\n.' },
  { id: 'c2', target: 'Total: Rs. 49.99\n', hint: 'Use price with exactly 2 decimal places: %.2f' },
  { id: 'c3', target: 'Aditi scored 87%\n', hint: 'To print a % sign, write %% in the format string.' },
];

/** Renders output with optional visible whitespace. */
function Screen({ text, show, cursor = true }: { text: string; show: boolean; cursor?: boolean }) {
  const nodes: ReactNode[] = [];
  if (show) {
    text.split('').forEach((ch, i) => {
      if (ch === ' ') nodes.push(<span key={i} className="ws">·</span>);
      else if (ch === '\t') nodes.push(<span key={i} className="ws">{'→\t'}</span>);
      else if (ch === '\n') nodes.push(<span key={i}><span className="ws">↵</span>{'\n'}</span>);
      else nodes.push(ch);
    });
  } else nodes.push(text);
  return (
    <div className="out-screen" style={{ tabSize: 8 }}>
      {nodes}
      {cursor && <span className="cursor" aria-hidden />}
    </div>
  );
}

export function Printf({ complete }: LessonContentProps) {
  return (
    <>
      <Section eyebrow="Start here" title="The easy version first">
        <StoryMode id="printf" panels={PRINTF_STORY} />
        <Formula
          label="The only pattern you need"
          code={'printf("text %d more text\\n", value);'}
          parts={[
            { text: '"text"', explain: 'what to say, in double quotes', color: '#f5c76a' },
            { text: '%d', explain: 'a blank for a value', color: '#ffd98f' },
            { text: '\\n', explain: 'go to the next line', color: '#ff9e6b' },
            { text: 'value', explain: 'what fills the blank', color: '#7cb7ff' },
            { text: ';', explain: 'end of the line', color: '#d7deea' },
          ]}
        />
      </Section>

      <Section eyebrow="The basics" title="printf prints exactly what you write">
        <p>
          <code>printf</code> (print formatted) shows text on the screen. Whatever is inside the double quotes is printed <strong>exactly</strong>, character by
          character. It does <strong>not</strong> move to a new line by itself.
        </p>
        <div className="grid-2" style={{ gap: 12 }}>
          <CodeBlock lang="c" lines={['printf("Hello");', 'printf("World");']} />
          <TypeOut text="HelloWorld" />
        </div>
        <p>
          Both words end up on the same line, with no space. To move to the next line, add <code>\n</code>:
        </p>
        <div className="grid-2" style={{ gap: 12 }}>
          <CodeBlock lang="c" lines={['printf("Hello\\n");', 'printf("World\\n");']} />
          <TypeOut text={'Hello\nWorld\n'} />
        </div>
      </Section>

      <Section eyebrow="See it happen" title="Watch the cursor move">
        <p>
          The screen has an invisible <strong>cursor</strong>, like the blinking line when you type in WhatsApp. printf puts each character where the cursor
          is, then moves the cursor right. <code>\n</code> and <code>\t</code> don't print anything; they only <strong>move</strong> the cursor.
        </p>
        <TryIt title="Cursor walker" hint="Press Play, or go one character at a time. Try every example.">
          <CursorWalker />
        </TryIt>
      </Section>

      <Section eyebrow="Special characters" title="Escape sequences">
        <p>
          Some characters can't be typed directly inside quotes. You write them with a backslash <code>\</code>. These are called{' '}
          <strong>escape sequences</strong>.
        </p>
        <div className="escape-grid">
          {[
            ['\\n', 'New line'],
            ['\\t', 'Tab (jumps to the next column)'],
            ['\\\\', 'A backslash \\'],
            ['\\"', 'A double quote inside text'],
            ["\\'", 'A single quote'],
            ['%%', 'A percent sign (in printf)'],
          ].map(([c, d]) => (
            <div className="escape" key={c}>
              <code>{c}</code>
              <span>{d}</span>
            </div>
          ))}
        </div>
        <div className="grid-2" style={{ gap: 12 }}>
          <CodeBlock lang="c" lines={['printf("Name\\tMarks\\n");', 'printf("Ravi\\t92\\n");', 'printf("She said \\"Hi\\"\\n");', 'printf("100%% done\\n");']} />
          <TypeOut text={'Name\tMarks\nRavi\t92\nShe said "Hi"\n100% done\n'} speed={25} />
        </div>
      </Section>

      <Section eyebrow="Text + values" title="Printing variables">
        <p>
          Put a format specifier where the value should appear, then list the values after the format string, separated by commas. You can also print the
          result of a calculation directly.
        </p>
        <div className="grid-2" style={{ gap: 12 }}>
          <CodeBlock
            lang="c"
            lines={['int marks = 87;', 'char grade = \'A\';', '', 'printf("Marks: %d\\n", marks);', 'printf("Grade: %c\\n", grade);', 'printf("Out of 50: %d\\n", marks / 2);']}
          />
          <TypeOut text={'Marks: 87\nGrade: A\nOut of 50: 43\n'} speed={25} />
        </div>
        <p>Here is what printf does inside, step by step:</p>
        <PrintfAnimator
          format={'Marks: %d, Grade: %c\n'}
          args={[
            { name: 'marks', value: { type: 'int', value: 87 } },
            { name: 'grade', value: { type: 'char', value: 65 } },
          ]}
        />
        <Callout kind="mistake">
          <code>87 / 2</code> printed 43, not 43.5. Dividing two ints gives an int in C. You will learn why in the Operators module.
        </Callout>
      </Section>

      <Section eyebrow="Formatting" title="Width, alignment and decimal places">
        <p>
          Between <code>%</code> and the letter you can add a <strong>width</strong> (minimum number of characters) and a <strong>precision</strong> (digits after
          the decimal point). This is how you print neat tables and money values.
        </p>
        <TryIt title="Format builder" hint="Change the settings and watch the format string and output. Spaces are shown as dots.">
          <FormatBuilder />
        </TryIt>
        <div className="card table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Format</th>
                <th>Value</th>
                <th>Output</th>
                <th>Meaning</th>
              </tr>
            </thead>
            <tbody>
              {(
                [
                  ['%.2f', { type: 'float', value: Math.fround(3.14159) }, '2 digits after the point'],
                  ['%8.2f', { type: 'float', value: Math.fround(3.14159) }, 'width 8, right-aligned'],
                  ['%5d', { type: 'int', value: 42 }, 'width 5, right-aligned'],
                  ['%-5d|', { type: 'int', value: 42 }, 'width 5, left-aligned'],
                  ['%05d', { type: 'int', value: 42 }, 'pad with zeros'],
                  ['%-8s|', { type: 'string', value: 'Ravi' }, 'text, left-aligned'],
                ] as [string, CValue, string][]
              ).map(([f, v, m]) => (
                <tr key={f}>
                  <td className="strong">
                    <code>{f}</code>
                  </td>
                  <td style={{ fontFamily: 'var(--font-mono)' }}>{v.type === 'string' ? `"${v.value}"` : v.type === 'float' ? '3.14159' : String(v.value)}</td>
                  <td style={{ fontFamily: 'var(--font-mono)', whiteSpace: 'pre' }}>{formatPrintf(f, [v]).output.replace(/ /g, '·')}</td>
                  <td>{m}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <Section eyebrow="Real life" title="Print a neat canteen bill">
        <p>
          Width and decimals are not just for exams. Every bill, mark sheet and bank statement uses them to line up columns. Switch between the two versions
          and watch the receipt.
        </p>
        <TryIt title="Receipt builder" hint="Click 'With width', then move the sliders.">
          <ReceiptBuilder />
        </TryIt>
      </Section>

      <Section eyebrow="Guided practice" title="Complete the program">
        <FillBlanks
          id="printf"
          task={
            <>
              Make the program print a report card exactly like this:
              <div className="out-screen" style={{ marginTop: 8 }}>
                {'Name: Aditi\nMarks: 87\nAverage: 86.67\n'}
              </div>
            </>
          }
          lines={[
            ['char name[] = "Aditi";'],
            ['int marks = 87;'],
            ['float avg = 86.666;'],
            [
              'printf("Name: ',
              { id: 'p1', options: ['%d', '%s', '%c', '%f'], answer: '%s', hint: 'name is text (a string). Text uses %s.' },
              '\\n", name);',
            ],
            [
              'printf("Marks: %d\\n", ',
              { id: 'p2', options: ['marks', '"marks"', '&marks', '87.0'], answer: 'marks', hint: 'Give printf the variable name, without quotes or &. Quotes would print the word itself.' },
              ');',
            ],
            [
              'printf("Average: ',
              { id: 'p3', options: ['%f', '%.2f', '%d', '%2f'], answer: '%.2f', hint: 'The target shows exactly 2 digits after the point: %.2f' },
              { id: 'p4', options: ['\\n', '/n', 'n', '\\t'], answer: '\\n', hint: 'A new line is written with a backslash: \\n' },
              '", avg);',
            ],
          ]}
          output={'Name: Aditi\nMarks: 87\nAverage: 86.67\n'}
        />
      </Section>

      <Section eyebrow="Think like the computer" title="Predict the output">
        <p>
          Read the code, then type exactly what will appear on the screen, before running anything. This is the best way to check you really understand
          printf. 8 levels, from easy to tricky.
        </p>
        <PredictOutput id="printf" levels={PRINTF_PREDICT} />
      </Section>

      <Section eyebrow="Practice" title="printf lab">
        <p>Write any printf statement using the variables below. The output and any compiler warnings update as you type.</p>
        <TryIt title="Write your own printf" hint="Click an example to load it, then change it.">
          <PrintfLab />
        </TryIt>
      </Section>

      <Section eyebrow="Challenges" title="Make the exact output">
        <p>Write one printf statement that prints exactly the target text. Spaces and new lines must match.</p>
        {CHALLENGES.map((c, i) => (
          <Challenge key={c.id} n={i + 1} {...c} />
        ))}
      </Section>

      <Section eyebrow="Debugging" title="Bug hunt: find the mistake">
        <p>Each line below has one mistake that students make all the time. Find it, and see the fixed version.</p>
        <BugHunt id="printf" bugs={PRINTF_BUGS} />
      </Section>

      <Section eyebrow="Remember it" title="Flashcards">
        <p>Read the question, answer it in your head, then flip. Keep going until you know them all.</p>
        <FlashCards id="printf" cards={PRINTF_FLASH} />
      </Section>

      <Section eyebrow="Revise in 30 seconds" title="Cheat sheet and common doubts">
        <CheatSheet
          title="printf in one look"
          rows={[
            { left: <code>printf("Hi");</code>, right: 'Prints Hi. Stays on the same line.' },
            { left: <code>\n</code>, right: 'Go to the next line. \\t gives a tab gap.' },
            { left: <code>%d</code>, right: 'Blank for an int → 19' },
            { left: <code>%f</code>, right: 'Blank for float/double → 49.500000 (6 decimals)' },
            { left: <code>%.2f</code>, right: 'Only 2 decimals → 49.50' },
            { left: <code>%c</code>, right: "Blank for one char → A" },
            { left: <code>%s</code>, right: 'Blank for text → Aditi' },
            { left: <code>%%</code>, right: 'Prints a % sign' },
            { left: <code>, a, b</code>, right: 'Values after the commas fill the blanks in order' },
          ]}
          trick={
            <>
              <b>Q · B · V</b>: <b>Q</b>uotes for the text, <b>B</b>lanks with %, <b>V</b>alues after the commas. Then close with <code>);</code>
            </>
          }
        />
        <Doubts
          items={[
            {
              q: 'Why is everything printed on one line?',
              a: (
                <p>
                  printf never adds a new line by itself. Put <code>\n</code> at the end of the text: <code>printf("Hello\n");</code>
                </p>
              ),
            },
            {
              q: 'Why does %f print so many zeros, like 49.500000?',
              a: (
                <p>
                  %f always shows 6 digits after the point. Use <code>%.2f</code> for 2 digits, <code>%.1f</code> for 1 digit, and so on.
                </p>
              ),
            },
            {
              q: 'Why does my output show a strange number?',
              a: (
                <p>
                  Usually the specifier doesn't match the type (like <code>%d</code> with a float), or you forgot the value after the comma. Check that every
                  blank has a value of the right type.
                </p>
              ),
            },
            {
              q: 'Do I put & in printf?',
              a: (
                <p>
                  No. printf only needs the value: <code>printf("%d", age);</code>. The <code>&</code> is only for scanf, because scanf has to store something.
                </p>
              ),
            },
            {
              q: 'How do I print a % sign or a double quote?',
              a: (
                <p>
                  Write <code>%%</code> for % and <code>\"</code> for a double quote: <code>printf("100%% \"sure\"");</code> prints 100% "sure".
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
            q: 'What is printed?',
            code: <CodeBlock lang="c" lines={['printf("A");', 'printf("B\\n");', 'printf("C");']} />,
            options: ['A B C on three lines', 'AB on one line, then C on the next', 'ABC on one line', 'A, then BC'],
            answer: 1,
            explain: 'There is no \\n after A, so B follows on the same line. The \\n after B moves C to the next line.',
          },
          {
            q: 'Which statement prints 7.50?',
            options: ['printf("%d", 7.5);', 'printf("%.2f", 7.5);', 'printf("%2f", 7.5);', 'printf("%f.2", 7.5);'],
            answer: 1,
            explain: '%.2f prints exactly 2 digits after the decimal point.',
          },
          {
            q: 'How do you print a double quote inside printf text?',
            options: ['""', "'\"'", '\\"', '%"'],
            answer: 2,
            explain: 'Use the escape sequence \\" inside the string.',
          },
          {
            q: 'What does %5d do with the value 42?',
            options: ['Prints 42 five times', 'Prints 00042', 'Prints 42 with 3 spaces in front', 'Prints 42.00000'],
            answer: 2,
            explain: 'Width 5 means at least 5 characters. 42 is 2 characters, so 3 spaces are added on the left.',
          },
        ]}
      />
    </>
  );
}

function FormatBuilder() {
  const { award } = useProgress();
  const [kind, setKind] = useState<'int' | 'float' | 'text'>('float');
  const [width, setWidth] = useState(8);
  const [prec, setPrec] = useState(2);
  const [left, setLeft] = useState(false);
  const [zero, setZero] = useState(false);
  const value: CValue = kind === 'int' ? { type: 'int', value: 42 } : kind === 'float' ? { type: 'float', value: Math.fround(3.14159) } : { type: 'string', value: 'Ravi' };
  const spec = `%${left ? '-' : ''}${zero && !left && kind !== 'text' ? '0' : ''}${width || ''}${kind === 'float' ? `.${prec}` : ''}${kind === 'int' ? 'd' : kind === 'float' ? 'f' : 's'}`;
  const out = formatPrintf(`[${spec}]`, [value]).output;
  const touch = () => award('format-builder', 5, 'Used the format builder');
  return (
    <div className="stack-sm" style={{ gap: 14 }}>
      <div className="row" style={{ gap: 20 }}>
        <div className="stack-sm" style={{ gap: 6 }}>
          <span className="label">Value</span>
          <div className="seg">
            {(
              [
                ['int', '42'],
                ['float', '3.14159'],
                ['text', '"Ravi"'],
              ] as const
            ).map(([k, l]) => (
              <button key={k} className={kind === k ? 'on' : ''} onClick={() => { setKind(k); touch(); }}>
                {l}
              </button>
            ))}
          </div>
        </div>
        <label className="field" style={{ minWidth: 160 }}>
          Width: {width}
          <input className="range" id="fb-width" type="range" min={0} max={12} value={width} onChange={(e) => { setWidth(Number(e.target.value)); touch(); }} />
        </label>
        {kind === 'float' && (
          <label className="field" style={{ minWidth: 160 }}>
            Decimal places: {prec}
            <input className="range" id="fb-prec" type="range" min={0} max={6} value={prec} onChange={(e) => { setPrec(Number(e.target.value)); touch(); }} />
          </label>
        )}
        <label className="row text-sm" style={{ gap: 6 }}>
          <input type="checkbox" id="fb-left" checked={left} onChange={(e) => { setLeft(e.target.checked); touch(); }} /> Left-align ( - )
        </label>
        {kind !== 'text' && (
          <label className="row text-sm" style={{ gap: 6 }}>
            <input type="checkbox" id="fb-zero" checked={zero} disabled={left} onChange={(e) => { setZero(e.target.checked); touch(); }} /> Pad with zeros ( 0 )
          </label>
        )}
      </div>
      <CodeBlock lang="c" lines={[`printf("[${spec}]", ${kind === 'int' ? '42' : kind === 'float' ? '3.14159' : '"Ravi"'});`]} showNumbers={false} />
      <Screen text={out} show cursor={false} />
      <p className="text-sm muted">The [ ] brackets are only there so you can see where the spaces start and end.</p>
    </div>
  );
}

function PrintfLab() {
  const { award } = useProgress();
  const [line, setLine] = useState(PRESETS[0]);
  const [show, setShow] = useState(false);
  const res = runPrintfLine(line, LAB_VARS);
  const hasError = res.diagnostics.some((d) => d.kind === 'error');
  return (
    <div className="lab">
      <div className="stack-sm" style={{ gap: 6 }}>
        <span className="label">Variables you can use</span>
        <CodeBlock lang="c" lines={LAB_DECLS} />
      </div>
      <div className="presets">
        {PRESETS.map((p) => (
          <button key={p} onClick={() => setLine(p)}>
            {p.replace(/^printf\(|\);$/g, '').slice(0, 34)}
          </button>
        ))}
      </div>
      <input
        className="lab-input"
        id="printf-lab"
        value={line}
        spellCheck={false}
        onChange={(e) => {
          setLine(e.target.value);
          award('printf-lab', 10, 'Wrote your own printf');
        }}
        aria-label="printf statement"
      />
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <span className="label">Output</span>
        <button className="btn btn-ghost btn-sm" onClick={() => setShow(!show)}>
          {show ? <EyeOff /> : <Eye />} {show ? 'Hide' : 'Show'} spaces and new lines
        </button>
      </div>
      {hasError ? <Screen text="(not compiled)" show={false} cursor={false} /> : <Screen text={res.output.replace('(crash)', '')} show={show} />}
      {res.output.includes('(crash)') && <Terminal lines={[{ kind: 'err', text: 'Segmentation fault (core dumped)' }]} />}
      {res.diagnostics.map((d, i) => (
        <div key={`${i}-${d.message}`} className={`diag anim-fade-up ${d.kind}`}>
          <span className="msg">
            <b>{d.kind}:</b> {d.message}
          </span>
          <span>{d.help}</span>
        </div>
      ))}
    </div>
  );
}

function Challenge({ id, n, target, hint }: { id: string; n: number; target: string; hint: string }) {
  const { award } = useProgress();
  const [line, setLine] = useState('printf("");');
  const [showHint, setShowHint] = useState(false);
  const res = runPrintfLine(line, LAB_VARS);
  const solved = res.diagnostics.length === 0 && res.output === target;
  useEffect(() => {
    if (solved) award(`printf-${id}`, 10, `Challenge ${n} solved`);
  }, [solved, award, id, n]);
  return (
    <div className="challenge">
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <b>Challenge {n}</b>
        {solved ? (
          <span className="row anim-pop" style={{ gap: 8 }}>
            <Robot mood="happy" size={36} />
            <span className="badge badge-success">
              <CheckCircle2 /> Solved
            </span>
          </span>
        ) : (
          <button className="btn btn-ghost btn-sm" onClick={() => setShowHint(true)}>
            Show hint
          </button>
        )}
      </div>
      <div className="text-sm muted">Target output:</div>
      <div className="target">{target.replace(/\n$/, '↵')}</div>
      <input className="lab-input" id={`challenge-${id}`} value={line} spellCheck={false} onChange={(e) => setLine(e.target.value)} aria-label={`Challenge ${n} printf`} />
      <div className="text-sm">
        <span className="muted">Your output: </span>
        <code style={{ whiteSpace: 'pre' }}>{res.diagnostics.some((d) => d.kind === 'error') ? 'compile error' : res.output.replace(/\n/g, '↵') || '(nothing)'}</code>
      </div>
      {showHint && !solved && <div className="text-sm muted">Hint: {hint}</div>}
    </div>
  );
}
