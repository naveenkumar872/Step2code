import { useEffect, useState } from 'react';
import { ThemeToggle } from '@/lib/theme';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BadgeCheck,
  Brain,
  Bug,
  ChartNoAxesColumn,
  Check,
  Clock,
  Crown,
  Flame,
  GraduationCap,
  IndianRupee,
  Laptop,
  Lock,
  Menu,
  Plus,
  Puzzle,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Timer,
  Users,
  X,
  Zap,
} from 'lucide-react';
import { Logo } from '@/components/ui/Logo';
import { TutorCard, TutorMark } from '@/components/ui/TutorCard';
import { highlight } from '@/lib/highlight';
import { allLessons, course } from '@/data/course';
import { PRACTICE } from '@/data/practice';
import { WORKED } from '@/data/worked';
import { TRACKS } from '@/data/gym/tracks';
import { ZOO } from '@/data/debug/zoo';
import { FIX, READ, SPOT, TRACE } from '@/data/debug/tracks';
import { AUTO, OUTPUT } from '@/data/debug/interview';

// ---------------------------------------------------------------------------
// content
// ---------------------------------------------------------------------------

const PAINS = [
  { q: "I don't know where to start.", p: 'Students read a question and freeze. Nobody taught them a method for breaking it down.' },
  { q: "I understand the answer, but I can't write it.", p: 'They can explain the logic in words, but turning it into code feels like a different language.' },
  { q: 'The error scares me.', p: 'A red compiler error looks like failure. Most beginners quit at the first message they cannot read.' },
  { q: 'Why do I even need this?', p: 'Printing star patterns does not feel useful. Without a reason, there is no motivation to practise.' },
];

const METHOD = [
  { n: '01', t: 'Understand', d: 'Name the inputs, the output and what the question really asks.', ex: 'Inputs: prices, friends. Output: share.' },
  { n: '02', t: 'Solve by hand', d: "Work one example on paper. If you can't do it by hand, you can't code it.", ex: '50 + 75 = 125, 125 ÷ 5 = ₹25' },
  { n: '03', t: 'Plan in English', d: 'Write the solution as ordered steps in plain words. This is the algorithm.', ex: 'Add → count → divide → print' },
  { n: '04', t: 'Edge cases', d: 'Ask what could break it: zero, negative, empty, very large.', ex: 'What if friends = 0?' },
  { n: '05', t: 'Write the C code', d: 'Each English step becomes one or two lines of C.', ex: 'float share = total / friends;' },
  { n: '06', t: 'Test & dry run', d: 'Run every test, then trace it line by line to see why it works.', ex: '5 tests ✓  trace table ✓' },
];

const RUN_CODE = ['#include <stdio.h>', '', 'int main() {', '    int attended = 42, total = 52;', '    float pct = attended * 100.0 / total;', '    printf("%.1f%%\\n", pct);', '    return 0;', '}'];

const FAQ = [
  { q: 'Who is Step2Code for?', a: 'First-year B.Tech, BCA and B.Sc students who are new to programming, especially those who feel lost or uninterested in their first coding course.' },
  { q: 'Which programming language does it teach?', a: 'C, because most Indian university first-year syllabi use it. The thinking method (understand, plan, edge cases, test) works for any language.' },
  { q: 'Do students need to install anything?', a: 'No. The C programs run right in the browser, one line at a time, on any laptop or phone with a modern browser.' },
  { q: 'How much time does it need each day?', a: 'About 15 minutes: one logic workout and one lesson or problem. Short daily practice beats long weekend sessions.' },
  { q: 'Is it free?', a: 'You can start free: the first item of every section is always open. Basic unlocks the whole C course and Problems for 3 months; Premium adds Logic gym and Bug Hunt with interview prep.' },
  { q: 'Can a college use it for a whole class?', a: 'Yes. Admins get a dashboard with every student’s progress and plan, class insights, and one switch to decide what is free.' },
];

// ---------------------------------------------------------------------------
// helpers
// ---------------------------------------------------------------------------

/** Is a student already signed in? Then the home page offers their dashboard instead of "Log in". */
function useSignedInStudent() {
  const [name, setName] = useState<string | null>(null);
  useEffect(() => {
    fetch('/api/auth/me?role=student', { credentials: 'same-origin' })
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { user?: { name: string } } | null) => setName(d?.user?.name ?? null))
      .catch(() => setName(null));
  }, []);
  return name;
}

function usePrices() {
  const [p, setP] = useState({ basic: 50, premium: 100 });
  useEffect(() => {
    fetch('/api/settings')
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { prices?: { basic: number; premium: number } } | null) => d?.prices && setP(d.prices))
      .catch(() => {});
  }, []);
  return p;
}

/** One click: sign in as the demo student and open the dashboard. */
function useDemo() {
  const nav = useNavigate();
  const [busy, setBusy] = useState(false);
  const go = async () => {
    setBusy(true);
    try {
      const r = await fetch('/api/auth/demo', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: '{"role":"student"}' });
      nav(r.ok ? '/app' : '/login');
    } catch {
      nav('/login');
    } finally {
      setBusy(false);
    }
  };
  return { go, busy };
}

// ---------------------------------------------------------------------------
// hero preview: a C program that runs by itself
// ---------------------------------------------------------------------------

/** Line by line: which line is lit, what memory holds, what was printed, what Bit says. */
const FRAMES = [
  { line: 2, mem: [], out: '', say: 'main() starts. Watch each line run.' },
  { line: 3, mem: [['attended', '42'], ['total', '52']], out: '', say: 'Two boxes: attended = 42, total = 52.' },
  { line: 4, mem: [['attended', '42'], ['total', '52'], ['pct', '80.8']], out: '', say: '42 × 100.0 ÷ 52 = 80.8 (100.0 keeps the decimals).' },
  { line: 5, mem: [['attended', '42'], ['total', '52'], ['pct', '80.8']], out: '80.8%', say: 'printf shows it: 80.8%. You can skip 4 classes!' },
];

function HeroRun() {
  const [k, setK] = useState(0);
  useEffect(() => {
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduce) {
      setK(FRAMES.length - 1);
      return;
    }
    const t = window.setInterval(() => setK((x) => (x + 1) % FRAMES.length), 2200);
    return () => window.clearInterval(t);
  }, []);
  const f = FRAMES[k];
  return (
    <div className="lp-run" aria-label="A C program running line by line">
      <div className="lp-window">
        <div className="lp-window-bar">
          <i />
          <i />
          <i />
          <span>attendance.c</span>
          <span className="lp-live">
            <span /> running
          </span>
        </div>
        <div className="lp-window-body">
          <div className="lp-code">
            {RUN_CODE.map((l, i) => (
              <div key={i} className={`lp-line ${i === f.line ? 'on' : ''}`}>
                <span>{i + 1}</span>
                <code>{l ? highlight(l, 'c') : ' '}</code>
              </div>
            ))}
          </div>
          <div className="lp-side">
            <small>Memory</small>
            <div className="lp-mem">
              {f.mem.length === 0 && <span className="lp-empty">no boxes yet</span>}
              {f.mem.map(([n, v]) => (
                <span key={n} className={`lp-box ${f.line === 3 || (f.line === 4 && n === 'pct') ? 'new' : ''}`}>
                  <b>{v}</b>
                  <small>{n}</small>
                </span>
              ))}
            </div>
            <small>Output</small>
            <div className="lp-term">
              <span>$ ./attendance</span>
              <b key={f.out}>{f.out}</b>
            </div>
          </div>
        </div>
      </div>
      <TutorCard text={f.say} context={`line ${f.line + 1}`} step={k} steps={FRAMES.length} done={k === FRAMES.length - 1} />
    </div>
  );
}

// ---------------------------------------------------------------------------
// page
// ---------------------------------------------------------------------------

export function LandingPage() {
  const student = useSignedInStudent();
  const prices = usePrices();
  const demo = useDemo();
  const [menu, setMenu] = useState(false);
  const modules = course.filter((m) => m.lessons.length);
  const puzzles = TRACKS.reduce((s, t) => s + (t.count ?? 0), 0);
  const debugCount = ZOO.length + SPOT.length + READ.length + TRACE.length + FIX.length + OUTPUT.length + AUTO.length;

  const NAV = [
    ['#method', 'Method'],
    ['#learn', 'What you learn'],
    ['#interview', 'Interview prep'],
    ['#colleges', 'For colleges'],
    ['#pricing', 'Pricing'],
    ['#faq', 'FAQ'],
  ];

  return (
    <div className="lp">
      {/* ---------------- nav ---------------- */}
      <header className="lp-nav">
        <div className="lp-container lp-nav-in">
          <Link to="/" aria-label="Step2Code home">
            <Logo />
          </Link>
          <nav className={`lp-links ${menu ? 'open' : ''}`} aria-label="Sections">
            {NAV.map(([h, t]) => (
              <a key={h} href={h} onClick={() => setMenu(false)}>
                {t}
              </a>
            ))}
          </nav>
          <div className="lp-cta">
            <ThemeToggle />
            {student ? (
              <Link to="/app" className="btn btn-primary">
                Go to my dashboard
              </Link>
            ) : (
              <>
                <Link to="/login" className="btn btn-ghost lp-hide-sm">
                  Log in
                </Link>
                <Link to="/register/student" className="btn btn-primary">
                  Start free
                </Link>
              </>
            )}
            <button className="icon-btn lp-menu" aria-label={menu ? 'Close menu' : 'Open menu'} onClick={() => setMenu((m) => !m)}>
              {menu ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </header>

      {/* ---------------- hero ---------------- */}
      <section className="lp-hero">
        <div className="lp-container lp-hero-in">
          <div className="lp-hero-text">
            <span className="lp-pill">
              <Sparkles /> Built for first-year students in India
            </span>
            <h1>
              Learn to <em>think</em> before you code.
            </h1>
            <p className="lp-lead">
              Step2Code teaches C the way your brain learns: understand the question, solve it by hand, plan in plain English, and then watch your code run, one line at a time, with Bit, your AI tutor.
            </p>
            <div className="lp-actions">
              {student ? (
                <Link to="/app" className="btn btn-white btn-lg">
                  Continue learning, {student.split(' ')[0]} <ArrowRight />
                </Link>
              ) : (
                <>
                  <Link to="/register/student" className="btn btn-white btn-lg">
                    Start learning free <ArrowRight />
                  </Link>
                  <button className="btn btn-glass btn-lg" onClick={() => void demo.go()} disabled={demo.busy}>
                    {demo.busy ? 'Opening the demo…' : 'Try the demo, no sign-up'}
                  </button>
                </>
              )}
            </div>
            <div className="lp-trust">
              <span>
                <Laptop /> Runs in the browser
              </span>
              <span>
                <Smartphone /> Works on phones
              </span>
              <span>
                <BadgeCheck /> Free first lesson in every section
              </span>
            </div>
          </div>
          <HeroRun />
        </div>
        <div className="lp-container">
          <div className="lp-stats">
            {[
              [allLessons.length, 'animated C lessons'],
              [modules.length, 'modules, basics to linked lists'],
              [puzzles, 'logic puzzles'],
              [PRACTICE.length + 3, 'step-by-step problems'],
              [debugCount, 'debugging & interview tasks'],
            ].map(([n, t]) => (
              <div key={String(t)}>
                <b>{n}</b>
                <span>{t}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- the problem ---------------- */}
      <section className="lp-section">
        <div className="lp-container">
          <div className="lp-head">
            <span className="lp-over">The problem</span>
            <h2>Most beginners don&apos;t fail at coding. They fail before it.</h2>
            <p>College courses start with syntax. But the real gaps come earlier: interest, logic and a method to approach a question.</p>
          </div>
          <div className="lp-pains">
            {PAINS.map((p, i) => (
              <div className="lp-pain" key={p.q}>
                <span className="lp-pain-n">{i + 1}</span>
                <q>{p.q}</q>
                <p>{p.p}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- method ---------------- */}
      <section className="lp-section lp-alt" id="method">
        <div className="lp-container">
          <div className="lp-head center">
            <span className="lp-over">The method</span>
            <h2>The same six steps for every question</h2>
            <p>Students practise one repeatable process until approaching a new problem feels automatic.</p>
          </div>
          <div className="lp-method">
            {METHOD.map((m) => (
              <div className="lp-step" key={m.n}>
                <span className="lp-step-n">{m.n}</span>
                <h3>{m.t}</h3>
                <p>{m.d}</p>
                <code className="lp-step-ex">{m.ex}</code>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- what you learn ---------------- */}
      <section className="lp-section" id="learn">
        <div className="lp-container">
          <div className="lp-head">
            <span className="lp-over">What you learn</span>
            <h2>Four areas that make you a real programmer</h2>
            <p>Interest first, then concepts, logic, approach, code, debugging and daily practice: in the right order.</p>
          </div>
          <div className="lp-areas">
            {[
              { icon: GraduationCap, c: 'blue', t: 'C course', n: `${modules.length} modules · ${allLessons.length} lessons`, d: 'Every concept as an animation first: boxes for variables, a robot that runs your loop, memory you can see. Then the full C program, line by line.' },
              { icon: Brain, c: 'purple', t: 'Logic gym', n: `${puzzles} puzzles`, d: 'Patterns, thinking strategies, challenges and number series. Short daily workouts that train the brain before the fingers.' },
              { icon: Puzzle, c: 'green', t: 'Problems', n: `${WORKED.length} worked + ${PRACTICE.length} practice`, d: 'Real student problems (temperature, grades, prime check…) solved with the 6-step method, with hints and tests.' },
              { icon: Bug, c: 'amber', t: 'Bug Hunt', n: `${ZOO.length}-bug zoo · ${debugCount} tasks`, d: 'Read compiler errors, spot the bug, trace expected vs actual, and fix real programs: the skill nobody teaches.' },
            ].map((a) => (
              <div key={a.t} className={`lp-area ${a.c}`}>
                <span className="lp-area-icon">
                  <a.icon />
                </span>
                <h3>{a.t}</h3>
                <span className="lp-area-n">{a.n}</span>
                <p>{a.d}</p>
              </div>
            ))}
          </div>
          <div className="lp-modules">
            {modules.map((m) => (
              <div key={m.id} className="lp-mod">
                <span>{m.number}</span>
                <div>
                  <b>{m.title}</b>
                  <small>{m.lessons.length} lessons</small>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- interview ---------------- */}
      <section className="lp-section lp-dark" id="interview">
        <div className="lp-container lp-split">
          <div>
            <span className="lp-over light">Placement ready</span>
            <h2>Practise the debugging round before the real one</h2>
            <p className="lp-dark-p">The same kinds of questions TCS, Infosys, Wipro and AMCAT ask, with every answer explained and run line by line.</p>
            <ul className="lp-checks light">
              <li>
                <Check /> <b>Predict the output:</b> {OUTPUT.length} classic C traps (++, precedence, switch, bitwise…)
              </li>
              <li>
                <Check /> <b>Automata Fix:</b> {AUTO.length} timed problems with hidden test cases
              </li>
              <li>
                <Check /> <b>Mock test:</b> 10 questions in 20 minutes, with a score and what to revise
              </li>
            </ul>
          </div>
          <div className="lp-quiz" aria-hidden>
            <div className="lp-quiz-head">
              <span>
                <Timer /> 19:42
              </span>
              <span>Question 3 of 10</span>
            </div>
            <div className="lp-code small">
              {['int i = 5;', 'printf("%d ", i++);', 'printf("%d", i);'].map((l, i) => (
                <div key={i} className="lp-line">
                  <span>{i + 1}</span>
                  <code>{highlight(l, 'c')}</code>
                </div>
              ))}
            </div>
            <b className="lp-quiz-q">What will this print?</b>
            <div className="lp-quiz-opts">
              {['6 6', '5 5', '5 6', '6 7'].map((o, i) => (
                <span key={o} className={i === 2 ? 'right' : ''}>
                  <i>{String.fromCharCode(65 + i)}</i> {o}
                </span>
              ))}
            </div>
            <div className="lp-quiz-why">
              <Zap /> i++ uses the OLD value, then adds 1.
            </div>
          </div>
        </div>
      </section>

      {/* ---------------- habits ---------------- */}
      <section className="lp-section">
        <div className="lp-container">
          <div className="lp-head center">
            <span className="lp-over">Built to keep you going</span>
            <h2>Small steps, every day</h2>
          </div>
          <div className="lp-features">
            {[
              { icon: Flame, t: 'Streaks and XP', d: 'A daily goal, a streak and levels that make 15 minutes a day a habit.' },
              { icon: ChartNoAxesColumn, t: 'Your progress, visible', d: 'Skills radar, activity calendar, badges and mock-test history.' },
              { icon: Bug, t: 'Errors in plain language', d: 'Every gcc error and warning explained in one simple sentence, with the fix.' },
              { icon: Clock, t: '15 minutes a day', d: 'One logic workout and one lesson. Short practice beats long weekends.' },
            ].map(({ icon: Icon, t, d }) => (
              <div key={t} className="lp-feature">
                <span>
                  <Icon />
                </span>
                <h3>{t}</h3>
                <p>{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- colleges ---------------- */}
      <section className="lp-section lp-alt" id="colleges">
        <div className="lp-container lp-split">
          <div>
            <span className="lp-over">For colleges</span>
            <h2>Know who is stuck before the exam does</h2>
            <ul className="lp-checks">
              <li>
                <Users /> Every student’s plan, XP, lessons, problems and last active
              </li>
              <li>
                <ChartNoAxesColumn /> Class insights: the topics where most students get stuck
              </li>
              <li>
                <Lock /> One switch to decide what is free and what is paid
              </li>
              <li>
                <IndianRupee /> Set your own prices for Basic and Premium
              </li>
            </ul>
            <Link to="/login?role=admin" className="btn btn-primary" style={{ marginTop: 24 }}>
              Admin login <ArrowRight />
            </Link>
          </div>
          <div className="lp-admin-card" aria-hidden>
            <div className="lp-admin-top">
              <span className="lp-admin-lock">
                <Lock />
              </span>
              <span>
                <b>Paid content</b>
                <small>First item of every section stays free</small>
              </span>
              <span className="lp-switch" />
            </div>
            <div className="lp-admin-title">Where CSE-A gets stuck</div>
            {[
              ['Loops: nested patterns', 61],
              ['Edge cases', 48],
              ['If / else with && and ||', 22],
              ['Variables and input', 9],
            ].map(([t, v]) => (
              <div className="lp-admin-row" key={t}>
                <div>
                  <span>{t}</span>
                  <b>{v}%</b>
                </div>
                <span className="lp-admin-bar">
                  <span style={{ width: `${v}%` }} className={Number(v) > 40 ? 'hot' : ''} />
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- pricing ---------------- */}
      <section className="lp-section" id="pricing">
        <div className="lp-container">
          <div className="lp-head center">
            <span className="lp-over">Pricing</span>
            <h2>Start free. Upgrade when you are ready.</h2>
            <p>One payment unlocks your plan for 3 months. No auto-renew, no hidden charges. Upgrading from Basic costs only the difference.</p>
          </div>
          <div className="lp-prices">
            {[
              { id: 'free', icon: ShieldCheck, name: 'Free', price: '₹0', tag: 'forever', items: ['First lesson of every C module', 'First problem and worked example', 'First Logic gym track + daily workout', 'First item of every Bug Hunt part'] },
              { id: 'basic', icon: Sparkles, name: 'Basic', price: `₹${prices.basic}`, tag: 'for 3 months', items: ['All 9 C modules, every lesson', 'All Problems with the 6-step method', 'Animated lessons, trace tables, code labs', 'Progress saved to your account'] },
              { id: 'premium', icon: Crown, name: 'Premium', price: `₹${prices.premium}`, tag: 'for 3 months', items: ['Everything in Basic', 'Module 10+: advanced DSA', 'Logic gym: every track', 'Bug Hunt: zoo + 4 practice tracks', 'Interview mode + mock tests'] },
            ].map((p) => (
              <div key={p.id} className={`lp-price ${p.id}`}>
                {p.id === 'premium' && <span className="lp-ribbon">Best value</span>}
                <div className="lp-price-head">
                  <span className="lp-price-icon">
                    <p.icon />
                  </span>
                  <b>{p.name}</b>
                </div>
                <div className="lp-price-amt">
                  {p.price} <small>{p.tag}</small>
                </div>
                <ul>
                  {p.items.map((x) => (
                    <li key={x}>
                      <Check /> {x}
                    </li>
                  ))}
                </ul>
                <Link to={student ? '/app/pricing' : '/register/student'} className={`btn ${p.id === 'premium' ? 'btn-primary' : 'btn-secondary'}`}>
                  {p.id === 'free' ? 'Start free' : `Get ${p.name}`}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- faq ---------------- */}
      <section className="lp-section lp-alt" id="faq">
        <div className="lp-container">
          <div className="lp-head center">
            <span className="lp-over">FAQ</span>
            <h2>Frequently asked questions</h2>
          </div>
          <div className="lp-faq">
            {FAQ.map((f) => (
              <details key={f.q}>
                <summary>
                  {f.q}
                  <Plus aria-hidden />
                </summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- final cta ---------------- */}
      <section className="lp-section">
        <div className="lp-container">
          <div className="lp-band">
            <div>
              <h2>Start with one lesson today</h2>
              <p>It takes 10 minutes. By the end you will have run your first real C program, and understood every line of it.</p>
            </div>
            <div className="lp-band-actions">
              <Link to={student ? '/app' : '/register/student'} className="btn btn-white btn-lg">
                {student ? 'Go to my dashboard' : 'Create a free account'} <ArrowRight />
              </Link>
              {!student && (
                <button className="btn btn-glass btn-lg" onClick={() => void demo.go()} disabled={demo.busy}>
                  Try the demo
                </button>
              )}
            </div>
            <span className="lp-band-mark" aria-hidden>
              <TutorMark size={120} />
            </span>
          </div>
        </div>
      </section>

      {/* ---------------- footer ---------------- */}
      <footer className="lp-footer">
        <div className="lp-container">
          <div className="lp-footer-grid">
            <div className="stack-sm">
              <Logo />
              <p className="muted" style={{ maxWidth: 300 }}>
                Helping first-year students learn to think, approach and code in C.
              </p>
            </div>
            <div>
              <h4>Learn</h4>
              <ul>
                <li>
                  <a href="#method">The method</a>
                </li>
                <li>
                  <a href="#learn">What you learn</a>
                </li>
                <li>
                  <a href="#interview">Interview prep</a>
                </li>
              </ul>
            </div>
            <div>
              <h4>Colleges</h4>
              <ul>
                <li>
                  <Link to="/login?role=admin">Admin login</Link>
                </li>
                <li>
                  <Link to="/register/admin">Register as admin</Link>
                </li>
                <li>
                  <a href="#pricing">Pricing</a>
                </li>
              </ul>
            </div>
            <div>
              <h4>Account</h4>
              <ul>
                <li>
                  <Link to="/login">Student login</Link>
                </li>
                <li>
                  <Link to="/register/student">Create an account</Link>
                </li>
                <li>
                  <a href="#faq">FAQ</a>
                </li>
                <li>
                  <Link to="/contact">Contact us</Link>
                </li>
              </ul>
            </div>
          </div>
          <div className="lp-footer-bottom">
            <span>© 2026 Step2Code</span>
            <span className="lp-legal-links">
              <Link to="/privacy">Privacy Policy</Link>
              <Link to="/terms">Terms of Use</Link>
              <Link to="/refund">Refund Policy</Link>
              <Link to="/shipping">Delivery Policy</Link>
              <Link to="/contact">Contact Us</Link>
            </span>
            <span>Made for students in India 🇮🇳</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
