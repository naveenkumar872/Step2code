import { Brain, Bug, ChartNoAxesColumn, Crown, GraduationCap, IndianRupee, LockOpen, PlayCircle, ShieldCheck, Users } from 'lucide-react';
import { TutorCard } from '@/components/ui/TutorCard';
import { highlight } from '@/lib/highlight';
import { allLessons, course } from '@/data/course';
import { ZOO } from '@/data/debug/zoo';
import { PRACTICE } from '@/data/practice';
import type { Role } from '@/lib/api';

const CODE = ['int attended = 42, total = 52;', 'float pct = attended * 100.0 / total;', 'printf("%.1f%%\\n", pct);'];

/** The coloured half of the login / register pages: a tiny program that runs by itself, and what the role gets. */
export function AuthSide({ role }: { role: Role }) {
  if (role === 'admin')
    return (
      <div className="aside-inner">
        <span className="aside-pill">
          <ShieldCheck /> For faculty and admins
        </span>
        <h2>See your whole class at a glance.</h2>
        <div className="aside-admin-card" aria-hidden>
          <div className="aside-admin-row">
            <span className="aside-admin-lock">
              <LockOpen />
            </span>
            <span>
              <b>Paid content</b>
              <small>First item of every section stays free</small>
            </span>
            <span className="aside-switch" />
          </div>
          <div className="aside-bars">
            {[
              ['Aditi', 82],
              ['Karthik', 64],
              ['Meena', 45],
              ['Farhan', 28],
            ].map(([n, v], i) => (
              <div key={n} className="aside-bar-row">
                <small>{n}</small>
                <span className="aside-bar">
                  <span style={{ width: `${v}%`, animationDelay: `${0.3 + i * 0.15}s` }} />
                </span>
              </div>
            ))}
          </div>
        </div>
        <ul className="aside-features">
          <li>
            <Users /> Every student’s plan, XP, streak and last active
          </li>
          <li>
            <IndianRupee /> One switch for paid content: Basic and Premium
          </li>
          <li>
            <ChartNoAxesColumn /> Class insights: who is stuck, and on which topic
          </li>
        </ul>
      </div>
    );

  return (
    <div className="aside-inner">
      <span className="aside-pill">
        <PlayCircle /> Learn C by watching it run
      </span>
      <h2>Learn to think before you code.</h2>

      <div className="aside-run" aria-hidden>
        <div className="aside-code">
          <div className="aside-code-bar">
            <i />
            <i />
            <i />
            <span>attendance.c</span>
          </div>
          {CODE.map((l, k) => (
            <div key={k} className="aside-line" style={{ animationDelay: `${k * 1.6}s` }}>
              <span>{k + 1}</span>
              <code>{highlight(l, 'c')}</code>
            </div>
          ))}
          <div className="aside-out">
            <span>$ ./attendance</span>
            <b>80.8%</b>
          </div>
        </div>
      </div>

      <TutorCard text="42 × 100.0 ÷ 52 = 80.8%. With 75% needed, you can still skip 4 classes." context="line 3" step={2} steps={3} done />

      <ul className="aside-features">
        <li>
          <GraduationCap /> Animated C lessons with Bit, step by step
        </li>
        <li>
          <Brain /> Logic gym: train your thinking before the syntax
        </li>
        <li>
          <Bug /> Bug Hunt + interview mode for placements
        </li>
      </ul>

      <div className="aside-stats">
        <div>
          <b>{allLessons.length}</b>
          <small>lessons</small>
        </div>
        <div>
          <b>{course.filter((m) => m.lessons.length).length}</b>
          <small>modules</small>
        </div>
        <div>
          <b>{PRACTICE.length}</b>
          <small>problems</small>
        </div>
        <div>
          <b>{ZOO.length}</b>
          <small>bugs to hunt</small>
        </div>
      </div>
      <p className="aside-foot">
        <Crown /> Start free. Every section has a free first lesson.
      </p>
    </div>
  );
}
