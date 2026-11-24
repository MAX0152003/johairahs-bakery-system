'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const read=p=>fs.readFileSync(path.resolve(__dirname,'..',p),'utf8');
const valid='4800086040879';
const ref={code:valid,source:'Open Food Facts',product_name:'Selecta Supreme Double Dutch',quantity:'750ml',brands:'Selecta',source_url:'https://world.openfoodfacts.org/product/'+valid};
const approved={id:'a',name:'Selecta Supreme Double Dutch Ice Cream',brand:'Selecta',pack_size:'750ml',barcode:null,active:true};
test('Unique exact-variant source copies missing barcode without changing detailed approved title',async()=>{
 const {uniqueCatalogFusion}=await import('../catalog-scan-fusion-v68.mjs');
 const hit=uniqueCatalogFusion({barcode:valid,hint:'Selecta Supreme Double Dutch 750ml'},[ref],[approved]);
 assert.equal(hit?.product.id,'a');assert.equal(hit?.barcode,valid);
});
test('Wrongly named scan, different package, other barcode, conflicting brand or ambiguous catalog must never auto-merge',async()=>{
 const {uniqueCatalogFusion}=await import('../catalog-scan-fusion-v68.mjs');
 const job={barcode:valid,hint:'Double Touch 750ml'};
 assert.equal(uniqueCatalogFusion(job,[{...ref,product_name:'Selecta Double Touch'}],[approved]),null);
 assert.equal(uniqueCatalogFusion(job,[{...ref,quantity:'1.25L'}],[approved]),null);
 assert.equal(uniqueCatalogFusion(job,[{...ref,code:'4800086043306'}],[approved]),null);
 assert.equal(uniqueCatalogFusion(job,[{...ref,brands:'Nestle'}],[approved]),null);
 assert.equal(uniqueCatalogFusion(job,[ref],[approved,{...approved,id:'duplicate'}]),null);
});
test('Manufacturer-verified Selecta reconciliation preserves inventory, price, and product ID',()=>{
 const sql=read('supabase/v68_selecta_verified_barcode_reconciliation.sql');
 assert.match(sql,/4800086040879/);
 assert.match(sql,/SELECTA|Selecta/);
 assert.match(sql,/selling_price <> 200/);
 assert.doesNotMatch(sql,/SET selling_price=/);
 assert.doesNotMatch(sql,/DELETE FROM public.products/);
 assert.match(sql,/catalog_enrichment_events/);
});
test('Background worker uses verified GTIN source, unique active catalog and protected RPC',()=>{
 const src=read('supabase/functions/barcode-recheck/index.ts');
 const sql=read('supabase/v68_verified_scan_to_catalog_rpc.sql');
 assert.match(src,/uniqueCatalogFusion/);
 assert.match(src,/apply_saved_scan_catalog_fusion_v68/);
 assert.match(src,/result.status==='reference'/);
 assert.match(sql,/valid_barcode_worker_token/);
 assert.match(sql,/REVOKE ALL ON FUNCTION public.apply_saved_scan_catalog_fusion_v68/);
 assert.match(sql,/GRANT EXECUTE ON FUNCTION public.apply_saved_scan_catalog_fusion_v68/);
});
test('Offline public searches preserve date/source and cap retained price data',async()=>{
 const {offlinePublicResults,rememberPublicResults}=await import('../offline-evidence-v68.mjs');
 const store=new Map();
 const previous=global.localStorage;
 global.localStorage={getItem:key=>store.get(key)||null,setItem:(key,val)=>store.set(key,val)};
 try{
  const user='11111111-2222-3333-4444-555555555555';
  assert.equal(rememberPublicResults('Selecta Supreme Double Dutch 750ml',user,{
   products:[{code:valid,product_name:'Selecta Supreme Double Dutch Ice Cream',brands:'Selecta',
   quantity:'750ml',source:'Iloilo Supermart',public_price:{price:180,currency:'PHP',kind:'retailer',source_url:'https://store.iloilosupermart.com/product/selecta-double-dutch/',retrieved_at:'2026-11-22T00:00:00Z'}}]}),true);
  const found=offlinePublicResults('Selecta Double Dutch',user);
  assert.equal(found.products.length,1);
  assert.equal(found.products[0].public_price.price,180);
  assert.equal(found.products[0].offline_reference,true);
  assert.equal(offlinePublicResults('Selecta Double Dutch','22222222-2222-3333-4444-555555555555').products.length,0);
 }finally{global.localStorage=previous}
});
test('White-background photo selector preserves original if CORS or matching is uncertain',async()=>{
 const {photoQualityScore,assessProductImage}=await import('../product-photo-quality-v68.mjs');
 const clean=photoQualityScore({width:550,height:550,whiteBackground:true,whiteness:.9},'Iloilo Supermart');
 const busy=photoQualityScore({width:1000,height:1000,whiteBackground:false,whiteness:.2},'Iloilo Supermart');
 assert.ok(clean>busy);
 assert.equal(await assessProductImage('not-a-link'),null);
 const source=read('app.js');
 assert.match(source,/approvedFactsImage/);
 assert.match(source,/auditStoredFactsPhotoQuality/);
 assert.match(source,/photoQualityScore/);
});
test('Offline catalog login boot does not show login until local session checked',()=>{
 const app=read('app.js'),sw=read('sw.js');
 assert.match(app,/if\(session\?\.user\)fromCache=await restoreOfflineCache\(session\)/);
 assert.match(app,/if\(fromCache\)render\(\)/);
 assert.match(app,/precacheProductImages/);
 assert.match(sw,/JHB_CACHE_CATALOG_IMAGES_V68/);
 assert.match(sw,/PRODUCT_PHOTOS/);
 assert.match(sw,/req\.destination==='image'/);
});
