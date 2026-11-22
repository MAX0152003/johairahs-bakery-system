'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const read=name=>fs.readFileSync(path.resolve(__dirname,'..',name),'utf8');

test('Scheduled catalog worker avoids CPU-heavy embedded AI and keeps both verification queues',()=>{
 const worker=read('supabase/functions/barcode-recheck/index.ts');
 assert.doesNotMatch(worker,/new\s+Supabase\.ai\.Session/);
 assert.doesNotMatch(worker,/createCatalogClassifier\(embed\)/);
 assert.match(worker,/maintainCatalog\(db, token\)/);
 assert.match(worker,/recheckBarcode\(job, \{\}\)/);
 assert.match(worker,/finish_catalog_maintenance/);
});
test('An exact barcode may correct an incorrect Owner-entered brand using verified manufacturer metadata',async()=>{
 const {matchVerifiedCatalogMetadata}=await import('../supabase/functions/_shared/catalog-enrichment.mjs');
 const product={name:'milo 24g',brand:'Incorrect Brand',barcode:'4800361413480',pack_size:'24g'};
 const verified={source:'Nestlé MILO',source_url:'https://www.milo.com.ph/powder-sachet-24g',
  code:'4800361413480',product_name:'Nestlé MILO Powder Sachet 24g',
  brands:'Nestlé MILO',quantity:'24g'};
 assert.equal(matchVerifiedCatalogMetadata(product,verified)?.brand,'Nestlé MILO');
 assert.equal(matchVerifiedCatalogMetadata(product,{...verified,code:'4800361413481'}),null);
 assert.equal(matchVerifiedCatalogMetadata(product,{...verified,quantity:'48g'}),null);
});
test('Evidence links can be backfilled even when product identity is otherwise filled',()=>{
 const src=read('supabase/functions/_shared/catalog-enrichment.mjs');
 assert.match(src,/!clean\(p\.metadata_source_url\)/);
 assert.match(src,/!clean\(p\.image_source_url\)/);
 assert.match(src,/if \(Object\.keys\(changes\)\.length \|\| !clean\(p\.metadata_source_url\)\)/);
 assert.match(src,/catalog_enrichment_events/);
 assert.doesNotMatch(src,/set\('selling_price'/);
});
test('Chocolate Crispy is ice cream, not candy; unrelated chocolate remains candy',async()=>{
 const {suggestCategory}=await import('../catalog-tools.js');
 assert.equal(suggestCategory({name:'Aice Chocolate Crispy Stick 60g'}).category,'Ice Cream');
 assert.equal(suggestCategory({name:'Cadbury Dairy Milk Chocolate Bar 45g'}).category,'Candies & Chocolates');
});

test('Curated verified identity memory corrects names and brands on an exact GTIN, not a different flavor or pack',async()=>{
 const {verifiedIdentityFor}=await import('../verified-catalog-identity-v74.mjs');
 const p={name:'itnok',brand:'Unknown Brand',barcode:'4807770270116',pack_size:'50g'};
 const match=verifiedIdentityFor(p);
 assert.equal(match?.brand,'Lucky Me!');
 assert.equal(match?.name,'Lucky Me! Itnok Chicken with Egg Instant Mami 50g');
 assert.equal(verifiedIdentityFor({...p,pack_size:'100g'}),null);
 assert.equal(verifiedIdentityFor({...p,barcode:'4807770270115'}),null);
 const source=read('supabase/functions/_shared/catalog-enrichment.mjs');
 assert.match(source,/verifiedIdentityFor\(p\)/);
 assert.match(source,/Verified GTIN reference library/);
 assert.match(source,/set\('aliases',aliases\)/);
 assert.match(source,/!p\.category_manual/);
});

test('Official Aice photo is accepted only from manufacturer asset path and exact product identity',async()=>{
 const {safeCatalogImage}=await import('../supabase/functions/_shared/catalog-photo-quality.mjs');
 const {verifiedIdentityFor}=await import('../verified-catalog-identity-v74.mjs');
 const product={name:'Aice Chocolate Crispy',brand:'Aice',barcode:'8885013130058',pack_size:'60g'};
 const approved=verifiedIdentityFor(product);
 assert.match(approved?.image_url||'',/^https:\/\/aice\.co\.id\/cfind\/convert\/webp\/thumb\/images\//);
 assert.equal(safeCatalogImage(approved.image_url),approved.image_url);
 assert.equal(safeCatalogImage('https://aice.co.id/random/unrelated-product.webp'),'');
 assert.equal(verifiedIdentityFor({...product,pack_size:'100g'}),null);
 const enrichment=read('supabase/functions/_shared/catalog-enrichment.mjs');
 assert.match(enrichment,/const manufacturerPhoto = mayUpdatePhoto \? verifiedIdentityFor\(p\) : null/);
 assert.match(enrichment,/inspectCatalogImage\(manufacturerPhoto\.image_url,fetcher\)/);
 assert.match(enrichment,/Object\.hasOwn\(next,'image_url'\)/);
});
