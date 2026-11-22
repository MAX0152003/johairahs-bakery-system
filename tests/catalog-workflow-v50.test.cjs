'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const file=name=>fs.readFileSync(path.resolve(__dirname,'..',name),'utf8');
test('Owner estimates are short rows with one scrollable list and price confirmation',()=>{
 const q=file('staff-estimate-approval.js'),css=file('catalog-workflow-v50.css');
 assert.match(q,/staff-estimate-row/);
 assert.match(q,/resolve_existing_staff_estimates/);
 assert.match(q,/submission_action','explicit_staff_estimate/);
 assert.match(q,/review_staff_estimate_group/);
 assert.match(q,/staff-estimate-expand/);
 assert.match(q,/name="owner_price"/);
 assert.match(css,/max-height:326px/);
 assert.match(css,/object-fit:contain/);
});
test('Existing catalog matches are excluded and their audit history is kept',()=>{
 const q=file('staff-estimate-approval.js'),sql=file('supabase/v50_merge_exact_catalog_duplicates.sql');
 assert.match(q,/groupEstimates\(\(estimates\.data/);
 assert.match(q,/existingCatalogProduct/);
 assert.match(sql,/status='merged'/);
 assert.match(sql,/catalog_product_id=matches.product_id/);
 assert.match(sql,/Active Owner access required/);
 assert.match(sql,/GRANT EXECUTE.*authenticated/);
});
test('Staff duplicate submission is stopped before photo upload and owner can edit existing catalog details',()=>{
 const s=file('staff-product-drafts.js'),a=file('app.js');
 assert.match(s,/if\(refreshDuplicate\(\)\)/);
 assert.ok(s.indexOf('if(refreshDuplicate()){status.textContent')<s.indexOf('submitting=true;stopLookup()'));
 assert.match(s,/View catalog product/);
 assert.match(a,/data-editproduct=/);
 assert.match(a,/function openEditProductDialog/);
});
test('V50 assets and cache versions are aligned',()=>{
 const h=file('index.html'),sw=file('sw.js');
 const version=h.match(/app-build" content="(\d+)"/)?.[1];
 assert.ok(Number(version)>=50);
 const estimateAsset=h.match(/\/staff-estimate-approval\.js\?v=\d+/)?.[0];
 assert.ok(estimateAsset);
 for(const asset of ['/app.js?v='+version,estimateAsset,'/catalog-workflow-v50.css?v=50']){
  assert.ok(h.includes(asset),asset+' absent in HTML');
  assert.ok(sw.includes(asset),asset+' absent in service worker');
 }
 assert.ok(sw.includes('johairahs-shell-v'+version));
});
