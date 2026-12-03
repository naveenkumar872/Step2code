import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Check, Flame } from 'lucide-react';
import { PageHeader } from '@/components/ui/Card';
import { PuzzlePlayer } from '@/components/gym/PuzzlePlayer';
import { ResetButton } from '@/components/gym/ResetButton';
import { Confetti, Robot } from '@/components/learn/Robot';
import { findTrack, OPEN_TRACKS } from '@/data/gym/tracks';
import { usePuzzlePool, useTrackPuzzles } from '@/data/gym/load';
import type { Puzzle, Track } from '@/data/gym/types';
import { Paywall, useCanOpen } from '@/components/paywall/Paywall';
import { ContentLoading } from '@/components/paywall/ContentBoundary';
import { logicNeed } from '@/lib/access';
import { dayKey, markWorkout, resetPuzzles, seeded, streakOf, useGym } from '@/lib/gym';

/** The puzzles the daily workout may use: every track this student can open. */
export function useDailyPool() {
  const can = useCanOpen();
  return usePuzzlePool(OPEN_TRACKS.filter((t) => can(logicNeed(t.id))));
}

/** Today's 5 puzzles: a fixed mix for the day, unsolved ones first. */
export function dailySet(solved: Record<string, { day: string }>, pool: { p: Puzzle; t: Track }[], day = dayKey()) {
  const rnd = seeded(day);
  const shuffled = pool
    .map((x) => ({ x, r: rnd() }))
    .sort((a, b) => a.r - b.r)
    .map((y) => y.x);
  // puzzles solved on an earlier day drop out; ones solved today stay, so the set is stable all day
  const fresh = shuffled.filter((x) => !solved[x.p.id] || solved[x.p.id].day === day);
  return [...fresh, ...shuffled.filter((x) => !fresh.includes(x))].slice(0, 5);
}

export function LogicTrackPage() {
  const { track: id = '' } = useParams();
  const t = findTrack(id);
  const gym = useGym();
  const [sp, setSp] = useSearchParams();
  const nav = useNavigate();
  const [gen, setGen] = useState(0);
  const loaded = useTrackPuzzles(t);
  if (t?.load && loaded.failed) return <Paywall need={logicNeed(t.id)} what="This Logic gym track" />;
  if (t?.load && !loaded.puzzles) return <ContentLoading what="puzzles" />;
  const puzzles = loaded.puzzles ?? [];
  const firstOpen = puzzles.find((p) => !gym.solved[p.id]) ?? puzzles[0];
  const cur = puzzles.find((p) => p.id === sp.get('p')) ?? firstOpen;
  if (!t || !puzzles.length || !cur) {
    return (
      <div className="stack">
        <PageHeader crumbs={['Logic gym']} title="Coming soon" description="This track is being built. Try Patterns for now." />
        <Link to="/app/logic" className="btn btn-primary" style={{ width: 'fit-content' }}>
          Back to the gym
        </Link>
      </div>
    );
  }
  const idx = puzzles.indexOf(cur);
  const solvedN = puzzles.filter((p) => gym.solved[p.id]).length;
  const go = (k: number) => setSp({ p: puzzles[k].id });
  return (
    <div className="stack">
      <PageHeader
        crumbs={['Learn', 'Logic gym', t.title]}
        title={`${t.icon} ${t.title}`}
        description={t.blurb}
        actions={
          <Link to="/app/logic" className="btn btn-ghost btn-sm">
            <ArrowLeft /> All tracks
          </Link>
        }
      />
      <div className="gym-levels">
        {[1, 2, 3, 4, 5].map((lv) => (
          <div key={lv} className="gym-level">
            <span className="gym-level-name">Level {lv}</span>
            <div className="gym-level-dots">
              {puzzles
                .filter((p) => p.level === lv)
                .map((p) => (
                  <button key={p.id} className={`gym-dot ${gym.solved[p.id] ? 'done' : ''} ${p.id === cur.id ? 'cur' : ''}`} onClick={() => setSp({ p: p.id })} title={p.title}>
                    {gym.solved[p.id] ? <Check /> : puzzles.indexOf(p) + 1}
                  </button>
                ))}
            </div>
          </div>
        ))}
        <span className="gym-level-count">
          <b>{solvedN}</b> / {puzzles.length} solved
        </span>
        <ResetButton
          label="Reset track"
          what={`in ${t.title}`}
          count={solvedN}
          onReset={() => {
            resetPuzzles(puzzles.map((p) => p.id));
            setGen((g) => g + 1);
            setSp({ p: puzzles[0].id });
          }}
        />
      </div>
      <PuzzlePlayer
        key={`${cur.id}-${gen}`}
        p={cur}
        track={t}
        onNext={idx + 1 < puzzles.length ? () => go(idx + 1) : () => nav('/app/logic')}
        nextLabel={idx + 1 < puzzles.length ? 'Next puzzle' : 'Back to the gym'}
      />
    </div>
  );
}

export function LogicDailyPage() {
  const gym = useGym();
  const [sp, setSp] = useSearchParams();
  const day = dayKey();
  const pool = useDailyPool();
  const set = useMemo(() => (pool ? dailySet(gym.solved, pool, day) : []), [day, gym.solved, pool]);
  const k = Math.min(Number(sp.get('n') ?? 0), set.length - 1);
  const doneN = set.filter((x) => gym.solved[x.p.id]).length;
  const all = doneN === set.length && set.length > 0;
  useEffect(() => {
    if (all) markWorkout(day);
  }, [all, day]);
  const cur = set[k];
  if (!pool) return <ContentLoading what="today's workout" />;
  return (
    <div className="stack">
      <PageHeader
        crumbs={['Learn', 'Logic gym', "Today's workout"]}
        title="Today's workout"
        description="5 puzzles, about 10 minutes. Finish all 5 to keep your streak."
        actions={
          <Link to="/app/logic" className="btn btn-ghost btn-sm">
            <ArrowLeft /> Gym
          </Link>
        }
      />
      <div className="gym-daily-bar">
        {set.map((x, i) => (
          <button key={x.p.id} className={`gym-dot ${gym.solved[x.p.id] ? 'done' : ''} ${i === k ? 'cur' : ''}`} onClick={() => setSp({ n: String(i) })}>
            {gym.solved[x.p.id] ? <Check /> : i + 1}
          </button>
        ))}
        <span className="gym-level-count">
          <Flame /> streak <b>{streakOf(gym)}</b> day{streakOf(gym) === 1 ? '' : 's'}
        </span>
      </div>
      {all && (
        <div className="gym-fb ok anim-pop" style={{ position: 'relative' }}>
          <Confetti count={16} />
          <Robot mood="celebrate" size={48} />
          <span>
            <b>Workout done!</b> All 5 solved today. Come back tomorrow for a new set and keep the streak going.
          </span>
        </div>
      )}
      {cur && <PuzzlePlayer key={cur.p.id} p={cur.p} track={cur.t} onNext={k + 1 < set.length ? () => setSp({ n: String(k + 1) }) : undefined} nextLabel="Next puzzle" />}
    </div>
  );
}
