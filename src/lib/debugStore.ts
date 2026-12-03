import { useSyncExternalStore } from 'react';
import { ns } from './userKey';

export interface MockResult {
  date: number;
  score: number;
  total: number;
  secs: number;
  /** category → [right, asked] */
  cats: Record<string, [number, number]>;
}

/**
 * Bug Hunt progress, kept in the browser.
 * `done` keys look like "spot:square", "zoo:semicolon", "worked:shop-bill", "output:post-inc", "auto:find-max".
 * `code` keys: Fix-it ids (plain) and Automata ids ("auto:find-max").
 */
export interface DebugData {
  done: string[];
  code: Record<string, string>;
  mocks: MockResult[];
}

const KEY = ns('s2c-debug-v1');
function load(): DebugData {
  try {
    const d = JSON.parse(localStorage.getItem(KEY) ?? '{}') as Partial<DebugData>;
    return { done: d.done ?? [], code: d.code ?? {}, mocks: d.mocks ?? [] };
  } catch {
    return { done: [], code: {}, mocks: [] };
  }
}
let data: DebugData = load();
const subs = new Set<() => void>();
function commit(next: DebugData) {
  data = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
  } catch {
    /* not remembered */
  }
  subs.forEach((f) => f());
}

export function useDebug(): DebugData {
  return useSyncExternalStore(
    (f) => {
      subs.add(f);
      return () => subs.delete(f);
    },
    () => data,
    () => data,
  );
}
export function markDebug(key: string) {
  if (data.done.includes(key)) return;
  commit({ ...data, done: [...data.done, key] });
}
export function saveDebugCode(id: string, code: string) {
  commit({ ...data, code: { ...data.code, [id]: code } });
}
export function saveMock(r: MockResult) {
  commit({ ...data, mocks: [...data.mocks, r].slice(-20) });
}
/** Clears every key that starts with `prefix` ("spot:" …), the saved code of that track, and (for "mock:") the test history. */
export function resetDebug(prefix: string) {
  const code = Object.fromEntries(
    Object.entries(data.code).filter(([k]) => (prefix === 'fix:' ? k.startsWith('auto:') : prefix === 'auto:' ? !k.startsWith('auto:') : true)),
  );
  commit({ done: data.done.filter((k) => !k.startsWith(prefix)), code, mocks: prefix === 'mock:' ? [] : data.mocks });
}
export function resetDebugAll() {
  commit({ done: [], code: {}, mocks: [] });
}
export const countDone = (d: DebugData, prefix: string) => d.done.filter((k) => k.startsWith(prefix)).length;
