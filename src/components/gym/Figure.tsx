import type { Fig } from '@/data/gym/types';

const DOT_POS: [number, number][][] = [
  [],
  [[32, 32]],
  [[22, 32], [42, 32]],
  [[18, 32], [32, 32], [46, 32]],
  [[22, 22], [42, 22], [22, 42], [42, 42]],
  [[18, 20], [46, 20], [32, 32], [18, 44], [46, 44]],
  [[18, 20], [32, 20], [46, 20], [18, 44], [32, 44], [46, 44]],
  [[18, 18], [32, 18], [46, 18], [24, 32], [40, 32], [18, 46], [46, 46]],
  [[18, 18], [32, 18], [46, 18], [18, 32], [46, 32], [18, 46], [32, 46], [46, 46]],
  [[18, 18], [32, 18], [46, 18], [18, 32], [32, 32], [46, 32], [18, 46], [32, 46], [46, 46]],
];

/** A small picture for picture puzzles: dots, a turning arrow, or shapes. */
export function Figure({ f, size = 64 }: { f: Fig; size?: number }) {
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} aria-label={f.k === 'dots' ? `${f.n} dots` : f.k === 'arrow' ? `arrow at ${f.deg} degrees` : `${f.n ?? 1} ${f.s}`}>
      {f.k === 'dots' && DOT_POS[Math.min(9, f.n)].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={5.5} className="fig-ink" />)}
      {f.k === 'arrow' && (
        <g transform={`rotate(${f.deg} 32 32)`} className="fig-arrow">
          <line x1={32} y1={50} x2={32} y2={18} className="fig-stroke" />
          <path d="M32 10 L22 24 L42 24 Z" className="fig-ink" />
        </g>
      )}
      {f.k === 'shape' &&
        Array.from({ length: f.n ?? 1 }, (_, i) => {
          const n = f.n ?? 1;
          const s = n === 1 ? 34 : 18;
          const cx = n === 1 ? 32 : 14 + ((i % 3) * 18) + (n === 2 ? 9 : 0);
          const cy = n <= 3 ? 32 : 22 + Math.floor(i / 3) * 20;
          const cls = f.fill ? 'fig-ink' : 'fig-hollow';
          if (f.s === 'circle') return <circle key={i} cx={cx} cy={cy} r={s / 2} className={cls} />;
          if (f.s === 'square') return <rect key={i} x={cx - s / 2} y={cy - s / 2} width={s} height={s} rx={2} className={cls} />;
          return <path key={i} d={`M${cx} ${cy - s / 2} L${cx + s / 2} ${cy + s / 2} L${cx - s / 2} ${cy + s / 2} Z`} className={cls} />;
        })}
    </svg>
  );
}
