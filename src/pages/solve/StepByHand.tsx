import { useState } from 'react';
import { FeedbackSlot, type FeedbackState } from '@/components/ui/Feedback';
import type { StepProps } from './types';

export function StepByHand({ problem, onPass }: StepProps) {
  const [value, setValue] = useState('');
  const [fb, setFb] = useState<FeedbackState | null>(null);
  const { answer, prefix, explain, traps } = problem.byHand;

  const check = () => {
    const n = Number(value);
    if (value.trim() === '' || Number.isNaN(n)) return setFb({ kind: 'error', message: 'Type a number first.' });
    if (n === answer) {
      setFb({ kind: 'success', message: <>Correct. {explain}</> });
      onPass();
      return;
    }
    setFb({ kind: 'error', message: traps[String(n)] ?? 'Not quite. First find the total bill, then share it equally.' });
  };

  return (
    <>
      <div>
        <h2 style={{ fontSize: 'var(--display-xs)' }}>If you can't solve it on paper, you can't code it</h2>
        <p className="muted" style={{ marginTop: 6 }}>
          Use the numbers from the question. Work it out on paper or in your head.
        </p>
      </div>
      <form
        className="row"
        style={{ alignItems: 'flex-end' }}
        onSubmit={(e) => {
          e.preventDefault();
          check();
        }}
      >
        <label className="field">
          Each person pays ({prefix})
          <input className="input input-sm" id="by-hand" type="number" value={value} onChange={(e) => setValue(e.target.value)} />
        </label>
        <button className="btn btn-primary" type="submit">
          Check answer
        </button>
      </form>
      <FeedbackSlot state={fb} />
    </>
  );
}
