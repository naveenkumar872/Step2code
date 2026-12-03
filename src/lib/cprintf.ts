/**
 * A small, faithful model of C's printf for teaching.
 * It evaluates one printf(...) call against a set of declared variables,
 * produces the output and gcc-style warnings for type mismatches.
 */

export type CType = 'int' | 'long' | 'float' | 'double' | 'char' | 'string';

export interface CValue {
  type: CType;
  value: number | string;
}

export interface Diagnostic {
  kind: 'warning' | 'error';
  message: string;
  help: string;
}

export interface PrintfResult {
  output: string;
  diagnostics: Diagnostic[];
}

const SPEC = /%([-+ 0#]*)(\d+)?(?:\.(\d+))?(hh|h|ll|l|L)?([diufFeEgGxXocs%])/g;

/** Converts C escape sequences inside a string literal. */
export function unescapeC(s: string): string {
  return s.replace(/\\(.)/g, (_, c: string) => ({ n: '\n', t: '\t', '\\': '\\', '"': '"', "'": "'", '0': '', a: '', r: '' })[c] ?? c);
}

// ---------- Expression evaluation (enough for teaching) ----------

type Token = { kind: 'num' | 'char' | 'str' | 'id' | 'op' | 'paren'; text: string };

function tokenize(expr: string): Token[] {
  const tokens: Token[] = [];
  const re = /\s*(?:(\d+\.\d*|\.\d+|\d+)([fFlL]?)|('(?:\\.|[^'])')|("(?:\\.|[^"])*")|([A-Za-z_]\w*)|([-+*/%])|([()]))/y;
  let pos = 0;
  while (pos < expr.length) {
    if (/^\s*$/.test(expr.slice(pos))) break;
    re.lastIndex = pos;
    const m = re.exec(expr);
    if (!m) throw new Error(`I don't understand "${expr.slice(pos).trim()}"`);
    if (m[1] !== undefined) tokens.push({ kind: 'num', text: m[1] + (m[2] ?? '') });
    else if (m[3]) tokens.push({ kind: 'char', text: m[3] });
    else if (m[4]) tokens.push({ kind: 'str', text: m[4] });
    else if (m[5]) tokens.push({ kind: 'id', text: m[5] });
    else if (m[6]) tokens.push({ kind: 'op', text: m[6] });
    else tokens.push({ kind: 'paren', text: m[7] });
    pos = re.lastIndex;
  }
  return tokens;
}

const isFloating = (t: CType) => t === 'float' || t === 'double';

function arith(a: CValue, op: string, b: CValue): CValue {
  if (a.type === 'string' || b.type === 'string') throw new Error('You cannot do maths with text (strings) in C.');
  const x = a.value as number;
  const y = b.value as number;
  const floating = isFloating(a.type) || isFloating(b.type);
  const type: CType = floating ? 'double' : a.type === 'long' || b.type === 'long' ? 'long' : 'int';
  if ((op === '/' || op === '%') && y === 0 && !floating) throw new Error('Division by zero. The program would crash here.');
  if (op === '%' && floating) throw new Error("The % operator only works with whole numbers (int), not float or double.");
  let v: number;
  switch (op) {
    case '+': v = x + y; break;
    case '-': v = x - y; break;
    case '*': v = x * y; break;
    case '/': v = floating ? x / y : Math.trunc(x / y); break;
    default: v = x % y;
  }
  if (type === 'int') v = v | 0; // 32-bit wrap-around, like real int overflow
  return { type, value: v };
}

export function evaluate(expr: string, vars: Record<string, CValue>): CValue {
  const tokens = tokenize(expr);
  let i = 0;
  const peek = () => tokens[i];

  const primary = (): CValue => {
    const t = tokens[i++];
    if (!t) throw new Error('Something is missing in the expression.');
    if (t.kind === 'paren' && t.text === '(') {
      const v = additive();
      if (tokens[i++]?.text !== ')') throw new Error('Missing closing bracket ).');
      return v;
    }
    if (t.kind === 'op' && t.text === '-') {
      const v = primary();
      return { ...v, value: -(v.value as number) };
    }
    if (t.kind === 'num') {
      const isFloat = /[.]/.test(t.text) || /[fF]$/.test(t.text);
      const num = parseFloat(t.text);
      if (/[fF]$/.test(t.text)) return { type: 'float', value: Math.fround(num) };
      return isFloat ? { type: 'double', value: num } : { type: /[lL]$/.test(t.text) ? 'long' : 'int', value: num };
    }
    if (t.kind === 'char') return { type: 'char', value: unescapeC(t.text.slice(1, -1)).charCodeAt(0) };
    if (t.kind === 'str') return { type: 'string', value: unescapeC(t.text.slice(1, -1)) };
    if (t.kind === 'id') {
      const v = vars[t.text];
      if (!v) throw new Error(`'${t.text}' undeclared. You must declare a variable before using it.`);
      return v;
    }
    throw new Error(`Unexpected "${t.text}".`);
  };
  const multiplicative = (): CValue => {
    let v = primary();
    while (peek()?.kind === 'op' && '*/%'.includes(peek().text)) {
      const op = tokens[i++].text;
      v = arith(v, op, primary());
    }
    return v;
  };
  const additive = (): CValue => {
    let v = multiplicative();
    while (peek()?.kind === 'op' && '+-'.includes(peek().text)) {
      const op = tokens[i++].text;
      v = arith(v, op, multiplicative());
    }
    return v;
  };
  const result = additive();
  if (i < tokens.length) throw new Error(`Unexpected "${tokens[i].text}". Did you forget a comma?`);
  // char arithmetic is promoted to int, a lone char stays a char
  return result;
}

// ---------- Formatting ----------

const TYPE_NAME: Record<CType, string> = { int: 'int', long: 'long int', float: 'double', double: 'double', char: 'int', string: 'char *' };

function garbage(seed: number) {
  // Deterministic "random-looking" value so the lesson is repeatable.
  let h = 2166136261 ^ Math.floor(seed * 1000);
  h = Math.imul(h ^ (h >>> 13), 16777619);
  return Math.abs(h % 2000000000);
}

function pad(s: string, width: number | undefined, flags: string, numeric: boolean) {
  if (!width || s.length >= width) return s;
  if (flags.includes('-')) return s.padEnd(width, ' ');
  if (flags.includes('0') && numeric) {
    const sign = /^[-+ ]/.test(s) ? s[0] : '';
    return sign + s.slice(sign.length).padStart(width - sign.length, '0');
  }
  return s.padStart(width, ' ');
}

function cExp(x: number, prec: number, upper: boolean) {
  const s = x.toExponential(prec).replace(/e([+-])(\d)$/, 'e$10$2');
  return upper ? s.toUpperCase() : s;
}

function cGeneral(x: number, prec: number) {
  const p = prec === 0 ? 1 : prec;
  if (x === 0) return '0';
  const exp = Math.floor(Math.log10(Math.abs(x)));
  if (exp < -4 || exp >= p) return cExp(x, p - 1, false).replace(/\.?0+e/, 'e');
  return String(Number(x.toPrecision(p)));
}

export function formatPrintf(format: string, args: CValue[]): PrintfResult {
  const diagnostics: Diagnostic[] = [];
  let argIndex = 0;
  const output = format.replace(SPEC, (whole, flags: string, w: string | undefined, p: string | undefined, len: string | undefined, conv: string) => {
    if (conv === '%') return '%';
    const width = w ? Number(w) : undefined;
    const prec = p !== undefined ? Number(p) : undefined;
    const argNo = argIndex + 2; // argument 1 is the format string
    const arg = args[argIndex++];
    if (!arg) {
      diagnostics.push({
        kind: 'warning',
        message: `format '${whole}' expects a matching argument, but there are not enough arguments`,
        help: `Every format specifier needs one value after the comma. ${whole} has nothing to print, so C prints garbage from memory.`,
      });
      return pad(String(garbage(argIndex)), width, flags, true);
    }
    const mismatch = (expected: string) => {
      diagnostics.push({
        kind: 'warning',
        message: `format '${whole}' expects argument of type '${expected}', but argument ${argNo} has type '${TYPE_NAME[arg.type]}'`,
        help: `${whole} is for ${expected === 'double' ? 'float/double' : expected} values, but you gave it a ${arg.type}. C does not convert it for you, so the output is wrong or garbage.`,
      });
    };

    switch (conv) {
      case 'd':
      case 'i':
      case 'u': {
        if (arg.type === 'string') {
          mismatch(len === 'l' ? 'long int' : 'int');
          return pad(String(garbage(argIndex + 7)), width, flags, true);
        }
        if (isFloating(arg.type)) {
          mismatch(len === 'l' ? 'long int' : 'int');
          return pad(String(garbage(arg.value as number)), width, flags, true);
        }
        if (arg.type === 'long' && !len) mismatch('int');
        if ((len === 'l' || len === 'll') && arg.type !== 'long') mismatch('long int');
        let n = arg.value as number;
        if (conv === 'u' && n < 0) n = n >>> 0;
        let s = String(n);
        if (prec !== undefined) s = (n < 0 ? '-' : '') + String(Math.abs(n)).padStart(prec, '0');
        if (n >= 0 && flags.includes('+')) s = '+' + s;
        else if (n >= 0 && flags.includes(' ')) s = ' ' + s;
        return pad(s, width, flags, true);
      }
      case 'f':
      case 'F':
      case 'e':
      case 'E':
      case 'g':
      case 'G': {
        if (!isFloating(arg.type)) {
          mismatch('double');
          return pad((0).toFixed(prec ?? 6), width, flags, true);
        }
        const x = arg.value as number;
        let s = conv === 'e' || conv === 'E' ? cExp(x, prec ?? 6, conv === 'E') : conv === 'g' || conv === 'G' ? cGeneral(x, prec ?? 6) : x.toFixed(prec ?? 6);
        if (x >= 0 && flags.includes('+')) s = '+' + s;
        return pad(s, width, flags, true);
      }
      case 'x':
      case 'X':
      case 'o': {
        if (arg.type === 'string' || isFloating(arg.type)) {
          mismatch('unsigned int');
          return pad('?', width, flags, false);
        }
        const n = (arg.value as number) >>> 0;
        let s = n.toString(conv === 'o' ? 8 : 16);
        if (conv === 'X') s = s.toUpperCase();
        if (flags.includes('#') && n !== 0) s = (conv === 'o' ? '0' : conv === 'x' ? '0x' : '0X') + s;
        return pad(s, width, flags, true);
      }
      case 'c': {
        if (arg.type === 'string' || isFloating(arg.type)) {
          mismatch('int');
          return pad('?', width, flags, false);
        }
        return pad(String.fromCharCode(arg.value as number), width, flags, false);
      }
      case 's': {
        if (arg.type !== 'string') {
          diagnostics.push({
            kind: 'error',
            message: `format '%s' expects argument of type 'char *', but argument ${argNo} has type '${TYPE_NAME[arg.type]}'`,
            help: '%s is only for strings (text in double quotes or a char array). Giving it a number usually crashes the program with "Segmentation fault".',
          });
          return '(crash)';
        }
        let s = arg.value as string;
        if (prec !== undefined) s = s.slice(0, prec);
        return pad(s, width, flags, false);
      }
    }
    return whole;
  });

  if (argIndex < args.length) {
    diagnostics.push({
      kind: 'warning',
      message: 'too many arguments for format',
      help: `You passed ${args.length} value(s) but the format string only has ${argIndex} specifier(s). The extra values are ignored.`,
    });
  }
  return { output, diagnostics };
}

/** Splits a printf/scanf argument list on top-level commas. */
export function splitArgs(s: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let quote: string | null = null;
  let cur = '';
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (quote) {
      cur += ch;
      if (ch === '\\') cur += s[++i] ?? '';
      else if (ch === quote) quote = null;
      continue;
    }
    if (ch === '"' || ch === "'") quote = ch;
    if (ch === '(' || ch === '{' || ch === '[') depth++;
    if (ch === ')' || ch === '}' || ch === ']') depth--;
    if (ch === ',' && depth === 0) {
      parts.push(cur.trim());
      cur = '';
    } else cur += ch;
  }
  if (cur.trim()) parts.push(cur.trim());
  return parts;
}

/** Runs a single line like: printf("Age: %d\n", age); */
export function runPrintfLine(line: string, vars: Record<string, CValue>): PrintfResult {
  const trimmed = line.trim();
  const err = (message: string, help: string): PrintfResult => ({ output: '', diagnostics: [{ kind: 'error', message, help }] });
  if (!trimmed) return { output: '', diagnostics: [] };
  const m = trimmed.match(/^(\w+)\s*\(([\s\S]*)\)\s*(;?)\s*$/);
  if (!m) return err("expected ';' or ')'", 'A printf call looks like: printf("text", values); Check the brackets and the semicolon at the end.');
  const [, fn, inner, semi] = m;
  if (fn !== 'printf') {
    return err(
      `implicit declaration of function '${fn}'`,
      fn.toLowerCase().startsWith('print') ? `C has no function called ${fn}. Did you mean printf? Spelling matters in C.` : `C does not know a function called ${fn}. Use printf to print.`,
    );
  }
  if (!semi) return err("expected ';' before '}' token", 'Every statement in C must end with a semicolon ( ; ). Add it after the closing bracket.');
  const args = splitArgs(inner);
  const fmt = args.shift();
  if (!fmt || !/^"(?:[^"\\]|\\.)*"$/.test(fmt)) {
    return err('missing format string', 'The first thing inside printf( ) must be text in double quotes, for example "Hello\\n".');
  }
  let values: CValue[];
  try {
    values = args.map((a) => evaluate(a, vars));
  } catch (e) {
    return err(e instanceof Error ? e.message : String(e), 'Check the values after the format string. Each one is separated by a comma.');
  }
  return formatPrintf(unescapeC(fmt.slice(1, -1)), values);
}
