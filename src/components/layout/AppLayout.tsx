import { useEffect, useState } from 'react';
import { ThemeToggle } from '@/lib/theme';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { Brain, Bug, ChartNoAxesColumn, Crown, Flame, GraduationCap, House, LogOut, Menu, Puzzle, Search, Sparkles, SquareTerminal, Zap, FolderCode } from 'lucide-react';
import { Logo } from '@/components/ui/Logo';
import { ProgressBar } from '@/components/ui/Card';
import { useProgress, XP_PER_LEVEL } from '@/lib/progress';
import { useStudent } from '@/lib/session';
import { useRegisterSummary } from '@/lib/stats';
import { daysLeft, fmtDate, initials, PLAN_NAME } from '@/lib/api';

const NAV = [
  {
    heading: 'Learn',
    items: [
      { to: '/app', label: 'Dashboard', icon: House, end: true },
      { to: '/app/learn', label: 'C course', icon: GraduationCap },
      { to: '/app/logic', label: 'Logic gym', icon: Brain },
      { to: '/app/problems', label: 'Problems', icon: Puzzle },
      { to: '/app/debug', label: 'Debug lab', icon: Bug },
    ],
  },
  {
    heading: 'You',
    items: [
      { to: '/app/progress', label: 'My progress', icon: ChartNoAxesColumn },
      { to: '/app/programs', label: 'My programs', icon: FolderCode },
      { to: '/app/pricing', label: 'Plans', icon: Crown },
    ],
  },
];

/** The student area. Only students get here (see StudentGate). */
export function AppLayout() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const { xp, streak, level } = useProgress();
  const { user, settings, logout } = useStudent();
  useRegisterSummary();

  useEffect(() => {
    setOpen(false);
    window.scrollTo(0, 0);
  }, [pathname]);

  const left = daysLeft(user.planExpiresAt);
  const ending = user.plan !== 'free' && left <= 7;
  const ended = !!user.planExpired;
  const showUpgrade = settings.paywall && (user.plan !== 'premium' || ending);
  const upTitle = ended ? `Renew ${PLAN_NAME[user.paidPlan ?? 'basic']}` : ending ? 'Renew soon' : user.plan === 'free' ? 'Unlock everything' : 'Go Premium';
  const upText = ended
    ? `Your plan ended on ${fmtDate(user.planExpiresAt!)}`
    : ending
      ? `${PLAN_NAME[user.plan]} ends in ${left} day${left === 1 ? '' : 's'}`
      : user.plan === 'free'
        ? `From ₹${settings.prices.basic} for ${settings.planMonths ?? 3} months`
        : 'Logic gym + Bug Hunt';

  return (
    <div className="app">
      <aside className={`sidebar ${open ? 'open' : ''}`} aria-label="Main navigation">
        <Link to="/app">
          <Logo />
        </Link>

        {NAV.map((group) => (
          <nav className="nav-group" key={group.heading}>
            <div className="nav-heading">{group.heading}</div>
            {group.items.map(({ to, label, icon: Icon, end }) => (
              <NavLink key={to} to={to} end={end} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                <Icon aria-hidden />
                {label}
              </NavLink>
            ))}
          </nav>
        ))}

        {showUpgrade && (
          <Link to="/app/pricing" className={`sidebar-upgrade ${ended || ending ? 'warn' : ''}`}>
            <Sparkles />
            <span>
              <b>{upTitle}</b>
              <small>{upText}</small>
            </span>
          </Link>
        )}

        <div className="sidebar-card">
          <div className="row" style={{ justifyContent: 'space-between' }}>
            <b>Level {level}</b>
            <span className="muted tabular">
              {xp % XP_PER_LEVEL} / {XP_PER_LEVEL} XP
            </span>
          </div>
          <ProgressBar value={((xp % XP_PER_LEVEL) / XP_PER_LEVEL) * 100} />
          <span className="muted text-xs">{XP_PER_LEVEL - (xp % XP_PER_LEVEL)} XP to level {level + 1}.</span>
        </div>

        <div className="sidebar-user">
          <span className="avatar">{initials(user.name)}</span>
          <div className="meta">
            <b>{user.name}</b>
            <span>
              {[user.department, user.year && `Year ${user.year}`].filter(Boolean).join(' · ') || user.email} · <span className={`plan-chip ${user.plan}`} title={user.planExpiresAt && user.plan !== 'free' ? `until ${fmtDate(user.planExpiresAt)}` : undefined}>{PLAN_NAME[user.plan]}</span>
            </span>
          </div>
          <button className="icon-btn" aria-label="Log out" title="Log out" style={{ marginLeft: 'auto' }} onClick={() => void logout()}>
            <LogOut />
          </button>
        </div>
      </aside>
      <div className={`scrim ${open ? 'open' : ''}`} onClick={() => setOpen(false)} />

      <div className="main">
        <header className="topbar">
          <button className="icon-btn menu-btn" aria-label="Open menu" onClick={() => setOpen(true)}>
            <Menu />
          </button>
          <div className="topbar-search">
            <Search aria-hidden />
            Search problems and concepts
            <kbd>Ctrl K</kbd>
          </div>
          <div className="topbar-right">
            <span className="stat-pill streak" title="Days in a row with some practice">
              <Flame aria-hidden />
              {streak}
              <span className="lbl">day streak</span>
            </span>
            <span className="stat-pill xp" title="Experience points">
              <Zap aria-hidden />
              {xp}
              <span className="lbl">XP</span>
            </span>
            <Link to="/app/playground" className="icon-btn" aria-label="C playground: write and run your own C" title="C playground: write and run your own C">
              <SquareTerminal />
            </Link>
            <ThemeToggle />
          </div>
        </header>
        <main className="content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
