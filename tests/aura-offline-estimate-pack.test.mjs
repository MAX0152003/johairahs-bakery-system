import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {countEstimatePackHolds,estimateNeedsPackReview,pendingEstimateRecord} from '../offline-estimates-v129.mjs';
const queued=(id,barcode='')=>({id,record:{submitted_by:'a',product_name:'Example',barcode,pack_size:'4 g',estimated_price:9}});
const blockedCode='4807770273247';
test('older conflicting estimates remain identifiable and cannot be submitted as a piece',()=>{
 const hold=queued('held',blockedCode),safe=queued('safe');
 assert.equal(countEstimatePackHolds([hold,safe]),1);
 assert.equal(countEstimatePackHolds([]),0);
 assert.throws(()=>pendingEstimateRecord('a',hold.record,hold.id),/Owner barcode review/);
 assert.equal(pendingEstimateRecord('a',safe.record,safe.id).status,'pending');
});
test('sync queries exact IDs, retains an unsent hold, and sends unaffected drafts',async()=>{
 const rows=[queued('held',blockedCode),queued('already-received',blockedCode),queued('ready')];
 const calls=[],removed=[];
 const source=readFileSync(new URL('../offline-estimates-v129.mjs',import.meta.url),'utf8').split('export async function syncEstimateDrafts(')[1];
 const make=new Function('withAccountLock','listEstimateDrafts','remove','estimateNeedsPackReview','pendingEstimateRecord','return async function syncEstimateDrafts('+source);
 const sync=make((_,f)=>f(),async()=>rows,async(_,id)=>removed.push(id),estimateNeedsPackReview,pendingEstimateRecord);
 const db={from(){return {select(){return {eq(_,id){return {eq(_,uid){assert.equal(uid,'a');return {maybeSingle:async()=>{calls.push(['check',id]);return {data:id==='already-received'?{id}:null,error:null}}}}}}}},insert:async row=>{calls.push(['insert',row.id]);return {error:null}}};}};
 assert.equal(await sync(db,'a',()=>true),2);
 assert.deepEqual(calls,[['check','held'],['check','already-received'],['check','ready'],['insert','ready']]);
 assert.deepEqual(removed,['already-received','ready']);
});
