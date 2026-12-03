import { useEffect, useMemo, useState } from 'react';
import { ChevronRight, Pause, Play, RotateCcw } from 'lucide-react';
import { CodeBlock } from '@/components/ui/CodeBlock';
import { Robot } from '@/components/learn/Robot';
import type { Bug, Flashcard, PredictLevel } from '@/components/learn/ExtraKit';
import { formatPrintf } from '@/lib/cprintf';
import { useProgress } from '@/lib/progress';

// ---------------------------------------------------------------------------
// Cursor walker: watch printf move the cursor one character at a time.
// ---------------------------------------------------------------------------

const COLS = 24;
const ROWS = 4;

const WALKS = [
  { label: 'Hi \\n Bye', code: ['printf("Hi\\nBye");'], raw: 'Hi\\nBye' },
  { label: 'No \\n', code: ['printf("A");', 'printf("B");', 'printf("C");'], raw: 'ABC' },
  { label: 'Tabs \\t', code: ['printf("Name\\tAge\\n");', 'printf("Ravi\\t19\\n");'], raw: 'Name\\tAge\\nRavi\\t19\\n' },
  { label: 'Two lines', code: ['printf("Total:");', 'printf(" 50\\n");', 'printf("Paid\\n");'], raw: 'Total: 50\\nPaid\\n' },
];

type Tok = { text: string; kind: 'char' | 'nl' | 'tab' };

function tokens(raw: string): Tok[] {
  const out: Tok[] = [];
  for (let i = 0; i < raw.length; i++) {
    if (raw[i] === '\\' && raw[i + 1] === 'n') {
      out.push({ text: '\\n', kind: 'nl' });
      i++;
    } else if (raw[i] === '\\' && raw[i + 1] === 't') {
      out.push({ text: '\\t', kind: 'tab' });
      i++;
    } else out.push({ text: raw[i], kind: 'char' });
  }
  return out;
}

function simulate(toks: Tok[], upto: number) {
  const grid: string[][] = Array.from({ length: ROWS }, () => Array(COLS).fill(''));
  let r = 0;
  let c = 0;
  let last: { r: number; c: number } | null = null;
  for (let i = 0; i < upto; i++) {
    const t = toks[i];
    if (t.kind === 'nl') {
      r = Math.min(ROWS - 1, r + 1);
      c = 0;
    } else if (t.kind === 'tab') {
      c = Math.min(COLS - 1, (Math.floor(c / 8) + 1) * 8);
    } else {
      grid[r][c] = t.text;
      last = { r, c };
      c++;
      if (c >= COLS) {
        c = 0;
        r = Math.min(ROWS - 1, r + 1);
      }
    }
  }
  return { grid, cursor: { r, c }, last };
}

export function CursorWalker() {
  const { award } = useProgress();
  const [w, setW] = useState(0);
  const [pos, setPos] = useState(0);
  const [playing, setPlaying] = useState(false);
  const walk = WALKS[w];
  const toks = useMemo(() => tokens(walk.raw), [walk.raw]);
  const { grid, cursor, last } = simulate(toks, pos);
  const done = pos >= toks.length;

  useEffect(() => {
    if (!playing) return;
    if (done) {
      setPlaying(false);
      award('cursor-walker', 10, 'Watched the cursor move');
      return;
    }
    const t = window.setTimeout(() => setPos((p) => p + 1), toks[pos]?.kind === 'char' ? 350 : 900);
    return () => window.clearTimeout(t);
  }, [playing, pos, done, toks, award]);

  const cur = pos > 0 ? toks[pos - 1] : null;
  const note = !cur
    ? 'The cursor starts at the top-left. Every character printf prints goes where the cursor is, then the cursor moves one step right.'
    : cur.kind === 'nl'
      ? '\\n: the cursor jumps to the start of the next line. Nothing is printed; it only moves.'
      : cur.kind === 'tab'
        ? `\\t: the cursor jumps right to the next tab stop (every 8 columns). That's how columns line up.`
        : `'${cur.text === ' ' ? 'space' : cur.text}' is printed where the cursor was. The cursor moves one step right.`;

  return (
    <div className="walker">
      <div className="presets">
        {WALKS.map((x, i) => (
          <button
            key={x.label}
            onClick={() => {
              setW(i);
              setPos(0);
              setPlaying(false);
            }}
            style={i === w ? { borderColor: 'var(--brand-600)', color: 'var(--brand-700)' } : undefined}
          >
            {x.label}
          </button>
        ))}
      </div>
      <CodeBlock lang="c" lines={walk.code} />
      <div className="tokens" aria-label="Characters printf will print, in order">
        {toks.map((t, i) => (
          <span key={i} className={`tok ${t.kind !== 'char' ? 'esc' : ''} ${i < pos - 1 ? 'done' : ''} ${i === pos - 1 ? 'cur' : ''}`}>
            {t.text === ' ' ? '·' : t.text}
          </span>
        ))}
      </div>
      <div className="screen-grid" aria-label="Screen">
        {grid.map((row, r) =>
          row.map((ch, c) => (
            <span
              key={`${r}-${c}`}
              className={`cell ${c % 8 === 0 && c > 0 ? 'tabstop' : ''} ${cursor.r === r && cursor.c === c && !ch ? 'cursor-here' : ''} ${last && last.r === r && last.c === c ? 'new' : ''}`}
            >
              {ch === ' ' ? '' : ch}
            </span>
          )),
        )}
      </div>
      <div className="walker-note" aria-live="polite">
        <Robot mood={done ? 'happy' : cur?.kind === 'char' || !cur ? 'talk' : 'work'} size={44} />
        <span className="anim-fade-up" key={pos}>
          {done ? 'Done! Count where each line ended. Without \\n, the next printf continues on the same line.' : note}
        </span>
      </div>
      <div className="row">
        <button className="btn btn-primary btn-sm" onClick={() => { if (done) setPos(0); setPlaying(!playing); }}>
          {playing ? <Pause /> : <Play />} {playing ? 'Pause' : done ? 'Play again' : 'Play'}
        </button>
        <button className="btn btn-secondary btn-sm" onClick={() => { setPlaying(false); setPos((p) => Math.min(toks.length, p + 1)); }} disabled={done}>
          Next character <ChevronRight />
        </button>
        <button className="btn btn-ghost btn-sm" onClick={() => { setPlaying(false); setPos(0); }}>
          <RotateCcw /> Reset
        </button>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Receipt builder: real-world use of width and precision.
// ---------------------------------------------------------------------------

const ITEMS: [string, number][] = [
  ['Chai', 10],
  ['Samosa', 15],
  ['Vada pav', 20],
  ['Veg biryani', 120],
];

export function ReceiptBuilder() {
  const { award } = useProgress();
  const [aligned, setAligned] = useState(false);
  const [nameW, setNameW] = useState(14);
  const [priceW, setPriceW] = useState(8);
  const fmt = aligned ? `%-${nameW}s %${priceW}.2f\n` : '%s %.2f\n';
  const head = aligned ? `%-${nameW}s %${priceW}s\n` : '%s %s\n';
  const total = ITEMS.reduce((s, [, p]) => s + p, 0);
  const line = (s: string, v: number) => formatPrintf(fmt, [{ type: 'string', value: s }, { type: 'double', value: v }]).output;
  const out =
    '  CAMPUS CANTEEN\n' +
    formatPrintf(head, [{ type: 'string', value: 'Item' }, { type: 'string', value: 'Price' }]).output +
    '-'.repeat(aligned ? nameW + priceW + 1 : 18) +
    '\n' +
    ITEMS.map(([n, p]) => line(n, p)).join('') +
    '-'.repeat(aligned ? nameW + priceW + 1 : 18) +
    '\n' +
    line('TOTAL', total);
  const fmtC = fmt.replace(/\n/g, '\\n');

  return (
    <div className="stack-sm" style={{ gap: 14 }}>
      <div className="row" style={{ gap: 20 }}>
        <div className="seg">
          <button className={!aligned ? 'on' : ''} onClick={() => setAligned(false)}>
            Plain %s %.2f
          </button>
          <button
            className={aligned ? 'on' : ''}
            onClick={() => {
              setAligned(true);
              award('receipt', 10, 'Lined up a receipt');
            }}
          >
            With width
          </button>
        </div>
        {aligned && (
          <>
            <label className="field" style={{ minWidth: 150 }}>
              Name width: {nameW}
              <input className="range" id="rc-name" type="range" min={6} max={18} value={nameW} onChange={(e) => setNameW(Number(e.target.value))} />
            </label>
            <label className="field" style={{ minWidth: 150 }}>
              Price width: {priceW}
              <input className="range" id="rc-price" type="range" min={4} max={12} value={priceW} onChange={(e) => setPriceW(Number(e.target.value))} />
            </label>
          </>
        )}
      </div>
      <div className="grid-2" style={{ gap: 16, alignItems: 'start' }}>
        <CodeBlock lang="c" lines={['// for each item:', `printf("${fmtC}", item, price);`]} />
        <div className="receipt anim-fade-up" key={fmt}>
          {out}
        </div>
      </div>
      <div className="row" style={{ gap: 12, flexWrap: 'nowrap' }}>
        <Robot mood={aligned ? 'happy' : 'think'} size={44} />
        <span className="text-sm">
          {aligned ? (
            <>
              <code>%-{nameW}s</code> gives every name exactly {nameW} spaces, left-aligned. <code>%{priceW}.2f</code> gives every price {priceW} spaces,
              right-aligned, with 2 decimals. Now the columns line up like a real bill.
            </>
          ) : (
            <>Each line just prints the name, a space, and the price. Names have different lengths, so the prices don't line up. Click "With width".</>
          )}
        </span>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Data for predict / bugs / flashcards
// ---------------------------------------------------------------------------

export const PRINTF_PREDICT: PredictLevel[] = [
  { code: ['printf("Hello");', 'printf("World");'], output: 'HelloWorld', explain: 'No \\n, so both words are printed on the same line, with no space between them.' },
  { code: ['printf("A\\nB\\n");', 'printf("C");'], output: 'A\nB\nC', explain: 'Each \\n moves to a new line, so A, B and C are on separate lines.' },
  { code: ['int x = 5;', 'printf("x = %d\\n", x);'], output: 'x = 5\n', explain: 'The text is printed exactly, and %d is replaced by the value of x.' },
  { code: ['printf("%d + %d = %d\\n", 2, 3, 2 + 3);'], output: '2 + 3 = 5\n', explain: 'Three blanks, three values, filled in order. 2 + 3 is calculated first.' },
  { code: ['float p = 9.5;', 'printf("Rs. %.2f\\n", p);'], output: 'Rs. 9.50\n', explain: '%.2f always shows exactly 2 digits after the point, so 9.5 becomes 9.50.' },
  { code: ['printf("%d\\n", 7 / 2);'], output: '3\n', explain: 'Both 7 and 2 are ints, so C does integer division and drops the .5. The answer is 3, not 3.5.' },
  { code: ['printf("[%4d]\\n", 42);'], output: '[  42]\n', explain: '%4d uses at least 4 spaces. 42 has 2 digits, so 2 spaces are added on the left.' },
  { code: ["char g = 'B';", 'printf("%c%c\\n", g, g + 1);'], output: 'BC\n', explain: "g + 1 is the next ASCII code after 'B' (66 + 1 = 67), which %c prints as C." },
];

export const PRINTF_BUGS: Bug[] = [
  {
    code: ['int age = 19;', 'printf("Age: %d\\n" age);'],
    options: ['Missing comma before age', '%d should be %f', '\\n is wrong here', 'age should be in quotes'],
    answer: 0,
    fix: ['int age = 19;', 'printf("Age: %d\\n", age);'],
    explain: 'The format string and each value must be separated by a comma.',
  },
  {
    code: ["printf('Hello\\n');"],
    options: ['Text must be in double quotes', 'Missing &', '\\n is not allowed', 'printf needs a value'],
    answer: 0,
    fix: ['printf("Hello\\n");'],
    explain: "Single quotes are only for one character, like 'A'. Text always goes in double quotes.",
  },
  {
    code: ['float price = 49.99;', 'printf("Price: %d\\n", price);'],
    options: ['Wrong specifier: a float needs %f', 'Missing semicolon', 'price needs &', 'Nothing is wrong'],
    answer: 0,
    fix: ['float price = 49.99;', 'printf("Price: %.2f\\n", price);'],
    explain: '%d is only for ints. A float printed with %d gives a garbage number. Use %f or %.2f.',
  },
  {
    code: ['int total = 250;', 'printf("Total: %d\\n");'],
    options: ['The value total is missing after the format', '%d is wrong for int', 'It needs two \\n', 'Remove the semicolon'],
    answer: 0,
    fix: ['int total = 250;', 'printf("Total: %d\\n", total);'],
    explain: 'There is a blank (%d) but no value to fill it, so printf prints garbage.',
  },
  {
    code: ['Printf("Hi\\n");'],
    options: ['Printf must be all lowercase: printf', 'Missing #include', 'Hi needs single quotes', '\\n must be /n'],
    answer: 0,
    fix: ['printf("Hi\\n");'],
    explain: 'C is case-sensitive. The function is printf, all lowercase.',
  },
  {
    code: ['printf("Done\\n")'],
    options: ['Missing semicolon at the end', 'Missing &', 'Missing %d', 'Done must be in single quotes'],
    answer: 0,
    fix: ['printf("Done\\n");'],
    explain: 'Every statement ends with ;',
  },
  {
    code: ['printf("Score: 95%\\n");'],
    options: ['To print a % sign you must write %%', 'Missing comma', '95 must be a variable', '\\n is wrong'],
    answer: 0,
    fix: ['printf("Score: 95%%\\n");'],
    explain: 'printf thinks % starts a blank. Write %% to print one % sign.',
  },
];

export const PRINTF_FLASH: Flashcard[] = [
  { front: 'What does printf stand for?', back: 'print formatted' },
  { front: 'How do you move to a new line?', back: <code>\n</code> },
  { front: 'Specifier for an int?', back: <code>%d</code> },
  { front: 'Specifier for text (a string)?', back: <code>%s</code> },
  { front: <>What does <code>%.2f</code> do?</>, back: 'Prints a decimal with exactly 2 digits after the point' },
  { front: <>What does <code>%5d</code> do with 42?</>, back: 'Adds 3 spaces before it: "   42"' },
  { front: 'How do you print a % sign?', back: <code>%%</code> },
  { front: 'Does printf need & before variables?', back: 'No. Only scanf needs &' },
  { front: <>What is printed by <code>printf("%d", 7/2);</code>?</>, back: '3 (int division drops the decimal)' },
];
