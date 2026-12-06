-- V195 additive cloud backups of existing approved catalog sources.
-- No product prices, source URLs, owner locks or existing records are altered.
alter table public.products add column if not exists auto_image_backup_path text, add column if not exists auto_image_backup_source text, add column if not exists auto_image_backup_revision uuid;
alter table public.products add constraint products_auto_photo_backup_v195 check (
 (auto_image_backup_path is null and auto_image_backup_source is null and auto_image_backup_revision is null)
 or (auto_image_backup_path is not null and auto_image_backup_source is not null and auto_image_backup_revision is not null
 and not image_url_locked and image_url is not null and auto_image_backup_source=image_url
 and split_part(auto_image_backup_path,'/',2)=id::text
 and split_part(auto_image_backup_path,'/',3)='auto-'||auto_image_backup_revision::text||'.png'
 and auto_image_backup_path ~ '^[a-f0-9-]{36}/[a-f0-9-]{36}/auto-[a-f0-9-]{36}[.]png$'));
create or replace function app_private.reset_auto_catalog_photo_v195() returns trigger language plpgsql security invoker set search_path='' as $$
begin
 if new.image_url is distinct from old.image_url or new.image_url_locked then
  new.auto_image_backup_path=null; new.auto_image_backup_source=null; new.auto_image_backup_revision=null;
 end if;
 return new;
end;$$;
create trigger reset_auto_catalog_photo_v195 before update of image_url,image_url_locked on public.products for each row execute function app_private.reset_auto_catalog_photo_v195();