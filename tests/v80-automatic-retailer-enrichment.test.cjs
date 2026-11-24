'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const source=file=>fs.readFileSync(path.join(__dirname,'..',file),'utf8');
const {citimartProduct,citimartSearch}=require('../lib/citimart-photos.js');
const {matchIdentity}=require('../lib/public-product-match.js');
const store='https://www.citimartdelivery.com.ph/products/1485914';
const photo='https://cdn.store-assets.com/s/377840/i/17268557.jpg';
const page='<meta property="og:image" content="'+photo+'">'+
 '<h1 itemprop="name">Sprite Mismo</h1>'+
 '<div itemprop="offers"><span itemprop="price" content="16.75">'+
 '<span class="money" data-ori-price="16.75">₱ 16.75</span></span></div>'+
 '<script>{"barcode":"4801981118601"}</script>';
test('Citimart extracts live advertised unit prices, while preserving source and timestamp',()=>{
 const row=citimartProduct(page,store);
 assert.equal(row.product_name,'Sprite Mismo');
 assert.equal(row.code,'4801981118601');
 assert.equal(row.quantity,'');
 assert.equal(row.image_url,photo);
 assert.equal(row.public_price.price,16.75);
 assert.equal(row.public_price.kind,'retailer');
 assert.equal(row.public_price.source_url,store);
 assert.ok(!Number.isNaN(Date.parse(row.public_price.retrieved_at)));
});
test('Exact GTIN recovers a safe image even when merchant title omits package size',async()=>{
 const rows=await citimartSearch('4801981118601',{
  remember:async(_key,loader)=>loader(),
  getHTML:async url=>{assert.equal(url,store);return page;}
 });
 assert.equal(rows.length,1);
 assert.equal(matchIdentity({product_name:'Sprite Mismo',quantity:'290ml',code:'4801981118601'},rows[0]),'barcode');
 assert.equal(rows[0].public_price.price,16.75);
});
test('Citimart never invents a price if the main product offer has no value',()=>{
 const noPrice=citimartProduct('<h1>Wilkins Distilled Water 7L</h1>'+
 '<meta property="og:image" content="'+photo+'">'+
 '<script>{"barcode":"4801981164714"}</script>',
 'https://www.citimartdelivery.com.ph/products/1517943');
 assert.equal(noPrice.public_price,null);
});
test('Background retailer lookups are not prematurely abandoned or starved by global search',()=>{
 const sourceAPI=source('api/public-search.js');
 const edge=source('supabase/functions/_shared/catalog-enrichment.mjs');
 const details=source('api/public-image.js');
 assert.match(sourceAPI,/keywordSearchTimes\.length>=60/);
 assert.match(sourceAPI,/if\(fast\)/);
 assert.match(sourceAPI,/iloiloSearch\(keyword\)/);
 assert.match(details,/fast:String\(req\.query\?\.fast/);
 assert.match(edge,/retailPhotoJob=retailerPhoto\(p,fetcher\)/);
 assert.match(edge,/const verifiedRetailListing = await retailPhotoJob/);
 assert.doesNotMatch(edge,/setTimeout\(\(\)=>resolve\(null\),1400\)/);
 assert.match(edge,/fast: '1'/);
 assert.doesNotMatch(edge,/set\('selling_price'/);
});
test('Mobile and Windows PWA actually load auto-recovery with exact name, pack and barcode',()=>{
 const app=source('app.js'),html=source('index.html');
 const sw=source('sw.js'),script=source('automatic-public-images.js');
 assert.match(app,/data-public-barcode/);
 assert.match(app,/data-public-pack/);
 assert.match(app,/data-public-name/);
 assert.match(html,/automatic-public-images\.js\?v=81/);
 assert.match(sw,/automatic-public-images\.js\?v=81/);
 assert.match(script,/johairahs-bakery-ai-preview\.onrender\.com/);
 assert.match(script,/cdn\.store-assets\.com/);
 const build=html.match(/app-build" content="(\d+)"/)?.[1];assert.ok(Number(build)>=81);assert.ok(sw.includes("johairahs-shell-v"+build));
});
