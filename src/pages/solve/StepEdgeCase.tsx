import { useMemo, useState } from 'react';
import { FeedbackSlot } from '@/components/ui/Feedback';
import { shuffle } from '@/lib/utils';
import type { StepProps } from './types';

export function StepEdgeCase({ problem, onPass }: StepProps) {
  const options = useMemo(() => shuffle(problem.edgeCase.options), [problem]);
  const [picked, setPicked] = useState<number | null>(null);
  const choice = picked === null ? null : options[picked];

  const pick = (i: number) => {
    setPicked(i);
    if (options[i].correct) onPass();
  };

  return (
    <>
      <div>
        <h2 style={{ fontSize: 'var(--display-xs)' }}>{problem.edgeCase.question}</h2>
        <p className="muted" style={{ marginTop: 6 }}>
          Good programmers ask "what could break this?" before writing code.
        </p>
      </div>
      <div className="options" role="radiogroup">
        {options.map((o, i) => (
          <button
            key={o.text}
            role="radio"
            aria-checked={picked === i}
            className={`option ${picked === i ? (o.correct ? 'correct' : 'wrong') : ''}`}
            onClick={() => pick(i)}
          >
            <span className="radio" />
            {o.text}
          </button>
        ))}
      </div>
      {choice && (
        <FeedbackSlot
          state={
            choice.correct
              ? { kind: 'success', message: <>Exactly. Checking for special inputs like 0, negative numbers or empty lists is called handling <b>edge cases</b>. You'll see it in the code next.</> }
              : { kind: 'error', message: choice.why }
          }
        />
      )}
    </>
  );
}
