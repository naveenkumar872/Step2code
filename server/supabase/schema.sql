-- Step2Code tables for Supabase.
-- Run this ONCE: Supabase dashboard → SQL Editor → New query → paste everything → Run.
-- Safe to run again: it only creates what is missing.

-- 1. Profiles: one row per account (student or admin). The password lives in Supabase Auth, not here.
create table if not exists public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  role        text not null check (role in ('student', 'admin')),
  name        text not null,
  email       text not null,
  college     text not null default '',
  year        text not null default '',
  department  text not null default '',
  plan        text not null default 'free' check (plan in ('free', 'basic', 'premium')),
  demo        boolean not null default false,
  plan_expires_at timestamptz,
  created_at  timestamptz not null default now(),
  last_active timestamptz
);
create index if not exists profiles_role_idx on public.profiles (role);
create index if not exists profiles_email_idx on public.profiles (lower(email));

-- 2. Payments (demo now; Razorpay later).
create table if not exists public.payments (
  id         text primary key,
  user_id    uuid not null references public.profiles (id) on delete cascade,
  plan       text not null check (plan in ('basic', 'premium')),
  amount     integer not null check (amount >= 0),
  from_plan  text not null,
  status     text not null default 'created' check (status in ('created', 'paid', 'failed')),
  method     text,
  valid_until timestamptz,
  created_at timestamptz not null default now(),
  paid_at    timestamptz
);
create index if not exists payments_user_idx on public.payments (user_id);
create index if not exists payments_status_idx on public.payments (status);

-- 3. Progress: each student's saved progress (synced from the browser) and a short summary for the admin.
create table if not exists public.progress (
  user_id    uuid primary key references public.profiles (id) on delete cascade,
  blob       jsonb not null default '{}'::jsonb,
  summary    jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- 4. Settings: exactly one row (the admin's paid-content switch and prices).
create table if not exists public.settings (
  id             integer primary key default 1 check (id = 1),
  paywall        boolean not null default false,
  price_basic    integer not null default 50 check (price_basic >= 1),
  price_premium  integer not null default 100 check (price_premium > price_basic),
  session_secret text
);
insert into public.settings (id) values (1) on conflict (id) do nothing;

-- Security: turn on Row Level Security and add NO policies.
-- Result: the public (anon / publishable) key can read or change nothing.
-- Only the Step2Code server, using the secret (service_role) key, can use these tables.
alter table public.profiles enable row level security;
alter table public.payments enable row level security;
alter table public.progress enable row level security;
alter table public.settings enable row level security;

-- Access: newer Supabase projects do not grant table access automatically.
-- Give it ONLY to the server's secret key (service_role). The public key (anon / authenticated) gets nothing.
grant usage on schema public to service_role;
grant select, insert, update, delete on public.profiles, public.payments, public.progress, public.settings to service_role;
-- Step2Code update 3: audit log (who did what, when) and error log, for the admin's Audit log and System pages.
-- Run ONCE in Supabase → SQL Editor (safe to run again).

create table if not exists public.audit_log (
  id          bigint generated always as identity primary key,
  at          timestamptz not null default now(),
  kind        text not null default 'audit' check (kind in ('audit', 'error')),
  action      text not null,            -- e.g. login.ok, login.fail, register, plan.change, student.delete, error.server
  actor_role  text,                     -- student / admin / system / visitor
  actor_id    uuid,
  actor_email text,
  target      text,                     -- what it was done to (a student email, a setting, a URL)
  details     jsonb not null default '{}'::jsonb,
  ip          text
);
create index if not exists audit_log_at_idx on public.audit_log (at desc);
create index if not exists audit_log_action_idx on public.audit_log (action);
create index if not exists audit_log_kind_idx on public.audit_log (kind);

-- Locked like the other tables: only the server's secret key can use it.
alter table public.audit_log enable row level security;
grant select, insert, delete on public.audit_log to service_role;

-- Database size for the admin's System page (read-only, server only).
create or replace function public.s2c_db_size() returns bigint
language sql security definer set search_path = public
as $$ select pg_database_size(current_database()) $$;
revoke all on function public.s2c_db_size() from public, anon, authenticated;
grant execute on function public.s2c_db_size() to service_role;
-- Step2Code update 4: pay by UPI, admin approves.
-- Run ONCE in Supabase → SQL Editor (safe to run again).

-- payments can now wait for the admin ('pending') or be turned down ('rejected')
alter table public.payments drop constraint if exists payments_status_check;
alter table public.payments add constraint payments_status_check check (status in ('created', 'pending', 'paid', 'failed', 'rejected'));

alter table public.payments add column if not exists utr text;          -- the 12-digit UPI reference the student typed
alter table public.payments add column if not exists note text;         -- reason when rejected / cancelled
alter table public.payments add column if not exists decided_by text;   -- admin email who approved or rejected
alter table public.payments add column if not exists decided_at timestamptz;

-- one UTR can be used for only one waiting or approved payment
create unique index if not exists payments_utr_unique on public.payments (utr) where utr is not null and status in ('pending', 'paid');
create index if not exists payments_pending_idx on public.payments (created_at) where status = 'pending';

-- where students send the money (set it in Admin → Payment requests)
alter table public.settings add column if not exists upi_id text;
alter table public.settings add column if not exists upi_name text;
-- Step2Code update 5: the admin can show or hide the "Demo student" button.
-- Run ONCE in Supabase → SQL Editor (safe to run again).
alter table public.settings add column if not exists demo_student boolean not null default true;
