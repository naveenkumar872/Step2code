/**
 * A small C expression engine for teaching operators.
 * Parses an expression into a tree, evaluates it with C rules
 * (int division, %, 0/1 for comparisons, short-circuit &&/||, ++/--, assignment),
 * and can record every reduction step so students see the order C works in.
 */

export type CType = 'int' | 'float' | 'double' | 'char';
export interface Val {
  type: CType;
  v: number;
}
export type Env = Record<string, Val>;

export type Node =
  | { k: 'num'; val: Val; src: string }
  | { k: 'var'; name: string }
  | { k: 'elem'; name: string; idx: Node[] }
  | { k: 'group'; e: Node }
  | { k: 'unary'; op: '-' | '+' | '!' | '~'; e: Node }
  | { k: 'cast'; to: CType; e: Node }
  | { k: 'incdec'; op: '++' | '--'; prefix: boolean; name: string; idx?: Node[] }
  | { k: 'bin'; op: string; l: Node; r: Node }
  | { k: 'assign'; op: string; name: string; idx?: Node[]; e: Node }
  | { k: 'cond'; c: Node; a: Node; b: Node };

/** The memory key of an array element, e.g. a[2] or m[1][0]. */
export const elemKey = (name: string, idx: number[]) => name + idx.map((i) => `[${i}]`).join('');

export class CError extends Error {}

// ---------------- Tokenizer ----------------

type Tok = { t: 'num' | 'char' | 'id' | 'op' | 'type'; s: string };
const OPS = ['<<=', '>>=', '&=', '|=', '^=', '<<', '>>', '++', '--', '+=', '-=', '*=', '/=', '%=', '==', '!=', '<=', '>=', '&&', '||', '+', '-', '*', '/', '%', '<', '>', '!', '=', '(', ')', '?', ':', '[', ']', '&', '|', '^', '~'];
const TYPES = new Set(['int', 'float', 'double', 'char']);

function lex(src: string): Tok[] {
  const out: Tok[] = [];
  let i = 0;
  while (i < src.length) {
    const c = src[i];
    if (/\s/.test(c)) {
      i++;
      continue;
    }
    const num = /^(\d+\.\d*|\.\d+|\d+)([fF]?)/.exec(src.slice(i));
    if (num) {
      out.push({ t: 'num', s: num[0] });
      i += num[0].length;
      continue;
    }
    const ch = /^'(\\.|[^'])'/.exec(src.slice(i));
    if (ch) {
      out.push({ t: 'char', s: ch[0] });
      i += ch[0].length;
      continue;
    }
    const id = /^[A-Za-z_]\w*/.exec(src.slice(i));
    if (id) {
      out.push({ t: TYPES.has(id[0]) ? 'type' : 'id', s: id[0] });
      i += id[0].length;
      continue;
    }
    const op = OPS.find((o) => src.startsWith(o, i));
    if (op) {
      out.push({ t: 'op', s: op });
      i += op.length;
      continue;
    }
    throw new CError(`I don't understand "${c}". Use numbers, variable names and operators like + - * / % == && ++.`);
  }
  return out;
}

// ---------------- Parser (precedence climbing) ----------------

const BIN_PREC: Record<string, number> = {
  '||': 1,
  '&&': 2,
  '|': 3,
  '^': 4,
  '&': 5,
  '==': 6,
  '!=': 6,
  '<': 7,
  '<=': 7,
  '>': 7,
  '>=': 7,
  '<<': 8,
  '>>': 8,
  '+': 9,
  '-': 9,
  '*': 10,
  '/': 10,
  '%': 10,
};
const ASSIGN = new Set(['=', '+=', '-=', '*=', '/=', '%=', '&=', '|=', '^=', '<<=', '>>=']);

export function parse(src: string): Node {
  const toks = lex(src);
  let p = 0;
  const peek = () => toks[p];
  const eat = (s?: string) => {
    const t = toks[p];
    if (!t || (s && t.s !== s)) throw new CError(s ? `Expected "${s}"${t ? ` but found "${t.s}"` : ' at the end'}.` : 'The expression ended too early.');
    p++;
    return t;
  };

  function primary(): Node {
    const t = peek();
    if (!t) throw new CError('The expression ended too early. Something is missing.');
    if (t.s === '(') {
      // cast?
      if (toks[p + 1]?.t === 'type' && toks[p + 2]?.s === ')') {
        p++;
        const to = eat().s as CType;
        eat(')');
        return { k: 'cast', to, e: unary() };
      }
      eat('(');
      const e = assignment();
      eat(')');
      return { k: 'group', e };
    }
    if (t.t === 'num') {
      p++;
      const isFloat = /[.]/.test(t.s) || /[fF]$/.test(t.s);
      const v = parseFloat(t.s);
      return { k: 'num', src: t.s, val: isFloat ? { type: /[fF]$/.test(t.s) ? 'float' : 'double', v } : { type: 'int', v } };
    }
    if (t.t === 'char') {
      p++;
      const inner = t.s.slice(1, -1);
      const ch = inner.startsWith('\\') ? ({ n: '\n', t: '\t', '0': '\0' } as Record<string, string>)[inner[1]] ?? inner[1] : inner;
      return { k: 'num', src: t.s, val: { type: 'char', v: ch.charCodeAt(0) } };
    }
    if (t.t === 'id') {
      p++;
      const idx = indexes();
      if (peek()?.s === '++' || peek()?.s === '--') {
        const op = eat().s as '++' | '--';
        return { k: 'incdec', op, prefix: false, name: t.s, ...(idx.length ? { idx } : {}) };
      }
      return idx.length ? { k: 'elem', name: t.s, idx } : { k: 'var', name: t.s };
    }
    throw new CError(`Unexpected "${t.s}".`);
  }

  // Reads [i][j]… after an array name.
  function indexes(): Node[] {
    const idx: Node[] = [];
    while (peek()?.s === '[') {
      p++;
      if (peek()?.s === ']') throw new CError('An index is missing inside [ ]. Write the box number, like a[0].');
      idx.push(assignment());
      eat(']');
    }
    return idx;
  }

  function unary(): Node {
    const t = peek();
    if (t && (t.s === '++' || t.s === '--')) {
      p++;
      const id = eat();
      if (id.t !== 'id') throw new CError(`${t.s} needs a variable after it, like ${t.s}x.`);
      const idx = indexes();
      return { k: 'incdec', op: t.s as '++' | '--', prefix: true, name: id.s, ...(idx.length ? { idx } : {}) };
    }
    if (t && (t.s === '-' || t.s === '+' || t.s === '!' || t.s === '~')) {
      p++;
      return { k: 'unary', op: t.s as '-' | '+' | '!' | '~', e: unary() };
    }
    return primary();
  }

  function binary(minPrec: number): Node {
    let left = unary();
    for (;;) {
      const t = peek();
      const prec = t ? BIN_PREC[t.s] : undefined;
      if (!t || prec === undefined || prec < minPrec) return left;
      p++;
      const right = binary(prec + 1); // left-to-right
      left = { k: 'bin', op: t.s, l: left, r: right };
    }
  }

  function assignment(): Node {
    const t = peek();
    const nx = toks[p + 1];
    if (t?.t === 'id' && nx && ASSIGN.has(nx.s)) {
      p += 2;
      return { k: 'assign', op: nx.s, name: t.s, e: assignment() }; // right-to-left
    }
    // a[i] = …  /  m[i][j] += …
    if (t?.t === 'id' && nx?.s === '[') {
      const save = p;
      p++;
      const idx = indexes();
      const op = peek();
      if (op && ASSIGN.has(op.s)) {
        p++;
        return { k: 'assign', op: op.s, name: t.s, idx, e: assignment() };
      }
      p = save;
    }
    return conditional();
  }

  function conditional(): Node {
    const c = binary(1);
    if (peek()?.s === '?') {
      p++;
      const a = assignment();
      eat(':');
      const b = conditional();
      return { k: 'cond', c, a, b };
    }
    return c;
  }

  const tree = assignment();
  if (p < toks.length) throw new CError(`Unexpected "${toks[p].s}". Did you forget an operator?`);
  return tree;
}

// ---------------- Values ----------------

const isFloat = (t: CType) => t === 'float' || t === 'double';

export function fmtVal(x: Val): string {
  if (isFloat(x.type)) {
    if (!Number.isFinite(x.v)) return String(x.v);
    const s = String(Number(x.v.toPrecision(x.type === 'float' ? 7 : 15)));
    return /[.e]/.test(s) ? s : s + '.0';
  }
  if (x.type === 'char') {
    if (x.v === 0) return "'\\0'";
    if (x.v === 10) return "'\\n'";
    const c = String.fromCharCode(x.v);
    return x.v >= 32 && x.v < 127 ? `'${c}'` : String(x.v);
  }
  return String(x.v);
}

function convert(x: Val, to: CType): Val {
  if (to === 'int') return { type: 'int', v: Math.trunc(x.v) | 0 };
  if (to === 'char') return { type: 'char', v: ((((Math.trunc(x.v) + 128) % 256) + 256) % 256) - 128 };
  if (to === 'float') return { type: 'float', v: Math.fround(x.v) };
  return { type: 'double', v: x.v };
}

function arith(op: string, a: Val, b: Val): Val {
  const floating = isFloat(a.type) || isFloat(b.type);
  // C's usual conversions: double wins over float, float wins over int.
  const type: CType = a.type === 'double' || b.type === 'double' ? 'double' : floating ? 'float' : 'int';
  const fl = (v: number) => (type === 'float' ? Math.fround(v) : v);
  const x = a.v;
  const y = b.v;
  switch (op) {
    case '+':
      return { type, v: floating ? fl(x + y) : (x + y) | 0 };
    case '-':
      return { type, v: floating ? fl(x - y) : (x - y) | 0 };
    case '*':
      return { type, v: floating ? fl(x * y) : Math.imul(x, y) };
    case '/':
      if (!floating && y === 0) throw new CError('Division by zero! With ints this crashes the program.');
      return { type, v: floating ? fl(x / y) : Math.trunc(x / y) | 0 };
    case '%':
      if (floating) throw new CError('% only works with whole numbers (int or char), not float or double.');
      if (y === 0) throw new CError('% by zero! This crashes the program.');
      return { type, v: x % y | 0 };
    case '<':
      return { type: 'int', v: x < y ? 1 : 0 };
    case '<=':
      return { type: 'int', v: x <= y ? 1 : 0 };
    case '>':
      return { type: 'int', v: x > y ? 1 : 0 };
    case '>=':
      return { type: 'int', v: x >= y ? 1 : 0 };
    case '==':
      return { type: 'int', v: x === y ? 1 : 0 };
    case '!=':
      return { type: 'int', v: x !== y ? 1 : 0 };
    case '&':
    case '|':
    case '^':
    case '<<':
    case '>>': {
      if (floating) throw new CError(`${op} works on the bits of whole numbers (int or char), not float or double.`);
      const v = op === '&' ? x & y : op === '|' ? x | y : op === '^' ? x ^ y : op === '<<' ? x << y : x >> y;
      return { type: 'int', v };
    }
  }
  throw new CError(`Unknown operator ${op}`);
}

// ---------------- Rendering ----------------

export interface Seg {
  text: string;
  hl?: boolean;
}

/** Renders a tree to text, marking the node(s) in `mark` as highlighted. */
export function render(n: Node, mark?: Node | Set<Node>): Seg[] {
  const hit = mark instanceof Set ? mark.has(n) : n === mark;
  const wrap = (segs: Seg[]): Seg[] => (hit ? [{ text: segs.map((s) => s.text).join(''), hl: true }] : segs);
  switch (n.k) {
    case 'num':
      return wrap([{ text: n.src }]);
    case 'var':
      return wrap([{ text: n.name }]);
    case 'elem':
      return wrap([{ text: n.name }, ...renderIdx(n.idx, mark)]);
    case 'group':
      return wrap([{ text: '(' }, ...render(n.e, mark), { text: ')' }]);
    case 'unary':
      return wrap([{ text: n.op }, ...render(n.e, mark)]);
    case 'cast':
      return wrap([{ text: `(${n.to})` }, ...render(n.e, mark)]);
    case 'incdec': {
      const target = [{ text: n.name }, ...renderIdx(n.idx, mark)];
      return wrap(n.prefix ? [{ text: n.op }, ...target] : [...target, { text: n.op }]);
    }
    case 'bin':
      return wrap([...render(n.l, mark), { text: ` ${n.op} ` }, ...render(n.r, mark)]);
    case 'assign':
      return wrap([{ text: n.name }, ...renderIdx(n.idx, mark), { text: ` ${n.op} ` }, ...render(n.e, mark)]);
    case 'cond':
      return wrap([...render(n.c, mark), { text: ' ? ' }, ...render(n.a, mark), { text: ' : ' }, ...render(n.b, mark)]);
  }
}

function renderIdx(idx: Node[] | undefined, mark?: Node | Set<Node>): Seg[] {
  return (idx ?? []).flatMap((x) => [{ text: '[' }, ...render(x, mark), { text: ']' }]);
}

export const toText = (n: Node) => render(n).map((s) => s.text).join('');
const idxText = (idx?: Node[]) => (idx ?? []).map((x) => `[${bracketed(x)}]`).join('');

/** Fully bracketed form: shows exactly how C groups the expression. */
export function bracketed(n: Node, top = true): string {
  switch (n.k) {
    case 'num':
      return n.src;
    case 'var':
      return n.name;
    case 'elem':
      return n.name + idxText(n.idx);
    case 'group':
      return bracketed(n.e, top);
    case 'unary':
      return `${n.op}${bracketed(n.e, false)}`;
    case 'cast':
      return `(${n.to})${bracketed(n.e, false)}`;
    case 'incdec':
      return n.prefix ? n.op + n.name + idxText(n.idx) : n.name + idxText(n.idx) + n.op;
    case 'bin': {
      const s = `${bracketed(n.l, false)} ${n.op} ${bracketed(n.r, false)}`;
      return top ? s : `(${s})`;
    }
    case 'assign': {
      const s = `${n.name}${idxText(n.idx)} ${n.op} ${bracketed(n.e, true)}`;
      return top ? s : `(${s})`;
    }
    case 'cond': {
      const s = `${bracketed(n.c, false)} ? ${bracketed(n.a, false)} : ${bracketed(n.b, false)}`;
      return top ? s : `(${s})`;
    }
  }
}

// ---------------- Evaluation, one step at a time ----------------

export interface Step {
  before: Seg[];
  after: string;
  note: string;
  env: Env;
  kind: 'var' | 'op' | 'skip' | 'assign' | 'inc' | 'cast' | 'paren';
}

const lit = (val: Val): Node => ({ k: 'num', val, src: fmtVal(val) });
const isLit = (n: Node): n is Extract<Node, { k: 'num' }> => n.k === 'num';

const arrayKeys = (env: Env, name: string) => Object.keys(env).filter((k) => k.startsWith(name + '['));

function lookup(env: Env, name: string): Val {
  const v = env[name];
  if (!v) {
    if (arrayKeys(env, name).length) throw new CError(`${name} is an array: a row of boxes. Use ${name}[i] to read one box.`);
    throw new CError(`'${name}' is not declared. Declare it first, like: int ${name} = 0;`);
  }
  return v;
}

/** Reads one array element, with a clear message when the index is outside the array. */
function lookupElem(env: Env, name: string, idx: number[]): Val {
  const key = elemKey(name, idx);
  const v = env[key];
  if (v) return v;
  const keys = arrayKeys(env, name);
  if (!keys.length) {
    if (env[name]) throw new CError(`${name} is a normal variable, not an array, so ${key} has no meaning.`);
    throw new CError(`'${name}' is not declared. Declare the array first, like: int ${name}[5];`);
  }
  const dims = keys[keys.length - 1].slice(name.length).match(/\d+/g)!.map((d) => Number(d) + 1);
  if (dims.length !== idx.length)
    throw new CError(`${name} needs ${dims.length} index${dims.length > 1 ? 'es' : ''} like ${name}${dims.map(() => '[0]').join('')}, but ${key} has ${idx.length}.`);
  const last = elemKey(name, dims.map((d) => d - 1));
  throw new CError(
    `${key} is OUT OF BOUNDS! ${name} only has boxes ${elemKey(name, dims.map(() => 0))} to ${last}. Real C does not stop you: it reads or overwrites memory that is not yours. Always keep the index between 0 and size − 1.`,
  );
}

const ordinal = (n: number) => `${n}${n % 10 === 1 && n % 100 !== 11 ? 'st' : n % 10 === 2 && n % 100 !== 12 ? 'nd' : n % 10 === 3 && n % 100 !== 13 ? 'rd' : 'th'}`;
const boxWord = (idx: number[]) => (idx.length === 1 ? ` (index ${idx[0]} = the ${ordinal(idx[0] + 1)} box)` : ` (row ${idx[0]}, column ${idx[1]}${idx.length > 2 ? `, … ` : ''})`);

const OP_WORDS: Record<string, string> = {
  '+': 'add',
  '-': 'subtract',
  '*': 'multiply',
  '/': 'divide',
  '%': 'remainder',
  '<': 'is less than?',
  '<=': 'is less than or equal?',
  '>': 'is greater than?',
  '>=': 'is greater than or equal?',
  '==': 'is equal?',
  '!=': 'is not equal?',
};

/** Performs exactly one reduction. Returns the new tree, or null if already a value. */
function stepOnce(root: Node, env: Env): { tree: Node; mark: Node; note: string; env: Env; kind: Step['kind'] } | null {
  let result: { mark: Node; replacement: Node; note: string; env: Env; kind: Step['kind'] } | null = null;

  // Works out the next index that is not a plain number yet. Returns null when all are numbers.
  function reduceIdx(idx: Node[] | undefined): Node[] | null {
    if (!idx) return null;
    const k = idx.findIndex((x) => !isLit(x));
    if (k < 0) return null;
    const copy = [...idx];
    copy[k] = visit(idx[k]);
    return copy;
  }
  const idxVals = (idx: Node[] | undefined, name: string) =>
    (idx ?? []).map((x) => {
      const v = (x as Extract<Node, { k: 'num' }>).val;
      if (v.type === 'float' || v.type === 'double') throw new CError(`An index must be a whole number, but ${name}[${fmtVal(v)}] uses a decimal.`);
      return v.v;
    });

  function visit(n: Node): Node {
    if (result) return n;
    switch (n.k) {
      case 'num':
        return n;
      case 'var': {
        const v = lookup(env, n.name);
        result = { mark: n, replacement: lit(v), note: `Look up ${n.name}: it holds ${fmtVal(v)}`, env, kind: 'var' };
        return result.replacement;
      }
      case 'elem': {
        const r = reduceIdx(n.idx);
        if (r) return { ...n, idx: r };
        const iv = idxVals(n.idx, n.name);
        const v = lookupElem(env, n.name, iv);
        result = { mark: n, replacement: lit(v), note: `Look up ${elemKey(n.name, iv)}${boxWord(iv)}: it holds ${fmtVal(v)}`, env, kind: 'var' };
        return result.replacement;
      }
      case 'group': {
        if (isLit(n.e)) {
          result = { mark: n, replacement: n.e, note: 'Brackets are done, remove them', env, kind: 'paren' };
          return n.e;
        }
        return { ...n, e: visit(n.e) };
      }
      case 'cast': {
        if (!isLit(n.e)) return { ...n, e: visit(n.e) };
        const v = convert(n.e.val, n.to);
        result = { mark: n, replacement: lit(v), note: `Cast to ${n.to}: ${fmtVal(n.e.val)} becomes ${fmtVal(v)}`, env, kind: 'cast' };
        return result.replacement;
      }
      case 'unary': {
        if (!isLit(n.e)) return { ...n, e: visit(n.e) };
        const x = n.e.val;
        if (n.op === '~' && isFloat(x.type)) throw new CError('~ works on the bits of whole numbers, not float or double.');
        const v: Val = n.op === '!' ? { type: 'int', v: x.v ? 0 : 1 } : n.op === '~' ? { type: 'int', v: ~x.v } : n.op === '-' ? { type: x.type === 'char' ? 'int' : x.type, v: -x.v } : { ...x };
        result = {
          mark: n,
          replacement: lit(v),
          note: n.op === '!' ? `NOT flips it: ${x.v ? 'true' : 'false'} becomes ${v.v ? 'true (1)' : 'false (0)'}` : n.op === '~' ? `~ flips every bit: ~${fmtVal(x)} = ${fmtVal(v)} (always −(x + 1))` : `Negative: ${fmtVal(v)}`,
          env,
          kind: 'op',
        };
        return result.replacement;
      }
      case 'incdec': {
        const r = reduceIdx(n.idx);
        if (r) return { ...n, idx: r };
        const iv = n.idx ? idxVals(n.idx, n.name) : [];
        const key = n.idx ? elemKey(n.name, iv) : n.name;
        const old = n.idx ? lookupElem(env, n.name, iv) : lookup(env, n.name);
        const nv = convert({ type: old.type, v: old.v + (n.op === '++' ? 1 : -1) }, old.type);
        const newEnv = { ...env, [key]: nv };
        const used = n.prefix ? nv : old;
        const note = n.prefix
          ? `${n.op}${key}: first change ${key} to ${fmtVal(nv)}, then use the NEW value ${fmtVal(nv)}`
          : `${key}${n.op}: use the OLD value ${fmtVal(old)}, then change ${key} to ${fmtVal(nv)}`;
        result = { mark: n, replacement: lit(used), note, env: newEnv, kind: 'inc' };
        return result.replacement;
      }
      case 'bin': {
        if (n.op === '&&' || n.op === '||') {
          if (!isLit(n.l)) return { ...n, l: visit(n.l) };
          const lv = n.l.val.v !== 0;
          if (n.op === '&&' && !lv) {
            result = { mark: n, replacement: lit({ type: 'int', v: 0 }), note: 'Left side is false, so && is false. C skips the right side completely (short-circuit).', env, kind: 'skip' };
            return result.replacement;
          }
          if (n.op === '||' && lv) {
            result = { mark: n, replacement: lit({ type: 'int', v: 1 }), note: 'Left side is true, so || is true. C skips the right side completely (short-circuit).', env, kind: 'skip' };
            return result.replacement;
          }
          if (!isLit(n.r)) return { ...n, r: visit(n.r) };
          const v: Val = { type: 'int', v: n.r.val.v !== 0 ? 1 : 0 };
          result = {
            mark: n,
            replacement: lit(v),
            note: n.op === '&&' ? `Both sides checked: ${lv ? 1 : 0} && ${n.r.val.v ? 1 : 0} = ${v.v}` : `Left was false, so the answer is the right side: ${v.v}`,
            env,
            kind: 'op',
          };
          return result.replacement;
        }
        if (!isLit(n.l)) return { ...n, l: visit(n.l) };
        if (!isLit(n.r)) return { ...n, r: visit(n.r) };
        const v = arith(n.op, n.l.val, n.r.val);
        const a = n.l.val;
        const b = n.r.val;
        let note = `${OP_WORDS[n.op] ?? n.op}: ${fmtVal(a)} ${n.op} ${fmtVal(b)} = ${fmtVal(v)}`;
        if (n.op === '/' && v.type === 'int' && a.v % b.v !== 0) note += ` (both are ints, so the decimal part is cut off)`;
        if (n.op === '%') note = `remainder: ${fmtVal(a)} ÷ ${fmtVal(b)} leaves ${fmtVal(v)}`;
        if (['&', '|', '^'].includes(n.op)) {
          const w = Math.max(4, (Math.max(a.v, b.v, v.v) >>> 0).toString(2).length);
          const bin = (x: number) => (x >>> 0).toString(2).slice(-w).padStart(w, '0');
          note = `bit by bit ${n.op === '&' ? 'AND (1 only if both are 1)' : n.op === '|' ? 'OR (1 if either is 1)' : 'XOR (1 if they differ)'}: ${bin(a.v)} ${n.op} ${bin(b.v)} = ${bin(v.v)} = ${fmtVal(v)}`;
        }
        if (n.op === '<<') note = `shift left ${fmtVal(b)}: ${fmtVal(a)} × 2^${fmtVal(b)} = ${fmtVal(v)}`;
        if (n.op === '>>') note = `shift right ${fmtVal(b)}: ${fmtVal(a)} ÷ 2^${fmtVal(b)} = ${fmtVal(v)} (whole number)`;
        if (['<', '<=', '>', '>=', '==', '!='].includes(n.op)) note = `${fmtVal(a)} ${OP_WORDS[n.op]} ${v.v ? 'Yes → 1 (true)' : 'No → 0 (false)'}`;
        if ((isFloat(a.type) !== isFloat(b.type)) && ['+', '-', '*', '/'].includes(n.op)) note += ' (int and decimal mixed, so the result is a decimal)';
        result = { mark: n, replacement: lit(v), note, env, kind: 'op' };
        return result.replacement;
      }
      case 'cond': {
        if (!isLit(n.c)) return { ...n, c: visit(n.c) };
        const yes = n.c.val.v !== 0;
        const chosen = yes ? n.a : n.b;
        result = {
          mark: n,
          replacement: chosen,
          note: yes ? 'The condition is true (non-zero), so ?: takes the value after ?' : 'The condition is false (0), so ?: takes the value after :',
          env,
          kind: 'op',
        };
        return chosen;
      }
      case 'assign': {
        const ri = reduceIdx(n.idx);
        if (ri) return { ...n, idx: ri };
        if (!isLit(n.e)) return { ...n, e: visit(n.e) };
        const iv = n.idx ? idxVals(n.idx, n.name) : [];
        const key = n.idx ? elemKey(n.name, iv) : n.name;
        const old = n.idx ? lookupElem(env, n.name, iv) : lookup(env, n.name);
        const rhs = n.e.val;
        const raw = n.op === '=' ? rhs : arith(n.op.slice(0, -1), old, rhs);
        const nv = convert(raw, old.type);
        const newEnv = { ...env, [key]: nv };
        let note =
          n.op === '='
            ? `Store ${fmtVal(rhs)} in ${key}${n.idx ? boxWord(iv) : ''}`
            : `${key} ${n.op} ${fmtVal(rhs)} means ${key} = ${key} ${n.op[0]} ${fmtVal(rhs)} = ${fmtVal(old)} ${n.op[0]} ${fmtVal(rhs)}, so ${key} becomes ${fmtVal(nv)}`;
        if (nv.v !== raw.v) note += ` (${key} is ${old.type}, so ${fmtVal(raw)} is stored as ${fmtVal(nv)})`;
        result = { mark: n, replacement: lit(nv), note, env: newEnv, kind: 'assign' };
        return result.replacement;
      }
    }
  }

  const tree = visit(root);
  if (!result) return null;
  const r = result as { mark: Node; replacement: Node; note: string; env: Env; kind: Step['kind'] };
  return { tree, mark: r.mark, note: r.note, env: r.env, kind: r.kind };
}

export interface TraceResult {
  steps: Step[];
  value: Val | null;
  env: Env;
  error: string | null;
  bracketed: string;
}

export function trace(src: string, env: Env, opts: { substituteFirst?: boolean } = {}): TraceResult {
  let tree: Node;
  try {
    tree = parse(src);
  } catch (e) {
    return { steps: [], value: null, env, error: (e as Error).message, bracketed: '' };
  }
  const steps: Step[] = [];
  let cur = tree;
  let e = env;
  try {
    // Optionally replace every plain variable with its value in one first step.
    if (opts.substituteFirst) {
      const marks = new Set<Node>();
      const sub = (n: Node): Node => {
        switch (n.k) {
          case 'var':
            marks.add(n);
            return lit(lookup(e, n.name));
          case 'elem': {
            const idx = n.idx.map(sub);
            if (idx.every(isLit)) {
              marks.add(n);
              return lit(lookupElem(e, n.name, idx.map((x) => (x as Extract<Node, { k: 'num' }>).val.v)));
            }
            return { ...n, idx };
          }
          case 'group':
            return { ...n, e: sub(n.e) };
          case 'unary':
          case 'cast':
            return { ...n, e: sub(n.e) };
          case 'cond':
            return { ...n, c: sub(n.c) };
          case 'bin':
            // a variable on the right of && / || may never be read; leave it for later
            if (n.op === '&&' || n.op === '||') return { ...n, l: sub(n.l) };
            return { ...n, l: sub(n.l), r: sub(n.r) };
          default:
            return n; // leave ++/-- and assignments to their own steps
        }
      };
      const next = sub(cur);
      if (marks.size) {
        steps.push({ before: render(cur, marks), after: toText(next), note: 'Replace each variable with the value in its box', env: e, kind: 'var' });
        cur = next;
      }
    }
    for (let guard = 0; guard < 200; guard++) {
      const s = stepOnce(cur, e);
      if (!s) break;
      steps.push({ before: render(cur, s.mark), after: toText(s.tree), note: s.note, env: s.env, kind: s.kind });
      cur = s.tree;
      e = s.env;
    }
  } catch (err) {
    return { steps, value: null, env: e, error: (err as Error).message, bracketed: bracketed(tree) };
  }
  return { steps, value: isLit(cur) ? cur.val : null, env: e, error: null, bracketed: bracketed(tree) };
}

/** Quick evaluate (no steps). */
export function evalC(src: string, env: Env): { value: Val | null; env: Env; error: string | null } {
  const t = trace(src, env);
  return { value: t.value, env: t.env, error: t.error };
}

/**
 * The memory box a statement writes to: "x" for x = 5, "a[2]" for a[i] = 5 when i is 2,
 * or for a scanf target like a[i]. Checks the index is inside the array. Null if nothing is written.
 */
export function lvalueKey(src: string, env: Env): string | null {
  const n = parse(src);
  const t = n.k === 'assign' || n.k === 'incdec' || n.k === 'var' || n.k === 'elem' ? n : null;
  if (!t) return null;
  const idx = t.k === 'var' ? undefined : t.idx;
  if (!idx) return t.name;
  const vals = idx.map((x) => {
    const r = evalC(bracketed(x), env);
    if (r.error) throw new CError(r.error);
    return r.value!.v;
  });
  lookupElem(env, t.name, vals);
  return elemKey(t.name, vals);
}

export const mk = (type: CType, v: number): Val => (type === 'float' ? { type, v: Math.fround(v) } : { type, v });

/** printf-style text for a value: %d for ints, %f for decimals, %c for chars. */
export function printed(v: Val): string {
  if (isFloat(v.type)) return v.v.toFixed(6);
  return String(v.v);
}
