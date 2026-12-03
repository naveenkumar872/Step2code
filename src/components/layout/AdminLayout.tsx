import { useEffect, useState } from 'react';
import { ThemeToggle } from '@/lib/theme';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { Activity, BellRing, ChartNoAxesColumn, IndianRupee, LayoutDashboard, LogOut, Menu, ScrollText, ShieldCheck, Users, Wallet } from 'lucide-react';
import { Logo } from '@/components/ui/Logo';
import { useAdmin } from '@/lib/session';
import { api, initials } from '@/lib/api';

const NAV = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/students', label: 'Students', icon: Users },
  { to: '/admin/payments', label: 'Payment requests', icon: Wallet },
  { to: '/admin/insights', label: 'Class insights', icon: ChartNoAxesColumn },
  { to: '/admin/pricing', label: 'Plans & pricing', icon: IndianRupee },
  { to: '/admin/audit', label: 'Audit log', icon: ScrollText },
  { to: '/admin/system', label: 'System health', icon: Activity },
];

/** The admin area. Only admins get here (see AdminGate); it shares nothing with the student area. */
export function AdminLayout() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const { user, logout } = useAdmin();
  useEffect(() => {
    setOpen(false);
    window.scrollTo(0, 0);
  }, [pathname]);

  // red badge: how many UPI payments wait for approval (checked every minute and after each approve / reject)
  const [pending, setPending] = useState(0);
  useEffect(() => {
    const check = () =>
      api<{ pending: number }>('/admin/payments/count')
        .then((r) => setPending(r.pending))
        .catch(() => {});
    void check();
    const t = setInterval(check, 60000);
    window.addEventListener('s2c-payments', check);
    window.addEventListener('focus', check);
    return () => {
      clearInterval(t);
      window.removeEventListener('s2c-payments', check);
      window.removeEventListener('focus', check);
    };
  }, []);

  return (
    <div className="app admin-app">
      <aside className={`sidebar ${open ? 'open' : ''}`} aria-label="Admin navigation">
        <Link to="/admin" className="admin-brand">
          <Logo />
          <span className="admin-badge">
            <ShieldCheck /> Admin
          </span>
        </Link>
        <nav className="nav-group">
          <div className="nav-heading">Manage</div>
          {NAV.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <Icon aria-hidden />
              {label}
              {to === '/admin/payments' && pending > 0 && (
                <span className="nav-badge" aria-label={`${pending} waiting`}>
                  {pending}
                </span>
              )}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-user" style={{ marginTop: 'auto' }}>
          <span className="avatar admin">{initials(user.name)}</span>
          <div className="meta">
            <b>{user.name}</b>
            <span>{user.college || user.email}</span>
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
          <b className="admin-top">Step2Code admin</b>
          <div className="topbar-right">
            <span className="stat-pill" title="Signed in as admin">
              <ShieldCheck aria-hidden /> {user.email}
            </span>
            <Link to="/admin/payments" className={`icon-btn top-bell ${pending ? 'on' : ''}`} aria-label={pending ? `${pending} payment requests waiting` : 'Payment requests'} title={pending ? `${pending} payment request${pending > 1 ? 's' : ''} waiting` : 'No payment waiting'}>
              <BellRing />
              {pending > 0 && <span className="nav-badge">{pending}</span>}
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
