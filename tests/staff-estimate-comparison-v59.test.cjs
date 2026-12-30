'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
test('Public retail prices appear only for verified matching product and pack, never other variants',async()=>{
 const {sameReferenceProduct,selectOnlineReferences,packKey,sameBarcode}=await import('../staff-estimate-evidence-v59.js');
 const item={product_name:'Kopiko Brown 27g',brand:'Kopiko',pack_size:'27g',barcode:'4801234567890'};
 const record=(code,qty,price,kind='retailer')=>({
  code,product_name:'Kopiko Brown 27g',brands:'Kopiko',quantity:qty,
  source:'Verified retail reference',source_url:'https://example.org/product/1',
  public_price:{currency:'PHP',price,kind,source:'Example retailer',source_url:'https://example.org/price/1',date:'2026-11-20'}
 });
 assert.equal(packKey('0.5 kg'),'500g');
 assert.equal(packKey('500 g'),'500g');
 assert.equal(packKey('6 x 27g'),'');
 assert.equal(sameBarcode('4801234567890','4801234567890'),true);
 assert.equal(sameBarcode('4801234567890','4801234567891'),false);
 assert.equal(sameReferenceProduct(item,record(item.barcode,'27g',20)),true);
 assert.equal(sameReferenceProduct(item,record(item.barcode,'45g',20)),false);
 assert.equal(sameReferenceProduct(item,record('4801234567891','27g',20)),false);
 const references=selectOnlineReferences(item,[
  record(item.barcode,'27g',19),record(item.barcode,'45g',55),
  record('4801234567891','27g',40),
  {...record(item.barcode,'27g',0),public_price:{currency:'PHP',price:0}},
  {...record(item.barcode,'27g',27),public_price:{currency:'USD',price:27}},
 ]);
 assert.equal(references.length,1);
 assert.equal(references[0].price,19);
 assert.equal(selectOnlineReferences({...item,product_name:'Kopiko Brown',barcode:'',pack_size:''},[record('', '27g',19)]).length,0);
});
test('Receipt cost comes strictly from posted supplier receipts at the same product ID',async()=>{
 const {postedReceiptEvidence,difference}=await import('../staff-estimate-evidence-v59.js');
 const purchaseItems=[
  {product_id:'A',purchase_id:'posted1',quantity:10,line_cost:200},
  {product_id:'A',purchase_id:'draft1',quantity:5,line_cost:20},
  {product_id:'A',purchase_id:'posted2',quantity:5,line_cost:125}
 ];
 const bills=[
  {id:'posted1',status:'posted',purchased_on:'2026-11-15',supplier_id:'sup1',invoice_no:'A-100'},
  {id:'draft1',status:'draft',purchased_on:'2026-11-18',supplier_id:'sup1'},
  {id:'posted2',status:'posted',purchased_on:'2026-11-19',supplier_id:'sup2',invoice_no:'B-11'}
 ];
 const evidence=postedReceiptEvidence(purchaseItems,bills,{sup1:'Supplier 1',sup2:'Supplier 2'});
 assert.equal(evidence.count,2);
 assert.equal(evidence.latest.unitCost,25);
 assert.equal(evidence.latest.supplier,'Supplier 2');
 assert.equal(evidence.weighted,21.67);
 assert.equal(difference(30,evidence.latest.unitCost),5);
 assert.equal(difference(30,null),null);
 assert.equal(postedReceiptEvidence(purchaseItems,[bills[1]],{}).latest,null);
});
test('Owner can expand, edit, compare, save and approve with audited original Staff estimate preserved',()=>{
 const approval=read('staff-estimate-approval.js'),css=read('staff-estimate-expand-v59.css');
 const migration=read('supabase/v59_owner_edit_pending_staff_estimates.sql');
 assert.ok(approval.includes('staff-estimate-expand'));
 assert.ok(approval.includes('<summary class="staff-estimate-line"'));
 assert.ok(approval.includes('staff-estimate-edit-form'));
 assert.ok(approval.includes('data-online-head-price'));
 assert.ok(approval.includes('data-price-online'));
 assert.ok(approval.includes('data-price-receipt'));
 assert.ok(approval.includes('postedReceiptEvidence'));
 assert.ok(approval.includes('selectOnlineReferences'));
 assert.ok(approval.includes("db.rpc('edit_pending_staff_estimate'"));
 assert.ok(approval.includes("db.rpc('review_staff_estimate_group'"));
 assert.ok(approval.includes("db.rpc('review_staff_price_estimate'"));
 assert.ok(approval.includes('staff-estimate-receipt-info'));
 assert.ok(!approval.includes("const raw=prompt('Owner-approved selling price"));
 assert.ok(migration.includes('CREATE OR REPLACE FUNCTION public.edit_pending_staff_estimate('));
 assert.ok(migration.includes('owner_draft_price'));
 assert.ok(migration.includes('owner_edited_by'));
 assert.ok(migration.includes('staff_estimate_owner_edits'));
 assert.ok(migration.includes("existing.status<>'pending'"));
 assert.ok(migration.includes("role='owner'"));
 assert.ok(!migration.includes('UPDATE public.staff_price_estimates SET estimated_price='));
 assert.ok(migration.includes('UPDATE public.products SET'));
 assert.ok(migration.includes("brand=nullif(btrim(v.brand),'')"));
 assert.ok(css.includes('#staffEstimateQueue.staff-estimate-v59'));
 assert.ok(css.includes('@media(max-width:620px)'));
});
test('Pricing comparisons use free reference APIs lazily and protect mobile performance',()=>{
 const src=read('staff-estimate-approval.js');
 assert.ok(src.includes("'/api/public-search?q='"));
 assert.ok(src.includes("const backend='https://johairahs-bakery-ai-preview.onrender.com'"));
 assert.ok(src.includes("if('IntersectionObserver' in window)"));
 assert.ok(src.includes('sampled<3'));
 assert.ok(src.includes('now-existing.when<180000'));
 assert.ok(src.includes("receiptFor(item,catalog)"));
 assert.ok(src.includes("staff-estimate-expand[open] :focus:is(input,textarea,select)"));
 const html=read('index.html'),sw=read('sw.js');
 const version=html.match(/app-build" content="(\d+)"/)?.[1];
 assert.ok(Number(version)>=59);
 const appVersion=html.match(/\/app\.js\?v=(\d+)/)?.[1];
 assert.ok(appVersion,'the app entry must be versioned');
 assert.ok(sw.includes("'/app.js?v="+appVersion+"'"));
 const approval=html.match(/\/staff-estimate-approval\.js\?v=\d+/)?.[0];assert.ok(approval);
 for(const asset of [approval,'/staff-estimate-evidence-v59.js','/staff-estimate-expand-v59.css?v=59']){
  assert.ok(html.includes(asset)||asset==='/staff-estimate-evidence-v59.js');
  assert.ok(sw.includes(asset));
 }
 assert.ok(sw.includes('johairahs-shell-v'+version));
});
