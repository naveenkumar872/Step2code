import { useEffect, useMemo, useState, type FormEvent } from 'react';
import qrcode from 'qrcode-generator';
import { CheckCircle2, CircleAlert, Clock3, Copy, Hourglass, Smartphone, XCircle } from 'lucide-react';
import { api, fmtDate, PLAN_NAME, type Plan } from '@/lib/api';

export interface PayRequest {
  id: string;
  plan: Plan;
  amount: number;
  status: 'pending' | 'paid' | 'rejected' | 'failed';
  utr: string | null;
  note: string | null;
  createdAt: number;
  decidedAt: number | null;
  validUntil: number | null;
}

/** A QR code drawn as SVG (always dark on white, so every UPI app can scan it in both themes). */
function QR({ text, size = 196 }: { text: string; size?: number }) {
  const { n, d } = useMemo(() => {
    const q = qrcode(0, 'M');
    q.addData(text);
    q.make();
    const count = q.getModuleCount();
    let path = '';
    for (let r = 0; r < count; r++) for (let c = 0; c < count; c++) if (q.isDark(r, c)) path += `M${c + 4},${r + 4}h1v1h-1z`;
    return { n: count + 8, d: path };
  }, [text]);
  return (
    <svg className="upi-qr" width={size} height={size} viewBox={`0 0 ${n} ${n}`} role="img" aria-label="UPI QR code: scan it with any UPI app" shapeRendering="crispEdges">
      <rect width={n} height={n} fill="#fff" />
      <path d={d} fill="#101828" />
    </svg>
  );
}

const ago = (t: number) => {
  const s = (Date.now() - t) / 1000;
  if (s < 60) return 'just now';
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
  return fmtDate(t);
};

/**
 * Pay by UPI, then the admin approves:
 * 1. scan the QR (or open the UPI app on a phone)  2. type the 12-digit UTR  3. wait for approval.
 */
export function UpiPay({ plan, amount, upi, pending: initialPending, onApproved }: { plan: Plan; amount: number; upi: { id: string; name: string }; pending: PayRequest | null; onApproved: (r: PayRequest) => void }) {
  const [pending, setPending] = useState<PayRequest | null>(initialPending);
  const [last, setLast] = useState<PayRequest | null>(null);
  const [utr, setUtr] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [cancelAsk, setCancelAsk] = useState(false);
  const note = `Step2Code ${PLAN_NAME[plan]}`;
  const link = `upi://pay?pa=${encodeURIComponent(upi.id)}&pn=${encodeURIComponent(upi.name)}&am=${amount}.00&cu=INR&tn=${encodeURIComponent(note)}`;
  const phone = typeof navigator !== 'undefined' && /Android|iPhone|iPad/i.test(navigator.userAgent);

  // the latest decided request (to show a rejection reason) + watch a pending one until the admin decides
  useEffect(() => {
    let stop = false;
    const check = async () => {
      try {
        const { requests } = await api<{ requests: PayRequest[] }>('/pay/requests');
        if (stop) return;
        const p = requests.find((r) => r.status === 'pending') ?? null;
        if (pending && !p) {
          const decided = requests.find((r) => r.id === pending.id);
          if (decided?.status === 'paid') return onApproved(decided);
        }
        setPending(p);
        setLast(p ? null : (requests.find((r) => r.status === 'rejected' && r.plan === plan) ?? null));
      } catch {
        /* offline: try again next time */
      }
    };
    void check();
    const t = window.setInterval(check, pending ? 15000 : 60000);
    return () => {
      stop = true;
      window.clearInterval(t);
    };
  }, [pending?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setErr('');
    const clean = utr.replace(/\s+/g, '');
    if (!/^\d{12}$/.test(clean)) return setErr('The UTR has exactly 12 digits. Copy it from the payment details in your UPI app.');
    setBusy(true);
    try {
      const { request } = await api<{ request: PayRequest }>('/pay/request', { body: { plan, utr: clean } });
      setPending(request);
      setUtr('');
    } catch (e2) {
      setErr((e2 as Error).message);
    } finally {
      setBusy(false);
    }
  };
  const cancel = async () => {
    if (!pending) return;
    setBusy(true);
    try {
      await api('/pay/request/cancel', { body: { id: pending.id } });
      setPending(null);
      setCancelAsk(false);
    } catch (e2) {
      setErr((e2 as Error).message);
    } finally {
      setBusy(false);
    }
  };
  const copy = () => {
    void navigator.clipboard?.writeText(upi.id).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    });
  };

  // ---------------------------------------------------------------- waiting for the admin
  if (pending)
    return (
      <div className="upi-wait anim-fade-up">
        <div className="upi-wait-head">
          <span className="upi-wait-icon">
            <Hourglass />
          </span>
          <div>
            <b>Waiting for approval</b>
            <p>Your admin checks that ₹{pending.amount} reached their account, then unlocks your plan. This page updates by itself.</p>
          </div>
        </div>
        <dl className="upi-facts">
          <div>
            <dt>Plan</dt>
            <dd>{PLAN_NAME[pending.plan]}</dd>
          </div>
          <div>
            <dt>Amount</dt>
            <dd>₹{pending.amount}</dd>
          </div>
          <div>
            <dt>UTR</dt>
            <dd className="mono">{pending.utr}</dd>
          </div>
          <div>
            <dt>Sent</dt>
            <dd>{ago(pending.createdAt)}</dd>
          </div>
        </dl>
        <ol className="upi-track" aria-label="Progress">
          <li className="done">
            <CheckCircle2 /> You paid and sent the UTR
          </li>
          <li className="now">
            <Clock3 /> Admin checks the payment
          </li>
          <li>
            <CheckCircle2 /> Plan unlocks
          </li>
        </ol>
        {err && <div className="auth-error">{err}</div>}
        {cancelAsk ? (
          <div className="upi-cancel">
            <span>Cancel this request? Only do this if you typed a wrong UTR or did not pay.</span>
            <button className="btn btn-sm cpg-del-yes" onClick={() => void cancel()} disabled={busy}>
              Yes, cancel
            </button>
            <button className="btn btn-sm btn-ghost" onClick={() => setCancelAsk(false)}>
              Keep waiting
            </button>
          </div>
        ) : (
          <button className="btn btn-ghost btn-sm upi-cancel-btn" onClick={() => setCancelAsk(true)}>
            Typed a wrong UTR? Cancel this request
          </button>
        )}
      </div>
    );

  // ---------------------------------------------------------------- pay + send the UTR
  return (
    <div className="upi">
      {last && (
        <div className="upi-rejected">
          <XCircle />
          <div>
            <b>Your last request was not approved</b>
            <p>
              Reason: {last.note ?? 'not given'}. UTR {last.utr}, {ago(last.decidedAt ?? last.createdAt)}. If you did pay, check the UTR and send it again.
            </p>
          </div>
        </div>
      )}

      <div className="upi-step">
        <span className="upi-num">1</span>
        <div className="upi-body">
          <b>Pay ₹{amount} by UPI</b>
          <p className="muted text-sm">Scan with GPay, PhonePe, Paytm or any UPI app. The amount fills in by itself.</p>
          <div className="upi-pay">
            <QR text={link} />
            <div className="upi-to">
              <small>Pay to</small>
              <b>{upi.name}</b>
              <button type="button" className="upi-id" onClick={copy} title="Copy UPI ID">
                <span className="mono">{upi.id}</span>
                {copied ? <CheckCircle2 /> : <Copy />}
              </button>
              <small>
                Amount <b>₹{amount}</b> · note "{note}"
              </small>
              {phone && (
                <a className="btn btn-primary upi-app" href={link}>
                  <Smartphone /> Open my UPI app
                </a>
              )}
            </div>
          </div>
        </div>
      </div>

      <form className="upi-step" onSubmit={submit}>
        <span className="upi-num">2</span>
        <div className="upi-body">
          <b>Enter the UTR of your payment</b>
          <p className="muted text-sm">
            After paying, open the payment in your UPI app and copy the 12-digit number called <b>UTR</b>, <b>UPI Ref No</b> or <b>UPI transaction ID</b>.
          </p>
          <input className="input upi-utr" inputMode="numeric" autoComplete="off" maxLength={14} placeholder="e.g. 412345678901" value={utr} onChange={(e) => setUtr(e.target.value.replace(/[^\d\s]/g, ''))} aria-label="UTR number (12 digits)" />
          {err && <div className="auth-error">{err}</div>}
          <button className="btn btn-primary btn-lg" type="submit" disabled={busy || utr.replace(/\s/g, '').length < 12}>
            {busy ? 'Sending…' : `I have paid ₹${amount}`}
          </button>
          <p className="upi-safe text-xs">
            <CircleAlert /> Pay only to the UPI ID shown here. Your admin unlocks the plan after checking the payment, usually within a few hours.
          </p>
        </div>
      </form>
    </div>
  );
}
