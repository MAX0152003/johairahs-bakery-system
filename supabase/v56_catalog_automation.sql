alter table public.products
  add column if not exists category_manual boolean not null default false,
  add column if not exists image_source_url text,
  add column if not exists merged_into uuid references public.products(id) on delete restrict,
  add column if not exists merged_skus text[] not null default '{}';

alter table public.catalog_enrichment_events alter column actor_id drop not null;

-- Keep past search records for audit. The current review queue uses explicit estimates.
revoke execute on function public.save_discovered_products(text,jsonb) from public, anon, authenticated;

create or replace function app_private.set_catalog_product_active(p_id uuid, p_active boolean)
returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  product public.products%rowtype;
  quantity integer;
begin
  if not app_private.is_owner() then
    raise exception 'Only the active Owner can delete or restore catalog products' using errcode = '42501';
  end if;
  if p_id is null or p_active is null then raise exception 'Choose a product and action'; end if;
  select * into product from public.products where id = p_id for update;
  if not found then raise exception 'Product not found'; end if;
  if p_active and product.merged_into is not null then
    raise exception 'This entry was merged. Manage the retained product from the catalog.';
  end if;
  if not p_active and product.active then
    select on_hand into quantity from public.stock_balances where product_id = p_id for update;
    if quantity is null then raise exception 'Stock record missing. Check inventory before deleting.'; end if;
    if quantity <> 0 then
      raise exception 'There are % units in stock. Adjust inventory before deleting this product.', quantity;
    end if;
    if exists (select 1 from public.purchase_items i join public.purchases r on r.id = i.purchase_id
               where i.product_id = p_id and r.status = 'draft') then
      raise exception 'Finish the draft supplier receipt or remove this product from it first.';
    end if;
  end if;
  update public.products set active = p_active where id = p_id and active is distinct from p_active;
  return jsonb_build_object('product_id', p_id, 'active', p_active, 'archived', not p_active);
end $$;
revoke all on function app_private.set_catalog_product_active(uuid,boolean) from public, anon;
grant execute on function app_private.set_catalog_product_active(uuid,boolean) to authenticated;

create or replace function public.set_catalog_product_active(p_id uuid, p_active boolean)
returns jsonb
language sql security invoker set search_path = '' as $$
  select app_private.set_catalog_product_active(p_id, p_active)
$$;
revoke all on function public.set_catalog_product_active(uuid,boolean) from public, anon;
grant execute on function public.set_catalog_product_active(uuid,boolean) to authenticated;

-- Lock the product before attaching it to a draft so deletion and receipt entry cannot race.
create or replace function app_private.require_active_purchase_product()
returns trigger
language plpgsql security definer set search_path = '' as $$
declare available boolean;
begin
  select active into available from public.products where id = new.product_id for share;
  if available is distinct from true then raise exception 'Choose an active catalog product for the receipt.'; end if;
  return new;
end $$;
revoke all on function app_private.require_active_purchase_product() from public, anon, authenticated;
drop trigger if exists require_active_purchase_product on public.purchase_items;
create trigger require_active_purchase_product before insert or update of product_id on public.purchase_items
for each row execute function app_private.require_active_purchase_product();

create or replace function app_private.catalog_pack_pattern()
returns text language sql immutable set search_path = '' as $$
  select $pattern$\m(?:([0-9]+)\s*[x×]\s*)?([0-9]+(?:[.,/][0-9]+)?)\s*(kg|g|grams?|mg|ml|l|liters?|litres?|oz|lbs?|pcs?|pieces?|sachets?)\y(?:\s*[x×]\s*([0-9]+)\y|\s+([0-9]+)\s*['’]?s\y)?$pattern$
$$;

create or replace function app_private.catalog_pack(p_label text)
returns text language plpgsql immutable set search_path = '' as $$
declare
  parts text[] := regexp_match(left(lower(p_label), 300), app_private.catalog_pack_pattern());
  amount numeric;
  divisor numeric;
  units text;
begin
  if parts is null then return null; end if;
  divisor := coalesce(nullif(split_part(parts[2], '/', 2), ''), '1')::numeric;
  if divisor = 0 then return null; end if;
  amount := replace(split_part(parts[2], '/', 1), ',', '.')::numeric / divisor;
  if amount <= 0 then return null; end if;
  units := parts[3];
  if units = 'kg' then amount := amount * 1000; units := 'g';
  elsif units in ('l','liter','liters','litre','litres') then amount := amount * 1000; units := 'ml';
  elsif units in ('gram','grams') then units := 'g';
  elsif units in ('pc','piece','pieces') then units := 'pcs';
  elsif units = 'lbs' then units := 'lb';
  elsif units = 'sachet' then units := 'sachets';
  end if;
  return coalesce(parts[1], parts[4], parts[5], '1') || 'x' || trim_scale(round(amount, 8))::text || units;
end $$;

create or replace function app_private.catalog_pack_for(p_name text, p_size text)
returns text language sql immutable set search_path = '' as $$
  select case when name_pack not like '1x%' then name_pack else coalesce(size_pack, name_pack) end
  from (select app_private.catalog_pack(p_name) as name_pack, app_private.catalog_pack(p_size) as size_pack) s
$$;

create or replace function app_private.catalog_label(p_text text)
returns text language sql immutable set search_path = '' as $$
  select btrim(regexp_replace(
    translate(lower(coalesce(p_text,'')), 'áàäâãåéèëêíìïîóòöôõúùüûñ', 'aaaaaaeeeeiiiiooooouuuun'),
    '[^a-z0-9]+', ' ', 'g'))
$$;

create or replace function app_private.catalog_merge_pairs()
returns table (keep_id uuid, remove_id uuid)
language sql stable set search_path = '' as $$
  with identity as materialized (
    select p.id, p.created_at, p.selling_price, p.unit,
      app_private.catalog_label(regexp_replace(lower(p.name), app_private.catalog_pack_pattern(), ' ', 'g')) as label,
      app_private.catalog_label(p.brand) as brand,
      app_private.catalog_pack_for(p.name,p.pack_size) as pack,
      app_private.barcode_scan_key(p.barcode) as gtin, nullif(trim(p.barcode),'') as raw_code,
      (s.on_hand <> 0
       or exists (select 1 from public.purchase_items i where i.product_id = p.id)
       or exists (select 1 from public.sale_items i where i.product_id = p.id)
       or exists (select 1 from public.stock_movements i where i.product_id = p.id)) as has_history,
      exists (select 1 from public.product_photos i where i.product_id = p.id) as has_photos,
      ((p.metadata_source is not null)::int * 5 + (nullif(trim(p.brand),'') is not null)::int
       + (nullif(trim(p.pack_size),'') is not null)::int + (nullif(trim(p.description),'') is not null)::int
       + (nullif(trim(p.image_url),'') is not null)::int) as complete
    from public.products p join public.stock_balances s on s.product_id = p.id
    where p.active and p.merged_into is null
  ), ranked as (
    select *, row_number() over (order by has_history desc, (gtin is not null) desc,
      has_photos desc, complete desc, created_at, id) as preference
    from identity
  )
  select a.id, b.id
  from ranked a join ranked b on a.preference < b.preference
  where not b.has_history
    and a.selling_price = b.selling_price and a.unit = b.unit
    and (a.brand = '' or b.brand = '' or a.brand = b.brand)
    and (a.pack is null or b.pack is null or a.pack = b.pack)
    and (b.raw_code is null or a.gtin is not null and a.gtin = b.gtin)
    and (b.raw_code is not null or not exists (
      select 1 from identity other where other.id <> a.id and other.raw_code is not null
        and (other.gtin is null or other.gtin is distinct from a.gtin)
        and other.label = b.label and other.pack = b.pack and other.unit = b.unit
        and (other.brand = '' or b.brand = '' or other.brand = b.brand)))
    and (
      a.gtin is not null and a.gtin = b.gtin and (a.label = b.label or
        a.label ~ '^(unknown|unidentified|product|item)( [0-9]+)?$' or
        b.label ~ '^(unknown|unidentified|product|item)( [0-9]+)?$')
      or a.label = b.label and char_length(a.label) >= 9 and a.pack is not null and a.pack = b.pack
          and (a.brand <> '' and a.brand = b.brand or a.label like '% % %')
    )
  order by a.preference, b.preference
$$;

-- Merge only when the duplicate can be archived with every existing stock and transaction reference intact.
create or replace function app_private.merge_catalog_duplicates()
returns integer language plpgsql set search_path = '' as $$
declare
  pair record;
  retained public.products%rowtype;
  duplicate public.products%rowtype;
  merged integer := 0;
  use_donor_photo boolean;
begin
  if not pg_try_advisory_xact_lock(hashtextextended('bakery-catalog-merge', 0)) then return 0; end if;
  for pair in select * from app_private.catalog_merge_pairs() limit 100 loop
    perform id from public.products where id in (pair.keep_id, pair.remove_id) order by id for update;
    perform product_id from public.stock_balances where product_id in (pair.keep_id, pair.remove_id)
      order by product_id for update;
    if not exists (select 1 from app_private.catalog_merge_pairs() m
      where m.keep_id = pair.keep_id and m.remove_id = pair.remove_id) then continue; end if;

    select * into retained from public.products where id = pair.keep_id;
    select * into duplicate from public.products where id = pair.remove_id;
    use_donor_photo := nullif(trim(retained.image_url),'') is null and nullif(trim(duplicate.image_url),'') is not null;

    if exists (select 1 from public.product_photos where product_id = retained.id and is_primary) then
      update public.product_photos set is_primary = false where product_id = duplicate.id and is_primary;
    end if;
    update public.product_photos set product_id = retained.id where product_id = duplicate.id;

    update public.products
    set name = case when app_private.catalog_label(retained.name) ~ '^(unknown|unidentified|product|item)( [0-9]+)?$'
                          and app_private.catalog_label(duplicate.name) !~ '^(unknown|unidentified|product|item)( [0-9]+)?$'
                    then duplicate.name else retained.name end,
        brand = coalesce(nullif(trim(retained.brand),''), duplicate.brand),
        pack_size = coalesce(nullif(trim(retained.pack_size),''), duplicate.pack_size),
        description = coalesce(nullif(trim(retained.description),''), duplicate.description),
        image_url = case when use_donor_photo then duplicate.image_url else retained.image_url end,
        image_source_url = case when use_donor_photo then duplicate.image_source_url else retained.image_source_url end,
        aliases = array(select distinct alias from unnest(
          coalesce(retained.aliases,'{}') || coalesce(duplicate.aliases,'{}') || array[duplicate.name])
          alias where nullif(trim(alias),'') is not null),
        merged_skus = array(select distinct sku from unnest(
          retained.merged_skus || duplicate.merged_skus || array[duplicate.sku]) sku)
    where id = retained.id;

    update public.products set active = false, merged_into = retained.id where id = duplicate.id;
    update public.products set merged_into = retained.id where merged_into = duplicate.id;
    update public.saved_barcode_scans set product_id = retained.id where product_id = duplicate.id;
    insert into public.catalog_enrichment_events (product_id,source_name,source_url,source_barcode,changes)
    values (retained.id,'Catalog duplicate merge','',retained.barcode,
      jsonb_build_object('merged_product',duplicate.id,'merged_sku',duplicate.sku));
    merged := merged + 1;
  end loop;
  return merged;
end $$;

revoke all on function app_private.catalog_pack_pattern(), app_private.catalog_pack(text),
  app_private.catalog_pack_for(text,text), app_private.catalog_label(text), app_private.catalog_merge_pairs(),
  app_private.merge_catalog_duplicates() from public, anon, authenticated;
grant execute on function app_private.catalog_pack_pattern(), app_private.catalog_pack(text),
  app_private.catalog_pack_for(text,text), app_private.catalog_label(text), app_private.catalog_merge_pairs(),
  app_private.merge_catalog_duplicates() to service_role;
grant insert on public.catalog_enrichment_events to service_role;

create table if not exists app_private.catalog_photo_checks (
  product_id uuid primary key references public.products(id) on delete cascade,
  next_check_at timestamptz not null,
  lease_id uuid
);
revoke all on app_private.catalog_photo_checks from public, anon, authenticated;
grant select, insert, update on app_private.catalog_photo_checks to service_role;

create or replace function public.claim_catalog_maintenance(p_token text)
returns jsonb language plpgsql set search_path = '' as $$
declare
  merged integer;
  jobs jsonb;
begin
  if not app_private.valid_barcode_worker_token(p_token) then
    raise exception 'Invalid worker token' using errcode = '42501';
  end if;
  merged := app_private.merge_catalog_duplicates();
  with due as (
    select p.id from public.products p left join app_private.catalog_photo_checks c on c.product_id = p.id
    where p.active and (c.product_id is null or c.next_check_at <= now())
    order by (nullif(trim(p.image_url),'') is null) desc, (p.image_url like 'https://encrypted-tbn%.gstatic.com/%') desc nulls last,
      c.next_check_at nulls first, p.created_at, p.id
    limit 3 for update of p skip locked
  ), claim as (
    insert into app_private.catalog_photo_checks (product_id,next_check_at,lease_id)
    select id, now() + interval '10 minutes', gen_random_uuid() from due
    on conflict (product_id) do update set next_check_at = excluded.next_check_at, lease_id = excluded.lease_id
    where app_private.catalog_photo_checks.next_check_at <= now()
    returning product_id, lease_id
  ) select coalesce(jsonb_agg(to_jsonb(claim)), '[]'::jsonb) into jobs from claim;
  return jsonb_build_object('merged', merged, 'jobs', jobs);
end $$;
revoke all on function public.claim_catalog_maintenance(text) from public, anon, authenticated;
grant execute on function public.claim_catalog_maintenance(text) to service_role;

create or replace function public.finish_catalog_maintenance(p_id uuid, p_lease uuid, p_retry boolean)
returns boolean language sql set search_path = '' as $$
  with finished as (
    update app_private.catalog_photo_checks
    set next_check_at = now() + case when p_retry then interval '6 hours' else interval '7 days' end,
      lease_id = null where product_id = p_id and lease_id = p_lease returning 1
  ) select exists(select 1 from finished)
$$;
revoke all on function public.finish_catalog_maintenance(uuid,uuid,boolean) from public, anon, authenticated;
grant execute on function public.finish_catalog_maintenance(uuid,uuid,boolean) to service_role;

-- Reuse the existing scheduled barcode worker and its private token.
create or replace function app_private.dispatch_saved_barcode_scans(p_project_url text)
returns bigint language sql set search_path = '' as $$
  select net.http_post(
    url := p_project_url || '/functions/v1/barcode-recheck',
    headers := jsonb_build_object('Content-Type','application/json', 'X-Barcode-Worker', token.decrypted_secret),
    body := '{}'::jsonb, timeout_milliseconds := 40000)
  from vault.decrypted_secrets token
  where token.name = 'bakery_barcode_worker_token'
    and p_project_url ~ '^https://[a-z0-9]+\.supabase\.co$'
    and (
      exists (select 1 from public.saved_barcode_scans where next_check_at <= now()
              and (status in ('queued','checking') or (status = 'possible' and attempts < 5)))
      or exists (select 1 from public.products p left join app_private.catalog_photo_checks c on c.product_id = p.id
                 where p.active and (c.product_id is null or c.next_check_at <= now()))
    )
$$;
revoke all on function app_private.dispatch_saved_barcode_scans(text) from public, anon, authenticated;
