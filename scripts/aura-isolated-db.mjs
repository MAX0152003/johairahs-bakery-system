import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

if (Object.keys(process.env).some(k=>/^(DATABASE_URL|PGHOST|PGSERVICE|SUPABASE_)/.test(k))) throw Error('unsafe env');
const dependencyRoot=process.argv[2];
if(!dependencyRoot?.startsWith('/')) throw Error('Pass the absolute scratch dependency directory');
const require=createRequire(dependencyRoot+'/package.json');
assert.equal(JSON.parse(readFileSync(dependencyRoot+'/node_modules/@electric-sql/pglite/package.json','utf8')).version,'0.6.3');
const {PGlite}=require('@electric-sql/pglite');
const {pgcrypto}=require('@electric-sql/pglite/contrib/pgcrypto');
// With no dataDir argument PGlite uses an in-memory PostgreSQL; there is no client URL.
const db=new PGlite({extensions:{pgcrypto}});
const read=(file)=>readFileSync(fileURLToPath(new URL('../supabase/'+file,import.meta.url)),'utf8');
const owner='00000000-0000-4000-8000-000000000001',staff='00000000-0000-4000-8000-000000000002',product='00000000-0000-4000-8000-000000000003',supplier='00000000-0000-4000-8000-000000000004',purchase='00000000-0000-4000-8000-000000000005';
const sql=(s)=>db.exec(s);
const val=async(s)=>(await db.query(s)).rows[0].v;
const set=async id=>sql(`reset role; set role authenticated; select set_config('request.jwt.claim.sub','${id}',false)`);
try {
// Scaffolding simulates JWT claims and Storage catalog objects, not real Supabase Auth.
// The local-only cron stub never executes schedules or calls a service.
await sql(`create role anon; create role authenticated; create schema extensions; create extension pgcrypto with schema extensions; create schema auth; create schema storage; create table auth.users(id uuid primary key); create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$; grant usage on schema auth to authenticated; create table storage.buckets(id text primary key,name text,public boolean,file_size_limit bigint,allowed_mime_types text[]); create table storage.objects(bucket_id text,name text); alter table storage.objects enable row level security; create function storage.foldername(text) returns text[] language sql immutable as $$ select string_to_array($1,'/') $$; create schema cron; create function cron.schedule(text,text,text) returns bigint language sql as $$ select 1::bigint $$; create publication supabase_realtime; alter default privileges in schema public grant select,insert,update,delete on tables to authenticated;`);
await sql(read('schema.sql'));
for (const file of [
 'v62_receipt_packaging_idempotent_checkout.sql','v62d_checkout_lock_expected_owner_prices.sql',
 'v103_gcash_pilot.sql','v107_gcash_fixed_fee.sql','v108_gcash_reference_amount.sql',
 'v109_gcash_receiving_account.sql','v111_gcash_result_reports.sql','v113_gcash_receipt_contact.sql',
 'v114_gcash_recipient_verification.sql','v115_gcash_bank_receipts.sql','v116_gcash_verification_priorities.sql',
 'v117_gcash_provider_priorities.sql','v119_gcash_diagnostics.sql','v122_gcash_cycle_summary.sql',
 'v123_gcash_claimed_money.sql','migrations/20261125090000_gcash_live_claim.sql',
 'migrations/20261125110000_gcash_connection_health.sql','migrations/20261206120000_gcash_receipt_log.sql'
]) await sql(read(file));
// This mixed migration ends in a deployed-data catalog merge. Execute only the complete
// GCash statements before that boundary; never seed or copy deployed catalog rows.
const mixed=read('migrations/20261206123000_fresh_gcash_and_catalog_complements.sql');
const boundary='-- Only complementary metadata with a unique exact product identity and the same';
const [gcash,catalog,...extra]=mixed.split(boundary);
assert.ok(catalog?.includes('merge_catalog_complement_v150') && !extra.length && gcash.includes('gcash_receipt_log_summary'));
await sql(gcash);
await sql(read('migrations/20261206133000_gcash_receipt_security_v168.sql'));
await sql(`insert into auth.users values('${owner}'),('${staff}'); insert into profiles (user_id,role) values('${owner}','owner'),('${staff}','staff'); insert into products(id,sku,name,selling_price) values('${product}','SYN','Fixture bread',19.50); insert into suppliers(id,name) values('${supplier}','Fixture supplier'); insert into purchases(id,supplier_id,created_by) values('${purchase}','${supplier}','${owner}'); insert into purchase_items(purchase_id,product_id,quantity,line_cost) values('${purchase}','${product}',6,60);`);
await set(staff);
assert.equal(await val('select count(*)::int v from suppliers'),0);
assert.equal(await val('select count(*)::int v from product_costs'),0);
assert.equal(await val('select count(*)::int v from products'),1);
await assert.rejects(sql(`select post_purchase('${purchase}')`),/Owner role required/);
await set(owner);
assert.equal(await val('select count(*)::int v from suppliers'),1);
assert.equal(await val(`select post_purchase('${purchase}')->>'status' v`),'posted');
await assert.rejects(sql(`select post_purchase('${purchase}')`),/already posted/);
assert.equal(await val('select on_hand v from stock_balances'),6);
await set(staff);
const cart=JSON.stringify([{product_id:product,quantity:2,expected_price:19.5}]);
const req='00000000-0000-4000-8000-000000000006';
const call=(amount,items=cart)=>`select checkout_sale_v62('${items}','cash',${amount},'${req}')`;
await assert.rejects(sql(call(38)),/below total/);
await assert.rejects(sql(call(40,cart.replace('19.5','19.4'))),/price changed/);
assert.equal(await val('select count(*)::int v from sales'),0);
assert.equal(await val(call(40)+"->>'change_due' v"),'1.00');
assert.equal(await val(call(40)+"->>'already_posted' v"),'true');
assert.equal(await val('select count(*)::int v from sales'),1);
await set(owner);
await assert.rejects(sql(call(40)),/belongs to another user/);
assert.equal(await val('select on_hand v from stock_balances'),4);
assert.equal(await val('select count(*)::int v from stock_movements'),2);
const now=(await db.query("select to_char(now() at time zone 'UTC','YYYY-MM-DD HH24:MI:SS') || '+00' v")).rows[0].v;
const ref='990000000001', unknown='990000000002';
await sql(`reset role; insert into public.gcash_transactions(reference,amount_cents,occurred_at,source,verified) values('${ref}',12500,'${now}','owner',true)`);
const gc=(reference,amount,commit=false)=>`select gcash_check_receipt_v168('${reference}',${amount},'${now}','','','','','','',${commit}) v`;
await sql('set role anon');
await assert.rejects(sql(gc(ref,12500)),/permission denied/);
await set(staff);
await assert.rejects(sql('select gcash_security_summary_v168()'),/Owner required/);
assert.equal((await val(gc(ref,12000))).status,'conflict');
const unconfirmed=await val(gc(unknown,12500));
assert.equal(unconfirmed.status,'recorded');
assert.equal(unconfirmed.verified_payment,false);
const matched=await val(gc(ref,12500));
assert.equal(matched.status,'recorded');
assert.equal(matched.verified_payment,true);
assert.equal((await val(gc(ref,12500,true))).status,'recorded_claim');
assert.equal((await val(gc(ref,12500,true))).status,'already_claimed');
await set(owner);
assert.equal((await val('select gcash_security_summary_v168() v')).duplicate_attempts,1);
await sql('reset role');
assert.equal(await val("select count(*)::int v from public.gcash_transactions where claim_state='claimed'"),1);
console.log('PASS isolated PostgreSQL SQL: receiving, checkout, simulated roles, and GCash RPC evidence/replay');
} finally {await db.close();}
