-- V4: one-pass invite registration, audited refunds, and individual profiles.
-- Safe to apply to existing Bakery project; does not alter prior sales.

alter table public.profiles
  add column if not exists bio text not null default '',
  add column if not exists phone text not null default '',
  add column if not exists avatar_path text;

-- Staff invitation is checked and consumed at the moment the auth user is created.
-- The invitation in user_metadata is used only as an input to this one-time
-- database validation. It is NOT used for authorization and is scrubbed.
create or replace function app_private.register_invited_staff()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  v_code text := coalesce(new.raw_user_meta_data->>'staff_invite_code','');
  v_name text := pg_catalog.btrim(coalesce(new.raw_user_meta_data->>'full_name',''));
  v_invite uuid;
begin
  if v_code = '' then return new; end if;
  if pg_catalog.length(v_name) not between 2 and 80 then
    raise exception 'Staff registration requires a full name';
  end if;
  -- Hash an unguessable invitation and lock it before claiming.
  select id into v_invite
  from public.staff_invites
  where code_hash = pg_catalog.encode(pg_catalog.sha256(pg_catalog.convert_to(v_code,'UTF8')),'hex')
    and used_at is null and revoked_at is null and expires_at > now()
  for update;
  if v_invite is null then raise exception 'Staff invitation is invalid, expired or already used'; end if;
  insert into public.profiles(user_id,full_name,role,active) values(new.id,v_name,'staff',true);
  update public.staff_invites set used_at=now(),used_by=new.id where id=v_invite;
  -- Never retain the invite secret in mutable user metadata.
  update auth.users set raw_user_meta_data = coalesce(raw_user_meta_data,'{}'::jsonb) - 'staff_invite_code'
  where id=new.id;
  return new;
end;
$$;
drop trigger if exists on_bakery_staff_signup on auth.users;
create trigger on_bakery_staff_signup after insert on auth.users
for each row execute function app_private.register_invited_staff();

create or replace function public.check_staff_invite(p_code text)
returns boolean language sql stable security definer set search_path='' as $$
  select exists(
    select 1 from public.staff_invites
    where code_hash=pg_catalog.encode(pg_catalog.sha256(pg_catalog.convert_to(pg_catalog.btrim(coalesce(p_code,'')),'UTF8')),'hex')
    and used_at is null and revoked_at is null and expires_at > now()
  );
$$;
revoke all on function public.check_staff_invite(text) from public;
grant execute on function public.check_staff_invite(text) to anon,authenticated;

-- Profile updates are server-validated, so users cannot modify their own role.
create or replace function public.update_my_profile(p_full_name text,p_bio text,p_phone text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare v_name text := pg_catalog.btrim(coalesce(p_full_name,''));
begin
  if auth.uid() is null or not app_private.is_team_member() then raise exception 'Signed-in active member required'; end if;
  if pg_catalog.length(v_name) not between 2 and 80 then raise exception 'Name must be 2–80 characters';end if;
  if pg_catalog.length(coalesce(p_bio,'')) > 280 then raise exception 'Bio must be 280 characters or fewer';end if;
  if pg_catalog.length(coalesce(p_phone,'')) > 30 then raise exception 'Phone must be 30 characters or fewer';end if;
  update public.profiles set full_name=v_name,bio=pg_catalog.btrim(coalesce(p_bio,'')),phone=pg_catalog.btrim(coalesce(p_phone,''))
  where user_id=auth.uid() and active=true;
  return jsonb_build_object('success',true);
end;
$$;

create or replace function public.update_my_avatar(p_avatar_path text)
returns jsonb language plpgsql security definer set search_path='' as $$
begin
  if auth.uid() is null or not app_private.is_team_member() then raise exception 'Signed-in active member required';end if;
  if p_avatar_path is not null and (p_avatar_path !~ ('^' || auth.uid()::text || '/[a-zA-Z0-9._-]+$') or pg_catalog.length(p_avatar_path)>160)
  then raise exception 'Avatar path does not belong to your account';end if;
  update public.profiles set avatar_path=p_avatar_path where user_id=auth.uid() and active=true;
  return jsonb_build_object('success',true);
end;
$$;

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('profile-photos','profile-photos',true,2097152,array['image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;
create policy "owner_of_avatar_may_upload" on storage.objects for insert to authenticated
with check(bucket_id='profile-photos' and (storage.foldername(name))[1]=(select auth.uid())::text and app_private.is_team_member());
create policy "owner_of_avatar_may_delete" on storage.objects for delete to authenticated
using(bucket_id='profile-photos' and (storage.foldername(name))[1]=(select auth.uid())::text and app_private.is_team_member());
-- We create unique paths instead of permitting upsert/overwriting other photos.

create table if not exists app_private.refund_authorization (
 singleton boolean primary key default true check(singleton),
 code_hash text not null,
 updated_at timestamptz not null default now(),
 updated_by uuid references auth.users(id)
);
create table if not exists app_private.refund_attempts (
 user_id uuid primary key references auth.users(id),
 failures int not null default 0,
 locked_until timestamptz,
 updated_at timestamptz not null default now()
);
revoke all on app_private.refund_authorization,app_private.refund_attempts from public,anon,authenticated;
alter table app_private.refund_authorization enable row level security;
alter table app_private.refund_attempts enable row level security;

create table if not exists public.sale_refunds (
 id uuid primary key default gen_random_uuid(),
 sale_id uuid not null references public.sales(id),
 processed_by uuid not null references auth.users(id),
 reason text not null check(pg_catalog.length(reason) between 5 and 500),
 payment_method text not null check(payment_method in ('cash','gcash')),
 amount numeric(14,2) not null check(amount>0),
 restock boolean not null,
 created_at timestamptz not null default now()
);
create table if not exists public.sale_refund_items (
 id uuid primary key default gen_random_uuid(),
 refund_id uuid not null references public.sale_refunds(id),
 sale_item_id uuid not null references public.sale_items(id),
 quantity int not null check(quantity>0),
 unit_price numeric(14,2) not null check(unit_price>=0),
 unit_cost numeric(14,4) not null check(unit_cost>=0)
);
create index if not exists sale_refunds_sale_idx on public.sale_refunds(sale_id,created_at desc);
create index if not exists sale_refund_items_line_idx on public.sale_refund_items(sale_item_id);
alter table public.sale_refunds enable row level security;
alter table public.sale_refund_items enable row level security;
create policy refund_visible_for_sale on public.sale_refunds for select to authenticated
using((select app_private.is_owner()) or (select app_private.is_team_member()) and exists(
  select 1 from public.sales s where s.id=sale_id and s.staff_id=auth.uid()
));
create policy refund_line_visible_for_sale on public.sale_refund_items for select to authenticated
using(exists(select 1 from public.sale_refunds r where r.id=refund_id));

create or replace function public.refund_code_status()
returns jsonb language sql stable security definer set search_path='' as $$
 select jsonb_build_object('configured',exists(select 1 from app_private.refund_authorization where singleton=true))
 where app_private.is_owner();
$$;

create or replace function public.set_refund_code(p_code text)
returns jsonb language plpgsql security definer set search_path='' as $$
begin
 if not app_private.is_owner() then raise exception 'Owner required';end if;
 if pg_catalog.length(coalesce(p_code,'')) < 10 or pg_catalog.length(p_code) > 128
    or p_code !~ '[A-Za-z]' or p_code !~ '[0-9]'
 then raise exception 'Choose 10–128 characters containing letters and numbers';end if;
 insert into app_private.refund_authorization(singleton,code_hash,updated_by)
 values(true,extensions.crypt(p_code,extensions.gen_salt('bf',10)),auth.uid())
 on conflict(singleton) do update set code_hash=excluded.code_hash,updated_by=excluded.updated_by,updated_at=now();
 return jsonb_build_object('success',true);
end;
$$;

create or replace function public.process_sale_refund(
 p_sale_id uuid,p_items jsonb,p_reason text,p_owner_code text,p_restock boolean default true
)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 v_owner boolean; v_sale public.sales%rowtype; v_code_hash text;
 v_attempt app_private.refund_attempts%rowtype;
 v_line record;v_item record;v_previous int;v_amount numeric(14,2):=0;v_refund uuid;
 v_reason text:=pg_catalog.btrim(coalesce(p_reason,''));v_count int;
begin
 if not app_private.is_team_member() then raise exception 'An active store account is required';end if;
 v_owner:=app_private.is_owner();
 if pg_catalog.length(v_reason) not between 5 and 500 then raise exception 'Please give a refund reason (at least 5 characters)';end if;
 if p_items is null or jsonb_typeof(p_items)<>'array' or jsonb_array_length(p_items) not between 1 and 50
 then raise exception 'Select one or more sale items to refund';end if;
 select * into v_sale from public.sales where id=p_sale_id for update;
 if not found then raise exception 'Sale not found';end if;
 if not v_owner and v_sale.staff_id<>auth.uid() then raise exception 'You can refund only your own transactions';end if;
 if not v_owner then
  insert into app_private.refund_attempts(user_id) values(auth.uid()) on conflict do nothing;
  select * into v_attempt from app_private.refund_attempts where user_id=auth.uid() for update;
  if v_attempt.locked_until>now() then
    return jsonb_build_object('success',false,'code_error','locked','retry_after',v_attempt.locked_until);
  end if;
  select code_hash into v_code_hash from app_private.refund_authorization where singleton=true;
  if v_code_hash is null then return jsonb_build_object('success',false,'code_error','not_configured');end if;
  if coalesce(extensions.crypt(coalesce(p_owner_code,''),v_code_hash),'')<>v_code_hash then
    update app_private.refund_attempts set
      failures=case when locked_until is not null and locked_until<now() then 1 else failures+1 end,
      locked_until=case when (case when locked_until is not null and locked_until<now() then 1 else failures+1 end)>=5 then now()+interval '15 minutes' else null end,
      updated_at=now()
    where user_id=auth.uid();
    return jsonb_build_object('success',false,'code_error','invalid');
  end if;
 end if;
 -- Lock all requested sale items in deterministic order and validate quantity.
 for v_item in
   select (x->>'sale_item_id')::uuid id,sum((x->>'quantity')::int)::int quantity
   from jsonb_array_elements(p_items) x group by 1 order by 1
 loop
   if v_item.quantity<=0 or v_item.quantity>9999 then raise exception 'Invalid refund quantity';end if;
   select li.id,li.product_id,li.quantity,li.unit_price,coalesce(sc.unit_cost,0) unit_cost
     into v_line
     from public.sale_items li join public.sale_costs sc on sc.sale_item_id=li.id
     where li.id=v_item.id and li.sale_id=p_sale_id for update of li;
   if not found then raise exception 'Sale item not found';end if;
   select coalesce(sum(ri.quantity),0)::int into v_previous
   from public.sale_refund_items ri join public.sale_refunds r on r.id=ri.refund_id
   where ri.sale_item_id=v_item.id;
   if v_previous+v_item.quantity>v_line.quantity then raise exception 'Cannot refund more units than were sold';end if;
   v_amount:=v_amount+v_item.quantity*v_line.unit_price;
 end loop;
 if v_amount<=0 then raise exception 'Nothing to refund';end if;
 insert into public.sale_refunds(sale_id,processed_by,reason,payment_method,amount,restock)
 values(p_sale_id,auth.uid(),v_reason,v_sale.payment_method,v_amount,coalesce(p_restock,true)) returning id into v_refund;
 for v_item in
   select (x->>'sale_item_id')::uuid id,sum((x->>'quantity')::int)::int quantity
   from jsonb_array_elements(p_items) x group by 1 order by 1
 loop
   select li.product_id,li.unit_price,coalesce(sc.unit_cost,0) unit_cost into v_line
    from public.sale_items li join public.sale_costs sc on sc.sale_item_id=li.id where li.id=v_item.id;
   insert into public.sale_refund_items(refund_id,sale_item_id,quantity,unit_price,unit_cost)
   values(v_refund,v_item.id,v_item.quantity,v_line.unit_price,v_line.unit_cost);
   if coalesce(p_restock,true) then
     update public.stock_balances set on_hand=on_hand+v_item.quantity,updated_at=now() where product_id=v_line.product_id;
     insert into public.stock_movements(product_id,delta,reason,reference_id,actor_id)
     values(v_line.product_id,v_item.quantity,'return',v_refund,auth.uid());
   end if;
 end loop;
 if not v_owner then update app_private.refund_attempts set failures=0,locked_until=null,updated_at=now() where user_id=auth.uid();end if;
 return jsonb_build_object('success',true,'refund_id',v_refund,'amount',v_amount,'restocked',coalesce(p_restock,true));
end;
$$;

revoke all on function public.update_my_profile(text,text,text),public.update_my_avatar(text),public.refund_code_status(),public.set_refund_code(text),public.process_sale_refund(uuid,jsonb,text,text,boolean) from public,anon;
grant execute on function public.update_my_profile(text,text,text),public.update_my_avatar(text),public.refund_code_status(),public.set_refund_code(text),public.process_sale_refund(uuid,jsonb,text,text,boolean) to authenticated;
