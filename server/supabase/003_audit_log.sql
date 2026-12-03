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
