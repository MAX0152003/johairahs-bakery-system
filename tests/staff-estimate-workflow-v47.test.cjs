'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const source=file=>fs.readFileSync(path.join(__dirname,'..',file),'utf8');

test('Apply in reference popup no longer submits Staff estimates',()=>{
 const legacy=source('staff-estimate-approval.js');
 const app=source('app.js');
 assert.ok(!legacy.includes("document.addEventListener('submit'"));
 assert.ok(!legacy.includes("form?.id!=='estimateReference'"));
 assert.ok(!legacy.includes("db.from('staff_price_estimates').insert"));
 assert.ok(app.includes("function bindEstimateForm("));
 assert.ok(app.includes("state.staffEstimate=Math.round(amount*100)/100"));
});
test('only explicit Add estimate and final Staff form submission write records',()=>{
 const app=source('app.js'),proposal=source('staff-product-drafts.js');
 assert.ok(app.includes('＋ Add estimate</button>'));
 assert.ok(app.includes("staff_estimate:state.staffEstimate"));
 assert.ok(proposal.includes("submission_action:'explicit_staff_estimate'"));
 assert.ok(proposal.includes("db.from('staff_price_estimates').insert(record)"));
 assert.ok(proposal.includes("form.onsubmit=async event=>"));
 assert.ok(!app.includes("db.rpc('save_discovered_products'"));
 assert.ok(!app.includes("selectReviewCandidates(state.externalResults"));
});
test('Owner review queue only shows explicitly submitted pending estimates',()=>{
 const script=source('staff-estimate-approval.js');
 assert.ok(script.includes(".eq('submission_action','explicit_staff_estimate')"));
 assert.ok(script.includes('groupEstimates(withoutDuplicates)')||script.includes('groupEstimates((estimates.data'));
 assert.ok(script.includes('staff-estimate-row'));
 assert.ok(script.includes('staff-estimate-actions'));
 assert.ok(script.includes("quality(b)-quality(a)"));
 assert.ok(script.includes('review_staff_estimate_group'));
 assert.ok(script.includes('review_staff_price_estimate'));
 assert.ok(script.includes('resolve_existing_staff_estimates'));
});
test('Owner opens a card, edits a draft and confirms an Owner price instead of a prompt',()=>{
 const script=source('staff-estimate-approval.js');
 assert.ok(script.includes('staff-estimate-expand'));
 assert.ok(script.includes('staff-estimate-edit-form'));
 assert.ok(script.includes("db.rpc('edit_pending_staff_estimate'"));
 assert.ok(script.includes('approve.onclick='));
 assert.ok(script.includes("if(!confirm('Approve '"));
 assert.ok(script.includes('if(!Number.isFinite(price)||price<=0||price>200000'));
 assert.ok(script.includes("if(x||y)return Boolean(x&&y&&compare.sameBarcode(x,y))"));
 assert.ok(script.includes("!group.every(x=>sameProduct(x,other))"));
 assert.ok(!script.includes("const raw=prompt('Owner-approved selling price"));
});
test('Staff estimates are separate from Product Review list without deleting audit rows',()=>{
 const app=source('app.js');
 assert.ok(app.includes('staffEstimateRecords:[]'));
 assert.ok(app.includes('function visibleProductReviews()'));
 assert.ok(app.includes('function sameEstimateProduct('));
 assert.ok(app.includes('state.staffEstimateRecords||[]'));
 assert.ok(app.includes("const visible=visibleProductReviews()"));
 assert.ok(app.includes("const filtered=visible.filter("));
 assert.ok(app.includes('Nothing in this review tab.'));
 assert.ok(!app.includes("db.rpc('save_discovered_products'"));
});
test('V47 release assets and PWA cache match',()=>{
 const html=source('index.html'),sw=source('sw.js');
 const version=html.match(/app-build" content="(\d+)"/)?.[1];
 assert.ok(Number(version)>=47);
 const appVersion=html.match(/\/app\.js\?v=(\d+)/)?.[1];
 assert.ok(appVersion,'the app entry must be versioned');
 assert.ok(sw.includes("'/app.js?v="+appVersion+"'"));
 const estimateAsset=html.match(/\/staff-estimate-approval\.js\?v=\d+/)?.[0];
 assert.ok(estimateAsset);
 assert.ok(html.includes('/catalog-workflow-v50.css?v=50'));
 assert.ok(sw.includes('johairahs-shell-v'+version));
 assert.ok(sw.includes("'"+html.match(/src="(\/app\.js\?v=\d+)"/)[1]+"'"));
 assert.ok(sw.includes("'"+estimateAsset+"'"));
 assert.ok(sw.includes("'/catalog-workflow-v50.css?v=50'"));
});
test('V47 UI uses accessible grouped comparison and no accidental search cards',()=>{
 const css=source('staff-estimate-review-v47.css');
 assert.ok(css.includes('.staff-estimate-group'));
 assert.ok(css.includes('.staff-estimate-option:has(input:checked)'));
 assert.ok(css.includes('@media(max-width:520px)'));
 assert.ok(css.includes('object-fit:contain'));
 const app=source('app.js');
 assert.ok(app.includes("state.externalResults=data.products.slice(0,36)"));
 assert.ok(app.includes('displayReadyPublicReference'));
 assert.ok(!app.includes('Search more product listings'));
});

test('duplicate estimates group only matching barcode variants',async()=>{
 const {sameBarcode}=await import('../staff-estimate-evidence-v59.js');
 assert.equal(sameBarcode('5449000000996','5449000000996'),true);
 assert.equal(sameBarcode('5449000000996','5449000054227'),false);
 const script=source('staff-estimate-approval.js');
 assert.ok(script.includes('if(x||y)return Boolean(x&&y&&compare.sameBarcode(x,y))'));
 assert.ok(script.includes('normalized(a.pack_size)===normalized(b.pack_size)'));
 assert.ok(script.includes('normalized(a.brand)===normalized(b.brand)'));
});
