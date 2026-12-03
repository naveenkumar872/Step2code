import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, Clock, Eye, Lightbulb, Play, RotateCcw, Send, Trophy, X } from 'lucide-react';
import { PageHeader } from '@/components/ui/Card';
import { Confetti, Robot } from '@/components/learn/Robot';
import { ProgramRunner } from '@/components/learn/ProgramRunner';
import { ResetButton } from '@/components/gym/ResetButton';
import { BugRun, CodeEditor, DCode, DiffView, Feedback, Terminal, TestTable } from '@/components/debug/DebugKit';
import { applyFixes, compileCheck, firstRowDiff, fixLines, norm, roundsOf, runC, runTests, stripEcho, type CMsg, type TestResult } from '@/lib/cbugs';
import { useProgress } from '@/lib/progress';
import { countDone, markDebug, resetDebug, saveDebugCode, saveMock, useDebug, type MockResult } from '@/lib/debugStore';
import { assemble, AUTO, OUTPUT, type AutoFix, type OutputQ } from '@/data/debug/interview';
import type { ReadItem, SpotItem, TraceItem } from '@/data/debug/tracks';
import { Gate, Paywall } from '@/components/paywall/Paywall';
import { ContentLoading } from '@/components/paywall/ContentBoundary';
import { LISTS, useList } from '@/content/lists';
import { debugNeed } from '@/lib/access';

const mmss = (s: number) => `${Math.floor(Math.max(0, s) / 60)}:${String(Math.max(0, s) % 60).padStart(2, '0')}`;

/** Seconds left on a countdown that starts when the component mounts (or when `key` changes). */
function useCountdown(total: number, running = true) {
  const [left, setLeft] = useState(total);
  const start = useRef(Date.now());
  useEffect(() => {
    if (!running) return;
    start.current = Date.now();
    setLeft(total);
  }, [total, running]);
  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => setLeft(total - Math.floor((Date.now() - start.current) / 1000)), 500);
    return () => window.clearInterval(id);
  }, [total, running]);
  return left;
}

function Timer({ left, total }: { left: number; total: number }) {
  return (
    <span className={`dbg-timer ${left <= 0 ? 'over' : left < 60 ? 'low' : ''}`} role="timer" aria-label="Time left">
      <Clock /> {left <= 0 ? "Time's up" : mmss(left)}
      <span className="dbg-timer-bar">
        <span style={{ width: `${Math.max(0, (left / total) * 100)}%` }} />
      </span>
    </span>
  );
}

function Back() {
  return (
    <Link to="/app/debug" className="btn btn-ghost btn-sm">
      <ArrowLeft /> Bug Hunt home
    </Link>
  );
}

function Pills({ ids, cur, done, go }: { ids: string[]; cur: number; done: (id: string) => boolean; go: (k: number) => void }) {
  return (
    <div className="dbg-pills">
      {ids.map((id, k) => (
        <button key={id} className={`dbg-pill ${k === cur ? 'cur' : ''} ${done(id) ? 'done' : ''}`} onClick={() => go(k)} aria-label={`Question ${k + 1}`}>
          {done(id) ? <Check /> : k + 1}
        </button>
      ))}
    </div>
  );
}

// ===========================================================================
// 1. Predict the output
// ===========================================================================

function OutputCard({ q, onRight }: { q: OutputQ; onRight: () => void }) {
  const [pick, setPick] = useState<number | null>(null);
  const [watch, setWatch] = useState(false);
  const ok = pick === q.answer;
  return (
    <div className="stack-sm" style={{ gap: 12 }}>
      <div className="row" style={{ gap: 8, flexWrap: 'wrap' }}>
        <span className={`badge we-level ${q.level === 'Easy' ? 'simple' : q.level.toLowerCase()}`}>{q.level}</span>
        <span className="badge">{q.topic}</span>
      </div>
      <DCode code={q.code} />
      <b>What will this program print?</b>
      <div className="dbg-options">
        {q.options.map((o, i) => (
          <button
            key={o}
            className={`gym-choice dbg-opt ${pick !== null && i === q.answer ? 'right' : ''} ${pick === i && !ok ? 'wrong' : ''}`}
            disabled={pick !== null}
            onClick={() => {
              setPick(i);
              if (i === q.answer) onRight();
            }}
          >
            <span className="dbg-opt-letter">{String.fromCharCode(65 + i)}</span>
            <code>{o}</code>
          </button>
        ))}
      </div>
      {pick !== null && (
        <>
          {ok ? (
            <div className="gym-fb ok anim-pop" style={{ position: 'relative' }}>
              <Confetti count={10} />
              <Robot mood="celebrate" size={40} />
              <span>
                <b>Correct! </b>
                {q.why}
              </span>
            </div>
          ) : (
            <Feedback ok={false}>
              <b>The answer is {String.fromCharCode(65 + q.answer)}: {q.options[q.answer]}. </b>
              {q.why}
            </Feedback>
          )}
          <div className="dbg-trap">
            <b>The trap:</b> {q.trap}
          </div>
          <div className="row" style={{ gap: 8, flexWrap: 'wrap' }}>
            {q.run !== false && (
              <button className="btn btn-secondary btn-sm" onClick={() => setWatch((w) => !w)}>
                <Play /> {watch ? 'Hide' : 'Watch it run line by line'}
              </button>
            )}
            {!ok && (
              <button
                className="btn btn-ghost btn-sm"
                onClick={() => {
                  setPick(null);
                  setWatch(false);
                }}
              >
                <RotateCcw /> Try again
              </button>
            )}
          </div>
          {watch && <ProgramRunner id={`output-${q.id}`} file="question.c" lines={q.code} goal="Watch every value change. The output appears at the bottom." maxSteps={2000} />}
        </>
      )}
    </div>
  );
}

export function OutputPage() {
  const d = useDebug();
  const { award } = useProgress();
  const [i, setI] = useState(0);
  const [gen, setGen] = useState(0);
  const q = OUTPUT[i]; // public: id, topic, level
  const full = useList(LISTS.output); // the real questions, downloaded
  const qFull = full.items?.find((x) => x.id === q.id);
  const go = (k: number) => {
    setI(k);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  return (
    <div className="stack">
      <PageHeader crumbs={['Debug lab', 'Interview', 'Predict the output']} title="Predict the output" description="The most common question in placement tests: read a short C program and say exactly what it prints. 25 questions with the classic traps, easy to hard." actions={<Back />} />
      <div className="row" style={{ justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
        <div className="dbg-how">
          <Robot mood="talk" size={36} />
          <span>Do not guess. Trace it like the computer: line by line, writing each box’s value on paper. Watch for ++, integer division, missing break and short-circuit.</span>
        </div>
        <ResetButton
          label="Reset Predict the output"
          what="in Predict the output"
          count={countDone(d, 'output:')}
          onReset={() => {
            resetDebug('output:');
            setGen((g) => g + 1);
          }}
        />
      </div>
      <div className="row" style={{ gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
        <Pills ids={OUTPUT.map((x) => x.id)} cur={i} done={(id) => d.done.includes(`output:${id}`)} go={go} />
        <span className="gym-track-count">
          {countDone(d, 'output:')} / {OUTPUT.length}
        </span>
      </div>
      <div className="we-body" key={`${q.id}-${gen}`}>
        <h2 className="we-step-title">Question {i + 1}</h2>
        <Gate need={debugNeed(i)} what="This question">
          {qFull ? (
            <OutputCard
              q={qFull}
              onRight={() => {
                markDebug(`output:${q.id}`);
                award(`debug-output-${q.id}`, 10, 'Predicted the output');
              }}
            />
          ) : full.items === null ? (
            <ContentLoading what="question" />
          ) : (
            <Paywall need={debugNeed(i)} what="This question" />
          )}
        </Gate>
      </div>
      <div className="row we-nav" style={{ justifyContent: 'space-between' }}>
        <button className="btn btn-ghost" onClick={() => go(i - 1)} disabled={i === 0}>
          <ArrowLeft /> Back
        </button>
        {i < OUTPUT.length - 1 ? (
          <button className="btn btn-primary" onClick={() => go(i + 1)}>
            Next question ({i + 2}/{OUTPUT.length}) <ArrowRight />
          </button>
        ) : (
          <Link to="/app/debug/automata" className="btn btn-primary">
            Next: Automata Fix <ArrowRight />
          </Link>
        )}
      </div>
      <Link to="/app/debug" className="btn btn-ghost btn-sm" style={{ width: 'fit-content' }}>
        <ArrowLeft /> Bug Hunt home
      </Link>
    </div>
  );
}

// ===========================================================================
// 2. Automata Fix
// ===========================================================================

interface AutoRun {
  kind: 'run' | 'submit';
  msgs: CMsg[];
  errs: number;
  results: (TestResult & { hidden?: boolean })[];
}

/** Compile + run every test against the student's function. Messages are moved to the function's own line numbers. */
function runAuto(p: AutoFix, code: string[], withHidden: boolean): AutoRun {
  const tests = p.tests.filter((t) => withHidden || !t.hidden);
  const first = assemble(p, code, p.tests[0]);
  const msgs = compileCheck(first.lines)
    .filter((m) => m.line >= first.offset && m.line < first.offset + code.length)
    .map((m) => ({ ...m, line: m.line - first.offset, plain: m.plain.replace(/line (\d+)/g, (_, n) => `line ${Number(n) - first.offset}`) }));
  const errs = compileCheck(first.lines).filter((m) => m.level === 'error').length;
  const results = tests.map((t) => ({ ...runTests(assemble(p, code, t).lines, [{ name: t.name, input: '', expect: t.expect }])[0], hidden: t.hidden }));
  return { kind: withHidden ? 'submit' : 'run', msgs, errs, results };
}

function AutoPlayer({ p, saved, onSolved }: { p: AutoFix; saved?: string; onSolved: () => void }) {
  const start = p.code.join('\n');
  const [code, setCodeState] = useState(saved ?? start);
  const [res, setRes] = useState<AutoRun | null>(null);
  const [submits, setSubmits] = useState(0);
  const [hints, setHints] = useState(0);
  const [watch, setWatch] = useState<number | null>(null);
  const [showFix, setShowFix] = useState(false);
  const left = useCountdown(p.minutes * 60);
  const lines = code.replace(/\t/g, '    ').split('\n');
  const setCode = (c: string) => {
    setCodeState(c);
    setRes(null);
    saveDebugCode(`auto:${p.id}`, c);
  };
  const go = (submit: boolean) => {
    const r = runAuto(p, lines, submit);
    setRes(r);
    if (submit) {
      setSubmits((s) => s + 1);
      if (!r.errs && r.msgs.length === 0 && r.results.every((x) => x.pass)) onSolved();
    }
  };
  const passed = res?.results.filter((r) => r.pass).length ?? 0;
  const failing = res?.results.find((r) => !r.pass && !r.hidden) ?? null;
  const watchTest = p.tests.find((t) => t.name === failing?.name) ?? p.tests[0];
  return (
    <div className="stack-sm" style={{ gap: 12 }}>
      <div className="dbg-auto-head">
        <div className="pr-format" style={{ flex: 1 }}>
          <span>Task:</span> {p.task}
        </div>
        <Timer left={left} total={p.minutes * 60} />
      </div>
      <div className="row" style={{ gap: 8, flexWrap: 'wrap' }}>
        <span className={`badge we-level ${p.level === 'Easy' ? 'simple' : p.level.toLowerCase()}`}>{p.level}</span>
        <span className="badge badge-brand">
          {p.bugs} bug{p.bugs > 1 ? 's' : ''}
        </span>
        <span className="badge">
          {p.tests.filter((t) => !t.hidden).length} visible + {p.tests.filter((t) => t.hidden).length} hidden tests
        </span>
        <span className="badge">{p.minutes} min</span>
      </div>
      {left <= 0 && <Feedback ok={false}>Time&apos;s up! In a real test your code would be submitted now. Keep going here: this is practice.</Feedback>}
      <p className="text-sm muted">Edit only the function. main() is hidden, like in the real test: it calls your function with each test.</p>
      <CodeEditor code={code} setCode={setCode} label="The function to fix" />
      <div className="row" style={{ gap: 8, flexWrap: 'wrap' }}>
        <button className="btn btn-secondary btn-sm" onClick={() => go(false)}>
          <Play /> Compile &amp; run
        </button>
        <button className="btn btn-primary btn-sm" onClick={() => go(true)}>
          <Send /> Submit (all tests)
        </button>
        <button className="btn btn-ghost btn-sm" onClick={() => setWatch(Date.now())}>
          <Eye /> Watch it run
        </button>
        <button className="btn btn-ghost btn-sm" onClick={() => setHints((h) => Math.min(p.hints.length, h + 1))} disabled={hints >= p.hints.length}>
          <Lightbulb /> Hint {hints < p.hints.length ? `(${hints}/${p.hints.length})` : ''}
        </button>
        <button className="btn btn-ghost btn-sm" onClick={() => setCode(start)} disabled={code === start}>
          <RotateCcw /> Start over
        </button>
        {submits >= 2 && (
          <button className="btn btn-ghost btn-sm" onClick={() => setShowFix((s) => !s)}>
            <Eye /> {showFix ? 'Hide' : 'Show'} the fix
          </button>
        )}
      </div>
      {hints > 0 && (
        <ol className="dbg-hints">
          {p.hints.slice(0, hints).map((h) => (
            <li key={h} className="anim-fade-up">
              {h}
            </li>
          ))}
        </ol>
      )}
      {res && (
        <>
          {res.msgs.length > 0 && <Terminal msgs={res.msgs} code={lines} built={!res.errs} file="solution.c" />}
          {!res.errs && (
            <>
              {res.kind === 'submit' && (
                <div className={`dbg-score ${passed === res.results.length ? 'ok' : ''}`}>
                  <Trophy />
                  <b>
                    {passed} / {res.results.length}
                  </b>{' '}
                  test cases passed
                </div>
              )}
              <TestTable
                results={res.results.map((r) => (r.hidden ? { ...r, input: '(hidden)', expect: r.pass ? '✓' : 'hidden', got: r.pass ? '✓' : 'wrong answer' } : r))}
                title="your function gave"
              />
            </>
          )}
          {res.kind === 'submit' && !res.errs && res.results.every((r) => r.pass) && res.msgs.length === 0 && (
            <div className="gym-fb ok anim-pop" style={{ position: 'relative' }}>
              <Confetti count={12} />
              <Robot mood="celebrate" size={40} />
              <span>
                <b>Accepted! </b>All tests pass, hidden ones too, with 0 warnings. Time used: {mmss(p.minutes * 60 - Math.max(0, left))}.
              </span>
            </div>
          )}
          {res.kind === 'run' && !res.errs && res.results.every((r) => r.pass) && (
            <Feedback ok>The visible tests pass. Now press Submit: the hidden tests check edge cases.</Feedback>
          )}
          {res.kind === 'submit' && !res.errs && !res.results.every((r) => r.pass) && res.results.filter((r) => !r.hidden).every((r) => r.pass) && (
            <Feedback ok={false}>The visible tests pass but a hidden one fails. Think about edge cases: negatives, 0, one element, duplicates.</Feedback>
          )}
          {res.msgs.length > 0 && !res.errs && res.results.every((r) => r.pass) && (
            <Feedback ok={false}>The tests pass but gcc still warns. Fix the warning too.</Feedback>
          )}
        </>
      )}
      {showFix && (
        <>
          <span className="label">One way to fix it</span>
          <DiffView code={p.code} fixes={p.fixes} />
        </>
      )}
      {watch && <BugRun key={watch} id={`auto-${p.id}`} code={assemble(p, lines, watchTest).lines} expect={watchTest.expect} ms={900} />}
    </div>
  );
}

export function AutomataPage() {
  const d = useDebug();
  const { award } = useProgress();
  const [i, setI] = useState(0);
  const [gen, setGen] = useState(0);
  const p = AUTO[i]; // public: id, title, level, minutes
  const full = useList(LISTS.auto); // the real problems, downloaded
  const pFull = full.items?.find((x) => x.id === p.id);
  const go = (k: number) => {
    setI(k);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  return (
    <div className="stack">
      <PageHeader
        crumbs={['Debug lab', 'Interview', 'Automata Fix']}
        title="Automata Fix"
        description="Like the AMCAT / Cocubes Automata Fix round: one function with a bug, a timer, and hidden test cases that check the edge cases."
        actions={<Back />}
      />
      <div className="row" style={{ justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
        <div className="dbg-how">
          <Robot mood="talk" size={36} />
          <span>Read the task, compile, run the visible tests, then think about the edge cases the hidden tests will try (0, negative, one element, duplicates) BEFORE you submit.</span>
        </div>
        <ResetButton
          label="Reset Automata Fix"
          what="in Automata Fix (and your code)"
          count={countDone(d, 'auto:')}
          onReset={() => {
            resetDebug('auto:');
            setGen((g) => g + 1);
          }}
        />
      </div>
      <div className="row" style={{ gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
        <Pills ids={AUTO.map((x) => x.id)} cur={i} done={(id) => d.done.includes(`auto:${id}`)} go={go} />
        <span className="gym-track-count">
          {countDone(d, 'auto:')} / {AUTO.length}
        </span>
      </div>
      <div className="we-body" key={`${p.id}-${gen}`}>
        <h2 className="we-step-title">
          {i + 1}. {p.title}
        </h2>
        <Gate need={debugNeed(i)} what="This Automata Fix problem">
          {pFull ? (
            <AutoPlayer
              p={pFull}
              saved={d.code[`auto:${p.id}`]}
              onSolved={() => {
                markDebug(`auto:${p.id}`);
                award(`debug-auto-${p.id}`, 25, 'Automata Fix accepted');
              }}
            />
          ) : full.items === null ? (
            <ContentLoading what="problem" />
          ) : (
            <Paywall need={debugNeed(i)} what="This Automata Fix problem" />
          )}
        </Gate>
      </div>
      <div className="row we-nav" style={{ justifyContent: 'space-between' }}>
        <button className="btn btn-ghost" onClick={() => go(i - 1)} disabled={i === 0}>
          <ArrowLeft /> Back
        </button>
        {i < AUTO.length - 1 ? (
          <button className="btn btn-primary" onClick={() => go(i + 1)}>
            Next problem ({i + 2}/{AUTO.length}) <ArrowRight />
          </button>
        ) : (
          <Link to="/app/debug/mock" className="btn btn-primary">
            Next: Mock test <ArrowRight />
          </Link>
        )}
      </div>
      <Link to="/app/debug" className="btn btn-ghost btn-sm" style={{ width: 'fit-content' }}>
        <ArrowLeft /> Bug Hunt home
      </Link>
    </div>
  );
}

// ===========================================================================
// 3. Mock test
// ===========================================================================

type MockQ =
  | { cat: 'Output'; q: OutputQ }
  | { cat: 'Spot the bug'; q: SpotItem }
  | { cat: 'Errors'; q: ReadItem }
  | { cat: 'Trace'; q: TraceItem };

const MOCK_SECS = 20 * 60;
const CAT_NAMES = ['Output', 'Spot the bug', 'Errors', 'Trace'] as const;

function pickN<T>(list: T[], n: number): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a.slice(0, n);
}

function newTest(pool: { output: OutputQ[]; spot: SpotItem[]; read: ReadItem[]; trace: TraceItem[] }): MockQ[] {
  return [
    ...pickN(pool.output, 4).map((q) => ({ cat: 'Output' as const, q })),
    ...pickN(pool.spot, 2).map((q) => ({ cat: 'Spot the bug' as const, q })),
    ...pickN(pool.read, 2).map((q) => ({ cat: 'Errors' as const, q })),
    ...pickN(pool.trace, 2).map((q) => ({ cat: 'Trace' as const, q })),
  ];
}

/** The right answer of a question, as an index (option, line or row). */
function rightOf(m: MockQ): number {
  if (m.cat === 'Output') return m.q.answer;
  if (m.cat === 'Errors') return m.q.answer;
  if (m.cat === 'Spot the bug') return fixLines(m.q.code, m.q.fixes)[0];
  const fixed = applyFixes(m.q.code, m.q.fixes);
  return firstRowDiff(roundsOf(runC(m.q.code, m.q.input, 400).steps, m.q.watch), roundsOf(runC(fixed, m.q.input, 400).steps, m.q.watch), m.q.watch);
}
const isRight = (m: MockQ, a: number) => (m.cat === 'Spot the bug' ? fixLines(m.q.code, m.q.fixes).includes(a) : a === rightOf(m));

function MockQuestion({ m, answer, setAnswer, review }: { m: MockQ; answer?: number; setAnswer: (a: number) => void; review?: boolean }) {
  const right = useMemo(() => rightOf(m), [m]);
  const lock = review;
  if (m.cat === 'Output' || m.cat === 'Errors') {
    const q = m.q;
    return (
      <div className="stack-sm" style={{ gap: 10 }}>
        {m.cat === 'Errors' && <Terminal msgs={(q as ReadItem).msgs ?? compileCheck((q as ReadItem).code)} code={(q as ReadItem).code} built={false} />}
        <DCode code={q.code} />
        <b>{m.cat === 'Output' ? 'What will this program print?' : (q as ReadItem).q}</b>
        <div className="dbg-options">
          {q.options.map((o, i) => (
            <button
              key={o}
              disabled={lock}
              className={`gym-choice dbg-opt ${answer === i && !review ? 'picked' : ''} ${review && i === right ? 'right' : ''} ${review && answer === i && i !== right ? 'wrong' : ''}`}
              onClick={() => setAnswer(i)}
            >
              <span className="dbg-opt-letter">{String.fromCharCode(65 + i)}</span>
              {m.cat === 'Output' ? <code>{o}</code> : <span>{o}</span>}
            </button>
          ))}
        </div>
      </div>
    );
  }
  if (m.cat === 'Spot the bug') {
    const q = m.q;
    const got = runC(q.code, q.input, 400);
    const shown = norm(stripEcho(got.out, q.input));
    return (
      <div className="stack-sm" style={{ gap: 10 }}>
        <div className="dbg-symptom-box">
          <div>
            <small>should</small>
            <span>{q.goal}</span>
          </div>
          <div className="ok">
            <small>should print</small>
            <code>{q.expect}</code>
          </div>
          <div className="bad">
            <small>it printed</small>
            <code>{got.crashed ? (got.note.includes('INFINITE') ? '(never stops)' : '(crash)') : shown || '(nothing)'}</code>
          </div>
        </div>
        <b>Click the line that causes the bug.</b>
        <DCode
          code={q.code}
          onPick={lock ? undefined : setAnswer}
          marks={review ? { ...(answer !== undefined ? { [answer]: 'dim' as const } : {}), [right]: 'bad' as const } : answer !== undefined ? { [answer]: 'pick' as const } : {}}
        />
      </div>
    );
  }
  const q = m.q;
  const rows = roundsOf(runC(q.code, q.input, 400).steps, q.watch);
  return (
    <div className="stack-sm" style={{ gap: 10 }}>
      <div className="dbg-symptom-box">
        <div>
          <small>should</small>
          <span>{q.goal}</span>
        </div>
        <div className="ok">
          <small>should print</small>
          <code>{q.expect}</code>
        </div>
      </div>
      <div className="dbg-run-grid">
        <DCode code={q.code} />
        <div className="we-tests-wrap">
          <b className="text-sm">Click the FIRST wrong row.</b>
          <table className="pg-table dbg-trace">
            <thead>
              <tr>
                <th>check</th>
                {q.watch.map((n) => (
                  <th key={n}>{n}</th>
                ))}
                <th>condition</th>
              </tr>
            </thead>
            <tbody>
              {rows.slice(0, 8).map((r, i) => (
                <tr
                  key={i}
                  className={`dbg-trace-row ${answer === i && !review ? 'picked' : ''} ${review && i === right ? 'bad' : ''} ${review && answer === i && i !== right ? 'later' : ''}`}
                  onClick={() => !lock && setAnswer(i)}
                >
                  <td>#{i + 1}</td>
                  {q.watch.map((n) => (
                    <td key={n}>
                      <code>{r.values[n]}</code>
                    </td>
                  ))}
                  <td>
                    <code>{r.check}</code>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

const whyOf = (m: MockQ) => m.q.why;

export function MockPage() {
  const d = useDebug();
  const { award } = useProgress();
  const [test, setTest] = useState<MockQ[] | null>(null);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [i, setI] = useState(0);
  const [result, setResult] = useState<MockResult | null>(null);
  const [startedAt, setStartedAt] = useState(0);
  const left = useCountdown(MOCK_SECS, !!test && !result);
  const best = d.mocks.reduce((b, m) => Math.max(b, m.score), 0);
  // the mock test is Premium: every question list is downloaded in full
  const output = useList(LISTS.output);
  const spot = useList(LISTS.spot);
  const read = useList(LISTS.read);
  const trace = useList(LISTS.trace);
  const pool = output.items && spot.items && read.items && trace.items ? { output: output.items, spot: spot.items, read: read.items, trace: trace.items } : null;

  const submit = () => {
    if (!test) return;
    const cats: Record<string, [number, number]> = {};
    let score = 0;
    test.forEach((m, k) => {
      const ok = answers[k] !== undefined && isRight(m, answers[k]);
      if (ok) score++;
      const c = (cats[m.cat] ??= [0, 0]);
      c[0] += ok ? 1 : 0;
      c[1] += 1;
    });
    const r: MockResult = { date: Date.now(), score, total: test.length, secs: Math.min(MOCK_SECS, Math.round((Date.now() - startedAt) / 1000)), cats };
    setResult(r);
    saveMock(r);
    markDebug(`mock:${r.date}`);
    award(`debug-mock-${r.date}`, score * 5, 'Finished a mock test');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  // time is up: hand in automatically
  useEffect(() => {
    if (test && !result && left <= 0) submit();
  }, [left]); // eslint-disable-line react-hooks/exhaustive-deps

  const begin = () => {
    if (!pool) return;
    setTest(newTest(pool));
    setAnswers({});
    setI(0);
    setResult(null);
    setStartedAt(Date.now());
  };

  // ---------- start screen
  if (!test)
    return (
      <div className="stack">
        <PageHeader crumbs={['Debug lab', 'Interview', 'Mock test']} title="Mock debugging round" description="10 questions, 20 minutes, one try each, no hints: like a real placement test. A new mix every time." actions={<Back />} />
        <div className="dbg-mock-start">
          <Robot mood="wave" size={80} />
          <div className="stack-sm" style={{ gap: 8 }}>
            <b style={{ fontSize: 18 }}>Rules</b>
            <ul className="dbg-rules">
              <li>
                <b>4</b> Predict the output · <b>2</b> Spot the bug · <b>2</b> Read the error · <b>2</b> Expected vs actual
              </li>
              <li>
                <b>20 minutes</b> in total. When time is up, the test is handed in automatically.
              </li>
              <li>You can change an answer until you submit. No hints, no running the code.</li>
              <li>At the end: your score, time, and which areas to revise.</li>
            </ul>
            <button className="btn btn-primary" style={{ width: 'fit-content' }} onClick={begin} disabled={!pool}>
              <Clock /> {pool ? 'Start the test' : 'Loading the questions…'}
            </button>
          </div>
        </div>
        {d.mocks.length > 0 && (
          <div className="stack-sm" style={{ gap: 8 }}>
            <div className="row" style={{ justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <h2 className="gym-section" style={{ margin: 0 }}>
                Your past tests (best: {best} / 10)
              </h2>
              <ResetButton label="Clear test history" what="mock test results" count={d.mocks.length} onReset={() => resetDebug('mock:')} />
            </div>
            <div className="dbg-history">
              {[...d.mocks]
                .reverse()
                .slice(0, 6)
                .map((m) => (
                  <div key={m.date} className="dbg-history-row">
                    <span>{new Date(m.date).toLocaleString(undefined, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</span>
                    <b>
                      {m.score} / {m.total}
                    </b>
                    <span className="muted">{mmss(m.secs)}</span>
                    <span className="dbg-history-bar">
                      <span style={{ width: `${(m.score / m.total) * 100}%` }} />
                    </span>
                  </div>
                ))}
            </div>
          </div>
        )}
      </div>
    );

  // ---------- result screen
  if (result) {
    const weak = CAT_NAMES.filter((c) => result.cats[c] && result.cats[c][0] / result.cats[c][1] < 0.6);
    const weakTopics = [...new Set(test.filter((m, k) => m.cat === 'Output' && !isRight(m, answers[k] ?? -1)).map((m) => (m.q as OutputQ).topic))];
    const link: Record<string, string> = { Output: '/app/debug/output', 'Spot the bug': '/app/debug/spot', Errors: '/app/debug/read', Trace: '/app/debug/trace' };
    return (
      <div className="stack">
        <PageHeader crumbs={['Debug lab', 'Interview', 'Mock test']} title="Your result" actions={<Back />} />
        <div className={`dbg-result ${result.score >= 7 ? 'good' : result.score >= 4 ? 'mid' : 'low'}`}>
          {result.score >= 7 && <Confetti count={20} />}
          <Robot mood={result.score >= 7 ? 'celebrate' : result.score >= 4 ? 'happy' : 'think'} size={72} />
          <div>
            <div className="dbg-result-score">
              {result.score} <small>/ {result.total}</small>
            </div>
            <span>
              Time: {mmss(result.secs)} of 20:00 ·{' '}
              {result.score >= 8 ? 'Placement ready! 🎉' : result.score >= 6 ? 'Good. A little more practice and you are there.' : 'Keep practising: revise the areas below and try again.'}
            </span>
          </div>
        </div>
        <div className="dbg-cats">
          {CAT_NAMES.map((c) => {
            const [r, n] = result.cats[c] ?? [0, 0];
            return (
              <div key={c} className="dbg-cat">
                <span>{c}</span>
                <b>
                  {r} / {n}
                </b>
                <span className="dbg-history-bar">
                  <span style={{ width: `${n ? (r / n) * 100 : 0}%` }} />
                </span>
              </div>
            );
          })}
        </div>
        {(weak.length > 0 || weakTopics.length > 0) && (
          <div className="dbg-remember">
            <b>Revise these</b>
            <ul>
              {weak.map((c) => (
                <li key={c}>
                  <Link to={link[c]}>{c === 'Errors' ? 'Read the error' : c === 'Trace' ? 'Expected vs actual' : c === 'Output' ? 'Predict the output' : c}</Link> ({result.cats[c][0]} / {result.cats[c][1]})
                </li>
              ))}
              {weakTopics.length > 0 && <li>Output topics you missed: {weakTopics.join(', ')}</li>}
            </ul>
          </div>
        )}
        <div className="row" style={{ gap: 8 }}>
          <button className="btn btn-primary" onClick={begin}>
            <RotateCcw /> Take a new test
          </button>
          <button className="btn btn-ghost" onClick={() => setTest(null)}>
            See all my tests
          </button>
        </div>
        <h2 className="gym-section">Review every question</h2>
        {test.map((m, k) => {
          const ok = answers[k] !== undefined && isRight(m, answers[k]);
          return (
            <div key={k} className={`dbg-review ${ok ? 'ok' : 'bad'}`}>
              <div className="row" style={{ gap: 8, alignItems: 'center' }}>
                <span className={`dbg-review-mark ${ok ? 'ok' : 'bad'}`}>{ok ? <Check /> : <X />}</span>
                <b>
                  {k + 1}. {m.cat}
                </b>
                {answers[k] === undefined && <span className="badge">not answered</span>}
              </div>
              <MockQuestion m={m} answer={answers[k]} setAnswer={() => {}} review />
              <p className="text-sm" style={{ margin: 0 }}>
                {whyOf(m)}
              </p>
            </div>
          );
        })}
      </div>
    );
  }

  // ---------- the test
  const m = test[i];
  const answered = Object.keys(answers).length;
  return (
    <div className="stack">
      <div className="dbg-mock-bar">
        <b>Mock test</b>
        <span className="muted">
          {answered} / {test.length} answered
        </span>
        <Timer left={left} total={MOCK_SECS} />
        <button className="btn btn-primary btn-sm" onClick={submit}>
          <Send /> Submit test
        </button>
      </div>
      <Pills ids={test.map((_, k) => String(k))} cur={i} done={(id) => answers[Number(id)] !== undefined} go={setI} />
      <div className="we-body" key={i}>
        <h2 className="we-step-title">
          Question {i + 1} of {test.length} <span className="badge">{m.cat}</span>
        </h2>
        <MockQuestion m={m} answer={answers[i]} setAnswer={(a) => setAnswers((x) => ({ ...x, [i]: a }))} />
      </div>
      <div className="row we-nav" style={{ justifyContent: 'space-between' }}>
        <button className="btn btn-ghost" onClick={() => setI(i - 1)} disabled={i === 0}>
          <ArrowLeft /> Previous
        </button>
        {i < test.length - 1 ? (
          <button className="btn btn-primary" onClick={() => setI(i + 1)}>
            Next question <ArrowRight />
          </button>
        ) : (
          <button className="btn btn-primary" onClick={submit}>
            <Send /> Submit test ({answered}/{test.length} answered)
          </button>
        )}
      </div>
    </div>
  );
}
