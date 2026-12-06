-- Additive migration: the original owner URL remains unchanged; only the exact
-- chosen photo revision can have an immutable saved copy.
alter table public.products add column if not exists photo_revision uuid, add column if not exists image_backup_path text;
alter table public.products add constraint products_manual_photo_backup_path_v180 check (image_backup_path is null or (coalesce(image_url_locked,false) and nullif(image_url,'') is not null and photo_revision is not null and split_part(image_backup_path,'/',2)=id::text and split_part(image_backup_path,'/',3)='manual-'||photo_revision::text||'.png' and image_backup_path ~ '^[a-f0-9-]{36}/[a-f0-9-]{36}/manual-[a-f0-9-]{36}\.png$'));
create or replace function app_private.reset_stale_product_photo_v180() returns trigger language plpgsql security invoker set search_path='' as $$
begin
 if new.image_url is distinct from old.image_url and new.photo_revision is not distinct from old.photo_revision then
  new.photo_revision=null; new.image_backup_path=null;
 end if;
 if not coalesce(new.image_url_locked,false) or nullif(new.image_url,'') is null then
  new.image_backup_path=null;
 end if;
 return new;
end;$$;
create trigger reset_stale_product_photo_v180 before update of image_url,image_url_locked,photo_revision,image_backup_path on public.products for each row execute function app_private.reset_stale_product_photo_v180();
