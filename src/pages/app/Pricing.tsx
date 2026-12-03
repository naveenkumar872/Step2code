import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CalendarClock, Check, CircleAlert, CircleCheck, Crown, Lock, ShieldCheck, Sparkles } from 'lucide-react';
import { PageHeader } from '@/components/ui/Card';
import { Confetti, Robot } from '@/components/learn/Robot';
import { api, daysLeft, fmtDate, PLAN_NAME, type Plan, type User } from '@/lib/api';
import { useStudent } from '@/lib/session';
import { UpiPay, type PayRequest } from '@/components/pay/UpiPay';
import { PayNotice } from '@/components/pay/PayNotice';

const PLANS = [
  {
    id: 'free' as Plan,
    icon: Lock,
    name: 'Free',
    tag: 'Try every section',
    items: ['First lesson of every C module', 'First problem + first worked example', 'First Logic gym track + daily workout', 'First item of every Bug Hunt part'],
  },
  {
    id: 'basic' as Plan,
    icon: Sparkles,
    name: 'Basic',
    tag: 'Learn C properly',
    items: ['All 9 C course modules, every lesson', 'All Problems: worked examples + 10 practice', 'Animated lessons, trace tables, code labs', 'Progress saved to your account'],
  },
  {
    id: 'premium' as Plan,
    icon: Crown,
    name: 'Premium',
    tag: 'Get placement ready',
    items: ['Everything in Basic', 'Module 10+: advanced DSA (linked lists, stacks, hashing, trees)', 'Logic gym: every track', 'Bug Hunt: 25-bug zoo + 4 practice tracks', 'Interview mode: output, Automata Fix, mock tests'],
  },
];
const RANK: Record<Plan, number> = { free: 0, basic: 1, premium: 2 };

/** A short line about the student's current plan and when it ends. */
export function PlanStatus({ user }: { user: User }) {
  if (user.planExpired && user.paidPlan && user.paidPlan !== 'free')
    return (
      <div className="plan-status ended">
        <CircleAlert />
        <span>
          Your <b>{PLAN_NAME[user.paidPlan]}</b> plan ended on <b>{fmtDate(user.planExpiresAt!)}</b>. Renew it to unlock everything again.
        </span>
      </div>
    );
  if (user.plan === 'free') return null;
  const left = daysLeft(user.planExpiresAt);
  return (
    <div className={`plan-status ${left <= 7 ? 'soon' : 'ok'}`}>
      <CalendarClock />
      <span>
        <b>{PLAN_NAME[user.plan]}</b> is active{' '}
        {user.planExpiresAt ? (
          <>
            until <b>{fmtDate(user.planExpiresAt)}</b> ({left} day{left === 1 ? '' : 's'} left).
          </>
        ) : (
          <>with no end date.</>
        )}
      </span>
    </div>
  );
}

export function PricingPage() {
  const { user, settings } = useStudent();
  const months = settings.planMonths ?? 3;
  const label = (p: Plan) => {
    if (p === 'premium' && user.plan === 'basic') return `Upgrade for ₹${settings.prices.premium - settings.prices.basic}`;
    if (p === user.plan) return `Renew for ₹${settings.prices[p as 'basic' | 'premium']}`;
    return `Get ${PLAN_NAME[p]} for ₹${settings.prices[p as 'basic' | 'premium']}`;
  };
  return (
    <div className="stack">
      <PageHeader crumbs={['You', 'Plans']} title="Choose your plan" description={`One payment unlocks your plan for ${months} months. No auto-renew: you decide when to renew.`} />
      <PayNotice />
      {!settings.paywall && (
        <div className="adm-note">
          <b>Good news:</b> your college has made everything free right now, so you can use every section without paying.
        </div>
      )}
      <PlanStatus user={user} />
      <div className="pricing">
        {PLANS.map((p) => {
          const current = user.plan === p.id;
          const included = RANK[user.plan] > RANK[p.id];
          return (
            <div key={p.id} className={`price-card ${p.id} ${p.id === 'premium' ? 'featured' : ''} ${current ? 'current' : ''}`}>
              {p.id === 'premium' && <span className="price-ribbon">Best value</span>}
              <div className="price-head">
                <span className="price-icon">
                  <p.icon />
                </span>
                <div>
                  <b>{p.name}</b>
                  <small>{p.tag}</small>
                </div>
              </div>
              <div className="price-amount">
                {p.id === 'free' ? '₹0' : `₹${settings.prices[p.id as 'basic' | 'premium']}`}
                <small>{p.id === 'free' ? 'forever' : `for ${months} months`}</small>
              </div>
              <ul>
                {p.items.map((x) => (
                  <li key={x}>
                    <Check /> {x}
                  </li>
                ))}
              </ul>
              {p.id === 'free' ? (
                <span className="btn btn-ghost" aria-disabled>
                  {current ? (
                    <>
                      <CircleCheck /> Your plan
                    </>
                  ) : (
                    'Always included'
                  )}
                </span>
              ) : included ? (
                <span className="btn btn-ghost" aria-disabled>
                  Included in Premium
                </span>
              ) : (
                <>
                  {current && user.planExpiresAt && (
                    <small className="price-until">
                      <CircleCheck /> Active until {fmtDate(user.planExpiresAt)}
                    </small>
                  )}
                  <Link to={`/app/checkout/${p.id}`} className={`btn ${p.id === 'premium' ? 'btn-primary' : 'btn-secondary'}`}>
                    {label(p.id)}
                  </Link>
                </>
              )}
            </div>
          );
        })}
      </div>
      <p className="text-sm muted" style={{ textAlign: 'center' }}>
        <ShieldCheck style={{ width: 15, height: 15, verticalAlign: -3 }} /> On Basic? Premium costs only the difference, until your Basic end date. Renewing adds {months} months after your current end date, so no days are lost.
      </p>
    </div>
  );
}

interface Quote {
  plan: Plan;
  kind: 'new' | 'renew' | 'upgrade';
  amount: number;
  validUntil: number;
  months: number;
  payments: boolean;
  upi?: { id: string; name: string } | null;
  pending?: PayRequest | null;
}

export function CheckoutPage() {
  const { plan: raw = 'basic' } = useParams();
  const plan: Plan = raw === 'premium' ? 'premium' : 'basic';
  const { user, setUser, refresh } = useStudent();
  const [quote, setQuote] = useState<Quote | null>(null);
  const [err, setErr] = useState('');
  const [state, setState] = useState<'idle' | 'paying' | 'done'>('idle');
  const [doneUntil, setDoneUntil] = useState<number | null>(null);

  useEffect(() => {
    setErr('');
    api<Quote>(`/pay/quote?plan=${plan}`)
      .then(setQuote)
      .catch((e: Error) => setErr(e.message));
  }, [plan, user.plan]);

  const pay = async () => {
    setErr('');
    setState('paying');
    try {
      const { order } = await api<{ order: { id: string } }>('/pay/order', { body: { plan } });
      await new Promise((r) => setTimeout(r, 900)); // the demo "bank" takes a moment
      const r = await api<{ user: User }>('/pay/confirm', { body: { orderId: order.id } });
      setUser(r.user);
      setDoneUntil(r.user.planExpiresAt ?? null);
      setState('done');
    } catch (e) {
      setErr((e as Error).message);
      setState('idle');
    }
  };

  if (state === 'done')
    return (
      <div className="checkout-done anim-pop">
        <Confetti count={30} />
        <Robot mood="celebrate" size={110} />
        <h1>Payment successful!</h1>
        <p>
          You now have <b>{PLAN_NAME[plan]}</b>
          {doneUntil ? (
            <>
              {' '}
              until <b>{fmtDate(doneUntil)}</b>
            </>
          ) : null}
          . Everything in it is unlocked.
        </p>
        <div className="row" style={{ gap: 10, justifyContent: 'center' }}>
          <button className="btn btn-primary" onClick={() => window.location.assign('/app')}>
            Go to my dashboard
          </button>
          <button className="btn btn-ghost" onClick={() => window.location.assign(plan === 'premium' ? '/app/debug' : '/app/learn')}>
            {plan === 'premium' ? 'Open Bug Hunt' : 'Open the C course'}
          </button>
        </div>
      </div>
    );

  const title = quote?.kind === 'renew' ? `Renew ${PLAN_NAME[plan]}` : quote?.kind === 'upgrade' ? 'Upgrade to Premium' : `Step2Code ${PLAN_NAME[plan]}`;
  const sub =
    quote?.kind === 'renew'
      ? `${quote.months} more months after your current end date`
      : quote?.kind === 'upgrade'
        ? 'Pay only the difference, until your Basic end date'
        : `${quote?.months ?? 3} months, no auto-renew`;

  return (
    <div className="stack">
      <PageHeader
        crumbs={['You', 'Plans', 'Checkout']}
        title="Checkout"
        actions={
          <Link to="/app/pricing" className="btn btn-ghost btn-sm">
            <ArrowLeft /> All plans
          </Link>
        }
      />
      {err && !quote ? (
        <div className="adm-note">
          {err} <Link to="/app/pricing">Back to plans</Link>
        </div>
      ) : !quote ? (
        <div className="gate-loading" style={{ minHeight: 200 }}>
          <span className="gate-spinner" />
        </div>
      ) : (
        <div className="checkout">
          <div className="checkout-summary">
            <span className="label">Order summary</span>
            <div className="checkout-line">
              <span>
                <b>{title}</b>
                <small>{sub}</small>
              </span>
              <b>₹{quote.amount}</b>
            </div>
            <div className="checkout-line">
              <span>
                <small>Valid until</small>
              </span>
              <b>{fmtDate(quote.validUntil)}</b>
            </div>
            <div className="checkout-line total">
              <span>Total</span>
              <b>₹{quote.amount}</b>
            </div>
            <ul>
              {PLANS.find((p) => p.id === plan)!.items.map((x) => (
                <li key={x}>
                  <Check /> {x}
                </li>
              ))}
            </ul>
          </div>
          <div className="checkout-pay">
            <span className="label">Payment</span>
            {quote.upi ? (
              <UpiPay
                plan={plan}
                amount={quote.amount}
                upi={quote.upi}
                pending={quote.pending ?? null}
                onApproved={(r) => {
                  setDoneUntil(r.validUntil);
                  setState('done');
                  void refresh();
                }}
              />
            ) : quote.payments ? (
              <>
                <div className="demo-pay">
                  <ShieldCheck />
                  <div>
                    <b>Demo payment</b>
                    <p>This is a demo: no money is taken and no card or UPI details are needed. Press the button to complete the payment.</p>
                  </div>
                </div>
                {err && <div className="auth-error">{err}</div>}
                <button className="btn btn-primary btn-lg" onClick={() => void pay()} disabled={state === 'paying'}>
                  {state === 'paying' ? 'Processing payment…' : `Pay ₹${quote.amount}`}
                </button>
              </>
            ) : (
              <div className="demo-pay off">
                <CircleAlert />
                <div>
                  <b>Online payment is coming soon</b>
                  <p>
                    For now, your college admin activates plans. Tell them you want <b>{PLAN_NAME[plan]}</b> and give them your email: <b>{user.email}</b>.
                  </p>
                </div>
              </div>
            )}
            <small className="muted">Signed in as {user.email}</small>
          </div>
        </div>
      )}
    </div>
  );
}
