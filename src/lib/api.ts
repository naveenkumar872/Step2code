/** Tiny client for the Step2Code backend (server/index.mjs). Cookies carry the session. */

export type Role = 'student' | 'admin';
export type Plan = 'free' | 'basic' | 'premium';

export interface User {
  id: string;
  role: Role;
  name: string;
  email: string;
  college: string;
  year: string;
  department: string;
  /** The plan the student has right now (a paid plan past its end date counts as free). */
  plan: Plan;
  /** The plan that was bought or given, even if it has ended. */
  paidPlan?: Plan;
  /** When the paid plan ends (ms), or null for no end. */
  planExpiresAt?: number | null;
  /** True when a paid plan has ended. */
  planExpired?: boolean;
  demo: boolean;
  createdAt: number;
}

export interface Settings {
  paywall: boolean;
  prices: { basic: number; premium: number };
  /** Switched on or off by the server (demo admin and demo payments are off in production). */
  features?: { demoStudent: boolean; demoAdmin: boolean; demoPayments: boolean; demoAdminPassword?: boolean };
  /** The admin's switch for the Demo student button. */
  demoStudent?: boolean;
  /** False until database update 005 is run. */
  demoSwitchReady?: boolean;
  /** How many months one payment lasts. */
  planMonths?: number;
}

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
  }
}

export async function api<T>(path: string, opts: { method?: string; body?: unknown } = {}): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`/api${path}`, {
      method: opts.method ?? (opts.body ? 'POST' : 'GET'),
      credentials: 'same-origin',
      headers: opts.body !== undefined || (opts.method && opts.method !== 'GET') ? { 'Content-Type': 'application/json' } : undefined,
      body: opts.body !== undefined ? JSON.stringify(opts.body) : opts.method && opts.method !== 'GET' ? '{}' : undefined,
    });
  } catch {
    throw new ApiError('Cannot reach the server. Is it running? (npm run dev starts it)', 0);
  }
  const data = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) throw new ApiError(data.error ?? `Request failed (${res.status})`, res.status);
  return data;
}

export const PLAN_NAME: Record<Plan, string> = { free: 'Free', basic: 'Basic', premium: 'Premium' };
export const fmtDate = (t: number) => new Date(t).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
/** Whole days left until t (0 when past). */
export const daysLeft = (t?: number | null) => (t ? Math.max(0, Math.ceil((t - Date.now()) / 86400e3)) : Infinity);
export const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter((w) => /^[A-Za-z]/.test(w) && !/^(prof|dr|mr|ms|mrs)\.?$/i.test(w))
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('') || '?';
