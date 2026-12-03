import type { Plan, Settings } from './api';
import { course } from '@/data/course';
import { WORKED } from '@/data/worked';
import { PRACTICE } from '@/data/practice';
import { TRACKS } from '@/data/gym/tracks';

/**
 * Who can open what.
 * Paid content OFF (admin toggle): everything is free.
 * Paid content ON: the FIRST item of every section stays free.
 *   Basic (₹50):   the whole C course + Problems.
 *   Premium (₹100): everything in Basic + Logic gym + all of Bug Hunt (incl. interview mode and mock tests).
 */
export type Need = 'free' | 'basic' | 'premium';

const RANK: Record<Plan, number> = { free: 0, basic: 1, premium: 2 };
const NEED_RANK: Record<Need, number> = { free: 0, basic: 1, premium: 2 };

export const canOpen = (need: Need, plan: Plan, settings: Settings) => !settings.paywall || RANK[plan] >= NEED_RANK[need];

/** A lesson: the first lesson of every module is free. */
export function lessonNeed(slug: string): Need {
  for (const m of course) {
    const i = m.lessons.findIndex((l) => l.slug === slug);
    if (i >= 0) return i === 0 ? 'free' : (m.plan ?? 'basic');
  }
  return 'basic';
}

export const workedNeed = (slug: string): Need => (WORKED.findIndex((w) => w.slug === slug) <= 0 ? 'free' : 'basic');
export const practiceNeed = (slug: string): Need => (PRACTICE.findIndex((p) => p.slug === slug) <= 0 ? 'free' : 'basic');

/** Logic gym: the first track that has puzzles is free; the daily workout is free too. */
const firstLogic = TRACKS.find((t) => t.load)?.id;
export const logicNeed = (trackId: string): Need => (trackId === firstLogic || trackId === 'daily' ? 'free' : 'premium');

/** Bug Hunt and interview mode: item number `index` (0-based) of a list; the first one is free. */
export const debugNeed = (index: number): Need => (index <= 0 ? 'free' : 'premium');
export const mockNeed: Need = 'premium';

export const NEED_LABEL: Record<Need, string> = { free: 'Free', basic: 'Basic', premium: 'Premium' };
