'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const read=name=>fs.readFileSync(path.resolve(__dirname,'..',name),'utf8');

test('Windows sidebar scroll is restored after page changes and body never stays position fixed',()=>{
 const app=read('app.js'),css=read('ui-stability-v63.css');
 assert.match(app,/lastNavScrollTop=oldNav\.scrollTop/);
 assert.match(app,/newNav\.scrollTop=lastNavScrollTop/);
 assert.match(app,/lastSidebarScrollTop=oldSidebar\.scrollTop/);
 assert.match(app,/newSidebar\.scrollTop=lastSidebarScrollTop/);
 assert.match(app,/const restoreY=samePage\?oldY:uiScroll\.get\(state\.page\)/);
 assert.match(app,/lastRenderedPage=state\.page/);
 assert.match(app,/catch\(error\)\{\s*console\.error\('Johairahs page render'/);
 assert.match(css,/html\{scroll-behavior:auto!important\}/);
 assert.match(css,/body:not\(\.product-manager-open\)\{/);
 assert.match(css,/position:static!important/);
 assert.match(app,/classList\.add\('product-manager-open'\)/);
 assert.match(app,/classList\.remove\('product-manager-open'\)/);
});
test('Product manager removes photo-view/upload friction, preserving approved pricing and automatic photo',()=>{
 const app=read('app.js'),css=read('ui-stability-v63.css');
 const part=app.slice(app.indexOf('function openEditProductDialog('),app.indexOf('function setCatalogProductActive('));
 assert.match(part,/manager-photo-summary/);
 assert.match(part,/manager-photo-preview/);
 assert.match(part,/Automatic image enhancement/);
 assert.match(part,/product-manager-image-link/);
 assert.doesNotMatch(part,/productUploadForm|Photo view|data-primaryphoto|data-removephoto|angle/);
 assert.match(part,/selling_price:Math.round\(price\*100\)\/100/);
 assert.match(css,/\.manager-photo-summary/);
});
test('Autonomous background catalog worker uses Owner directory and verified image providers',()=>{
 const worker=read('supabase/functions/barcode-recheck/index.ts');
 const source=read('supabase/functions/_shared/catalog-enrichment.mjs');
 const sql=read('supabase/v63_autonomous_catalog_recheck_cadence.sql');
 assert.match(worker,/brand_product_reference/);
 assert.match(worker,/background: true, references/);
 assert.match(source,/johairahs-bakery-ai-preview\.onrender\.com\/api\/public-image/);
 assert.match(source,/johairahs-bakery-system\.vercel\.app\/api\/public-image/);
 assert.match(source,/isDeprecatedCatalogImage/);
 assert.doesNotMatch(source,/const verified = await best/);
 assert.match(source,/isBetterCatalogPhoto/);
 assert.match(source,/typoEquivalent/);
 assert.match(sql,/claim_catalog_maintenance/);
 assert.match(sql,/finish_catalog_maintenance/);
 assert.match(sql,/interval '18 hours'/);
 assert.doesNotMatch(source,/update\(\{selling_price:/);
});
test('Verified source tolerates spelling typo for the same barcode and exact package, rejects different barcode',async()=>{
 const {isVerifiedCatalogReference}=await import('../supabase/functions/_shared/catalog-enrichment.mjs');
 const p={name:'Natures Spring Dringking Water 350mL',brand:"Nature's Spring",barcode:'4800049720107',pack_size:'350ml'};
 const ref={code:'4800049720107',product_name:"Nature's Spring Drinking Water",brands:"Nature's Spring",quantity:'350 ml'};
 assert.equal(isVerifiedCatalogReference(p,ref),true);
 assert.equal(isVerifiedCatalogReference(p,{...ref,code:'4800049720108'}),false);
 assert.equal(isVerifiedCatalogReference(p,{...ref,quantity:'500 ml'}),false);
});
test('Package intelligence automatically calculates a verified Sting case of 12 bottles',async()=>{
 const {packagingEvidence,detectReceiptPrice}=await import('../smart-packaging-v63.mjs');
 const {packagingMath}=await import('../smart-operations-v62.mjs');
 const p={id:'sting',name:'Sting Energy Drink Strawberry',unit:'piece',pack_size:'290ml'};
 const rules=[{product_id:'sting',outer_name:'case',per_outer:12,inner_name:'bottle',per_inner:1,unit_name:'bottle',conflict:false,source:'Owner specification'}];
 const found=packagingEvidence({product:p,outerName:'case',rules});
 assert.equal(found.perOuter,12);assert.equal(found.perInner,1);
 assert.equal(found.strength,'verified');
 const calculation=packagingMath({outerQty:10,outerName:'case',perOuter:found.perOuter,
  innerName:found.innerName,perInner:found.perInner,unitName:found.unitName,lineCost:2000});
 assert.equal(calculation.units,120);
 assert.equal(calculation.costPerUnit,16.6667);
 const printed=detectReceiptPrice('Sting Strawberry 10 cases ₱200.00/case',10,'case');
 assert.equal(printed.basis,'outer');
 assert.equal(printed.amount,200);
});
test('Receipt explicit nested pack ratios work; unverified box content remains a question',async()=>{
 const {packagingEvidence,extractPackageMultipliers,detectReceiptPrice}=await import('../smart-packaging-v63.mjs');
 const a=extractPackageMultipliers('50 reams/box 20 packs/ream','box');
 assert.deepEqual({perOuter:a.perOuter,perInner:a.perInner,unit:a.unitName},{perOuter:50,perInner:20,unit:'pack'});
 const uncertain=packagingEvidence({product:{id:'white',name:'Creamy White Twin',unit:'piece'},outerName:'box',
  ocrText:'Creamy White Twin 1 box',rules:[]});
 assert.equal(uncertain.perOuter,null);
 assert.equal(uncertain.strength,'unknown');
 const cost=detectReceiptPrice('Creamy White Twin 1 box ₱200',1,'box');
 assert.equal(cost.basis,null);
});
test('Receipt UI shows two inputs by default, more fields only when evidence is missing',()=>{
 const app=read('app.js'),css=read('ui-stability-v63.css');
 const page=app.slice(app.indexOf('function packagingWorksheet(){'),app.indexOf('function previousVerifiedPackaging('));
 const assist=app.slice(app.indexOf('function bindReceiptPackaging(){'),app.indexOf('function receiptPackagingDetails('));
 assert.match(page,/class="smart-pack-quick"/);
 assert.match(page,/id="smartPackClarification"/);
 assert.match(page,/name="outer_qty"/);
 assert.match(page,/name="outer_name"/);
 assert.match(assist,/packagingEvidence/);
 assert.match(assist,/clarify\.open=false/);
 assert.match(assist,/form\.dataset\.packApplied='true'/);
 assert.match(assist,/detectReceiptPrice/);
 assert.match(css,/\.smart-pack-quick/);
});
test('Pack rules are Owner-only, persist only on posted receipts, and detect conflicting conversions',()=>{
 const sql=read('supabase/v63_verified_packaging_rules_and_receipt_learning.sql');
 assert.match(sql,/ENABLE ROW LEVEL SECURITY/);
 assert.match(sql,/FOR SELECT TO authenticated/);
 assert.match(sql,/app_private\.is_owner/);
 assert.match(sql,/AFTER UPDATE OF status ON public\.purchases/);
 assert.match(sql,/OLD\.status='draft' AND NEW\.status='posted'/);
 assert.match(sql,/coalesce\(d->>'confirmed','false'\)<>'true'/);
 assert.match(sql,/conflict=\(public\.product_packaging_rules_v63\.conflict/);
 assert.match(sql,/Owner-specified Sting Strawberry case count/);
 assert.doesNotMatch(sql,/UPDATE public\.products SET selling_price/);
});
test('V63 PWA caches the Windows scroll CSS and free packaging intelligence',()=>{
 const html=read('index.html'),sw=read('sw.js');
 const version=Number(html.match(/app-build" content="(\d+)"/)?.[1]);
 assert.ok(version>=63,'App build should preserve V63 features');
 assert.match(html,new RegExp('/app\\.js\\?v='+version));
 assert.match(html,/ui-stability-v63\.css\?v=63/);
 assert.ok(sw.includes('johairahs-shell-v'+version));
 for(const asset of ['/app.js?v='+version,'/ui-stability-v63.css?v=63','/smart-packaging-v63.mjs'])
  assert.ok(sw.includes(asset),'Missing asset '+asset);
});
