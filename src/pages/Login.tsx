import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { ThemeToggle } from '@/lib/theme';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Eye, EyeOff, GraduationCap, ShieldCheck } from 'lucide-react';
import { Logo } from '@/components/ui/Logo';
import { AuthSide } from '@/components/layout/AuthSide';
import { api, type Role, type Settings, type User } from '@/lib/api';

const HOME: Record<Role, string> = { student: '/app', admin: '/admin' };

export function AuthShell({ children, role }: { children: ReactNode; role: Role }) {
  return (
    <div className="auth">
      <div className="auth-form">
        <div className="auth-top">
          <Link to="/" className="auth-logo" aria-label="Step2Code home">
            <Logo />
          </Link>
          <ThemeToggle />
        </div>
        <div className="auth-inner">{children}</div>
      </div>
      <div className={`auth-side ${role}`}>
        <AuthSide key={role} role={role} />
      </div>
    </div>
  );
}

function RoleTabs({ role, onChange }: { role: Role; onChange: (r: Role) => void }) {
  return (
    <div className="role-toggle" role="tablist" aria-label="Account type">
      <button type="button" role="tab" aria-selected={role === 'student'} className={role === 'student' ? 'on' : ''} onClick={() => onChange('student')}>
        <GraduationCap /> Student
      </button>
      <button type="button" role="tab" aria-selected={role === 'admin'} className={role === 'admin' ? 'on' : ''} onClick={() => onChange('admin')}>
        <ShieldCheck /> Admin
      </button>
    </div>
  );
}

export function Password({ value, onChange, autoComplete, id }: { value: string; onChange: (v: string) => void; autoComplete: string; id: string }) {
  const [show, setShow] = useState(false);
  return (
    <span className="pw-field">
      <input className="input" id={id} type={show ? 'text' : 'password'} value={value} onChange={(e) => onChange(e.target.value)} autoComplete={autoComplete} placeholder="Enter your password" required />
      <button type="button" className="pw-eye" onClick={() => setShow((s) => !s)} aria-label={show ? 'Hide password' : 'Show password'}>
        {show ? <EyeOff /> : <Eye />}
      </button>
    </span>
  );
}

// ---------------------------------------------------------------------------
// log in
// ---------------------------------------------------------------------------

export function LoginPage() {
  const nav = useNavigate();
  const [sp, setSp] = useSearchParams();
  const role: Role = sp.get('role') === 'admin' ? 'admin' : 'student';
  const next = sp.get('next');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState<'' | 'login' | 'demo'>('');
  const [features, setFeatures] = useState<Settings['features']>();
  useEffect(() => {
    api<Settings>('/settings')
      .then((s) => setFeatures(s.features))
      .catch(() => setFeatures(undefined));
  }, []);
  const demoStudent = features?.demoStudent ?? false;
  const demoAdmin = features?.demoAdmin ?? false;

  const done = (u: User) => nav(next && next.startsWith(HOME[u.role]) ? next : HOME[u.role], { replace: true });
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setErr('');
    setBusy('login');
    try {
      const r = await api<{ user: User }>('/auth/login', { body: { role, email, password } });
      done(r.user);
    } catch (e2) {
      setErr((e2 as Error).message);
    } finally {
      setBusy('');
    }
  };
  const [askPw, setAskPw] = useState(false);
  const demo = async (r: Role, password?: string) => {
    // the demo admin is protected: ask for its password first (the server checks it)
    if (r === 'admin' && features?.demoAdminPassword && password === undefined) {
      setErr('');
      setAskPw(true);
      return;
    }
    setErr('');
    setBusy('demo');
    try {
      const res = await api<{ user: User }>('/auth/demo', { body: { role: r, password } });
      done(res.user);
    } catch (e2) {
      if (r === 'admin' && password !== undefined) throw e2;
      setErr((e2 as Error).message);
    } finally {
      setBusy('');
    }
  };

  return (
    <AuthShell role={role}>
      <div className="stack-sm">
        <h1>{role === 'student' ? 'Welcome back' : 'Admin sign in'}</h1>
        <p className="muted">{role === 'student' ? 'Log in to continue your streak.' : 'Manage students, plans and paid content.'}</p>
      </div>
      <RoleTabs
        role={role}
        onChange={(r) => {
          setErr('');
          setSp(r === 'admin' ? { role: 'admin' } : {});
        }}
      />
      <form className="stack-sm" style={{ gap: 18 }} onSubmit={submit}>
        <label className="field">
          {role === 'student' ? 'Email' : 'Admin email'}
          <input className="input" id="login-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder={role === 'student' ? 'you@college.edu' : 'admin@college.edu'} autoComplete="username" required />
        </label>
        <label className="field">
          <span className="field-row">
            Password
            <Link to={`/forgot-password${role === 'admin' ? '?role=admin' : ''}`} className="text-sm">
              Forgot password?
            </Link>
          </span>
          <Password id="login-password" value={password} onChange={setPassword} autoComplete="current-password" />
        </label>
        {err && (
          <div className="auth-error" role="alert">
            {err}
          </div>
        )}
        <button className="btn btn-primary btn-lg" type="submit" disabled={!!busy}>
          {busy === 'login' ? 'Logging in…' : role === 'student' ? 'Log in' : 'Log in as admin'}
        </button>
      </form>
      {(demoStudent || demoAdmin) && (
        <>
          <div className="or">or try a demo account</div>
          <div className={`demo-row ${demoStudent && demoAdmin ? '' : 'one'}`}>
            {demoStudent && (
              <button className={`btn btn-lg ${role === 'student' ? 'btn-secondary' : 'btn-ghost'}`} type="button" disabled={!!busy} onClick={() => void demo('student')}>
                <GraduationCap /> Demo student
              </button>
            )}
            {demoAdmin && (
              <button className={`btn btn-lg ${role === 'admin' ? 'btn-secondary' : 'btn-ghost'}`} type="button" disabled={!!busy} onClick={() => void demo('admin')}>
                <ShieldCheck /> Demo admin
              </button>
            )}
          </div>
        </>
      )}
      {askPw && <DemoAdminPassword onClose={() => setAskPw(false)} onSubmit={(pw) => demo('admin', pw)} />}
      <p className="text-sm muted" style={{ textAlign: 'center' }}>
        {role === 'student' ? (
          <>
            New here? <Link to="/register/student">Create a student account</Link>
          </>
        ) : (
          <>
            Need an admin account? <Link to="/register/admin">Register as admin</Link>
          </>
        )}
      </p>
    </AuthShell>
  );
}

// ---------------------------------------------------------------------------
// register
// ---------------------------------------------------------------------------

export function RegisterPage({ role }: { role: Role }) {
  const nav = useNavigate();
  const [f, setF] = useState({ name: '', email: '', password: '', confirm: '', college: '', department: 'CSE', year: '1', inviteCode: '' });
  const [consent, setConsent] = useState(false);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof f) => (v: string) => setF((x) => ({ ...x, [k]: v }));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setErr('');
    if (f.password.length < 8) return setErr('The password needs at least 8 characters.');
    if (f.password !== f.confirm) return setErr('The two passwords do not match.');
    if (!consent) return setErr('Please accept the Terms of Use and Privacy Policy to continue.');
    setBusy(true);
    try {
      const r = await api<{ user: User }>('/auth/register', { body: { role, ...f, consent } });
      nav(HOME[r.user.role], { replace: true });
    } catch (e2) {
      setErr((e2 as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell role={role}>
      <div className="stack-sm">
        <h1>{role === 'student' ? 'Create your student account' : 'Create an admin account'}</h1>
        <p className="muted">{role === 'student' ? 'Free to start. Your progress is saved to your account.' : 'Admin accounts need an invite code from the platform owner.'}</p>
      </div>
      <RoleTabs role={role} onChange={(r) => nav(`/register/${r}`)} />
      <form className="stack-sm" style={{ gap: 14 }} onSubmit={submit}>
        <label className="field">
          Full name
          <input className="input" value={f.name} onChange={(e) => set('name')(e.target.value)} autoComplete="name" placeholder={role === 'student' ? 'Aditi Kumar' : 'Prof. R. Iyer'} required />
        </label>
        <label className="field">
          Email
          <input className="input" type="email" value={f.email} onChange={(e) => set('email')(e.target.value)} autoComplete="email" placeholder="you@college.edu" required />
        </label>
        <label className="field">
          College
          <input className="input" value={f.college} onChange={(e) => set('college')(e.target.value)} autoComplete="organization" placeholder="Your college name" />
        </label>
        {role === 'student' && (
          <div className="auth-two">
            <label className="field">
              Department
              <select className="input" value={f.department} onChange={(e) => set('department')(e.target.value)}>
                {['CSE', 'IT', 'AI & DS', 'ECE', 'EEE', 'MECH', 'CIVIL', 'Other'].map((d) => (
                  <option key={d}>{d}</option>
                ))}
              </select>
            </label>
            <label className="field">
              Year
              <select className="input" value={f.year} onChange={(e) => set('year')(e.target.value)}>
                {['1', '2', '3', '4'].map((y) => (
                  <option key={y} value={y}>
                    Year {y}
                  </option>
                ))}
              </select>
            </label>
          </div>
        )}
        <div className="auth-two">
          <label className="field">
            Password
            <Password id="reg-password" value={f.password} onChange={set('password')} autoComplete="new-password" />
          </label>
          <label className="field">
            Confirm password
            <Password id="reg-confirm" value={f.confirm} onChange={set('confirm')} autoComplete="new-password" />
          </label>
        </div>
        {role === 'admin' && (
          <label className="field">
            Admin invite code
            <input className="input" value={f.inviteCode} onChange={(e) => set('inviteCode')(e.target.value)} placeholder="Given by the platform owner" required />
            <small className="muted">The platform owner sets this code on the server (ADMIN_INVITE_CODE).</small>
          </label>
        )}
        <label className="consent">
          <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} required />
          <span>
            I agree to the{' '}
            <Link to="/terms" target="_blank">
              Terms of Use
            </Link>
            ,{' '}
            <Link to="/privacy" target="_blank">
              Privacy Policy
            </Link>{' '}
            and{' '}
            <Link to="/refund" target="_blank">
              Refund Policy
            </Link>
            .{role === 'student' && ' If I am under 18, my parent or guardian has agreed too.'}
          </span>
        </label>
        {err && (
          <div className="auth-error" role="alert">
            {err}
          </div>
        )}
        <button className="btn btn-primary btn-lg" type="submit" disabled={busy}>
          {busy ? 'Creating account…' : role === 'student' ? 'Create student account' : 'Create admin account'}
        </button>
      </form>
      <p className="text-sm muted" style={{ textAlign: 'center' }}>
        Already have an account? <Link to={role === 'admin' ? '/login?role=admin' : '/login'}>Log in</Link>
      </p>
    </AuthShell>
  );
}

/** In-app popup: the demo admin opens only with the right password (checked on the server). */
function DemoAdminPassword({ onClose, onSubmit }: { onClose: () => void; onSubmit: (pw: string) => Promise<void> }) {
  const [pw, setPw] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, [onClose]);
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!pw) return setErr('Type the password.');
    setErr('');
    setBusy(true);
    try {
      await onSubmit(pw);
    } catch (e2) {
      setErr((e2 as Error).message);
      setPw('');
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="adm-drawer-wrap" role="dialog" aria-modal="true" aria-label="Demo admin password">
      <div className="adm-drawer-scrim" onClick={onClose} />
      <form className="adm-drawer demo-pw" onSubmit={submit}>
        <div className="adm-drawer-head">
          <div>
            <h2>
              <ShieldCheck /> Demo admin
            </h2>
            <p className="muted text-sm">This account can manage every student. Enter its password to open it.</p>
          </div>
        </div>
        <div className="adm-drawer-body">
          <label className="field">
            Password
            <Password id="demo-admin-pw" value={pw} onChange={setPw} autoComplete="off" />
          </label>
          {err && (
            <div className="auth-error" role="alert">
              {err}
            </div>
          )}
        </div>
        <div className="adm-drawer-foot">
          <button type="button" className="btn btn-ghost" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary" disabled={busy}>
            {busy ? 'Checking…' : 'Open demo admin'}
          </button>
        </div>
      </form>
    </div>
  );
}
