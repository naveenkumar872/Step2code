import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { CheckCircle2, MailCheck } from 'lucide-react';
import { api, type Role } from '@/lib/api';
import { AuthShell, Password } from '@/pages/Login';

// ---------------------------------------------------------------------------
// forgot password: ask for a reset link by email
// ---------------------------------------------------------------------------

export function ForgotPasswordPage() {
  const [sp] = useSearchParams();
  const role: Role = sp.get('role') === 'admin' ? 'admin' : 'student';
  const [email, setEmail] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setErr('');
    setBusy(true);
    try {
      await api('/auth/forgot', { body: { email, role } });
      setSent(true);
    } catch (e2) {
      setErr((e2 as Error).message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <AuthShell role={role}>
      <div className="stack-sm">
        <h1>Forgot your password?</h1>
        <p className="muted">Type the email you signed up with. We will send you a link to set a new password.</p>
      </div>
      {sent ? (
        <div className="auth-ok" role="status">
          <MailCheck />
          <div>
            <strong>Check your email</strong>
            <p className="text-sm">
              If an account exists for <b>{email}</b>, a reset link is on its way. It works once and expires in about an hour. Also look in the Spam folder.
            </p>
          </div>
        </div>
      ) : (
        <form className="stack-sm" style={{ gap: 18 }} onSubmit={submit}>
          <label className="field">
            Email
            <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@college.edu" autoComplete="email" required autoFocus />
          </label>
          {err && (
            <div className="auth-error" role="alert">
              {err}
            </div>
          )}
          <button className="btn btn-primary btn-lg" type="submit" disabled={busy}>
            {busy ? 'Sending…' : 'Send reset link'}
          </button>
        </form>
      )}
      <p className="text-sm muted" style={{ textAlign: 'center' }}>
        Remembered it? <Link to={role === 'admin' ? '/login?role=admin' : '/login'}>Back to log in</Link>
      </p>
    </AuthShell>
  );
}

// ---------------------------------------------------------------------------
// reset password: the email link lands here with #access_token=…&type=recovery
// ---------------------------------------------------------------------------

function readRecoveryHash(): { token: string; error: string } {
  const h = new URLSearchParams(window.location.hash.replace(/^#/, ''));
  const token = h.get('type') === 'recovery' ? (h.get('access_token') ?? '') : '';
  const error = h.get('error_description') ?? (h.get('error') ? 'This reset link is not valid.' : '');
  return { token, error: error.replace(/\+/g, ' ') };
}

export function ResetPasswordPage() {
  const nav = useNavigate();
  const [{ token, error }] = useState(readRecoveryHash);
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [doneRole, setDoneRole] = useState<Role | null>(null);
  // take the token out of the address bar so it is not left in the browser history
  useEffect(() => {
    if (window.location.hash) window.history.replaceState(null, '', window.location.pathname);
  }, []);
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setErr('');
    if (password.length < 8) return setErr('The password needs at least 8 characters.');
    if (password !== confirm) return setErr('The two passwords do not match.');
    setBusy(true);
    try {
      const r = await api<{ role: Role }>('/auth/reset', { body: { accessToken: token, password } });
      setDoneRole(r.role);
    } catch (e2) {
      setErr((e2 as Error).message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <AuthShell role={doneRole ?? 'student'}>
      <div className="stack-sm">
        <h1>Set a new password</h1>
        <p className="muted">Choose a password with at least 8 characters.</p>
      </div>
      {doneRole ? (
        <>
          <div className="auth-ok" role="status">
            <CheckCircle2 />
            <div>
              <strong>Password changed</strong>
              <p className="text-sm">You can now log in with your new password.</p>
            </div>
          </div>
          <button className="btn btn-primary btn-lg" type="button" onClick={() => nav(doneRole === 'admin' ? '/login?role=admin' : '/login', { replace: true })}>
            Go to log in
          </button>
        </>
      ) : !token ? (
        <>
          <div className="auth-error" role="alert">
            {error || 'This page needs the link from the reset email. Open the newest email we sent, or ask for a new link.'}
          </div>
          <Link className="btn btn-primary btn-lg" to="/forgot-password">
            Get a new reset link
          </Link>
        </>
      ) : (
        <form className="stack-sm" style={{ gap: 18 }} onSubmit={submit}>
          <label className="field">
            New password
            <Password id="new-password" value={password} onChange={setPassword} autoComplete="new-password" />
          </label>
          <label className="field">
            Confirm new password
            <Password id="new-confirm" value={confirm} onChange={setConfirm} autoComplete="new-password" />
          </label>
          {err && (
            <div className="auth-error" role="alert">
              {err}
            </div>
          )}
          <button className="btn btn-primary btn-lg" type="submit" disabled={busy}>
            {busy ? 'Saving…' : 'Save new password'}
          </button>
        </form>
      )}
    </AuthShell>
  );
}
