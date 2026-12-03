-- Step2Code update 2: plans last 3 months.
-- Run ONCE in Supabase → SQL Editor (safe to run again).

-- When the student's plan ends (null = never, e.g. a scholarship given by an admin).
alter table public.profiles add column if not exists plan_expires_at timestamptz;

-- How long each payment is valid for.
alter table public.payments add column if not exists valid_until timestamptz;

-- Existing paid students: give them 3 months from today.
update public.profiles
set plan_expires_at = now() + interval '3 months'
where plan <> 'free' and plan_expires_at is null and demo = false;
