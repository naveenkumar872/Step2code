import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { api, ApiError, type Role, type Settings, type User } from './api';
import { ACTIVE_UID, activeUid, forgetAccount, ns, SYNC_KEYS } from './userKey';

interface Session {
  user: User;
  settings: Settings;
  setUser: (u: User) => void;
  refresh: () => Promise<void>;
  logout: () => Promise<void>;
}

const StudentCtx = createContext<Session | null>(null);
const AdminCtx = createContext<Session | null>(null);

export function useStudent(): Session {
  const s = useContext(StudentCtx);
  if (!s) throw new Error('useStudent must be used inside the student area');
  return s;
}
export function useAdmin(): Session {
  const s = useContext(AdminCtx);
  if (!s) throw new Error('useAdmin must be used inside the admin area');
  return s;
}
/** The student session when inside the student area, else null (safe anywhere). */
export const useMaybeStudent = () => useContext(StudentCtx);

// ---------------------------------------------------------------------------
// progress sync: the four stores go to the server, so progress follows the student
// ---------------------------------------------------------------------------

function readBlob(): Record<string, string> {
  const blob: Record<string, string> = {};
  for (const k of SYNC_KEYS) {
    try {
      const v = localStorage.getItem(ns(k));
      if (v) blob[k] = v;
    } catch {
      /* ignore */
    }
  }
  return blob;
}

/** A short summary the admin can see in the student list. */
export type Summary = { xp: number; lessons: number; problems: number; logic: number; debug: number; streak: number };
let summaryFn: (() => Summary) | null = null;
/** The dashboard registers how to compute the summary (it knows all the stores). */
export const registerSummary = (f: () => Summary) => {
  summaryFn = f;
};

/** Sends the stores to the server. Returns true when the server has the latest copy. */
async function pushProgress(last: { current: string }): Promise<boolean> {
  const blob = readBlob();
  const json = JSON.stringify(blob);
  if (json === last.current) return true;
  last.current = json;
  return api('/me/progress', { method: 'PUT', body: { blob, summary: summaryFn?.() ?? {} } })
    .then(() => true)
    .catch(() => {
      last.current = ''; // try again next time
      return false;
    });
}

// ---------------------------------------------------------------------------
// gates
// ---------------------------------------------------------------------------

function Loading({ text }: { text: string }) {
  return (
    <div className="gate-loading" role="status">
      <span className="gate-spinner" />
      {text}
    </div>
  );
}

function useSession(role: Role) {
  const [state, setState] = useState<{ user: User; settings: Settings } | 'loading' | 'out' | { error: string }>('loading');
  const load = useCallback(async () => {
    try {
      const r = await api<{ user: User; settings: Settings }>(`/auth/me?role=${role}`);
      setState(r);
      return r;
    } catch (e) {
      setState(e instanceof ApiError && e.status === 401 ? 'out' : { error: (e as Error).message });
      return null;
    }
  }, [role]);
  useEffect(() => {
    void load();
  }, [load]);
  return { state, setState, load };
}

/** Wraps the student area: only a signed-in STUDENT gets in. Loads their progress first. */
export function StudentGate({ children }: { children: ReactNode }) {
  const { state, setState, load } = useSession('student');
  const loc = useLocation();
  const [switching, setSwitching] = useState(false);
  const last = useRef('');

  // a different account than the one whose progress is loaded: fetch theirs and reload
  useEffect(() => {
    if (typeof state !== 'object' || 'error' in state) return;
    if (activeUid() === state.user.id) {
      last.current = JSON.stringify(readBlob());
      return;
    }
    setSwitching(true);
    void (async () => {
      try {
        const r = await api<{ blob: Record<string, string> | null }>('/me/progress');
        for (const k of SYNC_KEYS) {
          const key = `${k}:${state.user.id}`;
          if (r.blob?.[k]) localStorage.setItem(key, r.blob[k]);
        }
      } catch {
        /* offline: start with what this browser has */
      }
      localStorage.setItem(ACTIVE_UID, state.user.id);
      window.location.reload();
    })();
  }, [state]);

  // save progress to the server every 15 s, and when the tab is hidden
  useEffect(() => {
    if (typeof state !== 'object' || 'error' in state || activeUid() !== state.user.id) return;
    const t = window.setInterval(() => void pushProgress(last), 15000);
    const vis = () => document.visibilityState === 'hidden' && void pushProgress(last);
    document.addEventListener('visibilitychange', vis);
    return () => {
      window.clearInterval(t);
      document.removeEventListener('visibilitychange', vis);
    };
  }, [state]);

  if (state === 'loading' || switching) return <Loading text={switching ? 'Loading your progress…' : 'Checking your login…'} />;
  if (state === 'out') return <Navigate to={`/login?role=student&next=${encodeURIComponent(loc.pathname)}`} replace />;
  if ('error' in state)
    return (
      <div className="gate-loading">
        <b>{state.error}</b>
        <button className="btn btn-primary btn-sm" onClick={() => void load()}>
          Try again
        </button>
      </div>
    );
  const session: Session = {
    user: state.user,
    settings: state.settings,
    setUser: (user) => setState({ ...state, user }),
    refresh: async () => {
      await load();
    },
    logout: async () => {
      const saved = await pushProgress(last);
      // on a shared computer (college lab), leave nothing of this student behind once the server has it all;
      // the next login on this browser downloads it again
      if (saved && !state.user.demo) forgetAccount(state.user.id);
      await api('/auth/logout?role=student', { method: 'POST' }).catch(() => {});
      window.location.assign('/login?role=student');
    },
  };
  return <StudentCtx.Provider value={session}>{children}</StudentCtx.Provider>;
}

/** Wraps the admin area: only a signed-in ADMIN gets in. A student session never opens it. */
export function AdminGate({ children }: { children: ReactNode }) {
  const { state, setState, load } = useSession('admin');
  const loc = useLocation();
  if (state === 'loading') return <Loading text="Checking admin login…" />;
  if (state === 'out') return <Navigate to={`/login?role=admin&next=${encodeURIComponent(loc.pathname)}`} replace />;
  if ('error' in state)
    return (
      <div className="gate-loading">
        <b>{state.error}</b>
        <button className="btn btn-primary btn-sm" onClick={() => void load()}>
          Try again
        </button>
      </div>
    );
  const session: Session = {
    user: state.user,
    settings: state.settings,
    setUser: (user) => setState({ ...state, user }),
    refresh: async () => {
      await load();
    },
    logout: async () => {
      await api('/auth/logout?role=admin', { method: 'POST' }).catch(() => {});
      window.location.assign('/login?role=admin');
    },
  };
  return <AdminCtx.Provider value={session}>{children}</AdminCtx.Provider>;
}
