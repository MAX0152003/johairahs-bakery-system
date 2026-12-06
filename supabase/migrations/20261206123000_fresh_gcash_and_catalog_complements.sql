-- Start a fresh operational ledger; historical payment and claim evidence is retained.
create table if not exists app_private.gcash_active_epoch(singleton boolean primary key default true check(singleton),started_at timestamptz not null default now());
alter table app_private.gcash_active_epoch enable row level security;
revoke all on app_private.gcash_active_epoch from public,anon,authenticated;
insert into app_private.gcash_active_epoch(singleton,started_at) values(true,now()) on conflict(singleton) do update set started_at=excluded.started_at;
alter table app_private.gcash_receipt_log add column if not exists last_scan_at timestamptz not null default now();
update app_private.gcash_receipt_log set last_scan_at=first_scan_at;
create or replace function public.gcash_record_receipt(p_ref text,p_amount bigint,p_time timestamptz,p_contact_name text,p_contact_number text,p_bank text,p_backup_ref text,p_trace_id text,p_wallet text,p_commit boolean)
returns jsonb language plpgsql security definer set search_path='' as $$
declare canonical text; r app_private.gcash_receipt_log; t public.gcash_transactions; confirmed boolean:=false; fp text; expected text; destination text;
begin
 if auth.uid() is null or not app_private.is_team_member() then raise exception 'Team access required' using errcode='42501';end if;
 p_ref:=upper(regexp_replace(coalesce(p_ref,''),'[[:space:]-]','','g'));
 if p_ref !~ '^[A-Z0-9]{8,40}$' or p_ref !~ '[0-9]' or p_amount is null or p_amount not between 1 and 100000000 or p_time is null or p_time>now()+interval '5 minutes' or p_commit is null then raise exception 'Check reference, amount and actual receipt date/time';end if;
 if coalesce(p_bank,'') not in ('','landbank','gotyme') then raise exception 'Invalid receipt provider';end if;
 perform pg_advisory_xact_lock(115123);
 canonical:=app_private.gcash_resolve_reference(p_ref,false);
 select * into t from public.gcash_transactions where reference=canonical and not is_test for update;
 select * into r from app_private.gcash_receipt_log where reference=canonical or submitted_reference=p_ref order by (claim_at is not null) desc limit 1 for update;
 if t.claim_state='claimed' or r.claim_at is not null then
  return jsonb_build_object('status','already_claimed','reference',canonical,'claim_at',coalesce(r.claim_at,t.claim_at),'receipt_at',coalesce(r.receipt_at,t.occurred_at),'first_scan_at',r.first_scan_at,'amount_cents',coalesce(r.amount_cents,t.amount_cents),'verified_payment',coalesce(r.verified_payment,t.verified,false));
 end if;
 fp:=encode(extensions.digest(canonical,'sha256'),'hex');
 if exists(select 1 from app_private.gcash_receipt_keys where not is_test and fingerprint in (fp,encode(extensions.digest(p_ref,'sha256'),'hex'))) then
  return jsonb_build_object('status','already_claimed','reference',canonical,'archived',true);
 end if;
 select regexp_replace(coalesce(receiving_number,''),'[^0-9]','','g') into expected from public.gcash_settings where id;
 destination:=regexp_replace(coalesce(p_contact_number,''),'[^0-9]','','g');
 if destination like '639%' then destination:='0'||substring(destination from 3);end if;
 if expected like '639%' then expected:='0'||substring(expected from 3);end if;
 if expected ~ '^09[0-9]{9}$' and ((destination ~ '^09[0-9]{9}$' and destination<>expected) or (p_bank='gotyme' and destination ~ '^[0-9]{4}$' and destination<>right(expected,4))) then
  return jsonb_build_object('status','suspicious','reference',canonical,'reason','Recipient account does not match the registered receiving account.');
 end if;
 if coalesce(p_bank,'')<>'' and btrim(coalesce(p_wallet,''))<>'' and regexp_replace(upper(p_wallet),'[^A-Z0-9]','','g') not in ('GCASH','GXCHANGEINC','GXCHANGEINCGCASH') then
  return jsonb_build_object('status','suspicious','reference',canonical,'reason','Destination wallet does not match GCash.');
 end if;
 if t.claim_state='reserved' then return jsonb_build_object('status','reserved','reference',canonical);end if;
 if (r.reference is not null and (r.amount_cents<>p_amount or abs(extract(epoch from r.receipt_at-p_time))>300)) or (t.id is not null and (t.amount_cents<>p_amount or (t.occurred_at is not null and abs(extract(epoch from t.occurred_at-p_time))>300))) then
  return jsonb_build_object('status','conflict','reference',canonical);
 end if;
 confirmed:=coalesce(t.verified,false) and t.occurred_at is not null;
 if r.reference is null then
  insert into app_private.gcash_receipt_log(reference,submitted_reference,amount_cents,receipt_at,scan_by,contact_name,contact_number,bank,backup_ref,trace_id,wallet,verified_payment)
  values(canonical,p_ref,p_amount,p_time,auth.uid(),left(coalesce(p_contact_name,''),100),left(coalesce(p_contact_number,''),20),coalesce(p_bank,''),left(coalesce(p_backup_ref,''),40),left(coalesce(p_trace_id,''),12),left(coalesce(p_wallet,''),40),confirmed)
  returning * into r;
 end if;
 if not p_commit then
  update app_private.gcash_receipt_log set last_scan_at=now(),verified_payment=confirmed where reference=r.reference and claim_at is null returning * into r;
 end if;
 if p_commit then
  if t.id is not null then
   update public.gcash_transactions set claim_state='claimed',claim_at=now(),claim_by=auth.uid(),fee_cents=app_private.gcash_fixed_fee(p_amount)
   where id=t.id and claim_state='unclaimed' and amount_cents=p_amount;
   if not found then raise exception 'Claim changed; check again';end if;
  end if;
  update app_private.gcash_receipt_log set claim_at=now(),claim_by=auth.uid(),verified_payment=confirmed,last_scan_at=now()
  where reference=r.reference and claim_at is null returning * into r;
  if not found then raise exception 'Already claimed';end if;
  insert into app_private.gcash_receipt_keys(fingerprint,is_test)
  select encode(extensions.digest(ref,'sha256'),'hex'),false from (select canonical as ref union select p_ref union select alias from app_private.gcash_verified_aliases where transaction_id=t.id and not is_test) keys on conflict do nothing;
 end if;
 return jsonb_build_object('status',case when p_commit then 'recorded_claim' else 'recorded' end,'reference',canonical,'amount_cents',r.amount_cents,'receipt_at',r.receipt_at,'first_scan_at',r.first_scan_at,'claim_at',r.claim_at,'verified_payment',confirmed);
end $$;
revoke all on function public.gcash_record_receipt(text,bigint,timestamptz,text,text,text,text,text,text,boolean) from public,anon;
grant execute on function public.gcash_record_receipt(text,bigint,timestamptz,text,text,text,text,text,text,boolean) to authenticated;
create or replace function public.gcash_receipt_log_summary()
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare result jsonb; epoch timestamptz;
begin
 if auth.uid() is null or not app_private.is_owner() then raise exception 'Owner required' using errcode='42501';end if;
 select started_at into epoch from app_private.gcash_active_epoch where singleton;
 select jsonb_build_object('scanned',count(*),'claimed',count(*) filter(where claim_at is not null),'unclaimed',count(*) filter(where claim_at is null),'claim_amount',coalesce(sum(amount_cents) filter(where claim_at is not null),0),'unverified_claim_amount',coalesce(sum(amount_cents) filter(where claim_at is not null and not verified_payment),0)) into result from app_private.gcash_receipt_log where last_scan_at>=epoch and (claim_at is null or claim_at>=epoch);
 return result||jsonb_build_object('started_at',epoch,'records',coalesce((select jsonb_agg(to_jsonb(q) order by q.first_scan_at desc) from (select reference,submitted_reference,amount_cents,receipt_at,first_scan_at,scan_by,claim_at,claim_by,contact_name,contact_number,bank,backup_ref,trace_id,wallet,verified_payment from app_private.gcash_receipt_log where last_scan_at>=epoch and (claim_at is null or claim_at>=epoch) order by last_scan_at desc limit 500) q),'[]'::jsonb));
end $$;
revoke all on function public.gcash_receipt_log_summary() from public,anon;
grant execute on function public.gcash_receipt_log_summary() to authenticated;
-- Only complementary metadata with a unique exact product identity and the same
-- image, approved price, unit, category and brand may be automatically combined.
create or replace function app_private.merge_catalog_complement_v150(p_keep uuid,p_drop uuid,p_actor uuid)
returns boolean language plpgsql set search_path='' as $$
declare a public.products; b public.products; matches integer;
begin
 if p_keep=p_drop or p_actor is null or not exists(select 1 from public.profiles where user_id=p_actor and role='owner' and active) then return false;end if;
 perform pg_advisory_xact_lock(hashtextextended(least(p_keep::text,p_drop::text),0));
 perform pg_advisory_xact_lock(hashtextextended(greatest(p_keep::text,p_drop::text),0));
 select * into a from public.products where id=p_keep for update;
 select * into b from public.products where id=p_drop for update;
 if a.id is null or b.id is null or not a.active or not b.active or a.merged_into is not null or b.merged_into is not null then return false;end if;
 if nullif(btrim(a.barcode),'') is null or nullif(btrim(b.barcode),'') is not null or nullif(btrim(b.pack_size),'') is null or nullif(btrim(a.pack_size),'') is not null then return false;end if;
 if length(regexp_replace(lower(a.name),'[^a-z0-9]','','g'))<5 or regexp_replace(lower(a.name),'[^a-z0-9]','','g')<>regexp_replace(lower(b.name),'[^a-z0-9]','','g') or nullif(btrim(a.brand),'') is null or lower(btrim(a.brand)) is distinct from lower(btrim(b.brand)) or a.selling_price is distinct from b.selling_price or a.unit is distinct from b.unit or a.category is distinct from b.category or nullif(btrim(a.image_url),'') is null or a.image_url is distinct from b.image_url or b.image_url_locked then return false;end if;
 select count(*) into matches from public.products p where p.active and p.merged_into is null and regexp_replace(lower(p.name),'[^a-z0-9]','','g')=regexp_replace(lower(a.name),'[^a-z0-9]','','g') and lower(btrim(p.brand))=lower(btrim(a.brand));
 if matches<>2 then return false;end if;
 if exists(select 1 from public.stock_balances where product_id=b.id and on_hand<>0) or exists(select 1 from public.stock_movements where product_id=b.id) or exists(select 1 from public.purchase_items where product_id=b.id) or exists(select 1 from public.sale_items where product_id=b.id) or exists(select 1 from public.product_costs where product_id=b.id and avg_unit_cost<>0) or exists(select 1 from public.product_photos where product_id=b.id) or exists(select 1 from public.product_packaging_rules_v63 where product_id=b.id) or exists(select 1 from public.product_expiry_batches_v65 where product_id=b.id) then return false;end if;
 update public.products set pack_size=b.pack_size,
  description=coalesce(nullif(a.description,''),b.description),
  aliases=(select array_agg(distinct v) from unnest(coalesce(a.aliases,'{}'::text[])||coalesce(b.aliases,'{}'::text[])||array[a.name,b.name]) x(v) where v is not null and v<>''),
  merged_skus=(select array_agg(distinct v) from unnest(coalesce(a.merged_skus,'{}'::text[])||coalesce(b.merged_skus,'{}'::text[])||array[a.sku,b.sku]) x(v) where v is not null and v<>'')
 where id=a.id;
 update public.products set active=false,merged_into=a.id,archive_hidden_at=now() where id=b.id;
 update public.saved_barcode_scans set product_id=a.id where product_id=b.id;
 update public.staff_price_estimates set catalog_product_id=a.id where catalog_product_id=b.id;
 update public.product_discoveries set catalog_product_id=a.id where catalog_product_id=b.id;
 insert into public.catalog_merge_audit_v62(kept_product,merged_product,actor,reason) values(a.id,b.id,p_actor,'V150 owner-authorized complementary metadata merge; price and history preserved');
 return true;
end $$;
revoke all on function app_private.merge_catalog_complement_v150(uuid,uuid,uuid) from public,anon,authenticated;
create or replace function public.merge_catalog_complements_v150()
returns jsonb language plpgsql security definer set search_path='' as $$
declare pair record; merged integer:=0;
begin
 if auth.uid() is null or not app_private.is_owner() then raise exception 'Owner required' using errcode='42501';end if;
 for pair in select a.id as keep,b.id as drop_id from public.products a join public.products b on a.id<>b.id and a.active and b.active and a.merged_into is null and b.merged_into is null and regexp_replace(lower(a.name),'[^a-z0-9]','','g')=regexp_replace(lower(b.name),'[^a-z0-9]','','g') and lower(btrim(a.brand))=lower(btrim(b.brand)) and a.image_url=b.image_url and a.selling_price=b.selling_price where nullif(btrim(a.barcode),'') is not null and nullif(btrim(a.pack_size),'') is null and nullif(btrim(b.barcode),'') is null and nullif(btrim(b.pack_size),'') is not null limit 25 loop
  if app_private.merge_catalog_complement_v150(pair.keep,pair.drop_id,auth.uid()) then merged:=merged+1;end if;
 end loop;
 return jsonb_build_object('merged',merged);
end $$;
revoke all on function public.merge_catalog_complements_v150() from public,anon;
grant execute on function public.merge_catalog_complements_v150() to authenticated;
-- Apply the exact duplicate explicitly identified by the owner, preserving the barcoded entry.
do $$ declare actor uuid; begin
 select user_id into actor from public.profiles where role='owner' and active limit 1;
 if not app_private.merge_catalog_complement_v150('277b5d7d-aa1d-4b2b-b76a-7d1d45c08294','1b9b408c-7d9e-4c2c-805c-6d0a7150b7ba',actor) then raise exception 'Argentina pair did not meet merge requirements';end if;
end $$;
