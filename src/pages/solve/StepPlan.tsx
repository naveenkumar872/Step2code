import { useMemo, useState } from 'react';
import { RotateCcw, Undo2 } from 'lucide-react';
import { FeedbackSlot, type FeedbackState } from '@/components/ui/Feedback';
import { shuffle } from '@/lib/utils';
import type { StepProps } from './types';

export function StepPlan({ problem, onPass }: StepProps) {
  const pool = useMemo(() => shuffle(problem.plan), [problem]);
  const [order, setOrder] = useState<string[]>([]);
  const [fb, setFb] = useState<FeedbackState | null>(null);
  const textOf = (id: string) => problem.plan.find((p) => p.id === id)?.text ?? id;

  const check = () => {
    const at = (id: string) => order.indexOf(id);
    if (at('show') !== order.length - 1) return setFb({ kind: 'error', message: 'Can you show the answer before you calculate it? Move "Show" to the end.' });
    if (at('total') < at('prices')) return setFb({ kind: 'error', message: "You're adding prices before you have them. Get the prices first." });
    if (at('divide') < at('total') || at('divide') < at('friends'))
      return setFb({ kind: 'error', message: 'To divide, you need both the total and the number of friends ready first.' });
    setFb({ kind: 'success', message: <>Great plan. An ordered list of steps like this is called an <b>algorithm</b>. Next, think about what could go wrong.</> });
    onPass();
  };

  return (
    <>
      <div>
        <h2 style={{ fontSize: 'var(--display-xs)' }}>Put the steps in order. This is your algorithm.</h2>
        <p className="muted" style={{ marginTop: 6 }}>
          Tap each step in the order you did it by hand.
        </p>
      </div>
      <div className="chips">
        {pool
          .filter((p) => !order.includes(p.id))
          .map((p) => (
            <button key={p.id} className="chip" onClick={() => { setOrder((o) => [...o, p.id]); setFb(null); }}>
              {p.text}
            </button>
          ))}
      </div>
      {order.length ? (
        <div className="seq">
          {order.map((id, i) => (
            <div className="seq-item" key={id}>
              <span className="num">{i + 1}</span>
              {textOf(id)}
            </div>
          ))}
        </div>
      ) : (
        <div className="seq-empty">Your plan will appear here.</div>
      )}
      <div className="row">
        <button className="btn btn-primary" onClick={check} disabled={order.length < problem.plan.length}>
          Check order
        </button>
        <button className="btn btn-secondary" onClick={() => setOrder((o) => o.slice(0, -1))} disabled={!order.length}>
          <Undo2 /> Undo
        </button>
        <button className="btn btn-ghost" onClick={() => { setOrder([]); setFb(null); }}>
          <RotateCcw /> Reset
        </button>
      </div>
      <FeedbackSlot state={fb} />
    </>
  );
}
