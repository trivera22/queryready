-- QueryReady accounts: run this once in Supabase (SQL Editor > New query > paste > Run).
-- It is safe to run again.

-- One row per person holding their saved progress as JSON.
create table if not exists public.progress (
  user_id uuid primary key references auth.users (id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  constraint progress_size check (pg_column_size(data) < 2000000)
);

-- Row-level security: a signed-in person can only see and change their own row.
-- This is what makes it safe for the public key to live in config.js.
alter table public.progress enable row level security;

drop policy if exists "read own progress" on public.progress;
drop policy if exists "add own progress" on public.progress;
drop policy if exists "change own progress" on public.progress;
drop policy if exists "remove own progress" on public.progress;
create policy "read own progress" on public.progress for select to authenticated using ((select auth.uid()) = user_id);
create policy "add own progress" on public.progress for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "change own progress" on public.progress for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "remove own progress" on public.progress for delete to authenticated using ((select auth.uid()) = user_id);

-- Lets a signed-in person delete their own account (and, through the cascade, their progress).
create or replace function public.delete_my_account()
returns void language sql security definer set search_path = '' as $$
  delete from auth.users where id = auth.uid();
$$;
revoke execute on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
