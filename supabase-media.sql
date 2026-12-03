-- Run this once in Supabase: SQL Editor -> New query -> paste -> Run.
-- Creates a PRIVATE bucket "media" where each signed-in user can only touch files in their own folder (named by their user id).
insert into storage.buckets (id, name, public) values ('media', 'media', false) on conflict (id) do nothing;
create policy "media read own"   on storage.objects for select to authenticated using (bucket_id = 'media' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "media insert own" on storage.objects for insert to authenticated with check (bucket_id = 'media' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "media update own" on storage.objects for update to authenticated using (bucket_id = 'media' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "media delete own" on storage.objects for delete to authenticated using (bucket_id = 'media' and (storage.foldername(name))[1] = auth.uid()::text);
-- Free plan: each file can be at most 50 MB (Storage -> Settings -> upload size), and 1 GB in total.
