'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const read=p=>fs.readFileSync(path.resolve(__dirname,'..',p),'utf8');

test('Nested receipt: ten cases of twelve bottles are 120 sale units; not ten pieces',async()=>{
 const {packagingMath}=await import('../smart-operations-v62.mjs');
 const r=packagingMath({outerQty:10,outerName:'case',perOuter:12,innerName:'bottle',perInner:1,unitName:'bottle',lineCost:2000});
 assert.equal(r.units,120);
 assert.equal(r.costPerUnit,16.6667);
 assert.equal(r.lineCost,2000);
 assert.match(r.equation,/10 case × 12 bottle\/case × 1 bottle\/bottle = 120 bottles/);
 assert.equal(r.complete,true);
 assert.equal(r.requiresConfirmation,true);
});
test('Nested box with 50 inner reams and 20 packs per ream becomes 1000 packs',async()=>{
 const {packagingMath}=await import('../smart-operations-v62.mjs');
 const r=packagingMath({outerQty:1,outerName:'box',perOuter:50,innerName:'ream',perInner:20,unitName:'pack',lineCost:15000});
 assert.equal(r.units,1000);
 assert.equal(r.costPerUnit,15);
 assert.equal(r.complete,true);
});
test('Unknown pack sizes or line amounts never become inventively verified',async()=>{
 const {packagingMath,interpretReceiptLine}=await import('../smart-operations-v62.mjs');
 for(const input of [
  {outerQty:1,perOuter:'',perInner:1,lineCost:100},
  {outerQty:10,perOuter:12,perInner:1,lineCost:''},
  {outerQty:1,perOuter:50,perInner:0,lineCost:100}
 ]){
  const r=packagingMath(input);
  assert.equal(r.complete,false);
  assert.equal(r.units,null);
  assert.ok(r.issues.length);
 }
 const sting=interpretReceiptLine('Sting Energy Drink Strawberry 10 pieces · ₱200.00/piece');
 assert.equal(sting.outerQty,10);
 assert.equal(sting.priceBasis,'ambiguous_unit');
 assert.equal(sting.confidence,'needs_confirmation');
 const white=interpretReceiptLine('1 Box Creamy White twin');
 assert.equal(white.outerQty,1);
 assert.equal(white.outerName,'box');
 assert.deepEqual(white.explicitMultipliers,[]);
});
test('Duplicates never merge distinct barcodes, pack sizes or approved prices',async()=>{
 const {duplicateAudit}=await import('../smart-operations-v62.mjs');
 const first={id:'a',name:'Soda 330ml',sku:'s1',active:true,pack_size:'330ml',brand:'Soda',barcode:'5449000000996',unit:'piece',selling_price:20};
 const b={...first,id:'b',sku:'s2'};
 assert.equal(duplicateAudit([first,b]).length,1);
 assert.equal(duplicateAudit([first,b])[0].needReview,false);
 const checkBarcodes=duplicateAudit([first,{...b,barcode:'5449000001000'}]);
 assert.equal(checkBarcodes.length,1);
 assert.equal(checkBarcodes[0].needReview,true);
 assert.equal(checkBarcodes[0].barcodeConflict,true);
 assert.equal(duplicateAudit([first,{...b,pack_size:'500ml'}]).length,0);
 const conflict=duplicateAudit([first,{...b,selling_price:25}]);
 assert.equal(conflict[0].priceConflict,true);
 assert.equal(conflict[0].needReview,true);
});
test('Demand forecasting uses actual sales in 30 days, never fake projections for zero-history items',async()=>{
 const {dailyDemand,storeInsights}=await import('../smart-operations-v62.mjs');
 const products=[{id:'x',name:'Drinks',active:true,selling_price:20},{id:'y',name:'Flour',active:true,selling_price:50}];
 const today=new Date().toISOString();
 const sales=[{id:'sale',created_at:today,total:400},{id:'old',created_at:'2020-01-01T00:00:00Z',total:1000}];
 const lines=[{sale_id:'sale',product_id:'x',quantity:20},{sale_id:'old',product_id:'y',quantity:99}];
 const stocks=[{product_id:'x',on_hand:2},{product_id:'y',on_hand:15}];
 const rows=dailyDemand(products,sales,lines,stocks,30,7);
 const x=rows.find(r=>r.product.id==='x'),y=rows.find(r=>r.product.id==='y');
 assert.equal(x.sold,20);
 assert.equal(x.reorder,4);
 assert.equal(y.sold,0);
 assert.equal(y.reorder,0);
 const stats=storeInsights(products,sales,lines,stocks,[{product_id:'x',avg_unit_cost:19}]);
 assert.equal(stats.revenue,400);
 assert.equal(stats.sold,20);
 assert.ok(stats.lostMargin.some(x=>x.product.id==='x'));
});
test('CSV bulk preview uses exact SKU/barcode and disallows prices and stock',async()=>{
 const {parseCSV,previewBulkRows}=await import('../smart-operations-v62.mjs');
 const products=[{id:'x',sku:'J-10',barcode:'123',name:'Sample',active:true,brand:'',updated_at:'now'}];
 const rows=parseCSV('sku,brand,pack_size\nJ-10,"Lucky Me!",60g\nUNKNOWN,X,20g');
 assert.equal(rows.length,2);
 const preview=previewBulkRows(rows,products);
 assert.equal(preview[0].status,'ready');
 assert.deepEqual(preview[0].changes,{brand:'Lucky Me!',pack_size:'60g'});
 assert.equal(preview[1].status,'unmatched');
 assert.throws(()=>parseCSV('sku,selling_price\nJ-10,1'),/Unsupported CSV column/);
 assert.throws(()=>parseCSV('sku,stock\nJ-10,100'),/Unsupported CSV column/);
});
test('Shelf labels escape text and only display Owner-approved prices',async()=>{
 const {printLabelHtml}=await import('../smart-operations-v62.mjs');
 const html=printLabelHtml([{name:'<script>alert(1)</script>',sku:'S-1',barcode:'4800000000000',selling_price:18.5}]);
 assert.ok(html.includes('&lt;script&gt;'));
 assert.ok(!html.includes('<script>alert(1)</script>'));
 assert.ok(html.includes('₱18.50'));
 assert.ok(html.includes('S-1'));
});
test('Receipt UI requires verified packaging before item insert or stock posting',()=>{
 const app=read('app.js'),sql=read('supabase/v62_receipt_packaging_idempotent_checkout.sql');
 assert.ok(app.includes('function packagingWorksheet()'));
 assert.ok(app.includes('function packagingPreview(form)'));
 assert.ok(app.includes('function bindReceiptPackaging()'));
 assert.ok(app.includes('name="per_outer"'));
 assert.ok(app.includes('name="per_inner"'));
 assert.ok(app.includes('name="price_basis"'));
 assert.ok(app.includes('name="confirm_pack"'));
 assert.ok(app.includes('packaging_detail'));
 assert.ok(app.includes('reviewed quantity')||app.includes('Verify sellable quantity'));
 assert.ok(app.includes('receiptPackagingDetails('));
 assert.ok(sql.includes('validate_purchase_packaging_v62'));
 assert.ok(sql.includes('NEW.quantity<>(a*b*c)'));
 assert.ok(sql.includes('verified IS DISTINCT FROM TRUE'));
 assert.ok(!sql.includes('UPDATE public.products SET selling_price'));
});
test('Offline cash checkout retries are idempotent, server-side authenticated, and never double-deduct',()=>{
 const app=read('app.js'),sql=read('supabase/v62_receipt_packaging_idempotent_checkout.sql');
 assert.ok(app.includes('function queueCashSale('));
 assert.ok(app.includes('function syncOfflineSales('));
 assert.ok(app.includes('checkout_sale_v62'));
 assert.ok(app.includes("payment.method!=='cash'"));
 const current=read('supabase/v62d_checkout_lock_expected_owner_prices.sql');assert.match(current,/v_price IS DISTINCT FROM v_expected/);assert.match(app,/expected_price:job.prices.find/);
 assert.ok(app.includes('crypto.randomUUID()'));
 assert.ok(sql.includes('sales_client_request_id_v62_uq'));
 assert.ok(sql.includes('pg_advisory_xact_lock'));
 assert.ok(sql.includes('public.checkout_sale(p_items,p_payment_method,p_received)'));
 assert.ok(sql.includes('already_posted'));
 assert.ok(sql.includes('app_private.is_team_member()'));
});
test('Audit and constrained merge cannot alter sale/receipt history or approved price',()=>{
 const merge=read('supabase/v62b_safe_exact_catalog_duplicate_merge.sql');
 const batch=read('supabase/v62c_owner_audited_bulk_catalog_edits.sql');
 assert.match(merge,/app_private.is_owner\(\)/);
 assert.match(merge,/p_keep=p_drop/);
 assert.match(merge,/selling_price IS DISTINCT FROM b.selling_price/);
 assert.match(merge,/sale_items WHERE product_id=p_drop/);
 assert.match(merge,/purchase_items WHERE product_id=p_drop/);
 assert.match(merge,/on_hand<>0/);
 assert.match(merge,/catalog_merge_audit_v62/);
 assert.match(batch,/safe_bulk_catalog_edit_v62/);
 assert.match(batch,/catalog_bulk_edit_audit_v62/);
 assert.match(batch,/Owner only/);
 assert.match(batch,/app_private.is_owner\(\)/);
 assert.match(batch,/selling price, stock/);
 assert.doesNotMatch(batch,/SET selling_price=/);
});
test('All ten requested upgrade areas are accessible and PWA assets versioned',()=>{
 const app=read('app.js'),html=read('index.html'),sw=read('sw.js'),css=read('smart-operations-v62.css');
 for(const name of ['Duplicate audit','Predictive restocking','Supplier price tracker','Profit margin assistant',
  'Sales intelligence','Product photo quality','Bulk catalog editor','Shelf label printer']){
  assert.ok(app.includes(name),'Missing Owner hub: '+name);
 }
 assert.doesNotMatch(app,/<h3>Smart receipt converter<\/h3>/);
 assert.ok(app.includes('keepScanningProducts'));
 assert.ok(app.includes('offline-sale-queue'));
 assert.ok(!app.includes('Expiry date monitor'));
 assert.ok(css.includes('@media(max-width:520px)'));
 const build=html.match(/app-build" content="(\d+)"/)?.[1];
 assert.ok(Number(build)>=62);
 for(const resource of ['/app.js?v='+build,'/smart-operations-v62.mjs','/smart-operations-v62.css?v=62'])assert.ok(sw.includes(resource));
 assert.ok(sw.includes('johairahs-shell-v'+build));
});
