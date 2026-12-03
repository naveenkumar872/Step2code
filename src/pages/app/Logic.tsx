import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, Flame, Lock } from 'lucide-react';
import { Card, PageHeader } from '@/components/ui/Card';
import { CodeBlock } from '@/components/ui/CodeBlock';
import { FeedbackSlot, type FeedbackState } from '@/components/ui/Feedback';
import { useProgress } from '@/lib/progress';
import { dayKey, resetAll, streakOf, useGym } from '@/lib/gym';
import { ResetButton } from '@/components/gym/ResetButton';
import { solvedIn, TRACKS } from '@/data/gym/tracks';
import type { Skill } from '@/data/gym/types';
import { dailySet, useDailyPool } from './LogicTrack';
import { LockTag } from '@/components/paywall/Paywall';
import { logicNeed } from '@/lib/access';

const SKILLS: Skill[] = ['Pattern', 'Strategy', 'Compare', 'Trace', 'Sequence', 'Deduce', 'Number', 'Aptitude'];

export function LogicPage() {
  const gym = useGym();
  const day = dayKey();
  const pool = useDailyPool();
  const set = useMemo(() => (pool ? dailySet(gym.solved, pool, day) : []), [gym.solved, day, pool]);
  const doneToday = set.filter((x) => gym.solved[x.p.id]).length;
  const streak = streakOf(gym);
  const skillRows = SKILLS.map((s) => {
    const ts = TRACKS.filter((t) => t.skill === s);
    return { s, done: ts.reduce((n, t) => n + solvedIn(t, gym.solved), 0), total: ts.reduce((n, t) => n + (t.count ?? 0), 0) };
  });
  return (
    <>
      <PageHeader
        crumbs={['Learn', 'Logic gym']}
        title="Train your brain before your fingers"
        description="Every coding problem uses the same thinking patterns: spot the rule, compare, follow steps exactly, and reason it out. No code needed here."
      />
      <div className="gym-top">
        <div className="gym-daily">
          <div className="gym-daily-head">
            <span className="gym-daily-kicker">Today's workout</span>
            <span className="gym-streak">
              <Flame /> {streak} day{streak === 1 ? '' : 's'}
            </span>
          </div>
          <h2>5 puzzles · about 10 minutes</h2>
          <div className="gym-daily-dots">
            {set.map((x) => (
              <span key={x.p.id} className={`gym-dot small ${gym.solved[x.p.id] ? 'done' : ''}`} title={`${x.t.title}: ${x.p.title}`}>
                {gym.solved[x.p.id] ? <Check /> : x.t.icon}
              </span>
            ))}
          </div>
          <p>{doneToday === set.length && set.length ? 'Done for today. Your streak is safe!' : `${doneToday} of ${set.length} done. A new mix every day, from every track that is open.`}</p>
          <Link to="/app/logic/daily" className="btn btn-on-brand">
            {doneToday ? 'Continue' : 'Start workout'} <ArrowRight />
          </Link>
        </div>
        <Card
          title="Your thinking skills"
          subtitle="Puzzles solved in each skill"
          action={<ResetButton label="Reset all" what="in every track (and your streak)" count={Object.keys(gym.solved).length} onReset={resetAll} />}
        >
          <div className="gym-skills">
            {skillRows.map((r) => (
              <div key={r.s} className="gym-skill">
                <span>{r.s}</span>
                <div className="gym-skill-bar">
                  <span style={{ width: r.total ? `${(r.done / r.total) * 100}%` : '0%' }} />
                </div>
                <b>{r.total ? `${r.done}/${r.total}` : 'soon'}</b>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <h2 className="gym-section">Skill tracks</h2>
      <div className="gym-tracks">
        {TRACKS.map((t) => {
          const total = t.count ?? 0;
          const done = solvedIn(t, gym.solved);
          const open = !!t.load;
          const body = (
            <>
              <span className="gym-track-icon">{t.icon}</span>
              <div className="gym-track-text">
                <b>{t.title}</b>
                <span>{t.blurb}</span>
              </div>
              <div className="gym-track-foot">
                <span className="badge">{t.skill}</span>
                {open && <LockTag need={logicNeed(t.id)} />}
                {open ? (
                  <span className="gym-track-count">
                    {done}/{total}
                  </span>
                ) : (
                  <span className="gym-track-count muted">
                    <Lock /> coming next
                  </span>
                )}
              </div>
              {open && (
                <div className="gym-track-bar">
                  <span style={{ width: `${(done / total) * 100}%` }} />
                </div>
              )}
            </>
          );
          return open ? (
            <Link key={t.id} to={`/app/logic/${t.id}`} className="gym-track">
              {body}
            </Link>
          ) : (
            <div key={t.id} className="gym-track locked">
              {body}
            </div>
          );
        })}
      </div>

      <div className="grid-2 gym-later">
        <div className="gym-track locked">
          <span className="gym-track-icon">🎯</span>
          <div className="gym-track-text">
            <b>Placement aptitude corner</b>
            <span>Timed sets: coding-decoding, direction sense, blood relations, seating arrangement, number series.</span>
          </div>
          <span className="gym-track-count muted">
            <Lock /> coming next
          </span>
        </div>
        <div className="gym-track locked">
          <span className="gym-track-icon">🔍</span>
          <div className="gym-track-text">
            <b>Spot the wrong step · Weekly challenge</b>
            <span>Find the one mistake in a recipe or algorithm, and one harder puzzle every week for bonus XP.</span>
          </div>
          <span className="gym-track-count muted">
            <Lock /> coming next
          </span>
        </div>
      </div>

      <h2 className="gym-section">Quick warm-up</h2>
      <div className="grid-3">
        <NumberPuzzle />
        <OddOneOut />
        <TracePuzzle />
      </div>
    </>
  );
}

function NumberPuzzle() {
  const { award } = useProgress();
  const [answer, setAnswer] = useState('');
  const [fb, setFb] = useState<FeedbackState | null>(null);
  const check = () => {
    if (Number(answer) === 32) {
      setFb({ kind: 'success', message: 'Correct. Each number is doubled. Spotting the rule is the first step of every program.' });
      award('logic-pattern', 10, 'Pattern found');
    } else {
      setFb({ kind: 'error', message: 'Not yet. Look at how each number changes into the next one. Is it adding or multiplying?' });
    }
  };
  return (
    <Card title="What comes next?" subtitle="Skill: finding the pattern" action={<span className="badge">Pattern</span>}>
      <p className="puzzle-prompt">2, 4, 8, 16, ?</p>
      <form className="row" onSubmit={(e) => { e.preventDefault(); check(); }}>
        <input className="input input-sm" id="logic-p1" type="number" value={answer} onChange={(e) => setAnswer(e.target.value)} aria-label="Next number" />
        <button className="btn btn-primary" type="submit">Check</button>
      </form>
      <FeedbackSlot state={fb} />
    </Card>
  );
}

function OddOneOut() {
  const { award } = useProgress();
  const [picked, setPicked] = useState<string | null>(null);
  const words = ['Apple', 'Mango', 'Carrot', 'Banana'];
  const pick = (w: string) => {
    setPicked(w);
    if (w === 'Carrot') award('logic-odd', 10, 'Compared well');
  };
  return (
    <Card title="Which one doesn't belong?" subtitle="Skill: comparing and grouping" action={<span className="badge">Compare</span>}>
      <div className="chips">
        {words.map((w) => (
          <button key={w} className={`chip ${picked === w ? (w === 'Carrot' ? 'correct' : 'wrong') : ''}`} onClick={() => pick(w)}>
            {w}
          </button>
        ))}
      </div>
      {picked === 'Carrot' && (
        <FeedbackSlot state={{ kind: 'success', message: <>Right. Carrot is a vegetable; the rest are fruits. Grouping things by a rule is exactly how <code>if</code> conditions work.</> }} />
      )}
      {picked && picked !== 'Carrot' && <FeedbackSlot state={{ kind: 'error', message: `What group does ${picked} belong to? Find the group that 3 of them share.` }} />}
    </Card>
  );
}

function TracePuzzle() {
  const { award } = useProgress();
  const [answer, setAnswer] = useState('');
  const [fb, setFb] = useState<FeedbackState | null>(null);
  const check = () => {
    if (Number(answer) === 24) {
      setFb({ kind: 'success', message: 'Correct. x goes 3 → 6 → 12 → 24. Tracing by hand like this is how you find bugs later.' });
      award('logic-trace', 10, 'Traced like a computer');
    } else {
      setFb({ kind: 'error', message: 'Write it down round by round. Start: x = 3. After round 1, x = ? After round 2, x = ?' });
    }
  };
  return (
    <Card title="Follow the steps exactly" subtitle="Skill: tracing like a computer" action={<span className="badge">Trace</span>}>
      <CodeBlock lines={['x = 3', 'repeat 3 times:', '    x = x * 2']} />
      <form className="row" onSubmit={(e) => { e.preventDefault(); check(); }}>
        <label className="field">
          Value of x at the end
          <input className="input input-sm" id="logic-p3" type="number" value={answer} onChange={(e) => setAnswer(e.target.value)} />
        </label>
        <button className="btn btn-primary" type="submit" style={{ alignSelf: 'flex-end' }}>Check</button>
      </form>
      <FeedbackSlot state={fb} />
    </Card>
  );
}
