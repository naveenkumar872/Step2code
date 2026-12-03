import { useSyncExternalStore } from 'react';
import { ns } from './userKey';

/** Practice problems progress, kept in the browser: steps passed and the student's code. */
export interface PracticeData {
  [slug: string]: { done: number[]; code?: string };
}

const KEY = ns('s2c-problems-v1');
function load(): PracticeData {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '{}') as PracticeData;
  } catch {
    return {};
  }
}
let data: PracticeData = load();
const subs = new Set<() => void>();
function commit(next: PracticeData) {
  data = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
  } catch {
    /* not remembered */
  }
  subs.forEach((f) => f());
}

export function usePractice(): PracticeData {
  return useSyncExternalStore(
    (f) => {
      subs.add(f);
      return () => subs.delete(f);
    },
    () => data,
    () => data,
  );
}
export function passStep(slug: string, step: number) {
  const cur = data[slug] ?? { done: [] };
  if (cur.done.includes(step)) return;
  commit({ ...data, [slug]: { ...cur, done: [...cur.done, step] } });
}
export function saveCode(slug: string, code: string) {
  const cur = data[slug] ?? { done: [] };
  commit({ ...data, [slug]: { ...cur, code } });
}
export function resetProblem(slug: string) {
  const next = { ...data };
  delete next[slug];
  commit(next);
}
export function resetAllProblems() {
  commit({});
}
