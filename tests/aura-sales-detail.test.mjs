import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const app=readFileSync(new URL('../app.js',import.meta.url),'utf8');
const source=app.slice(app.indexOf('function saleDetails('),app.indexOf('function refundDialog('));
function render(sale,items=[],refunds=[]){
 const state={sales:[sale],saleItems:items,refunds};
 const make=new Function('state','luxeDialog980','productBy','html','peso','refundedOnSale','focusWithinDialog',source+';return saleDetails');
 let opened;
 make(state,(title,html)=>{opened={title,html}},()=>({name:'Sample bread'}),x=>String(x??''),x=>'₱'+Number(x).toFixed(2),()=>refunds.reduce((n,r)=>n+Number(r.amount),0),()=>{})(sale.id);
 return opened;
}
test('transaction detail labels Manila time, net sale and the actual refund restock status',()=>{
 const r=render({id:'s',transaction_no:'QA-1',created_at:'2026-12-14T17:05:00Z',payment_method:'cash',total:'30'},
 [{sale_id:'s',quantity:2,unit_price:15,line_total:30}], [{sale_id:'s',amount:'15',reason:'Test',restock:false}]);
 assert.equal(r.title,'Transaction QA-1');
 assert.match(r.html,/Dec 15, 2026/);
 assert.match(r.html,/Sample bread/);
 assert.match(r.html,/Net sale<\/span><span>₱15\.00/);
 assert.match(r.html,/No restock/);
});
test('missing payment, line or amount evidence is not displayed as zero',()=>{
 const r=render({id:'s',created_at:'bad',total:null},[],[{sale_id:'s',amount:null}]);
 assert.match(r.html,/Payment method not recorded/);
 assert.match(r.html,/Item lines are not available/);
 assert.match(r.html,/Restock status not recorded/);
 assert.match(r.html,/Net sale<\/span><span>Not recorded/);
 assert.doesNotMatch(r.html,/₱0\.00|NaN|Invalid Date/);
});
