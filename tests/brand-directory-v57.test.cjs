'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const read=file=>fs.readFileSync(path.resolve(__dirname,'..',file),'utf8');
const directory=JSON.parse(read('data/brand-product-directory-v57.json'));
test('All 5 owner-supplied departments, 18 segments and 219 curated references are stored',()=>{
 assert.equal(directory.entries.length,219);
 assert.equal(directory.count,219);
 assert.equal(directory.departments,5);
 assert.equal(directory.segments,18);
 assert.equal(new Set(directory.entries.map(x=>x.brand)).size,197);
 assert.equal(directory.entries.filter(x=>x.product_line).length,17);
 assert.equal(new Set(directory.entries.map(x=>x.ref_key)).size,219);
});
test('Exact named brand lines are retained and not guessed as sellable SKUs',()=>{
 const items=directory.entries;
 const has=(brand,product_line,segment)=>items.some(x=>x.brand===brand&&x.product_line===product_line&&x.segment===segment);
 assert.ok(has("Jack 'n Jill",'Piattos','Chips & Savory Snacks'));
 assert.ok(has("Jack 'n Jill",'Nova','Chips & Savory Snacks'));
 assert.ok(has("San Miguel",'Pale Pilsen','Alcohol & Beer'));
 assert.ok(has("Nissin",'Butter Coconut','Biscuits, Bread & Bakery Chains'));
 assert.ok(has("Leslie's",'Clover','Chips & Savory Snacks'));
 assert.ok(has("Bear Brand",'choco','Instant Coffee & Creamer'));
 for(const brand of ['Nescafé','Kopiko','Great Taste','Coca-Cola','Milo','Biogesic','Vicks','Tide','Colgate','Pampers','Gatorade']){
  assert.ok(items.some(x=>x.brand===brand),'Missing '+brand);
 }
 assert.ok(items.every(x=>!('barcode' in x)&&!('price' in x)&&!('stock' in x)&&!('image_url' in x)));
 const sql=read('supabase/v57_brand_product_reference.sql');
 assert.ok(sql.includes('CREATE TABLE IF NOT EXISTS public.brand_product_reference'));
 assert.ok(sql.includes('ALTER TABLE public.brand_product_reference ENABLE ROW LEVEL SECURITY'));
 assert.ok(sql.includes('GRANT SELECT ON public.brand_product_reference TO authenticated'));
 assert.ok(!sql.includes('INSERT INTO public.products'));
 assert.ok(!sql.includes('GRANT INSERT'));
});
test('Brand directory ranks named product lines before generic category hints',async()=>{
 const {rankBrandDirectory}=await import('../brand-directory-v57.js');
 const refs=directory.entries;
 assert.equal(rankBrandDirectory(refs,'piattos')[0].product_line,'Piattos');
 assert.equal(rankBrandDirectory(refs,"Jack n Jill")[0].brand,"Jack 'n Jill");
 assert.equal(rankBrandDirectory(refs,'NESCAFE')[0].brand,'Nescafé');
 assert.equal(rankBrandDirectory(refs,'San Mig Light')[0].product_line,'San Mig Light');
 assert.equal(rankBrandDirectory(refs,'tawas')[0].brand,'Tawas');
 assert.equal(rankBrandDirectory(refs,'4801234567890').length,0);
 assert.equal(rankBrandDirectory(refs,'a').length,0);
 assert.ok(rankBrandDirectory(refs,'dove').length>=3);
 assert.ok(rankBrandDirectory(refs,'coffee').length<=9);
});
test('Browse directory is linked to lookup, catalog and Staff suggestion form',()=>{
 const app=read('app.js'),proposal=read('staff-product-drafts.js');
 const html=read('index.html'),sw=read('sw.js');
 assert.ok(app.includes("query('brand_product_reference'"));
 assert.ok(app.includes('state.brandReferences=brandReferences'));
 assert.ok(app.includes('brandReferenceMarkup(state.search)'));
 assert.ok(app.includes('rankBrandDirectory(state.brandReferences'));
 assert.ok(app.includes('data-browse-brands'));
 assert.ok(app.includes('function chooseBrandReference'));
 assert.ok(app.includes('window.JohairahBrandDirectory=()=>state.brandReferences'));
 assert.ok(proposal.includes('staffKnownBrands'));
 assert.ok(proposal.includes('staffKnownProductLines'));
 assert.ok(app.includes('function bindBrandAutocomplete'));
 assert.ok(html.includes('app-build" content="57"'));
 assert.ok(html.includes('/app.js?v=57'));
 assert.ok(html.includes('/brand-directory-v57.css?v=57'));
 assert.ok(sw.includes('/app.js?v=57'));
 assert.ok(sw.includes('/brand-directory-v57.js'));
 assert.ok(sw.includes('/brand-directory-v57.css?v=57'));
 assert.ok(sw.includes('johairahs-shell-v57'));
});
