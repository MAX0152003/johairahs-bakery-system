'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {merryProduct,emmaProduct,pageLinks,retailerSearch}=require('../lib/retailer-sources.js');
const {publicImageUrl}=require('../lib/public-product-match.js');
const merry='https://www.merrymartwholesale.com/products/zonrox-bleach-original-100ml-1-case-includes-72-pcs-100ml';
const emma='https://www.emmaflordrug.com/product-page/zonrox-original-100ml?variantId=ce333e67-735c-482c-ae13-8ed4a23637d4';
const merryHTML='<meta property="og:image" content="https://ddmmw-assets.s3.ap-southeast-1.amazonaws.com/products/20/10011524.png">'+
 '<a href="/brands/zonrox">Zonrox</a><h1>Zonrox Bleach Original 100ml</h1>'+
 '<p>1 Case includes 72 pcs / 100ml</p><div>₱737.47 ⁄CS</div>'+
 '<h3>Related products</h3><p>₱111.00 ⁄CS</p>';
const emmaHTML='<meta property="og:image" content="https://static.wixstatic.com/media/product-package.jpg">'+
 '<h1>Zonrox Original</h1><p>SKU: 000998</p><span>₱0.00 Price</span><p>Also available in 1Liter</p>';
test('MerryMart: wholesale case is clearly converted to calculated per-piece reference',()=>{
 const record=merryProduct(merryHTML,merry);
 assert.equal(record.product_name,'Zonrox Bleach Original 100ml');
 assert.equal(record.quantity,'100ml');
 assert.equal(record.public_price.kind,'wholesale_case');
 assert.equal(record.public_price.price,10.24);
 assert.equal(record.public_price.case_price,737.47);
 assert.equal(record.public_price.case_quantity,72);
 assert.equal(record.public_price.price_per,'UNIT');
 assert.equal(record.code,'');
 assert.match(record.image_url,/ddmmw-assets/);
});
test('MerryMart: no invented per-unit price if case count is unverified',()=>{
 const page='<h1>Zonrox Bleach Original 100ml</h1><p>1 case / 100ml</p><b>₱737.47 ⁄CS</b>';
 assert.equal(merryProduct(page,merry).public_price,null);
});
test('Emmaflor: zero-price Wix variant listing is treated as unavailable',()=>{
 const result=emmaProduct(emmaHTML,emma);
 assert.equal(result.public_price,null);
 assert.equal(result.quantity,'');
 assert.equal(result.variant_unconfirmed,true);
 assert.equal(result.image_url,'https://static.wixstatic.com/media/product-package.jpg');
 assert.equal(result.code,'');
});
test('Only explicitly allowed vendor image hosts and paths may be used',()=>{
 assert.ok(publicImageUrl('https://store.iloilosupermart.com/wp-content/uploads/2025/zonrox.jpg'));
 assert.ok(publicImageUrl('https://static.wixstatic.com/media/zonrox.jpg'));
 assert.ok(publicImageUrl('https://ddmmw-assets.s3.ap-southeast-1.amazonaws.com/products/20/10011524.png'));
 assert.equal(publicImageUrl('http://static.wixstatic.com/media/zonrox.jpg'),'');
 assert.equal(publicImageUrl('https://static.wixstatic.com/evil/zonrox.jpg'),'');
 assert.equal(publicImageUrl('https://store.iloilosupermart.com/wp-admin/zonrox.jpg'),'');
 assert.equal(publicImageUrl('https://untrusted.example/products/zonrox.png'),'');
});
test('Retailer discovery uses official matching URLs, not other domains or mismatched variants',()=>{
 const list='<a href="/products/zonrox-bleach-original-100ml-1-case-includes-72-pcs-100ml">exact</a>'+
 '<a href="/products/zonrox-bleach-original-500ml">wrong size</a>'+
 '<a href="https://bad.example/products/zonrox-bleach-original-100ml">bad origin</a>';
 assert.deepEqual(pageLinks(list,'https://www.merrymartwholesale.com','/products/','Zonrox Bleach Original 100ml'),[merry]);
});
test('Read-only search can combine MerryMart case with Emmaflor unavailable quote',async()=>{
 const cache=new Map();
 const read=async url=>{
  if(url.startsWith(merry))return merryHTML;
  if(url.startsWith('https://www.emmaflordrug.com/product-page/zonrox-original-100ml'))return emmaHTML;
  return '';
 };
 const products=await retailerSearch('Zonrox Original 100ml',{
  getHTML:read,remember:(key,load)=>{if(!cache.has(key))cache.set(key,load());return cache.get(key)}
 });
 assert.equal(products.length,2);
 assert.ok(products.some(p=>p.public_price?.case_quantity===72));
 assert.ok(products.some(p=>p.source==='Emmaflor Drugstore'&&!p.public_price));
});

test('Exact same 100ml variant keeps both retail and wholesale prices, with image choices',()=>{
 const {merge}=require('../api/public-search.js')._test;
 const a={code:'',product_name:'Zonrox Bleach Original 100ml',brands:'Zonrox',quantity:'100ml',
  source:'MerryMart Wholesale',source_url:merry,
  image_url:'https://ddmmw-assets.s3.ap-southeast-1.amazonaws.com/products/20/10011524.png',
  public_price:{price:10.24,currency:'PHP',kind:'wholesale_case',source:'MerryMart Wholesale',source_url:merry,case_price:737.47,case_quantity:72}};
 const b={code:'',product_name:'Zonrox Original 100ml',brands:'',quantity:'100ml',
  source:'Iloilo Supermart',source_url:'https://store.iloilosupermart.com/product/zonrox-bleach-original-100ml/',
  image_url:'https://store.iloilosupermart.com/wp-content/uploads/zonrox100ml.jpg',
  public_price:{price:11,currency:'PHP',kind:'retailer',source:'Iloilo Supermart',source_url:'https://store.iloilosupermart.com/product/zonrox-bleach-original-100ml/'}};
 const rows=merge([a,b],'Zonrox Original 100ml');
 assert.equal(rows.length,1);
 assert.equal(rows[0].public_price.price,11);
 assert.equal(rows[0].price_references.length,2);
 assert.equal(rows[0].photo_candidates.length,2);
});
