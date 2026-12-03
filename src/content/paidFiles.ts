/**
 * Which source files hold PAID content, and which plan they need.
 * Read by vite.config.ts at build time (keep this file plain data: no imports from the app).
 *
 * Lessons are not listed here: every lesson is paid ('basic') except the first lesson of each module,
 * worked out from src/data/course.ts and src/pages/learn/lessonFiles.ts.
 * Every file listed here must only be loaded on demand (dynamic import), never imported normally.
 */
export type Tier = 'free' | 'basic' | 'premium';

export const PAID_FILES: Record<string, Tier> = {
  // Logic gym: the Patterns track (patternLogic.ts) is free; these tracks are Premium
  'src/data/gym/strategies.ts': 'premium',
  'src/data/gym/challenges.ts': 'premium',
  'src/data/gym/series.ts': 'premium',
  // Problems: item 1 of each list is in the .free.ts file, the rest are Basic
  'src/data/practice.paid.ts': 'basic',
  'src/data/worked.paid.ts': 'basic',
  // Bug Hunt and interview mode: item 1 of each list is free, the rest are Premium
  'src/data/debug/worked.paid.ts': 'premium',
  'src/data/debug/zoo.paid.ts': 'premium',
  'src/data/debug/tracks.paid.ts': 'premium',
  'src/data/debug/interview.paid.ts': 'premium',
};
