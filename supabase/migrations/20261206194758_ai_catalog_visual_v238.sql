create table public.ai_catalog_visual_v238 (
 product_id uuid primary key references public.products(id) on delete cascade,
 product_updated_at timestamptz not null,
 fingerprint text not null check (fingerprint ~ '^[01]{128}$'),
 red smallint not null check (red between 0 and 255),
 green smallint not null check (green between 0 and 255),
 blue smallint not null check (blue between 0 and 255),
 recorded_at timestamptz not null default now()
);
alter table public.ai_catalog_visual_v238 enable row level security;
revoke all on public.ai_catalog_visual_v238 from public, anon, authenticated;
grant select, insert, update, delete on public.ai_catalog_visual_v238 to authenticated;
create policy visual_read on public.ai_catalog_visual_v238 for select to authenticated using ((select app_private.is_team_member()) and exists(select 1 from public.products p where p.id=product_id and p.active and p.merged_into is null and p.updated_at=product_updated_at));
create policy visual_insert on public.ai_catalog_visual_v238 for insert to authenticated with check ((select app_private.is_owner()) and exists(select 1 from public.products p where p.id=product_id and p.active and p.merged_into is null and p.updated_at=product_updated_at));
create policy visual_update on public.ai_catalog_visual_v238 for update to authenticated using ((select app_private.is_owner())) with check ((select app_private.is_owner()) and exists(select 1 from public.products p where p.id=product_id and p.active and p.merged_into is null and p.updated_at=product_updated_at));
create policy visual_delete on public.ai_catalog_visual_v238 for delete to authenticated using ((select app_private.is_owner()));