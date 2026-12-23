create table if not exists public.research_notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  content text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.research_notes enable row level security;
grant select, insert, update, delete on public.research_notes to authenticated;
drop policy if exists "Users manage own research notes" on public.research_notes;
create policy "Users manage own research notes" on public.research_notes
  for all to authenticated using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
