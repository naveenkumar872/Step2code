import { useMemo, useRef, useState } from 'react';
import { Play, RotateCcw } from 'lucide-react';
import { useProgress } from '@/lib/progress';
import { shuffle, sleep } from '@/lib/utils';
import { Robot, type RobotMood } from './Robot';

const STEPS = ['Boil water', 'Add tea powder', 'Add milk and sugar', 'Pour into a cup', 'Serve it'];
const TOO_EARLY: Record<string, string> = {
  'Add tea powder': 'The robot added tea powder to cold water. It just floats there.',
  'Add milk and sugar': 'The robot made sweet milk. There is no tea in it.',
  'Pour into a cup': 'The robot poured something that is not ready yet.',
  'Serve it': 'The robot proudly served an empty cup.',
};

type LogLine = { kind: 'ok' | 'err' | 'dim'; text: string };

interface Scene {
  water: boolean;
  hot: boolean;
  tea: boolean;
  milk: boolean;
  pouring: boolean;
  cup: string | null;
  served: boolean;
  effect: 'powder' | 'milk' | null;
  effectKey: number;
  spill: boolean;
}

const EMPTY: Scene = { water: false, hot: false, tea: false, milk: false, pouring: false, cup: null, served: false, effect: null, effectKey: 0, spill: false };

function potColor(s: Scene): string | null {
  if (s.tea && s.hot && s.milk) return '#c69c6d';
  if (s.tea && s.hot) return '#7a4a24';
  if (s.tea) return '#a88a6a';
  if (s.milk) return '#f4ead8';
  if (s.water) return '#cfe8ff';
  return null;
}

/** Students order instructions for a robot and watch it follow them literally. */
export function TeaRobot() {
  const { award } = useProgress();
  const pool = useMemo(() => shuffle(STEPS), []);
  const [plan, setPlan] = useState<string[]>([]);
  const [log, setLog] = useState<LogLine[]>([]);
  const [running, setRunning] = useState(false);
  const [mood, setMood] = useState<RobotMood>('wave');
  const [scene, setScene] = useState<Scene>(EMPTY);
  const [current, setCurrent] = useState<number | null>(null);
  const runId = useRef(0);

  const reset = () => {
    runId.current++;
    setPlan([]);
    setLog([]);
    setRunning(false);
    setMood('wave');
    setScene(EMPTY);
    setCurrent(null);
  };

  const apply = (step: string) =>
    setScene((s) => {
      switch (step) {
        case 'Boil water':
          return { ...s, water: true, hot: true };
        case 'Add tea powder':
          return { ...s, tea: true, effect: 'powder', effectKey: s.effectKey + 1 };
        case 'Add milk and sugar':
          return { ...s, milk: true, effect: 'milk', effectKey: s.effectKey + 1 };
        case 'Pour into a cup':
          return { ...s, pouring: true };
        default:
          return { ...s, served: true };
      }
    });

  const run = async () => {
    const id = ++runId.current;
    setRunning(true);
    setLog([]);
    setScene(EMPTY);
    setMood('work');
    for (let i = 0; i < plan.length; i++) {
      const step = plan[i];
      setCurrent(i);
      apply(step);
      if (step === 'Pour into a cup') {
        await sleep(600);
        if (id !== runId.current) return;
        setScene((s) => ({ ...s, pouring: false, cup: potColor(s) ?? 'none', spill: !potColor(s) }));
      }
      await sleep(800);
      if (id !== runId.current) return;
      if (step !== STEPS[i]) {
        const why = STEPS.indexOf(step) > i ? TOO_EARLY[step] ?? 'That step came too early.' : `"${step}" came too late. The robot needed it earlier.`;
        setLog((l) => [
          ...l,
          { kind: 'err', text: `✗ Step ${i + 1}: ${step}\n  ${why}` },
          { kind: 'dim', text: "\nThe robot doesn't think. It follows your order exactly. Reset and try again." },
        ]);
        setMood('sad');
        setRunning(false);
        return;
      }
      setLog((l) => [...l, { kind: 'ok', text: `▸ Step ${i + 1}: ${step} … done` }]);
    }
    setCurrent(null);
    setLog((l) => [...l, { kind: 'ok', text: '\n✓ Perfect chai. You just wrote your first algorithm: clear steps in the right order.' }]);
    setMood('celebrate');
    award('tea-robot', 15, 'First algorithm');
    setRunning(false);
  };

  const kettleColor = potColor(scene);

  return (
    <div className="grid-2" style={{ gap: 20 }}>
      <div className="stack-sm">
        <span className="label">Instructions</span>
        <div className="chips">
          {pool
            .filter((s) => !plan.includes(s))
            .map((s) => (
              <button key={s} className="chip anim-pop" onClick={() => { setPlan((p) => [...p, s]); setMood('think'); }} disabled={running}>
                {s}
              </button>
            ))}
          {plan.length === STEPS.length && <span className="muted text-sm">All instructions used.</span>}
        </div>
        <span className="label" style={{ marginTop: 8 }}>
          Your program
        </span>
        {plan.length ? (
          <div className="seq">
            {plan.map((s, i) => (
              <div className="seq-item anim-drop" key={s} style={current === i ? { borderColor: 'var(--brand-600)', background: 'var(--brand-50)' } : undefined}>
                <span className="num">{i + 1}</span>
                {s}
              </div>
            ))}
          </div>
        ) : (
          <div className="seq-empty">Tap the instructions above in order.</div>
        )}
        <div className="row">
          <button className="btn btn-primary" onClick={run} disabled={plan.length < STEPS.length || running}>
            <Play /> Run the robot
          </button>
          <button className="btn btn-secondary" onClick={reset}>
            <RotateCcw /> Reset
          </button>
        </div>
      </div>

      <div className="stack-sm">
        <div className="tea-scene" aria-hidden>
          <span className="tea-label">{current !== null ? `Running step ${current + 1}…` : mood === 'celebrate' ? 'Chai is ready!' : 'Kitchen'}</span>
          <Robot mood={mood} size={88} />
          {/* kettle */}
          <svg className={`kettle ${scene.hot ? 'hot' : ''} ${scene.pouring ? 'pour' : ''}`} width="78" height="92" viewBox="0 0 78 92">
            <g className="steam" stroke="var(--gray-400)" strokeWidth="2.5" fill="none" strokeLinecap="round">
              <path d="M30 18 q-4 -6 0 -12" />
              <path d="M38 16 q-4 -6 0 -12" />
              <path d="M46 18 q-4 -6 0 -12" />
            </g>
            <path d="M14 34 h44 l6 46 a6 6 0 0 1 -6 6 h-44 a6 6 0 0 1 -6 -6 z" fill="var(--gray-300)" />
            <rect x="12" y="52" width="48" height="26" rx="3" fill={kettleColor ?? 'var(--gray-200)'} style={{ transition: 'fill .5s' }} />
            <path d="M62 46 l14 -10 l2 4 l-12 14" fill="var(--gray-400)" />
            <path d="M10 44 q-12 6 -2 24" stroke="var(--gray-500)" strokeWidth="5" fill="none" />
            <rect x="24" y="26" width="24" height="8" rx="3" fill="var(--gray-500)" />
            <rect x="8" y="84" width="58" height="4" rx="2" fill={scene.hot ? '#f97066' : 'var(--gray-400)'} style={{ transition: 'fill .4s' }} />
            {scene.effect === 'powder' && (
              <g key={`p${scene.effectKey}`} className="powder" fill="#6b3f1d">
                <circle cx="30" cy="40" r="2" />
                <circle cx="36" cy="36" r="2" />
                <circle cx="42" cy="42" r="2" />
                <circle cx="34" cy="44" r="2" />
              </g>
            )}
            {scene.effect === 'milk' && (
              <g key={`m${scene.effectKey}`} className="powder" fill="#fff" stroke="var(--gray-300)">
                <ellipse cx="32" cy="40" rx="3" ry="4" />
                <ellipse cx="42" cy="38" rx="3" ry="4" />
              </g>
            )}
          </svg>
          {/* cup */}
          <svg className={`cup ${scene.served ? 'served' : ''}`} width="64" height="62" viewBox="0 0 64 62">
            <path d="M6 14 h40 l-4 40 a6 6 0 0 1 -6 6 h-20 a6 6 0 0 1 -6 -6 z" fill="#fff" stroke="var(--gray-300)" strokeWidth="2" />
            <rect
              className="liquid"
              x="10"
              y={scene.cup && scene.cup !== 'none' ? 20 : 56}
              width="32"
              height={scene.cup && scene.cup !== 'none' ? 34 : 0}
              rx="3"
              fill={scene.cup && scene.cup !== 'none' ? scene.cup : 'transparent'}
            />
            <path d="M46 22 q14 2 6 18 l-8 2" stroke="var(--gray-300)" strokeWidth="4" fill="none" />
          </svg>
          {scene.spill && <span className="spill" style={{ left: '62%', width: 50 }} />}
          <div className="tea-counter" />
        </div>
        <div className="terminal" style={{ minHeight: 120 }}>
          {log.length === 0 && <span className="t-dim">Robot is waiting for instructions…</span>}
          {log.map((l, i) => (
            <div key={i} className={`anim-fade-up ${l.kind === 'err' ? 't-err' : l.kind === 'dim' ? 't-dim' : ''}`}>
              {l.text}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
