import { useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Check, Clock, Eye, Lightbulb, Lock, Play, X } from 'lucide-react';
import { PageHeader } from '@/components/ui/Card';
import { SaveCodeBar } from '@/components/ui/SaveCodeBar';
import { CodeBlock } from '@/components/ui/CodeBlock';
import { ProgramRunner } from '@/components/learn/ProgramRunner';
import { Confetti, Robot } from '@/components/learn/Robot';
import { ResetButton } from '@/components/gym/ResetButton';
import { runProgram } from '@/lib/cprog';
import { useProgress } from '@/lib/progress';
import { seeded } from '@/lib/gym';
import { passStep, resetProblem, saveCode, usePractice } from '@/lib/practiceStore';
import { PRACTICE, type Practice } from '@/data/practice';
import { LISTS } from '@/content/lists';
import { Loaded } from '@/content/Loaded';
import { practiceNeed } from '@/lib/access';
import { STEPS } from '@/data/worked';
import { HandScene, parseStory, UnderstandScene } from './Worked';

const STEP_XP = [10, 10, 10, 10, 30, 10];
const norm = (s: string) => s.replace(/\s+/g, ' ').trim();
const same = (a: string, b: string) => {
  const x = a.trim().toLowerCase().replace(/[₹rs\s]/g, '');
  const y = b.trim().toLowerCase().replace(/[₹rs\s]/g, '');
  if (x === y) return true;
  const nx = Number(x);
  const ny = Number(y);
  return !Number.isNaN(nx) && !Number.isNaN(ny) && Math.abs(nx - ny) < 0.011;
};

function runTests(p: Practice, code: string[]) {
  return p.tests.map((t) => {
    const s = runProgram(code, t.input, 3000);
    const last = s[s.length - 1];
    const out = last?.out ?? '';
    const error = last?.kind === 'error' ? last.note.replace(/^Error: /, '') : undefined;
    return { ...t, pass: !error && norm(out).includes(norm(t.expect)), got: error ? `Error: ${error}` : out.trim().split('\n').slice(-1)[0] ?? '' };
  });
}

// ---------------------------------------------------------------- step 1: sort the details
function UnderstandStep({ p, onPass, passed }: { p: Practice; onPass: () => void; passed: boolean }) {
  const marks = useMemo(() => parseStory(p.story).filter((s) => s.kind), [p.story]);
  const [pick, setPick] = useState<Record<number, 'in' | 'out' | 'no'>>({});
  const [checked, setChecked] = useState(false);
  const allOk = marks.every((m) => pick[m.k!] === m.kind);
  const LABEL = { in: 'Input', out: 'Output', no: 'Not needed' } as const;
  return (
    <div className="stack-sm" style={{ gap: 12 }}>
      <p className="text-sm muted">For every detail of the question, decide: is it an <b>input</b> (the answer depends on it), the <b>output</b> (what we must print), or <b>not needed</b>?</p>
      <div className="pr-sort">
        {marks.map((m) => {
          const k = m.k!;
          const state = checked && pick[k] ? (pick[k] === m.kind ? 'ok' : 'bad') : '';
          return (
            <div key={k} className={`pr-sort-row ${state}`}>
              <span className="pr-detail">"{m.text}"</span>
              <div className="seg">
                {(['in', 'out', 'no'] as const).map((c) => (
                  <button
                    key={c}
                    className={pick[k] === c ? 'on' : ''}
                    onClick={() => {
                      setPick((prev) => ({ ...prev, [k]: c }));
                      setChecked(false);
                    }}
                  >
                    {LABEL[c]}
                  </button>
                ))}
              </div>
              {state && <span className={`pr-why ${state}`}>{state === 'ok' ? '✓ ' : '✗ '}{state === 'ok' ? m.why : 'Not this one. Ask: would the answer change if this changed?'}</span>}
            </div>
          );
        })}
      </div>
      <div className="row">
        <button
          className="btn btn-primary"
          disabled={Object.keys(pick).length < marks.length}
          onClick={() => {
            setChecked(true);
            if (allOk) onPass();
          }}
        >
          Check
        </button>
        {Object.keys(pick).length < marks.length && <span className="text-sm muted">Choose for every detail first.</span>}
      </div>
      {(passed || (checked && allOk)) && <UnderstandScene story={p.story} />}
    </div>
  );
}

// ---------------------------------------------------------------- step 2: by hand
function HandStep({ p, onPass, passed }: { p: Practice; onPass: () => void; passed: boolean }) {
  const [v, setV] = useState('');
  const [fb, setFb] = useState<{ ok: boolean; text: string } | null>(null);
  const [tries, setTries] = useState(0);
  const [show, setShow] = useState(false);
  const check = () => {
    if (same(v, p.hand.answer)) {
      setFb({ ok: true, text: `Correct: ${p.hand.answer}.` });
      onPass();
      setShow(true);
    } else {
      const trap = Object.entries(p.hand.traps).find(([k]) => same(k, v));
      setFb({ ok: false, text: trap ? trap[1] : 'Not yet. Work it out on paper step by step, then try again.' });
      setTries((t) => t + 1);
    }
  };
  return (
    <div className="stack-sm" style={{ gap: 12 }}>
      <b className="pr-q">{p.hand.question}</b>
      <form
        className="gym-answer"
        style={{ justifyContent: 'flex-start' }}
        onSubmit={(e) => {
          e.preventDefault();
          if (v.trim()) check();
        }}
      >
        <input className={`input gym-input ${fb ? (fb.ok ? '' : 'wrong') : ''}`} value={v} onChange={(e) => setV(e.target.value)} placeholder="Your answer" aria-label="Your answer" disabled={passed && !!fb?.ok} />
        <button className="btn btn-primary" type="submit" disabled={!v.trim()}>
          Check
        </button>
        {tries >= 2 && !show && (
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => setShow(true)}>
            <Eye /> Show me how
          </button>
        )}
      </form>
      {fb && (
        <div className={`gym-fb ${fb.ok ? 'ok' : 'bad'} anim-fade-up`}>
          {fb.ok ? <Check /> : <X />}
          <span>{fb.text}</span>
        </div>
      )}
      {(show || passed) && <HandScene hand={{ ...p.hand, intro: 'Here is the working on paper, one line at a time.' }} />}
    </div>
  );
}

// ---------------------------------------------------------------- step 3: order the plan
function PlanStep({ p, onPass, passed }: { p: Practice; onPass: () => void; passed: boolean }) {
  const start = useMemo(() => {
    const r = seeded(p.slug);
    let order = p.plan.map((_, k) => k);
    for (let tries = 0; tries < 10 && order.every((x, k) => x === k); tries++) order = order.map((x) => ({ x, r: r() })).sort((a, b) => a.r - b.r).map((y) => y.x);
    return order;
  }, [p]);
  const [order, setOrder] = useState(passed ? p.plan.map((_, k) => k) : start);
  const [checked, setChecked] = useState(false);
  const ok = order.every((x, k) => x === k);
  const move = (i: number, d: number) => {
    const j = i + d;
    if (j < 0 || j >= order.length) return;
    const n = [...order];
    [n[i], n[j]] = [n[j], n[i]];
    setOrder(n);
    setChecked(false);
  };
  return (
    <div className="stack-sm" style={{ gap: 12 }}>
      <p className="text-sm muted">These are the steps of the program, but mixed up. Use ↑ ↓ to put them in the order they must happen.</p>
      <ol className="we-plan pr-plan">
        {order.map((x, i) => (
          <li key={x} className={checked ? (x === i ? 'done' : 'bad') : ''}>
            <span className="we-plan-n">{i + 1}</span>
            <span style={{ flex: 1 }}>{p.plan[x]}</span>
            <button className="btn btn-ghost btn-sm" onClick={() => move(i, -1)} disabled={i === 0} aria-label="Move up">
              <ArrowUp />
            </button>
            <button className="btn btn-ghost btn-sm" onClick={() => move(i, 1)} disabled={i === order.length - 1} aria-label="Move down">
              <ArrowDown />
            </button>
          </li>
        ))}
      </ol>
      <div className="row">
        <button
          className="btn btn-primary"
          onClick={() => {
            setChecked(true);
            if (ok) onPass();
          }}
        >
          Check order
        </button>
      </div>
      {checked && (
        <div className={`gym-fb ${ok ? 'ok' : 'bad'} anim-fade-up`}>
          {ok ? <Check /> : <X />}
          <span>{ok ? 'Right order! Each step only uses things the earlier steps already made. This plan becomes your code.' : `${order.filter((x, i) => x !== i).length} step(s) are in the wrong place (red). Ask: what must I know before I can do this step?`}</span>
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------- step 4: edge cases
function EdgeStep({ p, onPass }: { p: Practice; onPass: () => void }) {
  const [picks, setPicks] = useState<Record<number, number>>({});
  const allOk = p.edges.every((e, k) => picks[k] === e.answer);
  return (
    <div className="stack-sm" style={{ gap: 12 }}>
      <p className="text-sm muted">Try to break your plan before you code it. Answer every question.</p>
      {p.edges.map((e, k) => {
        const pk = picks[k];
        const ok = pk === e.answer;
        return (
          <div key={k} className="we-turn">
            <b>{e.q}</b>
            <div className="gym-choices" style={{ justifyContent: 'flex-start' }}>
              {e.options.map((o, i) => (
                <button
                  key={o}
                  className={`gym-choice ${pk === i ? (ok ? 'right' : 'wrong') : ''}`}
                  onClick={() => {
                    const n = { ...picks, [k]: i };
                    setPicks(n);
                    if (p.edges.every((x, j) => n[j] === x.answer)) onPass();
                  }}
                >
                  {o}
                </button>
              ))}
            </div>
            {pk !== undefined && (
              <div className={`gym-fb ${ok ? 'ok' : 'bad'} anim-fade-up`}>
                {ok ? <Check /> : <X />}
                <span>{ok ? e.why : 'Not quite. Imagine running the program with that input.'}</span>
              </div>
            )}
          </div>
        );
      })}
      {allOk && <div className="gym-fb ok">Every edge case is covered. Keep them in mind while you write the code.</div>}
    </div>
  );
}

// ---------------------------------------------------------------- step 5: write the code
function CodeStep({ p, onPass, passed, code, setCode }: { p: Practice; onPass: () => void; passed: boolean; code: string; setCode: (c: string) => void }) {
  const [results, setResults] = useState<ReturnType<typeof runTests> | null>(null);
  const [checks, setChecks] = useState(0);
  const [run, setRun] = useState<{ key: number; input: string } | null>(null);
  const [showSol, setShowSol] = useState(false);
  const gutter = useRef<HTMLDivElement>(null);
  const lines = code.replace(/\t/g, '    ').split('\n');
  const check = () => {
    const r = runTests(p, lines);
    setResults(r);
    setChecks((c) => c + 1);
    if (r.every((x) => x.pass)) onPass();
  };
  return (
    <div className="stack-sm" style={{ gap: 12 }}>
      <div className="pr-format">
        <span>Print exactly:</span> <code>{p.format}</code>
      </div>
      <p className="text-sm muted">The starter has your plan as comments. Write the C code under each comment. Do not print extra prompts like "Enter a number".</p>
      <SaveCodeBar name={`Problem ${p.n}: ${p.title}`} code={code} from={`Problem ${p.n}`} input={p.tests[0]?.input ?? ''} />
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
            aria-label="Your C program"
            onChange={(e) => {
              setCode(e.target.value);
              setResults(null);
            }}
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
      <div className="row" style={{ gap: 8 }}>
        <button className="btn btn-secondary btn-sm" onClick={() => setRun({ key: Date.now(), input: p.tests[0].input })}>
          <Play /> Run line by line
        </button>
        <button className="btn btn-primary btn-sm" onClick={check}>
          <Check /> Check with all tests
        </button>
        {(checks >= 2 || showSol) && (
          <button className="btn btn-ghost btn-sm" onClick={() => setShowSol((s) => !s)}>
            <Eye /> {showSol ? 'Hide' : 'Show'} a solution
          </button>
        )}
      </div>
      {results && (
        <div className="we-tests-wrap">
          <table className="pg-table we-tests">
            <thead>
              <tr>
                <th>test</th>
                <th>input</th>
                <th>expected</th>
                <th>your program printed</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {results.map((r) => (
                <tr key={r.name}>
                  <td>{r.name}</td>
                  <td>{r.hidden && !r.pass && !passed ? <i className="muted">hidden</i> : <code>{r.input.replace(/\n/g, ' ⏎ ')}</code>}</td>
                  <td>{r.hidden && !passed ? <i className="muted">hidden</i> : r.expect}</td>
                  <td>
                    <code>{r.hidden && !passed && r.pass ? '✓' : r.got}</code>
                  </td>
                  <td className={r.pass ? 'pass' : 'fail'}>{r.pass ? '✓ pass' : '✗ fail'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {results && !results.every((r) => r.pass) && (
        <div className="gym-fb bad">
          <X /> <span>{results.filter((r) => r.pass).length} of {results.length} tests pass. Look at the failing test, run your program with that input, and compare with your plan and edge cases.</span>
        </div>
      )}
      {results && results.every((r) => r.pass) && (
        <div className="gym-fb ok anim-pop" style={{ position: 'relative' }}>
          <Confetti count={12} />
          <Robot mood="celebrate" size={40} />
          <span>
            <b>All {results.length} tests pass!</b> Including the hidden ones. Go to the last step to test and dry-run it.
          </span>
        </div>
      )}
      {showSol && (
        <div className="stack-sm" style={{ gap: 6 }}>
          <span className="label">One possible solution</span>
          <CodeBlock lang="c" lines={p.solution} />
        </div>
      )}
      {run && <ProgramRunner key={run.key} id={`practice-${p.slug}`} file="your_code.c" lines={lines} input={run.input} inputPresets={p.tests.filter((t) => !t.hidden).map((t) => ({ label: t.name, value: t.input }))} maxSteps={3000} goal="Your program, one line at a time." />}
    </div>
  );
}

// ---------------------------------------------------------------- step 6: test and dry run
function TestStep({ p, code }: { p: Practice; code: string }) {
  const lines = code.replace(/\t/g, '    ').split('\n');
  const results = useMemo(() => runTests(p, lines), [p, code]); // eslint-disable-line react-hooks/exhaustive-deps
  const all = results.every((r) => r.pass);
  return (
    <div className="stack-sm" style={{ gap: 12 }}>
      <p className="text-sm muted">Now every test is visible, the hidden ones too. Run your program on each case and watch the values change.</p>
      <div className="we-tests-wrap">
        <table className="pg-table we-tests">
          <thead>
            <tr>
              <th>test</th>
              <th>input</th>
              <th>expected</th>
              <th>your program printed</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {results.map((r) => (
              <tr key={r.name}>
                <td>{r.name}</td>
                <td>
                  <code>{r.input.replace(/\n/g, ' ⏎ ')}</code>
                </td>
                <td>{r.expect}</td>
                <td>
                  <code>{r.got}</code>
                </td>
                <td className={r.pass ? 'pass' : 'fail'}>{r.pass ? '✓ pass' : '✗ fail'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ProgramRunner id={`practice-final-${p.slug}`} file="your_code.c" lines={lines} input={p.tests[0].input} inputPresets={p.tests.map((t) => ({ label: t.name, value: t.input }))} maxSteps={3000} goal="Pick any test and run your program line by line." />
      {all && (
        <div className="gym-fb ok anim-pop" style={{ position: 'relative' }}>
          <Confetti count={16} />
          <Robot mood="celebrate" size={48} />
          <span>
            <b>Problem solved!</b> You understood it, solved it by hand, planned it, thought about edge cases, coded it and tested it.
          </span>
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------- the page
/** Keyed by slug, so moving to the next problem starts it fresh. */
export function PracticePage() {
  const { slug = '' } = useParams();
  return (
    <Loaded def={LISTS.practice} field="slug" id={slug} need={practiceNeed(slug)} what="This practice problem" back={{ to: '/app/problems', label: 'All problems' }}>
      {(p) => <PracticeInner key={slug} slug={slug} p={p} />}
    </Loaded>
  );
}

function PracticeInner({ slug, p }: { slug: string; p: Practice }) {
  const store = usePractice();
  const { award } = useProgress();
  const st = store[slug] ?? { done: [] };
  const firstOpen = [0, 1, 2, 3, 4, 5].find((k) => !st.done.includes(k)) ?? 5;
  const [step, setStep] = useState(firstOpen);
  const [hints, setHints] = useState<number[]>([0, 0, 0, 0, 0, 0]);
  const [gen, setGen] = useState(0);
  if (!p) return <PageHeader crumbs={['Problems']} title="Problem not found" />;
  const idx = PRACTICE.findIndex((x) => x.slug === p.slug);
  const next = PRACTICE[idx + 1];
  const code = st.code ?? p.starter.join('\n');
  const unlocked = (k: number) => k === 0 || st.done.includes(k - 1);
  const pass = (k: number) => {
    passStep(p.slug, k);
    award(`practice-${p.slug}-${k}`, STEP_XP[k], `${p.title}: ${STEPS[k].name}`);
  };
  const go = (k: number) => {
    if (!unlocked(k)) return;
    setStep(k);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const stepHints = p.hints[step] ?? [];
  const backHome = (
    <Link to="/app/problems" className="btn btn-ghost btn-sm">
      <ArrowLeft /> All problems
    </Link>
  );
  return (
    <div className="stack" key={gen}>
      <PageHeader
        crumbs={['Problems', `Problem ${p.n} of ${PRACTICE.length}`]}
        title={`${p.n}. ${p.title}`}
        actions={
          <>
            <span className={`badge we-level ${p.level === 'Easy' ? 'simple' : p.level.toLowerCase()}`}>{p.level}</span>
            <span className="badge">
              <Clock /> {p.minutes} min
            </span>
            {backHome}
          </>
        }
      />
      <div className="pr-story">
        <span className="label">Problem</span>
        <p>
          {parseStory(p.story).map((s, i) => (
            <span key={i}>{s.text}</span>
          ))}
        </p>
      </div>
      <div className="we-steps">
        {STEPS.map((s, k) => {
          const done = st.done.includes(k);
          const open = unlocked(k);
          return (
            <button key={s.name} className={`we-step ${k === step ? 'cur' : ''} ${done && k !== step ? 'seen' : ''} ${!open ? 'locked' : ''}`} onClick={() => go(k)} disabled={!open}>
              <span className="we-step-n">{done && k !== step ? <Check /> : !open ? <Lock /> : k + 1}</span>
              <span>
                <b>{s.name}</b>
                <small>{s.short}</small>
              </span>
            </button>
          );
        })}
      </div>
      <div className="pr-layout">
        <div className="we-body" key={step}>
          <div className="row" style={{ justifyContent: 'space-between' }}>
            <h2 className="we-step-title">
              Step {step + 1}: {STEPS[step].name}
            </h2>
            <span className="badge badge-brand">+{STEP_XP[step]} XP</span>
          </div>
          {step === 0 && <UnderstandStep p={p} onPass={() => pass(0)} passed={st.done.includes(0)} />}
          {step === 1 && <HandStep p={p} onPass={() => pass(1)} passed={st.done.includes(1)} />}
          {step === 2 && <PlanStep p={p} onPass={() => pass(2)} passed={st.done.includes(2)} />}
          {step === 3 && <EdgeStep p={p} onPass={() => pass(3)} />}
          {step === 4 && <CodeStep p={p} onPass={() => pass(4)} passed={st.done.includes(4)} code={code} setCode={(c) => saveCode(p.slug, c)} />}
          {step === 5 && (
            <>
              <TestStep p={p} code={code} />
              {!st.done.includes(5) && (
                <button className="btn btn-primary" style={{ width: 'fit-content' }} onClick={() => pass(5)}>
                  <Check /> Mark problem as solved
                </button>
              )}
            </>
          )}
        </div>
        <aside className="pr-side">
          <div className="pr-hints">
            <b>Stuck?</b>
            <span className="text-sm muted">Hints guide you without giving the whole answer.</span>
            {stepHints.slice(0, hints[step]).map((h) => (
              <div key={h} className="pr-hint anim-fade-up">
                💡 {h}
              </div>
            ))}
            {hints[step] < stepHints.length && (
              <button className="btn btn-secondary btn-sm" onClick={() => setHints((hs) => hs.map((n, k) => (k === step ? n + 1 : n)))}>
                <Lightbulb /> Show a hint ({stepHints.length - hints[step]} left)
              </button>
            )}
          </div>
          <div className="pr-hints">
            <b>Your progress</b>
            <span className="text-sm">
              {st.done.length} of 6 steps done
            </span>
            <ResetButton
              label="Reset this problem"
              what="(steps and your code)"
              count={st.done.length || (st.code ? 1 : 0)}
              onReset={() => {
                resetProblem(p.slug);
                setStep(0);
                setHints([0, 0, 0, 0, 0, 0]);
                setGen((g) => g + 1);
              }}
            />
          </div>
        </aside>
      </div>
      <div className="row we-nav" style={{ justifyContent: 'space-between' }}>
        <div className="row" style={{ gap: 8 }}>
          {backHome}
          <button className="btn btn-ghost" onClick={() => go(step - 1)} disabled={step === 0}>
            <ArrowLeft /> Previous step
          </button>
        </div>
        {step < 5 ? (
          <button className="btn btn-primary" onClick={() => go(step + 1)} disabled={!st.done.includes(step)}>
            {st.done.includes(step) ? `Next: ${STEPS[step + 1].name}` : 'Finish this step to continue'} <ArrowRight />
          </button>
        ) : next ? (
          <Link to={`/app/problems/practice/${next.slug}`} className="btn btn-primary">
            Next problem: {next.n}. {next.title} <ArrowRight />
          </Link>
        ) : (
          <Link to="/app/problems" className="btn btn-primary">
            All 10 done! Back to problems <ArrowRight />
          </Link>
        )}
      </div>
    </div>
  );
}
