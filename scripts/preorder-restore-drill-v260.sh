#!/usr/bin/env bash
set -euo pipefail
name="jhb-restore-$(date +%s)-$$"
trap 'docker rm -f "$name" >/dev/null 2>&1 || true' EXIT
docker run --rm -d --name "$name" -e POSTGRES_PASSWORD=synthetic-only postgres:17 >/dev/null
ready=false
# The initialization-only Unix socket can accept connections before the final server starts.
for i in {1..60}; do if docker exec "$name" pg_isready -h 127.0.0.1 -U postgres >/dev/null 2>&1; then ready=true; break; fi; sleep 1; done
if [[ "$ready" != true ]]; then docker logs --tail 60 "$name" >&2; exit 2; fi
docker exec "$name" pg_isready -h 127.0.0.1 -U postgres
docker exec -i "$name" psql -X -U postgres -v ON_ERROR_STOP=1 <<'SQL'
create role anon nologin;
create role authenticated nologin;
create schema auth;
create schema app_private;
create table auth.users(id uuid primary key);
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
create function app_private.is_owner() returns boolean language sql stable as $$ select auth.uid() in ('00000000-0000-4000-8000-000000000001','00000000-0000-4000-8000-000000000003') $$;
grant usage on schema auth,app_private to authenticated;
insert into auth.users values ('00000000-0000-4000-8000-000000000001'),('00000000-0000-4000-8000-000000000002'),('00000000-0000-4000-8000-000000000003');
SQL
docker exec -i "$name" psql -X -U postgres -v ON_ERROR_STOP=1 < supabase/v132_owner_bakery_planning_records.sql
docker exec -i "$name" psql -X -U postgres -v ON_ERROR_STOP=1 < supabase/v260_bakery_preorders.sql
docker exec -i "$name" psql -X -U postgres -v ON_ERROR_STOP=1 <<'SQL'
set role authenticated;
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000001',false);
insert into public.bakery_planning_records_v132(id,owner_id,kind,payload,recorded_on) values ('00000000-0000-4000-8000-000000000011',auth.uid(),'recipe','{"name":"Synthetic bread","yield":12,"ingredients":[]}',current_date);
insert into public.bakery_preorders_v260(id,owner_id,recipe_id,order_label,due_date,quantity) values ('00000000-0000-4000-8000-000000000012',auth.uid(),'00000000-0000-4000-8000-000000000011','Synthetic order',(now() at time zone 'Asia/Manila')::date,25);
update public.bakery_preorders_v260 set status='ready' where id='00000000-0000-4000-8000-000000000012';
update public.bakery_preorders_v260 set status='collected' where id='00000000-0000-4000-8000-000000000012';
do $$begin
 if (select count(*) from public.bakery_preorders_v260 where status='collected')<>1 then raise exception 'Owner update not visible';end if;
 begin update public.bakery_preorders_v260 set status='reserved';raise exception 'Invalid reversal succeeded';exception when check_violation then null;end;
 begin update public.bakery_preorders_v260 set quantity=2;raise exception 'Quantity change succeeded';exception when insufficient_privilege then null;end;
end$$;
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000002',false);
do $$begin
 if exists(select 1 from public.bakery_preorders_v260) then raise exception 'Staff saw owner order';end if;
 begin insert into public.bakery_preorders_v260(id,owner_id,recipe_id,order_label,due_date,quantity) values ('00000000-0000-4000-8000-000000000013',auth.uid(),'00000000-0000-4000-8000-000000000011','Denied order',(now() at time zone 'Asia/Manila')::date,1);raise exception 'Staff insert succeeded';exception when insufficient_privilege then null;end;
end$$;
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000003',false);
do $$begin if exists(select 1 from public.bakery_preorders_v260) then raise exception 'Second owner saw unrelated order';end if;end$$;
reset role;
SQL
docker exec "$name" pg_dump -U postgres -Fc -f /tmp/synthetic.dump postgres
docker exec "$name" createdb -U postgres restored
docker exec "$name" pg_restore -U postgres --exit-on-error -d restored /tmp/synthetic.dump
docker exec -i "$name" psql -X -U postgres -d restored -v ON_ERROR_STOP=1 <<'SQL'
set role authenticated;
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000001',false);
do $$begin if (select count(*) from public.bakery_preorders_v260 where status='collected' and quantity=25)<>1 then raise exception 'Restore data mismatch';end if;end$$;
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000002',false);
do $$begin if exists(select 1 from public.bakery_preorders_v260) then raise exception 'Restore permissions mismatch';end if;end$$;
SQL
echo 'Synthetic PostgreSQL backup, restore and owner/staff isolation passed.'
