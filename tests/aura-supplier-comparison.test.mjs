import test from 'node:test';
import assert from 'node:assert/strict';
import {supplierGroups884,supplierComparisonEvidence} from '../living-supplier-v883.mjs';
const make=(missing=false)=>supplierGroups884([{id:'p',name:'Product'}],[
 {id:'z-latest',status:'posted',supplier_id:'a',purchased_on:'2026-12-15',posted_at:'2026-12-15T09:00:00Z'},
 {id:'a-earlier',status:'posted',supplier_id:'b',purchased_on:'2026-12-15',posted_at:missing?null:'2026-12-15T08:00:00Z'},
 {id:'cross-supplier',status:'posted',supplier_id:'b',purchased_on:'2026-12-14'},
 {id:'same-supplier',status:'posted',supplier_id:'a',purchased_on:'2026-12-12'},
 {id:'old-low',status:'posted',supplier_id:'b',purchased_on:'2026-10-02'},
 {id:'draft',status:'draft',supplier_id:'a',purchased_on:'2026-12-16'}
].map(p=>({...p,posted_at:p.posted_at??undefined})),[
 {id:'1',purchase_id:'z-latest',product_id:'p',quantity:5,line_cost:50},
 {id:'2',purchase_id:'z-latest',product_id:'p',quantity:5,line_cost:70},
 {id:'3',purchase_id:'a-earlier',product_id:'p',quantity:5,line_cost:60},
 {id:'4',purchase_id:'cross-supplier',product_id:'p',quantity:5,line_cost:100},
 {id:'5',purchase_id:'same-supplier',product_id:'p',quantity:5,line_cost:50},
 {id:'6',purchase_id:'old-low',product_id:'p',quantity:5,line_cost:25},
 {id:'7',purchase_id:'draft',product_id:'p',quantity:5,line_cost:2}
],[{id:'a',name:'Supplier A'},{id:'b',name:'Supplier B'}]).groups[0].items;
test('latest same-day order uses posting time, and trend uses the same supplier',()=>{
 const rows=make(),v=supplierComparisonEvidence(rows);
 assert.equal(rows.length,5);
 assert.equal(v.current.purchaseId,'z-latest');
 assert.equal(v.current.price,12);
 assert.equal(v.lowest.date,'2026-10-02');
 assert.equal(v.change,20);
 assert.equal(v.earlier.purchaseId,'same-supplier');
 assert.equal(v.ordered,true);
});
test('missing or tied posting evidence never creates a same-day ordering or cross-supplier trend',()=>{
 const items=make(true);
 assert.equal(supplierComparisonEvidence(items).ordered,false);
 assert.equal(supplierComparisonEvidence(items).change,null);
 items[1].postedAt=items[0].postedAt;
 assert.equal(supplierComparisonEvidence(items).ordered,false);
 assert.equal(supplierComparisonEvidence([{...items[0],supplierId:null},items[3]]).change,null);
 assert.equal(supplierComparisonEvidence([]),null);
});
