import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Hourglass, XCircle } from 'lucide-react';
import { api, fmtDate, PLAN_NAME } from '@/lib/api';
import { activeUid } from '@/lib/userKey';
import { useStudent } from '@/lib/session';
import type { PayRequest } from './UpiPay';

/**
 * The student's latest payment request, shown on the dashboard and the plans page:
 * waiting (always shown), approved or rejected (shown until the student presses "Got it").
 * "Got it" is remembered in this browser per account, so a seen answer does not come back.
 */

const seenKey = () => `s2c-pay-seen:${activeUid()}`;
function readSeen(): string[] {
  try {
    return JSON.parse(localStorage.getItem(seenKey()) ?? '[]') as string[];
  } catch {
    return [];
  }
}
function markSeen(id: string) {
  try {
    localStorage.setItem(seenKey(), JSON.stringify([...readSeen().filter((x) => x !== id), id].slice(-20)));
  } catch {
    /* storage blocked: it just shows again next time */
  }
}

const MONTH = 30 * 24 * 3600 * 1000;

export function PayNotice() {
  const { refresh } = useStudent();
  const [req, setReq] = useState<PayRequest | null>(null);
  const [hidden, setHidden] = useState<string[]>(readSeen);

  useEffect(() => {
    let stop = false;
    let wasPending = false;
    const check = async () => {
      try {
        const { requests } = await api<{ requests: PayRequest[] }>('/pay/requests');
        if (stop) return;
        // newest first; a request the student cancelled is not news
        const latest = [...requests].sort((a, b) => b.createdAt - a.createdAt).find((r) => r.status !== 'failed') ?? null;
        if (latest && latest.status !== 'pending' && Date.now() - (latest.decidedAt ?? latest.createdAt) > MONTH) return setReq(null);
        // the admin just decided while this page was open: reload the plan so locks open at once
        if (wasPending && latest?.status === 'paid') void refresh();
        wasPending = latest?.status === 'pending';
        setReq(latest);
      } catch {
        /* offline: nothing to show */
      }
    };
    void check();
    const t = window.setInterval(check, 30000);
    return () => {
      stop = true;
      window.clearInterval(t);
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  if (!req || hidden.includes(req.id)) return null;
  const gotIt = () => {
    markSeen(req.id);
    setHidden(readSeen());
  };
  const plan = PLAN_NAME[req.plan];

  if (req.status === 'pending')
    return (
      <div className="pay-notice wait" role="status">
        <Hourglass />
        <div>
          <b>Your payment is being checked</b>
          <p>
            ₹{req.amount} for {plan}, UTR <span className="mono">{req.utr}</span>. Your plan opens as soon as it is approved, usually within a day. You do not need to pay again.
          </p>
        </div>
      </div>
    );

  if (req.status === 'paid')
    return (
      <div className="pay-notice ok" role="status">
        <CheckCircle2 />
        <div>
          <b>Payment approved: {plan} is active!</b>
          <p>
            We found your ₹{req.amount} payment (UTR <span className="mono">{req.utr}</span>).
            {req.validUntil ? ` Your plan is open until ${fmtDate(req.validUntil)}.` : ''} Enjoy every lesson.
          </p>
        </div>
        <div className="pay-notice-act">
          <button type="button" className="btn btn-secondary btn-sm" onClick={gotIt}>
            Got it
          </button>
        </div>
      </div>
    );

  return (
    <div className="pay-notice bad" role="alert">
      <XCircle />
      <div>
        <b>Your payment was not approved</b>
        <p>
          Reason: {req.note ?? 'not given'}. You sent ₹{req.amount} for {plan} with UTR <span className="mono">{req.utr}</span>. If you did pay, check the 12-digit UTR in your UPI app and send it again.
        </p>
      </div>
      <div className="pay-notice-act">
        <Link to={`/app/checkout/${req.plan}`} className="btn btn-primary btn-sm">
          Send again
        </Link>
        <button type="button" className="btn btn-ghost btn-sm" onClick={gotIt}>
          Got it
        </button>
      </div>
    </div>
  );
}
