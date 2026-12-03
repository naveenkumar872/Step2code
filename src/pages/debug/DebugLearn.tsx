import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Bug, Check, Eye, X } from 'lucide-react';
import { PageHeader } from '@/components/ui/Card';
import { Robot } from '@/components/learn/Robot';
import { ResetButton } from '@/components/gym/ResetButton';
import { BugRun, DCode, DiffTrace, DiffView, Feedback, MsgAnatomy, TestTable, TokenScene } from '@/components/debug/DebugKit';
import { applyFixes, compileCheck, fixLines, runTests } from '@/lib/cbugs';
import { useProgress } from '@/lib/progress';
import { countDone, markDebug, resetDebugAll, useDebug } from '@/lib/debugStore';
import { DEBUG_STEPS, DEBUG_WORKED, type DebugWorked } from '@/data/debug/worked';
import { BUG_KIND, ZOO, type BugKind, type ZooBug } from '@/data/debug/zoo';
import { LISTS } from '@/content/lists';
import { Loaded } from '@/content/Loaded';
import { DEBUG_TRACKS, FIX, READ, SPOT, TRACE } from '@/data/debug/tracks';
import { AUTO, OUTPUT } from '@/data/debug/interview';
import { LockTag } from '@/components/paywall/Paywall';
import { debugNeed } from '@/lib/access';

export const TRACK_ITEMS = { spot: SPOT, read: READ, trace: TRACE, fix: FIX };

// ---------------------------------------------------------------------------
// home
// ---------------------------------------------------------------------------

export function DebugHome() {
  const d = useDebug();
  return (
    <div className="stack">
      <PageHeader crumbs={['Debug lab']} title="Bug Hunt" description="Every programmer writes bugs. Good programmers find them fast. Learn Bit's 5-step method, meet the 25 most common C bugs, hunt them yourself, then get ready for placement debugging rounds." />
      <div className="dbg-hero">
        <Robot mood="think" size={84} />
        <div>
          <b>A bug is not a disaster. It is a clue.</b>
          <p>
            The computer did exactly what you wrote, not what you meant. Debugging means finding the FIRST place where those two are different. You do not guess: you follow the
            same 5 steps every time.
          </p>
        </div>
      </div>
      <div className="we-method">
        {DEBUG_STEPS.map((s, k) => (
          <div key={s.name} className="we-method-step">
            <span className="we-step-n">{k + 1}</span>
            <b>{s.name}</b>
            <small>{s.short}</small>
          </div>
        ))}
      </div>

      <h2 className="gym-section">1. Learn the method: 3 worked examples</h2>
      <div className="gym-tracks">
        {DEBUG_WORKED.map((w) => (
          <Link key={w.slug} to={`/app/debug/learn/${w.slug}`} className="gym-track">
            <div className="row" style={{ justifyContent: 'space-between' }}>
              <span className="row" style={{ gap: 6 }}>
                <span className={`badge we-level ${w.level.toLowerCase()}`}>{w.level}</span>
                <LockTag need={debugNeed(DEBUG_WORKED.indexOf(w))} />
              </span>
              {d.done.includes(`worked:${w.slug}`) && (
                <span className="gym-track-count" style={{ color: 'var(--success-600)' }}>
                  <Check /> done
                </span>
              )}
            </div>
            <div className="gym-track-text">
              <b>{w.title}</b>
              <span>{w.tagline}</span>
            </div>
            <div className="row" style={{ gap: 6, flexWrap: 'wrap' }}>
              {w.skills.slice(0, 3).map((s) => (
                <span key={s} className="badge">
                  {s}
                </span>
              ))}
            </div>
          </Link>
        ))}
      </div>

      <h2 className="gym-section">2. The Bug Zoo: {ZOO.length} common C bugs</h2>
      <Link to="/app/debug/zoo" className="gym-track dbg-zoo-banner">
        <Bug className="dbg-zoo-icon" />
        <div className="gym-track-text">
          <b>Meet each bug once, so you recognise it forever</b>
          <span>Watch each bug break a program, then watch the fix. Missing &amp;, = vs ==, integer division, garbage values, off-by-one, infinite loops, recursion, overflow, strings…</span>
        </div>
        <div className="gym-track-foot">
          <span className="gym-track-count">
            {countDone(d, 'zoo:')} / {ZOO.length} seen
          </span>
          <span className="btn btn-secondary btn-sm">
            Open the zoo <ArrowRight />
          </span>
        </div>
        <div className="gym-track-bar">
          <span style={{ width: `${(countDone(d, 'zoo:') / ZOO.length) * 100}%` }} />
        </div>
      </Link>

      <div className="row" style={{ justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
        <h2 className="gym-section">3. Practice: hunt the bugs yourself</h2>
        <ResetButton label="Reset all Bug Hunt progress" what="in the whole Bug Hunt (your code and mock tests too)" count={d.done.length} onReset={resetDebugAll} />
      </div>
      <div className="gym-tracks">
        {DEBUG_TRACKS.map((t, i) => {
          const total = TRACK_ITEMS[t.id].length;
          const n = countDone(d, `${t.id}:`);
          return (
            <Link key={t.id} to={`/app/debug/${t.id}`} className="gym-track">
              <span className="dbg-track-n">{String.fromCharCode(65 + i)}</span>
              <div className="gym-track-text">
                <b>{t.name}</b>
                <span>{t.blurb}</span>
              </div>
              <div className="gym-track-foot">
                <span className="gym-track-count">
                  {n} / {total} solved
                </span>
                <span className="badge">+{t.xp} XP each</span>
              </div>
              <div className="gym-track-bar">
                <span style={{ width: `${(n / total) * 100}%` }} />
              </div>
            </Link>
          );
        })}
      </div>
      <h2 className="gym-section">4. Interview mode: placement debugging rounds</h2>
      <div className="gym-tracks">
        {[
          { to: '/app/debug/output', icon: '🖨️', name: 'Predict the output', blurb: 'The classic placement question: what does this C program print? ++, precedence, switch, short-circuit, bitwise, overflow…', count: `${countDone(d, 'output:')} / ${OUTPUT.length} correct`, pct: countDone(d, 'output:') / OUTPUT.length },
          { to: '/app/debug/automata', icon: '⏱️', name: 'Automata Fix', blurb: 'AMCAT / Cocubes style: fix one function against a timer. Hidden test cases check the edge cases.', count: `${countDone(d, 'auto:')} / ${AUTO.length} accepted`, pct: countDone(d, 'auto:') / AUTO.length },
          { to: '/app/debug/mock', icon: '📝', name: 'Mock test', blurb: '10 mixed questions, 20 minutes, one try each. Get a score and a list of what to revise.', count: d.mocks.length ? `best ${Math.max(...d.mocks.map((m) => m.score))} / 10 · ${d.mocks.length} taken` : 'not taken yet', pct: d.mocks.length ? Math.max(...d.mocks.map((m) => m.score)) / 10 : 0 },
        ].map((c) => (
          <Link key={c.to} to={c.to} className="gym-track">
            <span className="gym-track-icon">{c.icon}</span>
            <div className="gym-track-text">
              <b>{c.name}</b>
              <span>{c.blurb}</span>
            </div>
            <div className="gym-track-foot">
              <span className="gym-track-count">{c.count}</span>
            </div>
            <div className="gym-track-bar">
              <span style={{ width: `${c.pct * 100}%` }} />
            </div>
          </Link>
        ))}
      </div>
      <p className="text-sm muted">
        Looking for the earlier Python error guide? It is still here: <Link to="/app/debug/python">Python error messages</Link>.
      </p>
    </div>
  );
}

// ---------------------------------------------------------------------------
// worked example
// ---------------------------------------------------------------------------

type Page = { m: number; r: number };
const pagesOf = (w: DebugWorked): Page[] => [{ m: 0, r: 0 }, { m: 1, r: 0 }, ...w.rounds.flatMap((_, r) => [2, 3, 4].map((m) => ({ m, r })))];

function GuessScene({ code, g }: { code: string[]; g: DebugWorked['rounds'][number]['guess'] }) {
  const [pick, setPick] = useState<number | null>(null);
  const ok = pick === g.line;
  return (
    <div className="stack-sm" style={{ gap: 10 }}>
      <p className="text-sm">
        <b>Your turn: click the line you suspect.</b> Use the clue from the steps before.
      </p>
      <DCode code={code} onPick={setPick} marks={pick === null ? {} : { [pick]: ok ? 'good' : 'bad' }} />
      {pick !== null && (
        <Feedback ok={ok}>
          {ok ? (
            <>
              <b>Yes, line {g.line + 1}.</b> {g.why}
            </>
          ) : (
            <>
              <b>Line {pick + 1}?</b> {g.wrong[pick] ?? 'That line does what it should. Look again at the clue.'} Try another line.
            </>
          )}
        </Feedback>
      )}
      {pick !== null && !ok && (
        <button className="btn btn-ghost btn-sm" style={{ width: 'fit-content' }} onClick={() => setPick(g.line)}>
          <Eye /> Show me
        </button>
      )}
    </div>
  );
}

function RepeatScene({ w }: { w: DebugWorked }) {
  const [pick, setPick] = useState<number | null>(null);
  const c = w.repeat;
  return (
    <div className="stack-sm" style={{ gap: 12 }}>
      <p>
        Before hunting, make the bug happen <b>on purpose</b>, with the simplest input you can. A small input means a short trace, and a short trace means you find the bug
        faster.
      </p>
      <div className="we-turn">
        <span className="we-turn-tag">Your turn</span>
        <b>{c.q}</b>
        <div className="gym-choices" style={{ justifyContent: 'flex-start' }}>
          {c.options.map((o, i) => (
            <button key={o} className={`gym-choice ${pick === i ? (i === c.answer ? 'right' : 'wrong') : ''}`} onClick={() => setPick(i)}>
              {o}
            </button>
          ))}
        </div>
        {pick !== null && <Feedback ok={pick === c.answer}>{pick === c.answer ? c.why : 'Not this one. Look at the test table from step 1: which tests failed?'}</Feedback>}
      </div>
    </div>
  );
}

export function DebugWorkedPage() {
  const { slug = '' } = useParams();
  // a fresh page (step 1) for every example
  return (
    <Loaded def={LISTS.debugWorked} field="slug" id={slug} need={debugNeed(DEBUG_WORKED.findIndex((x) => x.slug === slug))} what="This debugging example" back={{ to: '/app/debug', label: 'Bug Hunt home' }}>
      {(w) => <WorkedInner key={w.slug} w={w} />}
    </Loaded>
  );
}

function WorkedInner({ w }: { w: DebugWorked }) {
  const [page, setPage] = useState(0);
  const { award } = useProgress();
  const pages = useMemo(() => pagesOf(w), [w]);
  const full = useMemo(() => applyFixes(w.code, w.rounds.map((r) => r.fix)), [w]);
  const pg = pages[page];
  const r = w.rounds[pg.r];
  const before = applyFixes(w.code, w.rounds.slice(0, pg.r).map((x) => x.fix));
  const after = applyFixes(before, [r.fix]);
  const last = page === pages.length - 1;
  const idx = DEBUG_WORKED.indexOf(w);
  const next = DEBUG_WORKED[idx + 1];
  const go = (k: number) => {
    setPage(k);
    if (k === pages.length - 1) {
      markDebug(`worked:${w.slug}`);
      award(`debug-worked-${w.slug}`, 20, 'Finished a debugging example');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const firstMsg = compileCheck(w.code)[0];
  return (
    <div className="stack">
      <PageHeader
        crumbs={['Debug lab', 'Learn the method', w.level]}
        title={w.title}
        description={w.tagline}
        actions={
          <Link to="/app/debug" className="btn btn-ghost btn-sm">
            <ArrowLeft /> Bug Hunt home
          </Link>
        }
      />
      <div className="we-head">
        <span className={`badge we-level ${w.level.toLowerCase()}`}>{w.level}</span>
        {w.skills.map((s) => (
          <span key={s} className="badge">
            {s}
          </span>
        ))}
      </div>
      <div className="we-steps">
        {DEBUG_STEPS.map((s, k) => {
          const target = k < 2 ? k : pages.findIndex((p) => p.m === k && p.r === pg.r);
          const seen = pages.findIndex((p) => p.m === k) < page && k !== pg.m;
          return (
            <button key={s.name} className={`we-step ${k === pg.m ? 'cur' : ''} ${seen ? 'seen' : ''}`} onClick={() => go(target)}>
              <span className="we-step-n">{seen ? <Check /> : k + 1}</span>
              <span>
                <b>{s.name}</b>
                <small>{s.short}</small>
              </span>
            </button>
          );
        })}
      </div>
      {w.rounds.length > 1 && pg.m >= 2 && (
        <div className="dbg-round">
          {w.rounds.map((_, i) => (
            <span key={i} className={`badge ${i === pg.r ? 'badge-brand' : ''}`}>
              Bug {i + 1} {i < pg.r ? '✓ fixed' : i === pg.r ? '← hunting now' : ''}
            </span>
          ))}
        </div>
      )}
      <div className="we-body" key={page}>
        <h2 className="we-step-title">
          Step {pg.m + 1}: {DEBUG_STEPS[pg.m].name}
          {w.rounds.length > 1 && pg.m >= 2 ? ` (bug ${pg.r + 1})` : ''}
        </h2>
        {pg.m === 0 && (
          <div className="stack-sm" style={{ gap: 14 }}>
            <div className="pr-format">
              <span>The program should:</span> {w.goal}
            </div>
            <BugRun id={`dw-${w.slug}`} code={w.code} input={w.tests[0].input} expect={w.tests[0].expect} />
            {firstMsg && (
              <div className="stack-sm" style={{ gap: 6 }}>
                <span className="label">Read the message like this</span>
                <MsgAnatomy m={firstMsg} />
              </div>
            )}
            <span className="label">Every test</span>
            <TestTable results={runTests(w.code, w.tests)} />
            <div className="viz-caption">
              <Robot mood="think" size={40} />
              <span>{w.see}</span>
            </div>
          </div>
        )}
        {pg.m === 1 && <RepeatScene w={w} />}
        {pg.m === 2 && (
          <div className="stack-sm" style={{ gap: 12 }}>
            {pg.r > 0 && (
              <div className="viz-caption">
                <Robot mood="think" size={40} />
                <span>{w.rounds[pg.r - 1].after}</span>
              </div>
            )}
            <GuessScene key={pg.r} code={before} g={r.guess} />
          </div>
        )}
        {pg.m === 3 &&
          (r.trace.kind === 'tokens' ? (
            <TokenScene id={w.slug} code={before} line={r.trace.line} tokens={r.trace.tokens} />
          ) : (
            <DiffTrace key={pg.r} id={`${w.slug}-${pg.r}`} code={before} fixed={full} input={r.trace.input} watch={r.trace.watch} say={r.trace.say} />
          ))}
        {pg.m === 4 && (
          <div className="stack-sm" style={{ gap: 14 }}>
            <div className="viz-caption">
              <Robot mood="work" size={40} />
              <span>{r.fix.why}</span>
            </div>
            <DiffView code={before} fixes={[r.fix]} />
            <span className="label">Retest: run EVERY test again</span>
            <TestTable results={runTests(after, w.tests)} />
            {(() => {
              const res = runTests(after, w.tests);
              const ok = res.every((x) => x.pass);
              return <Feedback ok={ok}>{r.after}</Feedback>;
            })()}
            {last && (
              <>
                <span className="label">Watch the fixed program</span>
                <BugRun id={`dw-${w.slug}-fixed`} code={after} input={w.tests[0].input} expect={w.tests[0].expect} marks={Object.fromEntries(fixLines(w.code, w.rounds.map((x) => x.fix)).map((k) => [k, 'good' as const]))} />
                <div className="dbg-remember">
                  <b>Remember</b>
                  <ul>
                    {w.remember.map((x) => (
                      <li key={x}>{x}</li>
                    ))}
                  </ul>
                </div>
              </>
            )}
          </div>
        )}
      </div>
      <div className="row we-nav" style={{ justifyContent: 'space-between' }}>
        <button className="btn btn-ghost" onClick={() => go(page - 1)} disabled={page === 0}>
          <ArrowLeft /> Back
        </button>
        {!last ? (
          <button className="btn btn-primary" onClick={() => go(page + 1)}>
            Next: {DEBUG_STEPS[pages[page + 1].m].name} <ArrowRight />
          </button>
        ) : next ? (
          <Link to={`/app/debug/learn/${next.slug}`} className="btn btn-primary">
            Next example: {next.title} ({next.level}) <ArrowRight />
          </Link>
        ) : (
          <Link to="/app/debug/zoo" className="btn btn-primary">
            Next: meet the Bug Zoo <ArrowRight />
          </Link>
        )}
      </div>
      <Link to="/app/debug" className="btn btn-ghost btn-sm" style={{ width: 'fit-content' }}>
        <ArrowLeft /> Bug Hunt home
      </Link>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Bug Zoo
// ---------------------------------------------------------------------------

export function ZooPage() {
  const d = useDebug();
  const [kind, setKind] = useState<BugKind | 'all'>('all');
  const list = ZOO.filter((b) => kind === 'all' || b.kind === kind);
  return (
    <div className="stack">
      <PageHeader
        crumbs={['Debug lab', 'Bug Zoo']}
        title="The Bug Zoo"
        description={`${ZOO.length} bugs that almost every student meets, from first programs to placement interviews. Open each one: watch it break the program, then watch the fix.`}
        actions={
          <Link to="/app/debug" className="btn btn-ghost btn-sm">
            <ArrowLeft /> Bug Hunt home
          </Link>
        }
      />
      <div className="row" style={{ gap: 8, flexWrap: 'wrap' }}>
        <button className={`gym-choice ${kind === 'all' ? 'right' : ''}`} onClick={() => setKind('all')}>
          All {ZOO.length}
        </button>
        {(Object.keys(BUG_KIND) as BugKind[]).map((k) => (
          <button key={k} className={`gym-choice ${kind === k ? 'right' : ''}`} onClick={() => setKind(k)} title={BUG_KIND[k].hint}>
            <span className={`dbg-kind-dot ${k}`} /> {BUG_KIND[k].label} ({ZOO.filter((b) => b.kind === k).length})
          </button>
        ))}
      </div>
      {kind !== 'all' && <p className="text-sm muted">{BUG_KIND[kind].hint}</p>}
      <div className="dbg-zoo">
        {list.map((b) => {
          const seen = d.done.includes(`zoo:${b.id}`);
          return (
            <Link key={b.id} to={`/app/debug/zoo/${b.id}`} className={`dbg-zoo-card ${seen ? 'seen' : ''}`}>
              <div className="row" style={{ justifyContent: 'space-between', gap: 6 }}>
                <span className={`dbg-kind ${b.kind}`}>{BUG_KIND[b.kind].label}</span>
                <LockTag need={debugNeed(ZOO.indexOf(b))} />
                {seen && (
                  <span className="dbg-seen">
                    <Check /> seen
                  </span>
                )}
              </div>
              <b>
                #{ZOO.indexOf(b) + 1} {b.name}
              </b>
              <code className="dbg-symptom">{b.symptom}</code>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

export function ZooBugPage() {
  const { id = '' } = useParams();
  return (
    <Loaded def={LISTS.zoo} field="id" id={id} need={debugNeed(ZOO.findIndex((x) => x.id === id))} what="This Bug Zoo bug" back={{ to: '/app/debug/zoo', label: 'All bugs' }}>
      {(b) => <ZooBugInner key={b.id} b={b} />}
    </Loaded>
  );
}

function ZooBugInner({ b }: { b: ZooBug }) {
  const [tab, setTab] = useState<'bug' | 'fix'>('bug');
  const { award } = useProgress();
  const fixed = useMemo(() => applyFixes(b.code, b.fixes), [b]);
  const i = ZOO.findIndex((x) => x.id === b.id);
  const prev = ZOO[i - 1];
  const next = ZOO[i + 1];
  const badLines = fixLines(b.code, b.fixes);
  const fixedMarks = (() => {
    const m: Record<number, 'good'> = {};
    let shift = 0;
    b.code.forEach((_, k) => {
      const here = b.fixes.filter((_, j) => badLines[j] === k);
      if (here.some((f) => !f.insert)) m[k + shift] = 'good';
      here.filter((f) => f.insert).forEach(() => {
        shift++;
        m[k + shift] = 'good';
      });
    });
    return m;
  })();
  const openFix = () => {
    setTab('fix');
    markDebug(`zoo:${b.id}`);
    award(`zoo-${b.id}`, 5, 'Met a bug in the Bug Zoo');
  };
  return (
    <div className="stack">
      <PageHeader
        crumbs={['Debug lab', 'Bug Zoo', `#${i + 1}`]}
        title={b.name}
        description={BUG_KIND[b.kind].hint}
        actions={
          <Link to="/app/debug/zoo" className="btn btn-ghost btn-sm">
            <ArrowLeft /> All bugs
          </Link>
        }
      />
      <div className="row" style={{ gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
        <span className={`dbg-kind ${b.kind}`}>{BUG_KIND[b.kind].label}</span>
        <span className="text-sm">
          <b>Symptom:</b> <code>{b.symptom}</code>
        </span>
      </div>
      <div className="pr-format">
        <span>The program should:</span> {b.goal}
      </div>
      <div className="dbg-tabs" role="tablist">
        <button role="tab" aria-selected={tab === 'bug'} className={tab === 'bug' ? 'on' : ''} onClick={() => setTab('bug')}>
          <X /> 1. Watch it break
        </button>
        <button role="tab" aria-selected={tab === 'fix'} className={tab === 'fix' ? 'on' : ''} onClick={openFix}>
          <Check /> 2. Watch the fix
        </button>
      </div>
      {tab === 'bug' ? (
        <div className="stack-sm" style={{ gap: 12 }} key="bug">
          <BugRun id={`zoo-${b.id}`} code={b.code} input={b.input} expect={b.expect} />
          <button className="btn btn-primary" style={{ width: 'fit-content' }} onClick={openFix}>
            I saw it break. Show me the fix <ArrowRight />
          </button>
        </div>
      ) : (
        <div className="stack-sm" style={{ gap: 14 }} key="fix">
          <div className="dbg-why">
            <Robot mood="talk" size={44} />
            <div>
              <b>Why it happens</b>
              <p>{b.why}</p>
            </div>
          </div>
          <span className="label">The fix</span>
          <DiffView code={b.code} fixes={b.fixes} />
          <BugRun id={`zoo-${b.id}-fixed`} code={fixed} input={b.input} expect={b.expect} marks={fixedMarks} ms={1100} />
          <div className="dbg-remember">
            <b>Remember</b>
            <ul>
              {b.tips.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </div>
        </div>
      )}
      <div className="row we-nav" style={{ justifyContent: 'space-between' }}>
        {prev ? (
          <Link to={`/app/debug/zoo/${prev.id}`} className="btn btn-ghost">
            <ArrowLeft /> #{i} {prev.name}
          </Link>
        ) : (
          <Link to="/app/debug/zoo" className="btn btn-ghost">
            <ArrowLeft /> All bugs
          </Link>
        )}
        {next ? (
          <Link to={`/app/debug/zoo/${next.id}`} className="btn btn-primary">
            #{i + 2} {next.name} <ArrowRight />
          </Link>
        ) : (
          <Link to="/app/debug/spot" className="btn btn-primary">
            Practice: Spot the bug <ArrowRight />
          </Link>
        )}
      </div>
    </div>
  );
}
