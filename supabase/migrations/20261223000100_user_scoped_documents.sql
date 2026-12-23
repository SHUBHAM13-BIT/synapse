-- SYNAPSE user-scoped document metadata and storage policies.
-- Apply only after reviewing the migration against the target Supabase project.
create table if not exists public.documents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  filename text not null,
  status text not null default 'uploaded' check (status in ('uploaded', 'indexed', 'failed')),
  created_at timestamptz not null default now(),
  storage_path text not null unique
);

create table if not exists public.document_chunks (
  id uuid primary key default gen_random_uuid(),
  document_id uuid not null references public.documents(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  page_number integer,
  content text not null,
  created_at timestamptz not null default now()
);

create index if not exists documents_user_created_idx
  on public.documents(user_id, created_at desc);
create index if not exists document_chunks_document_idx
  on public.document_chunks(document_id);
create index if not exists document_chunks_user_idx
  on public.document_chunks(user_id);

alter table public.documents enable row level security;
alter table public.document_chunks enable row level security;
grant select, insert, update, delete on public.documents to authenticated;
grant select, insert, update, delete on public.document_chunks to authenticated;

drop policy if exists "Users read own documents" on public.documents;
create policy "Users read own documents" on public.documents
  for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists "Users insert own documents" on public.documents;
create policy "Users insert own documents" on public.documents
  for insert to authenticated with check ((select auth.uid()) = user_id);
drop policy if exists "Users update own documents" on public.documents;
create policy "Users update own documents" on public.documents
  for update to authenticated using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
drop policy if exists "Users delete own documents" on public.documents;
create policy "Users delete own documents" on public.documents
  for delete to authenticated using ((select auth.uid()) = user_id);

drop policy if exists "Users read own chunks" on public.document_chunks;
create policy "Users read own chunks" on public.document_chunks
  for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists "Users insert own chunks" on public.document_chunks;
create policy "Users insert own chunks" on public.document_chunks
  for insert to authenticated with check ((select auth.uid()) = user_id);
drop policy if exists "Users delete own chunks" on public.document_chunks;
create policy "Users delete own chunks" on public.document_chunks
  for delete to authenticated using ((select auth.uid()) = user_id);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('synapse-documents', 'synapse-documents', false, 15728640,
        array['application/pdf', 'text/plain', 'text/markdown'])
on conflict (id) do update set public = false, file_size_limit = 15728640,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Users read own document objects" on storage.objects;
create policy "Users read own document objects" on storage.objects
  for select to authenticated using (
    bucket_id = 'synapse-documents' and (storage.foldername(name))[1] = (select auth.uid())::text
  );
drop policy if exists "Users upload own document objects" on storage.objects;
create policy "Users upload own document objects" on storage.objects
  for insert to authenticated with check (
    bucket_id = 'synapse-documents' and (storage.foldername(name))[1] = (select auth.uid())::text
  );
drop policy if exists "Users update own document objects" on storage.objects;
create policy "Users update own document objects" on storage.objects
  for update to authenticated using (
    bucket_id = 'synapse-documents' and (storage.foldername(name))[1] = (select auth.uid())::text
  ) with check (
    bucket_id = 'synapse-documents' and (storage.foldername(name))[1] = (select auth.uid())::text
  );
drop policy if exists "Users delete own document objects" on storage.objects;
create policy "Users delete own document objects" on storage.objects
  for delete to authenticated using (
    bucket_id = 'synapse-documents' and (storage.foldername(name))[1] = (select auth.uid())::text
  );
