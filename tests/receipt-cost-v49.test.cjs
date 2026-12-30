'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const load=name=>fs.readFileSync(path.join(__dirname,'..',name),'utf8');
const receipt=new Function(load('receipt-cost-assist.js').replace(/^export /gm,'')+
 '\nreturn {postedUnitEvidence,receiptSuggestions,receiptArithmeticHints,costComparison};')();
test('only posted purchase lines become supplier cost evidence',()=>{
 const result=receipt.postedUnitEvidence('p1',
  [{id:'a',status:'posted',purchased_on:'2026-11-21',supplier_id:'s1',ocr_text:'Sprite'},
   {id:'b',status:'draft',purchased_on:'2026-11-22',supplier_id:'s2'}],
  [{purchase_id:'a',product_id:'p1',quantity:12,line_cost:180},
   {purchase_id:'b',product_id:'p1',quantity:8,line_cost:1000},
   {purchase_id:'a',product_id:'p2',quantity:3,line_cost:30}],
  [{id:'s1',name:'Supplier One'},{id:'s2',name:'Supplier Two'}]);
 assert.equal(result.count,1);
 assert.equal(result.totalUnits,12);
 assert.equal(result.latest.supplier,'Supplier One');
 assert.equal(result.latest.unitCost,15);
 assert.equal(result.weightedUnitCost,15);
 assert.equal(result.latest.ocrSupported,true);
});
test('supplier comparison uses receipt-weighted unit average and reports unrecorded as unknown',()=>{
 const evidence=receipt.postedUnitEvidence('p',[],[],[]);
 assert.equal(evidence.weightedUnitCost,null);
 assert.equal(receipt.costComparison(evidence,10).status,'no-posted-receipts');
 const posted=receipt.postedUnitEvidence('p',
 [{id:'x',status:'posted',purchased_on:'2026-11-21',supplier_id:'s'},
 {id:'y',status:'posted',purchased_on:'2026-11-20',supplier_id:'s'}],
 [{purchase_id:'x',product_id:'p',quantity:5,line_cost:100},
 {purchase_id:'y',product_id:'p',quantity:15,line_cost:180}],[]);
 assert.equal(posted.weightedUnitCost,14);
 assert.equal(posted.latest.unitCost,20);
 assert.equal(posted.lowest.unitCost,12);
 assert.equal(receipt.costComparison(posted,16).percent,14.29);
});
test('OCR only proposes exact package variants and requires clear sellable-piece quantities',()=>{
 const items=[{id:'small',name:"Lady's Choice Mayonnaise 80ml"},
 {id:'large',name:"Lady's Choice Mayonnaise 120ml"},
 {id:'soda',name:'Sprite 330ml'}];
 const found=receipt.receiptSuggestions(
 "Lady's Choice Mayonnaise 80ml 2 pcs 48.00\nLady's Choice Mayonnaise 120ml 1 pc 32.00\nSprite 500ml 4 pcs 80.00\nTOTAL 160.00",items);
 assert.equal(found.length,2);
 const a=found.find(x=>x.productId==='small');
 assert.equal(a.quantity,2);
 assert.equal(a.lineCost,48);
 assert.equal(a.canPrefill,true);
 assert.ok(!found.some(x=>x.productId==='soda'));
 const unclear=receipt.receiptSuggestions("Lady's Choice Mayonnaise 80ml 48.00",items);
 assert.equal(unclear[0].canPrefill,false);
});
test('Owner review restored compact rows and still requires explicit Staff submission',()=>{
 const script=load('staff-estimate-approval.js'),css=load('catalog-workflow-v50.css');
 assert.ok(script.includes("className='staff-estimate-v50 staff-estimate-v59'"));
 assert.ok(script.includes('staff-estimate-row'));
 assert.ok(script.includes("eq('submission_action','explicit_staff_estimate')"));
 assert.ok(!script.includes("document.addEventListener('submit'"));
 assert.ok(script.includes("review_staff_estimate_group"));
 assert.ok(script.includes('matching Staff estimates · choose one'));
 assert.ok(css.includes('max-height:326px'));
 assert.ok(css.includes('object-fit:contain!important'));
 assert.ok(css.includes('overflow-x:hidden!important'));
});
test('Receipt OCR may only fill editable draft form, not write stock or a selling price',()=>{
 const app=load('app.js');
 assert.ok(app.includes("import {postedUnitEvidence,receiptSuggestions,receiptArithmeticHints,costComparison}"));
 assert.ok(app.includes("function receiptOcrSuggestions(receipt)"));
 assert.ok(app.includes("data-ocr-suggest"));
 assert.ok(app.includes("const form=document.querySelector('#addPurchaseItem')"));
 assert.ok(app.includes("form.addEventListener('jhb:packaging-infer'")); 
 assert.ok(app.includes("form.dispatchEvent(new CustomEvent('jhb:packaging-infer'"));
 assert.ok(app.includes("Receipt product matched.")&&app.includes("Check the original supplier receipt"));
 assert.ok(app.includes("db.rpc('post_purchase'"));
 assert.ok(!load('receipt-cost-assist.js').includes("db.from('purchase_items')"));
});
test('Approved prices use latest posted supplier receipt and responsive cards',()=>{
 const app=load('app.js'),css=load('receipt-pricing-v49.css');
 assert.ok(app.includes("function supplierUnitEvidence(product)"));
 assert.ok(app.includes("function supplierCostDetails(product)"));
 assert.ok(app.includes("peso(e.latest.unitCost)"));
 assert.ok(app.includes("function pricingMobileCard(p)"));
 assert.ok(app.includes("Latest supplier / piece"));
 assert.ok(app.includes("data-cost-receipt"));
 assert.ok(css.includes('@media(max-width:760px)'));
 assert.ok(css.includes('.pricing-mobile-card'));
});
test('V49 CSS loads last and PWA resources are refreshed',()=>{
 const index=load('index.html'),sw=load('sw.js');
 const version=index.match(/app-build" content="(\d+)"/)?.[1];
 assert.ok(Number(version)>=49);
 const appAsset=index.match(/app\.js\?v=(\d+)/)?.[1];
 assert.ok(appAsset,'the app entry must be versioned');
 assert.ok(sw.includes("'/app.js?v="+appAsset+"'"));
 assert.match(index,/staff-estimate-approval\.js\?v=\d+/);
 assert.ok(index.includes('staff-estimate-restored-v49.css?v=49'));
 assert.ok(index.includes('receipt-pricing-v49.css?v=49'));
 assert.ok(sw.includes('johairahs-shell-v'+version));
 assert.ok(sw.includes("'/receipt-cost-assist.js?v=49'"));
});

test('OCR extracts clear quantity x price arithmetic without inventing product identity',()=>{
 const hints=receipt.receiptArithmeticHints(
  '10 x #200.00\nB00 x ~193.00 3,860.00\n10.0 x 88.00 880.01\nTOTAL 3800.00');
 assert.equal(hints.length,2);
 assert.equal(hints[0].quantity,10);
 assert.equal(hints[0].unitPrice,200);
 assert.equal(hints[0].suggestedTotal,2000);
 assert.equal(hints[0].matchedProduct,false);
 assert.equal(hints[1].suggestedTotal,880);
});
test('real-world receipt drafts are flagged without pretending a supplier cost has been verified',()=>{
 const app=load('app.js'),css=load('receipt-pricing-v49.css');
 assert.ok(app.includes("state.purchases.some(p=>p.status==='draft')"));
 assert.ok(app.includes('data-review-receipts'));
 assert.ok(app.includes('data-ocr-math'));
 assert.ok(app.includes("if(product)product.value=''"));
 assert.ok(app.includes('product?.focus({preventScroll:true})'));
 assert.ok(css.includes('.pricing-draft-warning'));
 assert.ok(css.includes('.receipt-ai-arithmetic'));
});
