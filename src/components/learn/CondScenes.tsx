import { useState, type ReactNode } from 'react';
import { CloudRain, CloudSun, Snowflake, Sun, Truck } from 'lucide-react';
import { useProgress } from '@/lib/progress';
import { Confetti, Robot } from './Robot';

/**
 * Small interactive scenes for story slides: change a value,
 * see the condition turn true or false, and watch what happens.
 */

function Shell({ id, controls, cond, result, children }: { id: string; controls: ReactNode; cond: ReactNode; result: boolean | null; children: ReactNode }) {
  return (
    <div className="scene" data-scene={id}>
      <div className="scene-controls">{controls}</div>
      <div className="scene-cond">
        <code>{cond}</code>
        {result !== null && (
          <span className={`scene-verdict ${result ? 'yes' : 'no'}`} key={String(result)}>
            {result ? 'TRUE → this block runs' : 'FALSE → this block is skipped'}
          </span>
        )}
      </div>
      <div className="scene-stage">{children}</div>
    </div>
  );
}

function Slider({ id, label, value, min, max, step = 1, onChange }: { id: string; label: string; value: number; min: number; max: number; step?: number; onChange: (v: number) => void }) {
  return (
    <label className="field scene-slider">
      {label}: <b>{value}</b>
      <input className="range" id={id} type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} />
    </label>
  );
}

function Toggle({ label, on, onChange }: { label: string; on: boolean; onChange: (v: boolean) => void }) {
  return (
    <button className={`sw ${on ? 'on' : ''}`} onClick={() => onChange(!on)} aria-pressed={on}>
      <span className="knob" />
      {label} = {on ? 1 : 0}
    </button>
  );
}

// ---------------------------------------------------------------------------

export function RainScene({ value, onToggle }: { value?: boolean; onToggle?: (v: boolean) => void } = {}) {
  const { award } = useProgress();
  const [own, setOwn] = useState(true);
  const raining = value ?? own;
  const set = (v: boolean) => {
    if (onToggle) onToggle(v);
    else setOwn(v);
    award('scene-rain', 5, 'Changed the weather');
  };
  return (
    <Shell
      id="rain"
      controls={<Toggle label="raining" on={raining} onChange={set} />}
      cond={`if (raining == 1)  →  ${raining ? 1 : 0} == 1`}
      result={raining}
    >
      <div className={`sky ${raining ? 'rainy' : 'sunny'}`} key={String(raining)}>
        {raining ? (
          <>
            <CloudRain className="sky-icon cloud" />
            <div className="drops" aria-hidden>
              {Array.from({ length: 18 }, (_, i) => (
                <i key={i} style={{ left: `${(i * 37) % 100}%`, animationDelay: `${(i % 6) * 0.15}s` }} />
              ))}
            </div>
          </>
        ) : (
          <Sun className="sky-icon sun" />
        )}
        <div className="bit-with">
          {raining && (
            <svg className="umbrella" viewBox="0 0 100 70" aria-hidden>
              <path d="M5 40 Q50 -10 95 40 Q83 32 72 40 Q61 32 50 40 Q39 32 28 40 Q17 32 5 40 Z" fill="#f04438" />
              <line x1="50" y1="38" x2="50" y2="68" stroke="#344054" strokeWidth="4" strokeLinecap="round" />
            </svg>
          )}
          <Robot mood={raining ? 'happy' : 'celebrate'} size={78} />
          {!raining && (
            <svg className="shades" viewBox="0 0 60 16" aria-hidden>
              <rect x="2" y="2" width="22" height="12" rx="4" fill="#101828" />
              <rect x="36" y="2" width="22" height="12" rx="4" fill="#101828" />
              <rect x="24" y="5" width="12" height="3" fill="#101828" />
            </svg>
          )}
        </div>
        <span className="sky-caption">{raining ? 'if block runs: printf("Take umbrella");' : 'else block runs: printf("Wear sunglasses");'}</span>
      </div>
    </Shell>
  );
}

export function ExamScene({ withElse = true }: { withElse?: boolean }) {
  const { award } = useProgress();
  const [marks, setMarks] = useState(72);
  const pass = marks >= 40;
  return (
    <Shell
      id="exam"
      controls={<Slider id="sc-exam" label="marks" value={marks} min={0} max={100} onChange={(v) => { setMarks(v); award('scene-exam', 5, 'Changed the marks'); }} />}
      cond={`if (marks >= 40)  →  ${marks} >= 40`}
      result={pass}
    >
      <div className="outcome" key={String(pass)}>
        {pass ? (
          <>
            <Confetti count={18} />
            <Robot mood="celebrate" size={70} />
            <div className="result-card pass anim-pop">
              <span className="rc-label">Result</span>
              <b>PASS</b>
              <span>printf("Pass");</span>
            </div>
          </>
        ) : withElse ? (
          <>
            <Robot mood="sad" size={70} />
            <div className="result-card fail anim-shake">
              <span className="rc-label">Result</span>
              <b>FAIL</b>
              <span>else block: printf("Fail");</span>
            </div>
          </>
        ) : (
          <>
            <Robot mood="think" size={70} />
            <div className="result-card empty anim-fade-up">
              <span className="rc-label">No else</span>
              <b>Nothing printed</b>
              <span>The if block is skipped. The program just moves on.</span>
            </div>
          </>
        )}
      </div>
    </Shell>
  );
}

export function AtmScene() {
  const { award } = useProgress();
  const balance = 5000;
  const [amount, setAmount] = useState(2000);
  const ok = balance >= amount;
  return (
    <Shell
      id="atm"
      controls={<Slider id="sc-atm" label="amount (balance is 5000)" value={amount} min={500} max={9000} step={500} onChange={(v) => { setAmount(v); award('scene-atm', 5, 'Used the ATM'); }} />}
      cond={`if (balance >= amount)  →  5000 >= ${amount}`}
      result={ok}
    >
      <div className="atm" key={`${ok}-${amount}`}>
        <div className={`atm-screen ${ok ? 'ok' : 'bad'}`}>{ok ? `Please take ₹${amount}` : 'Insufficient balance'}</div>
        <div className="atm-slot">
          {ok &&
            Array.from({ length: Math.min(5, Math.ceil(amount / 1000)) }, (_, i) => (
              <span key={i} className="note" style={{ animationDelay: `${i * 0.15}s` }}>
                ₹
              </span>
            ))}
        </div>
        <span className="text-sm muted">{ok ? `Balance left: ₹${balance - amount}` : 'The if block is skipped, so no cash comes out.'}</span>
      </div>
    </Shell>
  );
}

export function EligibilityScene() {
  const { award } = useProgress();
  const [att, setAtt] = useState(82);
  const [marks, setMarks] = useState(35);
  const a = att >= 75;
  const m = marks >= 40;
  const ok = a && m;
  const touch = () => award('scene-elig', 5, 'Tested a combined condition');
  return (
    <Shell
      id="elig"
      controls={
        <>
          <Slider id="sc-att" label="attendance" value={att} min={0} max={100} onChange={(v) => { setAtt(v); touch(); }} />
          <Slider id="sc-mk" label="marks" value={marks} min={0} max={100} onChange={(v) => { setMarks(v); touch(); }} />
        </>
      }
      cond={
        <>
          if (<span className={a ? 'ok-part' : 'bad-part'}>attendance &gt;= 75</span> &amp;&amp; <span className={m ? 'ok-part' : 'bad-part'}>marks &gt;= 40</span>)
        </>
      }
      result={ok}
    >
      <div className="outcome" key={String(ok)}>
        <Robot mood={ok ? 'celebrate' : 'sad'} size={70} />
        {ok ? (
          <div className="result-card pass anim-pop">
            <span className="rc-label">Hall ticket</span>
            <b>ALLOWED</b>
            <span>Both parts are true, so && is true.</span>
          </div>
        ) : (
          <div className="result-card fail anim-shake">
            <span className="rc-label">Not allowed</span>
            <b>{!a && !m ? 'Both rules failed' : !a ? 'Attendance too low' : 'Marks too low'}</b>
            <span>One false part makes the whole && false.</span>
          </div>
        )}
      </div>
    </Shell>
  );
}

export function DeliveryScene() {
  const { award } = useProgress();
  const [bill, setBill] = useState(150);
  const [member, setMember] = useState(false);
  const ok = bill >= 199 || member;
  const touch = () => award('scene-delivery', 5, 'Tested an OR condition');
  return (
    <Shell
      id="delivery"
      controls={
        <>
          <Slider id="sc-bill" label="bill ₹" value={bill} min={50} max={400} step={10} onChange={(v) => { setBill(v); touch(); }} />
          <Toggle label="member" on={member} onChange={(v) => { setMember(v); touch(); }} />
        </>
      }
      cond={
        <>
          if (<span className={bill >= 199 ? 'ok-part' : 'bad-part'}>bill &gt;= 199</span> || <span className={member ? 'ok-part' : 'bad-part'}>member</span>)
        </>
      }
      result={ok}
    >
      <div className="road" key={String(ok)}>
        <Truck className={`truck ${ok ? 'go' : 'stop'}`} />
        <div className="road-line" />
        <span className={`road-label ${ok ? 'ok' : 'bad'}`}>{ok ? 'FREE delivery!' : 'Delivery fee: ₹40'}</span>
        <span className="text-sm muted">{ok ? 'At least one part is true, so || is true.' : 'Both parts are false, so || is false.'}</span>
      </div>
    </Shell>
  );
}

export function EvenOddScene() {
  const { award } = useProgress();
  const [n, setN] = useState(7);
  const even = n % 2 === 0;
  return (
    <Shell
      id="evenodd"
      controls={<Slider id="sc-n" label="n" value={n} min={1} max={16} onChange={(v) => { setN(v); award('scene-evenodd', 5, 'Checked even and odd'); }} />}
      cond={`if (n % 2 == 0)  →  ${n} % 2 = ${n % 2}  →  ${n % 2} == 0`}
      result={even}
    >
      <div className="pairs" key={n}>
        {Array.from({ length: Math.ceil(n / 2) }, (_, p) => (
          <div className={`pair ${!even && p === Math.ceil(n / 2) - 1 ? 'single' : ''}`} key={p} style={{ animationDelay: `${p * 80}ms` }}>
            <i />
            {!( !even && p === Math.ceil(n / 2) - 1) && <i />}
          </div>
        ))}
      </div>
      <div className={`result-card ${even ? 'pass' : 'fail'} anim-pop`} key={`r${n}`} style={{ marginTop: 10 }}>
        <b>{even ? `${n} is EVEN` : `${n} is ODD`}</b>
        <span>{even ? 'Every ball has a partner: remainder 0 → if block' : 'One ball is left alone: remainder 1 → else block'}</span>
      </div>
    </Shell>
  );
}

const GRADES = [
  { min: 90, g: 'A', c: '#039855' },
  { min: 75, g: 'B', c: '#155eef' },
  { min: 60, g: 'C', c: '#7a5af8' },
  { min: 40, g: 'D', c: '#f79009' },
];

export function GradeScene() {
  const { award } = useProgress();
  const [marks, setMarks] = useState(78);
  const hit = GRADES.findIndex((g) => marks >= g.min);
  const grade = hit < 0 ? { g: 'F', c: '#d92d20' } : GRADES[hit];
  return (
    <Shell
      id="grade"
      controls={<Slider id="sc-grade" label="marks" value={marks} min={0} max={100} onChange={(v) => { setMarks(v); award('scene-grade', 5, 'Climbed the grade ladder'); }} />}
      cond={hit < 0 ? 'every condition false → else' : `first TRUE: marks >= ${GRADES[hit].min}`}
      result={null}
    >
      <div className="grade-scene" key={grade.g}>
        <div className="mini-ladder">
          {GRADES.map((g, i) => (
            <span key={g.g} className={i === hit ? 'hit' : hit >= 0 && i > hit ? 'skip' : 'miss'}>
              {i === 0 ? 'if' : 'else if'} (marks &gt;= {g.min}) {i === hit ? '✓' : hit >= 0 && i > hit ? '(skipped)' : '✗'}
            </span>
          ))}
          <span className={hit < 0 ? 'hit' : 'skip'}>else {hit < 0 ? '✓' : '(skipped)'}</span>
        </div>
        <div className="medal anim-pop" style={{ background: grade.c }}>
          {grade.g}
        </div>
        <Robot mood={grade.g === 'F' ? 'sad' : grade.g === 'A' ? 'celebrate' : 'happy'} size={64} />
      </div>
    </Shell>
  );
}

export function WeatherScene() {
  const { award } = useProgress();
  const [t, setT] = useState(27);
  const kind = t >= 35 ? 'hot' : t >= 20 ? 'nice' : 'cold';
  const Icon = kind === 'hot' ? Sun : kind === 'nice' ? CloudSun : Snowflake;
  return (
    <Shell
      id="weather"
      controls={<Slider id="sc-temp" label="temp °C" value={t} min={0} max={45} onChange={(v) => { setT(v); award('scene-weather', 5, 'Changed the temperature'); }} />}
      cond={kind === 'hot' ? `if (temp >= 35) → ${t} >= 35 ✓` : kind === 'nice' ? `if ✗ → else if (temp >= 20) → ${t} >= 20 ✓` : 'if ✗ → else if ✗ → else ✓'}
      result={null}
    >
      <div className={`weather ${kind}`} key={kind}>
        <Icon className="weather-icon" />
        <b>{kind === 'hot' ? 'Hot! Stay inside' : kind === 'nice' ? 'Pleasant: go for a walk' : 'Cold: wear a jacket'}</b>
        <span className="thermo">
          <i style={{ height: `${(t / 45) * 100}%` }} />
        </span>
      </div>
    </Shell>
  );
}

export function LiftScene() {
  const { award } = useProgress();
  const [floor, setFloor] = useState<number | null>(null);
  const valid = floor !== null && floor >= 0 && floor <= 4;
  const names = ['Ground: Canteen', '1: Library', '2: CSE Lab', '3: Classrooms', '4: Principal'];
  return (
    <Shell
      id="lift"
      controls={
        <div className="keypad">
          {[0, 1, 2, 3, 4, 9].map((n) => (
            <button key={n} className={`key ${floor === n ? 'on' : ''}`} onClick={() => { setFloor(n); award('scene-lift', 5, 'Rode the switch lift'); }}>
              {n}
            </button>
          ))}
        </div>
      }
      cond={floor === null ? 'switch (floor) { … }' : valid ? `switch (${floor}) → jump to case ${floor}:` : `switch (${floor}) → no case ${floor} → default:`}
      result={null}
    >
      <div className="lift-scene">
        <div className="shaft">
          {[4, 3, 2, 1, 0].map((f) => (
            <div key={f} className={`floor ${valid && floor === f ? 'here' : ''}`}>
              <span>{f}</span>
            </div>
          ))}
          <div className="car" style={{ bottom: `${(valid ? floor! : 0) * 20}%` }}>
            <Robot mood={floor === null ? 'idle' : valid ? 'happy' : 'sad'} size={34} />
          </div>
        </div>
        <div className={`result-card ${floor === null ? 'empty' : valid ? 'pass' : 'fail'} anim-fade-up`} key={String(floor)}>
          <b>{floor === null ? 'Press a floor' : valid ? names[floor!] : 'No such floor'}</b>
          <span>{floor === null ? 'The switch will jump straight to that case.' : valid ? `case ${floor}: runs, then break; stops the lift.` : 'default: runs because no case matched.'}</span>
        </div>
      </div>
    </Shell>
  );
}

export function TicketScene() {
  const { award } = useProgress();
  const [age, setAge] = useState(9);
  const child = age < 12;
  const price = child ? 50 : 100;
  return (
    <Shell
      id="ticket"
      controls={<Slider id="sc-age" label="age" value={age} min={1} max={70} onChange={(v) => { setAge(v); award('scene-ticket', 5, 'Used ?: for a price'); }} />}
      cond={`price = (age < 12) ? 50 : 100;  →  ${age} < 12 is ${child ? 1 : 0}`}
      result={child}
    >
      <div className="outcome" key={String(child)}>
        <Robot mood="happy" size={64} />
        <div className="ticket anim-pop">
          <small>{child ? 'CHILD' : 'ADULT'} TICKET</small>
          <b>₹{price}</b>
          <small>?: picked the value {child ? 'after ?' : 'after :'}</small>
        </div>
      </div>
    </Shell>
  );
}
