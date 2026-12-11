-- V983: reversible, identity-bound cloud derivatives. Approved source URLs, locks and product prices are never rewritten.
alter table public.catalog_background_repairs_v602 add column if not exists pipeline_version integer not null default 602;
alter table public.catalog_background_repairs_v602 add column if not exists identity jsonb;
create or replace function public.claim_background_photos_v602(p_token text)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare result jsonb; owner_key uuid;
begin
 if p_token is null or not exists(select 1 from vault.decrypted_secrets where name='bakery_photo_worker_v602' and decrypted_secret=p_token) then raise exception 'Unauthorized' using errcode='42501'; end if;
 if not pg_try_advisory_xact_lock(602602) then return '[]'::jsonb; end if;
 select user_id into owner_key from public.profiles where active and role='owner' order by user_id limit 1;
 if owner_key is null then return '[]'::jsonb; end if;
 with source_rows as (
 select p.id,coalesce(p.image_url,'') as source,p.photo_revision,
 jsonb_build_array(coalesce(p.name,''),coalesce(p.pack_size,''),coalesce(p.barcode,''),coalesce(p.brand,'')) as identity,
 case
 when nullif(btrim(coalesce(p.image_url,'')),'') is null then 'Missing original photograph'
 when p.image_url not like 'https://%' then 'Source is not a supported HTTPS photograph'
 when (lower(regexp_replace(coalesce(p.pack_size,''),'\s+','','g'))='180ml' and lower(p.name)='royal orange mini in can 180ml' and position('ANd9GcTeJTnBaOQ0XOcidfJXH51fEdAR9M94YblravTsQ2CeuA' in p.image_url)>0)
 or (lower(regexp_replace(coalesce(p.pack_size,''),'\s+','','g'))='195ml' and lower(p.name)='sprite swakto' and position('ANd9GcQFM57_IFOUCMaJgJZCty-ekudChkUAuwHMoyBkKH4CLw' in p.image_url)>0)
 or (lower(regexp_replace(coalesce(p.pack_size,''),'\s+','','g'))='110ml' and lower(p.name)='cornetto max peanut & chocolate' and position('ANd9GcRfRI5dxtZ79RWIe9uGHxQOct-uPEFT0Yv7EcaCdkA94A' in p.image_url)>0)
 or (lower(regexp_replace(coalesce(p.pack_size,''),'\s+','','g'))='260g' and lower(p.name)='neneng durian' and position('ANd9GcQC8tG0x1P0mTugDwmZKkQcAqFThUIuB42ukf-d1WpQ1A' in p.image_url)>0)
 then 'Reported photograph does not match the recorded selling variant'
 else null end as hold_reason
 from public.products p where p.active and p.merged_into is null
)
insert into public.catalog_background_repairs_v602(product_id,source,revision,identity,pipeline_version,status,attempts,next_at,reason)
select id,source,photo_revision,identity,983,case when hold_reason is null then 'pending' else 'review' end,0,now(),hold_reason from source_rows
on conflict(product_id) do update set source=excluded.source,revision=excluded.revision,identity=excluded.identity,pipeline_version=983,status=excluded.status,attempts=0,lease=null,lease_until=null,next_at=now(),storage_path=null,reason=excluded.reason,updated_at=now()
where catalog_background_repairs_v602.pipeline_version<>983 or catalog_background_repairs_v602.source is distinct from excluded.source or catalog_background_repairs_v602.revision is distinct from excluded.revision or catalog_background_repairs_v602.identity is distinct from excluded.identity;
 update public.catalog_background_repairs_v602 q set status=case when attempts>=3 then 'review' else 'pending' end,lease=null,lease_until=null,next_at=now(),reason='Previous worker lease expired',updated_at=now() where q.status='working' and q.lease_until<now();
 with picked as (
 select q.product_id from public.catalog_background_repairs_v602 q join public.products p on p.id=q.product_id
 where q.status='pending' and q.pipeline_version=983 and q.next_at<=now() and q.attempts<3 and p.active and p.merged_into is null and p.image_url=q.source and p.photo_revision is not distinct from q.revision
 and q.identity=jsonb_build_array(coalesce(p.name,''),coalesce(p.pack_size,''),coalesce(p.barcode,''),coalesce(p.brand,''))
 order by case when lower(p.name) ~ 'nutella chocolate|cheez whiz|cobra rise|aice chocolate sundae|cerelac.*rice.*soya|great taste twin.*white' then 0 else 1 end,q.next_at,q.product_id limit 2 for update of q skip locked),
 claimed as (update public.catalog_background_repairs_v602 q set status='working',attempts=attempts+1,lease=gen_random_uuid(),lease_until=now()+interval '5 minutes',updated_at=now() from picked where q.product_id=picked.product_id returning q.*)
 select coalesce(jsonb_agg(jsonb_build_object('product_id',q.product_id,'source',q.source,'revision',q.revision,'identity',q.identity,'lease',q.lease,'attempts',q.attempts,'owner_id',owner_key,'name',p.name,'pack_size',p.pack_size,'brand',p.brand)),'[]'::jsonb) into result from claimed q join public.products p on p.id=q.product_id;
 return result;
end $$;
revoke all on function public.claim_background_photos_v602(text) from public,anon,authenticated;
grant execute on function public.claim_background_photos_v602(text) to service_role;
create or replace function public.finish_background_photo_v602(p_id uuid,p_lease uuid,p_status text,p_path text,p_reason text)
returns boolean language plpgsql security invoker set search_path='' as $$
declare n integer;
begin
 if p_status not in ('ready','review','pending') or p_status='ready' and (p_path is null or p_path !~ '^[a-f0-9-]{36}/[a-f0-9-]{36}/processed-[a-f0-9]{64}\.png$') then return false; end if;
 update public.catalog_background_repairs_v602 q set status=case when p_status='pending' and attempts>=3 then 'review' else p_status end,storage_path=case when p_status='ready' then p_path else null end,reason=left(p_reason,160),lease=null,lease_until=null,next_at=now()+interval '15 minutes',updated_at=now()
 where q.product_id=p_id and q.lease=p_lease and q.status='working' and q.pipeline_version=983
 and exists(select 1 from public.products p where p.id=q.product_id and p.active and p.merged_into is null and p.image_url=q.source and p.photo_revision is not distinct from q.revision and q.identity=jsonb_build_array(coalesce(p.name,''),coalesce(p.pack_size,''),coalesce(p.barcode,''),coalesce(p.brand,'')))
 and (p_status<>'ready' or exists(select 1 from public.catalog_processed_photos_v545 m where m.product_id=q.product_id and m.storage_path=p_path and m.kind='transparent' and m.byte_size<=100000));
 get diagnostics n=row_count; return n=1;
end $$;
revoke all on function public.finish_background_photo_v602(uuid,uuid,text,text,text) from public,anon,authenticated;
grant execute on function public.finish_background_photo_v602(uuid,uuid,text,text,text) to service_role;
with source_rows as (
 select p.id,coalesce(p.image_url,'') as source,p.photo_revision,
 jsonb_build_array(coalesce(p.name,''),coalesce(p.pack_size,''),coalesce(p.barcode,''),coalesce(p.brand,'')) as identity,
 case
 when nullif(btrim(coalesce(p.image_url,'')),'') is null then 'Missing original photograph'
 when p.image_url not like 'https://%' then 'Source is not a supported HTTPS photograph'
 when (lower(regexp_replace(coalesce(p.pack_size,''),'\s+','','g'))='180ml' and lower(p.name)='royal orange mini in can 180ml' and position('ANd9GcTeJTnBaOQ0XOcidfJXH51fEdAR9M94YblravTsQ2CeuA' in p.image_url)>0)
 or (lower(regexp_replace(coalesce(p.pack_size,''),'\s+','','g'))='195ml' and lower(p.name)='sprite swakto' and position('ANd9GcQFM57_IFOUCMaJgJZCty-ekudChkUAuwHMoyBkKH4CLw' in p.image_url)>0)
 or (lower(regexp_replace(coalesce(p.pack_size,''),'\s+','','g'))='110ml' and lower(p.name)='cornetto max peanut & chocolate' and position('ANd9GcRfRI5dxtZ79RWIe9uGHxQOct-uPEFT0Yv7EcaCdkA94A' in p.image_url)>0)
 or (lower(regexp_replace(coalesce(p.pack_size,''),'\s+','','g'))='260g' and lower(p.name)='neneng durian' and position('ANd9GcQC8tG0x1P0mTugDwmZKkQcAqFThUIuB42ukf-d1WpQ1A' in p.image_url)>0)
 then 'Reported photograph does not match the recorded selling variant'
 else null end as hold_reason
 from public.products p where p.active and p.merged_into is null
)
insert into public.catalog_background_repairs_v602(product_id,source,revision,identity,pipeline_version,status,attempts,next_at,reason)
select id,source,photo_revision,identity,983,case when hold_reason is null then 'pending' else 'review' end,0,now(),hold_reason from source_rows
on conflict(product_id) do update set source=excluded.source,revision=excluded.revision,identity=excluded.identity,pipeline_version=983,status=excluded.status,attempts=0,lease=null,lease_until=null,next_at=now(),storage_path=null,reason=excluded.reason,updated_at=now()
where catalog_background_repairs_v602.pipeline_version<>983 or catalog_background_repairs_v602.source is distinct from excluded.source or catalog_background_repairs_v602.revision is distinct from excluded.revision or catalog_background_repairs_v602.identity is distinct from excluded.identity;
