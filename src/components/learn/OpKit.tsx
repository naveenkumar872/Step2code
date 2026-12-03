import { useEffect, useMemo, useState } from 'react';
import { ChevronRight, Pause, Play, RotateCcw } from 'lucide-react';
import { fmtVal, printed, trace, type Env, type Val } from '@/lib/cexpr';
import { useProgress } from '@/lib/progress';
import { Robot } from './Robot';

const typeLabel = (v: Val) => (v.type === 'char' ? 'char' : v.type);

/** Memory boxes for a set of variables; changed ones flash. */
export function VarBoxes({ env, before }: { env: Env; before?: Env }) {
  return (
    <div className="op-vars">
      {Object.entries(env).map(([k, v]) => {
        const changed = before && before[k] && before[k].v !== v.v;
        return (
          <div key={k} className={`op-var ${changed ? 'changed' : ''}`}>
            <span className="op-var-type">{typeLabel(v)}</span>
            <span className="op-var-val val-swap" key={`${k}-${v.v}`}>
              {changed && <span className="old">{fmtVal(before![k])}</span>}
              <span className={changed ? 'anim-drop' : ''}>{fmtVal(v)}</span>
            </span>
            <span className="op-var-name">{k}</span>
          </div>
        );
      })}
    </div>
  );
}

/**
 * Type (or pick) a C expression and watch C solve it one step at a time,
 * in the same order the real compiler would.
 */
export function ExprStepper({
  id,
  env,
  presets,
  initial,
  editable = true,
  substitute = true,
}: {
  id: string;
  env: Env;
  presets?: string[];
  initial: string;
  editable?: boolean;
  substitute?: boolean;
}) {
  const { award } = useProgress();
  const [expr, setExpr] = useState(initial);
  const [shown, setShown] = useState(0);
  const [playing, setPlaying] = useState(false);
  const t = useMemo(() => trace(expr, env, { substituteFirst: substitute }), [expr, env, substitute]);
  const total = t.steps.length;
  const done = shown >= total;

  useEffect(() => {
    setShown(0);
    setPlaying(false);
  }, [expr]);

  useEffect(() => {
    if (!playing) return;
    if (done) {
      setPlaying(false);
      return;
    }
    const tm = window.setTimeout(() => setShown((s) => s + 1), 1100);
    return () => window.clearTimeout(tm);
  }, [playing, shown, done]);

  useEffect(() => {
    if (done && total > 0) award(`stepper-${id}`, 10, 'Solved an expression step by step');
  }, [done, total, id, award]);

  const finalEnv = t.env;
  const changedVars = Object.keys(finalEnv).filter((k) => env[k] && env[k].v !== finalEnv[k].v);

  return (
    <div className="stepper-box">
      <div className="stack-sm" style={{ gap: 6 }}>
        <span className="label">Variables</span>
        <VarBoxes env={done ? finalEnv : env} before={done && changedVars.length ? env : undefined} />
      </div>

      <div className="stack-sm" style={{ gap: 6 }}>
        <span className="label">Expression</span>
        {editable ? (
          <input className="lab-input" id={`expr-${id}`} value={expr} spellCheck={false} onChange={(e) => setExpr(e.target.value)} aria-label="C expression" />
        ) : (
          <div className="lab-input" style={{ display: 'flex', alignItems: 'center' }}>
            {expr}
          </div>
        )}
        {presets && (
          <div className="presets">
            {presets.map((p) => (
              <button key={p} onClick={() => setExpr(p)}>
                {p}
              </button>
            ))}
          </div>
        )}
      </div>

      {t.error && !t.steps.length ? (
        <div className="diag error">
          <span>{t.error}</span>
        </div>
      ) : (
        <>
          {t.bracketed && t.bracketed !== expr.trim() && (
            <div className="text-sm">
              <span className="muted">How C groups it: </span>
              <code>{t.bracketed}</code>
            </div>
          )}
          <div className="steps-list" aria-live="polite">
            <div className="step-row start">
              <span className="step-n">Start</span>
              <span className="step-expr">{expr}</span>
            </div>
            {t.steps.slice(0, shown).map((s, i) => (
              <div className={`step-row anim-fade-up kind-${s.kind}`} key={`${expr}-${i}`}>
                <span className="step-n">Step {i + 1}</span>
                <span className="step-expr">
                  {s.before.map((seg, k) => (
                    <span key={k} className={seg.hl ? 'step-hl' : ''}>
                      {seg.text}
                    </span>
                  ))}
                  <span className="step-arrow">→</span>
                  <b>{s.after}</b>
                </span>
                <span className="step-note">{s.note}</span>
              </div>
            ))}
          </div>
          {t.error && done && (
            <div className="diag error anim-shake">
              <span>
                <b>Stops here:</b> {t.error}
              </span>
            </div>
          )}
          {done && t.value && (
            <div className="result-row anim-pop">
              <Robot mood="happy" size={44} />
              <div>
                <div className="text-sm muted">Final value</div>
                <div className="result-val">
                  {fmtVal(t.value)} <span className="badge">{typeLabel(t.value)}</span>
                </div>
                <div className="text-xs muted">
                  printf with {t.value.type === 'int' || t.value.type === 'char' ? '%d' : '%f'} shows: <code>{printed(t.value)}</code>
                </div>
              </div>
            </div>
          )}
          <div className="row">
            <button
              className="btn btn-primary btn-sm"
              onClick={() => {
                if (done) setShown(0);
                setPlaying(!playing);
              }}
              disabled={!total}
            >
              {playing ? <Pause /> : <Play />} {playing ? 'Pause' : done ? 'Solve again' : 'Solve step by step'}
            </button>
            <button className="btn btn-secondary btn-sm" onClick={() => { setPlaying(false); setShown((s) => Math.min(total, s + 1)); }} disabled={done}>
              Next step <ChevronRight />
            </button>
            <button className="btn btn-ghost btn-sm" onClick={() => { setPlaying(false); setShown(total); }} disabled={done}>
              Show all
            </button>
            <button className="btn btn-ghost btn-sm" onClick={() => { setPlaying(false); setShown(0); }}>
              <RotateCcw /> Reset
            </button>
          </div>
        </>
      )}
    </div>
  );
}

/** Shows a small table of expressions and their real results. */
export function ResultTable({ env, rows }: { env: Env; rows: { expr: string; note?: string }[] }) {
  return (
    <div className="card table-wrap">
      <table className="table">
        <thead>
          <tr>
            <th>Expression</th>
            <th>Result</th>
            <th>Type</th>
            <th>Why</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => {
            const t = trace(r.expr, env);
            return (
              <tr key={r.expr}>
                <td className="strong">
                  <code>{r.expr}</code>
                </td>
                <td style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: 'var(--gray-900)' }}>{t.value ? fmtVal(t.value) : 'error'}</td>
                <td>{t.value ? typeLabel(t.value) : '–'}</td>
                <td style={{ whiteSpace: 'normal', minWidth: 200 }}>{r.note}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
