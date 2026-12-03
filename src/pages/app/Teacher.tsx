import { AlertTriangle, CircleCheck, Download, Target, Users } from 'lucide-react';
import { Card, PageHeader, ProgressBar } from '@/components/ui/Card';
import { Feedback } from '@/components/ui/Feedback';
import { classStudents, stuckTopics } from '@/data/student';

const STATUS = {
  ok: 'badge-success',
  help: 'badge-error',
  idle: 'badge',
} as const;

const PRIORITY = { help: 0, idle: 1, ok: 2 } as const;

export function TeacherPage() {
  return (
    <>
      <PageHeader
        crumbs={['Admin', 'Class insights']}
        title="CSE-A · Programming in C"
        description="See who is stuck and on which topic, before the internal exam."
        actions={
          <>
            <select className="select" id="class-select" aria-label="Class" defaultValue="cse-a">
              <option value="cse-a">CSE-A (48 students)</option>
              <option value="cse-b">CSE-B (52 students)</option>
            </select>
            <button className="btn btn-secondary">
              <Download /> Export report
            </button>
          </>
        }
      />
      <div className="stack">
        <div className="grid-4">
          <Stat icon={Users} label="Students" value="48" foot="39 active this week" />
          <Stat icon={CircleCheck} label="Problems solved" value="612" foot="+128 this week" />
          <Stat icon={Target} label="Average accuracy" value="68%" foot="+5% vs last week" />
          <Stat icon={AlertTriangle} label="Need help" value="7" foot="3 inactive for 7+ days" warn />
        </div>

        <div className="grid-2">
          <Card title="Where the class gets stuck" subtitle="Share of students who used all hints or failed 3+ times.">
            {stuckTopics.map((t) => (
              <div className="skill" key={t.topic}>
                <div className="skill-top">
                  <span>{t.topic}</span>
                  <span>{t.pct}% stuck</span>
                </div>
                <ProgressBar value={t.pct} tone={t.pct > 40 ? 'danger' : undefined} />
              </div>
            ))}
            <Feedback kind="hint">
              <b>Suggested action:</b> spend 15 minutes of Thursday's lab on loop tracing with a dry-run table. Assign "Loops: pattern basics" as homework.
            </Feedback>
          </Card>

          <Card title="Students" subtitle="Sorted by who needs attention." flush>
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Streak</th>
                    <th>Accuracy</th>
                    <th>Current topic</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {[...classStudents]
                    .sort((a, b) => PRIORITY[a.status] - PRIORITY[b.status])
                    .map((s) => (
                      <tr key={s.name}>
                        <td className="strong">
                          <span className="person">
                            <span className="avatar">{s.initials}</span>
                            {s.name}
                          </span>
                        </td>
                        <td>{s.streak} days</td>
                        <td>{s.accuracy}%</td>
                        <td>{s.topic}</td>
                        <td>
                          <span className={`badge ${STATUS[s.status]}`}>{s.note}</span>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      </div>
    </>
  );
}

function Stat({ icon: Icon, label, value, foot, warn }: { icon: typeof Users; label: string; value: string; foot: string; warn?: boolean }) {
  return (
    <div className="card metric">
      <div className="metric-top">
        {label}
        <span className="metric-icon" style={warn ? { background: 'var(--error-50)', color: 'var(--error-600)' } : undefined}>
          <Icon />
        </span>
      </div>
      <div className="metric-value" style={warn ? { color: 'var(--error-600)' } : undefined}>
        {value}
      </div>
      <div className="metric-foot">{foot}</div>
    </div>
  );
}
