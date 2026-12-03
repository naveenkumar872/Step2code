import { Link } from 'react-router-dom';
import { Award, Brain, Bug, CalendarDays, Flame, GraduationCap, Lock, Puzzle, Target, Trophy, Zap } from 'lucide-react';
import { Card, PageHeader, ProgressBar } from '@/components/ui/Card';
import { dayOf, XP_PER_LEVEL } from '@/lib/progress';
import { useStats } from '@/lib/stats';
import { lastDays, Ring } from './Dashboard';

/** A five-axis skill radar in plain SVG. */
function Radar({ skills }: { skills: { name: string; value: number }[] }) {
  const n = skills.length;
  const R = 92;
  const cx = 150;
  const cy = 125;
  const pt = (i: number, r: number) => {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / n;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  };
  const poly = (r: (i: number) => number) => skills.map((_, i) => pt(i, r(i)).join(',')).join(' ');
  return (
    <svg viewBox="-70 0 440 250" className="radar" role="img" aria-label={skills.map((s) => `${s.name} ${s.value}%`).join(', ')}>
      {[0.25, 0.5, 0.75, 1].map((f) => (
        <polygon key={f} points={poly(() => R * f)} className="radar-grid" />
      ))}
      {skills.map((_, i) => {
        const [x, y] = pt(i, R);
        return <line key={i} x1={cx} y1={cy} x2={x} y2={y} className="radar-grid" />;
      })}
      <polygon points={poly((i) => Math.max(4, (R * skills[i].value) / 100))} className="radar-area" />
      {skills.map((s, i) => {
        const [x, y] = pt(i, Math.max(4, (R * s.value) / 100));
        return <circle key={s.name} cx={x} cy={y} r={4} className="radar-dot" />;
      })}
      {skills.map((s, i) => {
        const [x, y] = pt(i, R + 18);
        return (
          <text key={s.name} x={x} y={y} textAnchor={x < cx - 10 ? 'end' : x > cx + 10 ? 'start' : 'middle'} dominantBaseline="central" className="radar-label">
            {s.name}
          </text>
        );
      })}
    </svg>
  );
}

export function ProgressPage() {
  const s = useStats();
  const d14 = lastDays(s.days, 14);
  const max14 = Math.max(10, ...d14.map((d) => d.xp));
  const weeks = 26;
  const heat = lastDays(s.days, weeks * 7);
  const activeDays = Object.values(s.days).filter((x) => x > 0).length;
  const best = (() => {
    let bestRun = 0;
    let run = 0;
    for (const d of lastDays(s.days, 365)) {
      run = d.xp ? run + 1 : 0;
      bestRun = Math.max(bestRun, run);
    }
    return bestRun;
  })();
  const bestMock = s.mocks.reduce((b, m) => Math.max(b, m.score), 0);
  const modulesDone = s.modules.filter((m) => m.done === m.total).length;
  const outputs = s.debugDone;

  const BADGES = [
    { icon: GraduationCap, name: 'First lesson', how: 'Finish 1 lesson', got: s.lessonsDone >= 1 },
    { icon: GraduationCap, name: 'Bookworm', how: 'Finish 10 lessons', got: s.lessonsDone >= 10 },
    { icon: Trophy, name: 'Module master', how: 'Finish a whole module', got: modulesDone >= 1 },
    { icon: Puzzle, name: 'Problem solver', how: 'Solve 1 practice problem', got: s.problemsSolved >= 1 },
    { icon: Puzzle, name: 'Half way', how: 'Solve 5 practice problems', got: s.problemsSolved >= 5 },
    { icon: Brain, name: 'Thinker', how: 'Solve 10 logic puzzles', got: s.logicSolved >= 10 },
    { icon: Bug, name: 'Bug hunter', how: 'Catch 10 bugs', got: outputs >= 10 },
    { icon: Flame, name: 'On fire', how: '3-day streak', got: best >= 3 },
    { icon: Flame, name: 'Unstoppable', how: '7-day streak', got: best >= 7 },
    { icon: Zap, name: 'Level 5', how: 'Reach level 5', got: s.level >= 5 },
    { icon: Award, name: 'Placement ready', how: 'Score 8+ in a mock test', got: bestMock >= 8 },
    { icon: Target, name: 'All rounder', how: 'Progress in all 4 areas', got: s.areas.every((a) => a.done > 0) },
  ];
  const earned = BADGES.filter((b) => b.got).length;

  return (
    <div className="stack prog">
      <PageHeader crumbs={['You', 'My progress']} title="My progress" description="Everything you have learned, practised and earned, from your real activity." />

      <div className="prog-top">
        <div className="prog-level">
          <Ring value={s.levelXp / XP_PER_LEVEL} size={110} stroke={10} label={`Level ${s.level}: ${s.levelXp} of ${XP_PER_LEVEL} XP`} />
          <div>
            <small>Level</small>
            <b>{s.level}</b>
            <span className="muted text-sm">
              {XP_PER_LEVEL - s.levelXp} XP to level {s.level + 1}
            </span>
          </div>
        </div>
        <div className="prog-nums">
          <div>
            <Zap />
            <b>{s.xp}</b>
            <small>total XP</small>
          </div>
          <div>
            <Flame />
            <b>{s.streak}</b>
            <small>day streak</small>
          </div>
          <div>
            <Trophy />
            <b>{best}</b>
            <small>best streak</small>
          </div>
          <div>
            <CalendarDays />
            <b>{activeDays}</b>
            <small>active days</small>
          </div>
        </div>
      </div>

      <div className="dash-grid">
        <Card title="XP in the last 14 days">
          <div className="prog-chart" role="img" aria-label="XP per day for the last 14 days">
            {d14.map((d) => (
              <div key={d.key} className={`prog-col ${d.key === dayOf() ? 'today' : ''}`} title={`${d.date.toLocaleDateString()}: ${d.xp} XP`}>
                <span className="prog-colval">{d.xp || ''}</span>
                <span className="prog-colbar">
                  <span style={{ height: `${(d.xp / max14) * 100}%` }} />
                </span>
                <small>{d.date.getDate()}</small>
              </div>
            ))}
          </div>
        </Card>
        <Card title="Skills" subtitle="Grows with what you finish in each area">
          <Radar skills={s.skills} />
        </Card>
      </div>

      <Card title="Activity" subtitle={`Last ${weeks} weeks. Darker = more XP that day.`}>
        <div className="heat" style={{ gridTemplateColumns: `repeat(${weeks}, 14px)` }} role="img" aria-label="Activity calendar">
          {Array.from({ length: weeks }, (_, w) => (
            <div key={w} className="heat-col">
              {heat.slice(w * 7, w * 7 + 7).map((d) => (
                <span key={d.key} className={`heat-cell l${d.xp === 0 ? 0 : d.xp < 15 ? 1 : d.xp < 35 ? 2 : d.xp < 70 ? 3 : 4}`} title={`${d.date.toLocaleDateString()}: ${d.xp} XP`} />
              ))}
            </div>
          ))}
        </div>
        <div className="heat-legend">
          Less <span className="heat-cell l0" />
          <span className="heat-cell l1" />
          <span className="heat-cell l2" />
          <span className="heat-cell l3" />
          <span className="heat-cell l4" /> More
        </div>
      </Card>

      <div className="dash-grid">
        <Card title="C course, module by module" flush>
          <div className="prog-mods">
            {s.modules.map((m) => (
              <Link key={m.id} to={m.done < m.total && m.first ? `/app/learn` : '/app/learn'} className="prog-mod">
                <span className={`prog-mod-n ${m.done === m.total ? 'done' : ''}`}>{m.number}</span>
                <span className="prog-mod-text">
                  <b>{m.title}</b>
                  <ProgressBar value={(m.done / m.total) * 100} tone={m.done === m.total ? 'success' : undefined} />
                </span>
                <small className="tabular">
                  {m.done}/{m.total}
                </small>
              </Link>
            ))}
          </div>
        </Card>
        <div className="stack" style={{ gap: 16 }}>
          <Card title="Areas">
            <div className="prog-areas">
              {s.areas.map((a) => (
                <Link key={a.key} to={a.to} className="prog-area">
                  <Ring value={a.total ? a.done / a.total : 0} size={58} stroke={6} label={`${a.name} ${a.done} of ${a.total}`} />
                  <span>
                    <b>{a.name}</b>
                    <small>
                      {a.done} / {a.total}
                    </small>
                  </span>
                </Link>
              ))}
            </div>
          </Card>
          <Card title="Mock tests" subtitle={s.mocks.length ? `Best: ${bestMock} / 10` : undefined}>
            {s.mocks.length === 0 ? (
              <p className="muted text-sm" style={{ margin: 0 }}>
                No mock test yet. <Link to="/app/debug/mock">Take one</Link>: 10 questions, 20 minutes.
              </p>
            ) : (
              <div className="prog-mocks">
                {[...s.mocks]
                  .reverse()
                  .slice(0, 5)
                  .map((m) => (
                    <div key={m.date}>
                      <small>{new Date(m.date).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })}</small>
                      <span className="dbg-history-bar">
                        <span style={{ width: `${(m.score / m.total) * 100}%` }} />
                      </span>
                      <b>
                        {m.score}/{m.total}
                      </b>
                    </div>
                  ))}
              </div>
            )}
          </Card>
        </div>
      </div>

      <Card title="Badges" subtitle={`${earned} of ${BADGES.length} earned`}>
        <div className="badges">
          {BADGES.map((b) => (
            <div key={b.name} className={`badge-card ${b.got ? 'got' : ''}`} title={b.how}>
              <span className="badge-medal">{b.got ? <b.icon /> : <Lock />}</span>
              <b>{b.name}</b>
              <small>{b.how}</small>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
