import { useMemo, useRef, type ReactNode } from 'react';
import { Check, X } from 'lucide-react';
import { PlayBar, usePlayer } from '@/components/learn/PlayBar';
import { Robot, type RobotMood } from '@/components/learn/Robot';
import { highlight } from '@/lib/highlight';
import { fmtVal } from '@/lib/cexpr';
import type { ProgStep } from '@/lib/cprog';
import { diffLines, eventsOf, firstDiff, norm, runC, stripEcho, type CMsg, type Fix, type TestResult } from '@/lib/cbugs';
import { useProgress } from '@/lib/progress';

// ---------------------------------------------------------------------------
// code
// ---------------------------------------------------------------------------

/** C code with line numbers. `lit` is the running line; `marks` colours whole lines. */
export function DCode({
  code,
  lit = -1,
  marks = {},
  onPick,
  className = '',
}: {
  code: string[];
  lit?: number;
  marks?: Record<number, 'bad' | 'good' | 'warn' | 'pick' | 'dim'>;
  onPick?: (k: number) => void;
  className?: string;
}) {
  return (
    <div className={`dbg-code ${onPick ? 'pickable' : ''} ${className}`} role={onPick ? 'list' : undefined}>
      {code.map((l, k) => {
        const cls = `dbg-line ${k === lit ? 'on' : ''} ${marks[k] ?? ''}`;
        const inner = (
          <>
            <span className="dbg-ln">{k + 1}</span>
            <code>{l ? highlight(l, 'c') : ' '}</code>
          </>
        );
        return onPick ? (
          <button key={k} className={cls} onClick={() => onPick(k)} disabled={!l.trim()} aria-label={`Line ${k + 1}: ${l.trim()}`}>
            {inner}
          </button>
        ) : (
          <div key={k} className={cls}>
            {inner}
          </div>
        );
      })}
    </div>
  );
}

/** The fixed program shown as a diff: removed lines in red, new lines in green. */
export function DiffView({ code, fixes }: { code: string[]; fixes: Fix[] }) {
  const rows = diffLines(code, fixes);
  return (
    <div className="dbg-code dbg-diff">
      {rows.map((r, k) => (
        <div key={k} className={`dbg-line ${r.mark}`} style={r.mark !== 'same' ? { animationDelay: `${(k % 6) * 0.08}s` } : undefined}>
          <span className="dbg-ln">{r.mark === 'add' ? '' : r.n}</span>
          <span className="dbg-sign">{r.mark === 'del' ? '−' : r.mark === 'add' ? '+' : ''}</span>
          <code>{r.text ? highlight(r.text, 'c') : ' '}</code>
        </div>
      ))}
    </div>
  );
}

// ---------------------------------------------------------------------------
// the compiler's messages, gcc style
// ---------------------------------------------------------------------------

export function GccLine({ m, file = 'main.c', code, caret = true }: { m: CMsg; file?: string; code?: string[]; caret?: boolean }) {
  const src = code?.[m.line];
  return (
    <div className={`gcc-msg ${m.level}`}>
      <div>
        <b className="gcc-loc">
          {file}:{m.line + 1}:{m.col}:
        </b>{' '}
        <b className={`gcc-kind ${m.level}`}>{m.level}:</b> <span>{m.text}</span>
      </div>
      {caret && src !== undefined && (
        <pre className="gcc-src">
          {String(m.line + 1).padStart(4)} | {src}
          {'\n'}
          {'     | '}
          {' '.repeat(Math.max(0, m.col - 1))}
          <span className={`gcc-caret ${m.level}`}>^</span>
        </pre>
      )}
    </div>
  );
}

/** A terminal running gcc -Wall, then (when it builds) the program. */
export function Terminal({ msgs, code, upto = msgs.length, built, run, out, crashed, file = 'main.c' }: { msgs: CMsg[]; code: string[]; upto?: number; built?: boolean; run?: boolean; out?: string; crashed?: string; file?: string }) {
  const errs = msgs.filter((m) => m.level === 'error').length;
  const warns = msgs.length - errs;
  return (
    <div className="dbg-term" aria-label="Terminal">
      <div className="dbg-term-cmd">
        <span>$</span> gcc -Wall {file}
      </div>
      {msgs.slice(0, upto).map((m, k) => (
        <GccLine key={k} m={m} code={code} file={file} />
      ))}
      {built !== undefined && upto >= msgs.length && (
        <div className={`dbg-term-sum ${errs ? 'error' : warns ? 'warning' : 'ok'}`}>
          {errs ? `✗ ${errs} error${errs > 1 ? 's' : ''}: build FAILED. Nothing runs.` : warns ? `⚠ built with ${warns} warning${warns > 1 ? 's' : ''}` : '✓ built: 0 errors, 0 warnings'}
        </div>
      )}
      {run && (
        <>
          <div className="dbg-term-cmd">
            <span>$</span> ./a.out
          </div>
          <pre className="dbg-term-out">
            {out}
            {crashed && <span className="dbg-term-crash">{crashed}</span>}
          </pre>
        </>
      )}
    </div>
  );
}

/** One message, taken apart: file, line, column, kind, text. */
export function MsgAnatomy({ m }: { m: CMsg }) {
  const parts = [
    { t: 'main.c', k: 'file', say: 'the file' },
    { t: String(m.line + 1), k: 'line', say: 'line number' },
    { t: String(m.col), k: 'col', say: 'column (letter position)' },
    { t: m.level, k: m.level, say: m.level === 'error' ? 'error: it will NOT build' : 'warning: it builds, but something is fishy' },
    { t: m.text, k: 'text', say: 'what the compiler expected' },
  ];
  return (
    <div className="dbg-anat">
      {parts.map((p, i) => (
        <span key={i} className={`dbg-anat-part ${p.k}`} style={{ animationDelay: `${i * 0.35}s` }}>
          <code>
            {p.t}
            {i < 4 ? ':' : ''}
          </code>
          <small>{p.say}</small>
        </span>
      ))}
    </div>
  );
}

// ---------------------------------------------------------------------------
// memory chips for one step of a run
// ---------------------------------------------------------------------------

function Chips({ s }: { s?: ProgStep }) {
  if (!s) return <div className="dbg-chips muted text-sm">No boxes yet.</div>;
  const st = s.state;
  const names = st.order.filter((n) => st.env[n] || st.arrays[n] || st.strings[n] !== undefined);
  if (!names.length) return <div className="dbg-chips muted text-sm">No boxes yet.</div>;
  return (
    <div className="dbg-chips">
      {names.map((n) => {
        const arr = st.arrays[n];
        let v: string;
        if (st.strings[n] !== undefined) v = `"${st.strings[n]}"`;
        else if (arr) {
          const size = arr.dims.reduce((a, b) => a * b, 1);
          v = arr.dims.length === 1 && size <= 8 ? Array.from({ length: size }, (_, i) => (st.garbage.includes(`${n}[${i}]`) ? '?' : fmtVal(st.env[`${n}[${i}]`]))).join(' ') : `${size} boxes`;
        } else v = st.garbage.includes(n) ? '?' : fmtVal(st.env[n]);
        const changed = s.changed.includes(n) || s.changed.some((c) => c.startsWith(n + '['));
        return (
          <span key={n + v} className={`dbg-chip ${changed ? 'new' : ''} ${v === '?' ? 'garbage' : ''}`}>
            <small>{n}</small>
            <b>{v}</b>
          </span>
        );
      })}
    </div>
  );
}

// ---------------------------------------------------------------------------
// BugRun: compile + run, frame by frame
// ---------------------------------------------------------------------------

interface RunFrame {
  line: number;
  say: string;
  mood: RobotMood;
  upto: number;
  run: boolean;
  step?: ProgStep;
  out?: string;
  crashed?: string;
  verdict?: { ok: boolean; got: string };
}

function buildFrames(code: string[], input: string, expect?: string): { frames: RunFrame[]; msgs: CMsg[]; built: boolean } {
  const r = runC(code, input, 120);
  const frames: RunFrame[] = [{ line: -1, say: 'First, the compiler (gcc) reads the whole program. -Wall means: warn me about everything suspicious.', mood: 'think', upto: 0, run: false }];
  r.msgs.forEach((m, k) => frames.push({ line: m.line, say: m.plain, mood: m.level === 'error' ? 'sad' : 'think', upto: k + 1, run: false }));
  if (!r.built) {
    frames.push({ line: r.errors[0].line, say: 'Build FAILED, so the program never runs. Fix the FIRST error, then compile again.', mood: 'sad', upto: r.msgs.length, run: false });
    return { frames, msgs: r.msgs, built: false };
  }
  frames.push({ line: -1, say: r.warnings.length ? 'It built, but with warnings. A warning is gcc saying "are you SURE?". Let us run it and see.' : 'It built with no errors and no warnings. Now run it: ./a.out', mood: r.warnings.length ? 'think' : 'happy', upto: r.msgs.length, run: true, out: '' });
  let steps = r.steps.filter((s) => s.kind !== 'start');
  let cut = false;
  if (steps.length > 34) {
    steps = [...steps.slice(0, 26), ...steps.slice(-2)];
    cut = true;
  }
  steps.forEach((s, k) => {
    if (cut && k === 26) frames.push({ line: s.line, say: '… it keeps going like this, round after round …', mood: 'work', upto: r.msgs.length, run: true, step: s, out: s.out });
    const isErr = s.kind === 'error';
    frames.push({
      line: s.line,
      say: s.note.replace(/^Error:\s*/, ''),
      mood: isErr ? 'sad' : s.kind === 'end' ? 'happy' : s.kind === 'check' ? 'think' : 'work',
      upto: r.msgs.length,
      run: true,
      step: s,
      out: s.out,
      crashed: isErr
        ? s.note.includes('INFINITE')
          ? '^C  (stopped: it would run forever)'
          : s.note.includes('Segmentation')
            ? 'Segmentation fault (core dumped)'
            : `💥 ${s.note.replace(/^Error:\s*/, '').split(/[.!](\s|$)/)[0]}${s.note.includes('OUT OF BOUNDS') ? ' (real C reads garbage or crashes)' : ''}`
        : undefined,
    });
  });
  if (expect !== undefined) {
    const got = norm(stripEcho(r.out, input));
    const ok = !r.crashed && got.replace(/\s+/g, ' ') === norm(expect).replace(/\s+/g, ' ');
    const last = frames[frames.length - 1];
    frames.push({ ...last, say: ok ? `Correct! It printed exactly what we wanted.` : `It should print "${norm(expect)}", but it ${r.crashed ? 'did not finish' : `printed "${got || 'nothing'}"`}. That is the bug we must hunt.`, mood: ok ? 'celebrate' : 'sad', verdict: { ok, got } });
  }
  return { frames, msgs: r.msgs, built: true };
}

export function BugRun({ id, code, input = '', expect, marks, ms = 1500 }: { id: string; code: string[]; input?: string; expect?: string; marks?: Record<number, 'bad' | 'good' | 'warn' | 'pick' | 'dim'>; ms?: number }) {
  const { award } = useProgress();
  const { frames, msgs, built } = useMemo(() => buildFrames(code, input, expect), [code, input, expect]);
  const p = usePlayer(frames.length, ms, () => award(`bugrun-${id}`, 3, 'Watched a bug run'));
  const f = frames[Math.min(p.t, frames.length - 1)];
  return (
    <div className="scene viz dbg-run">
      <PlayBar p={p} />
      <div className="dbg-run-grid">
        <DCode code={code} lit={f.line} marks={marks} />
        <div className="dbg-run-side">
          <Terminal msgs={msgs} code={code} upto={f.upto} built={f.upto >= msgs.length && p.t > 0 ? built : undefined} run={f.run} out={f.out} crashed={f.crashed} />
          {f.run && (
            <div>
              <span className="label">Memory</span>
              <Chips s={f.step} />
            </div>
          )}
          {input && (
            <div className="text-xs muted">
              Typed input: <code>{input}</code>
            </div>
          )}
          {f.verdict && (
            <div className={`dbg-verdict ${f.verdict.ok ? 'ok' : 'bad'} anim-pop`}>
              {f.verdict.ok ? <Check /> : <X />}
              <span>
                <small>should print</small> <code>{norm(expect ?? '')}</code>
              </span>
              <span>
                <small>printed</small> <code>{f.verdict.got || '(nothing)'}</code>
              </span>
            </div>
          )}
        </div>
      </div>
      <div className="viz-caption">
        <Robot mood={f.mood} size={40} />
        <span key={p.t} className="anim-fade-up">
          {f.say}
        </span>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// DiffTrace: the buggy run next to the correct run; the first difference is the bug
// ---------------------------------------------------------------------------

export function DiffTrace({ id, code, fixed, input, watch, say, ms = 1400 }: { id: string; code: string[]; fixed: string[]; input: string; watch: string[]; say: string; ms?: number }) {
  const { award } = useProgress();
  const { rows, diff } = useMemo(() => {
    const a = eventsOf(runC(code, input, 400).steps, watch);
    const b = eventsOf(runC(fixed, input, 400).steps, watch);
    const d = firstDiff(a, b);
    const n = d < 0 ? a.length : d + 1;
    // boxes that hold the same garbage in both runs (declared, not yet read) are noise: hide them
    const all = Array.from({ length: n }, (_, i) => ({ a: a[i], b: b[i] }));
    const rows = all.filter((r, i) => i === n - 1 || !(r.a?.key === r.b?.key && r.a?.value.startsWith('?')));
    return { rows, diff: d < 0 ? -1 : rows.length - 1 };
  }, [code, fixed, input, watch]);
  const p = usePlayer(rows.length + 1, ms, () => award(`difftrace-${id}`, 5, 'Found the first wrong value'));
  const shown = p.t;
  const cur = rows[Math.min(shown, rows.length) - 1];
  const found = shown >= rows.length && diff >= 0;
  const body = useRef<HTMLDivElement>(null);
  const fmt = (e?: (typeof rows)[number]['a']) => (e ? (e.kind === 'var' ? `${e.label} = ${e.value}` : e.kind === 'check' ? `check ${e.value}` : e.label === 'stops' ? e.value : `prints "${e.value}"`) : '— (nothing: it already stopped)');
  return (
    <div className="scene viz dbg-dt">
      <PlayBar p={p} label="Row" />
      <div className="dbg-run-grid">
        <DCode code={code} lit={cur?.a?.line ?? -1} marks={found && rows[diff].a ? { [rows[diff].a!.line]: 'bad' } : {}} />
        <div className="dbg-dt-table" ref={body}>
          <div className="dbg-dt-head">
            <span>line</span>
            <span>your program</span>
            <span>should be</span>
            <span />
          </div>
          {rows.slice(0, shown).map((r, i) => {
            const same = r.a?.key === r.b?.key;
            return (
              <div key={i} className={`dbg-dt-row anim-fade-up ${same ? 'same' : 'diff'} ${i === shown - 1 ? 'cur' : ''}`}>
                <span className="dbg-ln">{r.a ? r.a.line + 1 : '–'}</span>
                <code>{fmt(r.a)}</code>
                <code>{fmt(r.b)}</code>
                <span>{same ? <Check /> : <X />}</span>
              </div>
            );
          })}
          {shown === 0 && <div className="muted text-sm" style={{ padding: 12 }}>Press play. Bit runs both programs with input <code>{input || '(none)'}</code> and compares every value, one by one.</div>}
        </div>
      </div>
      <div className="viz-caption">
        <Robot mood={found ? 'celebrate' : shown ? 'think' : 'wave'} size={40} />
        <span key={p.t} className="anim-fade-up">
          {found ? (
            <>
              <b>Found it! </b>
              {say}
            </>
          ) : cur ? (
            cur.a?.key === cur.b?.key ? (
              <>
                Line {cur.a!.line + 1}: <code>{fmt(cur.a)}</code>. That matches what it should be. Next…
              </>
            ) : null
          ) : (
            'Two programs, same input: the buggy one, and the correct one. Watch for the FIRST row that does not match.'
          )}
        </span>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// TokenScene: how the compiler reads a line, word by word
// ---------------------------------------------------------------------------

export function TokenScene({ id, code, tokens, line }: { id: string; code: string[]; line: number; tokens: { t: string; say: string; bad?: boolean; line?: number }[] }) {
  const { award } = useProgress();
  const p = usePlayer(tokens.length + 1, 1500, () => award(`tokens-${id}`, 5, 'Watched the compiler read'));
  const k = p.t - 1;
  const tok = tokens[k];
  return (
    <div className="scene viz">
      <PlayBar p={p} label="Word" />
      <div className="dbg-run-grid">
        <DCode code={code} lit={tok ? (tok.line ?? line) : -1} marks={tok?.bad ? { [line]: 'bad' } : {}} />
        <div className="dbg-tokens-wrap">
          <span className="label">The compiler reads one word at a time</span>
          <div className="dbg-tokens">
            {tokens.map((t, i) => (
              <span key={i} className={`dbg-token ${i < k ? 'read' : ''} ${i === k ? 'cur' : ''} ${i === k && t.bad ? 'bad' : ''} ${i > k ? 'todo' : ''}`}>
                {t.t}
              </span>
            ))}
            {k >= 0 && !tok?.bad && <span className="dbg-token-expect">expects: ; or operator</span>}
          </div>
          {tok?.bad && <div className="dbg-token-boom anim-pop">expected &apos;;&apos; before &apos;{tok.t}&apos;</div>}
        </div>
      </div>
      <div className="viz-caption">
        <Robot mood={tok?.bad ? 'sad' : tok ? 'think' : 'wave'} size={40} />
        <span key={p.t} className="anim-fade-up">
          {tok ? tok.say : 'Press play to watch gcc read the line like a sentence: word by word.'}
        </span>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// tests
// ---------------------------------------------------------------------------

export function TestTable({ results, title = 'program printed' }: { results: TestResult[]; title?: string }) {
  return (
    <div className="we-tests-wrap">
      <table className="pg-table we-tests dbg-tests">
        <thead>
          <tr>
            <th>test</th>
            <th>input</th>
            <th>expected</th>
            <th>{title}</th>
            <th />
          </tr>
        </thead>
        <tbody>
          {results.map((r) => (
            <tr key={r.name} className={r.pass ? '' : 'fail-row'}>
              <td>{r.name}</td>
              <td>
                <code>{r.input || '–'}</code>
              </td>
              <td>
                <pre>{r.expect}</pre>
              </td>
              <td>
                <pre>{r.got}</pre>
              </td>
              <td className={r.pass ? 'pass' : 'fail'}>{r.pass ? '✓ pass' : '✗ fail'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ---------------------------------------------------------------------------
// editor
// ---------------------------------------------------------------------------

export function CodeEditor({ code, setCode, label = 'Your C program' }: { code: string; setCode: (c: string) => void; label?: string }) {
  const gutter = useRef<HTMLDivElement>(null);
  const lines = code.split('\n');
  return (
    <div className="codelab-editor">
      <div className="codelab-area">
        <div className="codelab-gutter" ref={gutter} aria-hidden>
          {lines.map((_, k) => (
            <div key={k}>{k + 1}</div>
          ))}
        </div>
        <textarea
          className="codelab-text"
          value={code}
          spellCheck={false}
          aria-label={label}
          onChange={(e) => setCode(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Tab') {
              e.preventDefault();
              const ta = e.currentTarget;
              const { selectionStart: a, selectionEnd: b } = ta;
              setCode(code.slice(0, a) + '    ' + code.slice(b));
              requestAnimationFrame(() => (ta.selectionStart = ta.selectionEnd = a + 4));
            }
          }}
          onScroll={(e) => {
            if (gutter.current) gutter.current.scrollTop = e.currentTarget.scrollTop;
          }}
          rows={Math.max(10, Math.min(24, lines.length + 1))}
        />
      </div>
    </div>
  );
}

export function Feedback({ ok, children }: { ok: boolean; children: ReactNode }) {
  return (
    <div className={`gym-fb ${ok ? 'ok' : 'bad'} anim-fade-up`}>
      {ok ? <Check /> : <X />}
      <span>{children}</span>
    </div>
  );
}
