'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const read=p=>fs.readFileSync(path.resolve(__dirname,'..',p),'utf8');
test('Official metadata corrects catalog information even if image is missing',async()=>{
 const {matchVerifiedCatalogMetadata}=await import('../supabase/functions/_shared/catalog-enrichment.mjs');
 const product={name:'milo 24g',brand:'',barcode:'4800361413480',pack_size:'24g'};
 const candidate={source:'Nestlé MILO',source_url:'https://www.milo.com.ph/powder-sachet-24g',
  code:'4800361413480',product_name:'Nestlé MILO Powder Sachet 24g',brands:'Nestlé MILO',
  quantity:'24g',description:'Powdered chocolate malt milk drink, one sachet.',image_url:''};
 const result=matchVerifiedCatalogMetadata(product,candidate);
 assert.equal(result?.name,'Nestlé MILO Powder Sachet 24g');
 assert.equal(result?.brand,'Nestlé MILO');
 assert.equal(result?.match_basis,'barcode');
});
test('Different variants, packaging, untrusted sites and price-only records never override approved names',async()=>{
 const {matchVerifiedCatalogMetadata}=await import('../supabase/functions/_shared/catalog-enrichment.mjs');
 const product={name:'Selecta Supreme Double Dutch Ice Cream',brand:'Selecta',barcode:'4800086040879',pack_size:'750ml'};
 const row={source:'Selecta Philippines',source_url:'https://www.selectaphilippines.com/p/supreme-double-dutch-ice-cream-750ml.html/04800086040879',
  code:'4800086040879',product_name:'Selecta Supreme Double Dutch Ice Cream 750ml',brands:'Selecta',quantity:'750ml'};
 assert.ok(matchVerifiedCatalogMetadata(product,row));
 assert.equal(matchVerifiedCatalogMetadata(product,{...row,quantity:'1L'}),null);
 assert.equal(matchVerifiedCatalogMetadata(product,{...row,code:'4800086043306'}),null);
 assert.equal(matchVerifiedCatalogMetadata(product,{...row,source:'Google Images'}),null);
 assert.equal(matchVerifiedCatalogMetadata(product,{...row,source_url:'https://example.com/random'}),null);
 assert.equal(matchVerifiedCatalogMetadata({name:'Milo',pack_size:'24g'},{
   ...row,code:'',product_name:'Milo Dark Chocolate Drink 24g',
   brands:'Milo',quantity:'24g'}),null);
});
test('Approved catalog names and information run before photos; prices cannot be rewritten',()=>{
 const src=read('supabase/functions/_shared/catalog-enrichment.mjs');
 const start=src.indexOf('const verifiedMetadata = background&&needsInfo');
 const photo=src.indexOf('const verifiedRetailListing = await retailPhotoJob');
 assert.ok(start>0&&photo>start,'Metadata must precede photo recovery');
 assert.match(src,/const retailPhotoJob=retailerPhoto\(p,fetcher\)/);
 assert.doesNotMatch(src,/setTimeout\(\(\)=>resolve\(null\),1400\)/);
 assert.match(src,/set\('metadata_source',verifiedMetadata\.source\)/);
 assert.match(src,/set\('description',verifiedMetadata\.description\)/);
 assert.doesNotMatch(src,/set\('selling_price'/);
 assert.doesNotMatch(src,/next\.selling_price\s*=/);
 const app=read('app.js');
 assert.match(app,/selling_price:latest\.selling_price/);
 assert.match(app,/metadataDeficits\(b\)-metadataDeficits\(a\)/);
});
test('Database scheduled maintenance prioritizes missing names/brands/size/description before image URLs',()=>{
 const sql=read('supabase/v73_approved_catalog_metadata_first.sql');
 const start=sql.indexOf('ORDER BY'),image=sql.indexOf('coalesce(p.image_url',start);
 assert.ok(start>0&&image>start);
 assert.match(sql,/nullif\(btrim\(p\.description\)/);
 assert.match(sql,/LIMIT 4 FOR UPDATE OF p SKIP LOCKED/);
 assert.match(sql,/valid_barcode_worker_token/);
 assert.doesNotMatch(sql,/UPDATE public\.products/);
 const worker=read('supabase/functions/barcode-recheck/index.ts');
 assert.ok(worker.indexOf("maintainCatalog(db, token)")<worker.indexOf("claim_saved_barcode_scans"));
});
test('Metadata first status is truthful and offline caches version with updated JS',()=>{
 const html=read('index.html'),sw=read('sw.js');
 const version=html.match(/app-build" content="(\d+)"/)?.[1];
 assert.ok(Number(version)>=81);
 assert.ok(sw.includes('johairahs-shell-v'+version));
 assert.ok(sw.includes('/app.js?v='+version));
 assert.match(read('app.js'),/Owner prices unchanged/);
});
