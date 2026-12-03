import { useState } from 'react';
import { ChevronsRight, Plus, RotateCcw, UserRound } from 'lucide-react';
import { CodeBlock } from '@/components/ui/CodeBlock';
import { Robot } from '@/components/learn/Robot';
import { Terminal } from '@/components/learn/LessonKit';
import type { Flashcard } from '@/components/learn/ExtraKit';
import { useProgress } from '@/lib/progress';

// ---------------------------------------------------------------------------
// Look inside the box: the real bits of int, char, float and double.
// ---------------------------------------------------------------------------

type BitType = 'int' | 'char' | 'float' | 'double';
const SIZES: Record<BitType, number> = { int: 4, char: 1, float: 4, double: 8 };
const DEFAULTS: Record<BitType, string> = { int: '19', char: 'A', float: '0.1', double: '0.1' };

function toBytes(type: BitType, raw: string): { bytes: number[]; stored: string; error?: string } {
  const buf = new DataView(new ArrayBuffer(8));
  if (type === 'char') {
    if (raw.length !== 1) return { bytes: [], stored: '', error: 'A char holds exactly one character. Type one letter, digit or symbol.' };
    const code = raw.charCodeAt(0);
    if (code > 127) return { bytes: [], stored: '', error: 'Use a normal keyboard character (ASCII).' };
    return { bytes: [code], stored: `'${raw}' (ASCII ${code})` };
  }
  const n = Number(raw);
  if (raw.trim() === '' || !Number.isFinite(n)) return { bytes: [], stored: '', error: 'Type a number.' };
  if (type === 'int') {
    const v = Math.trunc(n) | 0;
    buf.setInt32(0, v);
    const note = !Number.isInteger(n) ? ' (decimal part dropped)' : v !== Math.trunc(n) ? ' (too big: it overflowed)' : '';
    return { bytes: [0, 1, 2, 3].map((i) => buf.getUint8(i)), stored: `${v}${note}` };
  }
  if (type === 'float') {
    buf.setFloat32(0, n);
    return { bytes: [0, 1, 2, 3].map((i) => buf.getUint8(i)), stored: buf.getFloat32(0).toPrecision(17).replace(/0+$/, '').replace(/\.$/, '') };
  }
  buf.setFloat64(0, n);
  return { bytes: [0, 1, 2, 3, 4, 5, 6, 7].map((i) => buf.getUint8(i)), stored: buf.getFloat64(0).toPrecision(17).replace(/0+$/, '').replace(/\.$/, '') };
}

function bitRole(type: BitType, index: number): string {
  if (type === 'float') return index === 0 ? 'sign' : index <= 8 ? 'exp' : 'man';
  if (type === 'double') return index === 0 ? 'sign' : index <= 11 ? 'exp' : 'man';
  if (type === 'int') return index === 0 ? 'sign' : '';
  return '';
}

export function BitViewer() {
  const { award } = useProgress();
  const [type, setType] = useState<BitType>('int');
  const [raw, setRaw] = useState(DEFAULTS.int);
  const { bytes, stored, error } = toBytes(type, raw);
  const bits = bytes.flatMap((b) => b.toString(2).padStart(8, '0').split(''));
  const floating = type === 'float' || type === 'double';

  return (
    <div className="bitview">
      <div className="row" style={{ alignItems: 'flex-end' }}>
        <div className="stack-sm" style={{ gap: 6 }}>
          <span className="label">Type</span>
          <div className="seg">
            {(Object.keys(SIZES) as BitType[]).map((t) => (
              <button
                key={t}
                className={type === t ? 'on' : ''}
                onClick={() => {
                  setType(t);
                  setRaw(DEFAULTS[t]);
                  award('bit-viewer', 10, 'Looked inside the box');
                }}
              >
                {t}
              </button>
            ))}
          </div>
        </div>
        <label className="field">
          Value
          <input className="input" id="bit-value" style={{ width: 150, fontFamily: 'var(--font-mono)' }} value={raw} onChange={(e) => setRaw(e.target.value)} />
        </label>
        <div className="presets">
          {(type === 'int' ? ['0', '1', '19', '255', '-1', '2147483647'] : type === 'char' ? ['A', 'a', 'Z', '0', ' ', '#'] : ['0.5', '0.1', '3.14', '-2.75']).map((p) => (
            <button key={p} onClick={() => setRaw(p)}>
              {p === ' ' ? 'space' : p}
            </button>
          ))}
        </div>
      </div>

      <CodeBlock lang="c" lines={[`${type} x = ${type === 'char' ? `'${raw}'` : raw || '?'};`]} showNumbers={false} />

      {error ? (
        <div className="diag error">
          <span>{error}</span>
        </div>
      ) : (
        <>
          <div className="byte-row" key={`${type}-${raw}`}>
            {bytes.map((_, bi) => (
              <div className="byte" key={bi}>
                <div className="byte-bits">
                  {bits.slice(bi * 8, bi * 8 + 8).map((bit, k) => {
                    const idx = bi * 8 + k;
                    return (
                      <span key={k} className={`b ${bit === '1' ? 'one' : ''} ${bitRole(type, idx)}`} style={{ animationDelay: `${idx * 12}ms` }}>
                        {bit}
                      </span>
                    );
                  })}
                </div>
                <span className="byte-label">byte {bi + 1}</span>
              </div>
            ))}
          </div>
          <div className="legend">
            <span>
              <b>{SIZES[type]}</b> byte{SIZES[type] > 1 ? 's' : ''} = <b>{SIZES[type] * 8}</b> switches (bits)
            </span>
            {(type === 'int' || floating) && (
              <span>
                <i style={{ background: 'var(--error-600)' }} />
                sign (0 = +, 1 = −)
              </span>
            )}
            {floating && (
              <>
                <span>
                  <i style={{ background: 'var(--warning-500)' }} />
                  exponent (where the point goes)
                </span>
                <span>
                  <i style={{ background: 'var(--success-600)' }} />
                  fraction (the digits)
                </span>
              </>
            )}
          </div>
          <div className="row" style={{ gap: 12, flexWrap: 'nowrap', alignItems: 'flex-start' }}>
            <Robot mood={floating && stored !== raw ? 'think' : 'talk'} size={44} />
            <div className="text-sm" style={{ lineHeight: 1.6 }}>
              <div>
                What is really stored: <code>{stored}</code>
              </div>
              {floating && stored !== String(Number(raw)) && (
                <div className="muted">
                  Decimals like {raw} can't be stored exactly in bits, so {type} keeps the nearest value it can. This is why float looks "slightly wrong" after
                  7 digits and double after about 16.
                </div>
              )}
              {type === 'char' && <div className="muted">A char is really a small number. The letter is just how we read it.</div>}
              {type === 'int' && Number(raw) < 0 && <div className="muted">Negative ints start with a 1 bit (the sign) and use a trick called two's complement.</div>}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// ASCII explorer
// ---------------------------------------------------------------------------

const ROWS = ['ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'abcdefghijklmnopqrstuvwxyz', '0123456789', ' !#$%&*+-./:;<=>?@'];

export function AsciiExplorer() {
  const { award } = useProgress();
  const [ch, setCh] = useState('A');
  const code = ch.charCodeAt(0);
  const isUpper = ch >= 'A' && ch <= 'Z';
  const isLower = ch >= 'a' && ch <= 'z';
  const isDigit = ch >= '0' && ch <= '9';
  const pick = (c: string) => {
    setCh(c);
    award('ascii', 5, 'Explored ASCII codes');
  };
  return (
    <div className="stack-sm" style={{ gap: 16 }}>
      <div className="ascii-big anim-fade-up" key={ch}>
        <span className="ch">{ch === ' ' ? '␣' : ch}</span>
        <span className="eq">=</span>
        <span className="eq">{code}</span>
        <span className="eq">=</span>
        <code style={{ fontSize: 'var(--text-lg)' }}>{code.toString(2).padStart(8, '0')}</code>
      </div>
      <div className="stack-sm" style={{ gap: 8 }}>
        {ROWS.map((row) => (
          <div className="ascii-grid" key={row}>
            {row.split('').map((c) => (
              <button key={c} className={c === ch ? 'on' : ''} onClick={() => pick(c)} aria-label={c === ' ' ? 'space' : c} title={`'${c}' = ${c.charCodeAt(0)}`}>
                {c === ' ' ? '␣' : c}
              </button>
            ))}
          </div>
        ))}
      </div>
      <div className="grid-2" style={{ gap: 12 }}>
        <CodeBlock
          lang="c"
          title="Because a char is a number, you can do maths with it"
          lines={[
            `char c = '${ch === "'" ? "\\'" : ch}';`,
            'printf("%c %d\\n", c, c);',
            'printf("%c\\n", c + 1);',
            ...(isUpper ? ['printf("%c\\n", c + 32);  // to lowercase'] : isLower ? ['printf("%c\\n", c - 32);  // to uppercase'] : isDigit ? ["printf(\"%d\\n\", c - '0'); // char to number"] : []),
          ]}
        />
        <Terminal
          lines={[
            { text: `${ch} ${code}` },
            { text: String.fromCharCode(code + 1) },
            ...(isUpper ? [{ text: String.fromCharCode(code + 32) }] : isLower ? [{ text: String.fromCharCode(code - 32) }] : isDigit ? [{ text: String(code - 48) }] : []),
          ]}
        />
      </div>
      <p className="text-sm muted">
        Notice: capital letters are 65–90, small letters are 97–122, so a small letter is always exactly <b>32</b> more than its capital. Digits '0'–'9' are
        48–57, which is why <code>'7' - '0'</code> gives the number 7.
      </p>
    </div>
  );
}

// ---------------------------------------------------------------------------
// ID card decoder: guess the type of each real-life field.
// ---------------------------------------------------------------------------

type Choice = 'int' | 'float' | 'double' | 'char' | 'text';
const FIELDS: { k: string; v: string; answer: Choice; decl: string; why: string }[] = [
  { k: 'Name', v: 'Aditi Kumar', answer: 'text', decl: 'char name[30] = "Aditi Kumar";', why: 'Many letters together = text (a string). C stores text in a char array, printed with %s.' },
  { k: 'Roll number', v: '45', answer: 'int', decl: 'int roll = 45;', why: 'A plain whole number. int.' },
  { k: 'Year', v: '1', answer: 'int', decl: 'int year = 1;', why: 'Whole number. int.' },
  { k: 'Section', v: 'A', answer: 'char', decl: "char section = 'A';", why: 'Exactly one letter. char, in single quotes.' },
  { k: 'CGPA', v: '8.47', answer: 'float', decl: 'float cgpa = 8.47;', why: 'Has a decimal point and needs only a few digits. float.' },
  { k: 'Height', v: '1.68 m', answer: 'float', decl: 'float height = 1.68;', why: 'Decimal value. float.' },
  { k: 'Fees paid', v: '₹1,25,000.50', answer: 'double', decl: 'double fees = 125000.50;', why: 'Money with many digits and paise. double keeps it accurate (float only keeps about 7 digits).' },
  { k: 'Phone', v: '9876543210', answer: 'text', decl: 'char phone[11] = "9876543210";', why: 'Too big for int, and you never add or multiply phone numbers. Store it as text.' },
  { k: 'Blood group', v: 'B+', answer: 'text', decl: 'char blood[4] = "B+";', why: 'Two characters, so it is text, not a single char.' },
];

export function IdCardDecoder() {
  const { award } = useProgress();
  const [sel, setSel] = useState(0);
  const [answers, setAnswers] = useState<Record<number, Choice>>({});
  const f = FIELDS[sel];
  const a = answers[sel];
  const right = a === f.answer;
  const solved = FIELDS.filter((x, i) => answers[i] === x.answer).length;

  const choose = (c: Choice) => {
    const next = { ...answers, [sel]: c };
    setAnswers(next);
    if (FIELDS.every((x, i) => next[i] === x.answer)) award('id-card', 15, 'Decoded the ID card');
  };

  return (
    <div className="grid-2" style={{ gap: 20, alignItems: 'start' }}>
      <div className="idcard">
        <div className="idcard-top">
          <Robot mood="idle" size={30} />
          <div>
            Step2Code Institute of Technology
            <small>Student identity card · 2026–27</small>
          </div>
        </div>
        <div className="idcard-body">
          <div className="idcard-photo">
            <UserRound style={{ width: 44, height: 44, color: 'var(--brand-500)' }} />
          </div>
          <div className="idcard-fields">
            {FIELDS.map((x, i) => (
              <button key={x.k} className={`idfield ${i === sel ? 'on' : ''}`} onClick={() => setSel(i)}>
                <span className="k">{x.k}</span>
                <span className="v">{x.v}</span>
                <span className={`t ${answers[i] === x.answer ? '' : 'q'}`}>{answers[i] === x.answer ? x.answer : '?'}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className="stack-sm" style={{ gap: 12 }}>
        <span className="text-sm muted">
          {solved} of {FIELDS.length} decoded. Click a field on the card, then pick its type.
        </span>
        <div className="card anim-fade-up" key={sel}>
          <div className="card-body" style={{ gap: 12 }}>
            <div className="row" style={{ gap: 10, flexWrap: 'nowrap' }}>
              <Robot mood={!a ? 'think' : right ? 'happy' : 'sad'} size={44} key={`${sel}-${a}`} />
              <div>
                <div className="text-sm muted">{f.k}</div>
                <b style={{ fontSize: 'var(--text-xl)' }}>{f.v}</b>
              </div>
            </div>
            <div className="seg">
              {(['int', 'float', 'double', 'char', 'text'] as Choice[]).map((c) => (
                <button key={c} className={a === c ? 'on' : ''} onClick={() => choose(c)} disabled={right}>
                  {c}
                </button>
              ))}
            </div>
            {a && !right && <div className="quiz-explain bad">Not {a}. Is it one character, many characters, a whole number or a decimal?</div>}
            {right && (
              <>
                <div className="quiz-explain ok">{f.why}</div>
                <CodeBlock lang="c" lines={[f.decl]} showNumbers={false} />
                {sel < FIELDS.length - 1 && (
                  <button className="btn btn-primary btn-sm" style={{ width: 'fit-content' }} onClick={() => setSel(sel + 1)}>
                    Next field <ChevronsRight />
                  </button>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Overflow odometer
// ---------------------------------------------------------------------------

const ODO = {
  char: { min: -128, max: 127, wrap: (x: number) => (((x + 128) % 256) + 256) % 256 - 128 },
  short: { min: -32768, max: 32767, wrap: (x: number) => (((x + 32768) % 65536) + 65536) % 65536 - 32768 },
  int: { min: -2147483648, max: 2147483647, wrap: (x: number) => x | 0 },
};
type OdoType = keyof typeof ODO;

export function Odometer() {
  const { award } = useProgress();
  const [type, setType] = useState<OdoType>('char');
  const [val, setVal] = useState(120);
  const [wrapped, setWrapped] = useState(false);
  const r = ODO[type];

  const add = (n: number) => {
    const raw = val + n;
    const next = r.wrap(raw);
    setWrapped(raw > r.max);
    setVal(next);
    if (raw > r.max) award('overflow', 10, 'Saw an overflow');
  };
  const reset = (t: OdoType) => {
    setType(t);
    setVal(t === 'char' ? 120 : t === 'short' ? 32760 : 2147483640);
    setWrapped(false);
  };
  const pct = ((val - r.min) / (r.max - r.min)) * 100;
  const digits = String(val).split('');

  return (
    <div className="odo">
      <div className="seg">
        {(Object.keys(ODO) as OdoType[]).map((t) => (
          <button key={t} className={type === t ? 'on' : ''} onClick={() => reset(t)}>
            {t}
          </button>
        ))}
      </div>
      <div className="odo-display">
        <Robot mood={wrapped ? 'sad' : 'idle'} size={56} key={`${wrapped}-${val}`} />
        <div className="odo-digits" aria-label={`Value ${val}`}>
          {digits.map((d, i) => (
            <span key={`${i}-${d}-${val}`} className={val < 0 ? 'neg' : ''}>
              {d}
            </span>
          ))}
        </div>
        <div className="row">
          <button className="btn btn-primary btn-sm" onClick={() => add(1)}>
            <Plus /> 1
          </button>
          <button className="btn btn-secondary btn-sm" onClick={() => add(5)}>
            <Plus /> 5
          </button>
          <button className="btn btn-ghost btn-sm" onClick={() => reset(type)}>
            <RotateCcw /> Reset
          </button>
        </div>
      </div>
      <div className="odo-bar">
        <span className="mark" style={{ left: `${pct}%` }} />
      </div>
      <div className="odo-scale">
        <span>{r.min.toLocaleString('en-IN')}</span>
        <span>0</span>
        <span>{r.max.toLocaleString('en-IN')}</span>
      </div>
      <CodeBlock lang="c" lines={[`${type} x = ${val};`, 'x = x + 1;']} showNumbers={false} />
      {wrapped && (
        <div className="odo-wrap-msg anim-shake">
          <b>Overflow!</b> The value went past the biggest {type} ({r.max.toLocaleString('en-IN')}) and wrapped around to the most negative one. Like a bike
          meter going from 99999 back to 00000. C does not warn you, so choose a type big enough for your numbers.
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Flashcards
// ---------------------------------------------------------------------------

export const DATA_FLASH: Flashcard[] = [
  { front: 'Which type stores a whole number like 19?', back: <code>int</code> },
  { front: 'Which type stores 49.50?', back: <><code>float</code> (or double)</> },
  { front: 'How many bytes is a char?', back: '1 byte = 8 bits' },
  { front: 'How many bytes is an int?', back: '4 bytes on most computers' },
  { front: 'float vs double: how many correct digits?', back: 'float ≈ 7 · double ≈ 16' },
  { front: <>What is stored in <code>int x = 9.99;</code>?</>, back: '9 (the decimal part is cut off)' },
  { front: <>What number is <code>'A'</code>?</>, back: '65 (its ASCII code)' },
  { front: 'Single quotes or double quotes for a char?', back: <>Single: <code>'A'</code></> },
  { front: 'What happens when an int goes past its maximum?', back: 'It overflows and wraps to a negative number' },
];
