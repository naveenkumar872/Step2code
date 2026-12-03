// Step2Code backend: accounts, sessions, plans, demo payments, admin settings and progress sync.
// Storage: Supabase when SUPABASE_* keys are set (production), else one JSON file (local development).
// No dependencies: only Node's built-in modules. Run: node server/index.mjs
import './env.mjs';
import http from 'node:http';
import { createReadStream, existsSync, readFileSync, statSync } from 'node:fs';
import { dirname, extname, join, normalize, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import crypto from 'node:crypto';
import { openStore } from './store/index.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT ?? 8787);
const DIST = resolve(HERE, '..', 'dist');
const PROD = process.env.NODE_ENV === 'production' || process.argv.includes('--prod');
const ADMIN_INVITE = process.env.ADMIN_INVITE_CODE ?? 'STEP2CODE-ADMIN';
const SESSION_DAYS = 7;

// Switches (set them on Render under Environment). Safe defaults: demo admin and demo payments are OFF in production.
const flag = (name, dflt) => (process.env[name] === undefined ? dflt : /^(1|true|yes|on)$/i.test(process.env[name]));
const FEATURES = {
  demoStudent: flag('ENABLE_DEMO_STUDENT', true),
  demoAdmin: flag('ENABLE_DEMO_ADMIN', !PROD),
  demoPayments: flag('DEMO_PAYMENTS', !PROD),
};
/** How long one payment keeps a plan active. */
const PLAN_MONTHS = Math.min(36, Math.max(1, Math.round(Number(process.env.PLAN_MONTHS ?? 3))));

const store = await openStore({ dataDir: resolve(process.env.DATA_DIR ?? join(HERE, 'data')) });
const SECRET = process.env.SESSION_SECRET ?? store.secret;
const PUBLIC_URL = (process.env.PUBLIC_URL ?? '').replace(/\/+$/, '');
const LEGAL_VERSION = '2026-12-03'; // bump when the Terms / Privacy Policy change

// ---------------------------------------------------------------------------
// monitoring: numbers kept in memory (reset when the server restarts) + errors also saved to the audit log
// ---------------------------------------------------------------------------
const STARTED = Date.now();
let health = { at: 0, ok: true, dbMs: 0 }; // last database check (reused for 30 s so the public health URL cannot be used to flood the database)
const metrics = { perMinute: new Map(), status: { '2xx': 0, '3xx': 0, '4xx': 0, '5xx': 0 }, apiMs: 0, apiCount: 0 };
const recentErrors = [];
let errorsThisMinute = { minute: 0, n: 0 };
function track(status, ms, isApi) {
  const minute = Math.floor(Date.now() / 60000);
  metrics.perMinute.set(minute, (metrics.perMinute.get(minute) ?? 0) + 1);
  for (const k of metrics.perMinute.keys()) if (k < minute - 60) metrics.perMinute.delete(k);
  metrics.status[`${Math.floor(status / 100)}xx`] = (metrics.status[`${Math.floor(status / 100)}xx`] ?? 0) + 1;
  if (isApi) {
    metrics.apiMs += ms;
    metrics.apiCount++;
  }
}
/** Remember an error for the admin's System page (max 30 saved per minute, so a flood cannot fill the database). */
function recordError(source, message, extra = {}) {
  const e = { at: Date.now(), source, message: String(message).slice(0, 500), ...extra };
  recentErrors.unshift(e);
  recentErrors.length = Math.min(recentErrors.length, 50);
  const minute = Math.floor(Date.now() / 60000);
  if (errorsThisMinute.minute !== minute) errorsThisMinute = { minute, n: 0 };
  if (++errorsThisMinute.n <= 30) store.audit({ kind: 'error', action: `error.${source}`, role: extra.role ?? 'system', email: extra.email ?? null, target: extra.path ?? extra.url ?? null, details: { message: e.message, stack: String(extra.stack ?? '').slice(0, 1500) }, ip: extra.ip ?? null }).catch(() => {});
}
process.on('unhandledRejection', (e) => recordError('server', e?.message ?? e, { stack: e?.stack }));

/** Who did what: written in the background, never slows a request down. */
function audit(req, action, { user, role, email, target, details } = {}) {
  store.audit({ action, role: user?.role ?? role ?? 'visitor', actorId: user?.id, email: user?.email ?? email ?? null, target: target ?? null, details: details ?? {}, ip: req ? clientIp(req) : null }).catch(() => {});
}
// the audit log keeps 180 days
const purgeOld = () => store.purgeAudit(Date.now() - 180 * 86400e3).catch(() => {});
setTimeout(purgeOld, 60_000);
setInterval(purgeOld, 24 * 3600e3);

// ---------------------------------------------------------------------------
// sessions: signed tokens in HttpOnly cookies, one cookie per role so the two never mix
// ---------------------------------------------------------------------------

const COOKIE = { student: 's2c_student', admin: 's2c_admin' };
const b64 = (s) => Buffer.from(s).toString('base64url');
const sign = (data) => crypto.createHmac('sha256', SECRET).update(data).digest('base64url');

function makeToken(user) {
  const body = b64(JSON.stringify({ uid: user.id, role: user.role, exp: Date.now() + SESSION_DAYS * 86400e3 }));
  return `${body}.${sign(body)}`;
}
function readToken(token) {
  if (!token || !token.includes('.')) return null;
  const [body, sig] = token.split('.');
  const good = sign(body);
  if (sig.length !== good.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(good))) return null;
  try {
    const t = JSON.parse(Buffer.from(body, 'base64url').toString());
    return t.exp > Date.now() ? t : null;
  } catch {
    return null;
  }
}
function cookies(req) {
  return Object.fromEntries(
    (req.headers.cookie ?? '')
      .split(';')
      .map((c) => c.trim().split('='))
      .filter((p) => p[0])
      .map(([k, ...v]) => [k, decodeURIComponent(v.join('='))]),
  );
}
function setCookie(res, req, name, value, maxAge) {
  const secure = PROD || req.headers['x-forwarded-proto'] === 'https' ? '; Secure' : '';
  const prev = res.getHeader('Set-Cookie') ?? [];
  res.setHeader('Set-Cookie', [...prev, `${name}=${value}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${secure}`]);
}
const startSession = (res, req, user) => setCookie(res, req, COOKIE[user.role], makeToken(user), SESSION_DAYS * 86400);
/** The signed-in user for this role, or null. A student cookie can never give admin access, and the reverse. */
async function sessionUser(req, role) {
  const t = readToken(cookies(req)[COOKIE[role]]);
  if (!t || t.role !== role) return null;
  const u = await store.getUser(t.uid);
  if (!u || u.role !== role) return null;
  if (u.demo && !(await demoAllowed(role))) return null; // demo switched off: old demo sessions stop working
  return u;
}

// ---------------------------------------------------------------------------
// helpers
// ---------------------------------------------------------------------------

const PLAN_RANK = { free: 0, basic: 1, premium: 2 };
const pubErr = (status, message) => Object.assign(new Error(message), { status, public: true });

/** Same day, n months later (31 Jan + 1 month = 28/29 Feb). */
function addMonths(t, n) {
  const d = new Date(t);
  const day = d.getDate();
  d.setMonth(d.getMonth() + n);
  if (d.getDate() < day) d.setDate(0);
  return d.getTime();
}
/** The plan the student really has now: a paid plan whose end date has passed counts as free. */
const effectivePlan = (u) => (u.plan !== 'free' && u.planExpiresAt && u.planExpiresAt <= Date.now() ? 'free' : u.plan);

const publicUser = (u) => ({
  id: u.id,
  role: u.role,
  name: u.name,
  email: u.email,
  college: u.college ?? '',
  year: u.year ?? '',
  department: u.department ?? '',
  plan: effectivePlan(u),
  paidPlan: u.plan,
  planExpiresAt: u.plan === 'free' ? null : u.planExpiresAt ?? null,
  planExpired: u.plan !== 'free' && effectivePlan(u) === 'free',
  demo: !!u.demo,
  createdAt: u.createdAt,
});
/** The demo admin needs this password (set DEMO_ADMIN_PASSWORD). With it set, the demo admin works in production too. */
const DEMO_ADMIN_PASSWORD = process.env.DEMO_ADMIN_PASSWORD ?? '';
const samePassword = (a, b) => {
  const x = crypto.createHash('sha256').update(String(a)).digest();
  const y = crypto.createHash('sha256').update(String(b)).digest();
  return crypto.timingSafeEqual(x, y);
};
/** Is the demo account for this role usable right now? (demo student: also the admin's switch) */
async function demoAllowed(role) {
  if (role === 'admin') return FEATURES.demoAdmin || !!DEMO_ADMIN_PASSWORD;
  return FEATURES.demoStudent && (await store.getSettings()).demoStudent !== false;
}
const publicSettings = async () => {
  const s = await store.getSettings();
  return { ...s, features: { ...FEATURES, demoStudent: FEATURES.demoStudent && s.demoStudent !== false, demoAdmin: FEATURES.demoAdmin || !!DEMO_ADMIN_PASSWORD, demoAdminPassword: !!DEMO_ADMIN_PASSWORD }, planMonths: PLAN_MONTHS };
};

/**
 * What buying `plan` costs now, and until when it will be valid.
 *  new plan: full price, PLAN_MONTHS from today · same plan again: renew, PLAN_MONTHS added after the current end date
 *  Basic → Premium: only the difference, valid until the Basic end date · Premium already includes Basic: null
 */
function quote(prices, u, plan) {
  const cur = effectivePlan(u);
  if (cur === plan) return { kind: 'renew', amount: prices[plan], validUntil: addMonths(Math.max(Date.now(), u.planExpiresAt ?? Date.now()), PLAN_MONTHS) };
  if (cur === 'premium' && plan === 'basic') return null;
  if (cur === 'basic' && plan === 'premium') return { kind: 'upgrade', amount: Math.max(0, prices.premium - prices.basic), validUntil: u.planExpiresAt ?? addMonths(Date.now(), PLAN_MONTHS) };
  return { kind: 'new', amount: prices[plan], validUntil: addMonths(Date.now(), PLAN_MONTHS) };
}

/** The end date an admin chose: a date, a number of months, or no end (scholarship). */
function expiryFrom(b, plan, current) {
  if (plan === 'free' || b.noExpiry === true) return null;
  if (b.planExpiresAt !== undefined && b.planExpiresAt !== null) {
    const t = Number(b.planExpiresAt);
    if (!(t > Date.now())) throw pubErr(400, 'The end date must be in the future.');
    return t;
  }
  if (b.months !== undefined) {
    const m = Math.round(Number(b.months));
    if (!(m >= 1 && m <= 36)) throw pubErr(400, 'Months must be between 1 and 36.');
    return addMonths(Date.now(), m);
  }
  if (current && current.plan === plan && current.planExpiresAt && current.planExpiresAt > Date.now()) return current.planExpiresAt;
  return addMonths(Date.now(), PLAN_MONTHS);
}

function send(res, status, body) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(body));
}
const fail = (res, status, error) => send(res, status, { error });

function readBody(req, limit = 512 * 1024) {
  return new Promise((ok, bad) => {
    let size = 0;
    const chunks = [];
    req.on('data', (c) => {
      size += c.length;
      if (size > limit) {
        bad(Object.assign(new Error('Request too large'), { status: 413, public: true }));
        req.destroy();
      } else chunks.push(c);
    });
    req.on('end', () => {
      if (!chunks.length) return ok({});
      try {
        ok(JSON.parse(Buffer.concat(chunks).toString('utf8')));
      } catch {
        bad(Object.assign(new Error('Invalid JSON'), { status: 400, public: true }));
      }
    });
    req.on('error', bad);
  });
}

/** The visitor's real IP. The first X-Forwarded-For entry can be faked by the visitor, so use the one added by the host. */
function clientIp(req) {
  const cf = req.headers['cf-connecting-ip'];
  if (cf) return String(cf);
  const xff = String(req.headers['x-forwarded-for'] ?? '')
    .split(',')
    .map((x) => x.trim())
    .filter(Boolean);
  return xff[xff.length - 1] ?? req.socket.remoteAddress ?? '?';
}

// simple rate limit for sign-in and sign-up: 15 tries per minute per IP
const hits = new Map();
function limited(req) {
  const ip = clientIp(req);
  const now = Date.now();
  const list = (hits.get(ip) ?? []).filter((t) => now - t < 60_000);
  list.push(now);
  hits.set(ip, list);
  if (hits.size > 5000) for (const [k, v] of hits) if (!v.some((t) => now - t < 60_000)) hits.delete(k);
  return list.length > 15;
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const clean = (s, max = 80) => String(s ?? '').trim().slice(0, max);

/** Checks and tidies the fields of a new account. Throws a message the user can read. */
function accountFields(b, { needPassword = true } = {}) {
  const f = { name: clean(b.name), email: clean(b.email, 120).toLowerCase(), college: clean(b.college, 120), year: clean(b.year, 4), department: clean(b.department, 40) };
  if (f.name.length < 2) throw pubErr(400, 'Please enter the full name.');
  if (!EMAIL.test(f.email)) throw pubErr(400, 'Please enter a valid email address.');
  if (needPassword) {
    const pw = String(b.password ?? '');
    if (pw.length < 8 || pw.length > 72) throw pubErr(400, 'The password needs 8 to 72 characters.');
    f.password = pw;
  }
  return f;
}
const SUMMARY_KEYS = ['xp', 'lessons', 'problems', 'logic', 'debug', 'streak'];
/** Only known numbers, in a sane range. */
const cleanSummary = (s) => Object.fromEntries(SUMMARY_KEYS.map((k) => [k, Math.min(1_000_000, Math.max(0, Math.round(Number(s?.[k]) || 0)))]));

// ---------------------------------------------------------------------------
// API
// ---------------------------------------------------------------------------

async function api(req, res, url) {
  const path = url.pathname;
  const method = req.method;
  const role = url.searchParams.get('role') === 'admin' ? 'admin' : 'student';

  // UptimeRobot calls this every 5 minutes: it keeps Render awake AND touches the database,
  // so the free Supabase project never pauses. Answers 503 when the database is down, so you get an alert.
  if (path === '/api/health') {
    if (Date.now() - health.at > 30_000) {
      const t0 = Date.now();
      try {
        await store.ping();
        health = { at: Date.now(), ok: true, dbMs: Date.now() - t0 };
      } catch (e) {
        health = { at: Date.now(), ok: false, dbMs: Date.now() - t0 };
        recordError('server', `health check: database not answering (${e.message})`, { path });
      }
    }
    return send(res, health.ok ? 200 : 503, { ok: health.ok, storage: store.kind.split(' ')[0], db: health.ok ? 'up' : 'down', dbMs: health.dbMs, checkedAt: new Date(health.at).toISOString() });
  }
  if (path === '/api/settings' && method === 'GET') return send(res, 200, await publicSettings());

  // ----- auth
  if (path === '/api/auth/register' && method === 'POST') {
    if (limited(req)) return fail(res, 429, 'Too many tries. Wait a minute and try again.');
    const b = await readBody(req);
    const r = b.role === 'admin' ? 'admin' : 'student';
    const f = accountFields(b);
    if (b.consent !== true) return fail(res, 400, 'Please accept the Terms of Use and Privacy Policy to create an account.');
    if (r === 'admin' && clean(b.inviteCode) !== ADMIN_INVITE) {
      audit(req, 'admin.register_denied', { role: 'visitor', email: f.email, details: { reason: 'wrong invite code' } });
      return fail(res, 403, 'The admin invite code is not correct. Ask the platform owner for it.');
    }
    const user = await store.register({ role: r, ...f });
    audit(req, 'register', { user, details: { consent: LEGAL_VERSION, college: f.college } });
    startSession(res, req, user);
    return send(res, 201, { user: publicUser(user) });
  }

  if (path === '/api/auth/login' && method === 'POST') {
    if (limited(req)) return fail(res, 429, 'Too many tries. Wait a minute and try again.');
    const b = await readBody(req);
    const r = b.role === 'admin' ? 'admin' : 'student';
    const user = await store.login({ role: r, email: clean(b.email, 120).toLowerCase(), password: String(b.password ?? '') });
    const demoOff = user?.demo && !(await demoAllowed(r));
    if (!user || demoOff) {
      audit(req, 'login.fail', { role: r, email: clean(b.email, 120).toLowerCase() });
      return fail(res, 401, r === 'admin' ? 'Wrong admin email or password.' : 'Wrong email or password.');
    }
    audit(req, 'login.ok', { user });
    await store.touch(user.id);
    startSession(res, req, user);
    return send(res, 200, { user: publicUser(user) });
  }

  if (path === '/api/auth/demo' && method === 'POST') {
    const b = await readBody(req);
    const r = b.role === 'admin' ? 'admin' : 'student';
    if (!(await demoAllowed(r))) return fail(res, 403, `The demo ${r} account is switched off on this site.`);
    if (r === 'admin' && DEMO_ADMIN_PASSWORD) {
      if (limited(req)) return fail(res, 429, 'Too many tries. Wait a minute and try again.');
      if (!samePassword(b.password ?? '', DEMO_ADMIN_PASSWORD)) {
        audit(req, 'login.demo_denied', { role: 'visitor', email: 'demo admin', details: { reason: 'wrong demo admin password' } });
        return fail(res, 401, 'Wrong password for the demo admin.');
      }
    }
    const user = await store.demoUser(r);
    if (!user) return fail(res, 404, 'The demo account was removed.');
    audit(req, 'login.demo', { user });
    await store.touch(user.id);
    startSession(res, req, user);
    return send(res, 200, { user: publicUser(user) });
  }

  // ----- forgot password: Supabase emails a link that comes back to /reset-password
  if (path === '/api/auth/forgot' && method === 'POST') {
    if (limited(req)) return fail(res, 429, 'Too many tries. Wait a minute and try again.');
    const b = await readBody(req);
    const email = clean(b.email, 120).toLowerCase();
    if (!EMAIL.test(email)) return fail(res, 400, 'Please enter a valid email address.');
    const origin = PUBLIC_URL || `${req.headers['x-forwarded-proto'] ?? 'http'}://${req.headers.host}`;
    try {
      await store.sendReset(email, `${origin}/reset-password`);
    } catch (e) {
      if (e.public) throw e;
      recordError('server', `password reset email failed: ${e.message}`, { path });
    }
    audit(req, 'password.reset_request', { role: 'visitor', email });
    // the same answer whether or not the email exists, so nobody can test which emails have accounts
    return send(res, 200, { ok: true });
  }
  if (path === '/api/auth/reset' && method === 'POST') {
    if (limited(req)) return fail(res, 429, 'Too many tries. Wait a minute and try again.');
    const b = await readBody(req);
    const password = String(b.password ?? '');
    if (password.length < 8 || password.length > 72) return fail(res, 400, 'The password needs 8 to 72 characters.');
    const user = await store.resetWithToken(String(b.accessToken ?? ''), password);
    audit(req, 'password.reset', { user });
    return send(res, 200, { ok: true, role: user?.role ?? 'student' });
  }

  // ----- errors that happen in a student's browser (for the admin's System page)
  if (path === '/api/log/client' && method === 'POST') {
    if (limited(req)) return send(res, 200, { ok: false });
    const b = await readBody(req, 16 * 1024);
    const u = (await sessionUser(req, 'student')) ?? (await sessionUser(req, 'admin'));
    recordError('client', clean(b.message, 500), { url: clean(b.url, 300), stack: clean(b.stack, 1500), email: u?.email, role: u?.role ?? 'visitor', ip: clientIp(req) });
    return send(res, 200, { ok: true });
  }

  if (path === '/api/auth/logout' && method === 'POST') {
    setCookie(res, req, COOKIE[role], '', 0);
    return send(res, 200, { ok: true });
  }

  if (path === '/api/auth/me' && method === 'GET') {
    const u = await sessionUser(req, role);
    if (!u) return fail(res, 401, 'Not signed in.');
    return send(res, 200, { user: publicUser(u), settings: await publicSettings() });
  }

  // ----- student only
  if (path.startsWith('/api/me/') || path.startsWith('/api/pay/')) {
    const u = await sessionUser(req, 'student');
    if (!u) return fail(res, 401, 'Please log in as a student.');

    if (path === '/api/me/progress' && method === 'GET') return send(res, 200, await store.getProgress(u.id));
    if (path === '/api/me/progress' && method === 'PUT') {
      // room for 40 saved programs of up to 20,000 characters each, plus progress
      const b = await readBody(req, 2 * 1024 * 1024);
      if (typeof b.blob !== 'object' || b.blob === null || Array.isArray(b.blob)) return fail(res, 400, 'Missing progress.');
      await store.putProgress(u.id, b.blob, cleanSummary(b.summary));
      await store.touch(u.id);
      return send(res, 200, { ok: true });
    }

    // what a plan costs this student now (new, renew or upgrade) and until when it would last
    if (path === '/api/pay/quote' && method === 'GET') {
      const plan = url.searchParams.get('plan') === 'premium' ? 'premium' : 'basic';
      const q = quote((await store.getSettings()).prices, u, plan);
      if (!q) return fail(res, 400, 'Your Premium plan already includes Basic.');
      const st = await store.getSettings();
      const pending = (await store.listPayments({ userId: u.id, status: 'pending', limit: 1 }))[0] ?? null;
      return send(res, 200, { plan, ...q, months: PLAN_MONTHS, payments: FEATURES.demoPayments, upi: st.upi?.id ? { id: st.upi.id, name: st.upi.name || 'Step2Code' } : null, pending });
    }

    // ----- pay by UPI: the student pays from their UPI app, types the UTR, and the admin approves
    if (path === '/api/pay/request' && method === 'POST') {
      if (limited(req)) return fail(res, 429, 'Too many tries. Wait a minute and try again.');
      const b = await readBody(req);
      const plan = b.plan === 'premium' ? 'premium' : 'basic';
      const utr = String(b.utr ?? '').replace(/\s+/g, '');
      if (!/^\d{12}$/.test(utr)) return fail(res, 400, 'The UTR is the 12-digit number in your UPI app (open the payment, look for "UTR" or "UPI Ref No").');
      const st = await store.getSettings();
      if (!st.upi?.id) return fail(res, 403, 'UPI payment is not set up yet. Ask your admin to activate your plan.');
      const q = quote(st.prices, u, plan);
      if (!q) return fail(res, 400, 'Your Premium plan already includes Basic.');
      if ((await store.listPayments({ userId: u.id, status: 'pending', limit: 1 })).length) return fail(res, 409, 'You already have a payment waiting for approval. Wait for it, or cancel it first.');
      if (await store.utrTaken(utr)) return fail(res, 409, 'This UTR number was already used. Check the 12-digit number in your UPI app.');
      const r = await store.createPaymentRequest({ userId: u.id, plan, amount: q.amount, from: effectivePlan(u), utr });
      audit(req, 'payment.request', { user: u, details: { plan, amount: q.amount, utr, kind: q.kind } });
      return send(res, 201, { request: r });
    }
    if (path === '/api/pay/requests' && method === 'GET') return send(res, 200, { requests: await store.listPayments({ userId: u.id, limit: 10 }) });
    if (path === '/api/pay/request/cancel' && method === 'POST') {
      const b = await readBody(req);
      const r = await store.getPayment(String(b.id ?? ''));
      if (!r || r.userId !== u.id) return fail(res, 404, 'Request not found.');
      if (r.status !== 'pending') return fail(res, 400, 'Only a request that is still waiting can be cancelled.');
      await store.decidePayment(r.id, { status: 'failed', note: 'Cancelled by the student', by: u.email });
      audit(req, 'payment.cancel', { user: u, details: { utr: r.utr, plan: r.plan, amount: r.amount } });
      return send(res, 200, { ok: true });
    }
    // demo payments: an order, then a confirmation. Replace confirm with a Razorpay signature check for real money.
    if (path === '/api/pay/order' && method === 'POST') {
      if (!FEATURES.demoPayments) return fail(res, 403, 'Online payment is not switched on yet. Ask your admin to activate your plan.');
      const b = await readBody(req);
      const plan = b.plan === 'premium' ? 'premium' : 'basic';
      const q = quote((await store.getSettings()).prices, u, plan);
      if (!q) return fail(res, 400, 'Your Premium plan already includes Basic.');
      const order = await store.createOrder({ userId: u.id, plan, amount: q.amount, from: effectivePlan(u) });
      return send(res, 201, { order: { ...order, validUntil: q.validUntil, kind: q.kind } });
    }
    if (path === '/api/pay/confirm' && method === 'POST') {
      if (!FEATURES.demoPayments) return fail(res, 403, 'Online payment is not switched on yet. Ask your admin to activate your plan.');
      const b = await readBody(req);
      const order = await store.getOrder(String(b.orderId ?? ''), u.id);
      if (!order) return fail(res, 404, 'Order not found.');
      if (order.status === 'paid') return send(res, 200, { order, user: publicUser(u) });
      const q = quote((await store.getSettings()).prices, u, order.plan);
      if (!q) return fail(res, 400, 'Your Premium plan already includes Basic.');
      const paid = await store.markPaid(order.id, q.validUntil);
      const user = await store.setPlan(u.id, order.plan, q.validUntil);
      audit(req, 'payment.paid', { user: u, details: { plan: order.plan, amount: order.amount, kind: q.kind, validUntil: q.validUntil, orderId: order.id } });
      return send(res, 200, { order: paid, user: publicUser(user) });
    }
    if (path === '/api/pay/history' && method === 'GET') return send(res, 200, { payments: await store.paidPayments(u.id) });
  }

  // ----- admin only
  if (path.startsWith('/api/admin/')) {
    const a = await sessionUser(req, 'admin');
    if (!a) return fail(res, 401, 'Please log in as an admin.');

    if (path === '/api/admin/overview' && method === 'GET') {
      const [students, paid, settings] = await Promise.all([store.listStudents(), store.paidPayments(), publicSettings()]);
      const day = 86400e3;
      const names = Object.fromEntries(students.map((s) => [s.id, s.name]));
      const eff = students.map((s) => ({ ...s, plan: effectivePlan(s) }));
      return send(res, 200, {
        settings,
        counts: {
          students: students.length,
          free: eff.filter((s) => s.plan === 'free').length,
          basic: eff.filter((s) => s.plan === 'basic').length,
          premium: eff.filter((s) => s.plan === 'premium').length,
          expiringSoon: eff.filter((s) => s.plan !== 'free' && s.planExpiresAt && s.planExpiresAt - Date.now() < 7 * day).length,
          expired: students.filter((s) => s.plan !== 'free' && effectivePlan(s) === 'free').length,
          activeToday: students.filter((s) => Date.now() - (s.lastActive ?? 0) < day).length,
          activeWeek: students.filter((s) => Date.now() - (s.lastActive ?? 0) < 7 * day).length,
        },
        revenue: paid.reduce((s, p) => s + p.amount, 0),
        pendingPayments: (await store.listPayments({ status: 'pending', limit: 500 })).length,
        trend: (() => {
          // last 30 days, oldest first (India time, so a day matches the admin's calendar)
          const IST = 5.5 * 3600e3;
          const dayKey = (t) => new Date(t + IST).toISOString().slice(0, 10);
          const days = Array.from({ length: 30 }, (_, i) => dayKey(Date.now() - (29 - i) * day));
          const signups = Object.fromEntries(days.map((d) => [d, 0]));
          const money = Object.fromEntries(days.map((d) => [d, 0]));
          for (const st of students) if (dayKey(st.createdAt) in signups) signups[dayKey(st.createdAt)]++;
          for (const p of paid) if (p.paidAt && dayKey(p.paidAt) in money) money[dayKey(p.paidAt)] += p.amount;
          const since = (st) => Date.now() - (st.lastActive ?? 0);
          return {
            days,
            signups: days.map((d) => signups[d]),
            revenue: days.map((d) => money[d]),
            activity: {
              today: students.filter((st) => since(st) < day).length,
              week: students.filter((st) => since(st) >= day && since(st) < 7 * day).length,
              month: students.filter((st) => since(st) >= 7 * day && since(st) < 30 * day).length,
              idle: students.filter((st) => since(st) >= 30 * day).length,
            },
          };
        })(),
        payments: paid
          .slice(-8)
          .reverse()
          .map((p) => ({ ...p, name: names[p.userId] ?? '?' })),
      });
    }
    if (path === '/api/admin/students' && method === 'GET') {
      return send(res, 200, { students: (await store.listStudents()).map((s) => ({ ...publicUser(s), lastActive: s.lastActive ?? 0, summary: s.summary ?? {} })) });
    }
    // ---- UPI payment requests
    if (path === '/api/admin/payments/count' && method === 'GET') {
      return send(res, 200, { pending: (await store.listPayments({ status: 'pending', limit: 500 })).length });
    }
    if (path === '/api/admin/payments' && method === 'GET') {
      const status = ['pending', 'paid', 'rejected', 'failed'].includes(url.searchParams.get('status')) ? url.searchParams.get('status') : undefined;
      const [list, students, st] = await Promise.all([store.listPayments({ status, limit: 300 }), store.listStudents(), store.getSettings()]);
      const by = Object.fromEntries(students.map((x) => [x.id, x]));
      return send(res, 200, {
        upiReady: st.upiReady !== false,
        upi: st.upi ?? { id: '', name: '' },
        prices: st.prices,
        payments: list.map((p) => {
          const stu = by[p.userId];
          // what this student would pay now (to warn when the plan or price changed after the request)
          const now = stu ? quote(st.prices, stu, p.plan) : null;
          return { ...p, student: stu ? { name: stu.name, email: stu.email, college: stu.college, plan: effectivePlan(stu), planExpiresAt: stu.planExpiresAt ?? null } : null, expectedNow: now?.amount ?? null };
        }),
      });
    }
    {
      const m = /^\/api\/admin\/payments\/([\w-]+)\/(approve|reject)$/.exec(path);
      if (m && method === 'POST') {
        const b = await readBody(req);
        const p = await store.getPayment(m[1]);
        if (!p) return fail(res, 404, 'Payment request not found.');
        if (p.status !== 'pending') return fail(res, 409, `This request was already ${p.status === 'paid' ? 'approved' : p.status === 'rejected' ? 'rejected' : 'cancelled'}.`);
        const stu = await store.getUser(p.userId);
        if (m[2] === 'reject') {
          const reason = clean(b.reason, 200) || 'Payment not found in our account.';
          const r = await store.decidePayment(p.id, { status: 'rejected', note: reason, by: a.email });
          if (!r) return fail(res, 409, 'Someone already decided this request. Refresh the page.');
          audit(req, 'payment.rejected', { user: a, target: stu?.email ?? p.userId, details: { plan: p.plan, amount: p.amount, utr: p.utr, reason } });
          return send(res, 200, { payment: r });
        }
        if (!stu) return fail(res, 404, 'This student account no longer exists. Reject the request instead.');
        const q = quote((await store.getSettings()).prices, stu, p.plan);
        if (!q) return fail(res, 400, 'This student already has Premium, which includes Basic. Reject the request and refund them.');
        const r = await store.decidePayment(p.id, { status: 'paid', validUntil: q.validUntil, by: a.email });
        if (!r) return fail(res, 409, 'Someone already decided this request. Refresh the page.');
        const user = await store.setPlan(stu.id, p.plan, q.validUntil);
        audit(req, 'payment.approved', { user: a, target: stu.email, details: { plan: p.plan, amount: p.amount, utr: p.utr, validUntil: q.validUntil } });
        return send(res, 200, { payment: r, student: publicUser(user) });
      }
    }

    // ---- audit log
    if (path === '/api/admin/audit' && method === 'GET') {
      const sp = url.searchParams;
      const r = await store.listAudit({ kind: sp.get('kind') || undefined, action: sp.get('action') || undefined, q: clean(sp.get('q'), 80) || undefined, limit: Number(sp.get('limit') ?? 200) });
      return send(res, 200, r);
    }
    // ---- monitoring
    if (path === '/api/admin/system' && method === 'GET') {
      const minute = Math.floor(Date.now() / 60000);
      const perMin = Array.from({ length: 60 }, (_, i) => metrics.perMinute.get(minute - 59 + i) ?? 0);
      let db;
      try {
        db = await store.stats();
      } catch (e) {
        db = { ok: false, error: e.message };
      }
      const mem = process.memoryUsage();
      return send(res, 200, {
        server: {
          startedAt: STARTED,
          uptimeSec: Math.round((Date.now() - STARTED) / 1000),
          node: process.version,
          memoryMB: Math.round(mem.rss / 1048576),
          heapMB: Math.round(mem.heapUsed / 1048576),
          requestsLastHour: perMin.reduce((x, y) => x + y, 0),
          perMinute: perMin,
          status: metrics.status,
          avgApiMs: metrics.apiCount ? Math.round(metrics.apiMs / metrics.apiCount) : 0,
          protectedFiles: Object.keys(GATES).length,
          production: PROD,
        },
        storage: store.kind.split(' ')[0],
        db,
        features: FEATURES,
        errors: recentErrors,
      });
    }
    // ---- backup: download everything as one JSON file
    if (path === '/api/admin/backup' && method === 'GET') {
      const data = await store.backup();
      audit(req, 'backup.download', { user: a, details: Object.fromEntries(Object.entries(data).map(([k, v]) => [k, v.length])) });
      const body = JSON.stringify({ app: 'Step2Code', exportedAt: new Date().toISOString(), storage: store.kind.split(' ')[0], note: 'Passwords are not included (they stay in Supabase Auth).', ...data }, null, 1);
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'Content-Disposition': `attachment; filename="step2code-backup-${new Date().toISOString().slice(0, 10)}.json"` });
      return res.end(body);
    }

    // ---- student CRUD
    if (path === '/api/admin/students' && method === 'POST') {
      const b = await readBody(req);
      const f = accountFields(b);
      const plan = ['basic', 'premium'].includes(b.plan) ? b.plan : 'free';
      const expires = expiryFrom(b, plan, null);
      let s = await store.register({ role: 'student', ...f });
      if (plan !== 'free') s = await store.setPlan(s.id, plan, expires);
      audit(req, 'student.create', { user: a, target: s.email, details: { plan, planExpiresAt: expires } });
      return send(res, 201, { student: { ...publicUser(s), lastActive: 0, summary: {} } });
    }
    const m = /^\/api\/admin\/students\/([\w-]+)(\/password)?$/.exec(path);
    if (m) {
      const s = await store.getUser(m[1]);
      if (!s || s.role !== 'student') return fail(res, 404, 'Student not found.');
      if (m[2] && method === 'POST') {
        const b = await readBody(req);
        const pw = String(b.password ?? '');
        if (pw.length < 8 || pw.length > 72) return fail(res, 400, 'The new password needs 8 to 72 characters.');
        if (s.demo) return fail(res, 400, 'The demo account password cannot be changed.');
        await store.setPassword(s.id, pw);
        audit(req, 'student.password_reset', { user: a, target: s.email });
        return send(res, 200, { ok: true });
      }
      if (m[2]) return fail(res, 404, 'Not found.');
      if (method === 'GET') {
        const [payments, progress] = await Promise.all([store.paidPayments(s.id), store.getProgress(s.id)]);
        return send(res, 200, { student: { ...publicUser(s), lastActive: s.lastActive ?? 0 }, payments: payments.slice().reverse(), summary: progress.summary ?? {} });
      }
      if (method === 'PUT') {
        const b = await readBody(req);
        let cur = s;
        const fields = {};
        for (const k of ['name', 'email', 'college', 'year', 'department']) if (b[k] !== undefined) fields[k] = b[k];
        if (Object.keys(fields).length) {
          const f = accountFields({ ...s, ...fields }, { needPassword: false });
          if (s.demo && f.email !== s.email) return fail(res, 400, 'The demo account email cannot be changed.');
          cur = await store.updateProfile(s.id, f);
        }
        if (b.plan !== undefined) {
          if (!['free', 'basic', 'premium'].includes(b.plan)) return fail(res, 400, 'Unknown plan.');
          cur = await store.setPlan(s.id, b.plan, expiryFrom(b, b.plan, cur));
        }
        const changed = Object.keys(fields).filter((k) => fields[k] !== s[k]);
        if (changed.length) audit(req, 'student.update', { user: a, target: s.email, details: { changed, ...(fields.email && fields.email !== s.email ? { newEmail: cur.email } : {}) } });
        if (b.plan !== undefined) audit(req, 'plan.change', { user: a, target: cur.email, details: { from: effectivePlan(s), to: b.plan, planExpiresAt: cur.planExpiresAt ?? null } });
        return send(res, 200, { student: { ...publicUser(cur), lastActive: cur.lastActive ?? 0 } });
      }
      if (method === 'DELETE') {
        if (s.demo) return fail(res, 400, 'The demo account cannot be deleted (the Demo student button uses it).');
        await store.deleteUser(s.id);
        audit(req, 'student.delete', { user: a, target: s.email, details: { name: s.name, plan: s.plan } });
        return send(res, 200, { ok: true });
      }
    }
    if (path === '/api/admin/settings' && method === 'PUT') {
      const b = await readBody(req);
      const patch = {};
      if (typeof b.paywall === 'boolean') patch.paywall = b.paywall;
      if (b.prices) {
        const basic = Math.round(Number(b.prices.basic));
        const premium = Math.round(Number(b.prices.premium));
        if (!(basic >= 1 && premium > basic && premium <= 100000)) return fail(res, 400, 'Prices must be whole rupees, and Premium must cost more than Basic.');
        patch.prices = { basic, premium };
      }
      if (b.upi) {
        const id = clean(b.upi.id, 100);
        const name = clean(b.upi.name, 50);
        if (id && !/^[A-Za-z0-9._-]{2,256}@[A-Za-z][A-Za-z0-9]{1,63}$/.test(id)) return fail(res, 400, 'That does not look like a UPI ID. It looks like name@okaxis or 9876543210@ybl.');
        patch.upi = { id, name };
      }
      if (typeof b.demoStudent === 'boolean') patch.demoStudent = b.demoStudent;
      const before = await store.getSettings();
      await store.setSettings(patch);
      audit(req, 'settings.change', { user: a, target: 'settings', details: { before: { paywall: before.paywall, prices: before.prices, upi: before.upi?.id || null, demoStudent: before.demoStudent !== false }, after: patch } });
      return send(res, 200, { settings: await publicSettings() });
    }
  }

  return fail(res, 404, 'Not found.');
}

// ---------------------------------------------------------------------------
// static files (the built React app) with SPA fallback
// ---------------------------------------------------------------------------

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.woff': 'font/woff', '.json': 'application/json', '.webp': 'image/webp', '.jpg': 'image/jpeg' };

// Content protection, step 2: paid content files (listed by the build in dist/content-gates.json)
// are sent only to a signed-in student whose plan includes them, or to everyone while "Paid content" is off.
const GATES_FILE = join(DIST, 'content-gates.json');
const GATES = existsSync(GATES_FILE) ? JSON.parse(readFileSync(GATES_FILE, 'utf8')) : {};
async function mayDownload(req, need) {
  if (!(await store.getSettings()).paywall) return true;
  const u = await sessionUser(req, 'student');
  return !!u && PLAN_RANK[effectivePlan(u)] >= PLAN_RANK[need];
}

async function serveStatic(req, res, url) {
  if (!existsSync(DIST)) {
    res.writeHead(404, { 'Content-Type': 'text/plain' });
    return res.end('Frontend not built. Run: npm run build');
  }
  let file = normalize(join(DIST, decodeURIComponent(url.pathname)));
  if (!file.startsWith(DIST)) {
    res.writeHead(403);
    return res.end();
  }
  if (!existsSync(file) || statSync(file).isDirectory()) file = join(DIST, 'index.html');
  const rel = file.slice(DIST.length + 1).split('\\').join('/');
  if (rel === 'content-gates.json') {
    res.writeHead(404);
    return res.end();
  }
  const need = GATES[rel];
  if (need) {
    if (!(await mayDownload(req, need))) {
      res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'private, no-store' });
      return res.end(`This lesson is part of the ${need === 'premium' ? 'Premium' : 'Basic'} plan.`);
    }
  }
  res.writeHead(200, {
    'Content-Type': TYPES[extname(file)] ?? 'application/octet-stream',
    // paid files are never stored by shared caches (CDNs); free files are cached for a year
    'Cache-Control': need ? 'private, no-store' : file.startsWith(join(DIST, 'assets')) ? 'public, max-age=31536000, immutable' : 'no-cache',
  });
  createReadStream(file).pipe(res);
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url ?? '/', 'http://local');
  const t0 = Date.now();
  res.on('finish', () => track(res.statusCode, Date.now() - t0, url.pathname.startsWith('/api/')));
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'same-origin');
  res.setHeader('X-Frame-Options', 'DENY'); // no one can put the site inside their page (clickjacking)
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=()');
  if (PROD) res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  try {
    if (url.pathname.startsWith('/api/')) {
      // only same-origin JSON writes (blocks simple cross-site form posts)
      if (req.method !== 'GET' && !(req.headers['content-type'] ?? '').includes('application/json')) return fail(res, 415, 'Send JSON.');
      return await api(req, res, url);
    }
    return await serveStatic(req, res, url);
  } catch (e) {
    // only messages written for users are shown; anything else is logged and shown as a general error
    const status = e.public && e.status ? e.status : 500;
    if (!res.headersSent) fail(res, status, status < 500 ? e.message : 'Server error. Please try again.');
    if (status >= 500) {
      console.error(e);
      recordError('server', e.message, { path: url.pathname, stack: e.stack });
    }
  }
});

server.listen(PORT, () =>
  console.log(
    `🔒 ${Object.keys(GATES).length} paid content files are protected`,
  ) ||
  console.log(
    `Step2Code API on http://localhost:${PORT} · storage: ${store.kind} · demo student ${FEATURES.demoStudent ? 'on (admin can hide it)' : 'off'} · demo admin ${DEMO_ADMIN_PASSWORD ? 'password' : FEATURES.demoAdmin ? 'on' : 'off'} · demo payments ${FEATURES.demoPayments ? 'on' : 'off'} · plans last ${PLAN_MONTHS} months`,
  ),
);
