
revoke execute on function public.tg_notify_candidatura_status() from public, anon, authenticated;
revoke execute on function public.tg_notify_nova_candidatura() from public, anon, authenticated;

-- Restringir listagem em buckets públicos: leitura permitida apenas por path direto (não listagem ampla)
drop policy if exists "avatars_public_read" on storage.objects;
create policy "avatars_public_read" on storage.objects for select
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] is not null);

drop policy if exists "logos_public_read" on storage.objects;
create policy "logos_public_read" on storage.objects for select
  using (bucket_id = 'logos' and (storage.foldername(name))[1] is not null);
