import { useMemo, useState, type ReactNode } from 'react';
import { mixOrder } from '@/lib/utils';
import { AlertTriangle, BookOpen, Check, CircleCheck, Lightbulb, Sparkles, XCircle } from 'lucide-react';
import { Confetti, Robot, type RobotMood } from './Robot';

/** A titled block inside a lesson. */
export function Section({ id, eyebrow, title, children }: { id?: string; eyebrow?: string; title: string; children: ReactNode }) {
  return (
    <section className="lesson-section" id={id ?? 's-' + title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}>
      {eyebrow && <span className="overline">{eyebrow}</span>}
      <h2>{title}</h2>
      <div className="lesson-body">{children}</div>
    </section>
  );
}

type CalloutKind = 'analogy' | 'tip' | 'mistake' | 'remember';
const CALLOUT: Record<CalloutKind, { icon: typeof Lightbulb; label: string }> = {
  analogy: { icon: Sparkles, label: 'Real-life example' },
  tip: { icon: Lightbulb, label: 'Tip' },
  mistake: { icon: AlertTriangle, label: 'Common mistake' },
  remember: { icon: BookOpen, label: 'Remember' },
};

export function Callout({ kind, title, children }: { kind: CalloutKind; title?: string; children: ReactNode }) {
  const { icon: Icon, label } = CALLOUT[kind];
  return (
    <aside className={`callout callout-${kind}`}>
      <Icon aria-hidden />
      <div>
        <b>{title ?? label}</b>
        <div>{children}</div>
      </div>
    </aside>
  );
}

/** An interactive panel inside a lesson. */
export function TryIt({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
  return (
    <div className="tryit">
      <div className="tryit-head">
        <span className="badge badge-brand">Try it</span>
        <div>
          <b>{title}</b>
          {hint && <p className="text-sm muted">{hint}</p>}
        </div>
      </div>
      <div className="tryit-body">{children}</div>
    </div>
  );
}

export interface QuizQuestion {
  q: ReactNode;
  code?: ReactNode;
  options: string[];
  answer: number;
  explain: ReactNode;
}

/** End-of-lesson check. Calls onComplete when every question is answered correctly. */
export function Quiz({ questions, onComplete }: { questions: QuizQuestion[]; onComplete: () => void }) {
  const [picked, setPicked] = useState<(number | null)[]>(() => questions.map(() => null));
  const [last, setLast] = useState<{ ok: boolean; n: number } | null>(null);
  const correct = picked.filter((p, i) => p === questions[i].answer).length;
  const allRight = correct === questions.length;
  // mixed once per set of questions (the parent passes a new array on every render)
  const sig = questions.map((q) => q.options.join('|')).join('||');
  const order = useMemo(() => questions.map((q) => mixOrder(q.options)), [sig]); // eslint-disable-line react-hooks/exhaustive-deps

  const pick = (qi: number, oi: number) => {
    const next = picked.map((p, i) => (i === qi ? oi : p));
    setPicked(next);
    setLast((l) => ({ ok: oi === questions[qi].answer, n: (l?.n ?? 0) + 1 }));
    if (next.every((p, i) => p === questions[i].answer)) onComplete();
  };

  const mood: RobotMood = allRight ? 'celebrate' : !last ? 'think' : last.ok ? 'happy' : 'sad';
  const line = allRight ? 'All correct. Brilliant!' : !last ? 'Take your time. Read every option.' : last.ok ? 'Correct! Keep going.' : 'Not quite. Try again!';

  return (
    <div className="quiz" id="lesson-quiz">
      <div className="quiz-head">
        <div className="quiz-robot">
          <Robot key={`${mood}-${last?.n ?? 0}`} mood={mood} size={52} />
          <div>
            <b>Check your understanding</b>
            <p className="text-sm muted anim-fade-up" key={line}>
              {line}
            </p>
          </div>
        </div>
        <span className={`badge ${allRight ? 'badge-success' : ''}`} style={{ alignSelf: 'center' }}>
          {correct} / {questions.length} correct
        </span>
        {allRight && <Confetti key="quiz-done" />}
      </div>
      {questions.map((q, qi) => {
        const p = picked[qi];
        const answered = p !== null;
        const right = p === q.answer;
        return (
          <div className="quiz-q" key={qi}>
            <div className="quiz-q-title">
              <span className="quiz-num">{qi + 1}</span>
              <div>{q.q}</div>
            </div>
            {q.code}
            <div className="options" role="radiogroup">
              {order[qi].map((oi) => (
                <button
                  key={oi}
                  role="radio"
                  aria-checked={p === oi}
                  className={`option ${p === oi ? (right ? 'correct' : 'wrong') : ''}`}
                  onClick={() => pick(qi, oi)}
                  disabled={right}
                >
                  <span className="radio" />
                  <span className="opt-text">{q.options[oi]}</span>
                  {p === oi && (right ? <CircleCheck className="opt-icon ok" /> : <XCircle className="opt-icon bad" />)}
                </button>
              ))}
            </div>
            {answered && (
              <div className={`quiz-explain anim-fade-up ${right ? 'ok' : 'bad'}`} key={`${qi}-${p}`}>
                {right ? <Check aria-hidden /> : <XCircle aria-hidden />}
                <div>{right ? q.explain : 'Not quite. Read the question again and try another option.'}</div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

/** A little terminal that shows commands and their output. */
export function Terminal({ lines }: { lines: { kind?: 'cmd' | 'out' | 'err' | 'warn' | 'dim'; text: string }[] }) {
  return (
    <div className="terminal">
      {lines.map((l, i) => (
        <div
          key={`${i}-${l.text}`}
          className={`anim-fade-up ${l.kind === 'err' ? 't-err' : l.kind === 'warn' ? 't-warn' : l.kind === 'dim' ? 't-dim' : l.kind === 'cmd' ? 't-cmd' : ''}`}
          style={{ animationDelay: `${i * 70}ms` }}
        >
          {l.kind === 'cmd' && <span className="t-dim">$ </span>}
          {l.text}
        </div>
      ))}
    </div>
  );
}
