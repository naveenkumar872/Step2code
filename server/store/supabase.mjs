// Storage in Supabase: passwords in Supabase Auth, everything else in 4 tables (see server/supabase/schema.sql).
// Uses only fetch (built into Node 18+). The secret key never leaves the server.
import crypto from 'node:crypto';

const DEMO_PASSWORD = 'demo1234';
const DEMOS = {
  student: { name: 'Aditi Kumar', email: 'student@demo.step2code', college: 'Demo Engineering College', year: '1', department: 'CSE' },
  admin: { name: 'Prof. Ramesh Iyer', email: 'admin@demo.step2code', college: 'Demo Engineering College', year: '', department: '' },
};
const ms = (t) => (t ? Date.parse(t) : 0);
const iso = (n) => new Date(n).toISOString();

class SbError extends Error {
  constructor(message, status, code) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

export async function supabaseStore({ url, publishableKey, secretKey }) {
  // accept the URL with or without a copied "/rest/v1" or "/auth/v1" on the end
  const base = url.trim().replace(/\/+$/, '').replace(/\/(rest|auth)\/v1$/, '');
  // New keys (sb_publishable_…, sb_secret_…) go in the apikey header only; old JWT keys also as Bearer.
  const headers = (key) => ({ apikey: key, ...(key.startsWith('eyJ') ? { Authorization: `Bearer ${key}` } : {}), 'Content-Type': 'application/json' });

  async function call(path, { method = 'GET', key = secretKey, body, prefer, headers: extra } = {}) {
    let r;
    try {
      r = await fetch(`${base}${path}`, { method, headers: { ...headers(key), ...(prefer ? { Prefer: prefer } : {}), ...(extra ?? {}) }, body: body === undefined ? undefined : JSON.stringify(body) });
    } catch (e) {
      throw new SbError(`Cannot reach Supabase (${e.message}).`, 503);
    }
    const text = await r.text();
    let data = null;
    try {
      data = text ? JSON.parse(text) : null;
    } catch {
      data = text;
    }
    if (!r.ok) throw new SbError(data?.msg ?? data?.message ?? data?.error_description ?? data?.error ?? `Supabase error ${r.status}`, r.status, data?.error_code ?? data?.code);
    return data;
  }
  const rest = (path, opts) => call(`/rest/v1/${path}`, opts);
  let auditOff = false;

  // ---- profiles (cached for 30 s: every API request checks the signed-in user)
  const cache = new Map();
  const toUser = (p) =>
    p && { id: p.id, role: p.role, name: p.name, email: p.email, college: p.college ?? '', year: p.year ?? '', department: p.department ?? '', plan: p.plan, planExpiresAt: p.plan_expires_at ? ms(p.plan_expires_at) : null, demo: !!p.demo, createdAt: ms(p.created_at), lastActive: ms(p.last_active) };
  const remember = (u) => {
    if (u) cache.set(u.id, { u, at: Date.now() });
    return u;
  };
  async function getUser(id) {
    const c = cache.get(id);
    if (c && Date.now() - c.at < 30_000) return c.u;
    if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
    const rows = await rest(`profiles?select=*&id=eq.${id}`);
    return remember(toUser(rows[0]) ?? null);
  }
  async function patchProfile(id, patch) {
    const rows = await rest(`profiles?id=eq.${id}`, { method: 'PATCH', body: patch, prefer: 'return=representation' });
    cache.delete(id);
    return remember(toUser(rows[0]) ?? null);
  }

  // ---- auth
  async function signIn(email, password) {
    try {
      const r = await call('/auth/v1/token?grant_type=password', { method: 'POST', key: publishableKey, body: { email, password } });
      return r.user?.id ?? null;
    } catch (e) {
      if (e.status === 429) throw Object.assign(new SbError('Too many sign-ins right now. Wait a minute and try again.', 429), { public: true });
      if (e.status === 400 || e.status === 401) return null;
      throw e;
    }
  }
  async function createAuthUser(email, password, meta) {
    const r = await call('/auth/v1/admin/users', { method: 'POST', body: { email, password, email_confirm: true, user_metadata: meta } });
    return r.id ?? r.user?.id;
  }

  // ---- settings and the session secret
  let settingsRow;
  try {
    settingsRow = (await rest('settings?select=*&id=eq.1'))[0];
  } catch (e) {
    if (e.code === 'PGRST205' || e.status === 404)
      throw new Error(`The Step2Code tables are not in this Supabase project yet (${base}).\n  → Supabase dashboard → SQL Editor → paste server/supabase/schema.sql → Run. Then start the server again.`);
    if (e.code === '42501')
      throw new Error('The secret key cannot use the Step2Code tables yet.\n  → Supabase SQL Editor → run the two GRANT lines at the end of server/supabase/schema.sql. Then start the server again.');
    if (e.status === 401 || e.status === 403) throw new Error('Supabase refused the secret key. Check SUPABASE_SECRET_KEY (Project Settings → API Keys).');
    throw e;
  }
  if (!settingsRow) settingsRow = (await rest('settings', { method: 'POST', body: { id: 1 }, prefer: 'return=representation' }))[0];
  let secret = settingsRow.session_secret;
  if (!secret) {
    secret = crypto.randomBytes(32).toString('hex');
    await rest('settings?id=eq.1', { method: 'PATCH', body: { session_secret: secret } });
  }
  const pubSettings = (s) => ({ paywall: s.paywall, prices: { basic: s.price_basic, premium: s.price_premium }, upi: { id: s.upi_id ?? '', name: s.upi_name ?? '' }, upiReady: 'upi_id' in s, demoStudent: s.demo_student !== false, demoSwitchReady: 'demo_student' in s });
  /** Errors that mean update 004 was not run yet (missing column or old status rule). */
  const is004Missing = (e) => e?.code === 'PGRST204' || e?.code === '42703' || e?.code === '23514' || /upi_id|utr|decided_|status_check/.test(e?.message ?? '');
  let settings = pubSettings(settingsRow);
  let settingsAt = Date.now();

  // ---- demo accounts: create them once
  for (const role of ['student', 'admin']) {
    const have = await rest(`profiles?select=id&demo=eq.true&role=eq.${role}&limit=1`);
    if (have.length) continue;
    const d = DEMOS[role];
    let id;
    try {
      id = await createAuthUser(d.email, DEMO_PASSWORD, { name: d.name, role });
    } catch (e) {
      if (e.status !== 422 && e.status !== 400) throw e;
      id = await signIn(d.email, DEMO_PASSWORD); // already in Auth: find its id
    }
    if (id) await rest('profiles', { method: 'POST', body: { id, role, name: d.name, email: d.email, college: d.college, year: d.year, department: d.department, demo: true }, prefer: 'resolution=merge-duplicates' });
  }

  return {
    kind: `Supabase (${new URL(base).host})`,
    secret,
    /** One tiny real query. The health check calls it so Supabase sees activity and never pauses the free project. */
    async ping() {
      await rest('settings?select=id&id=eq.1');
      return true;
    },
    async getSettings() {
      // other server instances may have changed it: refresh every 20 s
      if (Date.now() - settingsAt > 20_000) {
        const row = (await rest('settings?select=*&id=eq.1'))[0];
        if (row) settings = pubSettings(row);
        settingsAt = Date.now();
      }
      return settings;
    },
    async setSettings(patch) {
      const body = {};
      if (typeof patch.paywall === 'boolean') body.paywall = patch.paywall;
      if (patch.prices) Object.assign(body, { price_basic: patch.prices.basic, price_premium: patch.prices.premium });
      if (patch.upi) Object.assign(body, { upi_id: patch.upi.id || null, upi_name: patch.upi.name || null });
      if (typeof patch.demoStudent === 'boolean') body.demo_student = patch.demoStudent;
      let row;
      try {
        row = (await rest('settings?id=eq.1', { method: 'PATCH', body, prefer: 'return=representation' }))[0];
      } catch (e) {
        if (typeof patch.demoStudent === 'boolean' && (e?.code === 'PGRST204' || /demo_student/.test(e?.message ?? '')))
          throw Object.assign(new Error('This switch needs database update 005. Run server/supabase/005_demo_switch.sql in Supabase, then try again.'), { status: 503, public: true });
        if (patch.upi && is004Missing(e)) throw Object.assign(new Error('UPI payments need database update 004. Ask the platform owner to run server/supabase/004_upi_requests.sql in Supabase.'), { status: 503, public: true });
        throw e;
      }
      settings = pubSettings(row);
      settingsAt = Date.now();
      return settings;
    },
    async register({ role, name, email, password, college, year, department }) {
      let id;
      try {
        id = await createAuthUser(email, password, { name, role });
      } catch (e) {
        if (e.status === 422 || e.code === 'email_exists' || /already/i.test(e.message)) {
          const other = (await rest(`profiles?select=role&email=eq.${encodeURIComponent(email)}&limit=1`))[0];
          throw Object.assign(new Error(!other || other.role === role ? `A ${role} account with this email already exists. Log in instead.` : `This email is already used by a ${other.role} account. Use another email.`), { status: 409, public: true });
        }
        if (e.status === 400 && /password/i.test(e.message)) throw Object.assign(new Error(e.message), { status: 400, public: true });
        throw e;
      }
      try {
        const rows = await rest('profiles', { method: 'POST', body: { id, role, name, email, college, year, department, last_active: iso(Date.now()) }, prefer: 'return=representation' });
        return remember(toUser(rows[0]));
      } catch (e) {
        await call(`/auth/v1/admin/users/${id}`, { method: 'DELETE' }).catch(() => {}); // undo, so the email can be used again
        throw e;
      }
    },
    async login({ role, email, password }) {
      const id = await signIn(email, password);
      if (!id) return null;
      const u = await getUser(id);
      return u && u.role === role ? u : null;
    },
    async demoUser(role) {
      const rows = await rest(`profiles?select=*&demo=eq.true&role=eq.${role}&limit=1`);
      return remember(toUser(rows[0]) ?? null);
    },
    getUser,
    async touch(id) {
      const c = cache.get(id);
      if (c && Date.now() - (c.u.lastActive || 0) < 120_000) return; // at most every 2 minutes
      await patchProfile(id, { last_active: iso(Date.now()) });
    },
    async setPlan(id, plan, planExpiresAt) {
      return patchProfile(id, { plan, plan_expires_at: plan === 'free' || !planExpiresAt ? null : iso(planExpiresAt) });
    },
    async updateProfile(id, patch) {
      const cur = await getUser(id);
      if (!cur) return null;
      if (patch.email && patch.email !== cur.email) {
        try {
          await call(`/auth/v1/admin/users/${id}`, { method: 'PUT', body: { email: patch.email, email_confirm: true } });
        } catch (e) {
          if (e.status === 422 || /already|exists/i.test(e.message)) throw Object.assign(new Error('This email is already used by another account.'), { status: 409, public: true });
          throw e;
        }
      }
      const body = {};
      for (const k of ['name', 'email', 'college', 'year', 'department']) if (patch[k] !== undefined) body[k] = patch[k];
      return Object.keys(body).length ? patchProfile(id, body) : cur;
    },
    async setPassword(id, password) {
      await call(`/auth/v1/admin/users/${id}`, { method: 'PUT', body: { password } });
      return true;
    },
    async deleteUser(id) {
      // deleting the Auth user also deletes the profile, payments and progress (on delete cascade)
      await call(`/auth/v1/admin/users/${id}`, { method: 'DELETE' });
      cache.delete(id);
      return true;
    },
    async listStudents() {
      const [ps, prog] = await Promise.all([rest('profiles?select=*&role=eq.student&order=created_at.asc'), rest('progress?select=user_id,summary')]);
      const sum = Object.fromEntries(prog.map((p) => [p.user_id, p.summary]));
      return ps.map((p) => ({ ...toUser(p), summary: sum[p.id] ?? {} }));
    },
    async createOrder({ userId, plan, amount, from }) {
      const id = `ord_${crypto.randomBytes(8).toString('hex')}`;
      const row = (await rest('payments', { method: 'POST', body: { id, user_id: userId, plan, amount, from_plan: from }, prefer: 'return=representation' }))[0];
      return toOrder(row);
    },
    async getOrder(id, userId) {
      const row = (await rest(`payments?select=*&id=eq.${encodeURIComponent(id)}&user_id=eq.${userId}`))[0];
      return row ? toOrder(row) : null;
    },
    async markPaid(id, validUntil) {
      const row = (await rest(`payments?id=eq.${encodeURIComponent(id)}`, { method: 'PATCH', body: { status: 'paid', paid_at: iso(Date.now()), method: 'demo', valid_until: validUntil ? iso(validUntil) : null }, prefer: 'return=representation' }))[0];
      return toOrder(row);
    },
    // ---- UPI requests: the student pays by UPI, the admin approves (needs update 004)
    async createPaymentRequest({ userId, plan, amount, from, utr }) {
      const id = `upi_${crypto.randomBytes(8).toString('hex')}`;
      try {
        const row = (await rest('payments', { method: 'POST', body: { id, user_id: userId, plan, amount, from_plan: from, status: 'pending', method: 'upi', utr }, prefer: 'return=representation' }))[0];
        return toOrder(row);
      } catch (e) {
        if (e.code === '23505') throw Object.assign(new Error('This UTR number was already used. Check the 12-digit number in your UPI app.'), { status: 409, public: true });
        if (is004Missing(e)) throw Object.assign(new Error('UPI payments need database update 004. Ask the platform owner to run server/supabase/004_upi_requests.sql in Supabase.'), { status: 503, public: true });
        throw e;
      }
    },
    async listPayments({ status, userId, limit = 200 } = {}) {
      const f = [`select=*`, `order=created_at.desc`, `limit=${Math.min(500, limit)}`];
      if (status) f.push(`status=eq.${status}`);
      else f.push(`status=in.(pending,paid,rejected,failed)`);
      if (userId) f.push(`user_id=eq.${userId}`);
      try {
        return (await rest(`payments?${f.join('&')}`)).map(toOrder);
      } catch (e) {
        if (is004Missing(e)) return [];
        throw e;
      }
    },
    async utrTaken(utr) {
      try {
        return (await rest(`payments?select=id&utr=eq.${encodeURIComponent(utr)}&status=in.(pending,paid)&limit=1`)).length > 0;
      } catch (e) {
        if (is004Missing(e)) throw Object.assign(new Error('UPI payments need database update 004. Ask the platform owner to run server/supabase/004_upi_requests.sql in Supabase.'), { status: 503, public: true });
        throw e;
      }
    },
    async getPayment(id) {
      const row = (await rest(`payments?select=*&id=eq.${encodeURIComponent(id)}`))[0];
      return row ? toOrder(row) : null;
    },
    /** Approve (status 'paid'), reject or cancel. Only touches a payment that is still pending. */
    async decidePayment(id, { status, validUntil, note, by }) {
      const body = { status, note: note ?? null, decided_by: by ?? null, decided_at: iso(Date.now()) };
      if (status === 'paid') Object.assign(body, { paid_at: iso(Date.now()), valid_until: validUntil ? iso(validUntil) : null });
      const row = (await rest(`payments?id=eq.${encodeURIComponent(id)}&status=eq.pending`, { method: 'PATCH', body, prefer: 'return=representation' }))[0];
      return row ? toOrder(row) : null;
    },
    async paidPayments(userId) {
      const rows = await rest(`payments?select=*&status=eq.paid${userId ? `&user_id=eq.${userId}` : ''}&order=paid_at.asc`);
      return rows.map(toOrder);
    },
    async getProgress(id) {
      const row = (await rest(`progress?select=blob,summary&user_id=eq.${id}`))[0];
      return row ? { blob: row.blob, summary: row.summary } : { blob: null };
    },
    async putProgress(id, blob, summary) {
      await rest('progress', { method: 'POST', body: { user_id: id, blob, summary, updated_at: iso(Date.now()) }, prefer: 'resolution=merge-duplicates' });
    },

    // ---- audit log (needs server/supabase/003_audit_log.sql; without it, logging switches itself off)
    async audit(e) {
      if (auditOff) return;
      try {
        await rest('audit_log', { method: 'POST', body: { kind: e.kind ?? 'audit', action: e.action, actor_role: e.role ?? null, actor_id: /^[0-9a-f-]{36}$/i.test(e.actorId ?? '') ? e.actorId : null, actor_email: e.email ?? null, target: e.target ?? null, details: e.details ?? {}, ip: e.ip ?? null } });
      } catch (err) {
        if (err.status === 404 || err.code === 'PGRST205' || err.code === '42501') {
          auditOff = true;
          console.warn('⚠ Audit log is off: run server/supabase/003_audit_log.sql in Supabase, then restart.');
        } else console.error('audit log write failed:', err.message);
      }
    },
    async listAudit({ kind, action, q, limit = 200 } = {}) {
      if (auditOff) return { missing: true, rows: [] };
      const f = [`select=*`, `order=at.desc`, `limit=${Math.min(1000, limit)}`];
      if (kind) f.push(`kind=eq.${kind}`);
      if (action) f.push(`action=like.${encodeURIComponent(action)}*`);
      if (q) f.push(`or=(actor_email.ilike.*${encodeURIComponent(q)}*,target.ilike.*${encodeURIComponent(q)}*)`);
      try {
        const rows = await rest(`audit_log?${f.join('&')}`);
        return { rows: rows.map((r) => ({ id: r.id, at: ms(r.at), kind: r.kind, action: r.action, role: r.actor_role, email: r.actor_email, target: r.target, details: r.details, ip: r.ip })) };
      } catch (err) {
        if (err.status === 404 || err.code === 'PGRST205') return { missing: true, rows: [] };
        throw err;
      }
    },
    async purgeAudit(beforeMs) {
      if (auditOff) return;
      await rest(`audit_log?at=lt.${iso(beforeMs)}`, { method: 'DELETE' }).catch(() => {});
    },

    // ---- monitoring
    async stats() {
      const t0 = Date.now();
      const count = async (table) => {
        try {
          const r = await fetch(`${base}/rest/v1/${table}?select=*`, { method: 'HEAD', headers: { ...headers(secretKey), Prefer: 'count=exact', Range: '0-0' } });
          return Number((r.headers.get('content-range') ?? '').split('/')[1]) || 0;
        } catch {
          return null;
        }
      };
      const [profiles, payments, progress, audit] = await Promise.all(['profiles', 'payments', 'progress', 'audit_log'].map(count));
      const latency = Date.now() - t0;
      let size = null;
      try {
        size = await call('/rest/v1/rpc/s2c_db_size', { method: 'POST', body: {} });
      } catch {
        /* 003 not run yet */
      }
      return { ok: true, latencyMs: latency, rows: { profiles, payments, progress, audit_log: audit }, dbBytes: typeof size === 'number' ? size : null, dbLimitBytes: 500 * 1024 * 1024 };
    },

    // ---- backup: every row of every table (passwords stay inside Supabase Auth and are not exported)
    async backup() {
      const all = async (table, order) => {
        const out = [];
        for (let from = 0; ; from += 1000) {
          const r = await fetch(`${base}/rest/v1/${table}?select=*&order=${order}`, { headers: { ...headers(secretKey), Range: `${from}-${from + 999}` } });
          if (!r.ok) {
            if (r.status === 404) return out;
            throw new SbError(`Backup of ${table} failed (${r.status})`, r.status);
          }
          const rows = await r.json();
          out.push(...rows);
          if (rows.length < 1000) return out;
        }
      };
      const [profiles, payments, progress, settings, audit_log] = await Promise.all([all('profiles', 'created_at.asc'), all('payments', 'created_at.asc'), all('progress', 'user_id.asc'), all('settings', 'id.asc'), all('audit_log', 'at.asc')]);
      return { profiles, payments, progress, settings: settings.map(({ session_secret, ...rest }) => rest), audit_log };
    },

    // ---- forgot password: Supabase emails a link; the link brings an access token back to /reset-password
    async sendReset(email, redirectTo) {
      await call(`/auth/v1/recover?redirect_to=${encodeURIComponent(redirectTo)}`, { method: 'POST', key: publishableKey, body: { email } });
    },
    async resetWithToken(accessToken, password) {
      let user;
      try {
        user = await call('/auth/v1/user', { key: publishableKey, headers: { Authorization: `Bearer ${accessToken}` } });
      } catch {
        throw Object.assign(new Error('This reset link has expired or was already used. Ask for a new one.'), { status: 400, public: true });
      }
      await call(`/auth/v1/admin/users/${user.id}`, { method: 'PUT', body: { password } });
      cache.delete(user.id);
      return getUser(user.id);
    },
  };
}

function toOrder(r) {
  return { id: r.id, userId: r.user_id, plan: r.plan, amount: r.amount, from: r.from_plan, status: r.status, method: r.method, createdAt: ms(r.created_at), paidAt: ms(r.paid_at), validUntil: r.valid_until ? ms(r.valid_until) : null, utr: r.utr ?? null, note: r.note ?? null, decidedBy: r.decided_by ?? null, decidedAt: r.decided_at ? ms(r.decided_at) : null };
}
