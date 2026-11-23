'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const read=file=>fs.readFileSync(path.join(__dirname,'..',file),'utf8');
const load=()=>import('../catalog-identity-v65.mjs');
test('Approved estimate disappears by exact name and verified pack when catalog barcode is missing',async()=>{
 const {approvedCatalogMatch}=await load();
 const products=[{id:'a',name:'Gatorade (500ml)',brand:'Gatorade',pack_size:'500ml',active:true,barcode:''}];
 assert.equal(approvedCatalogMatch({product_name:'GATORADE 500 ml',pack_size:'500ml',brand:'Gatorade'},products)?.id,'a');
 assert.equal(approvedCatalogMatch({product_name:'Gatorade 500ml',pack_size:'1L',brand:'Gatorade'},products),null);
});
test('Saved scan candidate clears only when its barcode matches the scanned code and a unique approved identity exists',async()=>{
 const {approvedScanMatch}=await load();
 const products=[{id:'a',name:'Kopiko Brown 27g',brand:'Kopiko',pack_size:'27g',active:true,barcode:''}];
 const good={barcode:'5449000000996',status:'reference',
  candidates:[{code:'5449000000996',product_name:'Kopiko Brown 27g',brands:'Kopiko',quantity:'27g'}]};
 assert.equal(approvedScanMatch(good,products)?.id,'a');
 assert.equal(approvedScanMatch({...good,candidates:[{...good.candidates[0],code:'5449000001000'}]},products),null);
 assert.equal(approvedScanMatch({...good,candidates:[{...good.candidates[0],quantity:'500g'}]},products),null);
});
test('Catalog audit flags same-variant barcode conflicts but keeps different sizes separate',async()=>{
 const {duplicateAudit}=await import('../smart-operations-v62.mjs');
 const first={id:'one',name:'Smart Green Dishwashing paste',pack_size:'400g',brand:'Smart',barcode:'4800045310272',unit:'pcs',selling_price:30};
 const second={...first,id:'two',barcode:'4800045310241'};
 assert.equal(duplicateAudit([first,second]).length,1);
 assert.equal(duplicateAudit([first,second])[0].barcodeConflict,true);
 assert.equal(duplicateAudit([first,second])[0].needReview,true);
 assert.equal(duplicateAudit([first,{...second,pack_size:'200g'}]).length,0);
});
test('Grocery search has rice-specific fallback without opening unrestricted web crawls',()=>{
 const source=read('api/public-search.js'),retailer=read('lib/retailer-sources.js');
 assert.match(source,/iloiloCategoryPaths/);
 assert.match(source,/rice-grains\/rice-rice-grains/);
 assert.match(source,/deadline\(iloiloSearch\(lookup\),11500/);
 assert.match(retailer,/categories\/rice-77/);
 assert.match(retailer,/slice\(0,8\)/);
});
test('V65 Owner tools include reviewable expiry lots, photo compare, history and device-safe filters',()=>{
 const app=read('app.js'),html=read('index.html'),sw=read('sw.js'),css=read('ui-refinement-v65.css');
 assert.match(app,/Expiry monitoring/);
 assert.match(app,/product_expiry_batches_v65/);
 assert.match(app,/set_verified_catalog_photo_v65/);
 assert.match(app,/undo_catalog_photo_change_v65/);
 assert.match(app,/data-smart-filter/);
 assert.match(app,/data-compare-approved-photo/);
 assert.match(css,/\.smart-expiry-form/);
 assert.match(css,/\.catalog-photo-compare-dialog/);
 const build=html.match(/app-build" content="(\d+)"/)?.[1];
 assert.ok(Number(build)>=65);
 for(const asset of ['/catalog-identity-v65.mjs','/ui-refinement-v65.css?v=65','/app.js?v='+build])
  assert.ok(sw.includes(asset),'Missing offline asset '+asset);
});
test('Migration protects expiry and photo records under Owner RLS without changing approved prices',()=>{
 const one=read('supabase/v65_expiry_and_catalog_work_queue.sql');
 const two=read('supabase/v65b_catalog_photo_audit_undo.sql');
 assert.match(one,/ENABLE ROW LEVEL SECURITY/);
 assert.match(one,/app_private\.is_team_member/);
 assert.match(one,/reconcile_approved_work_items_v65/);
 assert.match(two,/set_verified_catalog_photo_v65/);
 assert.match(two,/app_private\.is_owner/);
 assert.match(two,/undo_catalog_photo_change_v65/);
 assert.doesNotMatch(one+two,/SET selling_price\s*=/);
 assert.doesNotMatch(one+two,/DELETE FROM public\.products/);
});
