import { useLayoutEffect, useRef, useState } from 'react';
import type { MCell, MemState, MHeap, MVar } from '@/lib/cmem';

/** One value box. Pointers show their address and are the start of an arrow. */
function Cell({ c, changed, label }: { c: MCell; changed: Set<number>; label?: string }) {
  const ch = changed.has(c.addr);
  return (
    <div className="mv-cell-wrap">
      {label !== undefined && <span className="mv-field">{label}</span>}
      <span
        className={`mv-cell ${c.isPtr ? 'ptr' : ''} ${c.garbage ? 'garbage' : ''} ${ch ? 'changed' : ''} ${c.isPtr && c.ptr === 0 ? 'null' : ''}`}
        data-addr={c.addr}
        data-size={c.size}
        data-src={c.isPtr && c.ptr ? c.ptr : undefined}
        data-hot={ch ? 1 : undefined}
        title={`${c.t} at 0x${c.addr.toString(16)}`}
      >
        <span className="mv-val" key={`${c.addr}-${c.text}`}>
          {c.isPtr && c.ptr === 0 ? 'NULL' : c.text}
        </span>
        {c.isPtr && c.ptr === 0 && <span className="mv-ground">⏚</span>}
        {c.isPtr && !!c.ptr && <span className="mv-dot" />}
      </span>
    </div>
  );
}

function VarRow({ v, changed }: { v: MVar; changed: Set<number> }) {
  const hot = v.cells.some((c) => changed.has(c.addr));
  return (
    <div className={`mv-var kind-${v.kind} ${hot ? 'hot' : ''}`} data-var={v.addr} data-kind={v.kind}>
      <div className="mv-var-head">
        <b>{v.name}</b>
        <span className="mv-type">{v.t}</span>
        <span className="mv-addr">0x{v.addr.toString(16)}</span>
      </div>
      <div className={`mv-cells ${v.kind}`}>
        {v.cells.map((c) => (
          <Cell key={c.addr + c.path} c={c} changed={changed} label={v.kind === 'array' || v.kind === 'struct' ? c.path : undefined} />
        ))}
      </div>
    </div>
  );
}

function HeapBlock({ h, changed }: { h: MHeap; changed: Set<number> }) {
  const hot = changed.has(h.addr) || h.cells.some((c) => changed.has(c.addr));
  return (
    <div className={`mv-block ${h.freed ? 'freed' : ''} ${hot ? 'hot' : ''}`} data-var={h.addr} data-kind={h.kind} data-block={1}>
      <div className="mv-var-head">
        <b>{h.freed ? 'freed' : h.t}</b>
        <span className="mv-addr">0x{h.addr.toString(16)}</span>
      </div>
      {h.freed ? (
        <span className="mv-freed">given back with free()</span>
      ) : h.kind === 'raw' ? (
        <span className="mv-freed">{h.size} raw bytes (no type yet)</span>
      ) : (
        <div className={`mv-cells ${h.kind}`}>
          {h.cells.map((c) => (
            <Cell key={c.addr + c.path} c={c} changed={changed} label={h.kind === 'array' || h.kind === 'struct' ? c.path : undefined} />
          ))}
        </div>
      )}
    </div>
  );
}

interface Arrow {
  d: string;
  hot: boolean;
  key: string;
}

/** Stack frames on the left, heap blocks on the right, and an arrow from every pointer to what it points at. */
export function MemoryView({ mem, changed }: { mem: MemState; changed: number[] }) {
  const box = useRef<HTMLDivElement>(null);
  const [arrows, setArrows] = useState<Arrow[]>([]);
  const ch = new Set(changed);

  useLayoutEffect(() => {
    const root = box.current;
    if (!root) return;
    const draw = () => {
      const base = root.getBoundingClientRect();
      const targets = [...root.querySelectorAll<HTMLElement>('[data-addr]')];
      const vars = [...root.querySelectorAll<HTMLElement>('[data-var]')];
      const out: Arrow[] = [];
      root.querySelectorAll<HTMLElement>('[data-src]').forEach((src, k) => {
        const to = Number(src.dataset.src);
        // a pointer to a whole struct / heap block points at its card; otherwise at the exact box
        let tgt: HTMLElement | undefined = vars.find((v) => Number(v.dataset.var) === to && (v.dataset.kind === 'struct' || v.dataset.block));
        if (!tgt) tgt = targets.find((t) => to >= Number(t.dataset.addr) && to < Number(t.dataset.addr) + Math.max(1, Number(t.dataset.size)));
        if (!tgt) return;
        const a = src.getBoundingClientRect();
        const b = tgt.getBoundingClientRect();
        const sx = a.right - base.left - 6;
        const sy = a.top + a.height / 2 - base.top;
        const right = b.left - base.left > sx - 20;
        const tx = right ? b.left - base.left - 2 : b.right - base.left + 2;
        const ty = b.top + Math.min(b.height / 2, 22) - base.top;
        const bend = right ? Math.max(40, (tx - sx) / 2) : 46;
        const d = right ? `M ${sx} ${sy} C ${sx + bend} ${sy}, ${tx - bend} ${ty}, ${tx} ${ty}` : `M ${sx} ${sy} C ${sx + bend} ${sy}, ${tx + bend} ${ty}, ${tx} ${ty}`;
        out.push({ d, hot: src.dataset.hot === '1', key: `${k}-${to}` });
      });
      setArrows(out);
    };
    draw();
    const ro = new ResizeObserver(draw);
    ro.observe(root);
    return () => ro.disconnect();
  }, [mem]);

  const frames = [...mem.frames].reverse();
  return (
    <div className="mv" ref={box}>
      <div className="mv-col">
        <span className="mv-title">Stack</span>
        {mem.globals.length > 0 && (
          <div className="mv-frame global">
            <div className="mv-frame-head">globals</div>
            {mem.globals.map((v) => (
              <VarRow key={v.addr} v={v} changed={ch} />
            ))}
          </div>
        )}
        {frames.map((f, k) => (
          <div key={`${f.label}-${mem.frames.length - k}`} className={`mv-frame ${k === 0 ? 'running' : 'waiting'}`}>
            <div className="mv-frame-head">
              {f.label}
              <span>{k === 0 ? 'running' : 'waiting'}</span>
            </div>
            {f.vars.length === 0 && <span className="mv-empty">no variables yet</span>}
            {f.vars.map((v) => (
              <VarRow key={v.addr} v={v} changed={ch} />
            ))}
          </div>
        ))}
      </div>
      <div className="mv-col heap">
        <span className="mv-title">Heap</span>
        {mem.heap.length === 0 && <span className="mv-empty">empty: nothing malloc'd yet</span>}
        <div className="mv-heap">
          {mem.heap.map((h) => (
            <HeapBlock key={h.id} h={h} changed={ch} />
          ))}
        </div>
      </div>
      <svg className="mv-arrows" aria-hidden>
        <defs>
          <marker id="mv-head" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0,0 L10,5 L0,10 z" fill="#2970ff" />
          </marker>
          <marker id="mv-head-hot" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0,0 L10,5 L0,10 z" fill="#f08a24" />
          </marker>
        </defs>
        {arrows.map((a) => (
          <path key={a.key + a.d} d={a.d} className={`mv-arrow ${a.hot ? 'hot' : ''}`} markerEnd={`url(#${a.hot ? 'mv-head-hot' : 'mv-head'})`} />
        ))}
      </svg>
    </div>
  );
}
