create table if not exists public.workspace_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  event_type text not null,
  summary text not null,
  created_at timestamptz not null default now()
);
create index if not exists workspace_events_user_created_idx
  on public.workspace_events(user_id, created_at desc);
alter table public.workspace_events enable row level security;
grant select, insert on public.workspace_events to authenticated;
drop policy if exists "Users read own workspace events" on public.workspace_events;
create policy "Users read own workspace events" on public.workspace_events
  for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists "Users insert own workspace events" on public.workspace_events;
create policy "Users insert own workspace events" on public.workspace_events
  for insert to authenticated with check ((select auth.uid()) = user_id);
