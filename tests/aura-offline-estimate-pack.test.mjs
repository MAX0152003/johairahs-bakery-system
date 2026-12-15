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

test('local correction only addresses the same held account record and keeps its original attachment',async()=>{
 const photo={blob:new Blob(['fixture'])},row={...queued('held',blockedCode),user:'a',photo};
 const source=readFileSync(new URL('../offline-estimates-v129.mjs',import.meta.url),'utf8');
 const body=source.slice(source.indexOf('export async function resolveEstimatePackHold('),source.indexOf('export async function syncEstimateDrafts(')).replace('export async function','async function');
 let saved;
 const make=new Function('withAccountLock','operation','result','validGtin','estimateNeedsPackReview','pendingEstimateRecord',body+';return resolveEstimatePackHold;');
 const resolve=make((_,f)=>f(),(_,f)=>f({get:key=>key[0]==='a'?row:null,put:r=>{saved=r;return r;}}),x=>x,x=>x===blockedCode,estimateNeedsPackReview,pendingEstimateRecord);
 await assert.rejects(()=>resolve('b','held','',()=>true),/no longer available/);
 await assert.rejects(()=>resolve('a','held',blockedCode,()=>true),/Owner barcode review/);
 await assert.rejects(()=>resolve('a','held','',()=>false),/different session/);
 assert.equal(await resolve('a','held','',()=>true),'held');
 assert.equal(saved.photo,photo);
 assert.equal(saved.record.barcode,'');
 assert.equal(saved.record.estimated_price,9);
 assert.equal(saved.record.pack_size,'4 g');
 assert.equal(saved.record.status,'pending');
 assert.equal(saved.id,'held');
});
