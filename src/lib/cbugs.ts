import { fmtVal } from './cexpr';
import { runProgram, type ProgStep } from './cprog';

/**
 * Debugging helpers for the Bug Hunt:
 * a small "compiler" that reports gcc-style errors and warnings, a run that respects them,
 * fixes applied to single lines, strict test checks, and the "first wrong value" comparison.
 */

export interface CMsg {
  /** 0-based line index. */
  line: number;
  col: number;
  level: 'error' | 'warning';
  text: string;
  /** The same message in plain English. */
  plain: string;
  /** The program would crash when it reaches this line (e.g. scanf without &). */
  crash?: string;
  /** How the program really behaves: run it with this line changed (e.g. comparing two array addresses is always false). */
  rewrite?: { from: string; to: string };
}

const KEYWORDS = new Set(
  'int float double char long short unsigned signed void const static return if else for while do switch case default break continue struct typedef sizeof include define enum union goto extern register auto'.split(' '),
);
const LIB_FUNCS = new Set(
  'printf scanf puts gets fgets putchar getchar strlen strcpy strncpy strcat strcmp strrev toupper tolower isdigit isalpha isupper islower isspace isalnum sqrt pow abs fabs ceil floor round malloc calloc realloc free exit rand srand time main'.split(' '),
);
const KNOWN = new Set('NULL EOF true false INT_MAX INT_MIN RAND_MAX stdin stdout stderr bool'.split(' '));
const TYPES = /^(?:const\s+|unsigned\s+|signed\s+|static\s+)*(int|float|double|char|long|short)\b/;

/** The line with string and char literals blanked out and // comments removed (same length up to the comment). */
export function blank(line: string): string {
  let out = '';
  let q: string | null = null;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (q) {
      if (c === '\\') {
        out += '  ';
        i++;
        continue;
      }
      if (c === q) {
        q = null;
        out += c;
      } else out += ' ';
      continue;
    }
    if (c === '"' || c === "'") {
      q = c;
      out += c;
      continue;
    }
    if (c === '/' && line[i + 1] === '/') break;
    out += c;
  }
  return out;
}

/** Splits "a, b[5] = {1, 2}, c = 3" at top-level commas. */
function splitTop(s: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let cur = '';
  for (const c of s) {
    if ('([{'.includes(c)) depth++;
    if (')]}'.includes(c)) depth--;
    if (c === ',' && depth === 0) {
      parts.push(cur);
      cur = '';
    } else cur += c;
  }
  if (cur.trim()) parts.push(cur);
  return parts;
}

interface Decl {
  name: string;
  type: string;
  array: boolean;
  init: boolean;
  line: number;
}

function declsOf(t: string, line: number): Decl[] {
  // for (int i = 0; ...)
  const f = /^for\s*\(\s*(.*?);/.exec(t);
  if (f) t = f[1];
  const m = TYPES.exec(t) ?? /^(?:static\s+)?(void)\b/.exec(t);
  if (!m) return [];
  let rest = t.slice(m[0].length).replace(/;\s*$/, '');
  if (m[1] === 'void' && !/^\s*\w+\s*\(/.test(rest)) return [];
  // function header: int sum(int a, int b) {
  const fn = /^\s*\**\s*(\w+)\s*\(([^)]*)\)\s*\{?\s*$/.exec(rest);
  if (fn) {
    const ds: Decl[] = [{ name: fn[1], type: m[1], array: false, init: true, line }];
    for (const p of fn[2].split(',')) {
      const pm = /(\w+)\s*(\[\s*\w*\s*\])?\s*$/.exec(p.trim());
      if (pm && !/^void$/.test(p.trim())) ds.push({ name: pm[1], type: p.trim().split(/\s+/)[0], array: !!pm[2] || p.includes('*'), init: true, line });
    }
    return ds;
  }
  rest = rest.replace(/^\s*(int|long)\b/, ''); // long int, short int
  return splitTop(rest)
    .map((p) => /^\s*(\**)\s*([A-Za-z_]\w*)\s*((?:\[[^\]]*\]\s*)*)(=.*)?$/.exec(p))
    .filter((x): x is RegExpExecArray => !!x)
    .map((x) => ({ name: x[2], type: x[1] ? 'pointer' : m[1], array: !!x[3], init: !!x[4], line }));
}

const isHeader = (t: string) =>
  /^(if|for|while|switch)\s*\(.*\)$/.test(t) || /^(\}\s*)?else(\s+if\s*\(.*\))?$/.test(t) || /^do$/.test(t) || /^(case\b.*|default\s*):$/.test(t);
const isFnHeader = (t: string) => TYPES.test(t.replace(/^void\b/, 'int')) && /\)$/.test(t) && !/=/.test(t);

/** Checks a program the way gcc -Wall would, for the mistakes first-year students make. */
export function compileCheck(lines: string[]): CMsg[] {
  const msgs: CMsg[] = [];
  const code = lines.map(blank);
  const nextWord = (k: number) => {
    for (let j = k + 1; j < code.length; j++) {
      const w = code[j].trim();
      if (w) return /^[A-Za-z_]\w*|^./.exec(w)![0];
    }
    return 'end of file';
  };
  const colEnd = (k: number) => lines[k].replace(/\s+$/, '').length + 1;
  const colOf = (k: number, s: string) => Math.max(1, lines[k].indexOf(s) + 1);

  // --- strings that never end
  lines.forEach((l, k) => {
    const b = blank(l);
    const quotes = (b.match(/"/g) ?? []).length;
    if (quotes % 2 === 1)
      msgs.push({
        line: k,
        col: colOf(k, '"'),
        level: 'error',
        text: 'missing terminating " character',
        plain: 'A piece of text starts with " but never ends. Every "…" needs a closing quote on the same line.',
      });
  });
  if (msgs.length) return msgs;

  // --- brackets
  let depth = 0;
  let lastOpen = -1;
  const openers: number[] = [];
  for (let k = 0; k < code.length; k++) {
    const t = code[k];
    const open = (t.match(/\(/g) ?? []).length;
    const close = (t.match(/\)/g) ?? []).length;
    if (open !== close && !/^\s*#/.test(t)) {
      const missing = open > close ? ')' : '(';
      const after = t.lastIndexOf('{') >= 0 && open > close ? "before '{' token" : open > close ? `before ';' token` : "before ')' token";
      msgs.push({
        line: k,
        col: open > close ? Math.max(1, (t.lastIndexOf('{') >= 0 ? t.lastIndexOf('{') : t.replace(/\s+$/, '').length) + 1) : colOf(k, ')'),
        level: 'error',
        text: open > close ? `expected ')' ${after}` : `expected ';' before ')' token`,
        plain: open > close ? `This line opens ${open} bracket${open === 1 ? '' : 's'} ( but closes only ${close}. A ) is missing.` : `This line has an extra ) with no ( to match it. A ${missing} is missing or a ) is extra.`,
      });
      return msgs;
    }
    for (const c of t) {
      if (c === '{') {
        depth++;
        openers.push(k);
        lastOpen = k;
      }
      if (c === '}') {
        depth--;
        openers.pop();
        if (depth < 0) {
          msgs.push({ line: k, col: colOf(k, '}'), level: 'error', text: "expected identifier or '(' before '}' token", plain: 'There is an extra } here. Every } must close a { that was opened before it.' });
          return msgs;
        }
      }
    }
  }
  if (depth > 0) {
    let last = code.length - 1;
    while (last > 0 && !code[last].trim()) last--;
    msgs.push({
      line: last,
      col: colEnd(last),
      level: 'error',
      text: 'expected declaration or statement at end of input',
      plain: `A { was opened but never closed, so the compiler reached the END of the file still waiting for }. The message points at the last line, but the real mistake is earlier: look for an if, loop or function that is missing its } (the newest unclosed { is on line ${(openers[openers.length - 1] ?? lastOpen) + 1}).`,
    });
    return msgs;
  }

  // --- missing semicolons
  for (let k = 0; k < code.length; k++) {
    const t = code[k].trim();
    if (!t || t.startsWith('#') || /[;{}:,]$/.test(t) || isHeader(t) || isFnHeader(t)) continue;
    if (/^\}\s*while\s*\(.*\)$/.test(t)) {
      msgs.push({ line: k, col: colEnd(k), level: 'error', text: "expected ';' before '}' token", plain: 'A do-while ends with ; after the condition: } while (…);' });
      continue;
    }
    const w = nextWord(k);
    msgs.push({
      line: k,
      col: colEnd(k),
      level: 'error',
      text: `expected ';' before '${w}'`,
      plain: `Line ${k + 1} is missing its ; at the end. The compiler only noticed when it reached the next word ('${w}'), so the message mentions '${w}', but the fix is on line ${k + 1}. (Turbo C reports it on the NEXT line: "Statement missing ;".)`,
    });
  }
  if (msgs.length) return msgs;

  // --- declarations
  const decls: Decl[] = [];
  const defined = new Set<string>();
  code.forEach((l, k) => {
    const t = l.trim();
    const d = /^#define\s+(\w+)/.exec(t);
    if (d) defined.add(d[1]);
    if (/^for\s*\(/.test(t)) decls.push(...declsOf(t, k));
    else for (const piece of t.split(/;\s*(?=\S)/)) decls.push(...declsOf(piece.trim(), k));
    const st = /^struct\s+(\w+)/.exec(t);
    if (st) defined.add(st[1]);
  });
  const declared = new Set([...decls.map((d) => d.name), ...defined]);
  const typeOf = (n: string) => decls.find((d) => d.name === n);

  // --- undeclared names and unknown functions
  for (let k = 0; k < code.length; k++) {
    const t = code[k];
    if (/^\s*#/.test(t)) continue;
    for (const m of t.matchAll(/[A-Za-z_]\w*/g)) {
      const name = m[0];
      const before = t.slice(0, m.index).trimEnd();
      if (before.endsWith('.') || before.endsWith('->') || /\bstruct$/.test(before) || /^\d/.test(name)) continue;
      if (KEYWORDS.has(name) || KNOWN.has(name) || declared.has(name)) continue;
      const isCall = /^\s*\(/.test(t.slice(m.index! + name.length));
      if (isCall) {
        if (LIB_FUNCS.has(name)) continue;
        const near = [...LIB_FUNCS].find((f) => f.length === name.length && [...f].sort().join('') === [...name].sort().join(''));
        msgs.push({
          line: k,
          col: m.index! + 1,
          level: 'warning',
          text: `implicit declaration of function '${name}'${near ? `; did you mean '${near}'?` : ''} [-Wimplicit-function-declaration]`,
          plain: `There is no function called ${name}()${near ? `. It is a spelling mistake: you meant ${near}()` : ''}. The program will not build: the linker says "undefined reference to '${name}'".`,
        });
        msgs.push({ line: k, col: m.index! + 1, level: 'error', text: `undefined reference to '${name}' (linker)`, plain: `After compiling, the linker looked everywhere for ${name}() and could not find it.` });
        return msgs;
      }
      const near = [...declared].find((d) => Math.abs(d.length - name.length) <= 1 && similar(d, name));
      msgs.push({
        line: k,
        col: m.index! + 1,
        level: 'error',
        text: `'${name}' undeclared (first use in this function)${near ? `; did you mean '${near}'?` : ''}`,
        plain: `You used a variable called ${name}, but no box with that name was ever created.${near ? ` It is a spelling mistake: you meant ${near}.` : ' Declare it first, like int ' + name + ' = 0;'}`,
      });
      return msgs;
    }
  }

  // --- warnings (gcc -Wall -Wextra)
  for (let k = 0; k < code.length; k++) {
    const t = code[k].trim();

    // if (x = 5)
    const cond = /^(?:\}\s*)?(?:else\s+)?(if|while)\s*\((.*)\)\s*\{?;?$/.exec(t);
    if (cond) {
      const inner = cond[2].replace(/[=!<>]=/g, '  ');
      if (/[^=]=[^=]/.test(` ${inner} `))
        msgs.push({
          line: k,
          col: colOf(k, cond[1]) + cond[1].length + 2,
          level: 'warning',
          text: 'suggest parentheses around assignment used as truth value [-Wparentheses]',
          plain: `Inside the ${cond[1]} you wrote = (STORE a value), not == (COMPARE). So the variable is changed, and the check is almost always true.`,
        });
    }
    // if (...);
    if (/^(if|while|for)\s*\(.*\)\s*;$/.test(t))
      msgs.push({
        line: k,
        col: colEnd(k) - 1,
        level: 'warning',
        text: `suggest braces around empty body in an '${/^\w+/.exec(t)![0]}' statement [-Wempty-body]`,
        plain: `The ; right after the ${/^\w+/.exec(t)![0]}(…) ends it. It now controls NOTHING, and the next line always runs.`,
      });
    // a == 6;
    if (/^[A-Za-z_]\w*(\[[^\]]*\])?\s*==\s*[^;]+;$/.test(t))
      msgs.push({ line: k, col: colOf(k, '=='), level: 'warning', text: 'statement with no effect [-Wunused-value]', plain: '== only COMPARES and the answer is thrown away. To store a value, use a single =.' });
    // char c = "A";
    const cs = /^char\s+(\w+)\s*=\s*"/.exec(t);
    if (cs)
      msgs.push({
        line: k,
        col: colOf(k, '"'),
        level: 'warning',
        text: "initialization of 'char' from 'char *' makes integer from pointer without a cast [-Wint-conversion]",
        plain: `A char box holds ONE character in single quotes, like 'A'. "A" in double quotes is a string. Write char ${cs[1]} = 'A';`,
        crash: `${cs[1]} gets a garbage character instead of 'A'.`,
      });
    // if (...) <newline> a; <newline> b;  with b indented like a
    if (/^(if|else|for|while)\b.*[^{;]$/.test(t) || /^else$/.test(t)) {
      const ind = (s: string) => /^\s*/.exec(s)![0].length;
      const a = lines[k + 1];
      const b = lines[k + 2];
      if (a && b && b.trim() && !/^\s*(else|\})/.test(b) && ind(a) > ind(lines[k]) && ind(b) === ind(a))
        msgs.push({
          line: k,
          col: colOf(k, /^\w+/.exec(t)![0]),
          level: 'warning',
          text: `this '${/^\w+/.exec(t)![0]}' clause does not guard... [-Wmisleading-indentation]`,
          plain: `Without { }, the ${/^\w+/.exec(t)![0]} controls only ONE line (line ${k + 2}). Line ${k + 3} is pushed in to LOOK inside, but it always runs.`,
        });
    }
    // scanf / printf argument types
    const io = /\b(scanf|printf)\s*\(\s*"/.exec(t);
    if (io) {
      const raw = lines[k];
      const call = raw.slice(raw.indexOf(io[1]));
      const fmt = /"((?:[^"\\]|\\.)*)"/.exec(call)?.[1] ?? '';
      const specs = [...fmt.matchAll(/%[-+ 0#]*\d*(?:\.\d+)?(l?[dfcsu]|lf|ld)/g)].map((s) => s[1]);
      const argSrc = call.slice(call.indexOf(fmt) + fmt.length + 1).replace(/\)\s*;\s*$/, '');
      const args = splitTop(argSrc.replace(/^\s*,/, '')).map((a) => a.trim()).filter(Boolean);
      specs.forEach((sp, i) => {
        const a = args[i];
        if (!a) return;
        const ptrType = sp === 'd' || sp === 'ld' || sp === 'u' ? 'int' : sp === 'f' ? 'float' : sp === 'lf' ? 'double' : sp === 'c' ? 'char' : 'char *';
        if (io[1] === 'scanf') {
          const plainName = /^[A-Za-z_]\w*$/.test(a) ? a : null;
          const d = plainName ? typeOf(plainName) : undefined;
          if (plainName && d && !d.array && d.type !== 'pointer' && sp !== 's')
            msgs.push({
              line: k,
              col: lines[k].lastIndexOf(a) + 1,
              level: 'warning',
              text: `format '%${sp}' expects argument of type '${ptrType} *', but argument ${i + 2} has type '${d.type}' [-Wformat=]`,
              plain: `scanf needs the ADDRESS of the box, so it knows WHERE to put the number: write &${a}, not ${a}. Without &, scanf writes to a random place in memory and the program usually crashes.`,
              crash: 'Segmentation fault (core dumped)',
            });
          const amp = /^&\s*([A-Za-z_]\w*)$/.exec(a);
          const d2 = amp ? typeOf(amp[1]) : undefined;
          if (d2 && !d2.array && ((sp === 'd' && d2.type !== 'int') || ((sp === 'f' || sp === 'lf') && d2.type === 'int')))
            msgs.push({
              line: k,
              col: lines[k].lastIndexOf(a) + 1,
              level: 'warning',
              text: `format '%${sp}' expects argument of type '${ptrType} *', but argument ${i + 2} has type '${d2.type} *' [-Wformat=]`,
              plain: `%${sp} is for ${ptrType === 'int' ? 'whole numbers (int)' : 'decimals (float)'}, but ${amp![1]} is a ${d2.type}. Use ${d2.type === 'int' ? '%d' : d2.type === 'double' ? '%lf' : '%f'}.`,
            });
        } else {
          const d = /^[A-Za-z_]\w*$/.test(a) ? typeOf(a) : undefined;
          if (d && !d.array && ((sp === 'd' && (d.type === 'float' || d.type === 'double')) || (sp === 'f' && (d.type === 'int' || d.type === 'char'))))
            msgs.push({
              line: k,
              col: colOf(k, '%'),
              level: 'warning',
              text: `format '%${sp}' expects argument of type '${sp === 'd' ? 'int' : 'double'}', but argument ${i + 2} has type '${d.type === 'float' ? 'double' : d.type}' [-Wformat=]`,
              plain: `%${sp} prints ${sp === 'd' ? 'a whole number (int)' : 'a decimal'}, but ${a} is a ${d.type}. printf reads the bits the wrong way and prints junk. Use ${d.type === 'int' || d.type === 'char' ? '%d' : '%f'}.`,
            });
        }
      });
    }
  }

  // --- user functions: defined after their first use with no prototype; non-void without return
  const fnDefs: { name: string; type: string; line: number; end: number }[] = [];
  const protos = new Map<string, number>();
  code.forEach((l, k) => {
    const t = l.trim();
    const h = /^(?:static\s+)?(int|float|double|char|long|void)\s+\**\s*(\w+)\s*\([^;]*\)\s*(\{?)\s*$/.exec(t);
    if (h && h[2] !== 'main' && (h[3] || code[k + 1]?.trim() === '{')) {
      let d = 0;
      let end = k;
      for (let j = k; j < code.length; j++) {
        for (const c of code[j]) d += c === '{' ? 1 : c === '}' ? -1 : 0;
        if (j > k && d === 0) {
          end = j;
          break;
        }
        if (j === k && d === 0 && !h[3]) continue;
      }
      fnDefs.push({ name: h[2], type: h[1], line: k, end });
    }
    const pr = /^(?:static\s+)?(int|float|double|char|long|void)\s+\**\s*(\w+)\s*\([^)]*\)\s*;$/.exec(t);
    if (pr) protos.set(pr[2], k);
  });
  for (const f of fnDefs) {
    const call = new RegExp(`\\b${f.name}\\s*\\(`);
    const protoLines = new Set(protos.values());
    const firstUse = code.findIndex((l, k) => k < f.line && !protoLines.has(k) && call.test(l));
    const proto = protos.get(f.name);
    if (firstUse >= 0 && !(proto !== undefined && proto < firstUse)) {
      msgs.push({
        line: firstUse,
        col: Math.max(1, lines[firstUse].indexOf(f.name) + 1),
        level: 'error',
        text: `implicit declaration of function '${f.name}' [-Wimplicit-function-declaration]`,
        plain: `C reads from top to bottom. On line ${firstUse + 1} it meets ${f.name}() but has not seen it yet: it is only written on line ${f.line + 1}. Put a prototype ABOVE main, like: ${lines[f.line].trim().replace(/\s*\{\s*$/, '')};  (Since gcc 14 this is an error.)`,
      });
      return msgs;
    }
    if (f.type !== 'void' && !code.slice(f.line, f.end + 1).some((l) => /\breturn\b/.test(l)))
      msgs.push({
        line: f.end,
        col: 1,
        level: 'warning',
        text: 'control reaches end of non-void function [-Wreturn-type]',
        plain: `${f.name}() promises to give back a ${f.type}, but it has no return. The caller gets GARBAGE (whatever was left in a register).`,
      });
  }

  // --- comparing two strings (char arrays) with == or !=
  for (let k = 0; k < code.length; k++) {
    const m = /\b([A-Za-z_]\w*)\s*(==|!=)\s*([A-Za-z_]\w*)\b/.exec(code[k]);
    if (!m) continue;
    const a = typeOf(m[1]);
    const b = typeOf(m[3]);
    if (a?.array && b?.array && a.type === 'char' && b.type === 'char')
      msgs.push({
        line: k,
        col: colOf(k, m[0]),
        level: 'warning',
        text: 'comparison between two arrays [-Warray-compare]',
        plain: `${m[1]} ${m[2]} ${m[3]} compares WHERE the two arrays live in memory (their addresses), not the letters inside. Two different arrays always live in different places, so == is always false. Use strcmp(${m[1]}, ${m[3]}) == 0.`,
        rewrite: { from: m[0], to: m[2] === '==' ? '0' : '1' },
      });
  }

  // --- used before it has a value
  for (const d of decls) {
    if (d.init || d.array || d.type === 'pointer') continue;
    const re = new RegExp(`\\b${d.name}\\b`);
    for (let k = d.line; k < code.length; k++) {
      let t = code[k];
      if (k === d.line) {
        const at = t.search(new RegExp(`\\b${d.name}\\b`));
        t = ' '.repeat(at + d.name.length) + t.slice(at + d.name.length);
        if (!re.test(t)) continue;
      }
      const m = re.exec(t);
      if (!m) continue;
      const before = t.slice(0, m.index);
      const after = t.slice(m.index + d.name.length);
      const assign = /^\s*=[^=]/.exec(after);
      const rhs = assign ? after.slice(assign[0].length - 1).split(';')[0] : '';
      if (/&\s*$/.test(before) || (assign && !re.test(rhs))) break;
      if (/\bfor\s*\($/.test(before.trim()) && assign) break;
      msgs.push({
        line: k,
        col: m.index + 1,
        level: 'warning',
        text: `'${d.name}' is used uninitialized [-Wuninitialized]`,
        plain: `${d.name} was created on line ${d.line + 1} without a starting value, so its box holds GARBAGE (whatever was left in memory). Then line ${k + 1} uses it. Give it a start value, like ${d.type} ${d.name} = 0;`,
      });
      break;
    }
  }

  // --- switch fall-through
  for (let k = 0; k < code.length; k++) {
    if (!/^\s*(case\b.*|default\s*):/.test(code[k])) continue;
    let j = k + 1;
    let ended = /\b(break|return|continue)\b/.test(code[k]);
    let lastStmt = /:\s*\S/.test(code[k]) ? k : -1;
    while (j < code.length && !/^\s*(case\b|default\s*:)/.test(code[j]) && !/^\s*\}\s*$/.test(code[j])) {
      if (/\b(break|return|continue)\b/.test(code[j])) ended = true;
      if (code[j].trim()) lastStmt = j;
      j++;
    }
    if (!ended && lastStmt >= 0 && j < code.length && /^\s*(case\b|default\s*:)/.test(code[j]))
      msgs.push({
        line: lastStmt,
        col: Math.max(1, code[lastStmt].search(/\S/) + 1),
        level: 'warning',
        text: 'this statement may fall through [-Wimplicit-fallthrough=]',
        plain: `There is no break after this case, so C "falls through" and ALSO runs the next case (line ${j + 1}).`,
      });
  }
  return msgs.sort((a, b) => a.line - b.line);
}

function similar(a: string, b: string): boolean {
  if (a === b) return false;
  // one letter added, removed or changed
  const [s, l] = a.length <= b.length ? [a, b] : [b, a];
  let i = 0;
  let j = 0;
  let diff = 0;
  while (i < s.length && j < l.length) {
    if (s[i] === l[j]) {
      i++;
      j++;
    } else {
      diff++;
      if (s.length === l.length) i++;
      j++;
    }
    if (diff > 1) return false;
  }
  return diff + (l.length - j) <= 1;
}

export interface CRun {
  msgs: CMsg[];
  errors: CMsg[];
  warnings: CMsg[];
  /** false when there is a compile error: nothing runs. */
  built: boolean;
  steps: ProgStep[];
  out: string;
  /** The program stopped with an error (crash, infinite loop, out of bounds). */
  crashed: boolean;
  note: string;
}

/** Compile, then run: like typing gcc main.c && ./a.out */
export function runC(lines: string[], input = '', maxSteps = 3000): CRun {
  const msgs = compileCheck(lines);
  const errors = msgs.filter((m) => m.level === 'error');
  const warnings = msgs.filter((m) => m.level === 'warning');
  if (errors.length) return { msgs, errors, warnings, built: false, steps: [], out: '', crashed: false, note: 'Compile failed.' };
  const runLines = lines.map((l, k) => {
    const rw = msgs.find((m) => m.line === k && m.rewrite);
    return rw?.rewrite ? l.replace(rw.rewrite.from, rw.rewrite.to) : l;
  });
  let steps = runProgram(runLines, input, maxSteps);
  const crash = warnings.find((w) => w.crash?.startsWith('Segmentation'));
  if (crash) {
    const at = steps.findIndex((s) => s.line === crash.line && s.kind === 'scan');
    if (at >= 0) {
      const s = steps[at];
      const outBefore = at > 0 ? steps[at - 1].out : '';
      steps = [
        ...steps.slice(0, at),
        { ...s, kind: 'error', out: outBefore, state: at > 0 ? steps[at - 1].state : s.state, changed: [], note: `CRASH! scanf got the VALUE inside the box (garbage), not its ADDRESS. It treats that garbage as an address and writes there: memory that is not ours. The operating system stops the program: Segmentation fault (core dumped).` },
      ];
    }
  }
  const last = steps[steps.length - 1];
  const crashed = last?.kind === 'error';
  return { msgs, errors, warnings, built: true, steps, out: last?.out ?? '', crashed, note: last?.note ?? '' };
}

/** What the program printed, without the input that scanf echoes. Leading/trailing space trimmed, spaces squeezed. */
export const norm = (s: string) => s.replace(/[ \t]+/g, ' ').replace(/\s*\n\s*/g, '\n').trim();

export interface TestCase {
  name: string;
  input: string;
  expect: string;
}
export interface TestResult extends TestCase {
  pass: boolean;
  got: string;
}

/** The output without the input that scanf echoes at the start (the runner shows what the user typed). */
export function stripEcho(out: string, input: string): string {
  let s = out;
  for (const tok of input.split(/\s+/).filter(Boolean)) {
    const t = s.replace(/^\s*/, '');
    if (!t.startsWith(tok)) break;
    s = t.slice(tok.length);
  }
  return s.replace(/^[ \t]*\n?/, '').replace(/\s+$/, '');
}
const flat = (s: string) => s.replace(/\s+/g, ' ').trim();

/** A test passes when it builds, does not crash, and prints exactly the expected text (spaces and line breaks squeezed). */
export function runTests(lines: string[], tests: TestCase[]): TestResult[] {
  return tests.map((t) => {
    const r = runC(lines, t.input);
    if (!r.built) return { ...t, pass: false, got: `compile error: line ${r.errors[0].line + 1}` };
    const shown = norm(stripEcho(r.out, t.input));
    if (r.crashed) return { ...t, pass: false, got: (shown ? shown + '  ' : '') + (r.note.includes('Segmentation') ? '💥 Segmentation fault' : r.note.includes('INFINITE') ? '⟳ never stops (infinite loop)' : '💥 ' + r.note.replace(/^Error:\s*/, '').split('.')[0]) };
    return { ...t, pass: flat(shown) === flat(t.expect), got: shown || '(nothing printed)' };
  });
}

export interface Fix {
  /** Text that appears on exactly one line of the buggy code. */
  find: string;
  /** The corrected line (indentation is kept from the old line unless `to` starts with spaces). */
  to: string;
  /** Add `to` as a NEW line after the found line, instead of replacing it. */
  insert?: boolean;
  why?: string;
}

/** Line index of each fix (searched in the original code). */
export function fixLines(code: string[], fixes: Fix[]): number[] {
  return fixes.map((f) => code.findIndex((l) => l.includes(f.find)));
}
const lineFor = (old: string, to: string) => (/^\s/.test(to) ? to : /^\s*/.exec(old)![0] + to.trim());
export function applyFixes(code: string[], fixes: Fix[]): string[] {
  const at = fixLines(code, fixes);
  const out = [...code];
  fixes.forEach((f, i) => {
    if (at[i] >= 0 && !f.insert) out[at[i]] = lineFor(code[at[i]], f.to);
  });
  // insert from the bottom up so earlier positions stay right
  fixes
    .map((f, i) => ({ f, at: at[i] }))
    .filter((x) => x.f.insert && x.at >= 0)
    .sort((a, b) => b.at - a.at)
    .forEach(({ f, at: k }) => out.splice(k + 1, 0, lineFor(code[k], f.to)));
  return out;
}

/** The fixed program as a diff: every line marked same, removed or added. */
export function diffLines(code: string[], fixes: Fix[]): { text: string; mark: 'same' | 'del' | 'add'; n?: number }[] {
  const at = fixLines(code, fixes);
  const rows: { text: string; mark: 'same' | 'del' | 'add'; n?: number }[] = [];
  code.forEach((l, k) => {
    const here = fixes.filter((_, i) => at[i] === k);
    const rep = here.find((f) => !f.insert);
    if (rep) {
      rows.push({ text: l, mark: 'del', n: k + 1 });
      rows.push({ text: lineFor(l, rep.to), mark: 'add' });
    } else rows.push({ text: l, mark: 'same', n: k + 1 });
    for (const f of here.filter((f) => f.insert)) rows.push({ text: lineFor(l, f.to), mark: 'add' });
  });
  return rows;
}

// ---------------------------------------------------------------------------
// "first wrong value": compare what the buggy program does with what it should do
// ---------------------------------------------------------------------------

export interface TraceEvent {
  step: number;
  line: number;
  kind: 'var' | 'check' | 'print';
  label: string;
  value: string;
  key: string;
}

export function eventsOf(steps: ProgStep[], watch: string[]): TraceEvent[] {
  const ev: TraceEvent[] = [];
  let prevOut = '';
  steps.forEach((s, k) => {
    if (s.kind === 'error') {
      ev.push({ step: k, line: s.line, kind: 'print', label: 'stops', value: s.note.includes('INFINITE') ? 'never stops' : 'crash', key: 'crash' });
      return;
    }
    if (s.loop) {
      const parts = s.loop.chain.split('  →  ');
      ev.push({ step: k, line: s.line, kind: 'check', label: parts[0], value: `${parts.length > 2 ? parts[1] : parts[0]} → ${s.loop.yes ? 'TRUE' : 'FALSE'}`, key: `check:${s.loop.yes}` });
    }
    for (const n of watch)
      if (s.changed.includes(n) && s.state.env[n]) {
        const g = s.state.garbage.includes(n);
        const v = g ? '? (garbage)' : fmtVal(s.state.env[n]);
        ev.push({ step: k, line: s.line, kind: 'var', label: n, value: v, key: `${n}=${g ? '?' : v}` });
      }
    if (s.kind === 'print' && s.out !== prevOut) {
      const seg = s.out.slice(prevOut.length);
      ev.push({ step: k, line: s.line, kind: 'print', label: 'prints', value: JSON.stringify(seg).slice(1, -1), key: `print:${seg}` });
    }
    prevOut = s.out;
  });
  return ev;
}

/** Index of the first event where the buggy run and the correct run disagree (-1 if they never do). */
export function firstDiff(a: TraceEvent[], b: TraceEvent[]): number {
  const n = Math.max(a.length, b.length);
  for (let i = 0; i < n; i++) if (a[i]?.key !== b[i]?.key) return i;
  return -1;
}

// ---------------------------------------------------------------------------
// one row per loop round: what every watched box holds when the loop checks its condition
// ---------------------------------------------------------------------------

export interface RoundRow {
  /** 1, 2, 3 … for loop checks; 0 for the row after the program ends. */
  round: number;
  step: number;
  line: number;
  values: Record<string, string>;
  check: string;
  yes?: boolean;
}

export function roundsOf(steps: ProgStep[], watch: string[]): RoundRow[] {
  const first = steps.find((s) => s.loop)?.loop?.line;
  const val = (s: ProgStep, n: string) => {
    const v = s.state.env[n];
    if (!v) return '–';
    return s.state.garbage.includes(n) ? '?' : fmtVal(v);
  };
  const rows: RoundRow[] = [];
  steps.forEach((s, k) => {
    if (!s.loop || s.loop.line !== first) return;
    const parts = s.loop.chain.split('  →  ');
    rows.push({ round: rows.length + 1, step: k, line: s.line, values: Object.fromEntries(watch.map((n) => [n, val(s, n)])), check: `${parts.length > 2 ? parts[1] : parts[0]} → ${s.loop.yes ? 'TRUE' : 'FALSE'}`, yes: s.loop.yes });
  });
  const last = steps[steps.length - 1];
  if (last?.kind === 'error') rows.push({ round: 0, step: steps.length - 1, line: last.line, values: Object.fromEntries(watch.map((n) => [n, val(last, n)])), check: last.note.includes('INFINITE') ? 'never stops' : 'crash' });
  return rows;
}

/** The first round where the buggy program and the correct one disagree (-1 if never). */
export function firstRowDiff(a: RoundRow[], b: RoundRow[], watch: string[]): number {
  const key = (r?: RoundRow) => (r ? watch.map((n) => r.values[n]).join('|') + '|' + r.yes : 'none');
  const n = Math.max(a.length, b.length);
  for (let i = 0; i < n; i++) if (key(a[i]) !== key(b[i])) return i;
  return -1;
}
