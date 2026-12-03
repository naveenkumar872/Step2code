import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { useProgress } from '@/lib/progress';
import { Controls, Slider, useRounds } from './LoopScenes';
import { Confetti, Robot } from './Robot';

// ---------------------------------------------------------------------------
// Shared pieces
// ---------------------------------------------------------------------------

type Mark = 'reading' | 'changed' | 'done' | 'dim' | 'oob' | 'match' | 'no' | '';

const face = (c: string) => (c === '\0' ? '\\0' : c === '\n' ? '\\n' : c === ' ' ? '␣' : c);

/** A string drawn as char boxes: letters, then '\0', then unused boxes. */
export function StrBoxes({
  text,
  size,
  name = 's',
  marks = {},
  ptrs = {},
  showCodes = false,
  terminated = true,
}: {
  text: string;
  size?: number;
  name?: string;
  marks?: Record<number, Mark>;
  ptrs?: Record<number, string>;
  showCodes?: boolean;
  terminated?: boolean;
}) {
  const chars = terminated ? [...text, '\0'] : [...text];
  const total = size ?? chars.length;
  const unused = Math.max(0, total - chars.length);
  return (
    <div className="ss-row" aria-label={`string ${name}`}>
      {chars.map((c, k) => (
        <div key={k} className="as-col">
          <span className={`am-cell char ss-cell ${c === '\0' ? 'nul' : ''} ${k >= total ? 'oob' : ''} ${marks[k] ?? ''}`}>
            <span className="am-val" key={`${k}-${c}`}>
              {face(c)}
            </span>
          </span>
          <span className="as-idx">[{k}]</span>
          {showCodes && <span className="ss-code">{c.charCodeAt(0)}</span>}
          <span className="as-ptr">{ptrs[k] ?? ''}</span>
        </div>
      ))}
      {unused > 0 && (
        <div className="as-col">
          <span className="am-more">+{unused} unused</span>
        </div>
      )}
    </div>
  );
}

function Say({ mood, children }: { mood: 'happy' | 'think' | 'sad' | 'talk' | 'work' | 'celebrate'; children: ReactNode }) {
  return (
    <div className="row" style={{ gap: 10, flexWrap: 'nowrap', alignItems: 'center' }}>
      <Robot mood={mood} size={40} />
      <span className="text-sm">{children}</span>
    </div>
  );
}

function Seg<T extends string | number>({ value, options, onChange, label }: { value: T; options: T[]; onChange: (v: T) => void; label?: (v: T) => string }) {
  return (
    <div className="seg">
      {options.map((o) => (
        <button key={String(o)} className={value === o ? 'on' : ''} onClick={() => onChange(o)}>
          {label ? label(o) : String(o)}
        </button>
      ))}
    </div>
  );
}

function TextInput({ value, onChange, max = 20, label }: { value: string; onChange: (v: string) => void; max?: number; label: string }) {
  return (
    <label className="field" style={{ minWidth: 150 }}>
      <span className="text-xs muted">{label}</span>
      <input className="input input-sm" value={value} maxLength={max} onChange={(e) => onChange(e.target.value)} style={{ fontFamily: 'var(--font-mono)' }} />
    </label>
  );
}

// ---------------------------------------------------------------------------
// 1. A string is a char array ending in '\0'
// ---------------------------------------------------------------------------

export function NecklaceScene() {
  const { award } = useProgress();
  const [word, setWord] = useState('Hello');
  const [size, setSize] = useState(8);
  const need = word.length + 1;
  const fits = need <= size;
  useEffect(() => {
    if (!fits) award('str-overflow', 5, 'Saw a string overflow');
  }, [fits, award]);
  return (
    <div className="scene">
      <div className="scene-controls">
        <TextInput label="Your text" value={word} onChange={setWord} max={14} />
        <Slider id="ss-size" label="char s[size]" value={size} min={2} max={16} onChange={setSize} />
      </div>
      <div className="mini-code" style={{ justifySelf: 'center', fontSize: 13 }}>{`char s[${size}] = "${word}";`}</div>
      <StrBoxes text={word} size={size} marks={Object.fromEntries([...word].map((_, k) => [k, k >= size ? 'oob' : '']))} />
      {fits ? (
        <Say mood="happy">
          "{word}" uses <b>{word.length}</b> letter boxes + <b>1</b> box for '\0' = <b>{need}</b>. The array has {size}, so it fits
          {size > need ? ` and ${size - need} box${size - need > 1 ? 'es stay' : ' stays'} unused` : ' exactly'}.
        </Say>
      ) : (
        <Say mood="sad">
          <b>Overflow!</b> "{word}" needs {need} boxes ({word.length} letters + '\0') but the array has only {size}. The red boxes are outside the array:
          real C would overwrite other memory. Make the array at least {need}.
        </Say>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// 2. ASCII: every char is a number
// ---------------------------------------------------------------------------

export function AsciiScene() {
  const { award } = useProgress();
  const [ch, setCh] = useState('A');
  const [add, setAdd] = useState(2);
  const code = ch.charCodeAt(0) || 65;
  const res = code + add;
  const isLetter = /[A-Za-z]/.test(ch);
  const flip = /[a-z]/.test(ch) ? code - 32 : /[A-Z]/.test(ch) ? code + 32 : code;
  useEffect(() => {
    if (ch !== 'A') award('str-ascii', 5, 'Explored ASCII codes');
  }, [ch, award]);
  return (
    <div className="scene">
      <div className="scene-controls">
        <TextInput label="Type one character" value={ch} onChange={(v) => setCh(v.slice(-1) || 'A')} max={2} />
        <Slider id="ss-add" label="add" value={add} min={-5} max={10} onChange={setAdd} />
      </div>
      <div className="ss-ascii">
        <div className="ss-big">
          <span className="ss-bigch">'{face(ch)}'</span>
          <span className="text-xs muted">is stored as</span>
          <span className="ss-bignum">{code}</span>
          <span className="ss-bin">{code.toString(2).padStart(8, '0')}</span>
        </div>
        <div className="ss-ops">
          <div>
            <code>
              '{face(ch)}' {add >= 0 ? '+' : '−'} {Math.abs(add)}
            </code>{' '}
            = {code} {add >= 0 ? '+' : '−'} {Math.abs(add)} = <b>{res}</b> = <b>'{res >= 32 && res < 127 ? String.fromCharCode(res) : '?'}'</b>
          </div>
          {isLetter && (
            <div>
              <code>{/[a-z]/.test(ch) ? `'${ch}' - 32` : `'${ch}' + 32`}</code> = <b>'{String.fromCharCode(flip)}'</b> (change case)
            </div>
          )}
          {/[0-9]/.test(ch) && (
            <div>
              <code>'{ch}' - '0'</code> = {code} − 48 = <b>{code - 48}</b> (the digit as a number)
            </div>
          )}
        </div>
      </div>
      <div className="ss-ranges">
        <span>
          'A'–'Z' = <b>65–90</b>
        </span>
        <span>
          'a'–'z' = <b>97–122</b>
        </span>
        <span>
          '0'–'9' = <b>48–57</b>
        </span>
        <span>
          ' ' = <b>32</b>, '\0' = <b>0</b>
        </span>
      </div>
      <Say mood="think">Inside memory there are no letters, only numbers. %c shows the number as a letter, %d shows the number itself.</Say>
    </div>
  );
}

// ---------------------------------------------------------------------------
// 3. Walk to '\0' (length, tracing)
// ---------------------------------------------------------------------------

export function WalkStrScene() {
  const { award } = useProgress();
  const [word, setWord] = useState('Code');
  const r = useRounds(word.length + 1, 700, [word]);
  useEffect(() => {
    if (r.done) award('str-walk', 5, 'Walked a string to its \\0');
  }, [r.done, award]);
  const i = r.k - 1;
  const marks: Record<number, Mark> = {};
  for (let k = 0; k < r.k; k++) marks[k] = k === i ? 'reading' : 'done';
  const atEnd = i === word.length;
  return (
    <div className="scene">
      <Controls r={r}>
        <TextInput label="Text" value={word} onChange={setWord} max={12} />
      </Controls>
      <StrBoxes text={word} marks={marks} ptrs={i >= 0 ? { [i]: `▲ i = ${i}` } : {}} />
      <div className="mini-code" style={{ justifySelf: 'center', fontSize: 13 }}>{"i = 0;\nwhile (s[i] != '\\0')\n    i++;\n// i is the length"}</div>
      <Say mood={r.done ? 'celebrate' : 'think'}>
        {r.k === 0
          ? "Press Run loop. i moves one box at a time and stops when it sees '\\0'."
          : atEnd
            ? `s[${i}] is '\\0': STOP. i = ${i}, so the length is ${word.length}. The '\\0' is not counted.`
            : `s[${i}] = '${face(word[i])}' is not '\\0', so i++ → ${i + 1}.`}
      </Say>
    </div>
  );
}

// ---------------------------------------------------------------------------
// 4. scanf("%s") vs fgets
// ---------------------------------------------------------------------------

export function ReadLineScene() {
  const { award } = useProgress();
  const [typed, setTyped] = useState('Aditi Kumar');
  const [how, setHow] = useState<'scanf' | 'fgets' | 'scanset'>('scanf');
  useEffect(() => {
    if (how !== 'scanf') award('str-fgets', 5, 'Compared scanf and fgets');
  }, [how, award]);
  const word = typed.trim().split(/\s+/)[0] ?? '';
  const stored = how === 'scanf' ? word : how === 'fgets' ? typed + '\n' : typed;
  const left = how === 'scanf' ? typed.slice(typed.indexOf(word) + word.length) + '\n' : how === 'fgets' ? '' : '\n';
  return (
    <div className="scene">
      <div className="scene-controls">
        <TextInput label="The user types (then Enter)" value={typed} onChange={setTyped} max={24} />
        <Seg value={how} options={['scanf', 'scanset', 'fgets']} onChange={setHow} label={(h) => ({ scanf: 'scanf("%s")', scanset: 'scanf(" %[^\\n]")', fgets: 'fgets' })[h]} />
      </div>
      <div className="ss-input">
        <span className="text-xs muted">Keyboard input:</span>
        {[...typed, '\n'].map((c, k) => {
          const start = typed.indexOf(word);
          const taken = how === 'fgets' ? true : how === 'scanset' ? k < typed.length : k >= start && k < start + word.length;
          const skipped = how === 'scanf' && k < start;
          return (
            <span key={k} className={taken ? 'taken' : skipped ? 'skipped' : 'left'}>
              {face(c)}
            </span>
          );
        })}
      </div>
      <StrBoxes text={stored} size={30} name="name" />
      <Say mood={how === 'scanf' && word !== typed.trim() ? 'sad' : 'happy'}>
        {how === 'scanf'
          ? `scanf("%s") stops at the first space: name = "${word}". ${left.trim() ? `"${left.trim()}" stays in the input for the next read!` : ''}`
          : how === 'fgets'
            ? `fgets takes the whole line, spaces included, AND keeps the Enter as '\\n' at the end. Remove it if you don't want it.`
            : `" %[^\\n]" means "skip spaces, then read everything that is not an Enter". The whole name is stored, without the '\\n'.`}{' '}
        Left in the input: <code>{left ? face(left.replace(/\n$/, '')) + '\\n' : 'nothing'}</code>
      </Say>
    </div>
  );
}

// ---------------------------------------------------------------------------
// 5. Change case, letter by letter
// ---------------------------------------------------------------------------

export function CaseScene() {
  const { award } = useProgress();
  const [word, setWord] = useState('hello c 2024');
  const [mode, setMode] = useState<'upper' | 'lower' | 'toggle'>('upper');
  const r = useRounds(word.length, 450, [word, mode]);
  useEffect(() => {
    if (r.done) award('str-case', 5, 'Changed case');
  }, [r.done, award]);
  const conv = (c: string) => {
    if (mode === 'upper') return /[a-z]/.test(c) ? c.toUpperCase() : c;
    if (mode === 'lower') return /[A-Z]/.test(c) ? c.toLowerCase() : c;
    return /[a-z]/.test(c) ? c.toUpperCase() : /[A-Z]/.test(c) ? c.toLowerCase() : c;
  };
  const now = [...word].map((c, k) => (k < r.k ? conv(c) : c)).join('');
  const i = r.k - 1;
  const marks: Record<number, Mark> = {};
  for (let k = 0; k < r.k; k++) marks[k] = word[k] !== conv(word[k]) ? (k === i ? 'changed' : 'done') : k === i ? 'reading' : 'dim';
  return (
    <div className="scene">
      <Controls r={r}>
        <TextInput label="Text" value={word} onChange={setWord} max={16} />
        <Seg value={mode} options={['upper', 'lower', 'toggle']} onChange={setMode} />
      </Controls>
      <StrBoxes text={now} marks={marks} ptrs={i >= 0 && !r.done ? { [i]: '▲ i' } : {}} />
      <div className="mini-code" style={{ justifySelf: 'center', fontSize: 13 }}>
        {mode === 'upper'
          ? "for (i = 0; s[i] != '\\0'; i++)\n    if (s[i] >= 'a' && s[i] <= 'z')\n        s[i] = s[i] - 32;"
          : mode === 'lower'
            ? "for (i = 0; s[i] != '\\0'; i++)\n    if (s[i] >= 'A' && s[i] <= 'Z')\n        s[i] = s[i] + 32;"
            : "for (i = 0; s[i] != '\\0'; i++)\n    if (islower(s[i])) s[i] = toupper(s[i]);\n    else if (isupper(s[i])) s[i] = tolower(s[i]);"}
      </div>
      <Say mood={r.done ? 'celebrate' : 'work'}>
        {r.k === 0
          ? 'Lower and upper case letters are exactly 32 apart in ASCII. Press Run loop.'
          : r.done
            ? `Done: "${now}". Spaces and digits were left alone because they are not letters.`
            : word[i] !== conv(word[i])
              ? `'${word[i]}' (${word.charCodeAt(i)}) becomes '${conv(word[i])}' (${conv(word[i]).charCodeAt(0)}).`
              : `'${face(word[i])}' is not a letter to change, skip it.`}
      </Say>
    </div>
  );
}

// ---------------------------------------------------------------------------
// 6. Count vowels, consonants, digits, spaces
// ---------------------------------------------------------------------------

export function CountScene() {
  const { award } = useProgress();
  const [text, setText] = useState('I love C 99');
  const r = useRounds(text.length, 380, [text]);
  useEffect(() => {
    if (r.done) award('str-count', 5, 'Counted characters');
  }, [r.done, award]);
  const kind = (c: string) => (/[aeiou]/i.test(c) ? 'vowel' : /[a-z]/i.test(c) ? 'consonant' : /[0-9]/.test(c) ? 'digit' : c === ' ' ? 'space' : 'other');
  const counts = { vowel: 0, consonant: 0, digit: 0, space: 0, other: 0 };
  [...text.slice(0, r.k)].forEach((c) => counts[kind(c)]++);
  const words = text.slice(0, r.k).trim() ? text.slice(0, r.k).trim().split(/\s+/).length : 0;
  const i = r.k - 1;
  return (
    <div className="scene">
      <Controls r={r}>
        <TextInput label="Text" value={text} onChange={setText} max={22} />
      </Controls>
      <div className="ss-row">
        {[...text].map((c, k) => (
          <div key={k} className="as-col">
            <span className={`am-cell char ss-cell ${k < r.k ? `k-${kind(c)}` : ''} ${k === i ? 'reading' : ''}`}>
              <span className="am-val">{face(c)}</span>
            </span>
            <span className="as-idx">[{k}]</span>
          </div>
        ))}
      </div>
      <div className="ss-tally">
        {(['vowel', 'consonant', 'digit', 'space'] as const).map((k) => (
          <span key={k} className={`k-${k} ${i >= 0 && kind(text[i]) === k && !r.done ? 'on' : ''}`}>
            {k}s <b>{counts[k]}</b>
          </span>
        ))}
        <span>
          words <b>{words}</b>
        </span>
      </div>
      <Say mood={r.done ? 'celebrate' : 'think'}>
        {r.k === 0
          ? 'One loop, one if-else ladder: each character goes into exactly one group.'
          : r.done
            ? `Done. Words = spaces + 1 (when words are separated by single spaces): ${counts.space} + 1 = ${counts.space + 1}.`
            : `s[${i}] = '${face(text[i])}' is a ${kind(text[i])}.`}
      </Say>
    </div>
  );
}

// ---------------------------------------------------------------------------
// 7. string.h playground
// ---------------------------------------------------------------------------

export function StrFuncScene() {
  const { award } = useProgress();
  const [a, setA] = useState('Good');
  const [b, setB] = useState('Morning');
  const [fn, setFn] = useState<'strlen' | 'strcpy' | 'strcat' | 'strcmp'>('strlen');
  useEffect(() => {
    if (fn !== 'strlen') award('str-func-' + fn, 5, `Tried ${fn}`);
  }, [fn, award]);
  const size = 16;
  let after = a;
  let result: ReactNode = null;
  if (fn === 'strlen')
    result = (
      <>
        strlen(a) = <b>{a.length}</b> (letters before '\0')
      </>
    );
  if (fn === 'strcpy') {
    after = b;
    result = <>a now holds a copy of b. The old text is gone.</>;
  }
  if (fn === 'strcat') {
    after = a + b;
    result = <>b is joined onto the end of a. a's old '\0' is overwritten.</>;
  }
  let cmp = 0;
  if (fn === 'strcmp') {
    for (let k = 0; k <= Math.max(a.length, b.length); k++) {
      const x = a.charCodeAt(k) || 0;
      const y = b.charCodeAt(k) || 0;
      if (x !== y) {
        cmp = x - y;
        break;
      }
      if (!x) break;
    }
    result = (
      <>
        strcmp(a, b) = <b>{cmp}</b>: {cmp === 0 ? 'same text' : cmp < 0 ? '"a" comes first in dictionary (ASCII) order' : '"a" comes after "b"'}
      </>
    );
  }
  const firstDiff = fn === 'strcmp' ? [...a, '\0'].findIndex((c, k) => c !== ([...b, '\0'][k] ?? '\0')) : -1;
  const overflow = after.length + 1 > size;
  return (
    <div className="scene">
      <div className="scene-controls">
        <TextInput label="char a[16]" value={a} onChange={setA} max={15} />
        <TextInput label="char b[16]" value={b} onChange={setB} max={15} />
        <Seg value={fn} options={['strlen', 'strcpy', 'strcat', 'strcmp']} onChange={setFn} />
      </div>
      <div className="mini-code" style={{ justifySelf: 'center', fontSize: 13 }}>
        {fn === 'strlen' ? 'n = strlen(a);' : fn === 'strcmp' ? 'r = strcmp(a, b);' : `${fn}(a, b);`}
      </div>
      <div className="ss-pair">
        <span className="ss-lbl">a {fn === 'strcpy' || fn === 'strcat' ? 'after' : ''}</span>
        <StrBoxes text={overflow ? after.slice(0, size) : after} name="a" size={size} terminated={!overflow} marks={fn === 'strcmp' && firstDiff >= 0 ? { [firstDiff]: 'reading' } : fn === 'strcat' ? Object.fromEntries([...b].map((_, k) => [a.length + k, 'changed'])) : fn === 'strcpy' ? Object.fromEntries([...b].map((_, k) => [k, 'changed'])) : {}} />
        <span className="ss-lbl">b</span>
        <StrBoxes text={b} name="b" size={size} marks={fn === 'strcmp' && firstDiff >= 0 ? { [firstDiff]: 'reading' } : {}} />
      </div>
      <Say mood={overflow ? 'sad' : 'happy'}>
        {overflow ? (
          <>
            <b>Overflow!</b> "{after}" needs {after.length + 1} boxes but a has {size}. strcat and strcpy never check: make sure the destination is big enough.
          </>
        ) : (
          result
        )}
      </Say>
    </div>
  );
}

// ---------------------------------------------------------------------------
// 8. Reverse / palindrome with two pointers
// ---------------------------------------------------------------------------

export function PalinScene() {
  const { award } = useProgress();
  const [word, setWord] = useState('level');
  const n = word.length;
  const checks = useMemo(() => {
    const out: { i: number; j: number; same: boolean }[] = [];
    for (let i = 0, j = n - 1; i < j; i++, j--) {
      out.push({ i, j, same: word[i] === word[j] });
      if (word[i] !== word[j]) break;
    }
    return out;
  }, [word, n]);
  const r = useRounds(checks.length, 800, [word]);
  const cur = r.k > 0 ? checks[r.k - 1] : null;
  const isPal = checks.every((c) => c.same);
  useEffect(() => {
    if (r.done) award('str-palin', 5, 'Checked a palindrome');
  }, [r.done, award]);
  const marks: Record<number, Mark> = {};
  checks.slice(0, r.k).forEach((c) => {
    marks[c.i] = c.same ? 'done' : 'oob';
    marks[c.j] = c.same ? 'done' : 'oob';
  });
  return (
    <div className="scene">
      <Controls r={r}>
        <Seg value={word} options={['level', 'madam', 'racecar', 'hello', 'noon']} onChange={setWord} />
      </Controls>
      <StrBoxes text={word} marks={marks} ptrs={cur && !r.done ? (cur.i === cur.j ? { [cur.i]: 'i j' } : { [cur.i]: '▲ i', [cur.j]: '▲ j' }) : {}} />
      <div className="mini-code" style={{ justifySelf: 'center', fontSize: 13 }}>{'i = 0; j = strlen(s) - 1;\nwhile (i < j) {\n    if (s[i] != s[j]) { ok = 0; break; }\n    i++; j--;\n}'}</div>
      <Say mood={r.done ? (isPal ? 'celebrate' : 'sad') : 'think'}>
        {!cur
          ? 'Compare the first and last letters, then move inwards. One mismatch is enough to say "not a palindrome".'
          : r.done
            ? isPal
              ? `"${word}" reads the same both ways: a palindrome!`
              : `s[${cur.i}] = '${word[cur.i]}' but s[${cur.j}] = '${word[cur.j]}'. Not a palindrome (break, no need to check more).`
            : `s[${cur.i}] = '${word[cur.i]}' and s[${cur.j}] = '${word[cur.j]}': ${cur.same ? 'same, move inwards' : 'different!'}`}
      </Say>
      {r.done && isPal && <Confetti count={10} />}
    </div>
  );
}

// ---------------------------------------------------------------------------
// 9. Character frequency with count[26]
// ---------------------------------------------------------------------------

export function CharFreqScene() {
  const { award } = useProgress();
  const [text, setText] = useState('banana');
  const letters = [...text.toLowerCase()].filter((c) => /[a-z]/.test(c));
  const r = useRounds(text.length, 450, [text]);
  useEffect(() => {
    if (r.done) award('str-freq', 5, 'Counted letter frequency');
  }, [r.done, award]);
  const count: Record<string, number> = {};
  [...text.toLowerCase().slice(0, r.k)].forEach((c) => {
    if (/[a-z]/.test(c)) count[c] = (count[c] ?? 0) + 1;
  });
  const uniq = [...new Set(letters)].sort();
  const i = r.k - 1;
  const curC = i >= 0 ? text[i]?.toLowerCase() : '';
  return (
    <div className="scene">
      <Controls r={r}>
        <TextInput label="Text" value={text} onChange={setText} max={18} />
      </Controls>
      <StrBoxes text={text} marks={i >= 0 ? { [i]: 'reading' } : {}} />
      <div className="as-bars">
        {uniq.map((c) => (
          <div key={c} className={`as-bar ${c === curC && !r.done ? 'on' : ''}`}>
            <span className="as-bar-n">{count[c] ?? 0}</span>
            <span className="as-bar-fill" style={{ height: `${(count[c] ?? 0) * 18}px` }} />
            <span className="as-idx">
              count[{c.charCodeAt(0) - 97}]<br />'{c}'
            </span>
          </div>
        ))}
      </div>
      <div className="mini-code" style={{ justifySelf: 'center', fontSize: 13 }}>{"int count[26] = {0};\nfor (i = 0; s[i] != '\\0'; i++)\n    if (isalpha(s[i]))\n        count[tolower(s[i]) - 'a']++;"}</div>
      <Say mood={r.done ? 'celebrate' : 'think'}>
        {r.k === 0
          ? "Each letter picks its counter: 'a' → count[0], 'b' → count[1] … because 'b' − 'a' = 1."
          : r.done
            ? 'Done in one pass.'
            : /[a-z]/i.test(text[i])
              ? `'${curC}' − 'a' = ${curC.charCodeAt(0) - 97}, so count[${curC.charCodeAt(0) - 97}]++ → ${count[curC]}.`
              : `'${face(text[i])}' is not a letter, skip it.`}
      </Say>
    </div>
  );
}

// ---------------------------------------------------------------------------
// 10. Sorting names (array of strings)
// ---------------------------------------------------------------------------

export function NamesScene() {
  const { award } = useProgress();
  const start = ['Ravi', 'Anu', 'Kiran', 'Bala'];
  const steps = useMemo(() => {
    const a = [...start];
    const out: { a: string[]; i: number; j: number; swap: boolean; cmp: number }[] = [];
    for (let i = 0; i < a.length - 1; i++)
      for (let j = i + 1; j < a.length; j++) {
        const x = a[i];
        const y = a[j];
        let cmp = 0;
        for (let k = 0; k <= Math.max(x.length, y.length); k++) {
          const d = (x.charCodeAt(k) || 0) - (y.charCodeAt(k) || 0);
          if (d) {
            cmp = d;
            break;
          }
        }
        const swap = cmp > 0;
        if (swap) [a[i], a[j]] = [a[j], a[i]];
        out.push({ a: [...a], i, j, swap, cmp });
      }
    return out;
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const r = useRounds(steps.length, 900);
  useEffect(() => {
    if (r.done) award('str-names', 10, 'Sorted names');
  }, [r.done, award]);
  const cur = r.k > 0 ? steps[r.k - 1] : null;
  const arr = cur ? cur.a : start;
  return (
    <div className="scene">
      <Controls r={r} />
      <div className="ss-names">
        {arr.map((nm, row) => (
          <div key={row} className={`ss-namerow ${cur && !r.done && (row === cur.i || row === cur.j) ? (cur.swap ? 'swap' : 'cmp') : ''}`}>
            <span className="am-rowlabel">names[{row}]</span>
            <StrBoxes text={nm} size={8} name={`names[${row}]`} />
          </div>
        ))}
      </div>
      <Say mood={r.done ? 'celebrate' : 'think'}>
        {!cur
          ? 'char names[4][8]: 4 rows, each row is one string. To sort, compare rows with strcmp and swap whole rows with strcpy.'
          : r.done
            ? `Sorted A to Z: ${arr.join(', ')}.`
            : `strcmp(names[${cur.i}], names[${cur.j}]) = ${cur.cmp} → ${cur.swap ? 'positive, so SWAP the two rows (using strcpy and a temp).' : 'negative, already in order.'}`}
      </Say>
    </div>
  );
}

// ---------------------------------------------------------------------------
// 11. Find a character / a word
// ---------------------------------------------------------------------------

export function FindScene() {
  const { award } = useProgress();
  const [text, setText] = useState('the cat sat on the mat');
  const [key, setKey] = useState('at');
  const positions = useMemo(() => {
    const out: number[] = [];
    if (!key) return out;
    for (let i = 0; i + key.length <= text.length; i++) if (text.slice(i, i + key.length) === key) out.push(i);
    return out;
  }, [text, key]);
  const tries = Math.max(0, text.length - key.length + 1);
  const r = useRounds(tries, 260, [text, key]);
  useEffect(() => {
    if (r.done) award('str-find', 5, 'Searched in a string');
  }, [r.done, award]);
  const i = r.k - 1;
  const marks: Record<number, Mark> = {};
  positions.filter((p) => p < r.k).forEach((p) => {
    for (let k = 0; k < key.length; k++) marks[p + k] = 'changed';
  });
  if (i >= 0 && !r.done) for (let k = 0; k < key.length; k++) if (!marks[i + k]) marks[i + k] = text[i + k] === key[k] ? 'match' : 'reading';
  return (
    <div className="scene">
      <Controls r={r}>
        <TextInput label="Text" value={text} onChange={setText} max={26} />
        <TextInput label="Find" value={key} onChange={setKey} max={6} />
      </Controls>
      <StrBoxes text={text} marks={marks} ptrs={i >= 0 && !r.done ? { [i]: '▲ i' } : {}} />
      <div className="mini-code" style={{ justifySelf: 'center', fontSize: 13 }}>{'for (i = 0; i + m <= n; i++) {\n    for (k = 0; k < m; k++)\n        if (s[i + k] != w[k]) break;\n    if (k == m) printf("found at %d", i);\n}'}</div>
      <Say mood={r.done ? (positions.length ? 'celebrate' : 'sad') : 'think'}>
        {r.k === 0
          ? `Slide "${key}" along the text. At each position i, compare letter by letter.`
          : r.done
            ? positions.length
              ? `"${key}" found ${positions.length} time${positions.length > 1 ? 's' : ''}, at index ${positions.join(', ')}.`
              : `"${key}" is not in the text.`
            : positions.includes(i)
              ? `At i = ${i} all ${key.length} letters match: FOUND!`
              : `At i = ${i}: mismatch, slide one step right.`}
      </Say>
    </div>
  );
}
