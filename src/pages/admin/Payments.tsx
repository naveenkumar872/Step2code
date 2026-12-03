import { useEffect, useState, type FormEvent } from 'react';
import { AlertTriangle, Check, CheckCircle2, Clock3, Hourglass, RefreshCw, Save, Wallet, X } from 'lucide-react';
import { PageHeader } from '@/components/ui/Card';
import { api, fmtDate, initials, PLAN_NAME, type Plan } from '@/lib/api';

interface Row {
  id: string;
  plan: Plan;
  amount: number;
  from: Plan;
  status: 'pending' | 'paid' | 'rejected' | 'failed';
  method: string | null;
  utr: string | null;
  note: string | null;
  createdAt: number;
  paidAt: number;
  decidedBy: string | null;
  decidedAt: number | null;
  validUntil: number | null;
  expectedNow: number | null;
  student: { name: string; email: string; college: string; plan: Plan; planExpiresAt: number | null } | null;
}
interface Data {
  upiReady: boolean;
  upi: { id: string; name: string };
  payments: Row[];
}

const when = (t: number) => new Date(t).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
const ago = (t: number) => {
  const s = (Date.now() - t) / 1000;
  if (s < 60) return 'just now';
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
  return `${Math.floor(s / 86400)} d ago`;
};
const REASONS = ['Payment not found in our account', 'Amount paid is less than the price', 'UTR number is wrong', 'Paid to a different UPI ID'];
const TABS: [string, string][] = [
  ['pending', 'Waiting'],
  ['paid', 'Approved'],
  ['rejected', 'Rejected'],
  ['', 'All'],
];

/** Tell the sidebar badge to update right away. */
export const announcePaymentsChanged = () => window.dispatchEvent(new Event('s2c-payments'));

function UpiSettings({ upi, ready, onSaved }: { upi: { id: string; name: string }; ready: boolean; onSaved: () => void }) {
  const [id, setId] = useState(upi.id);
  const [name, setName] = useState(upi.name);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [open, setOpen] = useState(!upi.id);
  useEffect(() => {
    setId(upi.id);
    setName(upi.name);
  }, [upi.id, upi.name]);
  const save = async (e: FormEvent) => {
    e.preventDefault();
    setMsg(null);
    try {
      await api('/admin/settings', { method: 'PUT', body: { upi: { id: id.trim(), name: name.trim() } } });
      setMsg({ ok: true, text: id.trim() ? 'Saved. Students now see your QR code at checkout.' : 'UPI turned off. Students see "ask your admin" at checkout.' });
      onSaved();
    } catch (e2) {
      setMsg({ ok: false, text: (e2 as Error).message });
    }
  };
  if (!ready)
    return (
      <div className="ops-note warn">
        <AlertTriangle />
        <div>
          <b>One database step is needed first.</b>
          <p className="text-sm">Open Supabase → SQL Editor, paste the file server/supabase/004_upi_requests.sql, press Run, then restart the server.</p>
        </div>
      </div>
    );
  return (
    <section className={`card pay-upi ${upi.id ? '' : 'empty'}`}>
      <div className="pay-upi-head">
        <span className="adm-stat-icon blue">
          <Wallet />
        </span>
        <div>
          <b>Where students pay</b>
          <p className="muted text-sm">{upi.id ? <>UPI ID <span className="mono">{upi.id}</span> · name shown "{upi.name || 'Step2Code'}"</> : 'Add your UPI ID so students can pay by scanning a QR code.'}</p>
        </div>
        <button className="btn btn-ghost btn-sm" onClick={() => setOpen((o) => !o)}>
          {open ? 'Close' : upi.id ? 'Change' : 'Add UPI ID'}
        </button>
      </div>
      {open && (
        <form className="pay-upi-form" onSubmit={save}>
          <label className="field">
            UPI ID
            <input className="input mono" value={id} onChange={(e) => setId(e.target.value)} placeholder="yourname@okaxis" autoComplete="off" />
          </label>
          <label className="field">
            Name students see
            <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Step2Code" maxLength={50} />
          </label>
          <button className="btn btn-primary" type="submit">
            <Save /> Save
          </button>
        </form>
      )}
      {msg && <div className={msg.ok ? 'adm-ok' : 'auth-error'}>{msg.text}</div>}
    </section>
  );
}

function RequestRow({ r, onDone }: { r: Row; onDone: (text: string) => void }) {
  const [rejecting, setRejecting] = useState(false);
  const [reason, setReason] = useState(REASONS[0]);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const act = async (kind: 'approve' | 'reject') => {
    setBusy(true);
    setErr('');
    try {
      await api(`/admin/payments/${r.id}/${kind}`, { body: kind === 'reject' ? { reason } : {} });
      announcePaymentsChanged();
      onDone(kind === 'approve' ? `Approved: ${r.student?.name ?? 'student'} now has ${PLAN_NAME[r.plan]}.` : `Rejected ${r.student?.name ?? 'the request'}. They see your reason.`);
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  const changed = r.status === 'pending' && r.expectedNow != null && r.expectedNow !== r.amount;
  const kind = r.from !== 'free' && r.from !== r.plan ? `upgrade from ${PLAN_NAME[r.from]}` : r.from === r.plan ? 'renewal' : '';
  return (
    <>
      <tr className={`pay-row ${r.status}`}>
        <td>
          <div className="pay-who-cell">
            <span className="avatar sm">{initials(r.student?.name ?? '?')}</span>
            <span>
              <b>{r.student?.name ?? 'Deleted student'}</b>
              <small>{r.student?.email ?? ''}</small>
            </span>
          </div>
        </td>
        <td>
          <b className="tabular">₹{r.amount}</b>
          <small>
            {PLAN_NAME[r.plan]}
            {kind ? ` · ${kind}` : ''}
          </small>
          {changed && (
            <small className="pay-warn-text">
              <AlertTriangle /> price now ₹{r.expectedNow}
            </small>
          )}
        </td>
        <td>
          <span className="mono pay-utr-cell">{r.utr ?? (r.method === 'demo' ? 'demo payment' : '–')}</span>
        </td>
        <td title={when(r.createdAt)}>
          {ago(r.createdAt)}
          <small>{when(r.createdAt)}</small>
        </td>
        <td>
          <span className={`ops-pill ${r.status === 'pending' ? 'amber' : r.status === 'paid' ? 'green' : 'red'}`}>
            {r.status === 'pending' ? 'Waiting' : r.status === 'paid' ? 'Approved' : r.status === 'rejected' ? 'Rejected' : 'Cancelled'}
          </span>
        </td>
        <td className="pay-act-cell">
          {r.status === 'pending' ? (
            !rejecting && (
              <div className="row" style={{ gap: 6, flexWrap: 'nowrap' }}>
                <button className="btn btn-primary btn-sm" disabled={busy} onClick={() => void act('approve')} title="Only after you see this UTR and amount in your bank or UPI app">
                  <Check /> Approve
                </button>
                <button className="btn btn-ghost btn-sm" disabled={busy} onClick={() => setRejecting(true)}>
                  <X /> Reject
                </button>
              </div>
            )
          ) : r.status === 'paid' ? (
            <small className="pay-result">
              <CheckCircle2 /> {r.decidedAt ? when(r.decidedAt) : when(r.paidAt)}
              {r.decidedBy ? ` by ${r.decidedBy}` : ''}
              {r.validUntil ? ` · until ${fmtDate(r.validUntil)}` : ''}
            </small>
          ) : (
            <small className="pay-result">
              <X /> {r.note ?? 'Rejected'}
              {r.decidedAt ? ` · ${when(r.decidedAt)}` : ''}
              {r.decidedBy && r.status === 'rejected' ? ` by ${r.decidedBy}` : ''}
            </small>
          )}
        </td>
      </tr>
      {(rejecting || err) && (
        <tr className="pay-sub">
          <td colSpan={6}>
            {rejecting && (
              <div className="pay-reject-row">
                <label className="field">
                  Why are you rejecting it? (the student sees this)
                  <select className="input" value={reason} onChange={(e) => setReason(e.target.value)}>
                    {REASONS.map((x) => (
                      <option key={x}>{x}</option>
                    ))}
                  </select>
                </label>
                <button className="btn btn-sm cpg-del-yes" disabled={busy} onClick={() => void act('reject')}>
                  <X /> Reject
                </button>
                <button className="btn btn-sm btn-ghost" onClick={() => setRejecting(false)}>
                  Back
                </button>
              </div>
            )}
            {err && <div className="auth-error">{err}</div>}
          </td>
        </tr>
      )}
    </>
  );
}

export function AdminPayments() {
  const [tab, setTab] = useState('pending');
  const [data, setData] = useState<Data | null>(null);
  const [err, setErr] = useState('');
  const [msg, setMsg] = useState('');
  const load = () =>
    api<Data>(`/admin/payments${tab ? `?status=${tab}` : ''}`)
      .then((d) => {
        setData(d);
        setErr('');
      })
      .catch((e: Error) => setErr(e.message));
  useEffect(() => {
    setData(null);
    void load();
    const t = setInterval(() => void load(), 30000);
    return () => clearInterval(t);
  }, [tab]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!msg) return;
    const t = setTimeout(() => setMsg(''), 4000);
    return () => clearTimeout(t);
  }, [msg]);

  const waiting = tab === 'pending' ? (data?.payments.length ?? 0) : null;
  return (
    <div className="stack">
      <PageHeader
        crumbs={['Admin', 'Payment requests']}
        title="Payment requests"
        description="Students pay you by UPI and send the 12-digit UTR. Find that UTR in your bank or UPI app, check the amount, then approve. The plan unlocks at once."
        actions={
          <button className="btn btn-secondary" onClick={() => void load()}>
            <RefreshCw /> Refresh
          </button>
        }
      />
      {data && <UpiSettings upi={data.upi} ready={data.upiReady} onSaved={() => void load()} />}

      <div className="pay-how">
        <span>
          <Hourglass /> A student pays and sends the UTR
        </span>
        <span>
          <Clock3 /> You find the same UTR and amount in your bank app
        </span>
        <span>
          <CheckCircle2 /> Approve: the plan unlocks for 3 months
        </span>
      </div>

      <div className="adm-filters">
        {TABS.map(([k, t]) => (
          <button key={k} className={`gym-choice ${tab === k ? 'right' : ''}`} onClick={() => setTab(k)}>
            {t}
            {k === 'pending' && waiting != null ? ` (${waiting})` : ''}
          </button>
        ))}
      </div>
      {msg && (
        <div className="adm-msg anim-fade-up" role="status">
          <Check /> {msg}
        </div>
      )}
      {err ? (
        <div className="auth-error">{err}</div>
      ) : !data ? (
        <div className="gate-loading" style={{ minHeight: 200 }}>
          <span className="gate-spinner" />
        </div>
      ) : data.payments.length === 0 ? (
        <div className="mp-empty">{tab === 'pending' ? 'No payment is waiting. New requests appear here, with a red badge in the menu.' : 'Nothing here yet.'}</div>
      ) : (
        <div className="we-tests-wrap card" style={{ padding: 0 }}>
          <table className="pg-table adm-table pay-table">
            <thead>
              <tr>
                <th>Student</th>
                <th>Amount</th>
                <th>UTR to check</th>
                <th>Sent</th>
                <th>Status</th>
                <th>{tab === 'pending' ? 'Action' : 'Result'}</th>
              </tr>
            </thead>
            <tbody>
              {data.payments.map((r) => (
                <RequestRow
                  key={r.id}
                  r={r}
                  onDone={(t) => {
                    setMsg(t);
                    void load();
                  }}
                />
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
