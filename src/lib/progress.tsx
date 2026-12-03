import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from 'react';
import { Zap } from 'lucide-react';
import { ns } from './userKey';

interface Toast {
  id: number;
  text: string;
}

/** What is saved for each account: XP, finished items, and XP earned per day (for the streak and the chart). */
export interface SavedProgress {
  xp: number;
  done: string[];
  /** YYYY-MM-DD → XP earned that day */
  days: Record<string, number>;
  /** Most recent awards, newest first (for "recent activity"). */
  log: { id: string; reason: string; xp: number; at: number }[];
}

interface ProgressState {
  xp: number;
  streak: number;
  level: number;
  days: Record<string, number>;
  log: SavedProgress['log'];
  done: Set<string>;
  /** Award XP once per id. Returns true if it was newly awarded. */
  award: (id: string, amount: number, reason: string) => boolean;
  isDone: (id: string) => boolean;
}

const ProgressContext = createContext<ProgressState | null>(null);

export const PROGRESS_KEY = ns('s2c-progress-v1');
export const XP_PER_LEVEL = 150;

export function dayOf(d = new Date()): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

/** Days in a row with some XP, counting back from today (or from yesterday if today has none yet). */
export function streakOf(days: Record<string, number>): number {
  const d = new Date();
  if (!days[dayOf(d)]) d.setDate(d.getDate() - 1);
  let n = 0;
  while (days[dayOf(d)]) {
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
}

function load(): SavedProgress {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    if (raw) {
      const p = JSON.parse(raw) as Partial<SavedProgress>;
      return { xp: p.xp ?? 0, done: p.done ?? [], days: p.days ?? {}, log: p.log ?? [] };
    }
  } catch {
    /* storage blocked: start fresh */
  }
  return { xp: 0, done: [], days: {}, log: [] };
}

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [saved, setSaved] = useState<SavedProgress>(load);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const ref = useRef(saved);
  ref.current = saved;
  const nextId = useRef(1);

  const award = useCallback((id: string, amount: number, reason: string) => {
    const cur = ref.current;
    if (cur.done.includes(id)) return false;
    const today = dayOf();
    const next: SavedProgress = {
      xp: cur.xp + amount,
      done: [...cur.done, id],
      days: { ...cur.days, [today]: (cur.days[today] ?? 0) + amount },
      log: [{ id, reason, xp: amount, at: Date.now() }, ...cur.log].slice(0, 30),
    };
    ref.current = next;
    setSaved(next);
    try {
      localStorage.setItem(PROGRESS_KEY, JSON.stringify(next));
    } catch {
      /* not remembered */
    }
    const toastId = nextId.current++;
    setToasts((t) => [...t, { id: toastId, text: `+${amount} XP · ${reason}` }]);
    window.setTimeout(() => setToasts((t) => t.filter((x) => x.id !== toastId)), 2600);
    return true;
  }, []);

  const doneSet = useMemo(() => new Set(saved.done), [saved.done]);
  const isDone = useCallback((id: string) => doneSet.has(id), [doneSet]);

  const value = useMemo<ProgressState>(
    () => ({ xp: saved.xp, streak: streakOf(saved.days), level: Math.floor(saved.xp / XP_PER_LEVEL) + 1, days: saved.days, log: saved.log, done: doneSet, award, isDone }),
    [saved, doneSet, award, isDone],
  );

  return (
    <ProgressContext.Provider value={value}>
      {children}
      <div className="toast-stack" role="status" aria-live="polite">
        {toasts.map((t) => (
          <div className="toast" key={t.id}>
            <Zap />
            {t.text}
          </div>
        ))}
      </div>
    </ProgressContext.Provider>
  );
}

export function useProgress() {
  const ctx = useContext(ProgressContext);
  if (!ctx) throw new Error('useProgress must be used inside ProgressProvider');
  return ctx;
}
