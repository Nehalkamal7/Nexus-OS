
-- Avatars & logos: readable by any signed-in user, writable in own folder
create policy "avatars_logos_read" on storage.objects for select to authenticated
  using (bucket_id in ('avatars','logos'));
create policy "avatars_logos_insert" on storage.objects for insert to authenticated
  with check (bucket_id in ('avatars','logos') and (storage.foldername(name))[1] = auth.uid()::text);
create policy "avatars_logos_update" on storage.objects for update to authenticated
  using (bucket_id in ('avatars','logos') and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id in ('avatars','logos') and (storage.foldername(name))[1] = auth.uid()::text);
create policy "avatars_logos_delete" on storage.objects for delete to authenticated
  using (bucket_id in ('avatars','logos') and (storage.foldername(name))[1] = auth.uid()::text);

-- Shared work buckets: signed-in read/upload, owner-only mutate
create policy "workfiles_read" on storage.objects for select to authenticated
  using (bucket_id in ('documents','attachments','project-files','chat-files'));
create policy "workfiles_insert" on storage.objects for insert to authenticated
  with check (bucket_id in ('documents','attachments','project-files','chat-files') and owner = auth.uid());
create policy "workfiles_update" on storage.objects for update to authenticated
  using (bucket_id in ('documents','attachments','project-files','chat-files') and owner = auth.uid())
  with check (bucket_id in ('documents','attachments','project-files','chat-files') and owner = auth.uid());
create policy "workfiles_delete" on storage.objects for delete to authenticated
  using (bucket_id in ('documents','attachments','project-files','chat-files') and owner = auth.uid());

-- Exports: strictly per-user folders
create policy "exports_own" on storage.objects for all to authenticated
  using (bucket_id = 'exports' and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id = 'exports' and (storage.foldername(name))[1] = auth.uid()::text);
