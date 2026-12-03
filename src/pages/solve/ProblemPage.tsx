import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight, Check, Clock, Lightbulb } from 'lucide-react';
import { Card, PageHeader } from '@/components/ui/Card';
import { Feedback } from '@/components/ui/Feedback';
import { problems, STEP_DESCRIPTIONS, STEP_NAMES } from '@/data/problems';
import { useProgress } from '@/lib/progress';
import { StepUnderstand } from './StepUnderstand';
import { StepByHand } from './StepByHand';
import { StepPlan } from './StepPlan';
import { StepEdgeCase } from './StepEdgeCase';
import { StepCode } from './StepCode';

const STEP_XP = [15, 15, 20, 15, 25];

export function ProblemPage() {
  const { slug = '' } = useParams();
  const problem = problems[slug];
  const { award } = useProgress();
  const [current, setCurrent] = useState(0);
  const [unlocked, setUnlocked] = useState(0); // highest step index the student may open
  const [hintsShown, setHintsShown] = useState<number[]>([0, 0, 0, 0, 0]);

  if (!problem) {
    return (
      <Card title="Problem not found">
        <p className="muted">This problem does not exist yet.</p>
        <Link to="/app" className="btn btn-primary" style={{ width: 'fit-content' }}>
          Back to dashboard
        </Link>
      </Card>
    );
  }

  const passed = current < unlocked || (current === 4 && unlocked === 5);
  const onPass = () => {
    award(`${problem.slug}-step-${current}`, STEP_XP[current], `${STEP_NAMES[current]} done`);
    setUnlocked((u) => Math.max(u, current + 1));
  };
  const go = (i: number) => {
    if (i <= unlocked && i < 5) setCurrent(i);
  };
  const showHint = () => setHintsShown((h) => h.map((n, i) => (i === current ? Math.min(3, n + 1) : n)));
  const hints = problem.hints[current].slice(0, hintsShown[current]);

  const stepProps = { problem, onPass };

  return (
    <>
      <PageHeader
        crumbs={['Problems', `Week ${problem.week}`]}
        title={problem.title}
        actions={
          <>
            <span className="badge badge-success">{problem.difficulty}</span>
            <span className="badge">
              <Clock /> {problem.minutes} min
            </span>
          </>
        }
      />

      <div className="solve-layout">
        <div className="stack">
          <div className="problem-statement">
            <span className="overline" style={{ color: 'var(--warning-700)' }}>
              Problem
            </span>
            {problem.statement.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>

          <div className="card">
            <div className="card-head">
              <div>
                <div className="overline">
                  Step {current + 1} of 5 · {STEP_NAMES[current]}
                </div>
              </div>
              <span className="badge badge-brand">+{STEP_XP[current]} XP</span>
            </div>
            <div className="card-body">
              {current === 0 && <StepUnderstand key="s0" {...stepProps} />}
              {current === 1 && <StepByHand key="s1" {...stepProps} />}
              {current === 2 && <StepPlan key="s2" {...stepProps} />}
              {current === 3 && <StepEdgeCase key="s3" {...stepProps} />}
              {current === 4 && <StepCode key="s4" {...stepProps} />}

              {passed && current < 4 && (
                <div>
                  <button className="btn btn-primary" onClick={() => go(current + 1)}>
                    Next: {STEP_NAMES[current + 1]} <ArrowRight />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="stack">
          <Card title="Your progress" flush>
            <nav className="steps-nav" aria-label="Problem steps">
              {STEP_NAMES.map((name, i) => {
                const done = i < unlocked;
                return (
                  <button
                    key={name}
                    className={`step-link ${done ? 'done' : ''} ${i === current ? 'current' : ''}`}
                    disabled={i > unlocked}
                    onClick={() => go(i)}
                    aria-current={i === current ? 'step' : undefined}
                  >
                    <span className="dot">{done ? <Check /> : i + 1}</span>
                    <span>
                      <span className="t">{name}</span>
                      <br />
                      <span className="d">{STEP_DESCRIPTIONS[i]}</span>
                    </span>
                  </button>
                );
              })}
            </nav>
          </Card>

          <Card title="Stuck?" subtitle="Hints guide you. They never give the full answer.">
            {hints.map((h, i) => (
              <Feedback kind="hint" key={i}>
                <b>Hint {i + 1}.</b> {h}
              </Feedback>
            ))}
            <button className="btn btn-secondary" onClick={showHint} disabled={hintsShown[current] >= 3}>
              <Lightbulb />
              {hintsShown[current] === 0 ? 'Show a hint' : hintsShown[current] < 3 ? `Show hint ${hintsShown[current] + 1} of 3` : 'No more hints'}
            </button>
          </Card>
        </div>
      </div>
    </>
  );
}
