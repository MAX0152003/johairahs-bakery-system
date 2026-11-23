'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {publicImageUrl}=require('../lib/public-product-match.js');
const {barcodeRetailMatch,combineBarcodeEvidence}=require('../lib/barcode-evidence.js');
const barcode='4800123456789';
const image='https://images.openfoodfacts.org/images/products/480/012/345/6789/front_en.5.400.jpg';
const retailPhoto='https://cdn.shopify.com/s/files/1/1234/products/selecta.jpg';
const known=()=>({code:barcode,product_name:'Selecta Supreme Double Dutch Ice Cream 1.3 L',
 brands:'Selecta',quantity:'1.3 L',source:'Open Food Facts',image_url:image});
const retailer=()=>({code:'',product_name:'Selecta Supreme Double Dutch Ice Cream 1.3 L',
 brands:'Selecta',quantity:'1.3 L',source:'Philippine retailer',source_url:'https://example.org/product',
 image_url:retailPhoto,public_price:{price:175,currency:'PHP',kind:'retailer',
 source:'Philippine retailer',source_url:'https://example.org/product',price_per:'UNIT'}});
test('Open Facts photos are no longer discarded by backend whitelist',()=>{
 assert.equal(publicImageUrl(image),image);
 assert.equal(publicImageUrl('https://images.openfoodfacts.org/not-a-product'), '');
 assert.equal(publicImageUrl(retailPhoto),retailPhoto);
 assert.equal(publicImageUrl('http://localhost/photo.png'),'');
 assert.equal(publicImageUrl('https://127.0.0.1/private.png'),'');
});
test('barcode match with identical name and pack may merge retailer evidence',()=>{
 assert.equal(barcodeRetailMatch(known(),retailer()),true);
 const rows=combineBarcodeEvidence([known()],[retailer()]);
 assert.equal(rows[0].code,barcode);
 assert.equal(rows[0].image_url,retailPhoto);
 assert.equal(rows[0].public_price.price,175);
 assert.equal(rows[0].public_price.match_basis,'name_and_pack_size');
 assert.equal(rows[0].price_references.length,1);
});
test('reject wrong variant, pack, seller barcode and conflicting brand',()=>{
 const cases=[
  {...retailer(),product_name:'Selecta Supreme Chocolate Ice Cream 1.3 L'},
  {...retailer(),quantity:'500 ml',product_name:'Selecta Supreme Double Dutch Ice Cream 500 ml'},
  {...retailer(),code:'4800123456790'},
  {...retailer(),brands:'Another Brand'}
 ];
 for(const wrong of cases)assert.equal(barcodeRetailMatch(known(),wrong),false);
 assert.equal(combineBarcodeEvidence([known()],cases)[0].public_price,undefined);
});
