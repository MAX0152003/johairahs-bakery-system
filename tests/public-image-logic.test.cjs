'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {packKey,publicImageUrl,matchIdentity}=require('../lib/public-product-match.js');
const handler=require('../api/public-image.js');
const search=require('../api/public-search.js')._test;
const image='https://images.openfoodfacts.org/images/products/123456789012/front.jpg';
const sample={code:'012345678905',product_name:'Coca Cola Classic',quantity:'290 ml',image_front_url:image};

test('pack matching keeps different sizes, barcodes, variants and multipacks separate',()=>{
 assert.equal(packKey('0.5 L'),packKey('500 ml'));
 assert.equal(packKey('0.25 kg'),packKey('250 g'));
 assert.notEqual(packKey('6 x 330 ml'),packKey('330 ml'));
 assert.equal(packKey('Sprite 320ml 4s SvP5'),packKey('4 x 320 ml'));
 assert.equal(matchIdentity(sample,{product_name:'Coca-Cola Classic',quantity:'290 ml'}),'name_and_pack_size');
 assert.equal(matchIdentity(sample,{...sample,code:'0012345678905'}),'barcode');
 assert.equal(matchIdentity(sample,{...sample,quantity:'295 ml'}),'');
 assert.equal(matchIdentity(sample,{...sample,code:'123456789012'}),'');
 assert.equal(matchIdentity(sample,{product_name:'Coca Cola Zero',quantity:'290 ml'}),'');
 assert.equal(matchIdentity(sample,{product_name:'Coca Cola Classic'}),'');
});

test('photos are accepted from product image hosts and paths',()=>{
 assert.equal(publicImageUrl(image),image); // Public reference only; approved catalog remains separately gated.
 assert.equal(publicImageUrl('https://images.openproductsfacts.org/images/products/12/front.jpg'),'https://images.openproductsfacts.org/images/products/12/front.jpg');assert.equal(publicImageUrl('https://images.openproductsfacts.org/private/front.jpg'),'');
 assert.equal(publicImageUrl('https://store.iloilosupermart.com/wp-content/uploads/photo.jpg'),'https://store.iloilosupermart.com/wp-content/uploads/photo.jpg');
 assert.equal(publicImageUrl('https://static.wixstatic.com/media/photo.jpg'),'https://static.wixstatic.com/media/photo.jpg');
 assert.equal(publicImageUrl('https://ddmmw-assets.s3.ap-southeast-1.amazonaws.com/products/20/photo.png'),'https://ddmmw-assets.s3.ap-southeast-1.amazonaws.com/products/20/photo.png');
 assert.equal(publicImageUrl('https://example.com/fake-product.png'),'');
 assert.equal(publicImageUrl('http://images.openfoodfacts.org/foo.jpg'),'');
 assert.equal(publicImageUrl('https://www.daily.com.ph/templates/wave/template_preview.jpg'),'');
});

test('retailer reference uses the product photo, explicit peso price and a checked timestamp',()=>{
 const url='https://www.daily.com.ph/categories/p/1000-coca-cola-classic-290ml.html';
 const markup='<span id="hikashop_product_name_main" itemprop="name">Coca-Cola Classic 290ml</span>'+
  '<meta itemprop="image" content="https://www.daily.com.ph/images/com_hikashop/upload/product.jpg">'+
  '<span itemprop="price" content="22.50">₱22.50</span><meta itemprop="priceCurrency" content="PHP">';
 const product=search.parseDailyProduct(markup,url);
 assert.equal(product.public_price.price,22.5);
 assert.equal(product.public_price.kind,'retailer');
 assert.equal(product.image_source_url,''); // Daily price data may be used, not its image.
 assert.match(product.public_price.retrieved_at,/^\d{4}-\d{2}-\d{2}T/);
 assert.equal(search.parseDailyProduct(markup.replace('"PHP"','"USD"'),url).public_price,null);
});

test('reference recovery joins a real exact-code image and independently observed peso price',async t=>{
 t.mock.method(global,'fetch',async input=>{
  const url=new URL(input);
  if(url.hostname==='prices.openfoodfacts.org')return {ok:true,json:async()=>({items:[
   {id:9,product_code:'999999999999',currency:'PHP',date:'2025-02-03',price:1},
   {id:8,product:{code:sample.code},currency:'PHP',date:'2025-01-02',price:22.5,price_per:'UNIT'}
  ]})};
  if(url.hostname==='world.openfoodfacts.org')return {ok:true,json:async()=>({product:sample})};
  return {status:404,ok:false};
 });
 const response=await new Promise(resolve=>handler({method:'GET',query:{name:sample.product_name,pack:sample.quantity,barcode:sample.code}},{
  setHeader(){},end(body){resolve(JSON.parse(body));}
 }));
 assert.equal(response.image_url,image); // Exact GTIN public reference, not an approved catalog photo.
 assert.equal(response.match_confidence,'barcode');
 assert.equal(response.public_price.price,22.5);
 assert.equal(response.public_price.match_basis,'barcode');
 assert.equal(response.public_price.source,'Open Prices');
});

test('Same verified product prefers retailer image and retains community fallback',()=>{
 const retail='https://store.iloilosupermart.com/wp-content/uploads/product.jpg';
 const a={...sample,source:'Open Food Facts',image_url:image,image_front_small_url:image};
 const b={...sample,source:'Iloilo Supermart',image_url:retail,image_source:'Iloilo Supermart',
  image_source_url:'https://store.iloilosupermart.com/product/coca-cola-classic-290ml/'};
 const rows=search.merge([a,b],'Coca Cola Classic 290 ml');
 assert.equal(rows.length,1);
 assert.equal(rows[0].image_url,retail);
 assert.deepEqual(new Set(rows[0].photo_candidates.map(x=>x.image_url)),new Set([retail,image]));
});

test('proposal assistant leaves ambiguous variants for selection and fills only sourced estimates',async()=>{
 const {draftMatches,proposalValues}=await import('../product-assist.js');
 const original={...sample,public_price:{kind:'retailer',price:'22.50',currency:'PHP',source_url:'https://shop.example/items/cola'}};
 const zero={...sample,code:'5012345678900',product_name:'Coca Cola Zero'};
 assert.equal(draftMatches([original,zero],{name:'Coca Cola'}).best,null);
 assert.equal(draftMatches([original,zero],{barcode:sample.code}).best,original);
 assert.equal(proposalValues(original,[]).estimated_price,'22.50');
 assert.equal(proposalValues({...original,public_price:{price:20,currency:'PHP'}},[]).estimated_price,'');
});
