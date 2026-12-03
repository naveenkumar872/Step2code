/**
 * A small model of how scanf reads from the input buffer.
 * Keeping the leftover buffer is what makes the classic scanf bugs reproducible.
 */

export type ScanSpec = '%d' | '%f' | '%lf' | '%c' | ' %c';

export type ScanOutcome =
  | { status: 'need-input' }
  | { status: 'ok'; value: number; rest: string }
  | { status: 'fail'; rest: string };

export function scanOne(spec: ScanSpec, buffer: string): ScanOutcome {
  if (spec === '%c') {
    if (buffer.length === 0) return { status: 'need-input' };
    return { status: 'ok', value: buffer.charCodeAt(0), rest: buffer.slice(1) };
  }
  const trimmed = buffer.replace(/^\s+/, '');
  if (trimmed.length === 0) return { status: 'need-input' };
  if (spec === ' %c') return { status: 'ok', value: trimmed.charCodeAt(0), rest: trimmed.slice(1) };
  if (spec === '%d') {
    const m = trimmed.match(/^[+-]?\d+/);
    if (!m) return { status: 'fail', rest: trimmed };
    return { status: 'ok', value: Number(m[0]) | 0, rest: trimmed.slice(m[0].length) };
  }
  const m = trimmed.match(/^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?/);
  if (!m) return { status: 'fail', rest: trimmed };
  const v = Number(m[0]);
  return { status: 'ok', value: spec === '%f' ? Math.fround(v) : v, rest: trimmed.slice(m[0].length) };
}

/** Shows a buffer with visible spaces and newlines, for teaching. */
export function showBuffer(buf: string) {
  return buf.replace(/ /g, '·').replace(/\n/g, '\\n') || '(empty)';
}
