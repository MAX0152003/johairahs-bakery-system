'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {citimartProduct}=require('../lib/citimart-photos.js');
test('Citimart Royal product image GTIN and visible PHP price recover together',()=>{
 const photo='https://cdn.store-assets.com/s/377840/i/12345.jpeg';
 const html='<html><head><meta property="og:image" content="'+photo+'"></head><body>'+
  '<h1>Royal Tru Orange Mismo</h1><div>₱ 16.75</div>'+
  '<img src="'+photo+'" alt="4801981118571.jpg"></body></html>';
 const p=citimartProduct(html,'https://www.citimartdelivery.com.ph/products/1485916');
 assert.ok(p);
 assert.equal(p.code,'4801981118571');
 assert.equal(p.public_price.price,16.75);
 assert.equal(p.image_url,photo);
});
