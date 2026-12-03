/**
 * Runs a small, straight-line C program one line at a time, for teaching.
 * Supports: #include, main, declarations (int/float/double/char, char arrays),
 * expression statements (=, +=, ++ …), printf, scanf (with given input) and return.
 */
import { formatPrintf, splitArgs, unescapeC, type CValue } from './cprintf';
import { elemKey, evalC, fmtVal, lvalueKey, trace, type CType, type Env, type Val } from './cexpr';
import { scanOne, type ScanSpec } from './cscanf';

export interface ArrayInfo {
  type: CType;
  dims: number[];
}

export interface ProgState {
  env: Env;
  strings: Record<string, string>;
  garbage: string[];
  order: string[]; // declaration order, for display (array names, not their elements)
  /** Numeric arrays: their element type and size of each dimension. Elements live in env as a[0], m[1][2] … */
  arrays: Record<string, ArrayInfo>;
  /** The function that is running now ('main' for ordinary programs). */
  fn?: string;
  /** Functions that are waiting for a call to finish, bottom (main) first. */
  frames?: SavedFrame[];
  /** Global variable names (declared outside every function). */
  globals?: string[];
  /** True when the program has its own functions or globals: show the call stack. */
  showStack?: boolean;
  /** How the running function was called, e.g. "fact(n = 3)". */
  label?: string;
}

/** A function paused in the middle of a call: its own boxes, and the line it is waiting at. */
export interface SavedFrame {
  fn: string;
  label: string;
  line: number;
  env: Env;
  order: string[];
  garbage: string[];
  arrays: Record<string, ArrayInfo>;
  strings: Record<string, string>;
}

export const SIZEOF: Record<CType, number> = { int: 4, float: 4, double: 8, char: 1 };

/** Every index combination of an array, in memory order: [0,0], [0,1], … */
export function allIndexes(dims: number[]): number[][] {
  let out: number[][] = [[]];
  for (const d of dims) out = out.flatMap((pre) => Array.from({ length: d }, (_, k) => [...pre, k]));
  return out;
}

/** Splits a brace initialiser like {1, {2, 3}, 4} into a nested list. */
function parseInit(s: string): (string | unknown[])[] {
  const t = s.trim();
  if (!t.startsWith('{') || !t.endsWith('}')) throw new Error(`An array is filled with a list in braces, like {1, 2, 3}. "${t}" is not a list.`);
  return splitArgs(t.slice(1, -1)).map((p) => (p.trim().startsWith('{') ? parseInit(p) : p.trim().startsWith('"') ? charCodes(p.trim()) : p.trim()));
}

/** "Hi" → ['72', '105', '0']: the characters as numbers, plus the ending '\0'. */
function charCodes(lit: string): string[] {
  return [...unescapeC(lit.trim().slice(1, -1))].map((c) => String(c.charCodeAt(0))).concat('0');
}

/** A char as C code: 'A', '\0', '\n' … or its number when it can't be shown. */
export function charLit(code: number): string {
  if (code === 0) return "'\\0'";
  if (code === 10) return "'\\n'";
  if (code === 9) return "'\\t'";
  if (code === 39) return "'\\''";
  if (code === 92) return "'\\\\'";
  return code >= 32 && code < 127 ? `'${String.fromCharCode(code)}'` : String(code);
}

export interface ProgStep {
  line: number;
  note: string;
  state: ProgState;
  out: string;
  input: string; // input not yet read
  changed: string[];
  kind: 'start' | 'decl' | 'print' | 'scan' | 'calc' | 'end' | 'error' | 'check' | 'jump';
  /** Lines in branches that were not taken so far. */
  skipped: number[];
  /** Set on a loop's condition check: which loop, which round, and the answer. */
  loop?: { line: number; iter: number; yes: boolean; chain: string };
  /** The loops we are inside right now (outermost first), with their round numbers. */
  rounds: { line: number; iter: number }[];
  /** Set when a function is called or returns: for call-trace tables. */
  call?: { type: 'call' | 'return'; fn: string; args: string; depth: number; value?: string };
}

type IfBranch = { cond: string; line: number; body: Stmt[] };
type SwitchCase = { label: string | null; line: number; body: Stmt[] };
type Stmt =
  | { k: 'simple'; line: number; text: string }
  | { k: 'if'; branches: IfBranch[]; elseLine?: number; elseBody?: Stmt[] }
  | { k: 'switch'; line: number; expr: string; cases: SwitchCase[] }
  | { k: 'break'; line: number }
  | { k: 'continue'; line: number }
  | { k: 'while'; line: number; cond: string; body: Stmt[] }
  | { k: 'dowhile'; line: number; condLine: number; cond: string; body: Stmt[] }
  | { k: 'for'; line: number; init: string; cond: string; update: string; body: Stmt[] }
  | { k: 'start'; line: number }
  | { k: 'end'; line: number; expr?: string };

/** A function written by the student: int add(int a, int b) { … } */
interface FuncDef {
  name: string;
  ret: CType | 'void';
  params: { type: CType; name: string; isArray: boolean }[];
  line: number;
  endLine: number;
  body: Stmt[];
}

/** return; / return x; → a return statement. */
function retStmt(line: number, text: string): Stmt {
  const e = text.replace(/^return\b\s*/, '').replace(/;\s*$/, '').trim();
  return { k: 'end', line, expr: e || undefined };
}

const TYPE_RE = '(void|int|float|double|char)';
const FN_RE = new RegExp(`^${TYPE_RE}\\s+([A-Za-z_]\\w*)\\s*\\(([^)]*)\\)\\s*(\\{)?\\s*$`);
/** A whole function on one line: int add(int a, int b) { return a + b; } */
const FN1_RE = new RegExp(`^${TYPE_RE}\\s+([A-Za-z_]\\w*)\\s*\\(([^)]*)\\)\\s*(\\{.*\\})\\s*$`);
const PROTO_RE = new RegExp(`^${TYPE_RE}\\s+([A-Za-z_]\\w*)\\s*\\(([^)]*)\\)\\s*;$`);

/** "int a, int b[]" → [{type: 'int', name: 'a'}, {type: 'int', name: 'b', isArray: true}] */
function parseParams(src: string): FuncDef['params'] {
  const t = src.trim();
  if (!t || t === 'void') return [];
  return t.split(',').map((p) => {
    const m = /^(?:const\s+)?(int|float|double|char)\s+([A-Za-z_]\w*)\s*((?:\[[^\]]*\]\s*)*)$/.exec(p.trim());
    if (!m) throw new Error(`I can't read the parameter "${p.trim()}". Write it like: int x  or  int a[]`);
    return { type: m[1] as CType, name: m[2], isArray: !!m[3] };
  });
}

/** A value as C text that can go back into an expression: 5, (-3), 2.5, 'A'. */
function valText(v: Val): string {
  if (v.type === 'char') return charLit(v.v);
  if (v.type === 'float' || v.type === 'double') {
    const t = Number.isInteger(v.v) ? v.v.toFixed(1) : String(v.v);
    return v.v < 0 ? `(${t})` : t;
  }
  return v.v < 0 ? `(${v.v})` : String(v.v);
}

/** Thrown to stop the whole program from deep inside a function call. */
class Halt extends Error {}

const GARBAGE: Record<CType, number> = { int: 32764, float: 0, double: 0, char: 0 };

function toC(v: Val): CValue {
  if (v.type === 'float') return { type: 'float', value: v.v };
  if (v.type === 'double') return { type: 'double', value: v.v };
  if (v.type === 'char') return { type: 'char', value: v.v };
  return { type: 'int', value: v.v };
}

function convert(v: Val, to: CType): Val {
  if (to === 'int') return { type: 'int', v: Math.trunc(v.v) | 0 };
  if (to === 'char') return { type: 'char', v: ((((Math.trunc(v.v) + 128) % 256) + 256) % 256) - 128 };
  if (to === 'float') return { type: 'float', v: Math.fround(v.v) };
  return { type: 'double', v: v.v };
}

const clone = (s: ProgState): ProgState => ({
  env: { ...s.env },
  strings: { ...s.strings },
  garbage: [...s.garbage],
  order: [...s.order],
  arrays: { ...s.arrays },
  fn: s.fn,
  label: s.label,
  globals: s.globals ? [...s.globals] : undefined,
  showStack: s.showStack,
  frames: s.frames?.map((f) => ({ ...f, env: { ...f.env }, order: [...f.order], garbage: [...f.garbage], arrays: { ...f.arrays } })),
});

function stripComment(line: string) {
  let q: string | null = null;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (q) {
      if (c === '\\') i++;
      else if (c === q) q = null;
    } else if (c === '"' || c === "'") q = c;
    else if (c === '/' && line[i + 1] === '/') return line.slice(0, i);
  }
  return line;
}

const show = (s: string) => s.replace(/\n/g, '\\n').replace(/\t/g, '\\t');

export function runProgram(lines: string[], input = '', maxSteps = 700): ProgStep[] {
  const steps: ProgStep[] = [];
  let st: ProgState = { env: {}, strings: {}, garbage: [], order: [], arrays: {} };
  let out = '';
  let buf = input;
  const skipped = new Set<number>();
  const rounds: { line: number; iter: number }[] = [];
  const MAX_STEPS = maxSteps;
  const charSizes: Record<string, number> = {}; // declared size of char text arrays, for sizeof
  const push = (line: number, note: string, kind: ProgStep['kind'], changed: string[] = [], loop?: ProgStep['loop']) => {
    if (calls.size && kind !== 'error') note = `${[...calls].join('; ')}. ${note}`;
    calls.clear();
    steps.push({ line, note, state: clone(st), out, input: buf, changed, kind, skipped: [...skipped], loop, rounds: rounds.map((r) => ({ ...r })) });
  };

  // Function calls that were worked out before evaluating, e.g. "strlen(s) = 5". Added to the next note.
  const calls = new Set<string>();

  // ---- user functions ----
  const functions: Record<string, FuncDef> = {};
  let globalNames: string[] = [];
  const staticStore: Record<string, Val> = {};
  let retVal: Val | undefined;
  let curLine = 0;

  // ---- strings: char arrays read and written up to '\0' ----
  /** s, or names[i] for a row of a 2D char array: which boxes hold the text. */
  const strRef = (src: string) => {
    const m = /^\s*&?\s*([A-Za-z_]\w*)\s*((?:\[[^\]]*\]\s*)*)$/.exec(src);
    if (!m) return null;
    const info = st.arrays[m[1]];
    if (!info || info.type !== 'char') return null;
    const idxSrc = [...m[2].matchAll(/\[([^\]]*)\]/g)].map((x) => x[1]);
    if (idxSrc.length !== info.dims.length - 1) return null;
    const prefix = idxSrc.map((x) => evalC(x, st.env).value?.v ?? 0);
    prefix.forEach((p, k) => {
      if (p < 0 || p >= info.dims[k]) throw new Error(`${m[1]}${elemKey('', prefix)} is out of bounds: ${m[1]} has rows 0 to ${info.dims[k] - 1}.`);
    });
    const size = info.dims[info.dims.length - 1];
    return { name: m[1], prefix, size, label: m[1] + elemKey('', prefix), key: (k: number) => elemKey(m[1], [...prefix, k]) };
  };
  /** The text a string expression holds: a "literal", a char array, or a row like names[i]. */
  const readStr = (src: string): { text: string; terminated: boolean; label: string } => {
    const t = src.trim();
    if (/^"/.test(t)) return { text: unescapeC(t.slice(1, -1)), terminated: true, label: t };
    const r = strRef(t);
    if (!r) {
      const info = st.arrays[t.replace(/\[.*$/, '').trim()];
      if (info?.type === 'char') throw new Error(`${t} is ONE character, not a string. Use %c for one char, or the array name (without [ ]) for %s.`);
      throw new Error(`${t} is not a string. A string in C is a char array, like char s[20] = "Hi";`);
    }
    let text = '';
    for (let k = 0; k < r.size; k++) {
      const key = r.key(k);
      const v = st.env[key].v;
      if (v === 0 && !st.garbage.includes(key)) return { text, terminated: true, label: r.label };
      text += st.garbage.includes(key) ? '?' : String.fromCharCode(v);
    }
    return { text, terminated: false, label: r.label };
  };
  /** Stores text + '\0' into a char array, checking that it fits. Returns the changed boxes. */
  const writeStr = (src: string, text: string): string[] => {
    const r = strRef(src);
    if (!r) throw new Error(`${src.trim()} is not a char array, so text can't be stored in it.`);
    if (text.length + 1 > r.size)
      throw new Error(
        `"${show(text)}" needs ${text.length + 1} boxes (${text.length} letters + '\\0'), but ${r.label} has only ${r.size}. Real C would write past the end of the array (buffer overflow) and damage other memory!`,
      );
    const changed: string[] = [];
    [...text, '\0'].forEach((c, k) => {
      const key = r.key(k);
      st.env[key] = { type: 'char', v: c.charCodeAt(0) };
      st.garbage = st.garbage.filter((g) => g !== key);
      changed.push(key);
    });
    return changed;
  };
  const noEnd = (label: string) => ` Careful: ${label} has no '\\0' inside the array, so real C would keep reading the memory after it and print garbage.`;

  // sizeof(…) and calls like strlen(s), strcmp(a, b), toupper(c) become plain values before evaluating.
  const pre = (src: string, withCalls = true) => {
    let s = (withCalls ? resolveUserCalls(src) : stripUserCalls(src)).replace(/sizeof\s*\(\s*([A-Za-z_]\w*)\s*((?:\[[^\]]*\]\s*)*)\)/g, (all, name: string, sub: string) => {
      if (name in SIZEOF) return String(SIZEOF[name as CType]);
      const arr = st.arrays[name];
      if (arr) {
        const used = (sub.match(/\[/g) ?? []).length;
        return String(arr.dims.slice(used).reduce((a, b) => a * b, 1) * SIZEOF[arr.type]);
      }
      if (st.env[name]) return String(SIZEOF[st.env[name].type]);
      if (st.strings[name] !== undefined) return String(charSizes[name] ?? st.strings[name].length + 1);
      return all;
    });
    const CALL = /\b(strlen|strcmp|toupper|tolower|isdigit|isalpha|isupper|islower|isspace|isalnum|ispunct|sqrt|pow|abs|fabs|ceil|floor)\s*\(((?:"(?:[^"\\]|\\.)*"|[^()"])*)\)/;
    for (let guard = 0; guard < 30; guard++) {
      const m = CALL.exec(s);
      if (!m) break;
      const [all, fn, arg] = m;
      let rep: string;
      if (fn === 'strlen') {
        const r = readStr(arg);
        rep = String(r.text.length);
        calls.add(`strlen(${arg.trim()}) = ${rep} (letters before '\\0')`);
      } else if (fn === 'strcmp') {
        const [a, b] = splitArgs(arg);
        const x = readStr(a).text;
        const y = readStr(b).text;
        let d = 0;
        for (let k = 0; k <= Math.max(x.length, y.length); k++) {
          const cx = k < x.length ? x.charCodeAt(k) : 0;
          const cy = k < y.length ? y.charCodeAt(k) : 0;
          if (cx !== cy) {
            d = cx - cy;
            break;
          }
          if (cx === 0) break;
        }
        rep = d < 0 ? `(${d})` : String(d);
        calls.add(`strcmp("${show(x)}", "${show(y)}") = ${d} (${d === 0 ? 'same text' : d < 0 ? 'first comes before second' : 'first comes after second'})`);
      } else if (['sqrt', 'pow', 'abs', 'fabs', 'ceil', 'floor'].includes(fn)) {
        const args = splitArgs(arg).map((a) => {
          const r = evalC(a, st.env);
          if (r.error) throw new Error(r.error);
          return r.value!.v;
        });
        const x = args[0];
        const res = fn === 'sqrt' ? Math.sqrt(x) : fn === 'pow' ? Math.pow(x, args[1] ?? 1) : fn === 'ceil' ? Math.ceil(x) : fn === 'floor' ? Math.floor(x) : Math.abs(x);
        if (fn === 'sqrt' && x < 0) throw new Error(`sqrt of a negative number (${x}) is not a real number.`);
        const v: Val = fn === 'abs' ? { type: 'int', v: Math.trunc(res) } : { type: 'double', v: res };
        rep = valText(v);
        calls.add(`${fn}(${args.join(', ')}) = ${fmtVal(v)}`);
      } else {
        const r = evalC(arg, st.env);
        if (r.error) throw new Error(r.error);
        const c = r.value!.v;
        const ch = String.fromCharCode(c);
        const tests: Record<string, boolean> = {
          isdigit: /[0-9]/.test(ch),
          isalpha: /[A-Za-z]/.test(ch),
          isupper: /[A-Z]/.test(ch),
          islower: /[a-z]/.test(ch),
          isspace: /[ \t\n\r\f\v]/.test(ch) && c !== 0,
          isalnum: /[A-Za-z0-9]/.test(ch),
          ispunct: c > 32 && c < 127 && !/[A-Za-z0-9]/.test(ch),
        };
        if (fn === 'toupper' || fn === 'tolower') {
          const nc = fn === 'toupper' && /[a-z]/.test(ch) ? c - 32 : fn === 'tolower' && /[A-Z]/.test(ch) ? c + 32 : c;
          rep = charLit(nc);
          calls.add(`${fn}(${charLit(c)}) = ${charLit(nc)}`);
        } else {
          rep = tests[fn] ? '1' : '0';
          calls.add(`${fn}(${charLit(c)}) = ${rep} (${tests[fn] ? 'yes' : 'no'})`);
        }
      }
      s = s.slice(0, m.index) + rep + s.slice(m.index + all.length);
    }
    return s;
  };

  // Evaluate an expression, treating garbage variables as their garbage value.
  const evalExpr = (src: string) => {
    const r = evalC(pre(src), st.env);
    if (r.error) throw new Error(r.error);
    return r;
  };
  const keyOf = (src: string) => {
    try {
      return lvalueKey(pre(src, false), st.env);
    } catch {
      return null;
    }
  };

  // Creates a numeric array: int a[5]; int a[] = {1, 2}; int m[2][3] = {{1,2,3},{4,5,6}};
  /** Finds the first call of a user function in src: its name, args text, and where it is. */
  function findUserCall(src: string): { name: string; args: string; start: number; end: number } | null {
    const re = /\b([A-Za-z_]\w*)\s*\(/g;
    let m: RegExpExecArray | null;
    while ((m = re.exec(src))) {
      // skip anything inside "…" or '…'
      const before = src.slice(0, m.index);
      if (((before.match(/"/g) ?? []).length - (before.match(/\\"/g) ?? []).length) % 2 === 1) continue;
      if (!functions[m[1]]) continue;
      const open = m.index + m[0].length - 1;
      let depth = 0;
      for (let k = open; k < src.length; k++) {
        if (src[k] === '(') depth++;
        else if (src[k] === ')') {
          depth--;
          if (depth === 0) return { name: m[1], args: src.slice(open + 1, k), start: m.index, end: k + 1 };
        }
      }
      throw new Error(`Missing ) in the call to ${m[1]}.`);
    }
    return null;
  }
  /** Runs every user function call in src (left to right) and puts the returned value in its place. */
  function resolveUserCalls(src: string): string {
    let s = src;
    for (let guard = 0; guard < 50; guard++) {
      const c = findUserCall(s);
      if (!c) break;
      const v = callFunction(c.name, c.args.trim() ? splitArgs(c.args) : [], curLine);
      if (!v) throw new Error(`${c.name}() is a void function: it returns nothing, so it can't be used inside an expression.`);
      s = s.slice(0, c.start) + valText(v) + s.slice(c.end);
    }
    return s;
  }
  /** Same text with calls replaced by 0, for finding which box a statement writes to (without running anything). */
  function stripUserCalls(src: string): string {
    let s = src;
    for (let guard = 0; guard < 50; guard++) {
      const c = findUserCall(s);
      if (!c) break;
      s = s.slice(0, c.start) + '0' + s.slice(c.end);
    }
    return s;
  }
  /** Where a global really lives right now (a local with the same name hides it). */
  const globalHome = (g: string): { env: Env; garbage: string[] } => {
    if (!st.order.includes(g)) return st;
    for (let k = (st.frames?.length ?? 0) - 1; k >= 0; k--) if (!st.frames![k].order.includes(g)) return st.frames![k];
    return st;
  };
  const keysOf = (env: Env, name: string) => Object.keys(env).filter((k) => k === name || k.startsWith(name + '['));

  /** Calls a user function: new boxes for its parameters, run its body, return the value. */
  function callFunction(name: string, argSrcs: string[], line: number): Val | null {
    const f = functions[name];
    if (argSrcs.length !== f.params.length)
      throw new Error(`${name}() needs ${f.params.length} value${f.params.length === 1 ? '' : 's'}${f.params.length ? ` (${f.params.map((p) => p.name).join(', ')})` : ''}, but this call gives ${argSrcs.length}.`);
    if ((st.frames?.length ?? 0) >= 40)
      throw new Error(`STACK OVERFLOW! ${name}() keeps calling itself and never stops: 40 calls are waiting. A recursive function needs a BASE CASE that returns without calling itself again.`);
    // 1. work out the arguments in the caller
    const bound = f.params.map((p, k) => {
      const src = argSrcs[k].trim();
      if (p.isArray) {
        const m = /^([A-Za-z_]\w*)\s*((?:\[[^\]]*\]\s*)*)$/.exec(src);
        const info = m ? st.arrays[m[1]] : undefined;
        if (!m || !info) throw new Error(`The parameter ${p.name}[] needs an array, so pass an array name (like ${name}(marks, …)), not "${src}".`);
        const prefix = [...m[2].matchAll(/\[([^\]]*)\]/g)].map((x) => evalExpr(x[1]).value!.v);
        return { p, src, alias: { name: m[1], prefix, dims: info.dims.slice(prefix.length), type: info.type } };
      }
      const v = convert(evalExpr(src).value!, p.type);
      return { p, src, val: v };
    });
    const caller = st.fn ?? 'main';
    const argText = bound.map((b) => (b.alias ? `${b.p.name} → ${b.alias.name}${elemKey('', b.alias.prefix)}` : `${b.p.name} = ${fmtVal(b.val!)}`)).join(', ');
    const saved: SavedFrame = { fn: caller, label: st.label ?? `${caller}()`, line, env: st.env, order: st.order, garbage: st.garbage, arrays: st.arrays, strings: st.strings };
    // 2. a fresh frame: globals + parameters
    const env: Env = {};
    const garbage: string[] = [];
    const arrays: Record<string, ArrayInfo> = {};
    for (const g of globalNames) {
      const home = globalHome(g);
      for (const k of keysOf(home.env, g)) {
        env[k] = home.env[k];
        if (home.garbage.includes(k)) garbage.push(k);
      }
      if (st.arrays[g]) arrays[g] = st.arrays[g];
    }
    const order: string[] = [];
    const changed: string[] = [];
    for (const b of bound) {
      if (b.alias) {
        arrays[b.p.name] = { type: b.alias.type, dims: b.alias.dims };
        for (const ix of allIndexes(b.alias.dims)) {
          const from = elemKey(b.alias.name, [...b.alias.prefix, ...ix]);
          const to = elemKey(b.p.name, ix);
          env[to] = saved.env[from];
          if (saved.garbage.includes(from)) garbage.push(to);
        }
      } else env[b.p.name] = b.val!;
      order.push(b.p.name);
      changed.push(b.p.name);
    }
    st = { env, strings: {}, garbage, order, arrays, fn: name, label: `${name}(${argText})`, frames: [...(st.frames ?? []), saved], globals: st.globals, showStack: true };
    const depth = st.frames!.length;
    const scal = bound.filter((b) => !b.alias);
    const arrs = bound.filter((b) => b.alias);
    push(
      f.line,
      `Call ${name}(${bound.map((b) => (b.alias ? b.alias.name + elemKey('', b.alias.prefix) : fmtVal(b.val!))).join(', ')}): jump into ${name}. ` +
        (scal.length ? `New box${scal.length > 1 ? 'es' : ''} for ${scal.map((b) => `${b.p.name} = ${fmtVal(b.val!)}`).join(', ')}: ${scal.length > 1 ? 'COPIES of the values' : 'a COPY of the value'}. ` : 'It has no parameters. ') +
        arrs.map((b) => `${b.p.name}[] is not a copy: it uses ${b.alias!.name}'s own boxes, so changes to ${b.p.name} change ${b.alias!.name}. `).join('') +
        `${caller} waits at line ${line + 1}.`,
      'jump',
      changed,
    );
    steps[steps.length - 1].call = { type: 'call', fn: name, args: bound.map((b) => (b.alias ? b.alias.name : fmtVal(b.val!))).join(', '), depth };
    // 3. run the body
    retVal = undefined;
    // a fresh call: nothing in this function is "skipped" yet (earlier calls may have skipped some lines)
    const fnLines = linesOf(f.body);
    fnLines.forEach((l) => skipped.delete(l));
    const sig = exec(f.body);
    if (sig === 'end') throw new Halt();
    let result: Val | undefined = retVal as Val | undefined;
    retVal = undefined;
    if (f.ret !== 'void' && sig !== 'return') {
      result = { type: f.ret, v: GARBAGE[f.ret] };
      push(f.endLine, `${name}() reached its closing } without a return statement, so the value it gives back is GARBAGE. Every non-void function must return a value.`, 'jump');
    } else if (f.ret === 'void' && sig !== 'return') {
      push(f.endLine, `End of ${name}(): its closing } is reached, so it goes back to ${caller}.`, 'jump');
    }
    // static locals keep their values for the next call
    for (const k of Object.keys(staticStore)) if (k.startsWith(name + '.') && st.env[k.slice(name.length + 1)]) staticStore[k] = st.env[k.slice(name.length + 1)];
    // 4. copy back: arrays (shared boxes) and globals
    const back: string[] = [];
    for (const b of arrs) {
      for (const ix of allIndexes(b.alias!.dims)) {
        const to = elemKey(b.alias!.name, [...b.alias!.prefix, ...ix]);
        const from = elemKey(b.p.name, ix);
        if (saved.env[to].v !== st.env[from].v) back.push(to);
        saved.env[to] = st.env[from];
        saved.garbage = saved.garbage.filter((g) => g !== to);
        if (st.garbage.includes(from)) saved.garbage.push(to);
      }
    }
    const frames = st.frames!.slice(0, -1);
    for (const g of globalNames) {
      if (st.order.includes(g)) continue; // a local hid the global: nothing to copy
      const home = !saved.order.includes(g) ? saved : [...frames].reverse().find((fr) => !fr.order.includes(g)) ?? saved;
      for (const k of keysOf(st.env, g)) {
        if (home.env[k]?.v !== st.env[k].v) back.push(k);
        home.env[k] = st.env[k];
        home.garbage = home.garbage.filter((x) => x !== k);
        if (st.garbage.includes(k)) home.garbage.push(k);
      }
    }
    // 5. back to the caller
    st = { env: saved.env, strings: saved.strings, garbage: saved.garbage, order: saved.order, arrays: saved.arrays, fn: saved.fn, label: saved.label, frames, globals: st.globals, showStack: true };
    curLine = line;
    push(
      line,
      result
        ? `Back in ${saved.fn}: ${name}(…) is finished and gives back ${fmtVal(result)}, which takes the place of the call. ${name}'s boxes are removed.`
        : `Back in ${saved.fn}: ${name}() is finished and its boxes are removed. ${saved.fn} continues from where it waited.`,
      'jump',
      back,
    );
    steps[steps.length - 1].call = { type: 'return', fn: name, args: bound.map((b) => (b.alias ? b.alias.name : fmtVal(b.val!))).join(', '), depth, value: result ? fmtVal(result) : undefined };
    return result ?? null;
  }

  function declareArray(type: CType, name: string, dimSrc: string[], init: string | undefined): { note: string; changed: string[] } {
    const isText = init !== undefined && init.startsWith('"');
    if (isText && type !== 'char') throw new Error(`Only a char array can hold text like ${init}.`);
    const list: (string | unknown[])[] | null = init === undefined ? null : isText ? charCodes(init) : parseInit(init);
    const dims = dimSrc.map((d, k) => {
      if (!d.trim()) {
        if (k === 0 && list) {
          return list.length;
        }
        throw new Error(`The size of ${name} is missing. Write it inside [ ], like ${name}[5], or give a list like ${name}[] = {1, 2, 3}.`);
      }
      const v = evalExpr(d).value!;
      if (v.v <= 0) throw new Error(`An array must have at least 1 box, but ${name}[${d}] asks for ${v.v}.`);
      return v.v;
    });
    const idxs = allIndexes(dims);
    // char s[5] = "Hello": exactly 5 letters fit, but there is no room left for '\0'
    let noRoom = false;
    if (isText && list && dims.length === 1 && list.length === dims[0] + 1) {
      list.pop();
      noRoom = true;
    }
    const strides = dims.map((_, k) => dims.slice(k + 1).reduce((a, b) => a * b, 1));
    const values: (Val | undefined)[] = new Array(idxs.length).fill(undefined);
    if (list) {
      const fill = (items: (string | unknown[])[], level: number, start: number, span: number) => {
        let pos = start;
        for (const it of items) {
          if (Array.isArray(it)) {
            const sub = strides[level];
            pos = start + Math.ceil((pos - start) / sub) * sub;
            if (pos + sub > start + span) throw new Error(`Too many values in the list for ${name}.`);
            fill(it as (string | unknown[])[], level + 1, pos, sub);
            pos += sub;
          } else {
            if (pos >= start + span) throw new Error(`Too many values: ${name} has only ${idxs.length} box${idxs.length > 1 ? 'es' : ''}, but the list has more.`);
            values[pos++] = convert(evalExpr(it).value!, type);
          }
        }
      };
      fill(list, 0, 0, idxs.length);
    }
    st.arrays[name] = { type, dims };
    const changed: string[] = [name];
    idxs.forEach((ix, k) => {
      const key = elemKey(name, ix);
      if (list) st.env[key] = values[k] ?? { type, v: 0 };
      else {
        st.env[key] = { type, v: GARBAGE[type] };
        if (!st.garbage.includes(key)) st.garbage.push(key);
      }
      changed.push(key);
    });
    if (!st.order.includes(name)) st.order.push(name);
    if (type === 'char' && (dims.length === 1 || dims.length === 2)) {
      // describe it as text
      const rows = dims.length === 1 ? [''] : Array.from({ length: dims[0] }, (_, r) => `[${r}]`);
      const texts = rows.map((rk) => {
        const r = readStr(name + rk);
        return r.terminated ? `"${show(r.text)}"` : '(no \\0)';
      });
      const bytes = idxs.length;
      const what = !list
        ? `${bytes} char boxes with NO text yet: every box holds garbage`
        : dims.length === 1
          ? `${dims[0]} char boxes (${bytes} bytes) holding ${texts[0]}${noRoom ? ` with NO room for '\\0'! Printing it with %s would run past the end` : ` + '\\0' at ${name}[${(readStr(name).text.length)}]${dims[0] > readStr(name).text.length + 1 ? `. The unused boxes are set to 0` : ''}`}`
          : `${dims[0]} strings of up to ${dims[1] - 1} letters (${bytes} bytes): ${texts.map((t, r) => `${name}[${r}] = ${t}`).join(', ')}`;
      return { note: `char array ${name}: ${what}`, changed };
    }
    const shape = dims.length === 1 ? `${dims[0]} ${type} boxes in a row` : dims.length === 2 ? `${dims[0]} rows × ${dims[1]} columns = ${idxs.length} ${type} boxes` : `${dims.join(' × ')} = ${idxs.length} ${type} boxes`;
    const bytes = idxs.length * SIZEOF[type];
    let what: string;
    if (!list) what = 'with NO values yet: every box holds garbage';
    else {
      const shown = idxs.slice(0, 8).map((ix) => `${elemKey(name, ix)} = ${fmtVal(st.env[elemKey(name, ix)])}`);
      const zeros = values.filter((v) => v === undefined).length;
      what = `${shown.join(', ')}${idxs.length > 8 ? ', …' : ''}${zeros ? `. The list was short, so the other ${zeros} box${zeros > 1 ? 'es are' : ' is'} set to 0` : ''}`;
    }
    return { note: `array ${name}: ${shape} (${bytes} bytes side by side), ${what}`, changed };
  }

  // ------------------------------------------------------------------
  // One simple statement: declaration, printf, scanf or expression.
  // ------------------------------------------------------------------
  function execSimple(i: number, raw: string) {
    curLine = i;
    try {
      // ---- declarations ----
      const isStatic = /^static\s+/.test(raw);
      if (isStatic) raw = raw.replace(/^static\s+/, '');
      const decl = /^(const\s+)?(int|float|double|char)\s+(.+);$/.exec(raw);
      if (decl) {
        const type = decl[2] as CType;
        const parts = splitArgs(decl[3]);
        const notes: string[] = [];
        const sideNotes: string[] = [];
        const changed: string[] = [];
        for (const p of parts) {
          const arr = /^(\w+)\s*\[\s*\d*\s*\]\s*(?:=\s*"((?:[^"\\]|\\.)*)")?$/.exec(p);
          const numArr = /^(\w+)\s*((?:\[[^\]]*\]\s*)+)(?:=\s*([\s\S]+))?$/.exec(p);
          if (numArr) {
            const dimSrc = [...numArr[2].matchAll(/\[([^\]]*)\]/g)].map((x) => x[1]);
            const r = declareArray(type, numArr[1], dimSrc, numArr[3]?.trim());
            notes.push(r.note);
            changed.push(...r.changed);
            continue;
          }
          if (arr && type === 'char') {
            st.strings[arr[1]] = unescapeC(arr[2] ?? '');
            const declared = /\[\s*(\d+)\s*\]/.exec(p);
            charSizes[arr[1]] = declared ? Number(declared[1]) : st.strings[arr[1]].length + 1;
            if (!st.order.includes(arr[1])) st.order.push(arr[1]);
            changed.push(arr[1]);
            notes.push(`a text box ${arr[1]} holding "${st.strings[arr[1]]}"`);
            continue;
          }
          const m = /^(\w+)\s*(?:=\s*(.+))?$/.exec(p);
          if (!m) throw new Error(`I can't read "${p}"`);
          const name = m[1];
          const skey = `${st.fn ?? 'main'}.${name}`;
          if (isStatic && staticStore[skey]) {
            st.env[name] = staticStore[skey];
            if (!st.order.includes(name)) st.order.push(name);
            notes.push(`static ${name} already exists from the last call and keeps its value ${fmtVal(staticStore[skey])}. The "= …" part only ran the FIRST time`);
            changed.push(name);
            continue;
          }
          if (m[2] === undefined) {
            st.env[name] = { type, v: GARBAGE[type] };
            if (!st.garbage.includes(name)) st.garbage.push(name);
            notes.push(`${name} (${type}) with NO value yet: it holds garbage`);
          } else {
            const before = { ...st.env };
            const r = evalExpr(m[2]);
            st.env = r.env;
            const v = convert(r.value!, type);
            st.env[name] = v;
            const art = /^[aeiou]/.test(type) ? 'an' : 'a';
            const lost = fmtVal(r.value!) !== fmtVal(v) && type !== 'char' ? ` (${fmtVal(r.value!)} becomes ${fmtVal(v)} in ${art} ${type})` : '';
            notes.push(`${name} (${type}) = ${fmtVal(v)}${lost}`);
            for (const k of Object.keys(before)) {
              if (st.env[k].v !== before[k].v) {
                sideNotes.push(`${k} changed to ${fmtVal(st.env[k])}`);
                changed.push(k);
              }
            }
          }
          if (isStatic) {
            staticStore[skey] = st.env[name];
            notes[notes.length - 1] += ' (static: made only ONCE, and it keeps its value between calls)';
          }
          if (!st.order.includes(name)) st.order.push(name);
          changed.push(name);
        }
        push(
          i,
          `${notes.every((x) => /^(char )?array /.test(x)) ? (notes[0].startsWith('char') ? 'Create a' : 'Create an') : `Create ${notes.length > 1 ? 'boxes' : 'a box'}:`} ${notes.join('; ')}.${sideNotes.length ? ` While working it out, ${sideNotes.join(' and ')}.` : ''}`,
          'decl',
          changed,
        );
        return;
      }

      // ---- printf ----
      const pf = /^printf\s*\(([\s\S]*)\)\s*;$/.exec(raw);
      if (pf) {
        const args = splitArgs(pf[1]);
        const fmt = unescapeC(args.shift()!.slice(1, -1));
        const before = { ...st.env };
        const strWarn: string[] = [];
        const vals: CValue[] = args.map((a) => {
          if (/^"/.test(a)) return { type: 'string', value: unescapeC(a.slice(1, -1)) };
          if (st.strings[a] !== undefined) return { type: 'string', value: st.strings[a] };
          if (strRef(a)) {
            const r = readStr(a);
            if (!r.terminated) strWarn.push(noEnd(r.label));
            return { type: 'string', value: r.text };
          }
          const r = evalExpr(a);
          st.env = r.env;
          return toC(r.value!);
        });
        const res = formatPrintf(fmt, vals);
        out += res.output;
        const changed = Object.keys(st.env).filter((k) => before[k] && before[k].v !== st.env[k].v);
        const usedGarbage = args.map((a) => keyOf(a) ?? a).filter((a) => st.garbage.includes(a));
        const named = args.map((a) => {
          const k = /\[/.test(a) ? keyOf(a) : null;
          return k && k !== a.replace(/\s/g, '') ? `${a} (= ${k})` : a;
        });
        let note = args.length ? `Fill the blanks with ${named.join(', ')} and print "${show(res.output)}"` : `Print "${show(res.output)}"`;
        if (res.diagnostics.length) note += `. Warning: ${res.diagnostics[0].help}`;
        if (usedGarbage.length) note += `. Careful: ${usedGarbage.join(', ')} still holds garbage!`;
        if (changed.length) note += `. Also ${changed.map((c) => `${c} changed to ${fmtVal(st.env[c])}`).join(', ')}.`;
        if (strWarn.length) note += '.' + strWarn.join('');
        push(i, note, 'print', changed);
        return;
      }

      // ---- getchar(); on its own: throw away one typed character (usually a leftover Enter) ----
      if (/^getchar\s*\(\s*\)\s*;$/.test(raw)) {
        const c = buf[0];
        buf = buf.slice(1);
        push(i, c === undefined ? 'getchar waits for one character, but nothing was typed.' : `getchar reads ONE character and throws it away: ${charLit(c.charCodeAt(0))}.${c === '\n' ? ' That was the leftover Enter key, so the next fgets starts on a fresh line.' : ''}`, 'scan');
        return;
      }

      // ---- puts / putchar ----
      const ps = /^puts\s*\(([\s\S]*)\)\s*;$/.exec(raw);
      if (ps) {
        const r = readStr(ps[1]);
        out += r.text + '\n';
        push(i, `puts prints the text of ${r.label} ("${show(r.text)}") and then a newline by itself.${r.terminated ? '' : noEnd(r.label)}`, 'print');
        return;
      }
      const pc = /^putchar\s*\(([\s\S]*)\)\s*;$/.exec(raw);
      if (pc) {
        const v = evalExpr(pc[1]).value!;
        out += String.fromCharCode(v.v);
        push(i, `putchar prints ONE character: ${charLit(v.v)}.`, 'print');
        return;
      }

      // ---- fgets / gets: read a whole line, spaces included ----
      const fg = /^(fgets|gets)\s*\(([\s\S]*)\)\s*;$/.exec(raw);
      if (fg) {
        const args = splitArgs(fg[2]);
        const target = args[0];
        const r = strRef(target);
        if (!r) throw new Error(`${fg[1]} needs a char array to store the line in.`);
        if (!buf.length) {
          push(i, `${fg[1]} is waiting for a line of input, but nothing was typed.`, 'scan');
          return;
        }
        const nl = buf.indexOf('\n');
        let line = nl < 0 ? buf : buf.slice(0, nl + 1);
        let note: string;
        if (fg[1] === 'fgets') {
          const max = evalExpr(args[1] ?? String(r.size)).value!.v;
          if (line.length > max - 1) line = line.slice(0, max - 1);
          buf = buf.slice(line.length);
          const changed = writeStr(target, line);
          out += line.replace(/\n$/, '') + '\n';
          note =
            line === '\n'
              ? `fgets reads up to the Enter key, and the input starts with a leftover Enter from the previous scanf! So ${r.label} gets just "\\n" and the user never gets to type. Fix: remove the leftover with getchar() or scanf(" ") first.`
              : `fgets reads the whole line, spaces included, into ${r.label}: "${show(line)}".${line.endsWith('\n') ? ` Notice it KEEPS the Enter key as '\\n' at ${r.label}[${line.length - 1}].` : ` The line was longer than ${max - 1} letters, so fgets stopped early to protect the array.`}`;
          push(i, note, 'scan', changed);
          return;
        }
        buf = buf.slice(line.length);
        line = line.replace(/\n$/, '');
        const changed = writeStr(target, line);
        out += line + '\n';
        push(i, `gets reads the whole line into ${r.label}: "${show(line)}". (gets never checks the array size, so it is unsafe and removed from modern C. Use fgets.)`, 'scan', changed);
        return;
      }

      // ---- strcpy / strcat ----
      const sc = /^(strcpy|strcat)\s*\(([\s\S]*)\)\s*;$/.exec(raw);
      if (sc) {
        const [dst, src] = splitArgs(sc[2]);
        const from = readStr(src);
        if (sc[1] === 'strcpy') {
          const changed = writeStr(dst, from.text);
          push(i, `strcpy copies "${show(from.text)}" letter by letter into ${dst.trim()}, then adds '\\0'. (You can't write ${dst.trim()} = ${src.trim()} for arrays.)`, 'calc', changed);
        } else {
          const old = readStr(dst).text;
          const changed = writeStr(dst, old + from.text);
          push(i, `strcat joins "${show(from.text)}" onto the end of ${dst.trim()}: "${show(old)}" becomes "${show(old + from.text)}". The old '\\0' is overwritten and a new one goes at the end.`, 'calc', changed);
        }
        return;
      }

      // ---- scanf ----
      const sf = /^scanf\s*\(([\s\S]*)\)\s*;$/.exec(raw);
      if (sf) {
        const args = splitArgs(sf[1]);
        const fmt = args.shift()!.slice(1, -1);
        const specs = fmt.match(/ ?%(?:l?[dfc]|s|\[\^\\n\])/g) ?? [];
        const got: string[] = [];
        const changed: string[] = [];
        const bufBefore = buf;
        let stopped = false;
        specs.forEach((sp, k) => {
          if (stopped) return;
          const tSrc = args[k]?.replace(/^&\s*/, '');
          // text: %s reads one word, %[^\n] reads up to the Enter key
          if (/%s|%\[/.test(sp)) {
            if (!tSrc) return;
            if (sp.endsWith('s') || sp.startsWith(' ')) buf = buf.replace(/^\s+/, '');
            const m = sp.endsWith('s') ? /^\S+/.exec(buf) : /^[^\n]+/.exec(buf);
            if (!m) {
              stopped = true;
              return;
            }
            buf = buf.slice(m[0].length);
            changed.push(...writeStr(tSrc, m[0]));
            got.push(`${strRef(tSrc)!.label} = "${m[0]}"${sp.endsWith('s') && /^[ \t]/.test(buf) ? ` (%s stops at the space, so "${buf.trim().split(/\s+/)[0]}" is left waiting in the input)` : ''}`);
            return;
          }
          const target = tSrc && /\[/.test(tSrc) ? lvalueKey(pre(tSrc), st.env) : tSrc;
          const spec = (sp.replace('%lf', '%f') as ScanSpec) ?? '%d';
          const r = scanOne(spec, buf);
          if (r.status !== 'ok' || !target) return;
          buf = r.rest;
          const old = st.env[target];
          st.env[target] = convert({ type: old?.type ?? 'int', v: r.value }, old?.type ?? 'int');
          st.garbage = st.garbage.filter((g) => g !== target);
          got.push(`${target} = ${fmtVal(st.env[target])}`);
          changed.push(target);
        });
        // Echo what the user typed, like a real terminal does.
        const typed = bufBefore.slice(0, bufBefore.length - buf.length).trim();
        if (typed) out += typed + '\n';
        push(
          i,
          got.length
            ? `scanf waits. The user types ${typed}, and the value goes into the box through its address: ${got.join(', ')}.${specs.some((sp) => /%s|%\[/.test(sp)) ? " For text, scanf adds '\\0' at the end by itself. No & is needed: the array name already is the address of its first box." : ''}`
            : 'scanf is waiting for input.',
          'scan',
          changed,
        );
        return;
      }

      // ---- a call on its own line: greet(); printTable(5); ----
      const cs = /^([A-Za-z_]\w*)\s*\(([\s\S]*)\)\s*;$/.exec(raw);
      if (cs && functions[cs[1]]) {
        callFunction(cs[1], cs[2].trim() ? splitArgs(cs[2]) : [], i);
        return;
      }

      // ---- expression statement ----
      const ex = /^(.+);$/.exec(raw);
      if (ex) {
        const before = { ...st.env };
        const target = keyOf(ex[1]);
        const t = trace(pre(ex[1]), st.env);
        if (t.error) throw new Error(t.error);
        st.env = t.env;
        const changed = Object.keys(st.env).filter((k) => before[k] && before[k].v !== st.env[k].v);
        st.garbage = st.garbage.filter((g) => !changed.includes(g) && g !== target);
        // Array box look-ups are worth showing ("Look up a[2] …"); plain variable look-ups are not.
        const key = t.steps.filter((s) => s.kind !== 'paren' && (s.kind !== 'var' || /^Look up \w+\[/.test(s.note))).map((s) => s.note);
        push(i, key.slice(/\[/.test(ex[1]) ? -3 : -2).join('. Then ') || `Run ${ex[1]}`, 'calc', changed);
        return;
      }
      push(i, `(This line is not run in the simulator.)`, 'calc');
    } catch (e) {
      if (e instanceof Halt) throw e;
      push(i, `Error: ${(e as Error).message}`, 'error');
    }
  }

  // ------------------------------------------------------------------
  // Parse into blocks so if / else / switch can be followed.
  // ------------------------------------------------------------------
  const clean = lines.map((l) => stripComment(l).trim());
  const n = clean.length;

  const readParen = (t: string, from: number) => {
    const open = t.indexOf('(', from);
    let depth = 0;
    let quote = '';
    for (let k = open; k < t.length; k++) {
      const ch = t[k];
      if (quote) {
        if (ch === '\\') k++;
        else if (ch === quote) quote = '';
        continue;
      }
      if (ch === "'" || ch === '"') { quote = ch; continue; }
      if (ch === '(') depth++;
      if (ch === ')') {
        depth--;
        if (depth === 0) return { inner: t.slice(open + 1, k).trim(), rest: t.slice(k + 1).trim() };
      }
    }
    throw new Error('Missing ) in condition');
  };
  const nextLine = (i: number) => {
    let k = i;
    while (k < n && (!clean[k] || clean[k].startsWith('#'))) k++;
    return k;
  };

  // Body after "if (...)" / "else": a block, a single statement, or an inline statement.
  function parseBody(i: number, rest: string): { body: Stmt[]; next: number } {
    if (rest === '{') return parseBlockR(i + 1);
    if (rest === ';') return { body: [], next: i + 1 };
    if (rest === 'break;') return { body: [{ k: 'break', line: i }], next: i + 1 };
    if (rest === 'continue;') return { body: [{ k: 'continue', line: i }], next: i + 1 };
    if (/^return\b/.test(rest)) return { body: [retStmt(i, rest)], next: i + 1 };
    // a one-line block: { pos = i; break; }
    if (rest.startsWith('{') && rest.endsWith('}')) {
      const parts = rest
        .slice(1, -1)
        .split(/(?<=;)/)
        .map((x) => x.trim())
        .filter(Boolean);
      const body: Stmt[] = parts.map((x) => (x === 'break;' ? { k: 'break', line: i } : x === 'continue;' ? { k: 'continue', line: i } : /^return\b/.test(x) ? retStmt(i, x) : { k: 'simple', line: i, text: x }));
      return { body, next: i + 1 };
    }
    if (rest) return { body: [{ k: 'simple', line: i, text: rest }], next: i + 1 };
    const j = nextLine(i + 1);
    if (clean[j] === '{') return parseBlockR(j + 1);
    return parseOne(j);
  }
  function parseBlockR(i: number) {
    const r = parseBlock(i, false);
    return { body: r.stmts, next: r.i };
  }

  function parseIf(i: number): { body: Stmt[]; next: number } {
    const branches: IfBranch[] = [];
    const first = readParen(clean[i], clean[i].indexOf('if'));
    let b = parseBody(i, first.rest);
    branches.push({ cond: first.inner, line: i, body: b.body });
    let j = b.next;
    let elseLine: number | undefined;
    let elseBody: Stmt[] | undefined;
    for (;;) {
      j = nextLine(j);
      let t = clean[j] ?? '';
      if (/^}\s*else\b/.test(t)) t = t.replace(/^}\s*/, '');
      else if (!t.startsWith('else')) break;
      if (/^else\s+if\s*\(/.test(t)) {
        const c = readParen(t, t.indexOf('if'));
        b = parseBody(j, c.rest);
        branches.push({ cond: c.inner, line: j, body: b.body });
        j = b.next;
        continue;
      }
      elseLine = j;
      b = parseBody(j, t.replace(/^else\s*/, ''));
      elseBody = b.body;
      j = b.next;
      break;
    }
    return { body: [{ k: 'if', branches, elseLine, elseBody }], next: j };
  }

  function parseSwitch(i: number): { body: Stmt[]; next: number } {
    const h = readParen(clean[i], clean[i].indexOf('switch'));
    let j = h.rest === '{' ? i + 1 : nextLine(i + 1) + 1;
    const cases: SwitchCase[] = [];
    for (;;) {
      j = nextLine(j);
      const t = clean[j];
      if (t === undefined) break;
      if (t.startsWith('}')) {
        j++;
        break;
      }
      const m = /^(?:case\s+(.+?)|default)\s*:\s*([\s\S]*)$/.exec(t);
      if (!m) {
        j++;
        continue;
      }
      const inline: Stmt[] = [];
      if (m[2]) {
        for (const part of m[2].split(/(?<=;)\s+/)) inline.push(part.trim() === 'break;' ? { k: 'break', line: j } : { k: 'simple', line: j, text: part.trim() });
      }
      const r = parseBlock(j + 1, true);
      cases.push({ label: t.startsWith('default') ? null : m[1], line: j, body: [...inline, ...r.stmts] });
      j = r.i;
    }
    return { body: [{ k: 'switch', line: i, expr: h.inner, cases }], next: j };
  }

  function parseWhile(i: number): { body: Stmt[]; next: number } {
    const h = readParen(clean[i], clean[i].indexOf('while'));
    const b = parseBody(i, h.rest);
    return { body: [{ k: 'while', line: i, cond: h.inner, body: b.body }], next: b.next };
  }

  function parseFor(i: number): { body: Stmt[]; next: number } {
    const h = readParen(clean[i], clean[i].indexOf('for'));
    const parts = h.inner.split(';').map((x) => x.trim());
    if (parts.length !== 3) throw new Error('A for loop needs exactly two semicolons: for (start; condition; update)');
    const b = parseBody(i, h.rest);
    return { body: [{ k: 'for', line: i, init: parts[0], cond: parts[1], update: parts[2], body: b.body }], next: b.next };
  }

  function parseDo(i: number): { body: Stmt[]; next: number } {
    const rest = clean[i].replace(/^do\s*/, '');
    let r: { body: Stmt[]; next: number };
    if (rest === '{') r = parseBlockR(i + 1);
    else {
      const j = nextLine(i + 1);
      r = clean[j] === '{' ? parseBlockR(j + 1) : parseOne(j);
    }
    let j = nextLine(r.next);
    let t = clean[j] ?? '';
    if (/^}\s*while/.test(t)) t = t.replace(/^}\s*/, '');
    if (!/^while\s*\(/.test(t)) throw new Error('A do block must end with } while (condition);');
    const h = readParen(t, t.indexOf('while'));
    return { body: [{ k: 'dowhile', line: i, condLine: j, cond: h.inner, body: r.body }], next: j + 1 };
  }

  function parseOne(i: number): { body: Stmt[]; next: number } {
    const t = clean[i];
    if (/^while\s*\(/.test(t)) return parseWhile(i);
    if (/^for\s*\(/.test(t)) return parseFor(i);
    if (/^do\b/.test(t)) return parseDo(i);
    if (t === 'continue;') return { body: [{ k: 'continue', line: i }], next: i + 1 };
    if (/^if\s*\(/.test(t)) return parseIf(i);
    if (/^switch\s*\(/.test(t)) return parseSwitch(i);
    if (t === 'break;') return { body: [{ k: 'break', line: i }], next: i + 1 };
    if (/^return\b/.test(t)) return { body: [retStmt(i, t)], next: i + 1 };
    return { body: [{ k: 'simple', line: i, text: t }], next: i + 1 };
  }

  function parseBlock(i: number, inSwitch: boolean): { stmts: Stmt[]; i: number } {
    const stmts: Stmt[] = [];
    while (i < n) {
      const t = clean[i];
      if (!t || t.startsWith('#')) {
        i++;
        continue;
      }
      if (t.startsWith('}')) {
        if (inSwitch) return { stmts, i };
        return { stmts, i: t === '}' ? i + 1 : i };
      }
      if (inSwitch && /^(case\b|default\s*:)/.test(t)) return { stmts, i };
      if (/^int\s+main\s*\(/.test(t)) {
        stmts.push({ k: 'start', line: i });
        i++;
        continue;
      }
      if (t === '{') {
        const r = parseBlock(i + 1, false);
        stmts.push(...r.stmts);
        i = r.i;
        continue;
      }
      const r = parseOne(i);
      stmts.push(...r.body);
      i = r.next;
    }
    return { stmts, i };
  }

  // ------------------------------------------------------------------
  // Run the parsed program.
  // ------------------------------------------------------------------
  const linesOf = (stmts: Stmt[] | undefined): number[] =>
    (stmts ?? []).flatMap((s) =>
      s.k === 'if'
        ? [...s.branches.flatMap((b) => [b.line, ...linesOf(b.body)]), ...(s.elseLine !== undefined ? [s.elseLine, ...linesOf(s.elseBody)] : [])]
        : s.k === 'switch'
          ? [s.line, ...s.cases.flatMap((c) => [c.line, ...linesOf(c.body)])]
          : s.k === 'while' || s.k === 'for'
            ? [s.line, ...linesOf(s.body)]
            : s.k === 'dowhile'
              ? [s.line, ...linesOf(s.body), s.condLine]
              : [s.line],
    );

  const checkText = (cond: string) => {
    const before = { ...st.env };
    const t = trace(pre(cond), st.env, { substituteFirst: true });
    if (t.error || !t.value) throw new Error(t.error ?? `Cannot check ${cond}`);
    st.env = t.env;
    const changed = Object.keys(st.env).filter((k) => before[k] && before[k].v !== st.env[k].v);
    const chain = [cond, ...t.steps.map((x) => x.after)].filter((x, k, a) => k === 0 || x !== a[k - 1]);
    return { yes: t.value.v !== 0, chain: chain.join('  →  '), changed };
  };

  type Signal = 'break' | 'continue' | 'end' | 'return' | undefined;

  const tooLong = (line: number) => {
    if (steps.length < MAX_STEPS) return false;
    push(line, 'Stopped: the program ran for too long. This looks like an INFINITE LOOP: the condition never becomes false.', 'error');
    return true;
  };

  // Runs one loop round's condition check and records it for trace tables.
  const loopCheck = (line: number, cond: string, iter: number, what: string) => {
    curLine = line;
    if (!cond) {
      push(line, `Round ${iter}: there is no condition, so it counts as TRUE.`, 'check', [], { line, iter, yes: true, chain: '(empty) → 1' });
      return true;
    }
    const c = checkText(cond);
    push(
      line,
      c.yes
        ? `Round ${iter}: check ${c.chain}. TRUE, so the ${what} body runs${iter === 1 ? '' : ' again'}.`
        : `Check ${c.chain}. FALSE, so the ${what} stops${iter === 1 ? ' before running even once' : ` after ${iter - 1} round${iter - 1 === 1 ? '' : 's'}`}. The program continues after the loop.`,
      'check',
      c.changed,
      { line, iter, yes: c.yes, chain: c.chain },
    );
    return c.yes;
  };

  const runBody = (body: Stmt[]): Signal => {
    linesOf(body).forEach((l) => skipped.delete(l)); // a new round: nothing in the body is skipped yet
    return exec(body);
  };

  function execLoop(s: Extract<Stmt, { k: 'while' | 'for' | 'dowhile' }>): Signal {
    const frame = { line: s.line, iter: 0 };
    rounds.push(frame);
    const what = s.k === 'for' ? 'for loop' : s.k === 'while' ? 'while loop' : 'do-while loop';
    try {
      if (s.k === 'for' && s.init) {
        execSimple(s.line, /^(int|float|double|char)\b/.test(s.init) ? s.init + ';' : s.init + ';');
        const last = steps[steps.length - 1];
        if (last) last.note = `Loop setup, done ONCE at the start: ${last.note}`;
      }
      for (;;) {
        if (tooLong(s.line)) return 'end';
        frame.iter++;
        if (s.k === 'dowhile') {
          if (frame.iter === 1) push(s.line, 'do: run the body FIRST, without checking anything. The condition is checked at the end.', 'jump');
        } else if (!loopCheck(s.line, s.cond, frame.iter, what)) {
          if (frame.iter === 1) linesOf(s.body).forEach((l) => skipped.add(l));
          frame.iter--;
          break;
        }
        const r = runBody(s.body);
        if (r === 'end' || r === 'return') return r;
        if (r === 'break') {
          const last = steps[steps.length - 1];
          if (last) last.note = `break: the ${what} stops right now, in round ${frame.iter}. The program jumps to the line after the loop.`;
          break;
        }
        if (r === 'continue') {
          const last = steps[steps.length - 1];
          if (last) last.note = `continue: skip the rest of round ${frame.iter} and go straight to the ${s.k === 'for' ? 'update' : 'condition check'}.`;
        }
        if (s.k === 'for' && s.update) {
          const before = { ...st.env };
          curLine = s.line;
          for (const u of splitArgs(s.update)) {
            const t = trace(pre(u), st.env);
            if (t.error) throw new Error(t.error);
            st.env = t.env;
          }
          const changed = Object.keys(st.env).filter((k) => before[k] && before[k].v !== st.env[k].v);
          push(s.line, `Update, at the end of round ${frame.iter}: ${s.update}  →  ${changed.map((k) => `${k} becomes ${fmtVal(st.env[k])}`).join(', ') || 'no change'}. Then check the condition again.`, 'calc', changed);
        }
        if (s.k === 'dowhile') {
          if (tooLong(s.condLine)) return 'end';
          curLine = s.condLine;
          const c = checkText(s.cond);
          push(
            s.condLine,
            c.yes
              ? `End of round ${frame.iter}: check ${c.chain}. TRUE, so go back up and run the body again.`
              : `End of round ${frame.iter}: check ${c.chain}. FALSE, so the do-while stops. (The body already ran ${frame.iter} time${frame.iter === 1 ? '' : 's'}.)`,
            'check',
            c.changed,
            { line: s.condLine, iter: frame.iter, yes: c.yes, chain: c.chain },
          );
          if (!c.yes) break;
        }
      }
      return undefined;
    } finally {
      rounds.pop();
    }
  }

  function exec(stmts: Stmt[]): Signal {
    for (const s of stmts) {
      if (s.k === 'while' || s.k === 'for' || s.k === 'dowhile') {
        const r = execLoop(s);
        if (r === 'end' || r === 'return') return r;
        continue;
      }
      if (s.k === 'continue') {
        push(s.line, 'continue: jump to the next round of the loop.', 'jump');
        return 'continue';
      }
      if (s.k === 'start') {
        push(s.line, 'The program starts running here, at main(). Lines run from top to bottom.', 'start');
        continue;
      }
      if (s.k === 'end') {
        if (!st.frames?.length) {
          push(s.line, 'return 0 ends the program. Its memory is cleared.', 'end');
          return 'end';
        }
        curLine = s.line;
        const f = functions[st.fn!];
        const caller = st.frames[st.frames.length - 1].fn;
        if (s.expr && f.ret !== 'void') {
          // run any calls first, then show the numbers: return n * fact(n - 1)  →  2 * 1  →  2
          const sub = pre(s.expr);
          const t = trace(sub, st.env, { substituteFirst: true });
          if (t.error) throw new Error(t.error);
          st.env = t.env;
          const v = convert(t.value!, f.ret);
          retVal = v;
          const shown = t.steps.length > 1 ? `  →  ${t.steps[0].after}` : '';
          push(s.line, `return ${s.expr}${shown}  →  ${fmtVal(v)}. ${st.fn}() stops right here and sends ${fmtVal(v)} back to ${caller}.`, 'jump');
        } else {
          retVal = undefined;
          push(s.line, `return: ${st.fn}() stops right here and goes back to ${caller}.`, 'jump');
        }
        return 'return';
      }
      if (s.k === 'break') {
        push(s.line, 'break: jump out right now.', 'jump');
        return 'break';
      }
      if (s.k === 'simple') {
        if (tooLong(s.line)) return 'end';
        execSimple(s.line, s.text);
        if (steps[steps.length - 1]?.kind === 'error') return 'end';
        continue;
      }
      if (s.k === 'if') {
        let taken = -1;
        for (let b = 0; b < s.branches.length; b++) {
          const br = s.branches[b];
          curLine = br.line;
          const c = checkText(br.cond);
          const label = b === 0 ? 'if' : 'else if';
          if (c.yes) {
            taken = b;
            push(br.line, `Check the ${label} condition: ${c.chain}. It is TRUE, so the code inside this ${label} runs.`, 'check', c.changed);
            break;
          }
          linesOf(br.body).forEach((l) => skipped.add(l));
          push(
            br.line,
            `Check the ${label} condition: ${c.chain}. It is FALSE, so its block is skipped${b < s.branches.length - 1 ? ' and the next condition is checked' : s.elseBody ? ' and the else block will run' : ''}.`,
            'check',
            c.changed,
          );
        }
        if (taken >= 0 && s.branches[taken].body.length === 0) {
          push(s.branches[taken].line, 'Careful: there is a ; right after the if ( ). That empty statement is the whole if body, so the if controls NOTHING. The next line always runs.', 'jump');
          continue;
        }
        if (taken >= 0) {
          s.branches.forEach((br, b) => {
            if (b > taken) [br.line, ...linesOf(br.body)].forEach((l) => skipped.add(l));
          });
          if (s.elseLine !== undefined) [s.elseLine, ...linesOf(s.elseBody)].forEach((l) => skipped.add(l));
          const r = exec(s.branches[taken].body);
          if (r) return r;
        } else if (s.elseBody) {
          push(s.elseLine!, 'All the conditions above were false, so the else block runs.', 'jump');
          const r = exec(s.elseBody);
          if (r) return r;
        } else if (s.branches.length === 1 && s.branches[0].body.length === 0) {
          push(s.branches[0].line, 'Careful: there is a ; right after the if ( ). The if controls nothing, so the next line runs anyway, even though the condition was false!', 'jump');
        } else {
          const last = steps[steps.length - 1];
          if (last) last.note += ' There is no else, so nothing inside runs.';
        }
        continue;
      }
      if (s.k === 'switch') {
        curLine = s.line;
        const v = evalExpr(s.expr).value!;
        let begin = s.cases.findIndex((c) => c.label !== null && evalExpr(c.label).value!.v === v.v);
        const why =
          begin >= 0
            ? `jumps straight to case ${s.cases[begin].label}`
            : s.cases.some((c) => c.label === null)
              ? 'no case matches, so it jumps to default'
              : 'no case matches and there is no default, so nothing runs';
        if (begin < 0) begin = s.cases.findIndex((c) => c.label === null);
        s.cases.forEach((c, k) => {
          if (begin < 0 || k < begin) [c.line, ...linesOf(c.body)].forEach((l) => skipped.add(l));
        });
        push(s.line, `switch looks at ${s.expr} = ${fmtVal(v)} and ${why}.`, 'jump');
        if (begin >= 0) {
          let k = begin;
          for (; k < s.cases.length; k++) {
            if (k > begin) push(s.cases[k].line, `No break before ${s.cases[k].label === null ? 'default' : `case ${s.cases[k].label}`}, so the code falls through and keeps running!`, 'jump');
            const r = exec(s.cases[k].body);
            if (r === 'break') {
              k++;
              break;
            }
            if (r === 'end' || r === 'continue' || r === 'return') return r;
          }
          for (; k < s.cases.length; k++) [s.cases[k].line, ...linesOf(s.cases[k].body)].forEach((l) => skipped.add(l));
        }
        continue;
      }
    }
    return undefined;
  }

  try {
    // The top level of the file: functions, prototypes, global variables, and main.
    const globalStmts: Stmt[] = [];
    let mainLine = -1;
    let mainBody: Stmt[] = [];
    let i = 0;
    while (i < n) {
      const t = clean[i];
      if (!t || t.startsWith('#')) {
        i++;
        continue;
      }
      const f1 = FN1_RE.exec(t);
      if (f1) {
        const body = parseBody(i, f1[4]).body;
        if (f1[2] === 'main') {
          mainLine = i;
          mainBody = body;
        } else functions[f1[2]] = { name: f1[2], ret: f1[1] as FuncDef['ret'], params: parseParams(f1[3]), line: i, endLine: i, body };
        i++;
        continue;
      }
      const fm = FN_RE.exec(t);
      if (fm) {
        let j = i;
        if (!fm[4]) {
          j = nextLine(i + 1);
          if (clean[j] !== '{') throw new Error(`The function ${fm[2]}() needs a body in { }.`);
        }
        const r = parseBlock(j + 1, false);
        if (fm[2] === 'main') {
          mainLine = i;
          mainBody = r.stmts;
        } else functions[fm[2]] = { name: fm[2], ret: fm[1] as FuncDef['ret'], params: parseParams(fm[3]), line: i, endLine: r.i - 1, body: r.stmts };
        i = r.i;
        continue;
      }
      if (PROTO_RE.test(t)) {
        i++;
        continue;
      }
      const r = parseOne(i);
      globalStmts.push(...r.body);
      i = r.next;
    }
    const hasFns = Object.keys(functions).length > 0;
    st.showStack = hasFns || globalStmts.length > 0;
    if (globalStmts.length) {
      const from = steps.length;
      st.label = 'global';
      exec(globalStmts);
      for (let k = from; k < steps.length; k++) if (steps[k].kind !== 'error') steps[k].note = `Global variable, declared outside every function, so EVERY function can use it. ${steps[k].note}`;
      globalNames = [...st.order];
    }
    if (mainLine < 0) throw new Error('There is no main() function. Every C program starts running at main().');
    st.order = [];
    st.globals = globalNames;
    st.fn = 'main';
    st.label = 'main()';
    st.frames = [];
    push(
      mainLine,
      `The program starts running here, at main(). Lines run from top to bottom.${hasFns ? ' The functions written above main do NOT run by themselves: they only run when they are called.' : ''}`,
      'start',
    );
    exec(mainBody);
  } catch (e) {
    if (!(e instanceof Halt)) push(steps.length ? steps[steps.length - 1].line : 0, `Error: ${(e as Error).message}`, 'error');
  }
  return steps;
}
