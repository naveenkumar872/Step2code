import { useMemo, useState } from 'react';
import { Check } from 'lucide-react';
import { FeedbackSlot, type FeedbackState } from '@/components/ui/Feedback';
import { shuffle } from '@/lib/utils';
import type { StepProps } from './types';

export function StepUnderstand({ problem, onPass }: StepProps) {
  const inputs = useMemo(() => shuffle(problem.understand.inputs), [problem]);
  const outputs = useMemo(() => shuffle(problem.understand.outputs), [problem]);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [output, setOutput] = useState<string | null>(null);
  const [fb, setFb] = useState<FeedbackState | null>(null);

  const toggle = (label: string) =>
    setSelected((s) => {
      const next = new Set(s);
      if (next.has(label)) next.delete(label);
      else next.add(label);
      return next;
    });

  const check = () => {
    const wrong = inputs.find((i) => !i.correct && selected.has(i.label));
    if (wrong) return setFb({ kind: 'error', message: <>Does <b>{wrong.label.toLowerCase()}</b> change how much each person pays? If not, it's not an input.</> });
    const missing = inputs.find((i) => i.correct && !selected.has(i.label));
    if (missing) return setFb({ kind: 'error', message: <>You missed an input. Could you work out the answer without <b>{missing.label.toLowerCase()}</b>?</> });
    if (!output) return setFb({ kind: 'error', message: 'Now pick the output: what does the question ask you to find?' });
    if (!outputs.find((o) => o.label === output)?.correct) return setFb({ kind: 'error', message: 'Read the last line of the question again. What does it ask you to tell?' });
    setFb({
      kind: 'success',
      message: (
        <>
          Correct. <b>Inputs:</b> item prices and number of friends. <b>Output:</b> each person's share. Knowing this solves half the problem.
        </>
      ),
    });
    onPass();
  };

  return (
    <>
      <div>
        <h2 style={{ fontSize: 'var(--display-xs)' }}>Before solving, find what's given and what's asked</h2>
        <p className="muted" style={{ marginTop: 6 }}>
          Inputs are what the answer depends on. The output is what you must find.
        </p>
      </div>
      <div className="stack-sm">
        <span className="label">Which of these are inputs? Select all that apply.</span>
        <div className="chips">
          {inputs.map((i) => (
            <button key={i.label} className={`chip ${selected.has(i.label) ? 'selected' : ''}`} aria-pressed={selected.has(i.label)} onClick={() => toggle(i.label)}>
              {selected.has(i.label) && <Check />}
              {i.label}
            </button>
          ))}
        </div>
      </div>
      <div className="stack-sm">
        <span className="label">What is the output?</span>
        <div className="chips">
          {outputs.map((o) => (
            <button key={o.label} className={`chip ${output === o.label ? 'selected' : ''}`} aria-pressed={output === o.label} onClick={() => setOutput(o.label)}>
              {output === o.label && <Check />}
              {o.label}
            </button>
          ))}
        </div>
      </div>
      <div>
        <button className="btn btn-primary" onClick={check}>
          Check answer
        </button>
      </div>
      <FeedbackSlot state={fb} />
    </>
  );
}
