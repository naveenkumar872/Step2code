import { useMemo } from 'react';
import { runMem, type MemState, type MStep } from '@/lib/cmem';

/** Name of the box at each address, e.g. 0x100 → "x", 0x1008 → "node@0x1000.next". */
function addrNames(m: MemState): Map<number, string> {
  const out = new Map<number, string>();
  const all = [...m.globals, ...m.frames.flatMap((f) => f.vars)];
  for (const v of all) {
    out.set(v.addr, v.name);
    for (const c of v.cells) if (!out.has(c.addr)) out.set(c.addr, v.name + c.path);
  }
  for (const h of m.heap) {
    out.set(h.addr, `heap ${'0x' + h.addr.toString(16)}`);
    for (const c of h.cells) if (!out.has(c.addr)) out.set(c.addr, `heap${c.path}`);
  }
  return out;
}

function watchValue(s: MStep, name: string): string {
  const fr = s.mem.frames[s.mem.frames.length - 1];
  const v = fr?.vars.find((x) => x.name === name) ?? s.mem.frames[0]?.vars.find((x) => x.name === name) ?? s.mem.globals.find((x) => x.name === name);
  if (!v) return '';
  if (v.kind === 'array') return v.cells.map((c) => c.text).join(' ');
  if (v.kind === 'struct') return v.cells.map((c) => `${c.path.slice(1)}=${c.text}`).join(' ');
  const c = v.cells[0];
  if (c.isPtr && c.ptr !== undefined && c.ptr !== 0) {
    const n = addrNames(s.mem).get(c.ptr);
    return `${c.text}${n ? ` → ${n}` : ''}`;
  }
  return c.text;
}

/**
 * "Trace it" for pointer programs: one row per executed line with the watched variables.
 * Pointers show the address AND what it points to.
 */
export function MemTrace({ lines, watch, input = '', note, from = 0 }: { lines: string[]; watch: string[]; input?: string; note?: string; from?: number }) {
  const rows = useMemo(() => {
    const steps = runMem(lines, input, 2000).filter((s) => s.kind !== 'start' && s.line >= from);
    let prev: Record<string, string> = {};
    return steps.map((s) => {
      const vals = Object.fromEntries(watch.map((w) => [w, watchValue(s, w)]));
      const ch = watch.filter((w) => vals[w] !== prev[w] && vals[w] !== '');
      prev = vals;
      return { s, vals, ch };
    });
  }, [lines, watch, input, from]);
  return (
    <div className="trace-box">
      <div className="trace-scroll" style={{ maxHeight: 460 }}>
        <table className="trace-table mem-trace">
          <thead>
            <tr>
              <th>#</th>
              <th>Line</th>
              {watch.map((w) => (
                <th key={w}>{w}</th>
              ))}
              <th>Output</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ s, vals, ch }, k) => (
              <tr key={k} className={s.kind === 'error' ? 'err' : ''}>
                <td>{k + 1}</td>
                <td>
                  <code>{lines[s.line]?.trim()}</code>
                </td>
                {watch.map((w) => (
                  <td key={w} className={ch.includes(w) ? 'changed' : ''}>
                    {vals[w] || <span className="muted">–</span>}
                  </td>
                ))}
                <td>
                  <code>{s.out.split('\n').filter(Boolean).slice(-1)[0] ?? ''}</code>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {note && <p className="text-sm muted" style={{ margin: '8px 0 0' }}>{note}</p>}
    </div>
  );
}
