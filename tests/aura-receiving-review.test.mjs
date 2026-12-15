import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {receiptComposition873} from '../living-insights-v873.mjs';
import {duplicateInvoices} from '../business-operations-v250.mjs';
const app=readFileSync(new URL('../app.js',import.meta.url),'utf8');
const code=app.slice(app.indexOf('function receivingPostingReview('),app.indexOf('function receiptsPage('));
function fixture({answer=()=>true,change,makeOwner=()=>true,offline=false,busy=false}={}){
 const state={selectedPurchase:'draft',offline,busy,purchases:[
  {id:'draft',status:'draft',supplier_id:'supplier',invoice_no:'Invoice 12'},
  {id:'past',status:'posted',supplier_id:'supplier',invoice_no:'invoice 12'},
  {id:'other',status:'draft',supplier_id:'supplier',invoice_no:'Invoice 13'}
 ],purchaseItems:[
  {purchase_id:'draft',product_id:'p',quantity:12,line_cost:'4.15'},
  {purchase_id:'draft',product_id:'p',quantity:12,line_cost:'4.25'},
  {purchase_id:'other',product_id:'p',quantity:90,line_cost:'10'}
 ],products:[{id:'p',name:'Fixture'}],suppliers:[{id:'supplier',name:'Fixture supplier'}]};
 const prompts=[],rpc=[],messages=[];
 const db={rpc:async(name,params)=>{rpc.push({name,params});return {error:null}}};
 const create=new Function('state','receiptComposition873','duplicateInvoices','peso','owner','confirm','db','warn','load','task',code+';return {receivingPostingReview,postPurchaseFromReview};');
 const api=create(state,receiptComposition873,duplicateInvoices,n=>'₱'+n.toFixed(2),makeOwner,message=>{prompts.push(message);return answer(prompts.length)},db,message=>messages.push(message),async()=>{},async fn=>{change?.(state);return fn()});
 return {state,prompts,rpc,messages,...api};
}
test('confirmation states the specific supplier, invoice, units and cost; posts only the chosen draft',async()=>{
 const f=fixture();
 await f.postPurchaseFromReview();
 assert.equal(f.prompts.length,2);
 assert.match(f.prompts[0],/already appears on a posted receipt/);
 assert.match(f.prompts[1],/Fixture supplier · Invoice 12\n2 lines · 24 sellable units\nTotal cost: ₱8\.40/);
 assert.deepEqual(f.rpc,[{name:'post_purchase',params:{p_purchase_id:'draft'}}]);
 assert.equal(f.state.purchases[0].status,'draft','synthetic confirmation does not mutate stock or receipts');
});
test('cancel, stale selection, no connectivity, busy and non-Owner cannot submit',async()=>{
 const cases=[{answer:()=>false},{answer:n=>n===1},{change:s=>{s.selectedPurchase='other'}},{offline:true},{busy:true},{makeOwner:()=>false}];
 for(const opts of cases){
  const f=fixture(opts);await f.postPurchaseFromReview();assert.equal(f.rpc.length,0);
 }
});
test('incomplete or non-draft receipts are not represented as ready to post',async()=>{
 for(const invalid of [f=>f.state.purchaseItems.splice(0,2),f=>{f.state.purchaseItems[0].quantity=0},f=>{f.state.purchaseItems[0].line_cost='oops'},f=>{f.state.purchases[0].status='posted'}]){
  const f=fixture();invalid(f);await f.postPurchaseFromReview();assert.equal(f.prompts.length,0);assert.equal(f.rpc.length,0);
 }
 assert.match(app,/#postPurchase'\)\?\.addEventListener\('click',postPurchaseFromReview\)/);
});
