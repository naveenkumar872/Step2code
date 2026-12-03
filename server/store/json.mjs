// Storage in one JSON file. Used for local development when no Supabase keys are set.
// NOTE: on Render's free plan the disk is wiped on restart, so use Supabase there.
import { mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import crypto from 'node:crypto';
import { promisify } from 'node:util';

const scrypt = promisify(crypto.scrypt);
const DEMO_PASSWORD = 'demo1234';
const newId = (p) => `${p}_${crypto.randomBytes(8).toString('hex')}`;
const pubErr = (status, message) => Object.assign(new Error(message), { status, public: true });

async function hashPassword(password, salt = crypto.randomBytes(16).toString('hex')) {
  const hash = (await scrypt(password, salt, 64)).toString('hex');
  return { salt, hash };
}
async function checkPassword(password, user) {
  const { hash } = await hashPassword(password, user.salt);
  return crypto.timingSafeEqual(Buffer.from(hash, 'hex'), Buffer.from(user.passHash, 'hex'));
}

export async function jsonStore(dataDir) {
  mkdirSync(dataDir, { recursive: true });
  const file = join(dataDir, 'db.json');
  let db;
  try {
    db = JSON.parse(readFileSync(file, 'utf8'));
  } catch {
    db = { secret: crypto.randomBytes(32).toString('hex'), settings: { paywall: false, prices: { basic: 50, premium: 100 } }, users: [], payments: [], progress: {} };
    for (const [role, name, email, extra] of [
      ['student', 'Aditi Kumar', 'student@demo.step2code', { college: 'Demo Engineering College', year: '1', department: 'CSE' }],
      ['admin', 'Prof. Ramesh Iyer', 'admin@demo.step2code', { college: 'Demo Engineering College' }],
    ]) {
      const { salt, hash } = await hashPassword(DEMO_PASSWORD);
      db.users.push({ id: newId(role === 'admin' ? 'adm' : 'stu'), role, name, email, salt, passHash: hash, plan: 'free', createdAt: Date.now(), lastActive: 0, demo: true, ...extra });
    }
    writeFileSync(file, JSON.stringify(db, null, 1));
  }

  let timer = null;
  const save = () => {
    if (timer) return;
    timer = setTimeout(() => {
      timer = null;
      writeFileSync(`${file}.tmp`, JSON.stringify(db, null, 1));
      renameSync(`${file}.tmp`, file);
    }, 150);
  };
  const pub = (u) =>
    u
      ? { id: u.id, role: u.role, name: u.name, email: u.email, college: u.college ?? '', year: u.year ?? '', department: u.department ?? '', plan: u.plan, planExpiresAt: u.planExpiresAt ?? null, demo: !!u.demo, createdAt: u.createdAt, lastActive: u.lastActive ?? 0 }
      : null;
  const find = (id) => db.users.find((u) => u.id === id);
  const emailTaken = (email, role, exceptId) => {
    const other = db.users.find((u) => u.email === email && u.id !== exceptId);
    if (other) throw pubErr(409, other.role === role ? `A ${role} account with this email already exists.` : `This email is already used by a ${other.role} account. Use another email.`);
  };

  return {
    kind: `JSON file (${file})`,
    secret: db.secret,
    async ping() {
      return true;
    },
    async getSettings() {
      return { ...db.settings, upi: db.settings.upi ?? { id: '', name: '' }, upiReady: true, demoStudent: db.settings.demoStudent !== false, demoSwitchReady: true };
    },
    async setSettings(patch) {
      if (typeof patch.paywall === 'boolean') db.settings.paywall = patch.paywall;
      if (patch.prices) db.settings.prices = patch.prices;
      if (patch.upi) db.settings.upi = { id: patch.upi.id ?? '', name: patch.upi.name ?? '' };
      if (typeof patch.demoStudent === 'boolean') db.settings.demoStudent = patch.demoStudent;
      save();
      return this.getSettings();
    },
    async register({ role, name, email, password, college, year, department }) {
      emailTaken(email, role);
      const { salt, hash } = await hashPassword(password);
      const u = { id: newId(role === 'admin' ? 'adm' : 'stu'), role, name, email, salt, passHash: hash, plan: 'free', planExpiresAt: null, createdAt: Date.now(), lastActive: Date.now(), college, year, department };
      db.users.push(u);
      save();
      return pub(u);
    },
    async login({ role, email, password }) {
      const u = db.users.find((x) => x.email === email && x.role === role);
      if (!u || !(await checkPassword(password, u))) return null;
      return pub(u);
    },
    async demoUser(role) {
      return pub(db.users.find((u) => u.demo && u.role === role));
    },
    async getUser(id) {
      return pub(find(id));
    },
    async touch(id) {
      const u = find(id);
      if (u) {
        u.lastActive = Date.now();
        save();
      }
    },
    async setPlan(id, plan, planExpiresAt) {
      const u = find(id);
      if (!u) return null;
      u.plan = plan;
      u.planExpiresAt = plan === 'free' ? null : planExpiresAt ?? null;
      save();
      return pub(u);
    },
    async updateProfile(id, patch) {
      const u = find(id);
      if (!u) return null;
      if (patch.email && patch.email !== u.email) emailTaken(patch.email, u.role, id);
      for (const k of ['name', 'email', 'college', 'year', 'department']) if (patch[k] !== undefined) u[k] = patch[k];
      save();
      return pub(u);
    },
    async setPassword(id, password) {
      const u = find(id);
      if (!u) return false;
      Object.assign(u, await hashPassword(password).then(({ salt, hash }) => ({ salt, passHash: hash })));
      save();
      return true;
    },
    async deleteUser(id) {
      const before = db.users.length;
      db.users = db.users.filter((u) => u.id !== id);
      db.payments = db.payments.filter((p) => p.userId !== id);
      delete db.progress[id];
      save();
      return db.users.length < before;
    },
    async listStudents() {
      return db.users.filter((u) => u.role === 'student').map((u) => ({ ...pub(u), summary: db.progress[u.id]?.summary ?? {} }));
    },
    async createOrder(o) {
      const order = { id: newId('ord'), status: 'created', createdAt: Date.now(), ...o };
      db.payments.push(order);
      save();
      return order;
    },
    async getOrder(id, userId) {
      return db.payments.find((p) => p.id === id && p.userId === userId) ?? null;
    },
    async markPaid(id, validUntil) {
      const p = db.payments.find((x) => x.id === id);
      Object.assign(p, { status: 'paid', paidAt: Date.now(), method: 'demo', validUntil });
      save();
      return p;
    },
    async createPaymentRequest({ userId, plan, amount, from, utr }) {
      if (db.payments.some((p) => p.utr === utr && (p.status === 'pending' || p.status === 'paid'))) throw pubErr(409, 'This UTR number was already used. Check the 12-digit number in your UPI app.');
      const p = { id: newId('upi'), status: 'pending', method: 'upi', createdAt: Date.now(), userId, plan, amount, from, utr };
      db.payments.push(p);
      save();
      return p;
    },
    async listPayments({ status, userId, limit = 200 } = {}) {
      return db.payments
        .filter((p) => (status ? p.status === status : p.status !== 'created') && (!userId || p.userId === userId))
        .sort((a, b) => b.createdAt - a.createdAt)
        .slice(0, limit);
    },
    async utrTaken(utr) {
      return db.payments.some((p) => p.utr === utr && (p.status === 'pending' || p.status === 'paid'));
    },
    async getPayment(id) {
      return db.payments.find((p) => p.id === id) ?? null;
    },
    async decidePayment(id, { status, validUntil, note, by }) {
      const p = db.payments.find((x) => x.id === id && x.status === 'pending');
      if (!p) return null;
      Object.assign(p, { status, note: note ?? null, decidedBy: by ?? null, decidedAt: Date.now() }, status === 'paid' ? { paidAt: Date.now(), validUntil } : {});
      save();
      return p;
    },
    async paidPayments(userId) {
      return db.payments.filter((p) => p.status === 'paid' && (!userId || p.userId === userId));
    },
    async getProgress(id) {
      return db.progress[id] ?? { blob: null };
    },
    async putProgress(id, blob, summary) {
      db.progress[id] = { blob, summary, updatedAt: Date.now() };
      save();
    },

    // ---- audit log (kept to the newest 5000 entries in the file)
    async audit(e) {
      db.audit ??= [];
      db.audit.push({ id: (db.audit.at(-1)?.id ?? 0) + 1, at: Date.now(), kind: e.kind ?? 'audit', action: e.action, role: e.role ?? null, email: e.email ?? null, target: e.target ?? null, details: e.details ?? {}, ip: e.ip ?? null });
      if (db.audit.length > 5000) db.audit.splice(0, db.audit.length - 5000);
      save();
    },
    async listAudit({ kind, action, q, limit = 200 } = {}) {
      const rows = (db.audit ?? [])
        .filter((r) => (!kind || r.kind === kind) && (!action || r.action.startsWith(action)) && (!q || `${r.email ?? ''} ${r.target ?? ''}`.toLowerCase().includes(q.toLowerCase())))
        .slice(-Math.min(1000, limit))
        .reverse();
      return { rows };
    },
    async purgeAudit(beforeMs) {
      db.audit = (db.audit ?? []).filter((r) => r.at >= beforeMs);
      save();
    },
    async stats() {
      const size = Buffer.byteLength(JSON.stringify(db));
      return { ok: true, latencyMs: 0, rows: { profiles: db.users.length, payments: db.payments.length, progress: Object.keys(db.progress).length, audit_log: (db.audit ?? []).length }, dbBytes: size, dbLimitBytes: null };
    },
    async backup() {
      return {
        profiles: db.users.map(({ salt, passHash, ...u }) => u),
        payments: db.payments,
        progress: Object.entries(db.progress).map(([user_id, p]) => ({ user_id, ...p })),
        settings: [db.settings],
        audit_log: db.audit ?? [],
      };
    },
    async sendReset() {
      throw pubErr(501, 'Password reset by email needs the Supabase setup. Ask your admin to reset your password.');
    },
    async resetWithToken() {
      throw pubErr(501, 'Password reset by email needs the Supabase setup.');
    },
  };
}
