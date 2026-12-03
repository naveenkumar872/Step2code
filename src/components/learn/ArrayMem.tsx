import { fmtVal, type Env } from '@/lib/cexpr';
import { allIndexes, type ArrayInfo } from '@/lib/cprog';

/**
 * Draws an array as real memory: a row of numbered boxes (1D), a grid (2D),
 * or one grid per block (3D). Boxes being written or read light up.
 */
export function ArrayMem({
  name,
  info,
  env,
  garbage,
  changed = [],
  reading = [],
  compact = false,
}: {
  name: string;
  info: ArrayInfo;
  env: Env;
  garbage: string[];
  changed?: string[];
  reading?: string[];
  compact?: boolean;
}) {
  const key = (ix: number[]) => name + ix.map((i) => `[${i}]`).join('');
  if (info.type === 'char' && info.dims.length <= 2) {
    const rows = info.dims.length === 1 ? [[] as number[]] : Array.from({ length: info.dims[0] }, (_, r) => [r]);
    return (
      <div className={`am ${compact ? 'compact' : ''}`}>
        <div className="am-title">
          <code>{name}</code>
          <span className="am-type">
            char{info.dims.map((d) => `[${d}]`).join('')} · text
          </span>
        </div>
        {rows.map((prefix) => (
          <CharRow key={prefix.join()} name={name} prefix={prefix} size={info.dims[info.dims.length - 1]} env={env} garbage={garbage} changed={changed} reading={reading} />
        ))}
      </div>
    );
  }
  const cell = (ix: number[]) => {
    const k = key(ix);
    const v = env[k];
    const g = garbage.includes(k);
    const ch = changed.includes(k);
    const rd = reading.includes(k);
    return (
      <span key={k} className={`am-cell ${g ? 'garbage' : ''} ${ch ? 'changed' : ''} ${rd && !ch ? 'reading' : ''}`} title={`${k} = ${g ? 'garbage' : v ? fmtVal(v) : '?'}`}>
        <span className="am-val" key={`${k}-${v?.v}-${g}`}>
          {g ? '?' : v ? fmtVal(v) : ''}
        </span>
        {info.dims.length === 1 && <span className="am-idx">[{ix[0]}]</span>}
      </span>
    );
  };

  const grid = (prefix: number[]) => {
    const [rows, cols] = info.dims.slice(prefix.length);
    return (
      <div className="am-grid" style={{ gridTemplateColumns: `auto repeat(${cols}, minmax(${compact ? 34 : 40}px, auto))` }}>
        <span />
        {Array.from({ length: cols }, (_, j) => (
          <span key={`c${j}`} className="am-head">
            [{j}]
          </span>
        ))}
        {Array.from({ length: rows }, (_, i) => [
          <span key={`r${i}`} className="am-head row">
            [{i}]
          </span>,
          ...Array.from({ length: cols }, (_, j) => cell([...prefix, i, j])),
        ])}
      </div>
    );
  };

  return (
    <div className={`am ${compact ? 'compact' : ''}`}>
      <div className="am-title">
        <code>{name}</code>
        <span className="am-type">
          {info.type}
          {info.dims.map((d) => `[${d}]`).join('')}
        </span>
      </div>
      {info.dims.length === 1 && <div className="am-row">{allIndexes(info.dims).map(cell)}</div>}
      {info.dims.length === 2 && grid([])}
      {info.dims.length >= 3 && (
        <div className="am-blocks">
          {Array.from({ length: info.dims[0] }, (_, b) => (
            <div key={b} className="am-block">
              <span className="am-block-label">
                {name}[{b}]
              </span>
              {info.dims.length === 3 ? grid([b]) : <span className="text-xs muted">…</span>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/** How a char looks inside a box: the letter, \0, \n, ␣ for a space, or its number. */
export function charFace(code: number): string {
  if (code === 0) return '\\0';
  if (code === 10) return '\\n';
  if (code === 32) return '␣';
  return code > 32 && code < 127 ? String.fromCharCode(code) : String(code);
}

/** One string: its letter boxes up to and including '\0', then a pill for the unused boxes. */
function CharRow({
  name,
  prefix,
  size,
  env,
  garbage,
  changed,
  reading,
}: {
  name: string;
  prefix: number[];
  size: number;
  env: Env;
  garbage: string[];
  changed: string[];
  reading: string[];
}) {
  const key = (k: number) => name + [...prefix, k].map((i) => `[${i}]`).join('');
  // show up to the first real '\0' (plus any box that just changed after it)
  let end = size - 1;
  for (let k = 0; k < size; k++) {
    if (env[key(k)]?.v === 0 && !garbage.includes(key(k))) {
      end = k;
      break;
    }
  }
  for (let k = end + 1; k < size; k++) if (changed.includes(key(k)) || reading.includes(key(k))) end = k;
  const allGarbage = Array.from({ length: size }, (_, k) => garbage.includes(key(k))).every(Boolean);
  if (allGarbage) end = Math.min(size - 1, 5);
  const shown = Math.min(end, 23);
  return (
    <div className="am-strrow">
      {prefix.length > 0 && <span className="am-rowlabel">{name}[{prefix[0]}]</span>}
      <div className="am-row">
        {Array.from({ length: shown + 1 }, (_, k) => {
          const kk = key(k);
          const v = env[kk];
          const g = garbage.includes(kk);
          const nul = !g && v?.v === 0;
          return (
            <span
              key={kk}
              className={`am-cell char ${g ? 'garbage' : ''} ${nul ? 'nul' : ''} ${changed.includes(kk) ? 'changed' : ''} ${reading.includes(kk) && !changed.includes(kk) ? 'reading' : ''}`}
              title={`${kk} = ${g ? 'garbage' : v ? `'${charFace(v.v)}' (${v.v})` : '?'}`}
            >
              <span className="am-val" key={`${kk}-${v?.v}-${g}`}>
                {g ? '?' : v ? charFace(v.v) : ''}
              </span>
              <span className="am-idx">[{k}]</span>
            </span>
          );
        })}
        {size - 1 > shown && <span className="am-more">+{size - 1 - shown} {allGarbage ? 'garbage' : 'unused'}</span>}
      </div>
    </div>
  );
}

/** Element keys mentioned in a step note, like a[2] or m[1][0]. */
export function keysInNote(note: string, env: Env): string[] {
  return [...note.matchAll(/\b\w+(?:\[\d+\])+/g)].map((m) => m[0]).filter((k) => env[k]);
}
