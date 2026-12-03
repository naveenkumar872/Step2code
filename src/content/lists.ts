import { useEffect, useState } from 'react';
import { useCanOpen } from '@/components/paywall/Paywall';
import type { Need } from '@/lib/access';
import type { Practice } from '@/data/practice';
import type { WorkedExample } from '@/data/worked';
import type { DebugWorked } from '@/data/debug/worked';
import type { ZooBug } from '@/data/debug/zoo';
import type { FixItem, ReadItem, SpotItem, TraceItem } from '@/data/debug/tracks';
import type { AutoFix, OutputQ } from '@/data/debug/interview';

/**
 * Full content items are downloaded on demand: item 1 of every list from a free file, the rest from a
 * paid file that the live server sends only to students whose plan includes it.
 * Pages use the public titles (e.g. PRACTICE) for lists, and useList / useItem for the real content.
 */
export interface ListDef<T> {
  key: string;
  need: Need;
  free: () => Promise<T[]>;
  paid: () => Promise<T[]>;
}

export const LISTS = {
  practice: { key: 'practice', need: 'basic', free: () => import('@/data/practice.free').then((m) => m.PRACTICE_FREE), paid: () => import('@/data/practice.paid').then((m) => m.PRACTICE_PAID) } as ListDef<Practice>,
  worked: { key: 'worked', need: 'basic', free: () => import('@/data/worked.free').then((m) => m.WORKED_FREE), paid: () => import('@/data/worked.paid').then((m) => m.WORKED_PAID) } as ListDef<WorkedExample>,
  debugWorked: { key: 'debugWorked', need: 'premium', free: () => import('@/data/debug/worked.free').then((m) => m.DEBUG_WORKED_FREE), paid: () => import('@/data/debug/worked.paid').then((m) => m.DEBUG_WORKED_PAID) } as ListDef<DebugWorked>,
  zoo: { key: 'zoo', need: 'premium', free: () => import('@/data/debug/zoo.free').then((m) => m.ZOO_FREE), paid: () => import('@/data/debug/zoo.paid').then((m) => m.ZOO_PAID) } as ListDef<ZooBug>,
  spot: { key: 'spot', need: 'premium', free: () => import('@/data/debug/tracks.free').then((m) => m.SPOT_FREE), paid: () => import('@/data/debug/tracks.paid').then((m) => m.SPOT_PAID) } as ListDef<SpotItem>,
  trace: { key: 'trace', need: 'premium', free: () => import('@/data/debug/tracks.free').then((m) => m.TRACE_FREE), paid: () => import('@/data/debug/tracks.paid').then((m) => m.TRACE_PAID) } as ListDef<TraceItem>,
  read: { key: 'read', need: 'premium', free: () => import('@/data/debug/tracks.free').then((m) => m.READ_FREE), paid: () => import('@/data/debug/tracks.paid').then((m) => m.READ_PAID) } as ListDef<ReadItem>,
  fix: { key: 'fix', need: 'premium', free: () => import('@/data/debug/tracks.free').then((m) => m.FIX_FREE), paid: () => import('@/data/debug/tracks.paid').then((m) => m.FIX_PAID) } as ListDef<FixItem>,
  output: { key: 'output', need: 'premium', free: () => import('@/data/debug/interview.free').then((m) => m.OUTPUT_FREE), paid: () => import('@/data/debug/interview.paid').then((m) => m.OUTPUT_PAID) } as ListDef<OutputQ>,
  auto: { key: 'auto', need: 'premium', free: () => import('@/data/debug/interview.free').then((m) => m.AUTO_FREE), paid: () => import('@/data/debug/interview.paid').then((m) => m.AUTO_PAID) } as ListDef<AutoFix>,
};

const cache = new Map<string, Promise<unknown[]>>();
function once<T>(k: string, f: () => Promise<T[]>): Promise<T[]> {
  let p = cache.get(k) as Promise<T[]> | undefined;
  if (!p) {
    p = f();
    p.catch(() => cache.delete(k)); // refused (no plan) or offline: may be tried again later
    cache.set(k, p);
  }
  return p;
}

export type PaidState = 'loading' | 'ok' | 'locked' | 'failed';

/**
 * The full items of a list. While loading: items = null.
 * paid = 'locked' when the student's plan does not include it (only item 1 is in items),
 * 'failed' when the server refused or the network failed.
 */
export function useList<T>(def: ListDef<T>): { items: T[] | null; paid: PaidState } {
  const can = useCanOpen();
  const want = can(def.need);
  const [state, setState] = useState<{ free: T[] | null; rest: T[] | null; paid: PaidState }>({ free: null, rest: null, paid: want ? 'loading' : 'locked' });
  useEffect(() => {
    let alive = true;
    setState({ free: null, rest: null, paid: want ? 'loading' : 'locked' });
    once(`${def.key}:free`, def.free).then(
      (free) => alive && setState((s) => ({ ...s, free })),
      () => alive && setState((s) => ({ ...s, free: [], paid: 'failed' })),
    );
    if (want)
      once(`${def.key}:paid`, def.paid).then(
        (rest) => alive && setState((s) => ({ ...s, rest, paid: 'ok' })),
        () => alive && setState((s) => ({ ...s, paid: 'failed' })),
      );
    return () => {
      alive = false;
    };
  }, [def, want]);
  const ready = state.free !== null && state.paid !== 'loading';
  return { items: ready ? [...(state.free ?? []), ...(state.rest ?? [])] : null, paid: state.paid };
}

/** One item by its key (slug or id): undefined while loading, null when it cannot be opened. */
export function useItem<T extends object>(def: ListDef<T>, keyField: keyof T, key: string): { item: T | null | undefined; paid: PaidState } {
  const { items, paid } = useList(def);
  if (!items) return { item: undefined, paid };
  return { item: items.find((x) => (x as Record<keyof T, unknown>)[keyField] === key) ?? null, paid };
}
