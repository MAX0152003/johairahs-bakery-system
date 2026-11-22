'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const path=require('node:path'),fs=require('node:fs');
const read=p=>fs.readFileSync(path.resolve(__dirname,'..',p),'utf8');
const {citimartProduct,citimartLinks,citimartSearch,gtinValid}=require('../lib/citimart-photos.js');
const {publicImageUrl,matchIdentity}=require('../lib/public-product-match.js');
const photo='https://cdn.store-assets.com/s/377840/i/36312485.jpg';
const page='https://www.citimartdelivery.com.ph/products/1602743';
const html=`<html><head><meta property="og:image" content="${photo}"></head>
 <body><h1>Milo Chocolate Powdered Milk 24g</h1>
 <div class="gallery"><img src="${photo}" alt="4800361413480 - Milo 24g.jpg"></div>
 <a href="/products/987654">Recommended different product</a></body></html>`;
test('Citimart image uses the actual merchant store ID and its product page',()=>{
 const item=citimartProduct(html,page);
 assert.equal(item?.code,'4800361413480');
 assert.equal(item?.quantity,'24g');
 assert.equal(item?.image_url,photo);
 assert.equal(item?.image_source_url,page);
 assert.equal(item?.public_price,null);
 assert.equal(gtinValid(item.code),true);
 assert.equal(matchIdentity({code:'4800361413480',product_name:'Milo Chocolate Powdered Milk 24g',quantity:'24g'},item),'barcode');
});
test('Only the real Citimart CDN path is accepted; unverified stores are rejected',()=>{
 assert.equal(publicImageUrl(photo),photo);
 assert.equal(publicImageUrl('https://cdn.store-assets.com/s/999999/i/36312485.jpg'),'');
 assert.equal(publicImageUrl('https://cdn.store-assets.com/s/377840/f/36312485.jpg'),'');
 assert.equal(publicImageUrl('https://cdn.store-assets.com.evil.test/s/377840/i/36312485.jpg'),'');
 assert.equal(citimartProduct(html,'https://evil.test/products/1602743'),null);
 assert.equal(citimartProduct(html.replace('24g','48g'),page)?.quantity,'48g');
});
test('Citimart barcode lookup is limited to exact listed SKU and rejects the wrong barcode',async()=>{
 const remember=async(key,load)=>load();
 const readHTML=async url=>{assert.equal(url,page);return html};
 const match=await citimartSearch('4800361413480',{getHTML:readHTML,remember});
 assert.equal(match.length,1);
 assert.equal(match[0].image_url,photo);
 const noMatch=await citimartSearch('4800361413481',{getHTML:readHTML,remember});
 assert.equal(noMatch.length,0);
});
test('Search links must come from Citimart product pages; photos must carry a real page',()=>{
 const index='<div><a href="/products/1602743">Milo Chocolate Powdered Milk 24g</a></div>';
 assert.deepEqual(citimartLinks(index,'Milo Chocolate Powdered Milk 24g'),[page]);
 assert.deepEqual(citimartLinks('<a href="https://bad.test/products/1602743">Milo Chocolate Powdered Milk 24g</a>','Milo Chocolate Powdered Milk 24g'),[]);
});
test('Both original retailer sources reach public and Supabase photo pipelines',async()=>{
 const publicSearch=read('api/public-search.js');
 const edge=read('supabase/functions/_shared/catalog-enrichment.mjs');
 const app=read('app.js');
 const {safeCatalogImage}=await import('../supabase/functions/_shared/catalog-photo-quality.mjs');
 assert.equal(safeCatalogImage(photo),photo);
 assert.equal(safeCatalogImage('https://cdn.store-assets.com/s/444444/i/36312485.jpg'),'');
 assert.match(publicSearch,/citimartSearch\(lookup/);
 assert.match(publicSearch,/iloiloSearch\(lookup/);
 assert.match(edge,/www\.citimartdelivery\.com\.ph/);
 assert.match(edge,/store\.iloilosupermart\.com/);
 assert.match(app,/Citimart Delivery/);
 assert.doesNotMatch(app,/Finding verified photo/);
 assert.match(app,/Photo unavailable/);
 assert.doesNotMatch(edge,/set\('selling_price'/);
});
