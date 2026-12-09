-- V602 persistent, bounded catalog photo queue. Only service role can write.
create table if not exists public.catalog_background_repairs_v602(
 product_id uuid primary key references public.products(id) on delete cascade,
 source text not null, revision uuid, status text not null default 'pending' check(status in ('pending','working','ready','review')),
 attempts integer not null default 0 check(attempts between 0 and 3),
 lease uuid, lease_until timestamptz, next_at timestamptz not null default now(),
 storage_path text, reason text, updated_at timestamptz not null default now()
);
alter table public.catalog_background_repairs_v602 enable row level security;
revoke all on public.catalog_background_repairs_v602 from public,anon,authenticated;
grant select on public.catalog_background_repairs_v602 to authenticated;
grant all on public.catalog_background_repairs_v602 to service_role;
create policy background_photo_team_read_v602 on public.catalog_background_repairs_v602 for select to authenticated using ((select app_private.is_team_member()));
create index background_photo_pending_v602 on public.catalog_background_repairs_v602(status,next_at);
create or replace function public.claim_background_photos_v602(p_token text)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare result jsonb; owner_key uuid;
begin
 if p_token is null or not exists(select 1 from vault.decrypted_secrets where name='bakery_photo_worker_v602' and decrypted_secret=p_token) then raise exception 'Unauthorized' using errcode='42501'; end if;
 -- The scheduler calls only this function as service role; lock prevents overlapping claims.
 if not pg_try_advisory_xact_lock(602602) then return '[]'::jsonb; end if;
 select user_id into owner_key from public.profiles where active and role='owner' order by user_id limit 1;
 if owner_key is null then return '[]'::jsonb; end if;
 insert into public.catalog_background_repairs_v602(product_id,source,revision)
 select id,image_url,photo_revision from public.products where active and merged_into is null and not coalesce(image_url_locked,false) and image_url like 'https://%'
 on conflict(product_id) do update set source=excluded.source,revision=excluded.revision,status='pending',attempts=0,lease=null,lease_until=null,next_at=now(),storage_path=null,reason=null,updated_at=now()
 where catalog_background_repairs_v602.source is distinct from excluded.source or catalog_background_repairs_v602.revision is distinct from excluded.revision;
 update public.catalog_background_repairs_v602 q set status=case when attempts>=3 then 'review' else 'pending' end,lease=null,lease_until=null,next_at=now(),reason='Previous worker lease expired',updated_at=now() where q.status='working' and q.lease_until<now();
 with picked as (select q.product_id from public.catalog_background_repairs_v602 q join public.products p on p.id=q.product_id where q.status='pending' and q.next_at<=now() and q.attempts<3 and p.active and p.merged_into is null and not coalesce(p.image_url_locked,false) and p.image_url=q.source and p.photo_revision is not distinct from q.revision order by q.next_at,q.product_id limit 2 for update of q skip locked),
 claimed as (update public.catalog_background_repairs_v602 q set status='working',attempts=attempts+1,lease=gen_random_uuid(),lease_until=now()+interval '5 minutes',updated_at=now() from picked where q.product_id=picked.product_id returning q.*)
 select coalesce(jsonb_agg(jsonb_build_object('product_id',q.product_id,'source',q.source,'revision',q.revision,'lease',q.lease,'attempts',q.attempts,'owner_id',owner_key,'name',p.name,'pack_size',p.pack_size,'brand',p.brand)),'[]'::jsonb) into result from claimed q join public.products p on p.id=q.product_id;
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
 where q.product_id=p_id and q.lease=p_lease and q.status='working' and exists(select 1 from public.products p where p.id=q.product_id and p.active and p.merged_into is null and not coalesce(p.image_url_locked,false) and p.image_url=q.source and p.photo_revision is not distinct from q.revision);
 get diagnostics n=row_count; return n=1;
end $$;
revoke all on function public.finish_background_photo_v602(uuid,uuid,text,text,text) from public,anon,authenticated;
grant execute on function public.finish_background_photo_v602(uuid,uuid,text,text,text) to service_role;
