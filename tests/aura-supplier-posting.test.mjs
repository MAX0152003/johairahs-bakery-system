import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {receiptPostingSnapshot,confirmReceiptPosting} from '../business-operations-v250.mjs';

const purchase={id:'draft',status:'draft',supplier_id:'supplier',invoice_no:' INV-005 ',purchased_on:'2026-12-12'};
const lines=[{id:'line1',purchase_id:'draft',product_id:'product-1',quantity:3,line_cost:'20.05'},{id:'line2',purchase_id:'draft',product_id:'product-2',quantity:'8',line_cost:29.95}];
const history=[{...purchase,id:'posted',invoice_no:'inv 005',status:'posted'}];

test('receiving confirmation computes exact cents, counts and duplicates without mutating loaded records',()=>{
 const before=JSON.stringify([purchase,lines,history]);
 const post=receiptPostingSnapshot(purchase,lines,history);
 assert.equal(post.duplicate,true);assert.equal(post.invoice,'INV-005');assert.equal(post.lines,2);assert.equal(post.units,11);assert.equal(post.cents,5000);
 assert.equal(receiptPostingSnapshot(purchase,lines.toReversed(),history).key,post.key);
 assert.equal(JSON.stringify([purchase,lines,history]),before);
});
test('posting snapshots cannot hide invalid lines or reuse stale receipt facts',()=>{
 for(const patch of [{quantity:1.5},{quantity:true},{line_cost:null},{line_cost:false},{line_cost:' '},{purchase_id:'other'},{product_id:''}])
  assert.equal(receiptPostingSnapshot(purchase,[{...lines[0],...patch}],history),null);
 assert.equal(receiptPostingSnapshot(purchase,[lines[0],lines[0]],history),null);
 assert.equal(receiptPostingSnapshot({...purchase,status:'posted'},lines,history),null);
 const original=receiptPostingSnapshot(purchase,lines,history).key;
 assert.notEqual(receiptPostingSnapshot(purchase,lines,[]).key,original);
 assert.notEqual(receiptPostingSnapshot({...purchase,supplier_id:'different'},lines,history).key,original);
 assert.notEqual(receiptPostingSnapshot(purchase,[{...lines[0],quantity:4},lines[1]],history).key,original);
});
test('confirmation falls back conservatively when modal dialogs are unavailable',async()=>{
 let prompt='';const submit=await confirmReceiptPosting({body:{},createElement:()=>({})},receiptPostingSnapshot(purchase,lines,history),{supplier:'Fixture supplier',amount:'PHP 50',fallback:text=>{prompt=text;return false;}});
 assert.equal(submit,false);assert.match(prompt,/Fixture supplier.*INV-005[\s\S]*2 receipt lines.*11 sellable units.*PHP 50[\s\S]*separate purchase/);
 const app=fs.readFileSync(new URL('../app.js',import.meta.url),'utf8');
 assert.match(app,/snapshot\(\)\?\.key!==review\.key/);
 assert.match(app,/post_purchase',\{p_purchase_id:id\}/);
 assert.match(app,/state\.selectedPurchase===id/);
});
