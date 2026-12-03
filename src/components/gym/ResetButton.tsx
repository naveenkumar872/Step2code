import { useState } from 'react';
import { RotateCcw } from 'lucide-react';

/** A reset button that asks "are you sure?" inline before doing anything. */
export function ResetButton({ label, what, count, onReset }: { label: string; what: string; count: number; onReset: () => void }) {
  const [ask, setAsk] = useState(false);
  const [done, setDone] = useState(false);
  if (done)
    return (
      <span className="gym-reset-done" role="status">
        ✓ Reset. Start again!
      </span>
    );
  if (ask)
    return (
      <span className="gym-reset-ask" role="alertdialog" aria-label="Confirm reset">
        <span>
          Clear {count} solved puzzle{count === 1 ? '' : 's'} {what}?
        </span>
        <button
          className="btn btn-danger-soft btn-sm"
          onClick={() => {
            onReset();
            setAsk(false);
            setDone(true);
            window.setTimeout(() => setDone(false), 2500);
          }}
        >
          Yes, reset
        </button>
        <button className="btn btn-ghost btn-sm" onClick={() => setAsk(false)}>
          Cancel
        </button>
      </span>
    );
  return (
    <button className="btn btn-ghost btn-sm" onClick={() => setAsk(true)} disabled={count === 0} title={count === 0 ? 'Nothing solved yet' : undefined}>
      <RotateCcw /> {label}
    </button>
  );
}
