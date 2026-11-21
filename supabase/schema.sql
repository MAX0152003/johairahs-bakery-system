-- Johairah's Bakery & Mini Store — initial schema (PostgreSQL / Supabase)
-- SECURITY: First Owner creation is protected by a private one-time code (see owner_bootstrap.sql).
create extension if not exists pgcrypto;
create schema if not exists app_private;
grant usage on schema app_private to authenticated;

create table if not exists public.profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  role text not null check (role in ('owner','staff')),
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create or replace function app_private.is_owner() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists(select 1 from public.profiles p where p.user_id=auth.uid() and p.role='owner' and p.active)
$$;
create or replace function app_private.is_team_member() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists(select 1 from public.profiles p where p.user_id=auth.uid() and p.active)
$$;
revoke all on function app_private.is_owner() from public, anon;
revoke all on function app_private.is_team_member() from public, anon;
grant execute on function app_private.is_owner(), app_private.is_team_member() to authenticated;

create table if not exists public.suppliers (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  phone text,
  notes text,
  created_at timestamptz not null default now()
);
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  sku text not null unique,
  barcode text unique,
  name text not null,
  category text not null default 'General',
  unit text not null default 'piece',
  selling_price numeric(14,2) not null default 0 check (selling_price>=0),
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.stock_balances (
  product_id uuid primary key references public.products(id) on delete restrict,
  on_hand integer not null default 0 check (on_hand >= 0),
  updated_at timestamptz not null default now()
);
create table if not exists public.product_costs (
  product_id uuid primary key references public.products(id) on delete restrict,
  avg_unit_cost numeric(14,4) not null default 0 check (avg_unit_cost>=0),
  updated_at timestamptz not null default now()
);
create table if not exists public.price_history (
  id bigint generated always as identity primary key,
  product_id uuid not null references public.products(id),
  old_price numeric(14,2),
  new_price numeric(14,2) not null,
  changed_by uuid references auth.users(id),
  changed_at timestamptz not null default now()
);
create table if not exists public.purchases (
  id uuid primary key default gen_random_uuid(),
  supplier_id uuid not null references public.suppliers(id),
  invoice_no text,
  purchased_on date not null default current_date,
  receipt_path text,
  ocr_text text,
  status text not null default 'draft' check (status in ('draft','posted')),
  total_cost numeric(14,2) not null default 0 check(total_cost >= 0),
  created_by uuid not null default auth.uid() references auth.users(id),
  created_at timestamptz not null default now(),
  posted_at timestamptz
);
create unique index if not exists one_supplier_invoice on public.purchases(supplier_id,lower(invoice_no)) where invoice_no is not null and invoice_no<>'';
create table if not exists public.purchase_items (
  id uuid primary key default gen_random_uuid(),
  purchase_id uuid not null references public.purchases(id) on delete cascade,
  product_id uuid not null references public.products(id),
  description text not null default '',
  quantity integer not null check(quantity>0),
  line_cost numeric(14,2) not null check(line_cost>=0),
  created_at timestamptz not null default now()
);
create table if not exists public.stock_movements (
  id bigint generated always as identity primary key,
  product_id uuid not null references public.products(id),
  delta integer not null check (delta<>0),
  reason text not null check(reason in ('purchase','sale','adjustment','return')),
  reference_id uuid,
  actor_id uuid references auth.users(id),
  created_at timestamptz not null default now()
);
create table if not exists public.sales (
  id uuid primary key default gen_random_uuid(),
  transaction_no text not null unique default ('JH-' || upper(substr(replace(gen_random_uuid()::text,'-',''),1,12))),
  staff_id uuid not null references auth.users(id),
  total numeric(14,2) not null check(total>=0),
  payment_method text not null check(payment_method in ('cash','gcash')),
  received numeric(14,2) not null check(received>=0),
  change_due numeric(14,2) not null check(change_due>=0),
  created_at timestamptz not null default now()
);
create table if not exists public.sale_items (
  id uuid primary key default gen_random_uuid(),
  sale_id uuid not null references public.sales(id),
  product_id uuid not null references public.products(id),
  quantity integer not null check(quantity>0),
  unit_price numeric(14,2) not null check(unit_price>=0),
  line_total numeric(14,2) not null check(line_total>=0)
);
create table if not exists public.sale_costs (
  sale_item_id uuid primary key references public.sale_items(id),
  unit_cost numeric(14,4) not null check(unit_cost>=0)
);
create index if not exists idx_sales_created_at on public.sales(created_at desc);
create index if not exists idx_purchases_supplier_date on public.purchases(supplier_id,purchased_on desc);
create index if not exists idx_purchase_items_product on public.purchase_items(product_id);

create or replace function app_private.init_product() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.stock_balances(product_id) values(new.id);
  insert into public.product_costs(product_id) values(new.id);
  insert into public.price_history(product_id,old_price,new_price,changed_by) values(new.id,null,new.selling_price,auth.uid());
  return new;
end;
$$;
create or replace function app_private.track_price() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.selling_price is distinct from old.selling_price then
    insert into public.price_history(product_id,old_price,new_price,changed_by) values(new.id,old.selling_price,new.selling_price,auth.uid());
  end if;
  new.updated_at := now();
  return new;
end;
$$;
drop trigger if exists tr_init_product on public.products;
create trigger tr_init_product after insert on public.products for each row execute function app_private.init_product();
drop trigger if exists tr_track_price on public.products;
create trigger tr_track_price before update on public.products for each row execute function app_private.track_price();

-- Post a validated purchase to stock exactly once. A row lock prevents simultaneous posting.
create or replace function public.post_purchase(p_purchase_id uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v_purchase public.purchases%rowtype; v_item record; v_qty integer; v_avg numeric; v_count integer;
begin
  if not app_private.is_owner() then raise exception 'Owner role required'; end if;
  select * into v_purchase from public.purchases where id=p_purchase_id for update;
  if not found then raise exception 'Purchase not found'; end if;
  if v_purchase.status <> 'draft' then raise exception 'Purchase already posted'; end if;
  select count(*) into v_count from public.purchase_items where purchase_id=p_purchase_id;
  if v_count=0 then raise exception 'Add at least one purchase item before posting'; end if;
  for v_item in select product_id, sum(quantity)::int quantity, sum(line_cost)::numeric cost
                from public.purchase_items where purchase_id=p_purchase_id group by product_id order by product_id loop
    select on_hand into v_qty from public.stock_balances where product_id=v_item.product_id for update;
    if v_qty is null then raise exception 'Stock balance missing'; end if;
    select avg_unit_cost into v_avg from public.product_costs where product_id=v_item.product_id for update;
    update public.product_costs set avg_unit_cost = ((v_avg*v_qty)+v_item.cost)/(v_qty+v_item.quantity),updated_at=now()
      where product_id=v_item.product_id;
    update public.stock_balances set on_hand=on_hand+v_item.quantity,updated_at=now() where product_id=v_item.product_id;
    insert into public.stock_movements(product_id,delta,reason,reference_id,actor_id)
      values(v_item.product_id,v_item.quantity,'purchase',p_purchase_id,auth.uid());
  end loop;
  update public.purchases set status='posted',posted_at=now(),
    total_cost=(select coalesce(sum(line_cost),0) from public.purchase_items where purchase_id=p_purchase_id)
    where id=p_purchase_id;
  return jsonb_build_object('purchase_id',p_purchase_id,'status','posted');
end;
$$;

-- Atomic checkout. Locks stock rows before creating the sale. Server chooses current price & cost.
create or replace function public.checkout_sale(p_items jsonb, p_payment_method text, p_received numeric)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_item record; v_total numeric(14,2):=0; v_price numeric; v_qty integer; v_cost numeric; v_sale uuid; v_line uuid; v_received numeric;
begin
  if not app_private.is_team_member() then raise exception 'An active Owner or Staff account is required'; end if;
  if p_items is null or jsonb_typeof(p_items)<>'array' or jsonb_array_length(p_items)<1 or jsonb_array_length(p_items)>100 then
    raise exception 'Cart must contain 1 to 100 items';
  end if;
  if p_payment_method not in ('cash','gcash') then raise exception 'Invalid payment method'; end if;
  for v_item in
    select (x->>'product_id')::uuid product_id, sum((x->>'quantity')::integer)::int quantity
    from jsonb_array_elements(p_items) x group by 1 order by 1
  loop
    if v_item.quantity < 1 or v_item.quantity > 9999 then raise exception 'Invalid quantity'; end if;
    select p.selling_price, b.on_hand into v_price,v_qty
      from public.products p join public.stock_balances b on b.product_id=p.id
      where p.id=v_item.product_id and p.active for update of p,b;
    if not found then raise exception 'Product not found or inactive'; end if;
    if v_qty<v_item.quantity then raise exception 'Insufficient stock for product %', v_item.product_id; end if;
    v_total := v_total + v_price*v_item.quantity;
  end loop;
  v_received := coalesce(p_received,0);
  if p_payment_method='cash' and v_received<v_total then raise exception 'Cash received is below total'; end if;
  if p_payment_method='gcash' then v_received:=v_total; end if;
  insert into public.sales(staff_id,total,payment_method,received,change_due)
    values(auth.uid(),v_total,p_payment_method,v_received,case when p_payment_method='cash' then v_received-v_total else 0 end)
    returning id into v_sale;
  for v_item in
    select (x->>'product_id')::uuid product_id, sum((x->>'quantity')::integer)::int quantity
    from jsonb_array_elements(p_items) x group by 1 order by 1
  loop
    select selling_price into v_price from public.products where id=v_item.product_id;
    select avg_unit_cost into v_cost from public.product_costs where product_id=v_item.product_id;
    insert into public.sale_items(sale_id,product_id,quantity,unit_price,line_total)
      values(v_sale,v_item.product_id,v_item.quantity,v_price,v_price*v_item.quantity)
      returning id into v_line;
    insert into public.sale_costs(sale_item_id,unit_cost) values(v_line,v_cost);
    update public.stock_balances set on_hand=on_hand-v_item.quantity,updated_at=now() where product_id=v_item.product_id;
    insert into public.stock_movements(product_id,delta,reason,reference_id,actor_id)
      values(v_item.product_id,-v_item.quantity,'sale',v_sale,auth.uid());
  end loop;
  return (select jsonb_build_object('sale_id',id,'transaction_no',transaction_no,'total',total,'change_due',change_due) from public.sales where id=v_sale);
end;
$$;

create or replace function public.adjust_stock(p_product_id uuid,p_delta integer,p_reason text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_qty integer;
begin
  if not app_private.is_owner() then raise exception 'Owner role required'; end if;
  if p_delta=0 or abs(p_delta)>100000 then raise exception 'Invalid adjustment'; end if;
  if length(trim(coalesce(p_reason,'')))<3 then raise exception 'Adjustment reason required'; end if;
  select on_hand into v_qty from public.stock_balances where product_id=p_product_id for update;
  if not found then raise exception 'Unknown product'; end if;
  if v_qty+p_delta<0 then raise exception 'Insufficient stock'; end if;
  update public.stock_balances set on_hand=on_hand+p_delta,updated_at=now() where product_id=p_product_id;
  insert into public.stock_movements(product_id,delta,reason,actor_id)
     values(p_product_id,p_delta,'adjustment',auth.uid());
  return jsonb_build_object('on_hand',v_qty+p_delta,'reason',p_reason);
end;
$$;
revoke all on function public.post_purchase(uuid) from public,anon;
revoke all on function public.checkout_sale(jsonb,text,numeric) from public,anon;
revoke all on function public.adjust_stock(uuid,integer,text) from public,anon;
grant execute on function public.post_purchase(uuid),public.checkout_sale(jsonb,text,numeric),public.adjust_stock(uuid,integer,text) to authenticated;

-- RLS: staff never see supplier costs, purchase records or cost snapshots.
alter table public.profiles enable row level security;
alter table public.suppliers enable row level security;
alter table public.products enable row level security;
alter table public.stock_balances enable row level security;
alter table public.product_costs enable row level security;
alter table public.price_history enable row level security;
alter table public.purchases enable row level security;
alter table public.purchase_items enable row level security;
alter table public.stock_movements enable row level security;
alter table public.sales enable row level security;
alter table public.sale_items enable row level security;
alter table public.sale_costs enable row level security;

create policy profiles_read on public.profiles for select to authenticated using(user_id=auth.uid() or (select app_private.is_owner()));
create policy owner_suppliers on public.suppliers for all to authenticated using((select app_private.is_owner())) with check((select app_private.is_owner()));
create policy owner_products_all on public.products for all to authenticated using((select app_private.is_owner())) with check((select app_private.is_owner()));
create policy staff_products_read on public.products for select to authenticated using((select app_private.is_team_member()) and active);
create policy owner_stock_read on public.stock_balances for select to authenticated using((select app_private.is_owner()));
create policy owner_cost_read on public.product_costs for select to authenticated using((select app_private.is_owner()));
create policy owner_price_history on public.price_history for select to authenticated using((select app_private.is_owner()));
create policy owner_purchases_read on public.purchases for select to authenticated using((select app_private.is_owner()));
create policy owner_purchases_insert on public.purchases for insert to authenticated with check((select app_private.is_owner()) and status='draft' and created_by=auth.uid());
create policy owner_purchases_update on public.purchases for update to authenticated using((select app_private.is_owner()) and status='draft') with check((select app_private.is_owner()) and status='draft');
create policy owner_purchases_delete on public.purchases for delete to authenticated using((select app_private.is_owner()) and status='draft');
create policy owner_purchase_items on public.purchase_items for all to authenticated
 using((select app_private.is_owner()) and exists(select 1 from public.purchases p where p.id=purchase_id and p.status='draft'))
 with check((select app_private.is_owner()) and exists(select 1 from public.purchases p where p.id=purchase_id and p.status='draft'));
create policy owner_purchase_items_read_posted on public.purchase_items for select to authenticated using((select app_private.is_owner()));
create policy owner_stock_movements on public.stock_movements for select to authenticated using((select app_private.is_owner()));
create policy allowed_sales on public.sales for select to authenticated using((select app_private.is_owner()) or (staff_id=auth.uid() and (select app_private.is_team_member())));
create policy allowed_sale_items on public.sale_items for select to authenticated using((select app_private.is_owner()) or exists(select 1 from public.sales s where s.id=sale_id and s.staff_id=auth.uid() and (select app_private.is_team_member())));
create policy owner_sale_costs on public.sale_costs for select to authenticated using((select app_private.is_owner()));

insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
 values('supplier-receipts','supplier-receipts',false,10485760,array['image/jpeg','image/png','image/webp','application/pdf'])
 on conflict(id) do nothing;
create policy owner_receipt_upload on storage.objects for insert to authenticated
 with check(bucket_id='supplier-receipts' and (select app_private.is_owner()) and (storage.foldername(name))[1]=auth.uid()::text);
create policy owner_receipt_read on storage.objects for select to authenticated
 using(bucket_id='supplier-receipts' and (select app_private.is_owner()));
create policy owner_receipt_delete on storage.objects for delete to authenticated
 using(bucket_id='supplier-receipts' and (select app_private.is_owner()));

-- Enable realtime events for approved product price updates:
alter publication supabase_realtime add table public.products;

-- To activate the first Owner, create the Auth user in Supabase Dashboard, then run:
-- INSERT INTO public.profiles(user_id,full_name,role)
-- SELECT id,'Store Owner','owner' FROM auth.users WHERE email='YOUR_OWNER_EMAIL' ON CONFLICT(user_id) DO NOTHING;
-- Repeat with role='staff' for approved staff. Disable self-signup in Auth settings.
