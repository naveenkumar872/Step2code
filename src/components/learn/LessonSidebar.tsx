import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, ChevronDown, ListTree, Lock, PanelRightClose } from 'lucide-react';
import { ProgressBar } from '@/components/ui/Card';
import { course, type LessonMeta, type ModuleMeta } from '@/data/course';
import { useProgress } from '@/lib/progress';

/** All modules as an accordion. The module you're in starts open. */
export function CourseContents({ currentSlug, currentModule, onlyCurrent = false }: { currentSlug: string; currentModule: string; onlyCurrent?: boolean }) {
  const { isDone } = useProgress();
  const [open, setOpen] = useState<Set<string>>(() => new Set([currentModule]));
  useEffect(() => setOpen((s) => new Set(s).add(currentModule)), [currentModule]);
  const toggle = (id: string) =>
    setOpen((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });

  return (
    <div className="side-modules">
      {course.filter((m) => !onlyCurrent || m.id === currentModule).map((m: ModuleMeta) => {
        const locked = m.status !== 'available';
        const done = m.lessons.filter((l) => isDone(`lesson-${l.slug}`)).length;
        const isOpen = open.has(m.id);
        return (
          <div key={m.id} className={`side-mod ${isOpen ? 'open' : ''} ${m.id === currentModule ? 'current' : ''} ${locked ? 'locked' : ''}`}>
            <button className="side-mod-head" onClick={() => !locked && toggle(m.id)} aria-expanded={isOpen} disabled={locked}>
              <span className="side-mod-num">{locked ? <Lock /> : m.lessons.length && done === m.lessons.length ? <Check /> : m.number}</span>
              <span className="side-mod-title">
                {m.title}
                <small>{locked ? 'Coming soon' : `${done} / ${m.lessons.length} done`}</small>
              </span>
              {!locked && <ChevronDown className="side-chev" aria-hidden />}
            </button>
            {!locked && (
              <div className="side-mod-body">
                <div className="side-mod-inner">
                  {m.lessons.map((l: LessonMeta, i) => {
                    const d = isDone(`lesson-${l.slug}`);
                    return (
                      <Link
                        key={l.slug}
                        to={`/app/learn/${l.slug}`}
                        className={`side-lesson ${l.slug === currentSlug ? 'active' : ''} ${d ? 'done' : ''}`}
                        tabIndex={isOpen ? 0 : -1}
                      >
                        <span className="n">{d ? <Check /> : i + 1}</span>
                        <span className="t">{l.title}</span>
                        <span className="m">{l.minutes}m</span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

interface TocItem {
  id: string;
  title: string;
}

/** "On this page": every section of the lesson, highlighting the one you're reading. */
export function OnThisPage({ slug }: { slug: string }) {
  const [items, setItems] = useState<TocItem[]>([]);
  const [active, setActive] = useState('');

  useEffect(() => {
    // Read the sections after the lesson has rendered.
    const t = window.setTimeout(() => {
      const secs = [...document.querySelectorAll<HTMLElement>('.lesson .lesson-section, .lesson .quiz')];
      setItems(
        secs.map((el) => ({
          id: el.id,
          title: el.classList.contains('quiz') ? 'Quiz' : el.querySelector('h2')?.textContent ?? '',
        })),
      );
    }, 50);
    return () => window.clearTimeout(t);
  }, [slug]);

  useEffect(() => {
    if (!items.length) return;
    const onScroll = () => {
      let cur = items[0].id;
      for (const it of items) {
        const el = document.getElementById(it.id);
        if (el && el.getBoundingClientRect().top < 140) cur = it.id;
      }
      setActive(cur);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [items]);

  if (!items.length) return null;
  const idx = Math.max(0, items.findIndex((i) => i.id === active));

  return (
    <nav className="toc" aria-label="On this page">
      <div className="toc-head">
        <ListTree aria-hidden />
        On this page
        <span className="toc-count">
          {idx + 1}/{items.length}
        </span>
      </div>
      <div className="toc-track">
        <span className="toc-fill" style={{ height: `${((idx + 1) / items.length) * 100}%` }} />
      </div>
      <ul>
        {items.map((it, i) => (
          <li key={it.id}>
            <a
              href={`#${it.id}`}
              className={`${it.id === active ? 'active' : ''} ${i < idx ? 'past' : ''}`}
              onClick={(e) => {
                e.preventDefault();
                document.getElementById(it.id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }}
            >
              {it.title}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** The right-hand column of a lesson. */
export function LessonSidebar({
  slug,
  moduleId,
  moduleNumber,
  moduleTitle,
  done,
  total,
  onClose,
}: {
  slug: string;
  moduleId: string;
  moduleNumber: number;
  moduleTitle: string;
  done: number;
  total: number;
  onClose?: () => void;
}) {
  return (
    <aside className="lesson-aside" aria-label="Course navigation">
      {onClose && (
        <button className="btn btn-ghost btn-sm panel-close" onClick={onClose} title="Hide this panel to make the lesson wider">
          <PanelRightClose /> Hide panel
        </button>
      )}
      <div className="side-card">
        <div className="side-card-head">
          <span className="overline">Module {moduleNumber}</span>
          <b>{moduleTitle}</b>
          <div className="side-progress">
            <ProgressBar value={(done / Math.max(1, total)) * 100} tone={done === total ? 'success' : undefined} />
            <span className="text-xs muted tabular">
              {done} of {total} lessons done
            </span>
          </div>
        </div>
        <OnThisPage slug={slug} />
      </div>
      <div className="side-card">
        <div className="side-card-head compact side-head-row">
          <b>Lessons in this module</b>
          <Link to="/app/learn" className="side-all">
            All modules
          </Link>
        </div>
        <CourseContents currentSlug={slug} currentModule={moduleId} onlyCurrent />
      </div>
    </aside>
  );
}
