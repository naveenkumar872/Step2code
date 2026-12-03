/**
 * A small C interpreter with a REAL memory model, for teaching pointers, structs,
 * malloc/free and linked lists. Every variable has an address; pointers hold addresses;
 * the stack (one frame per function call) and the heap are shown step by step.
 *
 * Supported: int, char, float, double, void, pointers (any depth), 1-D arrays, structs,
 * #define constants, functions (pointer / struct / array parameters, recursion),
 * if / else, while, do-while, for, break, continue, return,
 * & * -> . [] ++ -- casts sizeof, printf (%d %c %f %s %p …), scanf, malloc, calloc, free,
 * strcpy, strlen, strcmp, strcat.
 */
import { formatPrintf, unescapeC, type CValue } from './cprintf';
import { scanOne } from './cscanf';

// ===========================================================================
// Types
// ===========================================================================

export type CT =
  | { k: 'int' }
  | { k: 'char' }
  | { k: 'float' }
  | { k: 'double' }
  | { k: 'void' }
  | { k: 'ptr'; to: CT }
  | { k: 'arr'; of: CT; n: number }
  | { k: 'struct'; name: string };

const INT: CT = { k: 'int' };
const CHAR: CT = { k: 'char' };
const DOUBLE: CT = { k: 'double' };
const VOIDP: CT = { k: 'ptr', to: { k: 'void' } };

interface Field {
  name: string;
  t: CT;
  off: number;
}
interface StructDef {
  fields: Field[];
  size: number;
  align: number;
}

export class MemError extends Error {}
class Halt extends Error {}

/** Addresses are shown in hex, like real C. */
export const hex = (a: number) => (a === 0 ? 'NULL' : '0x' + a.toString(16));
const GARBAGE_INT = 32764;
const GARBAGE_PTR = 0xbeef;

// ===========================================================================
// Lexer
// ===========================================================================

interface Tok {
  t: 'num' | 'chr' | 'str' | 'id' | 'kw' | 'op' | 'eof';
  s: string;
  line: number;
  v?: number;
  float?: boolean;
}

const KW = new Set(['int', 'char', 'float', 'double', 'void', 'struct', 'if', 'else', 'while', 'for', 'do', 'return', 'break', 'continue', 'sizeof', 'const', 'unsigned']);
const OPS = ['->', '++', '--', '<=', '>=', '==', '!=', '&&', '||', '+=', '-=', '*=', '/=', '%=', '+', '-', '*', '/', '%', '<', '>', '=', '!', '&', '?', ':', ';', ',', '.', '(', ')', '[', ']', '{', '}'];

function charValue(body: string): number {
  if (body.startsWith('\\')) {
    const map: Record<string, number> = { n: 10, t: 9, '0': 0, '\\': 92, "'": 39, '"': 34, r: 13, a: 7 };
    return map[body[1]] ?? body.charCodeAt(1);
  }
  return body.charCodeAt(0);
}

function lex(lines: string[]): Tok[] {
  const out: Tok[] = [];
  const macros: Record<string, Tok[]> = {};
  let inComment = false;
  lines.forEach((raw, line) => {
    let s = raw;
    if (!inComment && /^\s*#/.test(s)) {
      const d = /^\s*#\s*define\s+([A-Za-z_]\w*)\s+(.+)$/.exec(s);
      if (d) macros[d[1]] = lexLine(d[2].replace(/\/\/.*$/, ''), line, {}, { v: false });
      return;
    }
    const st = { v: inComment };
    out.push(...lexLine(s, line, macros, st));
    inComment = st.v;
  });
  out.push({ t: 'eof', s: '<end>', line: lines.length - 1 });
  return out;
}

function lexLine(s: string, line: number, macros: Record<string, Tok[]>, comment: { v: boolean }): Tok[] {
  const out: Tok[] = [];
  let i = 0;
  while (i < s.length) {
    if (comment.v) {
      const e = s.indexOf('*/', i);
      if (e < 0) return out;
      comment.v = false;
      i = e + 2;
      continue;
    }
    const c = s[i];
    if (/\s/.test(c)) {
      i++;
      continue;
    }
    if (s.startsWith('//', i)) break;
    if (s.startsWith('/*', i)) {
      comment.v = true;
      i += 2;
      continue;
    }
    const rest = s.slice(i);
    const num = /^(\d+\.\d*(?:[eE][+-]?\d+)?|\.\d+(?:[eE][+-]?\d+)?|\d+[eE][+-]?\d+|\d+)([fF]|[uUlL]*)/.exec(rest);
    if (num) {
      const float = /[.eE]/.test(num[1]) || /[fF]/.test(num[2]);
      out.push({ t: 'num', s: num[0], line, v: parseFloat(num[1]), float });
      i += num[0].length;
      continue;
    }
    const ch = /^'(\\.|[^'\\])'/.exec(rest);
    if (ch) {
      out.push({ t: 'chr', s: ch[0], line, v: charValue(ch[1]) });
      i += ch[0].length;
      continue;
    }
    const str = /^"((?:\\.|[^"\\])*)"/.exec(rest);
    if (str) {
      out.push({ t: 'str', s: str[1], line });
      i += str[0].length;
      continue;
    }
    const id = /^[A-Za-z_]\w*/.exec(rest);
    if (id) {
      const m = macros[id[0]];
      if (m) out.push(...m.map((x) => ({ ...x, line })));
      else out.push({ t: KW.has(id[0]) ? 'kw' : 'id', s: id[0], line });
      i += id[0].length;
      continue;
    }
    const op = OPS.find((o) => s.startsWith(o, i));
    if (op) {
      out.push({ t: 'op', s: op, line });
      i += op.length;
      continue;
    }
    throw new MemError(`Line ${line + 1}: I don't understand the character "${c}".`);
  }
  return out;
}

// ===========================================================================
// AST
// ===========================================================================

export type Expr =
  | { k: 'num'; v: number; float: boolean; src: string }
  | { k: 'chr'; v: number; src: string }
  | { k: 'str'; s: string }
  | { k: 'id'; name: string }
  | { k: 'un'; op: string; e: Expr }
  | { k: 'post'; op: '++' | '--'; e: Expr }
  | { k: 'bin'; op: string; l: Expr; r: Expr }
  | { k: 'asg'; op: string; l: Expr; r: Expr }
  | { k: 'cond'; c: Expr; a: Expr; b: Expr }
  | { k: 'call'; name: string; args: Expr[] }
  | { k: 'idx'; a: Expr; i: Expr }
  | { k: 'mem'; e: Expr; name: string; arrow: boolean }
  | { k: 'cast'; t: CT; e: Expr }
  | { k: 'sizeofT'; t: CT }
  | { k: 'sizeofE'; e: Expr }
  | { k: 'comma'; list: Expr[] };

type Init = { k: 'e'; e: Expr } | { k: 'list'; items: Init[] };

type Stmt =
  | { k: 'decl'; line: number; items: { name: string; t: CT; init?: Init }[] }
  | { k: 'expr'; line: number; e: Expr }
  | { k: 'if'; line: number; c: Expr; a: Stmt; b?: Stmt }
  | { k: 'while'; line: number; c: Expr; body: Stmt }
  | { k: 'do'; line: number; body: Stmt; c: Expr; condLine: number }
  | { k: 'for'; line: number; init?: Stmt; c?: Expr; u?: Expr; body: Stmt }
  | { k: 'block'; line: number; body: Stmt[]; endLine: number }
  | { k: 'ret'; line: number; e?: Expr }
  | { k: 'brk'; line: number }
  | { k: 'cont'; line: number }
  | { k: 'empty'; line: number };

interface Fn {
  name: string;
  ret: CT;
  params: { name: string; t: CT }[];
  body: Extract<Stmt, { k: 'block' }>;
  line: number;
}

const PREC: Record<string, number> = { '||': 1, '&&': 2, '==': 6, '!=': 6, '<': 7, '<=': 7, '>': 7, '>=': 7, '+': 9, '-': 9, '*': 10, '/': 10, '%': 10 };
const ASSIGN = new Set(['=', '+=', '-=', '*=', '/=', '%=']);

export function tStr(t: CT): string {
  switch (t.k) {
    case 'ptr':
      return `${tStr(t.to)} *`.replace('* *', '**');
    case 'arr':
      return `${tStr(t.of)}[${t.n}]`;
    case 'struct':
      return `struct ${t.name}`;
    default:
      return t.k;
  }
}

/** C text of an expression, for notes. */
export function exprText(e: Expr): string {
  const wrap = (x: Expr, p: number) => (x.k === 'bin' && PREC[x.op] < p ? `(${exprText(x)})` : x.k === 'asg' || x.k === 'cond' ? `(${exprText(x)})` : exprText(x));
  switch (e.k) {
    case 'num':
    case 'chr':
      return e.src;
    case 'str':
      return `"${e.s}"`;
    case 'id':
      return e.name;
    case 'un':
      return e.op + (e.e.k === 'bin' || e.e.k === 'asg' || e.e.k === 'cast' ? `(${exprText(e.e)})` : exprText(e.e));
    case 'post':
      return exprText(e.e) + e.op;
    case 'bin':
      return `${wrap(e.l, PREC[e.op])} ${e.op} ${wrap(e.r, PREC[e.op] + 1)}`;
    case 'asg':
      return `${exprText(e.l)} ${e.op} ${exprText(e.r)}`;
    case 'cond':
      return `${exprText(e.c)} ? ${exprText(e.a)} : ${exprText(e.b)}`;
    case 'call':
      return `${e.name}(${e.args.map(exprText).join(', ')})`;
    case 'idx':
      return `${exprText(e.a)}[${exprText(e.i)}]`;
    case 'mem':
      return `${e.e.k === 'un' ? `(${exprText(e.e)})` : exprText(e.e)}${e.arrow ? '->' : '.'}${e.name}`;
    case 'cast':
      return `(${tStr(e.t)})${exprText(e.e)}`;
    case 'sizeofT':
      return `sizeof(${tStr(e.t)})`;
    case 'sizeofE':
      return `sizeof(${exprText(e.e)})`;
    case 'comma':
      return e.list.map(exprText).join(', ');
  }
}

// ===========================================================================
// Parser
// ===========================================================================

function parseProgram(toks: Tok[], structs: Record<string, StructDef>) {
  let p = 0;
  const peek = (o = 0) => toks[Math.min(p + o, toks.length - 1)];
  const is = (s: string, o = 0) => peek(o).s === s && peek(o).t !== 'str' && peek(o).t !== 'chr';
  const next = () => toks[p++];
  const fail = (msg: string): never => {
    throw new MemError(`Line ${peek().line + 1}: ${msg}`);
  };
  const expect = (s: string) => {
    if (!is(s)) fail(`expected "${s}" but found "${peek().s}".`);
    return next();
  };
  const isType = (o = 0) => peek(o).t === 'kw' && ['int', 'char', 'float', 'double', 'void', 'struct', 'const', 'unsigned'].includes(peek(o).s);

  function baseType(): CT {
    while (is('const') || is('unsigned')) next();
    const t = next();
    if (t.s === 'struct') {
      const name = next();
      if (name.t !== 'id') fail('a struct needs a name, like struct node.');
      if (is('{')) {
        next();
        const fields: Field[] = [];
        let off = 0;
        let align = 1;
        while (!is('}')) {
          const b = baseType();
          for (;;) {
            const d = declarator(b);
            const a = alignOf(d.t, structs);
            off = Math.ceil(off / a) * a;
            fields.push({ name: d.name, t: d.t, off });
            off += sizeOf(d.t, structs);
            align = Math.max(align, a);
            if (is(',')) next();
            else break;
          }
          expect(';');
        }
        next();
        structs[name.s] = { fields, size: Math.ceil(off / align) * align, align };
      }
      return { k: 'struct', name: name.s };
    }
    if (['int', 'char', 'float', 'double', 'void'].includes(t.s)) return { k: t.s } as CT;
    return fail(`"${t.s}" is not a type I know.`);
  }

  function declarator(base: CT, nameOptional = false): { name: string; t: CT; open: boolean } {
    let t = base;
    while (is('*')) {
      next();
      t = { k: 'ptr', to: t };
      while (is('const')) next();
    }
    let name = '';
    if (peek().t === 'id') name = next().s;
    else if (!nameOptional) fail(`a name is missing after the type ${tStr(t)}.`);
    const dims: (number | null)[] = [];
    while (is('[')) {
      next();
      if (is(']')) dims.push(null);
      else {
        const e = expr();
        if (e.k !== 'num') fail('the size of an array must be a number (or a #define constant).');
        dims.push((e as { v: number }).v);
      }
      expect(']');
    }
    let open = false;
    for (let k = dims.length - 1; k >= 0; k--) {
      if (dims[k] === null) open = true;
      t = { k: 'arr', of: t, n: dims[k] ?? 0 };
    }
    return { name, t, open };
  }

  // ---- expressions ----
  function expr(): Expr {
    const first = assign();
    if (!is(',')) return first;
    const list = [first];
    while (is(',')) {
      next();
      list.push(assign());
    }
    return { k: 'comma', list };
  }
  function assign(): Expr {
    const l = cond();
    if (ASSIGN.has(peek().s) && peek().t === 'op') {
      const op = next().s;
      return { k: 'asg', op, l, r: assign() };
    }
    return l;
  }
  function cond(): Expr {
    const c = bin(1);
    if (is('?')) {
      next();
      const a = assign();
      expect(':');
      return { k: 'cond', c, a, b: cond() };
    }
    return c;
  }
  function bin(min: number): Expr {
    let l = unary();
    for (;;) {
      const t = peek();
      const pr = t.t === 'op' ? PREC[t.s] : undefined;
      if (pr === undefined || pr < min) return l;
      next();
      l = { k: 'bin', op: t.s, l, r: bin(pr + 1) };
    }
  }
  function typeName(): CT {
    let t = baseType();
    while (is('*')) {
      next();
      t = { k: 'ptr', to: t };
    }
    return t;
  }
  function unary(): Expr {
    const t = peek();
    if (t.t === 'op' && ['-', '+', '!', '&', '*', '++', '--'].includes(t.s)) {
      next();
      return { k: 'un', op: t.s, e: unary() };
    }
    if (t.s === 'sizeof' && t.t === 'kw') {
      next();
      if (is('(') && isType(1)) {
        next();
        const ty = typeName();
        expect(')');
        return { k: 'sizeofT', t: ty };
      }
      return { k: 'sizeofE', e: unary() };
    }
    if (is('(') && isType(1)) {
      next();
      const ty = typeName();
      expect(')');
      return { k: 'cast', t: ty, e: unary() };
    }
    return postfix();
  }
  function postfix(): Expr {
    let e = primary();
    for (;;) {
      if (is('[')) {
        next();
        const i = expr();
        expect(']');
        e = { k: 'idx', a: e, i };
      } else if (is('.') || is('->')) {
        const arrow = next().s === '->';
        const n = next();
        if (n.t !== 'id') fail(`a field name is needed after ${arrow ? '->' : '.'}`);
        e = { k: 'mem', e, name: n.s, arrow };
      } else if (is('++') || is('--')) {
        e = { k: 'post', op: next().s as '++' | '--', e };
      } else if (is('(') && e.k === 'id') {
        next();
        const args: Expr[] = [];
        while (!is(')')) {
          args.push(assign());
          if (is(',')) next();
          else break;
        }
        expect(')');
        e = { k: 'call', name: e.name, args };
      } else return e;
    }
  }
  function primary(): Expr {
    const t = next();
    if (t.t === 'num') return { k: 'num', v: t.v!, float: !!t.float, src: t.s };
    if (t.t === 'chr') return { k: 'chr', v: t.v!, src: t.s };
    if (t.t === 'str') {
      let s = t.s;
      while (peek().t === 'str') s += next().s;
      return { k: 'str', s };
    }
    if (t.t === 'id') return { k: 'id', name: t.s };
    if (t.s === '(') {
      const e = expr();
      expect(')');
      return e;
    }
    return fail(`unexpected "${t.s}".`);
  }

  // ---- statements ----
  function init(): Init {
    if (is('{')) {
      next();
      const items: Init[] = [];
      while (!is('}')) {
        items.push(init());
        if (is(',')) next();
        else break;
      }
      expect('}');
      return { k: 'list', items };
    }
    return { k: 'e', e: assign() };
  }
  function declStmt(): Stmt {
    const line = peek().line;
    const base = baseType();
    const items: { name: string; t: CT; init?: Init }[] = [];
    if (is(';')) {
      next();
      return { k: 'empty', line };
    }
    for (;;) {
      const d = declarator(base);
      let ini: Init | undefined;
      if (is('=')) {
        next();
        ini = init();
      }
      let t = d.t;
      if (t.k === 'arr' && d.open) {
        const n = ini?.k === 'list' ? ini.items.length : ini?.k === 'e' && ini.e.k === 'str' ? unescapeC(ini.e.s).length + 1 : 0;
        if (!n) fail(`the size of ${d.name}[] is missing.`);
        t = { k: 'arr', of: t.of, n };
      }
      items.push({ name: d.name, t, init: ini });
      if (is(',')) next();
      else break;
    }
    expect(';');
    return { k: 'decl', line, items };
  }
  function stmt(): Stmt {
    const t = peek();
    const line = t.line;
    if (is('{')) return block();
    if (t.t === 'kw') {
      if (t.s === 'if') {
        next();
        expect('(');
        const c = expr();
        expect(')');
        const a = stmt();
        if (is('else')) {
          next();
          return { k: 'if', line, c, a, b: stmt() };
        }
        return { k: 'if', line, c, a };
      }
      if (t.s === 'while') {
        next();
        expect('(');
        const c = expr();
        expect(')');
        return { k: 'while', line, c, body: stmt() };
      }
      if (t.s === 'do') {
        next();
        const body = stmt();
        const condLine = peek().line;
        expect('while');
        expect('(');
        const c = expr();
        expect(')');
        expect(';');
        return { k: 'do', line, body, c, condLine };
      }
      if (t.s === 'for') {
        next();
        expect('(');
        let ini: Stmt | undefined;
        if (isType()) ini = declStmt();
        else if (is(';')) next();
        else {
          ini = { k: 'expr', line, e: expr() };
          expect(';');
        }
        const c = is(';') ? undefined : expr();
        expect(';');
        const u = is(')') ? undefined : expr();
        expect(')');
        return { k: 'for', line, init: ini, c, u, body: stmt() };
      }
      if (t.s === 'return') {
        next();
        const e = is(';') ? undefined : expr();
        expect(';');
        return { k: 'ret', line, e };
      }
      if (t.s === 'break' || t.s === 'continue') {
        next();
        expect(';');
        return { k: t.s === 'break' ? 'brk' : 'cont', line };
      }
      if (isType()) return declStmt();
    }
    if (is(';')) {
      next();
      return { k: 'empty', line };
    }
    const e = expr();
    expect(';');
    return { k: 'expr', line, e };
  }
  function block(): Extract<Stmt, { k: 'block' }> {
    const line = peek().line;
    expect('{');
    const body: Stmt[] = [];
    while (!is('}')) {
      if (peek().t === 'eof') fail('a closing } is missing.');
      body.push(stmt());
    }
    const endLine = next().line;
    return { k: 'block', line, body, endLine };
  }

  // ---- top level ----
  const fns: Record<string, Fn> = {};
  const globals: Stmt[] = [];
  while (peek().t !== 'eof') {
    const line = peek().line;
    const base = baseType();
    if (is(';')) {
      next();
      continue;
    }
    const d = declarator(base);
    if (is('(')) {
      next();
      const params: { name: string; t: CT }[] = [];
      if (is('void') && is(')', 1)) next();
      while (!is(')')) {
        const pb = baseType();
        const pd = declarator(pb, true);
        const pt = pd.t.k === 'arr' ? { k: 'ptr' as const, to: pd.t.of } : pd.t;
        params.push({ name: pd.name, t: pt });
        if (is(',')) next();
        else break;
      }
      expect(')');
      if (is(';')) {
        next();
        continue;
      }
      const body = block();
      fns[d.name] = { name: d.name, ret: d.t, params, body, line };
      continue;
    }
    // global variables
    const items: { name: string; t: CT; init?: Init }[] = [];
    let cur = d;
    for (;;) {
      let ini: Init | undefined;
      if (is('=')) {
        next();
        ini = init();
      }
      items.push({ name: cur.name, t: cur.t, init: ini });
      if (is(',')) {
        next();
        cur = declarator(base);
      } else break;
    }
    expect(';');
    globals.push({ k: 'decl', line, items });
  }
  return { fns, globals };
}

// ===========================================================================
// Sizes
// ===========================================================================

function sizeOf(t: CT, structs: Record<string, StructDef>): number {
  switch (t.k) {
    case 'char':
      return 1;
    case 'int':
    case 'float':
      return 4;
    case 'double':
    case 'ptr':
      return 8;
    case 'void':
      return 1;
    case 'arr':
      return t.n * sizeOf(t.of, structs);
    case 'struct': {
      const s = structs[t.name];
      if (!s) throw new MemError(`struct ${t.name} is not defined. Write struct ${t.name} { … }; above main.`);
      return s.size;
    }
  }
}
function alignOf(t: CT, structs: Record<string, StructDef>): number {
  if (t.k === 'arr') return alignOf(t.of, structs);
  if (t.k === 'struct') return structs[t.name]?.align ?? 1;
  return Math.min(8, sizeOf(t, structs));
}

// ===========================================================================
// What the memory looks like at one step (for the UI)
// ===========================================================================

export interface MCell {
  addr: number;
  size: number;
  /** '' for a plain variable, '[2]', '.data', '.name' … */
  path: string;
  t: string;
  text: string;
  /** For pointers: the address it holds (0 = NULL). Undefined when not a pointer or garbage. */
  ptr?: number;
  garbage?: boolean;
  isPtr?: boolean;
}
export interface MVar {
  name: string;
  addr: number;
  size: number;
  t: string;
  kind: 'scalar' | 'ptr' | 'array' | 'struct' | 'string';
  cells: MCell[];
}
export interface MFrame {
  fn: string;
  label: string;
  vars: MVar[];
}
export interface MHeap {
  id: number;
  addr: number;
  size: number;
  t: string;
  freed: boolean;
  kind: MVar['kind'] | 'raw';
  cells: MCell[];
}
export interface MemState {
  globals: MVar[];
  frames: MFrame[];
  heap: MHeap[];
}
export interface MStep {
  line: number;
  note: string;
  out: string;
  input: string;
  mem: MemState;
  changed: number[];
  kind: 'start' | 'decl' | 'calc' | 'print' | 'check' | 'jump' | 'end' | 'error' | 'scan';
  call?: { type: 'call' | 'return'; fn: string; args: string; depth: number; value?: string };
  /** Value of each watched expression after this step (filled by watch()). */
  cond?: boolean;
}

// ===========================================================================
// Interpreter
// ===========================================================================

interface Obj {
  id: number;
  name: string;
  t: CT | null;
  addr: number;
  size: number;
  region: 'stack' | 'heap' | 'global' | 'rodata';
  alive: boolean;
  freed?: boolean;
  zero?: boolean;
  frame: number;
}
interface Slot {
  t: CT;
  v: number | null;
}
interface RV {
  t: CT;
  v: number;
}
interface LV {
  addr: number;
  t: CT;
  text: string;
}
interface Frame {
  id: number;
  fn: string;
  label: string;
  scopes: Map<string, Obj>[];
  objs: Obj[];
}

const isFloatT = (t: CT) => t.k === 'float' || t.k === 'double';
const isPtr = (t: CT): t is { k: 'ptr'; to: CT } => t.k === 'ptr';

export function runMem(lines: string[], input = '', maxSteps = 1500): MStep[] {
  const steps: MStep[] = [];
  const structs: Record<string, StructDef> = {};
  const mem = new Map<number, Slot>();
  const objs: Obj[] = [];
  const frames: Frame[] = [];
  const globalScope = new Map<string, Obj>();
  const strLits = new Map<string, number>();
  let out = '';
  let buf = input;
  let nextStack = 0x100;
  let nextGlobal = 0x80;
  let nextHeap = 0x1000;
  let nextRo = 0x3000;
  let objId = 0;
  let heapCount = 0;
  let frameId = 0;
  const frameNames = new Map<number, string>();
  let curLine = 0;
  // per statement
  let events: string[] = [];
  let changed: number[] = [];
  let reads: string[] = [];
  let printed = false;

  // ---------------------------------------------------------------- memory
  const slotsOf = (t: CT, base: number, path = ''): { addr: number; t: CT; path: string }[] => {
    if (t.k === 'arr') {
      const s = sizeOf(t.of, structs);
      return Array.from({ length: t.n }, (_, k) => slotsOf(t.of, base + k * s, `${path}[${k}]`)).flat();
    }
    if (t.k === 'struct') return structs[t.name].fields.flatMap((f) => slotsOf(f.t, base + f.off, `${path}.${f.name}`));
    return [{ addr: base, t, path }];
  };
  const alloc = (name: string, t: CT, region: Obj['region'], fill: number | null): Obj => {
    const size = sizeOf(t, structs);
    const a = alignOf(t, structs);
    let addr: number;
    if (region === 'stack') {
      addr = Math.ceil(nextStack / a) * a;
      nextStack = addr + size;
    } else if (region === 'global') {
      addr = Math.ceil(nextGlobal / a) * a;
      nextGlobal = addr + size;
    } else if (region === 'rodata') {
      addr = nextRo;
      nextRo += size;
    } else {
      addr = Math.ceil(nextHeap / 16) * 16;
      nextHeap = addr + size;
    }
    const o: Obj = { id: ++objId, name, t, addr, size, region, alive: true, frame: frames.length ? frames[frames.length - 1].id : 0 };
    objs.push(o);
    for (const s of slotsOf(t, addr)) mem.set(s.addr, { t: s.t, v: fill });
    return o;
  };
  const objAt = (addr: number) => {
    const inside = (o: Obj) => addr >= o.addr && addr < o.addr + Math.max(1, o.size);
    // a reused stack address belongs to the variable that is alive there now
    return objs.find((o) => o.alive && inside(o)) ?? [...objs].reverse().find(inside);
  };
  const heapName = (o: Obj) => `heap block #${o.id}`;

  /** "x", "a[2]", "s.marks", "the node at 0x1010 (.next)" */
  const whereIs = (addr: number, box = false): string => {
    if (addr === 0) return 'nothing (NULL)';
    const o = objAt(addr);
    if (!o || !o.t) return o ? heapName(o) : hex(addr);
    const s = slotsOf(o.t, o.addr).find((x) => x.addr === addr);
    const owner = o.region === 'stack' && frames.length && o.frame !== frames[frames.length - 1].id ? `${frameNames.get(o.frame) ?? 'the caller'}'s ` : '';
    const base = o.region === 'heap' ? `the heap block at ${hex(o.addr)}` : o.region === 'rodata' ? 'a string literal' : owner + o.name;
    if (!box && addr === o.addr && (o.t.k === 'struct' || o.t.k === 'arr')) return o.region === 'heap' ? `the heap block at ${hex(o.addr)}` : o.name + (o.t.k === 'arr' ? '[0]' : '');
    if (s) return o.region === 'heap' ? (s.path ? `the ${s.path.replace(/^\./, '')} box of the heap block at ${hex(o.addr)}` : base) : base + s.path;
    return base;
  };
  const badAddr = (addr: number, what: string): never => {
    if (addr === 0) throw new MemError(`SEGMENTATION FAULT! ${what} is NULL: it points to nothing, so there is no box to read or write. Always check for NULL first.`);
    if (addr === GARBAGE_PTR) throw new MemError(`${what} was never given an address: it is a WILD pointer holding garbage. Using it crashes real programs. Give it an address (p = &x, or malloc) first.`);
    const o = objAt(addr);
    if (o?.freed) throw new MemError(`USE AFTER FREE! ${what} points to ${hex(addr)}, which was already given back with free(). This is a dangling pointer.`);
    if (o && !o.alive) throw new MemError(`${what} points to ${o.name}, but ${o.name} no longer exists (its function has returned). This is a dangling pointer.`);
    throw new MemError(`${what} points to ${hex(addr)}, which is outside every variable: OUT OF BOUNDS. Real C would read or overwrite memory that is not yours.`);
  };
  const conv = (v: number, t: CT): number => {
    switch (t.k) {
      case 'int':
        return Math.trunc(v) | 0;
      case 'char':
        return ((((Math.trunc(v) + 128) % 256) + 256) % 256) - 128;
      case 'float':
        return Math.fround(v);
      default:
        return v;
    }
  };
  const read = (lv: LV): RV => {
    if (lv.t.k === 'arr') return { t: { k: 'ptr', to: lv.t.of }, v: lv.addr };
    if (lv.t.k === 'struct') {
      if (!mem.has(slotsOf(lv.t, lv.addr)[0].addr)) badAddr(lv.addr, lv.text);
      return { t: lv.t, v: lv.addr };
    }
    const s = mem.get(lv.addr);
    if (!s) return badAddr(lv.addr, lv.text.startsWith('*') || lv.text.includes('->') ? `The pointer in ${lv.text}` : lv.text);
    if (s.v === null) {
      events.push(`${lv.text} has no value yet: it holds GARBAGE`);
      return { t: lv.t, v: isPtr(s.t) ? GARBAGE_PTR : GARBAGE_INT };
    }
    return { t: lv.t, v: s.v };
  };
  const write = (lv: LV, val: RV) => {
    if (lv.t.k === 'struct') {
      if (val.t.k !== 'struct') throw new MemError(`${lv.text} is a struct, so it can only be given another struct.`);
      for (const s of slotsOf(lv.t, 0)) {
        const from = mem.get(val.v + s.addr);
        const to = mem.get(lv.addr + s.addr);
        if (!to) badAddr(lv.addr, lv.text);
        to!.v = from?.v ?? null;
        changed.push(lv.addr + s.addr);
      }
      return;
    }
    if (lv.t.k === 'arr') throw new MemError(`${lv.text} is an array: you can't assign a whole array with =. Copy it box by box (or use strcpy for text).`);
    const s = mem.get(lv.addr);
    if (!s) badAddr(lv.addr, lv.text.startsWith('*') || lv.text.includes('->') ? `The pointer in ${lv.text}` : lv.text);
    s!.v = isPtr(s!.t) ? val.v : conv(val.v, s!.t);
    if (isPtr(s!.t)) typeHeap(val.v, s!.t.to);
    changed.push(lv.addr);
  };
  /** malloc gives raw bytes; the first time a typed pointer points at them, they get boxes of that type. */
  const typeHeap = (addr: number, to: CT, zero = false) => {
    const o = objs.find((x) => x.region === 'heap' && x.addr === addr && !x.t && !x.freed);
    if (!o || to.k === 'void') return;
    const es = sizeOf(to, structs);
    const n = Math.max(1, Math.floor(o.size / es));
    o.t = n > 1 ? { k: 'arr', of: to, n } : to;
    for (const s of slotsOf(o.t, o.addr)) mem.set(s.addr, { t: s.t, v: zero || o.zero ? 0 : null });
  };
  const cString = (addr: number, what: string): string => {
    let s = '';
    for (let k = 0; k < 500; k++) {
      const slot = mem.get(addr + k);
      if (!slot) return badAddr(addr + k, what);
      if (slot.v === 0) return s;
      s += String.fromCharCode(slot.v ?? 63);
    }
    throw new MemError(`${what} has no '\\0' at the end, so C keeps reading memory that is not part of the text.`);
  };
  const strLiteral = (s: string): number => {
    const text = unescapeC(s);
    if (strLits.has(text)) return strLits.get(text)!;
    const o = alloc(`"${s}"`, { k: 'arr', of: CHAR, n: text.length + 1 }, 'rodata', 0);
    [...text].forEach((c, k) => (mem.get(o.addr + k)!.v = c.charCodeAt(0)));
    strLits.set(text, o.addr);
    return o.addr;
  };

  // ---------------------------------------------------------------- values as text
  const valText = (r: RV): string => {
    if (isPtr(r.t)) return r.v === GARBAGE_PTR ? 'garbage' : hex(r.v);
    if (r.t.k === 'char') return r.v === 0 ? "'\\0'" : r.v >= 32 && r.v < 127 ? `'${String.fromCharCode(r.v)}'` : String(r.v);
    if (isFloatT(r.t)) {
      const s = String(Number(r.v.toPrecision(r.t.k === 'float' ? 7 : 15)));
      return /[.e]/.test(s) ? s : s + '.0';
    }
    return String(r.v);
  };

  // ---------------------------------------------------------------- lookups
  const frame = () => frames[frames.length - 1];
  const lookup = (name: string): Obj | undefined => {
    const f = frame();
    if (f) for (let k = f.scopes.length - 1; k >= 0; k--) if (f.scopes[k].has(name)) return f.scopes[k].get(name);
    return globalScope.get(name);
  };

  // ---------------------------------------------------------------- expressions
  const typeOfLv = (e: Expr): CT | null => {
    try {
      return lv(e, true).t;
    } catch {
      return null;
    }
  };
  function lv(e: Expr, quiet = false): LV {
    const text = exprText(e);
    switch (e.k) {
      case 'id': {
        const o = lookup(e.name);
        if (!o) throw new MemError(`'${e.name}' is not declared here.`);
        return { addr: o.addr, t: o.t!, text };
      }
      case 'un':
        if (e.op === '*') {
          const p = rv(e.e, quiet);
          if (!isPtr(p.t)) throw new MemError(`${exprText(e.e)} is not a pointer, so *${exprText(e.e)} has no meaning.`);
          if (p.v === 0 || p.v === GARBAGE_PTR) badAddr(p.v, exprText(e.e));
          return { addr: p.v, t: p.t.to, text };
        }
        break;
      case 'idx': {
        const base = rv(e.a, quiet);
        const i = rv(e.i, quiet);
        if (!isPtr(base.t)) throw new MemError(`${exprText(e.a)} is not an array or a pointer, so [ ] can't be used on it.`);
        const at = e.a.k === 'id' ? lookup(e.a.name) : undefined;
        if (at?.t && at.t.k === 'arr' && (i.v < 0 || i.v >= at.t.n))
          throw new MemError(`${text} is OUT OF BOUNDS! ${exprText(e.a)} only has boxes [0] to [${at.t.n - 1}].`);
        return { addr: base.v + i.v * sizeOf(base.t.to, structs), t: base.t.to, text };
      }
      case 'mem': {
        let baseAddr: number;
        let st: CT;
        if (e.arrow) {
          const p = rv(e.e, quiet);
          if (!isPtr(p.t) || p.t.to.k !== 'struct') throw new MemError(`-> needs a pointer to a struct on its left, but ${exprText(e.e)} is ${tStr(p.t)}.`);
          if (p.v === 0) throw new MemError(`SEGMENTATION FAULT! ${exprText(e.e)} is NULL, so ${text} has no box. Check ${exprText(e.e)} != NULL before using ->.`);
          if (p.v === GARBAGE_PTR) badAddr(p.v, exprText(e.e));
          baseAddr = p.v;
          st = p.t.to;
        } else {
          const b = lv(e.e, quiet);
          if (b.t.k !== 'struct') throw new MemError(`${exprText(e.e)} is not a struct${isPtr(b.t) ? ' but a POINTER to one: use -> instead of .' : ''}.`);
          baseAddr = b.addr;
          st = b.t;
        }
        const def = structs[(st as { name: string }).name];
        const f = def.fields.find((x) => x.name === e.name);
        if (!f) throw new MemError(`struct ${(st as { name: string }).name} has no field called ${e.name}. Its fields are: ${def.fields.map((x) => x.name).join(', ')}.`);
        return { addr: baseAddr + f.off, t: f.t, text };
      }
    }
    throw new MemError(`${text} is not a box you can change (it is not a variable, *pointer, array element or field).`);
  }

  function rv(e: Expr, quiet = false): RV {
    switch (e.k) {
      case 'num':
        return e.float ? { t: /[fF]$/.test(e.src) ? { k: 'float' } : DOUBLE, v: e.v } : { t: INT, v: e.v };
      case 'chr':
        return { t: CHAR, v: e.v };
      case 'str':
        return { t: { k: 'ptr', to: CHAR }, v: strLiteral(e.s) };
      case 'id': {
        if (e.name === 'NULL' && !lookup('NULL')) return { t: VOIDP, v: 0 };
        const l = lv(e, quiet);
        const r = read(l);
        if (!quiet && l.t.k !== 'arr' && l.t.k !== 'struct') reads.push(`${e.name} = ${valText(r)}`);
        return r;
      }
      case 'mem':
      case 'idx': {
        const l = lv(e, quiet);
        const r = read(l);
        if (!quiet && l.t.k !== 'arr' && l.t.k !== 'struct') reads.push(`${l.text} = ${valText(r)}`);
        return r;
      }
      case 'un': {
        if (e.op === '&') {
          const l = lv(e.e, quiet);
          return { t: { k: 'ptr', to: l.t }, v: l.addr };
        }
        if (e.op === '*') {
          const l = lv(e, quiet);
          const r = read(l);
          if (!quiet && l.t.k !== 'struct') reads.push(`${l.text} = ${valText(r)}`);
          return r;
        }
        if (e.op === '++' || e.op === '--') {
          const l = lv(e.e);
          const old = read(l);
          const nv = { t: old.t, v: step(old, e.op === '++' ? 1 : -1) };
          write(l, nv);
          events.push(incText(l, old, nv, e.op, true));
          return nv;
        }
        const x = rv(e.e, quiet);
        if (e.op === '-') return { t: x.t.k === 'char' ? INT : x.t, v: -x.v };
        if (e.op === '+') return x;
        return { t: INT, v: x.v ? 0 : 1 };
      }
      case 'post': {
        const l = lv(e.e);
        const old = read(l);
        const nv = { t: old.t, v: step(old, e.op === '++' ? 1 : -1) };
        write(l, nv);
        events.push(incText(l, old, nv, e.op, false));
        return old;
      }
      case 'bin': {
        if (e.op === '&&' || e.op === '||') {
          const a = rv(e.l, quiet).v !== 0;
          if (e.op === '&&' && !a) return { t: INT, v: 0 };
          if (e.op === '||' && a) return { t: INT, v: 1 };
          return { t: INT, v: rv(e.r, quiet).v !== 0 ? 1 : 0 };
        }
        return arith(e.op, rv(e.l, quiet), rv(e.r, quiet));
      }
      case 'asg': {
        const l = lv(e.l);
        let r = rv(e.r);
        if (e.op !== '=') r = arith(e.op[0], read(l), r);
        if (l.t.k === 'arr') throw new MemError(`${l.text} is an array: you can't assign a whole array with =.`);
        const before = l.t.k === 'struct' ? null : mem.get(l.addr)?.v ?? null;
        if (isPtr(l.t) && isPtr(r.t) && r.t.to.k !== 'void' && l.t.to.k !== 'void' && tStr(l.t) !== tStr(r.t) && !(r.v === 0))
          events.push(`warning: ${l.text} is ${tStr(l.t)} but gets a ${tStr(r.t)}`);
        write(l, r);
        events.push(asgText(l, before));
        return l.t.k === 'struct' ? r : { t: l.t, v: mem.get(l.addr)!.v! };
      }
      case 'cond':
        return rv(e.c, quiet).v ? rv(e.a, quiet) : rv(e.b, quiet);
      case 'cast': {
        const x = rv(e.e, quiet);
        if (isPtr(e.t)) {
          typeHeap(x.v, e.t.to);
          return { t: e.t, v: x.v };
        }
        return { t: e.t, v: conv(x.v, e.t) };
      }
      case 'sizeofT':
        return { t: INT, v: sizeOf(e.t, structs) };
      case 'sizeofE': {
        const t = typeOfLv(e.e) ?? rv(e.e, true).t;
        return { t: INT, v: sizeOf(t, structs) };
      }
      case 'comma': {
        let r: RV = { t: INT, v: 0 };
        for (const x of e.list) r = rv(x, quiet);
        return r;
      }
      case 'call':
        return call(e);
    }
  }
  const step = (r: RV, d: number) => (isPtr(r.t) ? r.v + d * sizeOf(r.t.to, structs) : conv(r.v + d, r.t));
  function arith(op: string, a: RV, b: RV): RV {
    const pa = isPtr(a.t);
    const pb = isPtr(b.t);
    if (['<', '<=', '>', '>=', '==', '!='].includes(op)) {
      const x = a.v;
      const y = b.v;
      const v = op === '<' ? x < y : op === '<=' ? x <= y : op === '>' ? x > y : op === '>=' ? x >= y : op === '==' ? x === y : x !== y;
      return { t: INT, v: v ? 1 : 0 };
    }
    if (pa && !pb && (op === '+' || op === '-')) return { t: a.t, v: a.v + (op === '+' ? 1 : -1) * b.v * sizeOf((a.t as { to: CT }).to, structs) };
    if (pb && !pa && op === '+') return { t: b.t, v: b.v + a.v * sizeOf((b.t as { to: CT }).to, structs) };
    if (pa && pb && op === '-') return { t: INT, v: (a.v - b.v) / sizeOf((a.t as { to: CT }).to, structs) };
    if (pa || pb) throw new MemError(`You can't use ${op} with a pointer here. Pointers allow only + and - with whole numbers.`);
    const fl = isFloatT(a.t) || isFloatT(b.t);
    const t: CT = a.t.k === 'double' || b.t.k === 'double' ? DOUBLE : fl ? { k: 'float' } : INT;
    const x = a.v;
    const y = b.v;
    switch (op) {
      case '+':
        return { t, v: fl ? x + y : (x + y) | 0 };
      case '-':
        return { t, v: fl ? x - y : (x - y) | 0 };
      case '*':
        return { t, v: fl ? x * y : Math.imul(x, y) };
      case '/':
        if (!fl && y === 0) throw new MemError('Division by zero!');
        return { t, v: fl ? x / y : Math.trunc(x / y) | 0 };
      case '%':
        if (y === 0) throw new MemError('% by zero!');
        return { t: INT, v: x % y | 0 };
    }
    throw new MemError(`Unknown operator ${op}`);
  }
  const incText = (l: LV, old: RV, nv: RV, op: string, pre: boolean) =>
    isPtr(l.t)
      ? `${pre ? op + l.text : l.text + op}: ${l.text} moves ${op === '++' ? 'forward' : 'back'} by one ${tStr(l.t.to)} (${sizeOf(l.t.to, structs)} bytes): ${hex(old.v)} → ${hex(nv.v)}, now pointing to ${whereIs(nv.v)}`
      : `${pre ? op + l.text : l.text + op}: ${l.text} changes from ${valText(old)} to ${valText(nv)}`;
  const asgText = (l: LV, before: number | null) => {
    const target = whereIs(l.addr, true);
    const via = l.text !== target && (l.text.includes('*') || l.text.includes('->')) ? ` (that box is ${target})` : '';
    if (l.t.k === 'struct') return `${l.text} = a copy of every field`;
    if (isPtr(l.t)) {
      const v = mem.get(l.addr)!.v!;
      return `${l.text} = ${v === 0 ? 'NULL: it points to nothing' : `${hex(v)}, so ${l.text} now points to ${whereIs(v)}`}${via}`;
    }
    const nv = { t: l.t, v: mem.get(l.addr)!.v! };
    return `${l.text} = ${valText(nv)}${via}${before !== null && before !== nv.v ? ` (it was ${valText({ t: l.t, v: before })})` : ''}`;
  };

  // ---------------------------------------------------------------- calls
  function call(e: Extract<Expr, { k: 'call' }>): RV {
    const n = e.name;
    const args = () => e.args.map((a) => rv(a));
    if (n === 'printf') return doPrintf(e);
    if (n === 'scanf') return doScanf(e);
    if (n === 'malloc' || n === 'calloc') {
      const a = args();
      const size = n === 'malloc' ? a[0].v : a[0].v * a[1].v;
      if (size <= 0) throw new MemError(`${n} needs a size bigger than 0.`);
      heapCount++;
      const o = alloc(`#${heapCount}`, { k: 'arr', of: CHAR, n: size }, 'heap', null);
      // raw bytes: no typed boxes until a typed pointer uses them
      for (const s of slotsOf(o.t!, o.addr)) mem.delete(s.addr);
      o.t = null;
      if (n === 'calloc') o.zero = true;
      events.push(`${n} reserves ${size} bytes on the HEAP at ${hex(o.addr)}${n === 'calloc' ? ' (all set to 0)' : ''} and gives back that address`);
      changed.push(o.addr);
      return { t: VOIDP, v: o.addr };
    }
    if (n === 'free') {
      const p = args()[0];
      if (p.v === 0) {
        events.push('free(NULL) does nothing');
        return { t: INT, v: 0 };
      }
      const o = objs.find((x) => x.region === 'heap' && x.addr === p.v);
      if (!o) throw new MemError(`free() needs an address that came from malloc, but ${exprText(e.args[0])} = ${hex(p.v)} is not one.`);
      if (o.freed) throw new MemError(`DOUBLE FREE! The block at ${hex(p.v)} was already freed. Freeing it twice crashes real programs.`);
      if (o.t) for (const s of slotsOf(o.t, o.addr)) mem.delete(s.addr);
      o.freed = true;
      changed.push(o.addr);
      events.push(`free(${exprText(e.args[0])}): the ${o.size} bytes at ${hex(o.addr)} go back to the system. ${exprText(e.args[0])} still holds ${hex(o.addr)}, but that memory must not be used any more`);
      return { t: INT, v: 0 };
    }
    if (n === 'strcpy' || n === 'strcat') {
      const [d, s] = args();
      const text = cString(s.v, exprText(e.args[1]));
      let start = d.v;
      if (n === 'strcat') start += cString(d.v, exprText(e.args[0])).length;
      [...text, '\0'].forEach((c, k) => {
        const slot = mem.get(start + k);
        if (!slot) badAddr(start + k, `${n}(${exprText(e.args[0])}, …): the text does not fit, it`);
        slot!.v = c.charCodeAt(0);
        changed.push(start + k);
      });
      events.push(`${n}: ${exprText(e.args[0])} now holds "${cString(d.v, exprText(e.args[0]))}"`);
      return d;
    }
    if (n === 'strlen') {
      const s = args()[0];
      return { t: INT, v: cString(s.v, exprText(e.args[0])).length };
    }
    if (n === 'strcmp') {
      const [a, b] = args();
      const x = cString(a.v, exprText(e.args[0]));
      const y = cString(b.v, exprText(e.args[1]));
      return { t: INT, v: x === y ? 0 : x < y ? -1 : 1 };
    }
    const f = fns[n];
    if (!f) throw new MemError(`${n}() is not defined.`);
    return callUser(f, e);
  }

  function callUser(f: Fn, e: Extract<Expr, { k: 'call' }>): RV {
    if (e.args.length !== f.params.length) throw new MemError(`${f.name}() needs ${f.params.length} argument(s), but the call gives ${e.args.length}.`);
    if (frames.length >= 40) throw new MemError(`STACK OVERFLOW! ${f.name}() keeps calling itself: 40 calls are waiting.`);
    const vals = e.args.map((a) => rv(a));
    const callLine = curLine;
    const outer = { events, changed, reads, printed };
    reset();
    const fr: Frame = { id: ++frameId, fn: f.name, label: '', scopes: [new Map()], objs: [] };
    frameNames.set(fr.id, f.name);
    frames.push(fr);
    const parts: string[] = [];
    f.params.forEach((p, k) => {
      const o = alloc(p.name, p.t, 'stack', null);
      fr.scopes[0].set(p.name, o);
      fr.objs.push(o);
      const lvp: LV = { addr: o.addr, t: p.t, text: p.name };
      const v = vals[k];
      if (p.t.k === 'struct') write(lvp, v);
      else write(lvp, isPtr(p.t) ? v : { t: p.t, v: conv(v.v, p.t) });
      parts.push(isPtr(p.t) ? `${p.name} = ${hex(v.v)}${v.v ? ` (→ ${whereIs(v.v)})` : ''}` : p.t.k === 'struct' ? `${p.name} = a copy of the struct` : `${p.name} = ${valText({ t: p.t, v: conv(v.v, p.t) })}`);
    });
    fr.label = `${f.name}(${f.params.map((p, k) => (isPtr(p.t) ? hex(vals[k].v) : p.t.k === 'struct' ? '{…}' : valText({ t: p.t, v: conv(vals[k].v, p.t) }))).join(', ')})`;
    const ptrParams = f.params.filter((p) => isPtr(p.t));
    pushStep(
      f.line,
      `Call ${fr.label}: jump into ${f.name}. New boxes on the stack: ${parts.join(', ') || 'none'}.` +
        (ptrParams.length ? ` ${ptrParams.map((p) => p.name).join(' and ')} got COPIES of ADDRESSES, so ${f.name} can reach the caller's own boxes through them.` : '') +
        ` The caller waits at line ${callLine + 1}.`,
      'jump',
      fr.objs.map((o) => o.addr),
      { type: 'call', fn: f.name, args: fr.label.slice(f.name.length + 1, -1), depth: frames.length - 1 },
    );
    retVal = null;
    const sig = execBlockBody(f.body.body, f.body.endLine);
    let result: RV | null = retVal;
    retVal = null;
    if (sig !== 'return' && f.ret.k !== 'void') {
      result = { t: f.ret, v: isPtr(f.ret) ? GARBAGE_PTR : GARBAGE_INT };
      pushStep(f.body.endLine, `${f.name}() reached its closing } without return: the value it gives back is garbage.`, 'jump');
    } else if (sig !== 'return') pushStep(f.body.endLine, `End of ${f.name}(): back to the caller.`, 'jump');
    // the frame's boxes disappear
    for (const o of fr.objs) {
      o.alive = false;
      if (o.t) for (const s of slotsOf(o.t, o.addr)) mem.delete(s.addr);
    }
    frames.pop();
    curLine = callLine;
    const rtext = result && f.ret.k !== 'void' ? (isPtr(f.ret) ? hex(result.v) : valText(result)) : undefined;
    pushStep(
      callLine,
      `Back in ${frame()?.fn ?? 'main'}: ${f.name}() is finished${rtext ? ` and gives back ${rtext}` : ''}. Its boxes (${f.params.map((p) => p.name).join(', ') || 'locals'}…) are removed from the stack.` +
        (rtext && isPtr(f.ret) && result!.v ? ` The address still points to ${whereIs(result!.v)}, which lives on the heap, so it survives.` : ''),
      'jump',
      [],
      { type: 'return', fn: f.name, args: fr.label.slice(f.name.length + 1, -1), depth: frames.length, value: rtext },
    );
    events = outer.events;
    changed = outer.changed;
    reads = outer.reads;
    printed = outer.printed;
    if (rtext !== undefined) reads.push(`${f.name}(…) = ${rtext}`);
    return result ?? { t: { k: 'void' }, v: 0 };
  }

  const SPEC = /%[-+ 0#]*\d*(?:\.\d+)?(?:hh|h|ll|l|L)?([diufFeEgGxXocsp%])/g;
  function doPrintf(e: Extract<Expr, { k: 'call' }>): RV {
    const f = e.args[0];
    if (!f || f.k !== 'str') throw new MemError('printf needs a "format text" first.');
    const vals = e.args.slice(1).map((a) => rv(a));
    let fmt = '';
    const cargs: CValue[] = [];
    let k = 0;
    let last = 0;
    const raw = f.s;
    for (const m of raw.matchAll(SPEC)) {
      fmt += raw.slice(last, m.index);
      last = m.index! + m[0].length;
      if (m[1] === '%') {
        fmt += m[0];
        continue;
      }
      const v = vals[k++];
      if (!v) throw new MemError(`printf has more % codes than values.`);
      if (m[1] === 'p') {
        fmt += '%s';
        cargs.push({ type: 'string', value: hex(v.v) });
      } else if (m[1] === 's') {
        fmt += m[0];
        cargs.push({ type: 'string', value: cString(v.v, exprText(e.args[k])) });
      } else {
        fmt += m[0];
        cargs.push(isPtr(v.t) ? { type: 'long', value: v.v } : { type: v.t.k === 'char' ? 'char' : v.t.k === 'float' ? 'float' : v.t.k === 'double' ? 'double' : 'int', value: v.v });
      }
    }
    fmt += raw.slice(last);
    const r = formatPrintf(unescapeC(fmt), cargs);
    out += r.output;
    printed = true;
    events.push(`Print "${r.output.replace(/\n/g, '\\n')}"`);
    return { t: INT, v: r.output.length };
  }
  function doScanf(e: Extract<Expr, { k: 'call' }>): RV {
    const f = e.args[0];
    if (!f || f.k !== 'str') throw new MemError('scanf needs a "format text" first.');
    const specs = [...f.s.matchAll(/( ?)%(lf|d|f|c|s)/g)];
    let n = 0;
    specs.forEach((m, k) => {
      const target = rv(e.args[k + 1]);
      if (!isPtr(target.t)) throw new MemError(`scanf needs the ADDRESS of the box: write &${exprText(e.args[k + 1])}.`);
      const l: LV = { addr: target.v, t: target.t.to, text: exprText(e.args[k + 1]).replace(/^&/, '') };
      if (m[2] === 's') {
        const t = buf.replace(/^\s+/, '');
        const w = /^\S+/.exec(t);
        if (!w) throw new MemError('The program is waiting for input, but there is none. Type something in the input box.');
        [...w[0], '\0'].forEach((c, j) => {
          const slot = mem.get(target.v + j);
          if (!slot) badAddr(target.v + j, 'scanf("%s") overflowed the array: it');
          slot!.v = c.charCodeAt(0);
          changed.push(target.v + j);
        });
        buf = t.slice(w[0].length);
        events.push(`scanf reads "${w[0]}" into ${l.text}`);
        n++;
        return;
      }
      const spec = (m[1] + '%' + m[2]) as '%d' | '%f' | '%lf' | '%c' | ' %c';
      const r = scanOne(spec, buf);
      if (r.status === 'need-input') throw new MemError('The program is waiting for input, but there is none. Type something in the input box.');
      if (r.status === 'fail') throw new MemError(`scanf expected a number for ${l.text} but found "${buf.trim().split(/\s/)[0]}".`);
      buf = r.rest;
      write(l, { t: l.t, v: r.value });
      events.push(`scanf reads ${valText({ t: l.t, v: conv(r.value, l.t) })} into ${l.text}`);
      n++;
    });
    return { t: INT, v: n };
  }

  // ---------------------------------------------------------------- statements
  let retVal: RV | null = null;

  function snapshot(): MemState {
    const cellsOf = (t: CT, addr: number, path: string): MCell[] => {
      if (t.k === 'arr' && t.of.k === 'char') {
        let s = '';
        let garbage = false;
        for (let k = 0; k < t.n; k++) {
          const v = mem.get(addr + k)?.v;
          if (v === null || v === undefined) {
            garbage = true;
            break;
          }
          if (v === 0) break;
          s += String.fromCharCode(v);
        }
        return [{ addr, size: t.n, path, t: tStr(t), text: garbage && !s ? '?' : `"${s}"`, garbage: garbage && !s }];
      }
      if (t.k === 'arr') return Array.from({ length: t.n }, (_, k) => cellsOf(t.of, addr + k * sizeOf(t.of, structs), `${path}[${k}]`)).flat();
      if (t.k === 'struct') return structs[t.name].fields.flatMap((f) => cellsOf(f.t, addr + f.off, `${path}.${f.name}`));
      const s = mem.get(addr);
      const v = s?.v ?? null;
      const size = sizeOf(t, structs);
      if (v === null) return [{ addr, size, path, t: tStr(t), text: '?', garbage: true, isPtr: isPtr(t) }];
      return [{ addr, size, path, t: tStr(t), text: isPtr(t) ? hex(v) : valText({ t, v }), ptr: isPtr(t) ? v : undefined, isPtr: isPtr(t) }];
    };
    const kindOf = (t: CT): MVar['kind'] => (t.k === 'arr' ? (t.of.k === 'char' ? 'string' : 'array') : t.k === 'struct' ? 'struct' : isPtr(t) ? 'ptr' : 'scalar');
    const view = (o: Obj): MVar => ({ name: o.name, addr: o.addr, size: o.size, t: tStr(o.t!), kind: kindOf(o.t!), cells: cellsOf(o.t!, o.addr, '') });
    return {
      globals: objs.filter((o) => o.region === 'global' && o.alive).map(view),
      frames: frames.map((f) => ({ fn: f.fn, label: f.label, vars: f.objs.filter((o) => o.alive).map(view) })),
      heap: objs
        .filter((o) => o.region === 'heap')
        .map((o) => ({ id: o.id, addr: o.addr, size: o.size, t: o.t ? tStr(o.t) : `${o.size} bytes`, freed: !!o.freed, kind: o.t ? kindOf(o.t) : 'raw', cells: o.t && !o.freed ? cellsOf(o.t, o.addr, '') : [] })),
    };
  }

  function pushStep(line: number, note: string, kind: MStep['kind'], ch: number[] = changed, callInfo?: MStep['call'], cond?: boolean) {
    if (steps.length >= maxSteps) {
      steps.push({ line, note: 'Stopped: the program ran for too many steps. Is there an infinite loop (a condition that never becomes false)?', out, input: buf, mem: snapshot(), changed: [], kind: 'error' });
      throw new Halt();
    }
    steps.push({ line, note, out, input: buf, mem: snapshot(), changed: [...ch], kind, call: callInfo, cond });
  }
  const reset = () => {
    events = [];
    changed = [];
    reads = [];
    printed = false;
  };
  const evalCond = (c: Expr): { yes: boolean; text: string } => {
    reset();
    const v = rv(c).v !== 0;
    const uniq = [...new Set(reads)].slice(0, 4);
    return { yes: v, text: `${exprText(c)}${uniq.length ? `  (${uniq.join(', ')})` : ''}` };
  };

  function initObj(o: Obj, t: CT, addr: number, init: Init, text: string) {
    if (init.k === 'e' && t.k === 'arr' && t.of.k === 'char' && init.e.k === 'str') {
      const s = unescapeC(init.e.s);
      if (s.length + 1 > t.n) throw new MemError(`"${init.e.s}" needs ${s.length + 1} boxes (with '\\0'), but ${text} has only ${t.n}.`);
      for (let k = 0; k < t.n; k++) mem.get(addr + k)!.v = k < s.length ? s.charCodeAt(k) : 0;
      return;
    }
    if (init.k === 'list') {
      if (t.k === 'arr') {
        for (const s of slotsOf(t, addr)) mem.get(s.addr)!.v = 0;
        init.items.forEach((it, k) => {
          if (k >= t.n) throw new MemError(`Too many values for ${text}: it has only ${t.n} boxes.`);
          initObj(o, t.of, addr + k * sizeOf(t.of, structs), it, `${text}[${k}]`);
        });
        return;
      }
      if (t.k === 'struct') {
        for (const s of slotsOf(t, addr)) mem.get(s.addr)!.v = 0;
        const fs = structs[t.name].fields;
        init.items.forEach((it, k) => {
          if (k >= fs.length) throw new MemError(`Too many values for ${text}: struct ${t.name} has ${fs.length} fields.`);
          initObj(o, fs[k].t, addr + fs[k].off, it, `${text}.${fs[k].name}`);
        });
        return;
      }
      throw new MemError(`${text} is not an array or struct, so it can't take a { } list.`);
    }
    const v = rv(init.e);
    write({ addr, t, text }, t.k === 'struct' ? v : isPtr(t) ? v : { t, v: conv(v.v, t) });
  }

  function declare(s: Extract<Stmt, { k: 'decl' }>, region: 'stack' | 'global') {
    const notes: string[] = [];
    for (const it of s.items) {
      const scope = region === 'global' ? globalScope : frame().scopes[frame().scopes.length - 1];
      const o = alloc(it.name, it.t, region, region === 'global' ? 0 : null);
      scope.set(it.name, o);
      if (region === 'stack') frame().objs.push(o);
      changed.push(o.addr);
      const before = events.length;
      if (it.init) initObj(o, it.t, o.addr, it.init, it.name);
      const extra = events.slice(before).filter((x) => !x.startsWith(`${it.name} =`));
      events.splice(before);
      const t = it.t;
      const at = `at ${hex(o.addr)}`;
      let n: string;
      if (isPtr(t)) {
        const v = mem.get(o.addr)!.v;
        n =
          v === null
            ? `Create pointer ${it.name} (${tStr(t)}) ${at}. It holds GARBAGE: a wild pointer. Don't use it until it gets an address`
            : v === 0
              ? `Create pointer ${it.name} (${tStr(t)}) ${at} = NULL: it points to nothing yet`
              : `Create pointer ${it.name} (${tStr(t)}) ${at}. It stores ${hex(v)}, the address of ${whereIs(v)}: ${it.name} POINTS TO ${whereIs(v)}`;
      } else if (t.k === 'arr' && t.of.k === 'char') {
        n = `Create char array ${it.name}[${t.n}] ${at} (${t.n} bytes)${it.init ? ` holding ${cellsText(o)}` : ''}`;
      } else if (t.k === 'arr') {
        n = `Create array ${it.name}: ${t.n} boxes of ${tStr(t.of)} from ${hex(o.addr)} to ${hex(o.addr + o.size - sizeOf(t.of, structs))}, each ${sizeOf(t.of, structs)} bytes apart`;
      } else if (t.k === 'struct') {
        n = `Create ${tStr(t)} ${it.name} ${at}: ${o.size} bytes holding the fields ${structs[t.name].fields.map((f) => f.name).join(', ')}${it.init ? ' (filled in order)' : ''}`;
      } else {
        const v = mem.get(o.addr)!.v;
        n = `Create ${tStr(t)} ${it.name} ${at}${v === null ? ': no value yet (garbage)' : ` = ${valText({ t, v })}`}`;
      }
      notes.push([...extra, n].join('. '));
    }
    return notes.join('. ');
  }
  const cellsText = (o: Obj) => {
    if (!o.t || o.t.k !== 'arr') return '';
    let s = '';
    for (let k = 0; k < o.t.n; k++) {
      const v = mem.get(o.addr + k)?.v;
      if (!v) break;
      s += String.fromCharCode(v);
    }
    return `"${s}"`;
  };

  type Sig = 'normal' | 'break' | 'continue' | 'return';
  function execBlockBody(body: Stmt[], endLine: number): Sig {
    frame().scopes.push(new Map());
    const stackMark = nextStack;
    try {
      for (const s of body) {
        const r = exec(s);
        if (r !== 'normal') return r;
      }
      return 'normal';
    } finally {
      const sc = frame().scopes.pop()!;
      for (const o of sc.values()) {
        o.alive = false;
        if (o.t) for (const x of slotsOf(o.t, o.addr)) mem.delete(x.addr);
      }
      nextStack = stackMark;
      void endLine;
    }
  }

  function exec(s: Stmt): Sig {
    curLine = s.line;
    switch (s.k) {
      case 'empty':
        return 'normal';
      case 'block':
        return execBlockBody(s.body, s.endLine);
      case 'decl': {
        reset();
        const note = declare(s, 'stack');
        pushStep(s.line, note, 'decl');
        return 'normal';
      }
      case 'expr': {
        reset();
        const isVoidCall = s.e.k === 'call' && !!fns[s.e.name];
        rv(s.e);
        if (isVoidCall && !events.length) return 'normal';
        const note = events.length ? events.join('. ') : `${exprText(s.e)} (nothing changes)`;
        pushStep(s.line, note, printed ? 'print' : s.e.k === 'call' && s.e.name === 'scanf' ? 'scan' : 'calc');
        return 'normal';
      }
      case 'if': {
        const c = evalCond(s.c);
        pushStep(s.line, `Check ${c.text}: ${c.yes ? 'TRUE, so run the if part' : s.b ? 'FALSE, so run the else part' : 'FALSE, so skip it'}.`, 'check', changed, undefined, c.yes);
        if (c.yes) return exec(s.a);
        if (s.b) return exec(s.b);
        return 'normal';
      }
      case 'while': {
        for (;;) {
          curLine = s.line;
          const c = evalCond(s.c);
          pushStep(s.line, `Check ${c.text}: ${c.yes ? 'TRUE, so run the loop body' : 'FALSE, so the loop stops'}.`, 'check', changed, undefined, c.yes);
          if (!c.yes) return 'normal';
          const r = exec(s.body);
          if (r === 'break') return 'normal';
          if (r === 'return') return r;
        }
      }
      case 'do': {
        for (;;) {
          const r = exec(s.body);
          if (r === 'break') return 'normal';
          if (r === 'return') return r;
          curLine = s.condLine;
          const c = evalCond(s.c);
          pushStep(s.condLine, `Check ${c.text}: ${c.yes ? 'TRUE, so go round again' : 'FALSE, so the loop stops'}.`, 'check', changed, undefined, c.yes);
          if (!c.yes) return 'normal';
        }
      }
      case 'for': {
        frame().scopes.push(new Map());
        const forMark = nextStack;
        try {
          if (s.init) {
            if (s.init.k === 'decl') {
              reset();
              pushStep(s.line, `Start the loop: ${declare(s.init, 'stack')}`, 'decl');
            } else exec(s.init);
          }
          for (;;) {
            curLine = s.line;
            if (s.c) {
              const c = evalCond(s.c);
              pushStep(s.line, `Check ${c.text}: ${c.yes ? 'TRUE, so run the loop body' : 'FALSE, so the loop stops'}.`, 'check', changed, undefined, c.yes);
              if (!c.yes) return 'normal';
            }
            const r = exec(s.body);
            if (r === 'break') return 'normal';
            if (r === 'return') return r;
            if (s.u) {
              curLine = s.line;
              reset();
              rv(s.u);
              pushStep(s.line, `Update: ${events.join('. ') || exprText(s.u)}. Then check again.`, 'calc');
            }
          }
        } finally {
          const sc = frame().scopes.pop()!;
          for (const o of sc.values()) {
            o.alive = false;
            if (o.t) for (const x of slotsOf(o.t, o.addr)) mem.delete(x.addr);
          }
          nextStack = forMark;
        }
      }
      case 'ret': {
        reset();
        const v = s.e ? rv(s.e) : null;
        retVal = v;
        const pre = events.length ? events.join('. ') + '. ' : '';
        if (frames.length === 1) {
          pushStep(s.line, `${pre}return ${v ? valText(v) : ''}: main is finished, so the program ends.`, 'end');
          throw new Halt();
        }
        pushStep(s.line, s.e ? `${pre}return ${exprText(s.e)}${v && s.e.k !== 'num' ? ` → gives back ${isPtr(v.t) ? hex(v.v) : valText(v)}` : ''}.` : `${pre}return: leave ${frame().fn}() now.`, 'jump');
        return 'return';
      }
      case 'brk':
        pushStep(s.line, 'break: leave the loop now.', 'jump', []);
        return 'break';
      case 'cont':
        pushStep(s.line, 'continue: skip the rest of this round, go to the next one.', 'jump', []);
        return 'continue';
    }
  }

  // ---------------------------------------------------------------- run
  let fns: Record<string, Fn> = {};
  try {
    const parsed = parseProgram(lex(lines), structs);
    fns = parsed.fns;
    const main = fns.main;
    if (!main) throw new MemError('There is no main() function.');
    steps.push({ line: main.line, note: 'The program starts at main().', out, input: buf, mem: { globals: [], frames: [{ fn: 'main', label: 'main()', vars: [] }], heap: [] }, changed: [], kind: 'start' });
    frames.push({ id: ++frameId, fn: 'main', label: 'main()', scopes: [new Map()], objs: [] });
    frameNames.set(frameId, 'main');
    for (const g of parsed.globals) {
      reset();
      if (g.k === 'decl') declare(g, 'global');
    }
    // the stack starts after the globals, so a big global array never overlaps it
    nextStack = Math.max(nextStack, Math.ceil((nextGlobal + 16) / 16) * 16);
    retVal = null;
    for (const st of main.body.body) if (exec(st) === 'return') break;
    pushStep(main.body.endLine, 'main is finished, so the program ends.', 'end', []);
  } catch (err) {
    if (!(err instanceof Halt)) {
      const msg = err instanceof MemError ? err.message : `Something went wrong: ${(err as Error).message}`;
      steps.push({ line: curLine, note: msg, out, input: buf, mem: safeSnap(), changed: [], kind: 'error' });
    }
  }
  // leaks
  const last = steps[steps.length - 1];
  if (last && last.kind === 'end') {
    const leaked = objs.filter((o) => o.region === 'heap' && !o.freed);
    if (leaked.length) last.note += ` Note: ${leaked.length} heap block${leaked.length > 1 ? 's were' : ' was'} never freed (${leaked.map((o) => hex(o.addr)).join(', ')}). The system takes it back when the program ends, but in long-running programs this is a MEMORY LEAK.`;
  }
  return steps;

  function safeSnap(): MemState {
    try {
      return snapshot();
    } catch {
      return { globals: [], frames: [], heap: [] };
    }
  }
}

/** Short summary for tests: the output of a run, or its error. */
export function runMemOutput(lines: string[], input = '', maxSteps = 4000): { out: string; error: string | null; steps: number } {
  const s = runMem(lines, input, maxSteps);
  const last = s[s.length - 1];
  return { out: last?.out ?? '', error: last?.kind === 'error' ? last.note : null, steps: s.length };
}
