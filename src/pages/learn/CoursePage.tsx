import { useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Check, ChevronDown, ChevronRight, Clock, Lock, PlayCircle } from 'lucide-react';
import { ProgressBar } from '@/components/ui/Card';
import { Robot } from '@/components/learn/Robot';
import { allLessons, course } from '@/data/course';
import { useProgress } from '@/lib/progress';
import { LockTag } from '@/components/paywall/Paywall';
import { lessonNeed } from '@/lib/access';

export function CoursePage() {
  const { isDone } = useProgress();
  const done = allLessons.filter((l) => isDone(`lesson-${l.slug}`)).length;
  const nextLesson = allLessons.find((l) => !isDone(`lesson-${l.slug}`));
  const totalMinutes = allLessons.reduce((s, l) => s + l.minutes, 0);
  // Only the module you are working on starts open; the rest stay collapsed.
  const [open, setOpen] = useState<Set<string>>(() => new Set([nextLesson?.module.id ?? course[0].id]));
  const toggle = (id: string) =>
    setOpen((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });

  return (
    <div className="stack">
      <div className="course-hero">
        <div>
          <span className="overline" style={{ color: 'var(--brand-200)' }}>
            Course
          </span>
          <h1 style={{ marginTop: 8 }}>Programming in C, from zero</h1>
          <p>Learn how a computer runs your code, then build up step by step: values, input and output, operators, decisions, loops, arrays, strings, functions, DSA, pointers and linked lists.</p>
          <div className="meta">
            <span>
              <BookOpen /> {course.length} modules
            </span>
            <span>
              <PlayCircle /> {allLessons.length} lessons ready
            </span>
            <span>
              <Clock /> {Math.round(totalMinutes / 6) / 10} hours of lessons
            </span>
          </div>
        </div>
        <div className="hero-robot">
          <Robot mood={done === allLessons.length ? 'celebrate' : 'wave'} size={104} />
        </div>
        <div className="stats">
          <span className="text-sm" style={{ color: 'var(--gray-300)' }}>
            Your progress
          </span>
          <b className="tabular">
            {done} / {allLessons.length} lessons
          </b>
          <ProgressBar value={(done / allLessons.length) * 100} />
          {nextLesson && (
            <Link to={`/app/learn/${nextLesson.slug}`} className="btn btn-primary" style={{ marginTop: 6 }}>
              {done === 0 ? 'Start lesson 1' : 'Continue'} <ChevronRight />
            </Link>
          )}
        </div>
      </div>

      <div className="course-toolbar">
        <div>
          <h2>Course content</h2>
          <p className="text-sm muted">
            {course.length} modules · {allLessons.length} lessons · click a module to see its topics
          </p>
        </div>
        <div className="row" style={{ gap: 8 }}>
          <button className="btn btn-ghost btn-sm" onClick={() => setOpen(new Set(course.map((m) => m.id)))}>
            Expand all
          </button>
          <button className="btn btn-ghost btn-sm" onClick={() => setOpen(new Set())}>
            Collapse all
          </button>
        </div>
      </div>

      <div className="modules">
        {course.map((m) => {
          const locked = m.status !== 'available';
          const mDone = m.lessons.filter((l) => isDone(`lesson-${l.slug}`)).length;
          const mins = m.lessons.reduce((s, l) => s + l.minutes, 0);
          const isOpen = open.has(m.id);
          const isCurrent = nextLesson?.module.id === m.id;
          return (
            <section key={m.id} className={`card module ${locked ? 'locked' : ''} ${isOpen ? 'open' : ''}`}>
              <button className="module-head" onClick={() => toggle(m.id)} aria-expanded={isOpen} aria-controls={`mod-${m.id}`}>
                <span className="module-num">{locked ? <Lock /> : mDone === m.lessons.length && m.lessons.length ? <Check /> : m.number}</span>
                <span className="module-text">
                  <span className="module-title">
                    Module {m.number}: {m.title}
                    {isCurrent && <span className="badge badge-brand">Current</span>}
                  </span>
                  <span className="module-desc">{m.description}</span>
                  <span className="module-meta">
                    {locked ? (
                      <>Coming soon · {m.upcoming?.length ?? 0} topics planned</>
                    ) : (
                      <>
                        {m.lessons.length} lessons · {mins} min · {mDone} done
                      </>
                    )}
                  </span>
                  {!locked && (
                    <span className="module-progress">
                      <ProgressBar value={(mDone / Math.max(1, m.lessons.length)) * 100} tone={mDone === m.lessons.length ? 'success' : undefined} />
                    </span>
                  )}
                </span>
                <ChevronDown className="module-chev" aria-hidden />
              </button>
              <div className="module-body" id={`mod-${m.id}`}>
                <div className="module-body-inner">
                  {m.lessons.map((l, i) => {
                    const isComplete = isDone(`lesson-${l.slug}`);
                    const isNext = nextLesson?.slug === l.slug;
                    return (
                      <Link key={l.slug} to={`/app/learn/${l.slug}`} className={`lesson-row ${isComplete ? 'done' : ''} ${isNext ? 'next' : ''}`} tabIndex={isOpen ? 0 : -1}>
                        <span className="idx">{isComplete ? <Check /> : i + 1}</span>
                        <div>
                          <div className="t">{l.title}</div>
                          <div className="s">{l.summary}</div>
                        </div>
                        <span className="right">
                          {isNext && <span className="badge badge-brand">Up next</span>}
                          <LockTag need={lessonNeed(l.slug)} />
                          {l.minutes} min
                          <ChevronRight />
                        </span>
                      </Link>
                    );
                  })}
                  {locked && m.upcoming && (
                    <div className="upcoming">
                      <span className="text-sm muted" style={{ width: '100%' }}>
                        Topics in this module:
                      </span>
                      {m.upcoming.map((u) => (
                        <span key={u} className="badge">
                          {u}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
