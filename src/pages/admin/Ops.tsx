import { useEffect, useMemo, useState } from 'react';
import { Activity, AlertTriangle, Clock, Cpu, Database, Download, HardDrive, RefreshCw, Search, Server, ShieldAlert } from 'lucide-react';
import { PageHeader } from '@/components/ui/Card';
import { api } from '@/lib/api';

// ---------------------------------------------------------------------------
// shared bits
// ---------------------------------------------------------------------------

interface AuditRow {
  id: number;
  at: number;
  kind: 'audit' | 'error';
  action: string;
  role: string | null;
  email: string | null;
  target: string | null;
  details: Record<string, unknown>;
  ip: string | null;
}

const when = (t: number) => new Date(t).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', second: '2-digit' });
const ago = (t: number) => {
  const s = (Date.now() - t) / 1000;
  if (s < 60) return 'just now';
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
  return `${Math.floor(s / 86400)} d ago`;
};
const bytes = (n: number | null | undefined) => (n == null ? '–' : n < 1048576 ? `${(n / 1024).toFixed(0)} KB` : `${(n / 1048576).toFixed(1)} MB`);
const duration = (sec: number) => {
  const d = Math.floor(sec / 86400);
  const h = Math.floor((sec % 86400) / 3600);
  const m = Math.floor((sec % 3600) / 60);
  return d ? `${d}d ${h}h` : h ? `${h}h ${m}m` : `${m}m ${sec % 60}s`;
};

/** Plain-English names for what happened. */
const ACTION: Record<string, { label: string; tone: 'blue' | 'green' | 'red' | 'amber' | 'purple' }> = {
  'login.ok': { label: 'Logged in', tone: 'green' },
  'login.fail': { label: 'Wrong password', tone: 'amber' },
  'login.demo': { label: 'Demo login', tone: 'blue' },
  register: { label: 'Created account', tone: 'blue' },
  'admin.register_denied': { label: 'Admin sign-up blocked', tone: 'red' },
  'password.reset_request': { label: 'Asked for reset link', tone: 'amber' },
  'password.reset': { label: 'Reset own password', tone: 'purple' },
  'payment.paid': { label: 'Paid for a plan', tone: 'green' },
  'student.create': { label: 'Admin added student', tone: 'purple' },
  'student.update': { label: 'Admin edited student', tone: 'purple' },
  'student.delete': { label: 'Admin deleted student', tone: 'red' },
  'student.password_reset': { label: 'Admin set password', tone: 'purple' },
  'plan.change': { label: 'Admin changed plan', tone: 'purple' },
  'settings.change': { label: 'Settings changed', tone: 'amber' },
  'backup.download': { label: 'Backup downloaded', tone: 'blue' },
  'error.server': { label: 'Server error', tone: 'red' },
  'error.client': { label: 'Browser error', tone: 'red' },
};
const actionOf = (a: string) => ACTION[a] ?? { label: a, tone: 'blue' as const };

function Details({ d }: { d: Record<string, unknown> }) {
  const entries = Object.entries(d ?? {}).filter(([k, v]) => v != null && v !== '' && k !== 'stack');
  if (!entries.length) return <span className="muted">–</span>;
  const show = (v: unknown) => (typeof v === 'object' ? JSON.stringify(v) : String(v));
  return (
    <span className="ops-details">
      {entries.map(([k, v]) => (
        <span key={k}>
          <i>{k}</i> {k.toLowerCase().includes('at') && typeof v === 'number' && v > 1e12 ? new Date(v).toLocaleDateString('en-IN') : show(v)}
        </span>
      ))}
    </span>
  );
}

function MissingTable() {
  return (
    <div className="ops-note">
      <AlertTriangle />
      <div>
        <b>The audit log table is not set up yet.</b>
        <p className="text-sm">Open Supabase → SQL Editor, paste the file server/supabase/003_audit_log.sql, press Run, then restart the server.</p>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// audit log: who did what, when
// ---------------------------------------------------------------------------

const GROUPS: [string, string][] = [
  ['', 'Everything'],
  ['login', 'Logins'],
  ['register', 'Sign-ups'],
  ['password', 'Passwords'],
  ['payment', 'Payments'],
  ['student', 'Student changes'],
  ['plan', 'Plan changes'],
  ['settings', 'Settings'],
];

export function AdminAudit() {
  const [group, setGroup] = useState('');
  const [q, setQ] = useState('');
  const [query, setQuery] = useState('');
  const [data, setData] = useState<{ rows: AuditRow[]; missing?: boolean } | null>(null);
  const [err, setErr] = useState('');
  const load = () => {
    setData(null);
    const p = new URLSearchParams({ kind: 'audit', limit: '300' });
    if (group) p.set('action', group);
    if (query) p.set('q', query);
    api<{ rows: AuditRow[]; missing?: boolean }>(`/admin/audit?${p}`)
      .then((d) => {
        setData(d);
        setErr('');
      })
      .catch((e: Error) => setErr(e.message));
  };
  useEffect(load, [group, query]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const t = setTimeout(() => setQuery(q.trim()), 350);
    return () => clearTimeout(t);
  }, [q]);

  const fails = useMemo(() => (data?.rows ?? []).filter((r) => r.action === 'login.fail' && Date.now() - r.at < 3600e3).length, [data]);

  return (
    <div className="stack">
      <PageHeader
        crumbs={['Admin', 'Audit log']}
        title="Audit log"
        description="Who did what, and when: logins, sign-ups, payments, plan changes and every admin action. Kept for 180 days."
        actions={
          <button className="btn btn-secondary" onClick={load}>
            <RefreshCw /> Refresh
          </button>
        }
      />
      {fails >= 10 && (
        <div className="ops-note warn">
          <ShieldAlert />
          <div>
            <b>{fails} wrong-password attempts in the last hour.</b>
            <p className="text-sm">Someone may be guessing passwords. Look at the email and IP columns below. The server already slows down repeated tries.</p>
          </div>
        </div>
      )}
      <div className="adm-filters">
        <label className="adm-search">
          <Search />
          <input placeholder="Search by email or target" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search the audit log" />
        </label>
        {GROUPS.map(([k, t]) => (
          <button key={k} className={`gym-choice ${group === k ? 'right' : ''}`} onClick={() => setGroup(k)}>
            {t}
          </button>
        ))}
      </div>
      {err ? (
        <div className="auth-error">{err}</div>
      ) : !data ? (
        <div className="gate-loading" style={{ minHeight: 200 }}>
          <span className="gate-spinner" />
        </div>
      ) : data.missing ? (
        <MissingTable />
      ) : data.rows.length === 0 ? (
        <div className="card muted" style={{ textAlign: 'center', padding: 40 }}>
          Nothing recorded yet{group || query ? ' for this filter' : ''}.
        </div>
      ) : (
        <div className="we-tests-wrap card" style={{ padding: 0 }}>
          <table className="pg-table adm-table ops-table">
            <thead>
              <tr>
                <th>When</th>
                <th>What happened</th>
                <th>Who</th>
                <th>Done to</th>
                <th>Details</th>
                <th>IP</th>
              </tr>
            </thead>
            <tbody>
              {data.rows.map((r) => {
                const a = actionOf(r.action);
                return (
                  <tr key={r.id}>
                    <td title={when(r.at)}>
                      <b>{ago(r.at)}</b>
                      <small style={{ display: 'block' }}>{when(r.at)}</small>
                    </td>
                    <td>
                      <span className={`ops-pill ${a.tone}`}>{a.label}</span>
                    </td>
                    <td>
                      <b>{r.email ?? '–'}</b>
                      <small style={{ display: 'block' }}>{r.role ?? ''}</small>
                    </td>
                    <td>
                      <small>{r.target ?? '–'}</small>
                    </td>
                    <td className="ops-wrap">
                      <Details d={r.details} />
                    </td>
                    <td>
                      <small>{r.ip ?? '–'}</small>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      {data && !data.missing && data.rows.length >= 300 && <p className="muted text-sm">Showing the newest 300. Use search or a filter to find older entries.</p>}
    </div>
  );
}

// ---------------------------------------------------------------------------
// system: is everything healthy?
// ---------------------------------------------------------------------------

interface SystemInfo {
  server: { startedAt: number; uptimeSec: number; node: string; memoryMB: number; heapMB: number; requestsLastHour: number; perMinute: number[]; status: Record<string, number>; avgApiMs: number; protectedFiles: number; production: boolean };
  storage: string;
  db: { ok: boolean; error?: string; latencyMs?: number; rows?: Record<string, number | null>; dbBytes?: number | null; dbLimitBytes?: number | null };
  features: Record<string, boolean>;
  errors: { at: number; source: string; message: string; url?: string; path?: string; email?: string }[];
}

const ROW_NAMES: Record<string, string> = { profiles: 'Accounts', payments: 'Payments', progress: 'Saved progress', audit_log: 'Audit + error log' };

export function AdminSystem() {
  const [s, setS] = useState<SystemInfo | null>(null);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [errRows, setErrRows] = useState<AuditRow[] | null>(null);
  const load = () => {
    api<SystemInfo>('/admin/system')
      .then((d) => {
        setS(d);
        setErr('');
      })
      .catch((e: Error) => setErr(e.message));
    api<{ rows: AuditRow[] }>('/admin/audit?kind=error&limit=50')
      .then((d) => setErrRows(d.rows))
      .catch(() => setErrRows([]));
  };
  useEffect(() => {
    load();
    const t = setInterval(load, 30_000);
    return () => clearInterval(t);
  }, []);

  const backup = async () => {
    setBusy(true);
    setMsg('');
    try {
      const r = await fetch('/api/admin/backup', { credentials: 'same-origin' });
      if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error ?? `Backup failed (${r.status})`);
      const blob = await r.blob();
      const name = /filename="([^"]+)"/.exec(r.headers.get('content-disposition') ?? '')?.[1] ?? 'step2code-backup.json';
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = name;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
      setMsg(`Saved ${name} (${bytes(blob.size)}). Keep it somewhere safe, such as Google Drive. It contains student emails.`);
    } catch (e) {
      setMsg((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  if (err) return <div className="auth-error">{err}</div>;
  if (!s) return <div className="gate-loading">Loading system status…</div>;
  const sv = s.server;
  const max = Math.max(1, ...sv.perMinute);
  const total = Object.values(sv.status).reduce((a, b) => a + b, 0);
  const pct = s.db.dbBytes && s.db.dbLimitBytes ? Math.min(100, (s.db.dbBytes / s.db.dbLimitBytes) * 100) : null;
  // the saved error log survives restarts; fall back to the in-memory list when the table is missing
  const errors = errRows && errRows.length ? errRows.map((r) => ({ at: r.at, source: r.action.replace('error.', ''), message: String(r.details?.message ?? ''), where: r.target ?? '', who: r.email ?? '' })) : s.errors.map((e) => ({ at: e.at, source: e.source, message: e.message, where: e.url ?? e.path ?? '', who: e.email ?? '' }));
  const errors24 = errors.filter((e) => Date.now() - e.at < 86400e3).length;
  const healthy = s.db.ok && errors24 < 20;

  return (
    <div className="stack">
      <PageHeader
        crumbs={['Admin', 'System']}
        title="System health"
        description="Is the website running well? Updates every 30 seconds."
        actions={
          <>
            <button className="btn btn-secondary" onClick={load}>
              <RefreshCw /> Refresh
            </button>
            <button className="btn btn-primary" onClick={() => void backup()} disabled={busy}>
              <Download /> {busy ? 'Preparing…' : 'Download backup'}
            </button>
          </>
        }
      />
      {msg && <div className="ops-note">{msg}</div>}

      <div className={`ops-banner ${healthy ? 'ok' : 'bad'}`}>
        <span className="ops-dot" />
        <div>
          <b>{healthy ? 'All systems working' : !s.db.ok ? 'The database is not answering' : 'Many errors in the last 24 hours'}</b>
          <p className="text-sm">
            {s.storage === 'Supabase' ? 'Supabase database' : 'Local JSON file'} · {sv.production ? 'production mode' : 'development mode'} · Node {sv.node}
          </p>
        </div>
      </div>

      <div className="adm-stats">
        <div className="adm-stat">
          <span className="adm-stat-icon green">
            <Clock />
          </span>
          <small>Running for</small>
          <b>{duration(sv.uptimeSec)}</b>
          <span className="muted text-xs">since {when(sv.startedAt)}</span>
        </div>
        <div className="adm-stat">
          <span className="adm-stat-icon blue">
            <Activity />
          </span>
          <small>Requests (last hour)</small>
          <b>{sv.requestsLastHour}</b>
          <span className="muted text-xs">API answers in {sv.avgApiMs} ms on average</span>
        </div>
        <div className="adm-stat">
          <span className="adm-stat-icon purple">
            <Cpu />
          </span>
          <small>Server memory</small>
          <b>{sv.memoryMB} MB</b>
          <span className="muted text-xs">Render free gives 512 MB</span>
        </div>
        <div className="adm-stat">
          <span className={`adm-stat-icon ${errors24 ? 'red' : 'green'}`}>
            <AlertTriangle />
          </span>
          <small>Errors (24 hours)</small>
          <b>{errors24}</b>
          <span className="muted text-xs">server + students' browsers</span>
        </div>
      </div>

      <div className="ops-grid">
        <section className="card stack-sm">
          <h3 className="ops-h">
            <Server /> Traffic, last 60 minutes
          </h3>
          <div className="ops-bars" aria-label="Requests per minute">
            {sv.perMinute.map((n, i) => (
              <span key={i} style={{ height: `${(n / max) * 100}%` }} title={`${60 - i} min ago: ${n} requests`} />
            ))}
          </div>
          <div className="ops-legend">
            <span>60 min ago</span>
            <span>now</span>
          </div>
          <div className="ops-status">
            {Object.entries(sv.status).map(([k, n]) => (
              <span key={k} className={`ops-pill ${k === '5xx' ? 'red' : k === '4xx' ? 'amber' : 'green'}`}>
                {k}: {n}
                {total ? ` (${Math.round((n / total) * 100)}%)` : ''}
              </span>
            ))}
          </div>
          <p className="muted text-xs">2xx = OK, 4xx = refused (wrong password, locked content), 5xx = server error. Counts reset when the server restarts.</p>
        </section>

        <section className="card stack-sm">
          <h3 className="ops-h">
            <Database /> Database
          </h3>
          {!s.db.ok ? (
            <div className="auth-error">{s.db.error ?? 'Not reachable'}</div>
          ) : (
            <>
              <p className="text-sm">
                Answers in <b>{s.db.latencyMs} ms</b>
              </p>
              {pct != null ? (
                <div className="stack-sm" style={{ gap: 6 }}>
                  <div className="ops-meter">
                    <span style={{ width: `${Math.max(pct, 1)}%` }} className={pct > 80 ? 'red' : pct > 60 ? 'amber' : ''} />
                  </div>
                  <small className="muted">
                    <HardDrive size={13} /> {bytes(s.db.dbBytes)} of {bytes(s.db.dbLimitBytes)} used ({pct.toFixed(1)}%, Supabase free plan)
                  </small>
                </div>
              ) : (
                <small className="muted">
                  <HardDrive size={13} /> Size: {bytes(s.db.dbBytes)}
                  {s.storage === 'Supabase' && ' (run 003_audit_log.sql to see the size)'}
                </small>
              )}
              <table className="ops-rows">
                <tbody>
                  {Object.entries(s.db.rows ?? {}).map(([k, n]) => (
                    <tr key={k}>
                      <td>{ROW_NAMES[k] ?? k}</td>
                      <td>{n == null ? '–' : n.toLocaleString('en-IN')}</td>
                    </tr>
                  ))}
                  <tr>
                    <td>Protected paid files</td>
                    <td>{sv.protectedFiles}</td>
                  </tr>
                </tbody>
              </table>
            </>
          )}
        </section>
      </div>

      <section className="card stack-sm">
        <h3 className="ops-h">
          <AlertTriangle /> Recent errors
        </h3>
        {errors.length === 0 ? (
          <p className="muted text-sm">No errors. 🎉</p>
        ) : (
          <div className="ops-errors">
            {errors.slice(0, 30).map((e, i) => (
              <div key={i} className="ops-err">
                <span className={`ops-pill ${e.source === 'client' ? 'amber' : 'red'}`}>{e.source === 'client' ? 'Browser' : 'Server'}</span>
                <div>
                  <code>{e.message || '(no message)'}</code>
                  <small className="muted">
                    {ago(e.at)}
                    {e.where && ` · ${e.where}`}
                    {e.who && ` · ${e.who}`}
                  </small>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="card stack-sm">
        <h3 className="ops-h">
          <Download /> About backups
        </h3>
        <p className="text-sm">
          <b>Download backup</b> saves every account, payment, progress record, setting and log entry as one JSON file. Passwords are not in it (they stay safely inside Supabase). Download one every week and before any big change, and keep it in a private place.
        </p>
      </section>
    </div>
  );
}
