'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
test('Public search permits community reference images while catalog enrichment retains separate gates',()=>{
 const core=require('../lib/public-product-match.js');
 const facts='https://images.openfoodfacts.org/images/products/12345.jpg';
 const retailer='https://store.iloilosupermart.com/wp-content/uploads/2026/zonrox.webp';
 assert.equal(core.publicImageUrl(facts),facts);assert.equal(core.publicImageUrl('https://images.openfoodfacts.org/private/123.jpg'),'');
 assert.equal(core.publicImageUrl(retailer),retailer);
 const publicSearch=read('api/public-search.js');
 assert.ok(publicSearch.includes("image_url:''"));
 assert.ok(publicSearch.includes("const retailerPhotoPreference="));
});
test('Enrichment accepts only 3 retailer hosts; legacy community images can be replaced, never newly chosen',async()=>{
 const {safeCatalogImage,isDeprecatedCatalogImage}=await import('../supabase/functions/_shared/catalog-photo-quality.mjs');
 const old='https://images.openfoodfacts.org/images/products/123/front.jpg';
 const m='https://ddmmw-assets.s3.ap-southeast-1.amazonaws.com/products/20/10011524.png';
 const e='https://static.wixstatic.com/media/zonrox.jpg';
 const i='https://store.iloilosupermart.com/wp-content/uploads/zonrox.png';
 assert.equal(safeCatalogImage(old),'');
 assert.equal(safeCatalogImage(old,{current:true}),old);
 assert.equal(isDeprecatedCatalogImage(old),true);
 assert.equal(safeCatalogImage(m),m);
 assert.equal(safeCatalogImage(e),e);
 assert.equal(safeCatalogImage(i),i);
 assert.equal(safeCatalogImage('https://www.daily.com.ph/images/com_hikashop/upload/photo.jpg'),'');
 assert.equal(safeCatalogImage('https://static.wixstatic.com/home/photo.jpg'),'');
});
test('Buyer and supplier details remain unchanged by retailer photo improvements',()=>{
 const source=read('supabase/functions/_shared/catalog-enrichment.mjs');
 const app=read('app.js');
 assert.match(source,/betterCatalogPhoto/);
 assert.match(source,/isDeprecatedCatalogImage/);
 assert.match(source,/product_photos/);
 assert.match(source,/catalog_photo_changes_v65/);
 assert.match(source,/set\('image_url', photo\.url\)/);
 assert.doesNotMatch(source,/set\('selling_price'/);
 assert.match(app,/displayCatalogPhotoUrl\(p\?\.image_url\)/);
 assert.match(app,/photoNeedsRetailer/);
 assert.match(app,/deprecatedFactsPhoto/);
 assert.match(app,/displayCatalogPhotoUrl\(product\.image_url\)/);
 assert.match(app,/improveApprovedRetailPhoto/);
});
test('Owner-uploaded and existing photos remain visible while the catalog flags legacy sources for improvement',()=>{
 const app=read('app.js'),approval=read('staff-estimate-approval.js');
 assert.match(app,/const displayCatalogPhotoUrl = value => safeReferenceUrl\(value\)/);assert.match(app,/const photoNeedsRetailer = product => !product\?\.image_url \|\| \(!photoJournal.get/);assert.match(app,/deprecatedFactsPhoto\(product.image_url\)/);
 assert.match(app,/resolveImageLink\(imageUrl\)/);
 assert.match(app,/function discoveryPhoto[\s\S]*displayCatalogPhotoUrl/);
 assert.match(approval,/trustedStaffPhoto/);
});

test('Photo source filtering is active on camera, staff drafts and auto-filled photos',()=>{
 const app=read('app.js'),draft=read('staff-product-drafts.js'),assist=read('product-assist.js'),auto=read('automatic-public-images.js');
 assert.match(app,/safeRetailProductImage\(p\?\.image_url\|\|p\?\.image_front_small_url\)/);
 assert.match(draft,/safeRetailProductImage\(matched\?\.image_url/);
 assert.match(assist,/safeRetailProductImage\(details\.image_url\)/);
 assert.match(auto,/iloilosupermart\.com/);
 assert.match(auto,/wixstatic\.com/);
});
test('PWA cache is bumped so existing mobile apps use new photo restrictions',()=>{
 const html=read('index.html'),sw=read('sw.js'),app=read('app.js');
 const version=Number(html.match(/app-build" content="(\d+)"/)?.[1]);
 assert.ok(version>=66);
 assert.ok(sw.includes('johairahs-shell-v'+version));
 assert.ok(html.includes('/app.js?v='+version));
 assert.ok(sw.includes('/app.js?v='+version));
 const proposal=app.match(/staff-product-drafts\.js\?v=\d+/)?.[0];assert.ok(proposal);assert.ok(sw.includes('/'+proposal));
});
