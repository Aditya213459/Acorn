-- Paid "explain my mistake". Run once in Supabase > SQL Editor (after schema.sql).
create table if not exists public.entitlements (
  user_id uuid primary key references auth.users(id) on delete cascade,
  plan text not null default 'free',
  expires_at timestamptz
);
alter table public.entitlements enable row level security;
create policy "read own plan" on public.entitlements for select using (auth.uid() = user_id);
-- Only you (dashboard / payment webhook) write plans. Students cannot.

create table if not exists public.explain_usage (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  used_on date not null default current_date
);
alter table public.explain_usage enable row level security;
create policy "read own usage"   on public.explain_usage for select using (auth.uid() = user_id);
create policy "insert own usage" on public.explain_usage for insert with check (auth.uid() = user_id);
