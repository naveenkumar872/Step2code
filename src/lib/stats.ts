import { useEffect } from 'react';
import { allLessons, course } from '@/data/course';
import { PRACTICE } from '@/data/practice';
import { solvedIn, TRACKS } from '@/data/gym/tracks';
import { ZOO } from '@/data/debug/zoo';
import { FIX, READ, SPOT, TRACE } from '@/data/debug/tracks';
import { AUTO, OUTPUT } from '@/data/debug/interview';
import { DEBUG_WORKED } from '@/data/debug/worked';
import { useProgress, XP_PER_LEVEL } from './progress';
import { usePractice } from './practiceStore';
import { useGym } from './gym';
import { useDebug } from './debugStore';
import { registerSummary } from './session';

export interface Area {
  key: 'course' | 'problems' | 'logic' | 'debug';
  name: string;
  done: number;
  total: number;
  to: string;
}

/** Every number the dashboard and progress pages show, from the student's real saved progress. */
export function useStats() {
  const p = useProgress();
  const practice = usePractice();
  const gym = useGym();
  const debug = useDebug();

  const lessonsDone = allLessons.filter((l) => p.isDone(`lesson-${l.slug}`)).length;
  const modules = course
    .filter((m) => m.lessons.length)
    .map((m) => ({ id: m.id, number: m.number, title: m.title, done: m.lessons.filter((l) => p.isDone(`lesson-${l.slug}`)).length, total: m.lessons.length, first: m.lessons[0]?.slug }));
  const problemsSolved = PRACTICE.filter((x) => (practice[x.slug]?.done.length ?? 0) >= 6).length;
  const puzzleTotal = TRACKS.reduce((n, t) => n + (t.count ?? 0), 0);
  const logicSolved = TRACKS.reduce((n, t) => n + solvedIn(t, gym.solved), 0);
  const debugTotal = DEBUG_WORKED.length + ZOO.length + SPOT.length + READ.length + TRACE.length + FIX.length + OUTPUT.length + AUTO.length;
  const debugDone = debug.done.filter((k) => !k.startsWith('mock:')).length;

  const areas: Area[] = [
    { key: 'course', name: 'C course', done: lessonsDone, total: allLessons.length, to: '/app/learn' },
    { key: 'problems', name: 'Problems', done: problemsSolved, total: PRACTICE.length, to: '/app/problems' },
    { key: 'logic', name: 'Logic gym', done: logicSolved, total: puzzleTotal, to: '/app/logic' },
    { key: 'debug', name: 'Bug Hunt', done: Math.min(debugDone, debugTotal), total: debugTotal, to: '/app/debug' },
  ];

  // skills (0–100) from what was actually done
  const pct = (a: number, b: number) => (b ? Math.round((a / b) * 100) : 0);
  const dKind = (prefix: string) => debug.done.filter((k) => k.startsWith(prefix)).length;
  const skills = [
    { name: 'C syntax', value: pct(lessonsDone, allLessons.length) },
    { name: 'Logical thinking', value: pct(logicSolved, puzzleTotal) },
    { name: 'Problem solving', value: pct(Object.values(practice).reduce((s, x) => s + x.done.length, 0), PRACTICE.length * 6) },
    { name: 'Tracing code', value: pct(dKind('trace:') + dKind('output:'), TRACE.length + OUTPUT.length) },
    { name: 'Debugging', value: pct(dKind('spot:') + dKind('read:') + dKind('fix:') + dKind('auto:'), SPOT.length + READ.length + FIX.length + AUTO.length) },
  ];

  const nextLesson = allLessons.find((l) => !p.isDone(`lesson-${l.slug}`));
  const levelXp = p.xp % XP_PER_LEVEL;

  return { ...p, levelXp, lessonsDone, modules, problemsSolved, logicSolved, areas, skills, nextLesson, mocks: debug.mocks, debugDone, practice };
}

/** Keeps the summary the admin sees up to date (registered once inside the student area). */
export function useRegisterSummary() {
  const s = useStats();
  useEffect(() => {
    registerSummary(() => ({ xp: s.xp, lessons: s.lessonsDone, problems: s.problemsSolved, logic: s.logicSolved, debug: s.debugDone, streak: s.streak }));
  }, [s.xp, s.lessonsDone, s.problemsSolved, s.logicSolved, s.debugDone, s.streak]); // eslint-disable-line react-hooks/exhaustive-deps
}
