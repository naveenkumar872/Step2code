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
