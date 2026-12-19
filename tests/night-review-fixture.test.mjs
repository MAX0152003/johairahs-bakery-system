import test from 'node:test';
import assert from 'node:assert/strict';
import {fixtureDatabase,fixtureState} from '../night-review-fixture.mjs';
import fs from 'node:fs';
test('review data roles are isolated, cloned, fictional, and never expose a token',async()=>{
 const owner=fixtureState('owner'),staff=fixtureState('staff');
 assert.equal(owner.profile.role,'owner');assert.equal(staff.profile.role,'staff');
 assert.equal(staff.purchases.length,0);assert.equal(staff.team.length,0);
 owner.products[0].name='Edited';
 assert.notEqual(fixtureState('owner').products[0].name,'Edited');
 assert.notEqual(owner.user.id,staff.user.id);
 const db=fixtureDatabase(()=> 'staff');
 assert.deepEqual((await db.from('purchases').select('*')).data,[]);
 assert.equal((await db.auth.getSession()).data.session,null);
});
test('preview transport denies all mutation paths',async()=>{
 const db=fixtureDatabase(()=> 'owner');
 for(const q of [db.from('products').insert({}),db.from('products').update({}),db.from('products').upsert({}),db.from('products').delete(),db.rpc('post_purchase'),db.rpc('record_sale'),db.functions.invoke('receipt-ocr'),db.storage.from('x').upload('a',new Uint8Array())]){
  assert.match((await q).error.message,/writes are disabled/);
 }
 const source=fs.readFileSync(new URL('../night-review-fixture.mjs',import.meta.url),'utf8');
 assert.doesNotMatch(source,/\bfetch\s*\(|\bXMLHttpRequest\s*\(|https:\/\/.*\.supabase\.co/);
});
