-- Step2Code update 5: the admin can show or hide the "Demo student" button.
-- Run ONCE in Supabase → SQL Editor (safe to run again).
alter table public.settings add column if not exists demo_student boolean not null default true;
