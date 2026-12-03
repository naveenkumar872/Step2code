import { useEffect, useMemo, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, Eye, Lightbulb, Lock, Play, RotateCcw } from 'lucide-react';
import { PageHeader } from '@/components/ui/Card';
import { Confetti, Robot } from '@/components/learn/Robot';
import { ResetButton } from '@/components/gym/ResetButton';
import { BugRun, DCode, DiffView, Feedback, Terminal, TestTable, CodeEditor } from '@/components/debug/DebugKit';
import { applyFixes, compileCheck, firstRowDiff, fixLines, norm, roundsOf, runC, runTests, stripEcho, type RoundRow, type TestResult } from '@/lib/cbugs';
import { useProgress } from '@/lib/progress';
import { countDone, markDebug, resetDebug, saveDebugCode, useDebug } from '@/lib/debugStore';
import { DEBUG_TRACKS, type FixItem, type ReadItem, type SpotItem, type TrackId, type TraceItem } from '@/data/debug/tracks';
import { TRACK_ITEMS } from './DebugLearn';
import { Gate, Paywall, useCanOpen } from '@/components/paywall/Paywall';
import { ContentLoading } from '@/components/paywall/ContentBoundary';
import { LISTS, useList, type ListDef } from '@/content/lists';
import { debugNeed } from '@/lib/access';

/** What a buggy program prints for its input (shown as the symptom). */
function printed(code: string[], input: string): string {
  const r = runC(code, input, 400);
  if (!r.built) return 'compile error';
  const shown = norm(stripEcho(r.out, input));
  if (r.crashed) return (shown ? shown.slice(0, 60) + ' … ' : '') + (r.note.includes('INFINITE') ? '(never stops)' : '(crash)');
  return shown || '(nothing)';
}

function Symptom({ goal, input, expect, got }: { goal: string; input: string; expect: string; got: string }) {
  return (
    <div className="dbg-symptom-box">
      <div>
        <small>should</small>
        <span>{goal}</span>
      </div>
      {input && (
        <div>
          <small>typed input</small>
          <code>{input}</code>
        </div>
      )}
      <div className="ok">
        <small>should print</small>
        <code>{expect}</code>
      </div>
      <div className="bad">
        <small>it printed</small>
        <code>{got}</code>
      </div>
    </div>
  );
}

function Solved({ xp, children }: { xp: number; children: React.ReactNode }) {
  return (
    <div className="gym-fb ok anim-pop" style={{ position: 'relative' }}>
      <Confetti count={12} />
      <Robot mood="celebrate" size={40} />
      <span>
        <b>Bug caught! +{xp} XP. </b>
        {children}
      </span>
    </div>
  );
}

// ---------------------------------------------------------------- A. spot the bug
function SpotPlayer({ it, xp, done }: { it: SpotItem; xp: number; done: boolean }) {
  const { award } = useProgress();
  const bad = fixLines(it.code, it.fixes);
  const [picks, setPicks] = useState<number[]>([]);
  const got = useMemo(() => printed(it.code, it.input), [it]);
  const solved = picks.some((p) => bad.includes(p));
  const wrong = picks.filter((p) => !bad.includes(p));
  const pick = (k: number) => {
    if (solved) return;
    setPicks((p) => [...p, k]);
    if (bad.includes(k)) {
      markDebug(`spot:${it.id}`);
      award(`debug-spot-${it.id}`, xp, 'Spotted a bug');
    }
  };
  const marks: Record<number, 'bad' | 'good' | 'dim'> = {};
  wrong.forEach((k) => (marks[k] = 'dim'));
  if (solved) bad.forEach((k) => (marks[k] = 'bad'));
  return (
    <div className="stack-sm" style={{ gap: 12 }}>
      <Symptom goal={it.goal} input={it.input} expect={it.expect} got={got} />
      <p className="text-sm">
        <b>Click the line that causes this.</b> {done && !solved && <span className="muted">(You solved this before. Try it again!)</span>}
      </p>
      <DCode code={it.code} onPick={pick} marks={marks} />
      {wrong.length > 0 && !solved && (
        <Feedback ok={false}>
          Line {wrong[wrong.length - 1] + 1} does what it should. {wrong.length >= 2 ? 'Hint: which line works out the value that is printed wrong?' : 'Try another line.'}
        </Feedback>
      )}
      {wrong.length >= 3 && !solved && (
        <button className="btn btn-ghost btn-sm" style={{ width: 'fit-content' }} onClick={() => setPicks((p) => [...p, bad[0]])}>
          <Eye /> Show me the bug
        </button>
      )}
      {solved && (
        <>
          <Solved xp={xp}>{it.why}</Solved>
          <span className="label">The fix</span>
          <DiffView code={it.code} fixes={it.fixes} />
          <BugRun id={`spot-${it.id}`} code={applyFixes(it.code, it.fixes)} input={it.input} expect={it.expect} ms={900} />
        </>
      )}
    </div>
  );
}

// ---------------------------------------------------------------- B. read the error
function ReadPlayer({ it, xp }: { it: ReadItem; xp: number }) {
  const { award } = useProgress();
  const msgs = useMemo(() => it.msgs ?? compileCheck(it.code), [it]);
  const [line, setLine] = useState<number | null>(null);
  const [tries, setTries] = useState(0);
  const [opt, setOpt] = useState<number | null>(null);
  const lineOk = line === it.line;
  const optOk = opt === it.answer;
  useEffect(() => {
    if (lineOk && optOk) {
      markDebug(`read:${it.id}`);
      award(`debug-read-${it.id}`, xp, 'Read a compiler message');
    }
  }, [lineOk, optOk]); // eslint-disable-line react-hooks/exhaustive-deps
  const reported = msgs[msgs.length - 1]?.line;
  return (
    <div className="stack-sm" style={{ gap: 12 }}>
      <Terminal msgs={msgs} code={it.code} built={false} />
      <p className="text-sm">
        <b>1. Click the line with the REAL mistake.</b> (It is not always the line in the message.)
      </p>
      <DCode
        code={it.code}
        onPick={(k) => {
          if (lineOk) return;
          setLine(k);
          setTries((t) => t + 1);
        }}
        marks={line === null ? {} : { [line]: lineOk ? 'bad' : 'dim' }}
      />
      {line !== null && (
        <Feedback ok={lineOk}>
          {lineOk ? (
            <>Right, line {it.line + 1}.{reported !== it.line ? ` The message pointed at line ${reported + 1}, but the mistake starts here.` : ''}</>
          ) : (
            <>Line {line + 1} is not the problem. {tries >= 2 ? `The message says line ${reported + 1}. Look at that line and the lines just before it.` : 'Read the message again.'}</>
          )}
        </Feedback>
      )}
      {lineOk && (
        <div className="we-turn">
          <span className="we-turn-tag">2</span>
          <b>{it.q}</b>
          <div className="gym-choices" style={{ justifyContent: 'flex-start' }}>
            {it.options.map((o, i) => (
              <button key={o} className={`gym-choice ${opt === i ? (i === it.answer ? 'right' : 'wrong') : ''}`} onClick={() => !optOk && setOpt(i)}>
                {o}
              </button>
            ))}
          </div>
          {opt !== null && !optOk && <Feedback ok={false}>Not quite. Read the message word by word.</Feedback>}
        </div>
      )}
      {lineOk && optOk && (
        <>
          <Solved xp={xp}>{it.why}</Solved>
          <span className="label">The fix, and gcc again</span>
          <DiffView code={it.code} fixes={it.fixes} />
          <Terminal msgs={compileCheck(applyFixes(it.code, it.fixes))} code={applyFixes(it.code, it.fixes)} built run out={runC(applyFixes(it.code, it.fixes), '5').out} />
        </>
      )}
    </div>
  );
}

// ---------------------------------------------------------------- C. expected vs actual
function TracePlayer({ it, xp }: { it: TraceItem; xp: number }) {
  const { award } = useProgress();
  const fixed = useMemo(() => applyFixes(it.code, it.fixes), [it]);
  const { a, b, diff, got } = useMemo(() => {
    const a = roundsOf(runC(it.code, it.input, 400).steps, it.watch);
    const b = roundsOf(runC(fixed, it.input, 400).steps, it.watch);
    return { a, b, diff: firstRowDiff(a, b, it.watch), got: printed(it.code, it.input) };
  }, [it, fixed]);
  const [picks, setPicks] = useState<number[]>([]);
  const solved = picks.includes(diff);
  const lastPick = picks[picks.length - 1];
  const rows: (RoundRow | undefined)[] = a.slice(0, Math.max(diff + 3, Math.min(a.length, 8)));
  const pick = (i: number) => {
    if (solved) return;
    setPicks((p) => [...p, i]);
    if (i === diff) {
      markDebug(`trace:${it.id}`);
      award(`debug-trace-${it.id}`, xp, 'Found the first wrong value');
    }
  };
  const cell = (r: RoundRow | undefined, n: string) => r?.values[n] ?? '';
  return (
    <div className="stack-sm" style={{ gap: 12 }}>
      <Symptom goal={it.goal} input={it.input} expect={it.expect} got={got} />
      <div className="dbg-run-grid">
        <DCode code={it.code} marks={solved ? Object.fromEntries(fixLines(it.code, it.fixes).map((k) => [k, 'bad' as const])) : {}} />
        <div className="stack-sm" style={{ gap: 8 }}>
          <p className="text-sm">
            <b>Bit ran the program and wrote down the boxes every time the loop checks its condition.</b> Work out by hand what each row SHOULD be. Click the first row that is wrong.
          </p>
          <div className="we-tests-wrap">
            <table className="pg-table dbg-trace">
              <thead>
                <tr>
                  <th>check</th>
                  {it.watch.map((n) => (
                    <th key={n}>{n}</th>
                  ))}
                  <th>condition</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r, i) => {
                  const right = b[i];
                  const isBad = solved && i === diff;
                  const isOk = picks.includes(i) && i < diff;
                  return (
                    <tr key={i} className={`dbg-trace-row ${isBad ? 'bad' : ''} ${isOk ? 'okrow' : ''} ${picks.includes(i) && i > diff && !solved ? 'later' : ''}`} onClick={() => pick(i)} tabIndex={0} onKeyDown={(e) => e.key === 'Enter' && pick(i)}>
                      <td>{r ? (r.round ? `#${r.round}` : 'end') : 'end'}</td>
                      {it.watch.map((n) => (
                        <td key={n} className={isBad && cell(r, n) !== cell(right, n) ? 'wrong-cell' : ''}>
                          <code>{cell(r, n)}</code>
                          {isBad && cell(r, n) !== cell(right, n) && <span className="dbg-should">should be {cell(right, n) || '–'}</span>}
                        </td>
                      ))}
                      <td className={isBad && r?.yes !== right?.yes ? 'wrong-cell' : ''}>
                        <code>{r?.check}</code>
                        {isBad && r?.yes !== right?.yes && <span className="dbg-should">should be {right ? right.check : 'loop ended'}</span>}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {a.length > rows.length && <span className="text-xs muted">… {a.length - rows.length} more checks</span>}
        </div>
      </div>
      {lastPick !== undefined && !solved && (
        <Feedback ok={false}>
          {lastPick < diff ? `Check #${lastPick + 1} is still right: those are exactly the values it should have. Go further down.` : `Check #${lastPick + 1} is wrong, but it is not the FIRST wrong one. Something went wrong earlier.`}
        </Feedback>
      )}
      {picks.length >= 3 && !solved && (
        <button className="btn btn-ghost btn-sm" style={{ width: 'fit-content' }} onClick={() => pick(diff)}>
          <Eye /> Show me
        </button>
      )}
      {solved && (
        <>
          <Solved xp={xp}>{it.why}</Solved>
          <span className="label">The fix</span>
          <DiffView code={it.code} fixes={it.fixes} />
        </>
      )}
    </div>
  );
}

// ---------------------------------------------------------------- D. fix it
function FixPlayer({ it, xp, saved }: { it: FixItem; xp: number; saved?: string }) {
  const { award } = useProgress();
  const start = it.code.join('\n');
  const [code, setCodeState] = useState(saved ?? start);
  const [results, setResults] = useState<{ res: TestResult[]; warn: number; errs: number } | null>(null);
  const [checks, setChecks] = useState(0);
  const [hints, setHints] = useState(0);
  const [watch, setWatch] = useState<number | null>(null);
  const [showFix, setShowFix] = useState(false);
  const lines = code.replace(/\t/g, '    ').split('\n');
  const msgs = useMemo(() => (results ? compileCheck(lines) : []), [results]); // eslint-disable-line react-hooks/exhaustive-deps
  const setCode = (c: string) => {
    setCodeState(c);
    setResults(null);
    saveDebugCode(it.id, c);
  };
  const check = () => {
    const ms = compileCheck(lines);
    const res = runTests(lines, it.tests);
    const errs = ms.filter((m) => m.level === 'error').length;
    setResults({ res, warn: ms.length - errs, errs });
    setChecks((c) => c + 1);
    if (!errs && ms.length === 0 && res.every((r) => r.pass)) {
      markDebug(`fix:${it.id}`);
      award(`debug-fix-${it.id}`, xp, 'Fixed a buggy program');
    }
  };
  const allPass = results && !results.errs && results.res.every((r) => r.pass);
  return (
    <div className="stack-sm" style={{ gap: 12 }}>
      <div className="pr-format">
        <span>The program should:</span> {it.goal}
      </div>
      <div className="row" style={{ gap: 8, flexWrap: 'wrap' }}>
        <span className={`badge we-level ${it.level === 'Easy' ? 'simple' : it.level.toLowerCase()}`}>{it.level}</span>
        <span className="badge badge-brand">
          {it.bugs} bug{it.bugs > 1 ? 's' : ''} hiding
        </span>
        <span className="badge">{it.tests.length} tests</span>
      </div>
      <CodeEditor code={code} setCode={setCode} label="The buggy program: fix it" />
      <div className="row" style={{ gap: 8, flexWrap: 'wrap' }}>
        <button className="btn btn-primary btn-sm" onClick={check}>
          <Check /> Compile &amp; run all tests
        </button>
        <button className="btn btn-secondary btn-sm" onClick={() => setWatch(Date.now())}>
          <Play /> Watch it run
        </button>
        <button className="btn btn-ghost btn-sm" onClick={() => setHints((h) => Math.min(it.hints.length, h + 1))} disabled={hints >= it.hints.length}>
          <Lightbulb /> Hint {hints < it.hints.length ? `(${hints}/${it.hints.length})` : ''}
        </button>
        <button className="btn btn-ghost btn-sm" onClick={() => setCode(start)} disabled={code === start}>
          <RotateCcw /> Start over
        </button>
        {checks >= 2 && (
          <button className="btn btn-ghost btn-sm" onClick={() => setShowFix((s) => !s)}>
            <Eye /> {showFix ? 'Hide' : 'Show'} the fix
          </button>
        )}
      </div>
      {hints > 0 && (
        <ol className="dbg-hints">
          {it.hints.slice(0, hints).map((h) => (
            <li key={h} className="anim-fade-up">
              {h}
            </li>
          ))}
        </ol>
      )}
      {results && (
        <>
          {msgs.length > 0 && <Terminal msgs={msgs} code={lines} built={!results.errs} />}
          {!results.errs && <TestTable results={results.res} title="your program printed" />}
          {allPass && results.warn === 0 ? (
            <Solved xp={xp}>All {results.res.length} tests pass and gcc is happy: 0 errors, 0 warnings.</Solved>
          ) : allPass ? (
            <Feedback ok={false}>Every test passes, but gcc still has {results.warn} warning{results.warn > 1 ? 's' : ''}. A warning is a bug waiting to happen: fix it too.</Feedback>
          ) : results.errs ? (
            <Feedback ok={false}>It does not compile. Fix the FIRST error, then run again.</Feedback>
          ) : (
            <Feedback ok={false}>
              {results.res.filter((r) => r.pass).length} of {results.res.length} tests pass. Pick a failing test, guess where, then press “Watch it run”.
            </Feedback>
          )}
        </>
      )}
      {showFix && (
        <>
          <span className="label">One way to fix it</span>
          <DiffView code={it.code} fixes={it.fixes} />
        </>
      )}
      {watch && <BugRun key={watch} id={`fix-${it.id}`} code={lines} input={(results?.res.find((r) => !r.pass) ?? it.tests[0]).input} expect={(results?.res.find((r) => !r.pass) ?? it.tests[0]).expect} ms={1000} />}
    </div>
  );
}

// ---------------------------------------------------------------- the track page
export function DebugTrackPage() {
  const { track = '' } = useParams();
  const t = DEBUG_TRACKS.find((x) => x.id === track);
  if (!t) return <Navigate to="/app/debug" replace />;
  // a fresh page (puzzle 1) for every track
  return <TrackInner key={t.id} t={t} />;
}

function TrackInner({ t }: { t: (typeof DEBUG_TRACKS)[number] }) {
  const d = useDebug();
  const can = useCanOpen();
  const [i, setI] = useState(0);
  const [gen, setGen] = useState(0);
  const items = TRACK_ITEMS[t.id as TrackId]; // public titles (for the numbered pills)
  const it = items[i];
  const full = useList(LISTS[t.id as TrackId] as ListDef<{ id: string }>); // the real puzzles, downloaded
  const item = full.items?.find((x) => x.id === it.id);
  const key = (id: string) => `${t.id}:${id}`;
  const go = (k: number) => {
    setI(k);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const next = DEBUG_TRACKS[DEBUG_TRACKS.indexOf(t) + 1];
  return (
    <div className="stack">
      <PageHeader
        crumbs={['Debug lab', t.name]}
        title={t.name}
        description={t.blurb}
        actions={
          <Link to="/app/debug" className="btn btn-ghost btn-sm">
            <ArrowLeft /> Bug Hunt home
          </Link>
        }
      />
      <div className="row" style={{ justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
        <div className="dbg-how">
          <Robot mood="talk" size={36} />
          <span>{t.how}</span>
        </div>
        <ResetButton label={`Reset ${t.name}`} what={`in ${t.name}`} count={countDone(d, `${t.id}:`)} onReset={() => {
            resetDebug(`${t.id}:`);
            setGen((g) => g + 1);
          }}
        />
      </div>
      <div className="dbg-pills" aria-label="Puzzles">
        {items.map((x, k) => (
          <button key={x.id} className={`dbg-pill ${k === i ? 'cur' : ''} ${d.done.includes(key(x.id)) ? 'done' : ''}`} onClick={() => go(k)} title={x.title}>
            {d.done.includes(key(x.id)) ? <Check /> : can(debugNeed(k)) ? k + 1 : <Lock />}
          </button>
        ))}
        <span className="gym-track-count" style={{ marginLeft: 6 }}>
          {countDone(d, `${t.id}:`)} / {items.length}
        </span>
      </div>
      <div className="we-body" key={`${t.id}-${it.id}-${gen}`}>
        <h2 className="we-step-title">
          {i + 1}. {it.title}
        </h2>
        <Gate need={debugNeed(i)} what="This puzzle">
          {!item ? (
            full.items === null ? (
              <ContentLoading what="puzzle" />
            ) : (
              <Paywall need={debugNeed(i)} what="This puzzle" />
            )
          ) : (
            <>
              {t.id === 'spot' && <SpotPlayer it={item as SpotItem} xp={t.xp} done={d.done.includes(key(it.id))} />}
              {t.id === 'read' && <ReadPlayer it={item as ReadItem} xp={t.xp} />}
              {t.id === 'trace' && <TracePlayer it={item as TraceItem} xp={t.xp} />}
              {t.id === 'fix' && <FixPlayer it={item as FixItem} xp={t.xp} saved={d.code[it.id]} />}
            </>
          )}
        </Gate>
      </div>
      <div className="row we-nav" style={{ justifyContent: 'space-between' }}>
        <button className="btn btn-ghost" onClick={() => go(i - 1)} disabled={i === 0}>
          <ArrowLeft /> Back
        </button>
        {i < items.length - 1 ? (
          <button className="btn btn-primary" onClick={() => go(i + 1)}>
            Next bug ({i + 2}/{items.length}) <ArrowRight />
          </button>
        ) : next ? (
          <Link to={`/app/debug/${next.id}`} className="btn btn-primary">
            Next track: {next.name} <ArrowRight />
          </Link>
        ) : (
          <Link to="/app/debug" className="btn btn-primary">
            Done! Back to Bug Hunt <ArrowRight />
          </Link>
        )}
      </div>
      <Link to="/app/debug" className="btn btn-ghost btn-sm" style={{ width: 'fit-content' }}>
        <ArrowLeft /> Bug Hunt home
      </Link>
    </div>
  );
}
