import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, CheckCircle2, ChevronDown, Download, Eye, FileCode2, FilePlus2, Keyboard, Lightbulb, Pencil, Play, RotateCcw, Terminal, Trash2 } from 'lucide-react';
import { highlight } from '@/lib/highlight';
import { PageHeader } from '@/components/ui/Card';
import { ProgramRunner } from '@/components/learn/ProgramRunner';
import { MemRunner } from '@/components/learn/MemRunner';
import { Robot } from '@/components/learn/Robot';
import { runProgram } from '@/lib/cprog';
import { runMemOutput } from '@/lib/cmem';
import { dayOf, useProgress } from '@/lib/progress';
import { BLANK_PROGRAM, MAX_PROGRAMS, cFileName, createProgram, deleteProgram, downloadC, openProgram, setFirstProgram, updateProgram, usePrograms, type Program } from '@/lib/programStore';

// ---------------------------------------------------------------------------
// ready-made programs to start from
// ---------------------------------------------------------------------------

const EXAMPLES: { id: string; name: string; input?: string; code: string }[] = [
  {
    id: 'hello',
    name: 'Hello',
    code: `#include <stdio.h>

int main() {
    printf("Hello, Step2Code!\\n");
    printf("2 + 3 = %d\\n", 2 + 3);
    return 0;
}`,
  },
  {
    id: 'marks',
    name: 'Marks & grade',
    input: '78 85 92',
    code: `#include <stdio.h>

int main() {
    int a, b, c;
    printf("Enter three marks: ");
    scanf("%d %d %d", &a, &b, &c);

    float avg = (a + b + c) / 3.0;
    printf("\\nAverage = %.1f\\n", avg);

    if (avg >= 75) {
        printf("Distinction\\n");
    } else if (avg >= 50) {
        printf("Pass\\n");
    } else {
        printf("Keep going\\n");
    }
    return 0;
}`,
  },
  {
    id: 'table',
    name: 'Times table (loop)',
    input: '7',
    code: `#include <stdio.h>

int main() {
    int n;
    scanf("%d", &n);
    for (int i = 1; i <= 5; i++) {
        printf("%d x %d = %d\\n", n, i, n * i);
    }
    return 0;
}`,
  },
  {
    id: 'array',
    name: 'Biggest in array',
    code: `#include <stdio.h>

int main() {
    int a[5] = {12, 45, 7, 89, 23};
    int max = a[0];
    for (int i = 1; i < 5; i++) {
        if (a[i] > max) {
            max = a[i];
        }
    }
    printf("Biggest = %d\\n", max);
    return 0;
}`,
  },
  {
    id: 'function',
    name: 'Function',
    code: `#include <stdio.h>

int square(int x) {
    return x * x;
}

int main() {
    for (int i = 1; i <= 3; i++) {
        printf("%d squared is %d\\n", i, square(i));
    }
    return 0;
}`,
  },
  {
    id: 'pointer',
    name: 'Pointers: swap',
    code: `#include <stdio.h>

void swap(int *p, int *q) {
    int t = *p;
    *p = *q;
    *q = t;
}

int main() {
    int a = 5, b = 9;
    swap(&a, &b);
    printf("a = %d, b = %d\\n", a, b);
    return 0;
}`,
  },
];

/** Pointers, structs and the heap use the memory engine; everything else uses the step engine. */
const NEEDS_MEM = /\bstruct\b|\bmalloc\b|\bcalloc\b|\bfree\s*\(|->|\bNULL\b|\b(?:int|char|float|double|void|long)\s*\*/;

interface Result {
  out: string;
  error: string | null;
  errorLine: number | null;
  engine: 'step' | 'mem';
  steps: number;
}

function runQuick(lines: string[], input: string): Result {
  const semi = missingSemicolon(lines);
  if (semi) return { out: '', error: `Line ${semi} needs a semicolon ; at the end. In C every statement ends with ;  (for example: int x = 5;)`, errorLine: semi, engine: 'step', steps: 0 };
  const tryStep = (): Result => {
    const steps = runProgram(lines, input, 20000);
    const last = steps[steps.length - 1];
    const error = last?.kind === 'error' ? last.note.replace(/^Error:\s*/, '') : null;
    return { out: last?.out ?? '', error, errorLine: error ? last.line + 1 : null, engine: 'step', steps: steps.length };
  };
  const tryMem = (): Result => {
    const r = runMemOutput(lines, input, 20000);
    const m = r.error ? /line (\d+)/i.exec(r.error) : null;
    return { out: r.out, error: r.error, errorLine: m ? Number(m[1]) : null, engine: 'mem', steps: r.steps };
  };
  if (NEEDS_MEM.test(lines.join('\n'))) return tryMem();
  const a = tryStep();
  if (!a.error) return a;
  // the step engine could not read it: the memory engine knows more of C, so give it a chance
  const b = tryMem();
  return b.error ? a : b;
}

/** Beginners' most common slip: a statement without ";" at the end. Returns the 1-based line, or null. */
function missingSemicolon(lines: string[]): number | null {
  let depth = 0;
  for (let i = 0; i < lines.length; i++) {
    const t = lines[i].replace(/\/\*.*?\*\//g, '').replace(/\/\/.*$/, '').trim();
    if (!t || t.startsWith('#') || t.startsWith('/*') || t.startsWith('*')) continue;
    if (depth > 0 && !/[;{}:,]$/.test(t) && !/^(if|else|for|while|do|switch)\b/.test(t) && !/\)$/.test(t) && !/^(case|default)\b/.test(t)) {
      // a declaration or a call that simply ends: the next line starts a new statement
      const next = lines.slice(i + 1).find((l) => l.trim())?.trim() ?? '';
      if (!/^[+\-*/%&|?:.=<>]/.test(next)) return i + 1;
    }
    depth += (t.match(/\{/g) ?? []).length - (t.match(/\}/g) ?? []).length;
  }
  return null;
}

setFirstProgram(EXAMPLES[1].code, EXAMPLES[1].input ?? '');
const fileName = cFileName;

/** Keys that are hard to find on a phone keyboard. [label, text to insert, caret offset from the end] */
const SYMBOLS: [string, string, number?][] = [
  ['Tab', '    '],
  [';', ';'],
  ['{ }', '{}', 1],
  ['( )', '()', 1],
  ['[ ]', '[]', 1],
  ['" "', '""', 1],
  ["' '", "''", 1],
  ['&', '&'],
  ['%d', '%d'],
  ['%f', '%f'],
  ['\\n', '\\n'],
  ['=', '='],
  ['==', ' == '],
  ['<', '<'],
  ['>', '>'],
  ['+', '+'],
  ['-', '-'],
  ['*', '*'],
  ['/', '/'],
  ['%', '%'],
  ['!', '!'],
  ['&&', ' && '],
  ['||', ' || '],
  [',', ', '],
  ['#', '#'],
];

export function CPlaygroundPage() {
  const { award } = useProgress();
  const saved = usePrograms();
  const prog = saved.programs.find((p) => p.id === saved.current) ?? saved.programs[0];
  const { code, input } = prog;
  const [result, setResult] = useState<Result | null>(null);
  const [stepKey, setStepKey] = useState(0);
  const [stepping, setStepping] = useState(false);
  const [stepEngine, setStepEngine] = useState<'step' | 'mem'>('step');
  const [ranAt, setRanAt] = useState(0);
  const [renaming, setRenaming] = useState<string | null>(null);
  const [confirmDel, setConfirmDel] = useState(false);
  const [toast, setToast] = useState('');
  const gutter = useRef<HTMLDivElement>(null);
  const hl = useRef<HTMLPreElement>(null);
  const ta = useRef<HTMLTextAreaElement>(null);
  const stepRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(''), 2200);
    return () => clearTimeout(t);
  }, [toast]);

  const patch = (p: Partial<Program>) => updateProgram(prog.id, p);
  const setCode = (c: string) => patch({ code: c });
  const setInput = (i: string) => patch({ input: i });
  const reset = () => {
    setResult(null);
    setStepping(false);
    setConfirmDel(false);
    setRenaming(null);
  };
  const open = (id: string) => {
    openProgram(id);
    reset();
  };
  const create = (name: string, c = BLANK_PROGRAM, i = '') => {
    const n = createProgram(name, c, i);
    if (!n) {
      setToast(`You can keep up to ${MAX_PROGRAMS} programs. Delete one first.`);
      return;
    }
    reset();
    setToast(`Created "${n}"`);
  };
  const remove = () => {
    deleteProgram(prog.id);
    setToast(`Deleted "${prog.name}"`);
    reset();
  };
  const download = () => {
    setToast(`Downloaded ${downloadC(prog.name, code)}`);
  };
  const saveName = () => {
    const n = (renaming ?? '').trim().slice(0, 40);
    if (n) patch({ name: n });
    setRenaming(null);
  };

  const lines = useMemo(() => code.replace(/\t/g, '    ').replace(/\r/g, '').split('\n'), [code]);
  const usesInput = /\bscanf\s*\(|getchar\s*\(|\bgets\s*\(|fgets\s*\(/.test(code);
  const memEngine = NEEDS_MEM.test(code);
  const sorted = [...saved.programs].sort((a, b) => b.updatedAt - a.updatedAt);

  const run = () => {
    const r = runQuick(lines, input);
    setResult(r);
    setRanAt(Date.now());
    if (!r.error) award(`playground-c-${dayOf()}`, 10, 'Ran your own C program');
  };
  const stepThrough = () => {
    setStepEngine(runQuick(lines, input).engine);
    setStepping(true);
    setStepKey((k) => k + 1);
    requestAnimationFrame(() => stepRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  };
  const load = (id: string) => {
    const ex = EXAMPLES.find((e) => e.id === id);
    if (ex) create(ex.name, ex.code, ex.input ?? '');
  };

  /** Put text at the cursor (used by Tab, Enter and the symbol keys). */
  const insert = (text: string, back = 0) => {
    const el = ta.current;
    if (!el) return;
    el.focus();
    const { selectionStart: a, selectionEnd: b } = el;
    // the browser's own insert: updates the text at once and keeps Ctrl+Z (undo) working
    let done = false;
    try {
      done = document.execCommand('insertText', false, text);
    } catch {
      done = false;
    }
    if (done) {
      if (back) el.selectionStart = el.selectionEnd = el.selectionStart - back;
      return;
    }
    setCode(code.slice(0, a) + text + code.slice(b));
    setResult(null);
    requestAnimationFrame(() => {
      el.selectionStart = el.selectionEnd = a + text.length - back;
    });
  };
  const syncScroll = (el: HTMLTextAreaElement) => {
    if (gutter.current) gutter.current.scrollTop = el.scrollTop;
    if (hl.current) {
      hl.current.scrollTop = el.scrollTop;
      hl.current.scrollLeft = el.scrollLeft;
    }
  };

  const onKey = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    const el = e.currentTarget;
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      run();
      return;
    }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
      e.preventDefault();
      setToast('Saved. Your programs save by themselves as you type.');
      return;
    }
    if (e.key === 'Tab' && !e.shiftKey) {
      e.preventDefault();
      insert('    ');
      return;
    }
    // keep the indentation of the line above when pressing Enter (and indent after "{")
    if (e.key === 'Enter') {
      const a = el.selectionStart;
      const lineStart = code.lastIndexOf('\n', a - 1) + 1;
      const indent = /^\s*/.exec(code.slice(lineStart, a))?.[0] ?? '';
      const open = /\{\s*$/.test(code.slice(lineStart, a));
      e.preventDefault();
      // between { and }: put the } on its own line below
      if (open && code[el.selectionEnd] === '}') insert(`\n${indent}    \n${indent}`, indent.length + 1);
      else insert(`\n${indent}${open ? '    ' : ''}`);
    }
  };

  const ok = result && !result.error;

  return (
    <div className="stack cpg">
      <PageHeader
        crumbs={['Tools', 'C playground']}
        title="C playground"
        description="Write your own C program and run it. Press Run to see the output, or Run step by step to watch every line light up and every variable box change."
      />

      <div className="cpg-examples" role="toolbar" aria-label="Example programs">
        <span className="cpg-label">New from example:</span>
        {EXAMPLES.map((e) => (
          <button key={e.id} type="button" className="cpg-chip" onClick={() => load(e.id)}>
            {e.name}
          </button>
        ))}
      </div>

      <div className="cpg-grid">
        {/* ---------------- editor ---------------- */}
        <section className="cpg-editor">
          <header className="cpg-bar cpg-files">
            <span className="cpg-dots" aria-hidden>
              <i />
              <i />
              <i />
            </span>
            {renaming !== null ? (
              <form
                className="cpg-rename"
                onSubmit={(e) => {
                  e.preventDefault();
                  saveName();
                }}
              >
                <input autoFocus value={renaming} maxLength={40} onChange={(e) => setRenaming(e.target.value)} onBlur={saveName} onKeyDown={(e) => e.key === 'Escape' && setRenaming(null)} aria-label="Program name" />
              </form>
            ) : (
              <label className="cpg-pick" title="Your saved programs">
                <FileCode2 />
                <select value={prog.id} onChange={(e) => open(e.target.value)} aria-label="Open one of your programs">
                  {sorted.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
                <ChevronDown className="cpg-pick-arrow" />
              </label>
            )}
            <span className="cpg-count">{saved.programs.length} saved</span>
            <span className="cpg-tools">
              <button type="button" className="cpg-tool" onClick={() => create('My program')} title="New program" aria-label="New program">
                <FilePlus2 />
              </button>
              <button type="button" className="cpg-tool" onClick={() => setRenaming(prog.name)} title="Rename" aria-label="Rename this program">
                <Pencil />
              </button>
              <button type="button" className="cpg-tool" onClick={download} title={`Download ${fileName(prog.name)}`} aria-label="Download as a .c file">
                <Download />
              </button>
              <button type="button" className={`cpg-tool danger ${confirmDel ? 'on' : ''}`} onClick={() => setConfirmDel((v) => !v)} title="Delete" aria-label="Delete this program">
                <Trash2 />
              </button>
            </span>
          </header>
          {confirmDel && (
            <div className="cpg-confirm" role="alertdialog" aria-label="Delete program">
              <span>
                Delete <b>{prog.name}</b>? This cannot be undone.
              </span>
              <button className="btn btn-sm cpg-del-yes" onClick={remove}>
                Delete
              </button>
              <button className="btn btn-sm btn-ghost" onClick={() => setConfirmDel(false)}>
                Keep it
              </button>
            </div>
          )}
          <div className="cpg-area">
            <div className="cpg-gutter" ref={gutter} aria-hidden>
              {lines.map((_, k) => (
                <div key={k} className={result?.errorLine === k + 1 ? 'err' : ''}>
                  {k + 1}
                </div>
              ))}
            </div>
            <div className="cpg-code">
              <pre className="cpg-hl" ref={hl} aria-hidden>
                {lines.map((l, k) => (
                  <div key={k} className={result?.errorLine === k + 1 ? 'err' : ''}>
                    {highlight(l, 'c')}
                  </div>
                ))}
              </pre>
              <textarea
                ref={ta}
                className="cpg-text"
                value={code}
                spellCheck={false}
                autoCapitalize="off"
                autoCorrect="off"
                autoComplete="off"
                maxLength={20000}
                aria-label={`Your C program: ${prog.name}`}
                onChange={(e) => {
                  setCode(e.target.value);
                  setResult(null);
                  setStepping(false);
                }}
                onKeyDown={onKey}
                onScroll={(e) => syncScroll(e.currentTarget)}
              />
            </div>
          </div>
          <div className="cpg-keys" role="toolbar" aria-label="Symbol keys">
            {SYMBOLS.map(([label, text, back]) => (
              <button
                key={label}
                type="button"
                className="cpg-key"
                // keep the cursor (and the phone keyboard) in the editor
                onPointerDown={(e) => e.preventDefault()}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => insert(text, back ?? 0)}
                aria-label={`Insert ${label}`}
              >
                {label}
              </button>
            ))}
          </div>
          <footer className="cpg-actions">
            <button className="btn btn-primary" onClick={run}>
              <Play /> Run
            </button>
            <button className="btn btn-secondary" onClick={stepThrough}>
              <Eye /> Run step by step
            </button>
            <button className="btn btn-ghost" onClick={() => create('My program')}>
              <RotateCcw /> New
            </button>
            <span className={`cpg-engine ${memEngine ? 'mem' : ''}`} title={memEngine ? 'Your code uses pointers, structs or the heap: step by step shows addresses and arrows.' : 'Step by step shows each variable as a box.'}>
              {memEngine ? 'memory view' : 'variables view'}
            </span>
            <span className="cpg-kbd muted text-xs">
              <kbd>Ctrl</kbd> + <kbd>Enter</kbd> runs · saves by itself
            </span>
          </footer>
          {toast && (
            <div className="cpg-toast" role="status">
              <CheckCircle2 /> {toast}
            </div>
          )}
        </section>

        {/* ---------------- input + output ---------------- */}
        <div className="cpg-side">
          <section className={`cpg-input ${usesInput ? '' : 'off'}`}>
            <label htmlFor="cpg-in">
              <Keyboard /> Input <small>(what the user types for scanf)</small>
            </label>
            <textarea id="cpg-in" className="cpg-in" value={input} onChange={(e) => setInput(e.target.value)} placeholder={usesInput ? 'Example: 78 85 92' : 'Your program does not read input.'} rows={2} spellCheck={false} />
          </section>

          <section className={`cpg-out ${result ? (ok ? 'ok' : 'bad') : ''}`} aria-live="polite">
            <header className="cpg-bar">
              <Terminal />
              <b>Output</b>
              {result && (
                <span className={`cpg-status ${ok ? 'ok' : 'bad'}`}>
                  {ok ? (
                    <>
                      <CheckCircle2 /> Finished
                    </>
                  ) : (
                    <>
                      <AlertTriangle /> Error
                    </>
                  )}
                </span>
              )}
            </header>
            <pre key={ranAt} className="cpg-console">
              {result ? result.out || (ok ? '(the program printed nothing)' : '') : <span className="muted">Press Run to see what your program prints.</span>}
            </pre>
            {result?.error && (
              <div className="cpg-error">
                <Robot mood="sad" size={40} />
                <div>
                  <b>{result.errorLine ? `Problem near line ${result.errorLine}` : 'Your program stopped'}</b>
                  <p>{result.error}</p>
                  <button className="btn btn-ghost btn-sm" onClick={stepThrough}>
                    <Eye /> Watch it step by step to find the problem
                  </button>
                </div>
              </div>
            )}
            {ok && (
              <div className="cpg-okline">
                <Robot mood="celebrate" size={36} />
                <span>Ran in {result.steps} steps. Want to see how? Press Run step by step.</span>
              </div>
            )}
          </section>

          <details className="cpg-help">
            <summary>
              <Lightbulb /> What C can I use here?
            </summary>
            <ul>
              <li>
                <b>Works:</b> int, float, double, char, arrays (1D and 2D), strings, printf, scanf, if / else, switch, for, while, do-while, break, continue, your own functions, recursion, pointers, structs, malloc and free.
              </li>
              <li>
                <b>Also works:</b> #define, const, unsigned, the ? : operator, global variables, common string.h (strlen, strcpy, strcmp) and math.h (sqrt, pow) functions.
              </li>
              <li>
                <b>Not yet:</b> long and long long, files (fopen), multiple files, and very long programs (it stops after 20,000 steps to catch endless loops).
              </li>
              <li>This playground explains C for learning. For a full compiler, use GCC on your computer or your college lab.</li>
            </ul>
          </details>
        </div>
      </div>

      {stepping && (
        <section className="cpg-step" ref={stepRef}>
          {stepEngine === 'mem' ? (
            <MemRunner key={stepKey} id={`cpg-${stepKey}`} file="main.c" lines={lines} input={input} maxSteps={4000} goal="Your program, one line at a time. Press Play or Next." />
          ) : (
            <ProgramRunner key={stepKey} id={`cpg-${stepKey}`} file="main.c" lines={lines} input={input} maxSteps={4000} goal="Your program, one line at a time. Press Play or Next." />
          )}
        </section>
      )}

      <p className="muted text-sm">
        Curious about Python too? The older <Link to="/app/playground/python">Python playground</Link> is still here as a bonus.
      </p>
    </div>
  );
}
