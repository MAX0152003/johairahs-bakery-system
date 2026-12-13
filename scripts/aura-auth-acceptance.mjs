import {receiptResultDecision} from '../gcash-claim-guard-v254.mjs';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { randomBytes, randomUUID } from 'node:crypto';
import { runBrowserAcceptance } from './aura-browser-acceptance.mjs';

assert.equal(process.argv.length, 4, 'Pass the standalone Supabase CLI workdir and browser dependency path');
assert.ok(!Object.keys(process.env).some(key => /^(PG|DATABASE_URL|VITE_|SUPABASE_|VERCEL_|HTTP_PROXY|HTTPS_PROXY|ALL_PROXY)/i.test(key)), 'Run with a stripped environment');
const folder = process.argv[2];
const project = 'aura_auth_qa';
const db = 'supabase_db_' + project;
const network = project;
const run = (bin, args, opts = {}) => execFileSync(bin, args, {encoding:'utf8', ...opts}).trim();
const ids = run('docker', ['ps','-q','--filter','network=' + network]).split('\n').filter(Boolean);
assert.ok(ids.length > 2, 'No isolated Supabase stack');
const containers = JSON.parse(run('docker', ['inspect', ...ids]));
const published = [];
for (const container of containers) {
  assert.deepEqual(Object.keys(container.NetworkSettings.Networks), [network]);
  for (const binds of Object.values(container.NetworkSettings.Ports)) {
    for (const bind of binds ?? []) {
      assert.equal(bind.HostIp, '127.0.0.1', 'Unexpected non-loopback port');
      published.push([container.Name, bind.HostPort]);
    }
  }
}
assert.ok(containers.some(c => c.Name === '/' + db));
const env = Object.fromEntries(run('supabase', ['status','--workdir',folder,'--output','env'], {stdio:['ignore','pipe','ignore']})
  .split('\n').map(line => line.match(/^([A-Z_]+)="([^"\r\n]+)"$/)).filter(Boolean).map(([, key,value]) => [key,value]));
assert.match(env.API_URL ?? '', /^http:\/\/127\.0\.0\.1:[0-9]+$/);
const api = new URL(env.API_URL);
assert.ok(published.some(([name, port]) => name === '/supabase_kong_' + project && port === api.port), 'Not the verified local gateway');
assert.ok(env.ANON_KEY && env.SERVICE_ROLE_KEY && env.ANON_KEY !== env.SERVICE_ROLE_KEY, 'No local Auth keys');

const sql = (input) => run('docker', ['exec','-i',db,'psql','-X','-qAt','-U','postgres','-v','ON_ERROR_STOP=1'], {input});
const read = name => readFileSync(new URL('../supabase/' + name, import.meta.url), 'utf8');
assert.equal(sql('select count(*) from auth.users'), '0', 'Auth store is not fresh');
assert.equal(sql("select to_regclass('public.products') is null"), 't', 'Store schema already exists');
console.log('Verified fresh Auth/database and loopback-only gateway');
// The legacy GCash migration expects Cron to be enabled, just as on the hosted project.
// Install it only after proving that this disposable database is empty and loopback-only.
sql('create extension if not exists pg_cron with schema pg_catalog');
sql(read('schema.sql'));
for(const extra of ['owner_bootstrap.sql','staff_invites.sql','v4_auth_refunds_profiles.sql','v7_discovery_review.sql','v8_matching_prices_alerts.sql','v9_duplicate_flags.sql','v10_product_photos.sql']) sql(read(extra));
sql('update public.setup_state set owner_registration_open=false');
for (const file of [
  'v62_receipt_packaging_idempotent_checkout.sql','v62d_checkout_lock_expected_owner_prices.sql',
  'v103_gcash_pilot.sql','v107_gcash_fixed_fee.sql','v108_gcash_reference_amount.sql',
  'v109_gcash_receiving_account.sql','v111_gcash_result_reports.sql','v113_gcash_receipt_contact.sql',
  'v114_gcash_recipient_verification.sql','v115_gcash_bank_receipts.sql','v116_gcash_verification_priorities.sql',
  'v117_gcash_provider_priorities.sql','v119_gcash_diagnostics.sql','v122_gcash_cycle_summary.sql',
  'v123_gcash_claimed_money.sql','migrations/20261125090000_gcash_live_claim.sql',
  'migrations/20261125110000_gcash_connection_health.sql','migrations/20261206120000_gcash_receipt_log.sql'
]) sql(read(file));
const [gcash,catalog,...rest] = read('migrations/20261206123000_fresh_gcash_and_catalog_complements.sql').split('-- Only complementary metadata with a unique exact product identity and the same');
assert.ok(catalog?.includes('merge_catalog_complement_v150') && !rest.length && gcash.includes('gcash_receipt_log_summary'));
sql(gcash);
sql(read('migrations/20261206133000_gcash_receipt_security_v168.sql'));
sql("notify pgrst, 'reload schema'");

async function request(path, {token = env.ANON_KEY, key = env.ANON_KEY, payload} = {}) {
  assert.match(path, /^\/(?:rest|auth)\/v1\//);
  const res = await fetch(api.origin + path, {
    method:payload === undefined ? 'GET' : 'POST',
    headers:{apikey:key,Authorization:'Bearer ' + token,'Content-Type':'application/json'},
    body:payload === undefined ? undefined : JSON.stringify(payload),
    signal:AbortSignal.timeout(8000),redirect:'error',
  });
  const data = await res.json();
  return {ok:res.ok,status:res.status,data};
}
function pass(result, label) {
  assert.ok(result.ok, label + ': HTTP ' + result.status + ' ' + String(result.data?.message ?? result.data?.code ?? '').slice(0,250));
  return result.data;
}
function denied(result, pattern) {
  assert.ok([400,401,403].includes(result.status) && pattern.test(String(result.data?.message ?? '')), 'Expected rejection; HTTP ' + result.status + ' ' + result.data?.message);
}
const uuidPattern = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;
async function signIn(role) {
  const email = role + '-fixture@example.com';
  const password = 'Qa!' + randomBytes(24).toString('hex');
  const payload = {email,password};
  const admin = env.SERVICE_ROLE_KEY;
  const created = pass(await request('/auth/v1/admin/users', {token:admin,key:admin,payload:{...payload,email_confirm:true}}), role+' creation');
  assert.match(created.id, uuidPattern);
  const session = pass(await request('/auth/v1/token?grant_type=password', {payload}), role+' password sign-in');
  assert.equal(session.user.id, created.id);
  assert.equal(pass(await request('/auth/v1/user', {token:session.access_token}), role+' session check').id, created.id);
  return {id:created.id,token:session.access_token,email,password};
}

const owner = await signIn('owner');
const staff = await signIn('staff');
const product = randomUUID(), supplier = randomUUID(), purchase = randomUUID(), checkoutId = randomUUID();
const ref = '990000000001', unknown = '990000000002', now = new Date().toISOString();
sql([
  "insert into profiles(user_id,role) values ('" + owner.id + "','owner'),('" + staff.id + "','staff');",
  "insert into products(id,sku,name,barcode,selling_price) values ('" + product + "','AURA-QA','Fixture bread','012345678905',19.50);",
  "insert into suppliers(id,name) values ('" + supplier + "','Fixture supplier');",
  "insert into purchases(id,supplier_id,created_by) values ('" + purchase + "','" + supplier + "','" + owner.id + "');",
  "insert into purchase_items(purchase_id,product_id,quantity,line_cost) values ('" + purchase + "','" + product + "',6,60);",
  "insert into gcash_transactions(reference,amount_cents,occurred_at,source,verified) values ('" + ref + "',12500,'" + now + "','owner',true);"
].join('\n'));
const table = async (account,path) => pass(await request('/rest/v1/' + path,{token:account.token}),path);
const rpc = (account,name,payload) => request('/rest/v1/rpc/' + name,{token:account?.token,payload});
const receive = account => rpc(account,'post_purchase',{p_purchase_id:purchase});
assert.deepEqual(await table(staff,'profiles?select=user_id,role'), [{user_id:staff.id,role:'staff'}]);
assert.deepEqual(await table(staff,'suppliers?select=id'), []);
assert.deepEqual(await table(staff,'product_costs?select=product_id'), []);
assert.deepEqual(await table(staff,'products?select=id,sku,name,barcode,selling_price,active'), [{id:product,sku:'AURA-QA',name:'Fixture bread',barcode:'012345678905',selling_price:19.5,active:true}]);
assert.deepEqual(await table(owner,'suppliers?select=id'), [{id:supplier}]);
denied(await receive(staff), /Owner role required/);
assert.equal(pass(await receive(owner),'receiving').status,'posted');
denied(await receive(owner), /already posted/);
assert.deepEqual(await table(owner,'stock_balances?select=on_hand'),[{on_hand:6}]);
console.log('PASS real password sessions, role isolation and exact-once receiving');
const checkout = (account,p_received,price=19.50) => rpc(account,'checkout_sale_v62',{
  p_items:[{product_id:product,quantity:2,expected_price:price}],
  p_payment_method:'cash', p_received, p_request_id:checkoutId
});
denied(await checkout(staff,38), /below total/);
denied(await checkout(staff,40,19.40), /price changed/);
assert.deepEqual(await table(staff,'sales?select=id'),[]);
const sale = pass(await checkout(staff,40),'checkout');
assert.equal(Number(sale.change_due),1);
const replay = pass(await checkout(staff,40),'checkout replay');
assert.equal(replay.sale_id,sale.sale_id);
assert.equal(replay.already_posted,true);
denied(await checkout(owner,40), /belongs to another user/);
assert.deepEqual(await table(owner,'sales?select=id'), [{id:sale.sale_id}]);
assert.deepEqual(await table(owner,'stock_balances?select=on_hand'),[{on_hand:4}]);
assert.equal((await table(owner,'stock_movements?select=product_id')).length,2);
console.log('PASS cash checkout: rejected underpayment and stale price; one sale, one deduction');
const verify = (account,p_ref,p_amount,p_commit=false) => rpc(account,'gcash_check_receipt_v168',{
  p_ref,p_amount,p_time:now,p_contact_name:'',p_contact_number:'',p_bank:'',
  p_backup_ref:'',p_trace_id:'',p_wallet:'',p_commit
});
denied(await verify(null,ref,12500), /permission denied/);
denied(await rpc(staff,'gcash_security_summary_v168',{}), /Owner required/);
const mismatch = pass(await verify(staff,ref,12000),'GCash mismatch');
assert.equal(mismatch.status,'conflict');
const mismatchDecision = receiptResultDecision(mismatch,{p_ref:ref,p_amount:12000},true);
assert.equal(mismatchDecision.code,'review');
assert.equal(mismatchDecision.fundsStatus,'Needs review');
assert.equal(mismatchDecision.guard.allowed,false);
assert.equal(pass(await verify(staff,unknown,12500),'GCash unknown').verified_payment,false);
const match = pass(await verify(staff,ref,12500),'GCash match');
assert.equal(match.verified_payment,true);
const matchDecision = receiptResultDecision(match,{p_ref:ref,p_amount:12500},true);
assert.equal(matchDecision.title,'Unclaimed');
assert.equal(matchDecision.fundsStatus,'Verified');
assert.equal(matchDecision.guard.allowed,true);
assert.equal(pass(await verify(staff,ref,12500,true),'GCash synthetic claim').status,'recorded_claim');
const duplicate = pass(await verify(staff,ref,12500,true),'GCash duplicate');
assert.equal(duplicate.status,'already_claimed');
const duplicateDecision = receiptResultDecision(duplicate,{p_ref:ref,p_amount:12500},true);
assert.equal(duplicateDecision.statusTag,'Repeat claim blocked');
assert.equal(duplicateDecision.claimStatus,'Already claimed');
assert.equal(duplicateDecision.guard.allowed,false);
console.log('PASS V1008 GCash verdict reads actual isolated mismatch, verified transfer, and duplicate results');
assert.equal(pass(await rpc(owner,'gcash_security_summary_v168',{}),'Owner GCash summary').duplicate_attempts,1);
assert.equal(sql("select count(*) from gcash_transactions where claim_state='claimed'"),'1');
console.log('PASS real Supabase Auth and PostgreSQL API acceptance: receiving, checkout, and synthetic GCash');

const draft = randomUUID();
sql("insert into purchases(id,supplier_id,created_by,invoice_no) values ('" + draft + "','" + supplier + "','" + owner.id + "','QA-BROWSER'); insert into purchase_items(purchase_id,product_id,description,quantity,line_cost) values ('" + draft + "','" + product + "','Fixture bread',2,20);");
await runBrowserAcceptance({deps:process.argv[3],api,anon:env.ANON_KEY,owner,staff,product,table,sql});
