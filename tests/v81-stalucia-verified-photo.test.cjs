'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const read=file=>fs.readFileSync(path.join(__dirname,'..',file),'utf8');
const photo='https://media.staluciagrocers.com/products/4800086044372-iTREaURE4v1lygo1oEgignfvQ9d8VX.jpg';
test('Verified Sta Lucia source accepts actual direct photo but no unrelated image paths',async()=>{
 const {publicImageUrl}=require('../lib/public-product-match.js');
 const {safeCatalogImage}=await import('../supabase/functions/_shared/catalog-photo-quality.mjs');
 assert.equal(publicImageUrl(photo),photo);
 assert.equal(safeCatalogImage(photo),photo);
 for(const value of [
  'https://media.staluciagrocers.com/private/photo.jpg',
  'https://media.staluciagrocers.com/products/not-a-gtin.jpg',
  'https://media.staluciagrocers.com.evil.test/products/4800086044372-photo.jpg',
  'http://media.staluciagrocers.com/products/4800086044372-photo.jpg'
 ]){assert.equal(publicImageUrl(value),'');assert.equal(safeCatalogImage(value),'');}
});
test('Product card photo recovery and PWA cache support the verified source on mobile and desktop',()=>{
 const worker=read('product-photo-recovery-v70.mjs'),auto=read('automatic-public-images.js'),sw=read('sw.js');
 assert.match(worker,/media\.staluciagrocers\.com/);
 assert.ok(worker.includes('8,14'), 'Photo path must retain GTIN-length validation');
 assert.match(auto,/media\.staluciagrocers\.com/);
 assert.match(sw,/media\.staluciagrocers\.com/);
 const build=read("index.html").match(/app-build" content="(\d+)"/)?.[1];assert.ok(Number(build)>=81);assert.ok(sw.includes("johairahs-shell-v"+build));
});

test('Sta Lucia product pages expose original public product pictures via OpenGraph metadata',async()=>{
 const link='https://staluciagrocers.com/products/selecta-creamdae-hapi-pack-chocolate-flavored-ice-cream-400ml';
 const image='https://media.staluciagrocers.com/products/4800086044372-iTREaURE4v1lygo1oEgignfvQ9d8VX.jpg';
 assert.equal(require('../api/resolve-image.js')._test.knownImagePage(link),true);
 const markup='<meta property="og:image" content="'+image+'">'+
  '<h1>Selecta Creamdae Hapi Pack Chocolate Flavored Ice Cream 400mL</h1>';
 const output=await require('../api/resolve-image.js')._test.resolveImageAddress(link,{
  fetcher:async request=>{assert.equal(request,link);return new Response(markup,{headers:{'content-type':'text/html'}});}
 });
 assert.equal(output.image_url,image);
 assert.equal(output.kind,'retailer_page');
 assert.equal(output.source_url,link);
});
