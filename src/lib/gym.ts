import { useSyncExternalStore } from 'react';
import { ns } from './userKey';

/**
 * Logic gym progress, kept in the browser: which puzzles are solved (and with how many
 * mistakes), and how many were solved on each day (for the streak).
 */
export interface GymData {
  solved: Record<string, { day: string; mistakes: number }>;
  days: Record<string, number>;
  /** Days on which the daily workout was finished. */
  workouts: Record<string, boolean>;
}

const KEY = ns('s2c-gym-v1');
const EMPTY: GymData = { solved: {}, days: {}, workouts: {} };

function load(): GymData {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return { ...EMPTY, ...(JSON.parse(raw) as GymData) };
  } catch {
    /* storage blocked: start fresh */
  }
  return EMPTY;
}

let data: GymData = load();
const subs = new Set<() => void>();

function commit(next: GymData) {
  data = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
  } catch {
    /* not remembered, but the page still works */
  }
  subs.forEach((f) => f());
}

/** Today as YYYY-MM-DD in the student's own time zone. */
export function dayKey(d = new Date()): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

export function markSolved(id: string, mistakes: number) {
  if (data.solved[id]) return;
  const t = dayKey();
  commit({ ...data, solved: { ...data.solved, [id]: { day: t, mistakes } }, days: { ...data.days, [t]: (data.days[t] ?? 0) + 1 } });
}

/** Forget these puzzles, so they can be solved again from scratch. */
export function resetPuzzles(ids: string[]) {
  const solved = { ...data.solved };
  ids.forEach((id) => delete solved[id]);
  commit({ ...data, solved });
}

/** Forget everything in the gym: solved puzzles, days and workouts. */
export function resetAll() {
  commit({ solved: {}, days: {}, workouts: {} });
}

export function markWorkout(day = dayKey()) {
  if (data.workouts[day]) return;
  commit({ ...data, workouts: { ...data.workouts, [day]: true } });
}

export function useGym(): GymData {
  return useSyncExternalStore(
    (f) => {
      subs.add(f);
      return () => subs.delete(f);
    },
    () => data,
    () => data,
  );
}

/** Days in a row (ending today, or yesterday if today isn't done yet) with a finished workout. */
export function streakOf(g: GymData): number {
  const d = new Date();
  if (!g.workouts[dayKey(d)]) d.setDate(d.getDate() - 1);
  let n = 0;
  while (g.workouts[dayKey(d)]) {
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
}

/** A repeatable shuffle: the same day always gives the same daily set. */
export function seeded(seed: string) {
  let h = 2166136261;
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  };
}
