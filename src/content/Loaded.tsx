import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { PageHeader } from '@/components/ui/Card';
import { Paywall } from '@/components/paywall/Paywall';
import { ContentLoading } from '@/components/paywall/ContentBoundary';
import type { Need } from '@/lib/access';
import { useItem, type ListDef } from './lists';

/**
 * Downloads one content item (a problem, a bug, a question…) and renders it.
 * Loading → spinner. Not in the student's plan (server refused) → paywall. Unknown id → not found.
 */
export function Loaded<T extends object>({
  def,
  field,
  id,
  need,
  what,
  back,
  children,
}: {
  def: ListDef<T>;
  field: keyof T;
  id: string;
  need: Need;
  what: string;
  back: { to: string; label: string };
  children: (item: T) => ReactNode;
}) {
  const { item, paid } = useItem(def, field, id);
  if (item === undefined) return <ContentLoading what={what.toLowerCase().replace(/^this /, '')} />;
  if (item === null) {
    if ((paid === 'locked' || paid === 'failed') && need !== 'free') return <Paywall need={need} what={what} />;
    return (
      <div className="stack">
        <PageHeader title="Not found" description="This item does not exist (any more)." />
        <Link to={back.to} className="btn btn-primary" style={{ width: 'fit-content' }}>
          <ArrowLeft /> {back.label}
        </Link>
      </div>
    );
  }
  return <>{children(item)}</>;
}
