-- 0022: a log of the order emails the site has sent, one row per order and kind.
--
-- The app sends an email when an order reaches a step (bank transfer instructions, payment
-- received, shopped, on the way, delivered, and so on). Before sending it claims the row
-- (order_id, kind); the primary key makes a second claim fail, so a step that is reached twice
-- (PayPal's capture call and its webhook, a double click) never sends the email twice.
--
-- Only the server (service role) reads or writes it. Row security is on with no policies, so
-- signed-in users, drivers and admins cannot reach it through the API.
-- Safe to run more than once.

create table if not exists public.order_emails (
  order_id uuid not null references public.orders (id) on delete cascade,
  kind text not null check (kind ~ '^[a-z_]{3,40}$'),
  recipient text not null,
  status text not null default 'sending' check (status in ('sending', 'sent', 'failed', 'skipped')),
  provider_id text,
  error text,
  created_at timestamptz not null default now(),
  sent_at timestamptz,
  primary key (order_id, kind)
);

alter table public.order_emails enable row level security;

revoke all on public.order_emails from anon, authenticated;
grant select, insert, update, delete on public.order_emails to service_role;
