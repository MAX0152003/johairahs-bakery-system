import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import {customerSnapshot,productTimeline,handoverSnapshot} from '../aura-evolution-previews.mjs';
const p={id:'a',name:'Coffee',selling_price:'12.50'};const state={products:[p,{id:'b',name:'Bread'}],stock:[{product_id:'a',on_hand:2}],purchases:[{id:'d',status:'draft'},{id:'r',status:'posted',purchased_on:'2026-12-10'}],purchaseItems:[{id:'x',product_id:'a',purchase_id:'d'},{id:'y',product_id:'a',purchase_id:'r'}],priceHistory:[{id:'h',product_id:'a',changed_at:'2026-12-12',new_price:'12.50'}]};
test('customer totals exact cents; omit private data; reject invalid prices, qty and duplicate IDs',()=>{assert.deepEqual(customerSnapshot([{id:'a',qty:2}],[{...p,cost:1}]),{lines:[{name:'Coffee',size:'',quantity:2,amount:2500}],total:2500,count:2});for(const cart of [[{id:'a',qty:0}],[{id:'a',qty:1},{id:'a',qty:1}],[{id:'b',qty:1}]])assert.equal(customerSnapshot(cart,[p]),null);assert.equal(customerSnapshot([{id:'a',qty:1}],[p,p]),null);assert.equal(customerSnapshot([{id:'a',qty:1}],[{...p,selling_price:'NaN'}]),null)});
test('timeline uses dated loaded records and excludes draft receipts',()=>{const t=productTimeline(state,'a');assert.equal(t.total,2);assert.equal(t.events[0].detail,'PHP 12.50');assert.equal(t.events[1].kind,'Posted supplier receipt');assert.equal(productTimeline(state,'unknown').total,0)});
test('handover never treats untracked stock as zero',()=>{assert.deepEqual(handoverSnapshot(state),{draftReceipts:1,pendingDiscoveries:0,unknown:1,out:0,low:1});assert.equal(handoverSnapshot({...state,stock:[{product_id:'a',on_hand:0},{product_id:'a',on_hand:2}]}).unknown,2)});
test('runtime asset, authorization and offline allowlist are wired',()=>{const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');assert.match(read('app.js'),/state\.user\?\.id===account&&owner\(\)&&!state\.offline&&state\.page==='smart'/);assert.match(read('sw.js'),/aura-evolution-previews\.mjs/);assert.match(read('scripts/build-public-v454.cjs'),/aura-evolution-previews\.mjs/)});

test('timeline keeps receipt business dates and shows Manila timestamp dates',()=>{
 const t=productTimeline({...state,
 purchases:[{id:'r',status:'posted',purchased_on:'2026-12-12'}],
 priceHistory:[
  {id:'morning',product_id:'a',changed_at:'2026-12-12T00:05:00+08:00',new_price:'10'},
  {id:'midnight',product_id:'a',changed_at:'2026-12-11T16:00:00Z',new_price:'9'},
  {id:'invalid',product_id:'a',changed_at:'2026-02-30T10:00:00Z',new_price:'8'},
  {id:'zone-missing',product_id:'a',changed_at:'2026-12-12T04:00:00',new_price:'7'},
  {id:'impossible-hour',product_id:'a',changed_at:'2026-12-12T24:00:00Z',new_price:'6'}
 ]},'a');
 assert.equal(t.total,3);
 assert.equal(t.events[0].detail,'PHP 10.00');
 assert.ok(t.events.every(e=>/Dec 12, 2026/i.test(e.dateLabel)));
 assert.match(t.events.find(e=>e.kind==='Posted supplier receipt').dateLabel,/^Dec 12, 2026$/);
 assert.match(t.events[0].dateLabel,/Manila$/);
});
