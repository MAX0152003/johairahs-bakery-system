'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const read=p=>fs.readFileSync(path.resolve(__dirname,'..',p),'utf8');

test('Powdered juices, tea, water, energy and other categories classify separately',async()=>{
 const {CATEGORY_ORDER,categoryOf,groupCatalog}=await import('../catalog-tools.js');
 for(const category of ['Powdered Juice & Tea','Bottled Water','Energy & Sports Drinks',
   'Malt & Breakfast Drinks','Biscuits & Cookies','Candies & Chocolates','Baby Care','Household Essentials']){
  assert.ok(CATEGORY_ORDER.includes(category),'Missing '+category);
 }
 assert.equal(categoryOf({name:'Tang Orange Powder 25g'}),'Powdered Juice & Tea');
 assert.equal(categoryOf({name:'Nestea Lemon Iced Tea Sachet 25g'}),'Powdered Juice & Tea');
 assert.equal(categoryOf({name:'Eight O Clock Instant Tea'}),'Powdered Juice & Tea');
 assert.equal(categoryOf({name:'Red Bull Energy 250ml'}),'Energy & Sports Drinks');
 assert.equal(categoryOf({name:'Pocari Sweat 500ml'}),'Energy & Sports Drinks');
 assert.equal(categoryOf({name:'Wilkins Drinking Water 500ml'}),'Bottled Water');
 assert.equal(categoryOf({name:'Milo Sachet 24g'}),'Malt & Breakfast Drinks');
 assert.equal(categoryOf({name:'SkyFlakes Crackers 25g'}),'Biscuits & Cookies');
 assert.equal(categoryOf({name:'Mentos Candy 20g'}),'Candies & Chocolates');
 assert.equal(categoryOf({name:'Huggies Baby Diapers 10pcs'}),'Baby Care');
 assert.equal(categoryOf({name:'Eveready Battery 2pcs'}),'Household Essentials');
 assert.equal(categoryOf({name:'Kopiko Coffee Candy 20g'}),'Candies & Chocolates');
 assert.equal(categoryOf({name:'Coca-Cola 330ml'}),'Drinks');
 assert.equal(categoryOf({name:'Tang Orange',category:'Drinks',category_manual:true}),'Drinks');
 const sorted=groupCatalog([
 {sku:'1',name:'Nestea Iced Tea 25g',active:true,category:'Other'},
 {sku:'2',name:'Tang Orange 25g',active:true,category:'Other'}
 ]);
 assert.equal(sorted[0].category,'Powdered Juice & Tea');
 assert.deepEqual(sorted[0].products.map(p=>p.name),['Nestea Iced Tea 25g','Tang Orange 25g']);
});
test('Curated directory auto-fills only evident brand and pack without inventing product identities',async()=>{
 const {inferredCatalogPatch,packFromProductName,curatedBrandCandidate,needsCatalogAudit}
  =await import('../catalog-smart-v61.mjs');
 const refs=[
  {brand:'Lucky Me!',product_line:''},{brand:'Coca-Cola',product_line:''},
  {brand:'Milo',product_line:''},{brand:"Jack 'n Jill",product_line:'Piattos'},
  {brand:'Tawas',product_line:''},{brand:'San Miguel',product_line:'Pale Pilsen'}
 ];
 const guess=inferredCatalogPatch({name:'Lucky Me! Pancit Canton 60g',active:true},refs);
 assert.deepEqual(guess.patch,{brand:'Lucky Me!',pack_size:'60g'});
 assert.ok(guess.evidence.length>=2);
 assert.deepEqual(inferredCatalogPatch({name:'Baking Calumet (small)',active:true},refs).patch,{});
 assert.deepEqual(inferredCatalogPatch({name:'Piattos 85g',active:true},refs).patch,
  {brand:"Jack 'n Jill",pack_size:'85g'});
 assert.equal(curatedBrandCandidate({name:'Coca-Cola 330ml',brand:'COCA-COLA SERVICES SA/NV'},refs).brand,'Coca-Cola');
 assert.equal(packFromProductName('5 x 130g'),'5 x 130g');
 assert.equal(packFromProductName('25g and 50g'),'');
 assert.equal(packFromProductName('assorted pack'),'');
 for(const field of ['selling_price','barcode','image_url','sku','name'])
  assert.equal(Object.hasOwn(guess.patch,field),false,'Unsafe automatic '+field);
 assert.equal(needsCatalogAudit({active:true,name:'Milo Sachet'}),true);
 assert.equal(needsCatalogAudit({active:false,name:'Milo Sachet'}),false);
});
test('Verified barcode references alone can correct official product names and preserve aliases and Owner price',()=>{
 const src=read('supabase/functions/_shared/catalog-enrichment.mjs');
 const edge=read('supabase/functions/catalog-enrich/index.ts');
 assert.match(src,/inferredCatalogPatch\(p, references\)/);
 assert.match(src,/if \(local\.patch\.brand\) set\('brand'/);
 assert.match(src,/safeRename/);
 assert.match(src,/previousName/);
 assert.match(src,/set\('aliases'/);
 assert.match(src,/sourceName/);
 assert.match(src,/isVerifiedCatalogReference\(p, ref, hint\)/);
 assert.match(src,/price/i);
 assert.doesNotMatch(src,/next\.selling_price\s*=/);
 assert.match(src,/p\.updated_at/);
 assert.match(src,/catalog_enrichment_events/);
 assert.match(edge,/auth\.getUser\(token\)/);
 assert.match(edge,/references: references \|\| \[\]/);
 assert.match(edge,/brand_product_reference/);
 assert.doesNotMatch(edge,/update\(\{selling_price/);
});
test('Automatic background catalog verification is bounded, rate-limited and nonblocking',()=>{
 const app=read('app.js');
 assert.match(app,/scheduleSmartCatalogAudit\(\)/);
 assert.match(app,/async function runSmartCatalogAudit\(\)/);
 assert.match(app,/needsCatalogAudit\(p\)/);
 assert.match(app,/candidates\.slice\(0,15\)/);
 assert.match(app,/>=15\*60\*1000/);assert.match(app,/document.visibilityState!=='visible'/);assert.match(app,/setTimeout\(resolve,1300\)/);
 assert.match(app,/navigator\.connection\?\.saveData/);
 assert.match(app,/deferCatalogRender\(\)/);
 assert.match(app,/savedBarcodeScans\.clearApproved\(\)/);
 assert.match(app,/window\.JohairahCatalogEnrichment=\{enrichApprovedProduct,runSmartCatalogAudit\}/);
 assert.match(app,/selling_price:latest\.selling_price/);
 assert.match(app,/inferredCatalogPatch\(/);
});
test('Approved barcode scans resolve even when resubmitted after approval and never NULL the scheduling column',()=>{
 const sql=read('supabase/v61_approved_scan_resolution_fixed_nonnull.sql');
 assert.match(sql,/mark_approved_barcode_scans/);
 assert.match(sql,/auto_resolve_approved_scan_v61/);
 assert.match(sql,/BEFORE INSERT OR UPDATE OF status,barcode_key/);
 assert.match(sql,/WHERE p\.active=true AND p\.merged_into IS NULL/);
 assert.match(sql,/NEW\.next_check_at:=now\(\)/);
 assert.match(sql,/next_check_at=now\(\),lease_id=NULL/);
 assert.doesNotMatch(sql,/next_check_at=NULL/);
 assert.doesNotMatch(sql,/DELETE FROM public\.saved_barcode_scans/);
 const scans=read('saved-barcode-scans.js');
 assert.match(scans,/approvedKey\(barcode\)/);assert.match(scans,/const approvedKey=code=>isApprovedBarcode\(code\)\|\|resolvedKeys\.has/);
 assert.match(scans,/rows=rows\.filter\(row=>!approved\(row\)\)/);
});
test('Mobile keyboard focus no longer zooms, while user pinch-zoom stays accessible',()=>{
 const css=read('mobile-form-smart-v61.css');
 const html=read('index.html'),sw=read('sw.js');
 assert.match(css,/font-size:16px!important/);
 assert.match(css,/input:not\(\[type="checkbox"\]\)/);
 assert.match(css,/#editExistingProduct/);
 assert.doesNotMatch(html,/user-scalable=no|maximum-scale=1/);
 const version=html.match(/app-build" content="(\d+)"/)?.[1];
 assert.ok(Number(version)>=61);
 assert.ok(html.includes('/app.js?v='+version));
 assert.match(html,/mobile-form-smart-v61\.css\?v=61/);
 assert.ok(sw.includes('johairahs-shell-v'+version));
 for(const asset of ['/app.js?v='+version,'/mobile-form-smart-v61.css?v=61','/catalog-smart-v61.mjs'])
  assert.ok(sw.includes(asset),'Uncached '+asset);
});
