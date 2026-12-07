'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const read=x=>fs.readFileSync(path.resolve(__dirname,'..',x),'utf8');
test('Related short product names with identical sellable size are flagged for review, not merged',async()=>{
 const {duplicateIdentity}=await import('../catalog-identity-v65.mjs');
 const a={name:'milo 24g',brand:'Nestlé',pack_size:'24g',barcode:'4800361413480'};
 const b={name:'Milo Sachet (24g)',brand:'Milo',pack_size:'24g'};
 const hit=duplicateIdentity(a,b);
 assert.equal(hit?.confidence,'related label · same pack');
 assert.equal(hit?.canMerge,false);
 assert.equal(duplicateIdentity(a,{...b,pack_size:'48g'}),null);
 assert.equal(duplicateIdentity(a,{...b,name:'Milo Choco Vanilla Sachet 24g'}),null);
});
test('Approved scan references are excluded and no prior Photo Library is rendered',()=>{
 const scans=read('saved-barcode-scans.js'),app=read('app.js');
 assert.match(scans,/const approved = row => row\?\.status==='catalog'\|\|isApprovedBarcode\(row\?\.barcode\)/);assert.match(scans,/approvedScanMatch\(\{barcode:candidate\?\.code,candidates:\[candidate\]\},catalogProducts\(\)\)/);
 assert.ok(scans.includes('function hydrateSavedImages()'));
 assert.ok(scans.includes('resolveProductPhoto('));
 assert.ok(scans.includes('googleImageVerificationUrl('));
 assert.doesNotMatch(app,/APPROVED PHOTO LIBRARY|Product photo library/);
 assert.ok(app.includes('resolveProductPhoto('));
 assert.ok(app.includes('locallySavedPhoto('));
 assert.ok(app.includes('need better photos'));
 assert.ok(app.includes('Owner prices unchanged'));
});
test('Staff Estimates automatically recover image or offer Google image verification',()=>{
 const approval=read('staff-estimate-approval.js');
 assert.match(approval,/photoFinder\.resolveProductPhoto/);
 assert.match(approval,/photoFinder\.googleImageVerificationUrl/);
 assert.match(approval,/queuePhotoTask/);
 assert.match(approval,/photoObserver/);
 assert.match(approval,/set_verified_estimate_photo_v72/);
 assert.doesNotMatch(approval,/\.update\(\{image_url:url\}\)/);
});
test('V72 PWA updates scripts and retains trusted images offline',()=>{
 const html=read('index.html'),sw=read('sw.js');
 const version=Number(html.match(/app-build" content="(\d+)"/)?.[1]);
 assert.ok(version>=72);
 assert.ok(html.includes('app.js?v='+version));
 assert.ok(sw.includes('johairahs-shell-v'+version));
 assert.ok(sw.includes('app.js?v='+version));
 assert.match(sw,/product-photo-recovery-v70\.mjs/);
 assert.match(sw,/PRODUCT_PHOTOS/);
});
test('Owner-only Staff Estimate photo persistence does not change prices or review status',()=>{
 const sql=read('supabase/v72_staff_estimate_verified_photo_rpc.sql');
 assert.match(sql,/app_private\.is_owner/);
 assert.match(sql,/status<>'pending'/);
 assert.match(sql,/existing Staff photo protected/i);
 assert.match(sql,/staff_estimate_photo_audit_v72/);
 assert.doesNotMatch(sql,/UPDATE public\.staff_price_estimates SET (?:status|owner_draft_price|estimated_price)=/);
});
test('Smoking category and non-smoking San Marino canned products stay distinct',async()=>{
 const {categoryOf,CATEGORY_ORDER}=await import('../catalog-tools.js');
 assert.ok(CATEGORY_ORDER.includes('Cigarettes & Tobacco'));
 assert.equal(categoryOf({name:'San Marino Original',pack_size:'20s',category:'General'}),'Cigarettes & Tobacco');
 assert.equal(categoryOf({name:'Platinum Gold',pack_size:'20s',category:'General'}),'Cigarettes & Tobacco');
 assert.equal(categoryOf({name:'San Marino Corned Tuna',pack_size:'180g'}),'Canned Goods');
 assert.equal(categoryOf({name:'MILO Powder Sachet 24g'}),'Malt & Breakfast Drinks');
});
