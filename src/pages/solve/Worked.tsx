import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, X } from 'lucide-react';
import { PageHeader } from '@/components/ui/Card';
import { PlayBar, usePlayer } from '@/components/learn/PlayBar';
import { Robot } from '@/components/learn/Robot';
import { ProgramRunner } from '@/components/learn/ProgramRunner';
import { TraceTable } from '@/components/learn/TraceTable';
import { runProgram } from '@/lib/cprog';
import { useProgress } from '@/lib/progress';
import { STEPS, WORKED, type QuickCheck, type WorkedExample } from '@/data/worked';
import { LISTS } from '@/content/lists';
import { Loaded } from '@/content/Loaded';
import { PRACTICE } from '@/data/practice';
import { resetAllProblems, usePractice } from '@/lib/practiceStore';
import { ResetButton } from '@/components/gym/ResetButton';
import { LockTag } from '@/components/paywall/Paywall';
import { practiceNeed, workedNeed } from '@/lib/access';

// ---------------------------------------------------------------------------
// small pieces
// ---------------------------------------------------------------------------

export function Caption({ mood = 'think', children }: { mood?: 'think' | 'happy' | 'celebrate' | 'talk' | 'sad'; children: React.ReactNode }) {
  return (
    <div className="viz-caption">
      <Robot mood={mood} size={40} />
      <span className="anim-fade-up">{children}</span>
    </div>
  );
}

/** One "Your turn" question after each step. */
function YourTurn({ id, c }: { id: string; c: QuickCheck }) {
  const { award } = useProgress();
  const [pick, setPick] = useState<number | null>(null);
  const ok = pick === c.answer;
  return (
    <div className="we-turn">
      <span className="we-turn-tag">Your turn</span>
      <b>{c.q}</b>
      <div className="gym-choices" style={{ justifyContent: 'flex-start' }}>
        {c.options.map((o, i) => (
          <button
            key={o}
            className={`gym-choice ${pick === i ? (ok ? 'right' : 'wrong') : ''}`}
            onClick={() => {
              setPick(i);
              if (i === c.answer) award(`worked-${id}`, 5, 'Worked example check');
            }}
          >
            {o}
          </button>
        ))}
      </div>
      {pick !== null && (
        <div className={`gym-fb ${ok ? 'ok' : 'bad'} anim-fade-up`}>
          {ok ? <Check /> : <X />}
          <span>
            {ok ? 'Right! ' : 'Not quite. '}
            {ok ? c.why : 'Read the step again, then try another option.'}
          </span>
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// step 1: understand — the story, with words sorted into inputs / output / not needed
// ---------------------------------------------------------------------------

export type Seg = { text: string; kind?: 'in' | 'out' | 'no'; why?: string; k?: number };
export function parseStory(s: string): Seg[] {
  const out: Seg[] = [];
  let k = 0;
  const re = /\[\[([^|\]]+)\|(in|out|no)\|([^\]]+)\]\]/g;
  let last = 0;
  for (const m of s.matchAll(re)) {
    out.push({ text: s.slice(last, m.index) });
    out.push({ text: m[1], kind: m[2] as Seg['kind'], why: m[3], k: k++ });
    last = m.index! + m[0].length;
  }
  out.push({ text: s.slice(last) });
  return out;
}

export function UnderstandScene({ story }: { story: string }) {
  const segs = useMemo(() => parseStory(story), [story]);
  const marks = segs.filter((s) => s.kind);
  const p = usePlayer(marks.length + 2, 1900, undefined, true);
  const shown = Math.min(p.t, marks.length);
  const cur = p.t >= 1 && p.t <= marks.length ? marks[p.t - 1] : null;
  const bin = (kind: Seg['kind']) => marks.slice(0, shown).filter((m) => m.kind === kind);
  const NAMES = { in: 'Inputs (the answer depends on them)', out: 'Output (what we must print)', no: 'Not needed (noise)' } as const;
  return (
    <div className="gym-explain">
      <PlayBar p={p} />
      <p className="we-story">
        {segs.map((s, i) =>
          s.kind ? (
            <mark key={i} className={`we-mark ${s.k! < shown ? `k-${s.kind}` : ''} ${cur === s ? 'cur' : ''}`}>
              {s.text}
            </mark>
          ) : (
            <span key={i}>{s.text}</span>
          ),
        )}
      </p>
      <div className="we-bins">
        {(['in', 'out', 'no'] as const).map((k) => (
          <div key={k} className={`we-bin k-${k}`}>
            <span className="we-bin-name">{NAMES[k]}</span>
            {bin(k).map((m) => (
              <span key={m.k} className={`we-chip k-${k} ${cur === m ? 'cur' : ''}`}>
                {m.text}
              </span>
            ))}
          </div>
        ))}
      </div>
      <Caption mood={p.t === marks.length + 1 ? 'celebrate' : 'think'}>
        {p.t === 0
          ? 'Read the question slowly. For every detail, ask: does the answer change if this changes?'
          : cur
            ? `"${cur.text}": ${cur.why}`
            : `Inputs: ${bin('in').map((m) => m.text).join(', ')}. Output: ${bin('out').map((m) => m.text).join(', ')}. Everything else is noise.`}
      </Caption>
    </div>
  );
}

// ---------------------------------------------------------------------------
// step 2: solve by hand — a table that grows row by row
// ---------------------------------------------------------------------------

export function HandScene({ hand: h }: { hand: { intro: string; head: string[]; rows: string[][]; says: string[]; result: string } }) {
  const p = usePlayer(h.rows.length + 2, 2300, undefined, true);
  const n = Math.max(0, Math.min(p.t, h.rows.length));
  const end = p.t === h.rows.length + 1;
  return (
    <div className="gym-explain">
      <PlayBar p={p} />
      <div className="tk-stage">
        <span className="tk-strategy">On paper first</span>
        <table className="pg-table tk-table we-table">
          <thead>
            <tr>
              {h.head.map((x) => (
                <th key={x}>{x}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {h.rows.slice(0, n).map((r, k) => (
              <tr key={k} className={`${k === n - 1 && !end ? 'hot' : ''} new`}>
                {r.map((c, j) => (
                  <td key={j}>{c}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Caption mood={end ? 'celebrate' : 'think'}>{p.t === 0 ? h.intro : end ? h.result : h.says[p.t - 1]}</Caption>
    </div>
  );
}

// ---------------------------------------------------------------------------
// step 3: plan — English steps appear in order, each with its reason
// ---------------------------------------------------------------------------

/** The question as an interview or coding site would show it: examples with explanations, then the limits. */
function ProblemCard({ problem }: { problem: NonNullable<WorkedExample['problem']> }) {
  return (
    <div className="we-problem">
      {problem.examples.map((e, k) => (
        <div key={k} className="we-example">
          <b>Example {k + 1}</b>
          <div className="we-example-io">
            <span>
              <small>Input</small>
              <code>{e.input}</code>
            </span>
            <span>
              <small>Output</small>
              <code>{e.output}</code>
            </span>
          </div>
          <p>{e.explain}</p>
        </div>
      ))}
      <div className="we-constraints">
        <b>Constraints</b>
        <ul>
          {problem.constraints.map((c) => (
            <li key={c}>
              <code>{c}</code>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/** Slow idea vs smart idea, with how the work grows. */
function Approaches({ list }: { list: NonNullable<WorkedExample['approaches']> }) {
  return (
    <div className="we-approaches">
      {list.map((a) => (
        <div key={a.name} className={`we-approach ${a.pick ? 'pick' : ''}`}>
          <div className="row" style={{ justifyContent: 'space-between', gap: 8 }}>
            <b>{a.name}</b>
            {a.pick && <span className="badge badge-brand">We use this</span>}
          </div>
          <p>{a.idea}</p>
          <div className="we-cost">
            <span>
              Time <code>{a.time}</code>
            </span>
            <span>
              Memory <code>{a.space}</code>
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}

function PlanScene({ w }: { w: WorkedExample }) {
  const p = usePlayer(w.plan.length + 2, 2100, undefined, true);
  const n = Math.min(p.t, w.plan.length);
  const end = p.t === w.plan.length + 1;
  return (
    <div className="gym-explain">
      <PlayBar p={p} />
      <ol className="we-plan">
        {w.plan.slice(0, n).map((s, k) => (
          <li key={k} className={k === n - 1 && !end ? 'cur' : ''}>
            <span className="we-plan-n">{k + 1}</span>
            <span>{s.text}</span>
          </li>
        ))}
      </ol>
      <Caption mood={end ? 'celebrate' : 'think'}>
        {p.t === 0 ? 'Turn what you did by hand into steps in plain English, in the order they must happen. No C yet.' : end ? 'This is the whole plan. If the plan is right, the code is just translation.' : w.plan[p.t - 1].why}
      </Caption>
    </div>
  );
}

// ---------------------------------------------------------------------------
// step 4: edge cases — test input → what goes wrong → the fix
// ---------------------------------------------------------------------------

function EdgeScene({ w }: { w: WorkedExample }) {
  const p = usePlayer(w.edges.length * 2 + 2, 2200, undefined, true);
  const end = p.t === w.edges.length * 2 + 1;
  const seen = Math.min(w.edges.length, Math.ceil(p.t / 2));
  const k = Math.ceil(p.t / 2) - 1;
  const showFix = (i: number) => i < k || (i === k && p.t % 2 === 0) || end;
  return (
    <div className="gym-explain">
      <PlayBar p={p} />
      <div className="we-edges">
        {w.edges.slice(0, seen).map((e, i) => (
          <div key={i} className={`we-edge ${i === k && !end ? 'cur' : ''}`}>
            <span className="we-edge-in">Try: {e.input}</span>
            <span className="we-edge-wrong">⚠ {e.wrong}</span>
            {showFix(i) && <span className="we-edge-fix">✓ {e.fix}</span>}
          </div>
        ))}
      </div>
      <Caption mood={end ? 'celebrate' : p.t % 2 === 1 ? 'sad' : 'happy'}>
        {p.t === 0
          ? 'Before coding, try to BREAK the plan: zero, one item, equal values, strange numbers. Hidden test cases do exactly this.'
          : end
            ? 'Every edge case either changes the plan or is checked and safe. Now we can write the code.'
            : p.t % 2 === 1
              ? `Try ${w.edges[k].input}. ${w.edges[k].wrong}`
              : w.edges[k].fix}
      </Caption>
    </div>
  );
}

// ---------------------------------------------------------------------------
// step 5: code — each English step lights up together with the C lines it became
// ---------------------------------------------------------------------------

function CodeScene({ w }: { w: WorkedExample }) {
  const p = usePlayer(w.map.length + 2, 2300, undefined, true);
  const cur = p.t >= 1 && p.t <= w.map.length ? p.t - 1 : -1;
  const lit = new Set(cur >= 0 ? w.map[cur].lines : []);
  const end = p.t === w.map.length + 1;
  return (
    <div className="gym-explain">
      <PlayBar p={p} />
      <div className="we-code">
        <ol className="we-plan small">
          {w.map.map((m, k) => (
            <li key={k} className={`${k === cur ? 'cur' : ''} ${k < cur || end ? 'done' : ''}`}>
              <span className="we-plan-n">{k + 1}</span>
              <span>{m.step}</span>
            </li>
          ))}
        </ol>
        <div className="sx-code we-codepanel">
          {w.code.map((l, k) => (
            <div key={k} className={`sx-line ${lit.has(k) ? 'on' : ''}`}>
              <span>{k + 1}</span>
              <code>{l || ' '}</code>
            </div>
          ))}
        </div>
      </div>
      <Caption mood={end ? 'celebrate' : 'think'}>
        {p.t === 0 ? 'Now translate. Each English step becomes a few lines of C. Watch them light up together.' : end ? 'Every line of code comes from a step of the plan. Nothing is guessed.' : w.map[cur].say}
      </Caption>
    </div>
  );
}

// ---------------------------------------------------------------------------
// step 6: test — run every case, then watch it line by line
// ---------------------------------------------------------------------------

function TestStep({ w }: { w: WorkedExample }) {
  const results = useMemo(
    () =>
      w.tests.map((t) => {
        const s = runProgram(w.code, t.input, 2000);
        const last = s[s.length - 1];
        const out = last?.out ?? '';
        return { ...t, pass: last?.kind !== 'error' && out.includes(t.expect), out: out.trim().split('\n').slice(-1)[0] };
      }),
    [w],
  );
  return (
    <div className="stack-sm" style={{ gap: 14 }}>
      <div className="we-tests-wrap">
      <table className="pg-table we-tests">
        <thead>
          <tr>
            <th>test</th>
            <th>input</th>
            <th>expected</th>
            <th>program printed</th>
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
                <code>{r.out}</code>
              </td>
              <td className={r.pass ? 'pass' : 'fail'}>{r.pass ? '✓ pass' : '✗ fail'}</td>
            </tr>
          ))}
        </tbody>
      </table>
      </div>
      <ProgramRunner
        id={`worked-${w.slug}`}
        file={`${w.slug}.c`}
        goal="Run it line by line. Pick another test input to see each case."
        lines={w.code}
        input={w.tests[0].input}
        inputPresets={w.tests.map((t) => ({ label: t.name, value: t.input }))}
        maxSteps={2000}
      />
      {w.trace && <TraceTable id={`worked-${w.slug}`} lines={w.code} loopLine={w.trace.loopLine} watch={w.trace.watch} input={w.trace.input} note={w.trace.note} maxSteps={2000} />}
    </div>
  );
}

// ---------------------------------------------------------------------------
// the page
// ---------------------------------------------------------------------------

export function WorkedPage() {
  const { slug = '' } = useParams();
  return (
    <Loaded def={LISTS.worked} field="slug" id={slug} need={workedNeed(slug)} what="This worked example" back={{ to: '/app/problems', label: 'All problems' }}>
      {(w) => <WorkedInner key={slug} w={w} />}
    </Loaded>
  );
}

function WorkedInner({ w }: { w: WorkedExample }) {
  const [step, setStep] = useState(0);
  const [seen, setSeen] = useState<Set<number>>(new Set([0]));
  const idx = WORKED.findIndex((x) => x.slug === w.slug);
  const next = WORKED[idx + 1];
  const go = (k: number) => {
    setStep(k);
    setSeen((s) => new Set(s).add(k));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const checks = [w.understandCheck, w.handCheck, w.planCheck, w.edgeCheck, w.codeCheck];
  return (
    <div className="stack">
      <PageHeader
        crumbs={['Problems', 'Learn the method', w.level]}
        title={w.title}
        description={w.tagline}
        actions={
          <Link to="/app/problems" className="btn btn-ghost btn-sm">
            <ArrowLeft /> All problems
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
        {STEPS.map((s, k) => (
          <button key={s.name} className={`we-step ${k === step ? 'cur' : ''} ${seen.has(k) && k !== step ? 'seen' : ''}`} onClick={() => go(k)}>
            <span className="we-step-n">{seen.has(k) && k !== step ? <Check /> : k + 1}</span>
            <span>
              <b>{s.name}</b>
              <small>{s.short}</small>
            </span>
          </button>
        ))}
      </div>
      <div className="we-body" key={step}>
        <h2 className="we-step-title">
          Step {step + 1}: {STEPS[step].name}
        </h2>
        {step === 0 && w.problem && <ProblemCard problem={w.problem} />}
        {step === 0 && <UnderstandScene story={w.story} />}
        {step === 1 && <HandScene hand={w.hand} />}
        {step === 2 && w.approaches && <Approaches list={w.approaches} />}
        {step === 2 && <PlanScene w={w} />}
        {step === 3 && <EdgeScene w={w} />}
        {step === 4 && <CodeScene w={w} />}
        {step === 5 && <TestStep w={w} />}
        {step < 5 && <YourTurn id={`${w.slug}-${step}`} c={checks[step]} />}
      </div>
      <div className="row we-nav" style={{ justifyContent: 'space-between' }}>
        <button className="btn btn-ghost" onClick={() => go(step - 1)} disabled={step === 0}>
          <ArrowLeft /> Back
        </button>
        {step < 5 ? (
          <button className="btn btn-primary" onClick={() => go(step + 1)}>
            Next: {STEPS[step + 1].name} <ArrowRight />
          </button>
        ) : next ? (
          <Link to={`/app/problems/learn/${next.slug}`} className="btn btn-primary" onClick={() => setStep(0)}>
            Next example: {next.title} ({next.level}) <ArrowRight />
          </Link>
        ) : (
          <Link to="/app/problems" className="btn btn-primary">
            Done! Back to problems <ArrowRight />
          </Link>
        )}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// problems home
// ---------------------------------------------------------------------------

export function ProblemsHome() {
  const store = usePractice();
  return (
    <div className="stack">
      <PageHeader crumbs={['Problems']} title="Solve problems, step by step" description={`Every problem is solved with the same 6 steps. First watch the method on ${WORKED.length} examples, then solve problems yourself.`} />
      <div className="we-method">
        {STEPS.map((s, k) => (
          <div key={s.name} className="we-method-step">
            <span className="we-step-n">{k + 1}</span>
            <b>{s.name}</b>
            <small>{s.short}</small>
          </div>
        ))}
      </div>
      <h2 className="gym-section">Learn the method: {WORKED.length} worked examples</h2>
      <div className="gym-tracks">
        {WORKED.map((w) => (
          <Link key={w.slug} to={`/app/problems/learn/${w.slug}`} className="gym-track">
            <span className="row" style={{ gap: 6 }}>
              <span className={`badge we-level ${w.level.toLowerCase()}`} style={{ width: 'fit-content' }}>
                {w.level}
              </span>
              <LockTag need={workedNeed(w.slug)} />
            </span>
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
      <div className="row" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
        <h2 className="gym-section">Practice: 10 problems, easy to hard</h2>
        <ResetButton label="Reset all problems" what="in every practice problem (and your code)" count={Object.values(store).reduce((n, x) => n + x.done.length, 0)} onReset={resetAllProblems} />
      </div>
      <div className="pr-list">
        {PRACTICE.map((p) => {
          const done = store[p.slug]?.done.length ?? 0;
          return (
            <Link key={p.slug} to={`/app/problems/practice/${p.slug}`} className={`pr-item ${done === 6 ? 'solved' : ''}`}>
              <span className="pr-item-n">{done === 6 ? <Check /> : p.n}</span>
              <div className="pr-item-text">
                <b>{p.title}</b>
                <span>{p.skills.join(' · ')}</span>
              </div>
              <span className={`badge we-level ${p.level === 'Easy' ? 'simple' : p.level.toLowerCase()}`}>{p.level}</span>
              <LockTag need={practiceNeed(p.slug)} />
              <span className="pr-item-meta">{p.minutes} min</span>
              <span className="pr-item-meta">{done}/6 steps</span>
              <div className="pr-item-bar">
                <span style={{ width: `${(done / 6) * 100}%` }} />
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
