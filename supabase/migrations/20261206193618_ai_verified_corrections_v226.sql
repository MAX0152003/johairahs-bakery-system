create table public.ai_verified_corrections_v226 (
 product_id uuid primary key references public.products(id) on delete cascade,
 old_name text not null check (char_length(old_name) between 3 and 120),
 new_name text not null check (char_length(new_name) between 3 and 120),
 barcode text not null check (barcode ~ '^[0-9]{8,14}$'),
 pack text not null check (char_length(pack) between 1 and 100),
 updated_at timestamptz not null default now()
);
alter table public.ai_verified_corrections_v226 enable row level security;
revoke all on public.ai_verified_corrections_v226 from public, anon, authenticated;
grant select, insert, update, delete on public.ai_verified_corrections_v226 to authenticated;
create policy ai_correction_read on public.ai_verified_corrections_v226 for select to authenticated using ((select app_private.is_team_member()) and exists(select 1 from public.products p where p.id=product_id and p.active and p.merged_into is null));
create policy ai_correction_insert on public.ai_verified_corrections_v226 for insert to authenticated with check ((select app_private.is_owner()) and exists(select 1 from public.products p where p.id=product_id and p.active and p.merged_into is null and lower(trim(p.name))=new_name and p.barcode=ai_verified_corrections_v226.barcode));
create policy ai_correction_update on public.ai_verified_corrections_v226 for update to authenticated using ((select app_private.is_owner())) with check ((select app_private.is_owner()) and exists(select 1 from public.products p where p.id=product_id and p.active and p.merged_into is null and lower(trim(p.name))=new_name and p.barcode=ai_verified_corrections_v226.barcode));
create policy ai_correction_delete on public.ai_verified_corrections_v226 for delete to authenticated using ((select app_private.is_owner()));
create index ai_corrections_updated_idx on public.ai_verified_corrections_v226(updated_at desc);
