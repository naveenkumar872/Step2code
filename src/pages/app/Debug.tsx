import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Card, PageHeader } from '@/components/ui/Card';
import { CodeBlock } from '@/components/ui/CodeBlock';
import { Feedback, FeedbackSlot, type FeedbackState } from '@/components/ui/Feedback';
import { commonErrors } from '@/data/errors';
import { useProgress } from '@/lib/progress';

const BUGGY = ['marks = [80, 90, 70]', 'total = 0', 'for m in marks:', '    total = total + m', 'average = total / 2', 'print(average)'];
const BUG_LINE = 4;

export function DebugPage() {
  return (
    <>
      <PageHeader
        crumbs={['Learn', 'Debug lab', 'Python errors']}
        title="Errors are normal. Learn to read them."
        description="Every programmer sees dozens of errors a day. The skill is reading what the error is telling you, then fixing one thing at a time."
        actions={
          <Link to="/app/debug" className="btn btn-ghost btn-sm">
            <ArrowLeft /> Bug Hunt (C)
          </Link>
        }
      />
      <div className="grid-2">
        <ErrorTranslator />
        <SpotTheBug />
      </div>
    </>
  );
}

function ErrorTranslator() {
  const { award } = useProgress();
  const [id, setId] = useState(commonErrors[0].id);
  const err = commonErrors.find((e) => e.id === id)!;
  return (
    <Card title="Error translator" subtitle="Pick an error you got. See what it means and how to fix it.">
      <label className="field">
        Error message
        <select className="select" id="error-select" value={id} onChange={(e) => { setId(e.target.value); award('read-error', 5, 'Read an error'); }}>
          {commonErrors.map((e) => (
            <option key={e.id} value={e.id}>
              {e.name}
            </option>
          ))}
        </select>
      </label>
      <div className="stack-sm">
        <span className="label">Your code</span>
        <CodeBlock lines={err.code} errorLine={err.badLine} />
      </div>
      <div className="stack-sm">
        <span className="label">What Python said</span>
        <div className="terminal">
          <span className="t-err">{err.traceback}</span>
        </div>
      </div>
      <Feedback kind="success">
        <b>In simple words:</b> {err.plain}
      </Feedback>
      <div className="stack-sm">
        <span className="label">Fixed code</span>
        <CodeBlock lines={err.fix} />
      </div>
    </Card>
  );
}

function SpotTheBug() {
  const { award } = useProgress();
  const [picked, setPicked] = useState<number | null>(null);
  const [fb, setFb] = useState<FeedbackState | null>(null);
  const pick = (i: number) => {
    setPicked(i);
    if (i === BUG_LINE) {
      setFb({ kind: 'success', message: <>Found it. It divides by 2, but there are 3 marks. A better line is <code>average = total / len(marks)</code>, which works for any number of marks.</> });
      award('spot-bug', 20, 'Bug fixed');
    } else {
      setFb({ kind: 'error', message: 'This line looks fine. Tip: total becomes 240, which is correct. So which line turns 240 into 120?' });
    }
  };
  return (
    <Card title="Spot the bug" subtitle="This should print the average of 3 marks." action={<span className="badge badge-brand">+20 XP</span>}>
      <div className="row text-sm">
        <span className="badge badge-success">Expected 80.0</span>
        <span className="badge badge-error">Got 120.0</span>
      </div>
      <p className="text-sm muted">Click the line with the mistake.</p>
      <CodeBlock lines={BUGGY} onLineClick={pick} errorLine={picked === BUG_LINE ? BUG_LINE : null} active={picked !== null && picked !== BUG_LINE ? [picked] : []} />
      <FeedbackSlot state={fb} />
      <div className="divider" />
      <div className="stack-sm">
        <span className="label">Dry-run table</span>
        <p className="text-sm muted">Tracing values by hand is the fastest way to find a bug like this.</p>
        <div className="table-wrap card">
          <table className="table">
            <thead>
              <tr>
                <th>Line</th>
                <th>m</th>
                <th>total</th>
                <th>average</th>
              </tr>
            </thead>
            <tbody>
              <tr><td>2</td><td>–</td><td>0</td><td>–</td></tr>
              <tr><td>4</td><td>80</td><td>80</td><td>–</td></tr>
              <tr><td>4</td><td>90</td><td>170</td><td>–</td></tr>
              <tr><td>4</td><td>70</td><td>240</td><td>–</td></tr>
              <tr className="highlight"><td>5</td><td>–</td><td>240</td><td className="strong">120.0</td></tr>
            </tbody>
          </table>
        </div>
      </div>
    </Card>
  );
}
