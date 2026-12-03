import { useRef, useState } from 'react';
import { Play } from 'lucide-react';
import { FeedbackSlot, type FeedbackState } from '@/components/ui/Feedback';
import { PythonEditor } from '@/components/ui/PythonEditor';
import { highlightPython } from '@/lib/highlight';
import { useProgress } from '@/lib/progress';
import { pyFloat, sleep } from '@/lib/utils';
import type { StepProps } from './types';

interface TraceEvent {
  line: number;
  vars?: Record<string, string>;
  note?: string;
  out?: string;
}

const EDITOR_START = `# Your turn: add a third item (vada for ₹40) and run it.
prices = [50, 75]
friends = 5

total = sum(prices)
if friends == 0:
    print("Need at least 1 person")
else:
    share = total / friends
    print("Total bill: ₹", total)
    print("Each pays ₹", share)
`;

export function StepCode({ onPass }: StepProps) {
  const { award } = useProgress();
  const [pricesText, setPricesText] = useState('50, 75');
  const [friendsText, setFriendsText] = useState('5');
  const [activeLine, setActiveLine] = useState<number | null>(null);
  const [vars, setVars] = useState<Record<string, string>>({});
  const [fresh, setFresh] = useState<string[]>([]);
  const [output, setOutput] = useState<{ text: string; dim?: boolean; err?: boolean }[]>([]);
  const [running, setRunning] = useState(false);
  const [fb, setFb] = useState<FeedbackState | null>(null);
  const runId = useRef(0);

  const rows: [string, string][] = [
    ['Get the list of item prices', `prices = [${pricesText}]`],
    ['Add them to get the total bill', 'total = sum(prices)'],
    ['Get the number of friends', `friends = ${friendsText || 0}`],
    ['Edge case: nobody to pay?', 'if friends == 0:'],
    ['', '    print("Need at least 1 person")'],
    ['Otherwise…', 'else:'],
    ['Divide the total by the number of friends', '    share = total / friends'],
    ["Show each person's share", '    print("Each pays ₹", share)'],
  ];

  const run = async () => {
    const id = ++runId.current;
    setRunning(true);
    setVars({});
    setOutput([]);
    setFb(null);

    const prices = pricesText.split(',').map((s) => s.trim()).filter(Boolean).map(Number);
    const friends = Number(friendsText || 0);
    if (!prices.length || prices.some((n) => !Number.isFinite(n)) || !Number.isInteger(friends)) {
      setOutput([{ text: 'SyntaxError: invalid syntax', err: true }]);
      setFb({ kind: 'error', message: 'Prices must be numbers separated by commas (like 50, 75), and friends must be a whole number.' });
      setRunning(false);
      return;
    }
    const total = prices.reduce((a, b) => a + b, 0);
    const events: TraceEvent[] = [
      { line: 0, vars: { prices: `[${prices.join(', ')}]` } },
      { line: 1, vars: { total: String(total) } },
      { line: 2, vars: { friends: String(friends) } },
      { line: 3, note: `friends == 0 → ${friends === 0 ? 'True' : 'False'}` },
    ];
    if (friends === 0) events.push({ line: 4, out: 'Need at least 1 person' });
    else {
      const share = pyFloat(total / friends);
      events.push({ line: 5 }, { line: 6, vars: { share } }, { line: 7, out: `Each pays ₹ ${share}` });
    }

    for (const ev of events) {
      if (id !== runId.current) return;
      setActiveLine(ev.line);
      if (ev.vars) {
        setVars((v) => ({ ...v, ...ev.vars }));
        setFresh(Object.keys(ev.vars));
      } else setFresh([]);
      if (ev.note) setOutput((o) => [...o, { text: `# checking: ${ev.note}`, dim: true }]);
      if (ev.out) setOutput((o) => [...o, { text: ev.out! }]);
      await sleep(750);
    }
    if (id !== runId.current) return;
    setActiveLine(null);
    setFresh([]);
    setOutput((o) => [...o, { text: '\nProgram finished.', dim: true }]);
    setRunning(false);
    if (friends === 0) {
      award('canteen-edge-run', 10, 'Edge case tested');
      setFb({ kind: 'success', message: 'Your edge-case check worked. The program did not crash.' });
    } else {
      setFb({ kind: 'success', message: <>Problem solved. You went from a question to working code in 5 steps. Now set <b>friends</b> to 0 and run it again to test your edge case.</> });
    }
    onPass();
  };

  return (
    <>
      <div>
        <h2 style={{ fontSize: 'var(--display-xs)' }}>Your English steps, now in Python</h2>
        <p className="muted" style={{ marginTop: 6 }}>
          Each step you planned sits next to the line of code that does it. Change the inputs and run it line by line.
        </p>
      </div>

      <div className="row" style={{ alignItems: 'flex-end' }}>
        <label className="field">
          prices
          <input className="input" id="code-prices" style={{ width: 140 }} value={pricesText} onChange={(e) => setPricesText(e.target.value)} disabled={running} />
        </label>
        <label className="field">
          friends
          <input className="input input-sm" id="code-friends" type="number" min={0} value={friendsText} onChange={(e) => setFriendsText(e.target.value)} disabled={running} />
        </label>
        <button className="btn btn-primary" onClick={run} disabled={running}>
          <Play /> {running ? 'Running…' : 'Run line by line'}
        </button>
      </div>

      <div className="mapping">
        {rows.map(([en, cd], i) => (
          <div className="map-row" key={i}>
            <div className="map-en">{en}</div>
            <div className={`map-cd ${activeLine === i ? 'active' : ''}`}>{highlightPython(cd)}</div>
          </div>
        ))}
      </div>

      <div className="grid-2" style={{ gap: 16 }}>
        <div className="stack-sm">
          <span className="label">Variables in memory</span>
          <div className="memory">
            {Object.keys(vars).length === 0 && <span className="text-sm muted">Run the code to watch the boxes fill.</span>}
            {Object.entries(vars).map(([k, v]) => (
              <div key={k} className={`mem-var ${fresh.includes(k) ? 'fresh' : ''}`}>
                <small>{k}</small>
                {v}
              </div>
            ))}
          </div>
        </div>
        <div className="stack-sm">
          <span className="label">Output</span>
          <div className="terminal" aria-live="polite">
            {output.length === 0 && <span className="t-dim">Press Run.</span>}
            {output.map((o, i) => (
              <div key={i} className={o.err ? 't-err' : o.dim ? 't-dim' : ''}>
                {o.text}
              </div>
            ))}
          </div>
        </div>
      </div>
      <FeedbackSlot state={fb} />

      <div className="divider" />
      <div>
        <h3 style={{ fontSize: 'var(--text-xl)' }}>Now write it yourself</h3>
        <p className="muted" style={{ marginTop: 6 }}>
          This editor runs real Python. Add a third item, change the friends, or break it on purpose to see the error explained.
        </p>
      </div>
      <PythonEditor initialCode={EDITOR_START} onSuccess={() => award('canteen-editor', 20, 'Ran real Python')} />
    </>
  );
}
