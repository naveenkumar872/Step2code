import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { CalendarClock, KeyRound, Pencil, Plus, RefreshCw, Search, Trash2, TriangleAlert, UserPlus, X } from 'lucide-react';
import { PageHeader } from '@/components/ui/Card';
import { api, daysLeft, fmtDate, initials, PLAN_NAME, type Plan, type User } from '@/lib/api';

type Student = User & { lastActive: number; summary: Partial<Record<'xp' | 'lessons' | 'problems' | 'logic' | 'debug' | 'streak', number>> };
type Payment = { id: string; plan: Plan; amount: number; from: Plan; paidAt: number; validUntil: number | null };
type Filter = 'all' | 'free' | 'basic' | 'premium' | 'soon' | 'ended';
type Validity = 'keep' | '3' | '6' | '12' | 'custom' | 'none';

const DEPTS = ['CSE', 'IT', 'AI & DS', 'ECE', 'EEE', 'MECH', 'CIVIL', 'Other'];
const ago = (t: number) => {
  if (!t) return 'never';
  const s = (Date.now() - t) / 1000;
  if (s < 60) return 'just now';
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
  return `${Math.floor(s / 86400)} d ago`;
};
const soon = (s: Student) => s.plan !== 'free' && daysLeft(s.planExpiresAt) <= 7;
const makePassword = () => {
  const chars = 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const a = new Uint32Array(10);
  crypto.getRandomValues(a);
  return Array.from(a, (n) => chars[n % chars.length]).join('');
};

function PlanCell({ s }: { s: Student }) {
  if (s.planExpired)
    return (
      <span className="adm-plan">
        <span className="plan-chip free">Free</span>
        <small className="adm-ended">{PLAN_NAME[s.paidPlan ?? 'basic']} ended {fmtDate(s.planExpiresAt!)}</small>
      </span>
    );
  return (
    <span className="adm-plan">
      <span className={`plan-chip ${s.plan}`}>{PLAN_NAME[s.plan]}</span>
      {s.plan !== 'free' && <small className={soon(s) ? 'adm-soon' : ''}>{s.planExpiresAt ? `until ${fmtDate(s.planExpiresAt)}` : 'no end date'}</small>}
    </span>
  );
}

// ---------------------------------------------------------------------------
// add / edit panel
// ---------------------------------------------------------------------------

function StudentPanel({ student, onClose, onSaved }: { student: Student | null; onClose: () => void; onSaved: (s: Student, created: boolean) => void }) {
  const editing = !!student;
  const [f, setF] = useState({
    name: student?.name ?? '',
    email: student?.email ?? '',
    college: student?.college ?? '',
    department: student?.department || 'CSE',
    year: student?.year || '1',
    password: editing ? '' : makePassword(),
  });
  const startPlan: Plan = student ? (student.planExpired ? 'free' : student.plan) : 'free';
  const [plan, setPlan] = useState<Plan>(startPlan);
  const [validity, setValidity] = useState<Validity>(editing && startPlan !== 'free' ? 'keep' : '3');
  const [custom, setCustom] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [payments, setPayments] = useState<Payment[] | null>(null);
  const [pw, setPw] = useState('');
  const [pwMsg, setPwMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const set = (k: keyof typeof f) => (v: string) => setF((x) => ({ ...x, [k]: v }));

  useEffect(() => {
    if (student) api<{ payments: Payment[] }>(`/admin/students/${student.id}`).then((d) => setPayments(d.payments)).catch(() => setPayments([]));
  }, [student]);
  // a different plan than before: "keep end date" no longer makes sense
  useEffect(() => {
    if (plan !== startPlan && validity === 'keep') setValidity('3');
  }, [plan]); // eslint-disable-line react-hooks/exhaustive-deps

  const planBody = () => {
    if (plan === 'free') return { plan };
    if (validity === 'none') return { plan, noExpiry: true };
    if (validity === 'custom') {
      const t = custom ? new Date(`${custom}T23:59:59`).getTime() : NaN;
      if (!(t > Date.now())) throw new Error('Pick an end date in the future.');
      return { plan, planExpiresAt: t };
    }
    if (validity === 'keep') return { plan };
    return { plan, months: Number(validity) };
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setErr('');
    setBusy(true);
    try {
      const pb = planBody();
      if (editing) {
        const fields = { name: f.name, email: f.email, college: f.college, department: f.department, year: f.year };
        const planChanged = plan !== startPlan || validity !== 'keep';
        const r = await api<{ student: Student }>(`/admin/students/${student.id}`, { method: 'PUT', body: { ...fields, ...(planChanged ? pb : {}) } });
        onSaved({ ...student, ...r.student }, false);
      } else {
        const r = await api<{ student: Student }>('/admin/students', { body: { ...f, ...pb } });
        onSaved(r.student, true);
      }
    } catch (e2) {
      setErr((e2 as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const resetPw = async () => {
    setPwMsg(null);
    try {
      await api(`/admin/students/${student!.id}/password`, { body: { password: pw } });
      setPwMsg({ ok: true, text: `Password changed. Give the new password to ${student!.name.split(' ')[0]}.` });
    } catch (e2) {
      setPwMsg({ ok: false, text: (e2 as Error).message });
    }
  };

  const preview = (() => {
    if (plan === 'free') return 'Free: only the first item of every section.';
    if (validity === 'none') return `${PLAN_NAME[plan]} with no end date (for example a scholarship).`;
    if (validity === 'keep') return student?.planExpiresAt ? `${PLAN_NAME[plan]} until ${fmtDate(student.planExpiresAt)} (unchanged).` : `${PLAN_NAME[plan]} with no end date (unchanged).`;
    if (validity === 'custom') return custom ? `${PLAN_NAME[plan]} until ${fmtDate(new Date(`${custom}T12:00:00`).getTime())}.` : 'Pick a date.';
    const d = new Date();
    d.setMonth(d.getMonth() + Number(validity));
    return `${PLAN_NAME[plan]} until about ${fmtDate(d.getTime())}.`;
  })();

  return (
    <div className="adm-drawer-wrap" role="dialog" aria-modal="true" aria-label={editing ? 'Edit student' : 'Add student'}>
      <div className="adm-drawer-scrim" onClick={onClose} />
      <form className="adm-drawer anim-fade-up" onSubmit={submit}>
        <div className="adm-drawer-head">
          <div>
            <h2>{editing ? 'Edit student' : 'Add a student'}</h2>
            <p className="muted text-sm">{editing ? `Created ${fmtDate(student.createdAt)} · last active ${ago(student.lastActive)}` : 'The student can log in right away with this email and password.'}</p>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close">
            <X />
          </button>
        </div>

        <div className="adm-drawer-body">
          <fieldset>
            <legend>Details</legend>
            <label className="field">
              Full name
              <input className="input" value={f.name} onChange={(e) => set('name')(e.target.value)} required />
            </label>
            <label className="field">
              Email
              <input className="input" type="email" value={f.email} onChange={(e) => set('email')(e.target.value)} required disabled={student?.demo} />
            </label>
            <label className="field">
              College
              <input className="input" value={f.college} onChange={(e) => set('college')(e.target.value)} />
            </label>
            <div className="auth-two">
              <label className="field">
                Department
                <select className="input" value={f.department} onChange={(e) => set('department')(e.target.value)}>
                  {DEPTS.map((d) => (
                    <option key={d}>{d}</option>
                  ))}
                </select>
              </label>
              <label className="field">
                Year
                <select className="input" value={f.year} onChange={(e) => set('year')(e.target.value)}>
                  {['1', '2', '3', '4'].map((y) => (
                    <option key={y} value={y}>
                      Year {y}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </fieldset>

          <fieldset>
            <legend>Plan</legend>
            <div className="adm-plan-pick" role="radiogroup" aria-label="Plan">
              {(['free', 'basic', 'premium'] as Plan[]).map((p) => (
                <button type="button" key={p} role="radio" aria-checked={plan === p} className={`adm-plan-opt ${p} ${plan === p ? 'on' : ''}`} onClick={() => setPlan(p)}>
                  {PLAN_NAME[p]}
                </button>
              ))}
            </div>
            {plan !== 'free' && (
              <label className="field">
                Valid for
                <select className="input" value={validity} onChange={(e) => setValidity(e.target.value as Validity)}>
                  {editing && plan === startPlan && <option value="keep">Keep the current end date</option>}
                  <option value="3">3 months from today</option>
                  <option value="6">6 months from today</option>
                  <option value="12">12 months from today</option>
                  <option value="custom">Until a date I choose</option>
                  <option value="none">No end date (scholarship)</option>
                </select>
              </label>
            )}
            {plan !== 'free' && validity === 'custom' && (
              <label className="field">
                End date
                <input className="input" type="date" value={custom} min={new Date(Date.now() + 86400e3).toISOString().slice(0, 10)} onChange={(e) => setCustom(e.target.value)} required />
              </label>
            )}
            <div className="adm-preview">
              <CalendarClock /> {preview}
            </div>
          </fieldset>

          {!editing ? (
            <fieldset>
              <legend>Password</legend>
              <label className="field">
                First password (share it with the student)
                <span className="adm-pw">
                  <input className="input" value={f.password} onChange={(e) => set('password')(e.target.value)} minLength={8} required />
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => set('password')(makePassword())} title="Make a new random password">
                    <RefreshCw /> New
                  </button>
                </span>
              </label>
            </fieldset>
          ) : (
            <>
              <fieldset>
                <legend>Reset password</legend>
                {student.demo ? (
                  <p className="muted text-sm">The demo account password cannot be changed.</p>
                ) : (
                  <>
                    <span className="adm-pw">
                      <input className="input" placeholder="New password (8+ characters)" value={pw} onChange={(e) => setPw(e.target.value)} />
                      <button type="button" className="btn btn-ghost btn-sm" onClick={() => setPw(makePassword())}>
                        <RefreshCw /> New
                      </button>
                      <button type="button" className="btn btn-secondary btn-sm" disabled={pw.length < 8} onClick={() => void resetPw()}>
                        <KeyRound /> Set
                      </button>
                    </span>
                    {pwMsg && <small className={pwMsg.ok ? 'adm-ok' : 'adm-bad'}>{pwMsg.text}</small>}
                  </>
                )}
              </fieldset>
              <fieldset>
                <legend>Payments</legend>
                {payments === null ? (
                  <p className="muted text-sm">Loading…</p>
                ) : payments.length === 0 ? (
                  <p className="muted text-sm">No payments yet.</p>
                ) : (
                  <div className="adm-paylist">
                    {payments.map((p) => (
                      <div key={p.id}>
                        <span>
                          <b>{PLAN_NAME[p.plan]}</b> <small>{fmtDate(p.paidAt)}</small>
                        </span>
                        <span className="muted text-sm">{p.validUntil ? `valid until ${fmtDate(p.validUntil)}` : ''}</span>
                        <b className="adm-amt">₹{p.amount}</b>
                      </div>
                    ))}
                  </div>
                )}
              </fieldset>
            </>
          )}
          {err && (
            <div className="auth-error" role="alert">
              {err}
            </div>
          )}
        </div>

        <div className="adm-drawer-foot">
          <button type="button" className="btn btn-ghost" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary" disabled={busy}>
            {busy ? 'Saving…' : editing ? 'Save changes' : 'Add student'}
          </button>
        </div>
      </form>
    </div>
  );
}

// ---------------------------------------------------------------------------
// delete confirmation
// ---------------------------------------------------------------------------

function DeleteDialog({ s, onClose, onDeleted }: { s: Student; onClose: () => void; onDeleted: () => void }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const del = async () => {
    setBusy(true);
    setErr('');
    try {
      await api(`/admin/students/${s.id}`, { method: 'DELETE' });
      onDeleted();
    } catch (e) {
      setErr((e as Error).message);
      setBusy(false);
    }
  };
  return (
    <div className="adm-drawer-wrap center" role="alertdialog" aria-modal="true" aria-label="Delete student">
      <div className="adm-drawer-scrim" onClick={onClose} />
      <div className="adm-dialog anim-pop">
        <span className="adm-dialog-icon">
          <TriangleAlert />
        </span>
        <h2>Delete {s.name}?</h2>
        <p>
          This permanently removes <b>{s.email}</b>: the account, all saved progress ({s.summary.xp ?? 0} XP) and the payment history. <b>It cannot be undone.</b>
        </p>
        {err && <div className="auth-error">{err}</div>}
        <div className="row" style={{ gap: 8, justifyContent: 'flex-end' }}>
          <button className="btn btn-ghost" onClick={onClose} autoFocus>
            Cancel
          </button>
          <button className="btn btn-danger" onClick={() => void del()} disabled={busy}>
            <Trash2 /> {busy ? 'Deleting…' : 'Delete permanently'}
          </button>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// the page
// ---------------------------------------------------------------------------

export function AdminStudents() {
  const [list, setList] = useState<Student[] | null>(null);
  const [err, setErr] = useState('');
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const [panel, setPanel] = useState<{ student: Student | null } | null>(null);
  const [deleting, setDeleting] = useState<Student | null>(null);
  const [toast, setToast] = useState('');

  const load = () =>
    api<{ students: Student[] }>('/admin/students')
      .then((d) => setList(d.students))
      .catch((e: Error) => setErr(e.message));
  useEffect(() => {
    void load();
  }, []);
  const flash = (t: string) => {
    setToast(t);
    window.setTimeout(() => setToast(''), 3000);
  };

  const counts = useMemo(() => {
    const l = list ?? [];
    return { all: l.length, free: l.filter((s) => s.plan === 'free').length, basic: l.filter((s) => s.plan === 'basic').length, premium: l.filter((s) => s.plan === 'premium').length, soon: l.filter(soon).length, ended: l.filter((s) => s.planExpired).length };
  }, [list]);
  const rows = useMemo(
    () =>
      (list ?? [])
        .filter((s) => (filter === 'all' ? true : filter === 'soon' ? soon(s) : filter === 'ended' ? s.planExpired : s.plan === filter))
        .filter((s) => `${s.name} ${s.email} ${s.college} ${s.department}`.toLowerCase().includes(q.toLowerCase()))
        .sort((a, b) => (b.lastActive ?? 0) - (a.lastActive ?? 0)),
    [list, q, filter],
  );

  if (err) return <div className="auth-error">{err}</div>;
  const FILTERS: [Filter, string][] = [
    ['all', 'All'],
    ['free', 'Free'],
    ['basic', 'Basic'],
    ['premium', 'Premium'],
    ['soon', 'Ending in 7 days'],
    ['ended', 'Ended'],
  ];
  return (
    <div className="stack">
      <PageHeader
        crumbs={['Admin', 'Students']}
        title="Students"
        description="Add, edit or remove students, give or renew plans, and reset passwords."
        actions={
          <button className="btn btn-primary" onClick={() => setPanel({ student: null })}>
            <UserPlus /> Add student
          </button>
        }
      />
      <div className="adm-filters">
        <label className="adm-search">
          <Search />
          <input placeholder="Search name, email, college" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search students" />
        </label>
        {FILTERS.map(([k, t]) => (
          <button key={k} className={`gym-choice ${filter === k ? 'right' : ''} ${k === 'soon' && counts.soon ? 'adm-f-soon' : ''} ${k === 'ended' && counts.ended ? 'adm-f-ended' : ''}`} onClick={() => setFilter(k)}>
            {t} ({counts[k]})
          </button>
        ))}
      </div>
      {!list ? (
        <div className="gate-loading" style={{ minHeight: 200 }}>
          <span className="gate-spinner" />
        </div>
      ) : (
        <div className="we-tests-wrap card" style={{ padding: 0 }}>
          <table className="pg-table adm-table">
            <thead>
              <tr>
                <th>Student</th>
                <th>Class</th>
                <th>Plan</th>
                <th>XP</th>
                <th>Lessons</th>
                <th>Problems</th>
                <th>Last active</th>
                <th aria-label="Actions" />
              </tr>
            </thead>
            <tbody>
              {rows.map((s) => (
                <tr key={s.id}>
                  <td>
                    <div className="adm-who">
                      <span className="avatar sm">{initials(s.name)}</span>
                      <span>
                        <b>
                          {s.name} {s.demo && <span className="badge">demo</span>}
                        </b>
                        <small>{s.email}</small>
                      </span>
                    </div>
                  </td>
                  <td>
                    <small>{[s.department, s.year && `Y${s.year}`].filter(Boolean).join(' · ') || '–'}</small>
                    <small className="muted" style={{ display: 'block' }}>
                      {s.college}
                    </small>
                  </td>
                  <td>
                    <PlanCell s={s} />
                  </td>
                  <td className="tabular">{s.summary.xp ?? 0}</td>
                  <td className="tabular">{s.summary.lessons ?? 0}</td>
                  <td className="tabular">{s.summary.problems ?? 0}</td>
                  <td>
                    <small>{ago(s.lastActive)}</small>
                  </td>
                  <td>
                    <div className="adm-actions">
                      <button className="icon-btn" title="Edit" aria-label={`Edit ${s.name}`} onClick={() => setPanel({ student: s })}>
                        <Pencil />
                      </button>
                      <button className="icon-btn danger" title={s.demo ? 'The demo account cannot be deleted' : 'Delete'} aria-label={`Delete ${s.name}`} disabled={s.demo} onClick={() => setDeleting(s)}>
                        <Trash2 />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {rows.length === 0 && (
                <tr>
                  <td colSpan={8} className="muted" style={{ textAlign: 'center', padding: 28 }}>
                    {list.length === 0 ? (
                      <>
                        No students yet.{' '}
                        <button className="btn btn-ghost btn-sm" onClick={() => setPanel({ student: null })}>
                          <Plus /> Add the first one
                        </button>
                      </>
                    ) : (
                      'No students match.'
                    )}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {panel && (
        <StudentPanel
          key={panel.student?.id ?? 'new'}
          student={panel.student}
          onClose={() => setPanel(null)}
          onSaved={(s, created) => {
            setPanel(null);
            setList((l) => (created ? [{ ...s, lastActive: 0, summary: {} }, ...(l ?? [])] : (l ?? []).map((x) => (x.id === s.id ? { ...x, ...s } : x))));
            flash(created ? `${s.name} was added.` : `${s.name} was updated.`);
          }}
        />
      )}
      {deleting && (
        <DeleteDialog
          s={deleting}
          onClose={() => setDeleting(null)}
          onDeleted={() => {
            setList((l) => (l ?? []).filter((x) => x.id !== deleting.id));
            flash(`${deleting.name} was deleted.`);
            setDeleting(null);
          }}
        />
      )}
      {toast && (
        <div className="adm-toast anim-fade-up" role="status">
          {toast}
        </div>
      )}
    </div>
  );
}
