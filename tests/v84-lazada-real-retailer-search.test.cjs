'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {lazadaSearch,lazadaListing,lazadaListings,productPage}=require('../lib/lazada-search.js');
const photo='https://ph-live-01.slatic.net/p/d1a3404f75735c9cb5efa85f6257bdb2.jpg';
const item={name:'Selecta Ice Cream Double Dutch 1.3L',itemId:'4436124283',
 itemUrl:'//www.lazada.com.ph/products/pdp-i4436124283.html',image:photo,
 price:'250',priceShow:'₱250.00',brandName:'Selecta Ice Cream',sellerName:'Sample',
 restrictedAge:0,isSponsored:false};
test('Lazada public catalog result produces real SKU photo and PHP seller reference',()=>{
 const ref=lazadaListing(item,'Selecta Double Dutch 1.3L');
 assert.equal(ref.product_name,item.name);
 assert.equal(ref.image_url,photo);
 assert.equal(ref.source,'Lazada PH');
 assert.equal(ref.public_price.price,250);
 assert.equal(ref.public_price.source,'Lazada PH');
 assert.equal(ref.code,''); // Merchant SKU is not a barcode.
 assert.equal(ref.quantity,'1.3L');
});
test('Product variants, voucher listings and unrelated titles never auto-match',()=>{
 assert.equal(lazadaListing(item,'Selecta Double Dutch 450ml'),null);
 assert.equal(lazadaListing({...item,name:'Selecta Supreme Pint Double Dutch (eVoucher via email)'},'Selecta Double Dutch'),null);
 assert.equal(lazadaListing({...item,restrictedAge:18},'Selecta Double Dutch 1.3L'),null);
 assert.equal(lazadaListing({...item,isSponsored:true},'Selecta Double Dutch 1.3L'),null);
 assert.equal(lazadaListing({...item,image:'https://example.com/fake.jpg'},'Selecta Double Dutch 1.3L'),null);
 assert.equal(lazadaListing({...item,name:'TOP Creamery Powder 750g'},'Selecta Double Dutch'),null);
});
test('Only approved public Lazada product pages can be opened',()=>{
 assert.ok(productPage(item.itemUrl).startsWith('https://www.lazada.com.ph/products/'));
 assert.equal(productPage('https://evil.com/products/pdp-i4436124283.html'),'');
 assert.equal(productPage('https://www.lazada.com.ph/catalog/?q=Selecta'),'');
 assert.equal(productPage('javascript:alert(1)'),'');
});
test('Search uses real retailer AJAX listings, with bounded results, no paid account or API key',async()=>{
 let url='';
 const rows=await lazadaSearch('Selecta Double Dutch 1.3L',{
  getJSON:async input=>{url=input;return {mods:{listItems:[item,{...item,name:'Other ice cream 1L'}]}};},
  remember:async(key,load)=>load()
 });
 assert.match(url,/www\.lazada\.com\.ph\/catalog\/\?/);
 assert.match(url,/ajax=true/);
 assert.equal(rows.length,1);
 assert.equal(rows[0].public_price.kind,'retailer');
});
test('Backend searches marketplace directly and safe photo origins are supported',()=>{
 const dir=path.resolve(__dirname,'..');
 const search=fs.readFileSync(path.join(dir,'api/public-search.js'),'utf8');
 const photos=fs.readFileSync(path.join(dir,'lib/public-product-match.js'),'utf8');
 const web=fs.readFileSync(path.join(dir,'app.js'),'utf8');
 assert.match(search,/lazadaSearch\(lookup/);
 assert.match(search,/lazadaSearch\(keyword/);
 assert.match(photos,/ph-live-01\.slatic\.net/);
 assert.doesNotMatch(web,/Search more product listings/);
 assert.match(web,/displayReadyPublicReference/);
});
