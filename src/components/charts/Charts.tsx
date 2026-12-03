import { useEffect, useId, useRef, useState, type ReactNode } from 'react';

/**
 * Small, dependency-free SVG charts that follow the app theme (light + dark).
 * Colours come from CSS variables (--chart-1 … --chart-4, see account.css), validated for colour-blind safety
 * in both themes. Every chart has a hover tooltip and a "View as table" fallback.
 */

export interface Point {
  label: string;
  value: number;
  /** Longer text for the tooltip (for example a full date). */
  title?: string;
}

function useWidth<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [w, setW] = useState(600);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(Math.max(200, Math.round(e.contentRect.width))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, w] as const;
}

/** 0, a round step, 2 steps, 3 steps: a "nice" top for the y axis. */
function niceMax(v: number) {
  if (v <= 4) return 4;
  const p = 10 ** Math.floor(Math.log10(v));
  for (const m of [1, 2, 2.5, 5, 10]) if (m * p >= v) return m * p;
  return 10 * p;
}

const fmt = (n: number, unit = '') => (unit === '₹' ? `₹${n.toLocaleString('en-IN')}` : `${n.toLocaleString('en-IN')}${unit ? ` ${unit}` : ''}`);

function Table({ data, unit, name }: { data: Point[]; unit?: string; name: string }) {
  return (
    <details className="chart-table">
      <summary>View as table</summary>
      <table>
        <thead>
          <tr>
            <th>Day</th>
            <th>{name}</th>
          </tr>
        </thead>
        <tbody>
          {data.map((d) => (
            <tr key={d.label + (d.title ?? '')}>
              <td>{d.title ?? d.label}</td>
              <td>{fmt(d.value, unit)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </details>
  );
}

// ---------------------------------------------------------------------------
// line / area chart with a crosshair tooltip
// ---------------------------------------------------------------------------

export function AreaChart({ data, height = 200, unit = '', name, color = 'var(--chart-1)', every }: { data: Point[]; height?: number; unit?: string; name: string; color?: string; every?: number }) {
  const [ref, w] = useWidth<HTMLDivElement>();
  const [hover, setHover] = useState<number | null>(null);
  const gid = useId().replace(/:/g, '');
  const pad = { l: 36, r: 12, t: 12, b: 26 };
  const iw = w - pad.l - pad.r;
  const ih = height - pad.t - pad.b;
  const max = niceMax(Math.max(0, ...data.map((d) => d.value)));
  const x = (i: number) => pad.l + (data.length < 2 ? iw / 2 : (i / (data.length - 1)) * iw);
  const y = (v: number) => pad.t + ih - (v / max) * ih;
  const line = data.map((d, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(d.value).toFixed(1)}`).join(' ');
  const area = `${line} L${x(data.length - 1).toFixed(1)},${pad.t + ih} L${x(0).toFixed(1)},${pad.t + ih} Z`;
  const step = every ?? Math.max(1, Math.ceil(data.length / Math.max(2, Math.floor(iw / 70))));
  const move = (clientX: number, rect: DOMRect) => {
    const px = ((clientX - rect.left) / rect.width) * w;
    const i = Math.round(((px - pad.l) / iw) * (data.length - 1));
    setHover(Math.max(0, Math.min(data.length - 1, i)));
  };
  const h = hover == null ? null : data[hover];
  const total = data.reduce((a, d) => a + d.value, 0);

  return (
    <div className="chart" ref={ref}>
      <svg
        width="100%"
        height={height}
        viewBox={`0 0 ${w} ${height}`}
        role="img"
        aria-label={`${name}: ${fmt(total, unit)} in total over ${data.length} days`}
        onMouseMove={(e) => move(e.clientX, e.currentTarget.getBoundingClientRect())}
        onTouchStart={(e) => move(e.touches[0].clientX, e.currentTarget.getBoundingClientRect())}
        onMouseLeave={() => setHover(null)}
      >
        <defs>
          <linearGradient id={`g${gid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.28" />
            <stop offset="100%" stopColor={color} stopOpacity="0" />
          </linearGradient>
        </defs>
        {[0, 0.5, 1].map((f) => (
          <g key={f}>
            <line className="chart-grid" x1={pad.l} x2={w - pad.r} y1={y(max * f)} y2={y(max * f)} />
            <text className="chart-axis" x={pad.l - 8} y={y(max * f)} textAnchor="end" dominantBaseline="central">
              {unit === '₹' ? `₹${max * f}` : max * f}
            </text>
          </g>
        ))}
        {data.map((d, i) =>
          i % step === 0 || i === data.length - 1 ? (
            <text key={i} className="chart-axis" x={x(i)} y={height - 6} textAnchor={i === 0 ? 'start' : i === data.length - 1 ? 'end' : 'middle'}>
              {d.label}
            </text>
          ) : null,
        )}
        <path d={area} fill={`url(#g${gid})`} className="chart-area" />
        <path d={line} fill="none" stroke={color} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" className="chart-line" />
        {hover != null && h && (
          <g>
            <line className="chart-cross" x1={x(hover)} x2={x(hover)} y1={pad.t} y2={pad.t + ih} />
            <circle cx={x(hover)} cy={y(h.value)} r={5} fill={color} stroke="var(--surface)" strokeWidth={2} />
          </g>
        )}
        <rect x={pad.l} y={pad.t} width={iw} height={ih} fill="transparent" />
      </svg>
      {hover != null && h && (
        <div className="chart-tip" style={{ left: `${(x(hover) / w) * 100}%`, top: `${(y(h.value) / height) * 100}%` }}>
          <small>{h.title ?? h.label}</small>
          <b>{fmt(h.value, unit)}</b>
        </div>
      )}
      <Table data={data} unit={unit} name={name} />
    </div>
  );
}

// ---------------------------------------------------------------------------
// vertical bars (optional goal line)
// ---------------------------------------------------------------------------

export function BarChart({ data, height = 200, unit = '', name, goal, goalLabel, every }: { data: Point[]; height?: number; unit?: string; name: string; goal?: number; goalLabel?: string; every?: number }) {
  const [ref, w] = useWidth<HTMLDivElement>();
  const [hover, setHover] = useState<number | null>(null);
  const pad = { l: 36, r: 12, t: 12, b: 26 };
  const iw = w - pad.l - pad.r;
  const ih = height - pad.t - pad.b;
  const max = niceMax(Math.max(goal ?? 0, ...data.map((d) => d.value)));
  const slot = iw / data.length;
  const bw = Math.max(3, Math.min(34, slot - 2 - slot * 0.25));
  const y = (v: number) => pad.t + ih - (v / max) * ih;
  const step = every ?? Math.max(1, Math.ceil(data.length / Math.max(2, Math.floor(iw / 56))));
  const h = hover == null ? null : data[hover];
  const total = data.reduce((a, d) => a + d.value, 0);
  const r = Math.min(4, bw / 2);

  return (
    <div className="chart" ref={ref}>
      <svg width="100%" height={height} viewBox={`0 0 ${w} ${height}`} role="img" aria-label={`${name}: ${fmt(total, unit)} in total`} onMouseLeave={() => setHover(null)}>
        {[0, 0.5, 1].map((f) => (
          <g key={f}>
            <line className="chart-grid" x1={pad.l} x2={w - pad.r} y1={y(max * f)} y2={y(max * f)} />
            <text className="chart-axis" x={pad.l - 8} y={y(max * f)} textAnchor="end" dominantBaseline="central">
              {unit === '₹' ? `₹${max * f}` : max * f}
            </text>
          </g>
        ))}
        {data.map((d, i) => {
          const cx = pad.l + slot * i + slot / 2;
          const top = y(d.value);
          const hgt = pad.t + ih - top;
          const reached = goal != null && d.value >= goal;
          return (
            <g key={i} onMouseEnter={() => setHover(i)} onTouchStart={() => setHover(i)}>
              <rect x={pad.l + slot * i} y={pad.t} width={slot} height={ih} fill="transparent" />
              {d.value > 0 && (
                <path
                  className={`chart-bar ${reached ? 'goal' : ''} ${hover === i ? 'on' : ''}`}
                  d={`M${cx - bw / 2},${pad.t + ih} V${top + Math.min(r, hgt)} Q${cx - bw / 2},${top} ${cx - bw / 2 + Math.min(r, hgt)},${top} H${cx + bw / 2 - Math.min(r, hgt)} Q${cx + bw / 2},${top} ${cx + bw / 2},${top + Math.min(r, hgt)} V${pad.t + ih} Z`}
                />
              )}
              {(i % step === 0 || i === data.length - 1) && (
                <text className={`chart-axis ${hover === i ? 'on' : ''}`} x={cx} y={height - 6} textAnchor="middle">
                  {d.label}
                </text>
              )}
            </g>
          );
        })}
        {goal != null && (
          <g>
            <line className="chart-goal" x1={pad.l} x2={w - pad.r} y1={y(goal)} y2={y(goal)} />
            <text className="chart-goal-label" x={w - pad.r} y={y(goal) - 5} textAnchor="end">
              {goalLabel ?? `goal ${goal}`}
            </text>
          </g>
        )}
      </svg>
      {hover != null && h && (
        <div className="chart-tip" style={{ left: `${((pad.l + slot * hover + slot / 2) / w) * 100}%`, top: `${(y(h.value) / height) * 100}%` }}>
          <small>{h.title ?? h.label}</small>
          <b>{fmt(h.value, unit)}</b>
        </div>
      )}
      <Table data={data} unit={unit} name={name} />
    </div>
  );
}

// ---------------------------------------------------------------------------
// donut with legend + direct labels
// ---------------------------------------------------------------------------

export interface Slice {
  label: string;
  value: number;
  color: string;
}

export function Donut({ slices, center, centerLabel, size = 168 }: { slices: Slice[]; center: ReactNode; centerLabel: string; size?: number }) {
  const [hover, setHover] = useState<number | null>(null);
  const total = slices.reduce((a, s) => a + s.value, 0);
  const stroke = 22;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const gap = total > 0 && slices.filter((s) => s.value > 0).length > 1 ? 3 : 0;
  let acc = 0;
  return (
    <div className="donut">
      <div className="donut-ring" style={{ width: size, height: size }}>
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label={`${centerLabel}: ${slices.map((s) => `${s.label} ${s.value}`).join(', ')}`}>
          <circle cx={size / 2} cy={size / 2} r={r} fill="none" className="donut-track" strokeWidth={stroke} />
          {total > 0 &&
            slices.map((s, i) => {
              const len = (s.value / total) * c;
              const el =
                s.value > 0 ? (
                  <circle
                    key={s.label}
                    cx={size / 2}
                    cy={size / 2}
                    r={r}
                    fill="none"
                    stroke={s.color}
                    strokeWidth={hover === i ? stroke + 4 : stroke}
                    strokeDasharray={`${Math.max(0.01, len - gap)} ${c}`}
                    strokeDashoffset={-acc}
                    transform={`rotate(-90 ${size / 2} ${size / 2})`}
                    className="donut-seg"
                    onMouseEnter={() => setHover(i)}
                    onMouseLeave={() => setHover(null)}
                  />
                ) : null;
              acc += len;
              return el;
            })}
        </svg>
        <div className="donut-center">
          {hover != null ? (
            <>
              <b>{slices[hover].value}</b>
              <small>{slices[hover].label}</small>
            </>
          ) : (
            <>
              <b>{center}</b>
              <small>{centerLabel}</small>
            </>
          )}
        </div>
      </div>
      <ul className="donut-legend">
        {slices.map((s, i) => (
          <li key={s.label} className={hover === i ? 'on' : ''} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}>
            <i style={{ background: s.color }} />
            <span>{s.label}</span>
            <b>{s.value}</b>
            <small>{total ? Math.round((s.value / total) * 100) : 0}%</small>
          </li>
        ))}
      </ul>
    </div>
  );
}

// ---------------------------------------------------------------------------
// horizontal progress bars (one per category)
// ---------------------------------------------------------------------------

export function ProgressBars({ rows }: { rows: { label: string; done: number; total: number; color: string; to?: string }[] }) {
  return (
    <div className="pbars">
      {rows.map((r) => {
        const pct = r.total ? Math.round((r.done / r.total) * 100) : 0;
        return (
          <div key={r.label} className="pbar" title={`${r.label}: ${r.done} of ${r.total}`}>
            <div className="pbar-top">
              <span>
                <i style={{ background: r.color }} /> {r.label}
              </span>
              <span>
                <b>{pct}%</b> <small>
                  {r.done}/{r.total}
                </small>
              </span>
            </div>
            <div className="pbar-track">
              <span style={{ width: `${Math.max(pct, pct ? 2 : 0)}%`, background: r.color }} />
            </div>
          </div>
        );
      })}
    </div>
  );
}

/** A small segmented switch (e.g. 7 days / 30 days). */
export function Segmented<T extends string>({ value, options, onChange, label }: { value: T; options: [T, string][]; onChange: (v: T) => void; label: string }) {
  return (
    <div className="seg" role="tablist" aria-label={label}>
      {options.map(([v, t]) => (
        <button key={v} type="button" role="tab" aria-selected={value === v} className={value === v ? 'on' : ''} onClick={() => onChange(v)}>
          {t}
        </button>
      ))}
    </div>
  );
}
