'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const path=require('node:path');
const { _test:resolver }=require('../api/resolve-image.js');
const { _test:publicSearch }=require('../api/public-search.js');
const {publicImageUrl}=require('../lib/public-product-match.js');
const assist=fs.readFileSync(path.resolve(__dirname,'..','product-assist.js'),'utf8');
const read=p=>fs.readFileSync(path.resolve(__dirname,'..',p),'utf8');
test('Accept direct public HTTPS product images from any provider, with basic URL safety',()=>{
 const pic='https://shop.example.org/assets/product-photo-v3.jpeg?width=500';
 assert.equal(publicImageUrl(pic),''); // Browser accepts this as a manual image, not as retailer evidence.
 assert.match(assist,/export function safeRetailProductImage/);
 assert.match(assist,/return url;/);
 assert.equal(publicImageUrl('https://store.iloilosupermart.com/wp-content/uploads/2020/05/photo.jpg'),
 'https://store.iloilosupermart.com/wp-content/uploads/2020/05/photo.jpg');
 assert.equal(publicImageUrl('https://cdn.store-assets.com/s/377840/i/17695591.jpg'),
 'https://cdn.store-assets.com/s/377840/i/17695591.jpg');
 assert.equal(publicImageUrl('http://shop.example.org/photo.jpg'),'');
 assert.equal(publicImageUrl('https://localhost/private.jpg'),'');
 assert.equal(publicImageUrl('https://127.0.0.1/private.jpg'),'');
 assert.equal(publicImageUrl('https://share.google/images/9iuSd6nyWrLv2J3Cv'),'');
});
test('Recognize that share.google image link is a page but extract original Iloilo photo',async()=>{
 const pasted='https://share.google/images/9iuSd6nyWrLv2J3Cv';
 const image='https://store.iloilosupermart.com/wp-content/uploads/2020/05/78788544523.jpg';
 const google='<title>Google Image Result for '+image+'</title><meta content="0;url=/imgres?tbnid=GCM44WiIzbGE-M&amp;imgurl='+encodeURIComponent(image)+'" http-equiv="refresh">';
 const response=await resolver.resolveImageAddress(pasted,{fetcher:async input=>{
  assert.equal(input,pasted);return new Response(google,{status:200,headers:{'content-type':'text/html'}});
 }});
 assert.equal(response.image_url,image);
 assert.equal(response.kind,'google_share');
});
test('Read Iloilo product page OpenGraph photo, independent of old slug and source price',async()=>{
 const link='https://store.iloilosupermart.com/product/nescafe-classic-25g/';
 const card='<li class="product"><a href="'+link+'"><img src="/small.jpg"><h2 class="woocommerce-loop-product__title">NESCAFE CLASSIC 20G</h2><span class="price">₱27.00</span></a></li>';
 assert.deepEqual(publicSearch.iloiloLinks(card,'Nescafe Classic 20g'),[link]);
 const page='<meta property="og:image" content="https://store.iloilosupermart.com/wp-content/uploads/2020/05/749854646.png" />'+
 '<h1 class="product_title entry-title">NESCAFE CLASSIC 20G</h1><p class="price"><span class="woocommerce-Price-amount amount"><bdi><span class="woocommerce-Price-currencySymbol">&#8369;</span>27.00</bdi></span></p>'+
 '<span class="sku">4800361393683</span>';
 const record=publicSearch.iloiloProduct(page,link);
 assert.equal(record.product_name,'NESCAFE CLASSIC 20G');
 assert.equal(record.quantity,'20G');
 assert.equal(record.public_price.price,27);
 assert.equal(record.public_price.kind,'retailer');
 assert.equal(record.image_url,'https://store.iloilosupermart.com/wp-content/uploads/2020/05/749854646.png');
 const unwrapped=await resolver.resolveImageAddress(link,{fetcher:async()=>new Response(page,{headers:{'content-type':'text/html'}})});
 assert.equal(unwrapped.image_url,record.image_url);
});
test('Bad retailer SKU never becomes a barcode, and wrong-size product is excluded',()=>{
 const url='https://store.iloilosupermart.com/product/nescafe-classic-25g/';
 const record=publicSearch.iloiloProduct('<h1>NESCAFE CLASSIC 20G</h1><span class="sku">12345</span>',url);
 assert.equal(record.code,'');
 assert.deepEqual(publicSearch.iloiloLinks('<a href="'+url+'"><h2 class="woocommerce-loop-product__title">NESCAFE CLASSIC 20G</h2></a>','Nescafe Classic 25g'),[]);
});
test('Google share and arbitrary web pages are not server-side SSRF proxies',async()=>{
 for(const url of ['http://example.org/x.jpg','https://localhost/a.png','https://192.168.1.1/a.jpg','https://[::1]/x.png']){
  const r=await resolver.resolveImageAddress(url);
  assert.ok(r.error);
 }
 const direct=await resolver.resolveImageAddress('https://example.net/image?token=opaque');
 assert.equal(direct.kind,'direct');
});
test('Installed app reaches separate Render resolver and preserves approved prices',()=>{
 const app=read('app.js'),assist=read('product-assist.js'),server=read('server.js');
 assert.match(app,/resolveImageLink\(imageUrl\)/);
 assert.match(assist,/api\/resolve-image/);
 assert.match(server,/resolveImage\(req,res\)/);
 assert.match(app,/selling_price:Math\.round\(price\*100\)\/100/);
 const html=read('index.html');
 const build=html.match(/app-build" content="(\d+)"/)?.[1];assert.ok(Number(build)>=81);
 assert.ok(read("sw.js").includes("johairahs-shell-v"+build));
});

test("Google shared-image redirects can pass through Google's share landing URL",async()=>{
 const from='https://share.google/images/9iuSd6nyWrLv2J3Cv';
 const landing='https://www.google.com/share.google';
 const picture='https://store.iloilosupermart.com/wp-content/uploads/2020/05/78788544523.jpg';
 assert.equal(resolver.knownImagePage(landing),true);
 const result=await resolver.resolveImageAddress(from,{fetcher:async url=>{
  if(url===from)return new Response(null,{status:302,headers:{location:landing}});
  if(url===landing)return new Response('<title>Google Image Result for '+picture+'</title>',{headers:{'content-type':'text/html'}});
  throw Error('unexpected location');
 }});
 assert.equal(result.image_url,picture);
});
