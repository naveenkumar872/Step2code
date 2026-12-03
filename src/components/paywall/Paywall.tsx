import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Check, Crown, Lock, Sparkles } from 'lucide-react';
import { Robot } from '@/components/learn/Robot';
import { useMaybeStudent } from '@/lib/session';
import { canOpen, NEED_LABEL, type Need } from '@/lib/access';

/** True when the signed-in student can open content that needs `need`. */
export function useCanOpen() {
  const s = useMaybeStudent();
  return (need: Need) => (s ? canOpen(need, s.user.plan, s.settings) : true);
}

/** A small lock badge for lists ("Basic", "Premium"). Shows nothing when the item is open. */
export function LockTag({ need }: { need: Need }) {
  const can = useCanOpen();
  if (can(need)) return null;
  return (
    <span className={`lock-tag ${need}`} title={`Unlock with ${NEED_LABEL[need]}`}>
      <Lock aria-hidden /> {NEED_LABEL[need]}
    </span>
  );
}

const PERKS: Record<'basic' | 'premium', string[]> = {
  basic: ['All 9 C course modules, every lesson', 'All Problems: worked examples + practice', 'Animated lessons with Bit'],
  premium: ['Everything in Basic', 'Module 10+: advanced DSA', 'Logic gym: every track', 'Bug Hunt: zoo, 4 practice tracks', 'Interview mode + mock tests'],
};

/** Shown instead of locked content. */
export function Paywall({ need, what }: { need: Need; what: string }) {
  const s = useMaybeStudent();
  if (need === 'free') return null;
  const price = s?.settings.prices[need] ?? (need === 'basic' ? 50 : 100);
  return (
    <div className="paywall anim-fade-up">
      <div className="paywall-lock">
        <Lock />
      </div>
      <Robot mood="think" size={72} />
      <h2>{what} is part of {NEED_LABEL[need]}</h2>
      <p className="muted">The first item of every section is free to try. One payment unlocks the rest for {s?.settings.planMonths ?? 3} months.</p>
      <div className="paywall-plans">
        {(['basic', 'premium'] as const).map((p) => (
          <div key={p} className={`paywall-plan ${p} ${p === need ? 'pick' : ''}`}>
            <div className="row" style={{ gap: 8, alignItems: 'center' }}>
              {p === 'premium' ? <Crown /> : <Sparkles />}
              <b>{NEED_LABEL[p]}</b>
              {p === need && <span className="badge badge-brand">unlocks this</span>}
            </div>
            <div className="paywall-price">
              ₹{s?.settings.prices[p] ?? (p === 'basic' ? 50 : 100)} <small>for {s?.settings.planMonths ?? 3} months</small>
            </div>
            <ul>
              {PERKS[p].map((x) => (
                <li key={x}>
                  <Check /> {x}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <Link to={`/app/checkout/${need}`} className="btn btn-primary btn-lg">
        Unlock {NEED_LABEL[need]} for ₹{price}
      </Link>
      <Link to="/app/pricing" className="text-sm">
        Compare plans
      </Link>
    </div>
  );
}

/** Renders the children, or the paywall when the student's plan does not include them. */
export function Gate({ need, what, children }: { need: Need; what: string; children: ReactNode }) {
  const can = useCanOpen();
  return can(need) ? <>{children}</> : <Paywall need={need} what={what} />;
}
