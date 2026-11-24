'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const source=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');

test('Two MILO sachet entries are consolidated without changing historical sales or approved price',()=>{
 const sql=source('supabase/v70_verified_milo_sachet24_merge.sql');
 assert.match(sql,/Nestlé MILO Powder Sachet 24g/);
 assert.match(sql,/4800361413480/);
 assert.match(sql,/merged_into=keep/);
 assert.match(sql,/selling_price<>13/);
 assert.match(sql,/EXISTS\(SELECT 1 FROM public\.sale_items/);
 assert.doesNotMatch(sql,/DELETE FROM public\.products/);
 assert.doesNotMatch(sql,/SET selling_price\s*=/);
});

test('Cigarettes are categorized without mistaking San Marino canned foods for tobacco',async()=>{
 const {CATEGORY_ORDER,suggestCategory}=await import('../catalog-tools.js');
 assert.ok(CATEGORY_ORDER.includes('Cigarettes & Tobacco'));
 for(const label of ['Fort Menthol','Platinum Gold','Platinum Red','Cannon menthol','Modern','San Marino Original'])
  assert.equal(suggestCategory({name:label,pack_size:'20s'}).category,'Cigarettes & Tobacco',label);
 assert.notEqual(suggestCategory({name:'San Marino Corned Tuna',pack_size:'150g'}).category,'Cigarettes & Tobacco');
 assert.equal(suggestCategory({name:'Nestlé MILO Powder Sachet 24g',pack_size:'24g'}).category,'Malt & Breakfast Drinks');
});

test('Missing image recovery rejects a different barcode or package and provides Google verification instead of scraping',async()=>{
 const {matchPhotoIdentity,googleImageVerificationUrl}=await import('../product-photo-recovery-v70.mjs');
 const product={name:'Nestlé MILO Powder Sachet 24g',barcode:'4800361413480',pack_size:'24g'};
 const candidate={product_name:'Nestlé MILO Powder Sachet 24g',code:'4800361413480',quantity:'24g'};
 assert.equal(matchPhotoIdentity(product,candidate)?.level,'barcode');
 assert.equal(matchPhotoIdentity(product,{...candidate,code:'4800361413497'}),null);
 assert.equal(matchPhotoIdentity(product,{...candidate,quantity:'48g'}),null);
 assert.match(googleImageVerificationUrl(product),/^https:\/\/www\.google\.com\/search\?tbm=isch&q=/);
});

test('Staff and Saved Scan photo recovery is bounded, may be manually verified and never creates an estimate on preview',()=>{
 const estimate=source('staff-estimate-approval.js'),scans=source('saved-barcode-scans.js'),finder=source('product-photo-recovery-v70.mjs');
 assert.match(estimate,/photoQueue=\[\]/);
 assert.match(estimate,/activePhotos<3/);
 assert.match(estimate,/resolveProductPhoto/);
 assert.match(estimate,/staff-estimate-google-photo/);
 assert.match(scans,/const approved = row =>/);
 assert.match(scans,/recoverSavedImage/);
 assert.match(scans,/hydrateSavedImages/);
 assert.match(scans,/googleImageVerificationUrl/);
 assert.match(finder,/whiteBackground/);
 assert.match(finder,/locallySavedPhoto/);
});

test('The obsolete Photo Library is removed and Smart Catalog reports unresolved photos truthfully',()=>{
 const app=source('app.js'),html=source('index.html'),sw=source('sw.js');
 assert.doesNotMatch(app,/Product photo library/);
 assert.doesNotMatch(app,/function openMediaDialog\(/);
 assert.doesNotMatch(html,/catalog-photo-studio-v33\.js/);
 assert.doesNotMatch(app,/Smart catalog checks completed/);
 assert.match(app,/photoImproved/);
 assert.match(app,/need better photos/);
 const version=html.match(/app-build" content="(\d+)"/)?.[1];
 assert.ok(Number(version)>=70);
 assert.ok(sw.includes('johairahs-shell-v'+version));
 assert.ok(sw.includes('/product-photo-recovery-v70.mjs'));
 assert.ok(sw.includes('/photo-recovery-v70.css?v=70'));
});

test('Image-quality proxy rejects redirects and only allows trusted hosts; old sources are not auto-replaced without exact match',()=>{
 const proxy=source('api/image-proxy.js'),quality=source('product-photo-quality-v68.mjs'),app=source('app.js');
 assert.match(proxy,/redirect:'manual'/);assert.match(proxy,/if\(!trustedProductPhoto\(url\)\)throw Error\('Untrusted photo redirect'\)/);assert.match(proxy,/hop<3/);
 assert.match(proxy,/Access-Control-Allow-Origin/);
 assert.match(quality,/api\/image-proxy\?url=/);
 assert.match(app,/approvedProductForPublicReference\(ref\)/);
 assert.match(app,/set_verified_catalog_photo_v65/);
});
