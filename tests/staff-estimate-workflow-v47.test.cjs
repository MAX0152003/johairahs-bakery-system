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
test('Owner estimate queue excludes legacy preview-generated submissions',()=>{
 const legacy=source('staff-estimate-approval.js');
 assert.ok(legacy.includes(".eq('submission_action','explicit_staff_estimate')"));
 assert.ok(legacy.includes("groupsOf(data||[])"));
 assert.ok(legacy.includes('staff-estimate-group'));
 assert.ok(legacy.includes('staff-estimate-group-actions'));
 assert.ok(legacy.includes('staffEstimatePick'));
 assert.ok(legacy.includes('Best documented'));
 assert.ok(legacy.includes("review_staff_estimate_group"));
 assert.ok(legacy.includes("review_staff_price_estimate"));
 assert.ok(legacy.includes('duplicates_closed'));
});
test('Owner must choose one candidate and approve an Owner-confirmed price',()=>{
 const script=source('staff-estimate-approval.js');
 assert.ok(script.includes('const picked=()=>items.find('));
 assert.ok(script.includes("approve.addEventListener('click'"));
 assert.ok(script.includes("const input=prompt('Confirm the Owner selling price"));
 assert.ok(script.includes('if(input===null)return'));
 assert.ok(script.includes("if(!confirm('Approve this selected product"));
 assert.ok(script.includes("if(!Number.isFinite(price)||price<=0||price>200000)"));
 assert.ok(script.includes("if(Boolean(ac)!==Boolean(bc))return false"));
 assert.ok(script.includes("!group.every(existing=>sameProduct(existing,item))"));
});
test('Staff estimates are separate from Product Review list without deleting audit rows',()=>{
 const app=source('app.js');
 assert.ok(app.includes('staffEstimateRecords:[]'));
 assert.ok(app.includes('function visibleProductReviews()'));
 assert.ok(app.includes('function sameEstimateProduct('));
 assert.ok(app.includes('state.staffEstimateRecords||[]'));
 assert.ok(app.includes("const visible=visibleProductReviews()"));
 assert.ok(app.includes("const filtered=visible.filter("));
 assert.ok(app.includes('Public searches no longer create review drafts automatically.'));
 assert.ok(!app.includes("db.rpc('save_discovered_products'"));
});
test('V47 release assets and PWA cache match',()=>{
 const html=source('index.html'),sw=source('sw.js');
 assert.ok(html.includes('app-build" content="47"'));
 assert.ok(html.includes('/app.js?v=47'));
 assert.ok(html.includes('/staff-estimate-approval.js?v=47'));
 assert.ok(html.includes('/staff-estimate-review-v47.css?v=47'));
 assert.ok(sw.includes('johairahs-shell-v47'));
 assert.ok(sw.includes("'/app.js?v=47'"));
 assert.ok(sw.includes("'/staff-estimate-approval.js?v=47'"));
 assert.ok(sw.includes("'/staff-estimate-review-v47.css?v=47'"));
});
test('V47 UI uses accessible grouped comparison and no accidental search cards',()=>{
 const css=source('staff-estimate-review-v47.css');
 assert.ok(css.includes('.staff-estimate-group'));
 assert.ok(css.includes('.staff-estimate-option:has(input:checked)'));
 assert.ok(css.includes('@media(max-width:520px)'));
 assert.ok(css.includes('object-fit:contain'));
 const app=source('app.js');
 assert.ok(app.includes("state.externalResults=data.products.slice(0,36)"));
 assert.ok(app.includes('Search more product listings'));
});

test('duplicate review groups use the same barcode and do not combine different pack variants',()=>{
 const script=source('staff-estimate-approval.js');
 const start=script.indexOf(' const safeUrl='),end=script.indexOf(' let busy=',start);
 assert.ok(start>0&&end>start);
 const groupsOf=new Function('URL',script.slice(start,end)+'\nreturn groupsOf;')(require('node:url').URL);
 const row=(id,code,pack,amount,photo='',sourceUrl='')=>({
  id,barcode:code,pack_size:pack,product_name:'Sprite Lemon Lime',brand:'Sprite',estimated_price:amount,
  image_url:photo,source_url:sourceUrl,status:'pending',created_at:'2026-11-22T08:00:00Z'
 });
 const groups=groupsOf([
  row('A','5449000000996','330ml',17,'https://example.com/photo.png','https://example.com/product'),
  row('B','5449000000996','330ml',12),
  row('C','5449000054227','500ml',22),
  row('D','','330ml',15),
  row('E','9999999999999','330ml',16)
 ]);
 assert.equal(groups.length,4);
 const double=groups.find(group=>group.length===2);
 assert.ok(double);
 assert.deepEqual(double.map(x=>x.id),['A','B']);
 assert.ok(groups.filter(group=>group.length===1).every(group=>['C','D','E'].includes(group[0].id)));
});
