-- Private immutable backups of legacy owner product presentation assets.
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('catalog-asset-backups-v381','catalog-asset-backups-v381',false,35651584,array['application/octet-stream'])
on conflict(id) do nothing;
create policy catalog_asset_backup_v381_read on storage.objects for select to authenticated
using (bucket_id='catalog-asset-backups-v381' and (select app_private.is_owner()) and (storage.foldername(name))[1]=(select auth.uid())::text and name ~ '^[0-9a-f-]{36}/[0-9a-f-]{36}/(edit|mesh|spin)[.]bin$' and exists(select 1 from public.products p where p.id::text=(storage.foldername(name))[2] and p.active=true));
create policy catalog_asset_backup_v381_insert on storage.objects for insert to authenticated
with check (bucket_id='catalog-asset-backups-v381' and (select app_private.is_owner()) and (storage.foldername(name))[1]=(select auth.uid())::text and name ~ '^[0-9a-f-]{36}/[0-9a-f-]{36}/(edit|mesh|spin)[.]bin$' and exists(select 1 from public.products p where p.id::text=(storage.foldername(name))[2] and p.active=true));
