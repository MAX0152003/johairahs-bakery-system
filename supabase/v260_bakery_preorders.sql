-- Additive owner-only order planning; no payment or stock mutations.
create table if not exists public.bakery_preorders_v260 (
 id uuid primary key,
 owner_id uuid not null references auth.users(id),
 recipe_id uuid not null references public.bakery_planning_records_v132(id),
 order_label text not null check (length(btrim(order_label)) between 1 and 80),
 due_date date not null,
 quantity integer not null check (quantity between 1 and 100000),
 status text not null default 'reserved' check (status in ('reserved','ready','collected','cancelled')),
 created_at timestamptz not null default now()
);
create index if not exists bakery_preorders_owner_due_v260 on public.bakery_preorders_v260(owner_id,due_date,status);
alter table public.bakery_preorders_v260 enable row level security;
revoke all on public.bakery_preorders_v260 from public,anon,authenticated;
grant select,insert on public.bakery_preorders_v260 to authenticated;
grant update(status) on public.bakery_preorders_v260 to authenticated;
create policy preorder_read_v260 on public.bakery_preorders_v260 for select to authenticated using (owner_id=(select auth.uid()) and (select app_private.is_owner()));
create policy preorder_insert_v260 on public.bakery_preorders_v260 for insert to authenticated with check (
 owner_id=(select auth.uid()) and (select app_private.is_owner()) and status='reserved'
 and due_date between (now() at time zone 'Asia/Manila')::date and (now() at time zone 'Asia/Manila')::date+365
 and exists(select 1 from public.bakery_planning_records_v132 r where r.id=recipe_id and r.owner_id=(select auth.uid()) and r.kind='recipe')
);
create policy preorder_update_v260 on public.bakery_preorders_v260 for update to authenticated using (owner_id=(select auth.uid()) and (select app_private.is_owner())) with check (owner_id=(select auth.uid()) and (select app_private.is_owner()));
create or replace function app_private.preorder_transition_v260() returns trigger language plpgsql security invoker set search_path='' as $$
begin
 if old.status=new.status then return new; end if;
 if (old.status='reserved' and new.status in ('ready','cancelled')) or (old.status='ready' and new.status in ('collected','cancelled')) then return new; end if;
 raise exception 'Invalid preorder transition' using errcode='23514';
end $$;
revoke all on function app_private.preorder_transition_v260() from public,anon,authenticated;
create trigger preorder_transition_v260 before update on public.bakery_preorders_v260 for each row execute function app_private.preorder_transition_v260();
