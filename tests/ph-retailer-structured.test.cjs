'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {structuredProducts}=require('../lib/ph-retailer-search.js');
const retailer={name:'Watsons Philippines',host:'https://www.watsons.com.ph'};
test('structured retailer results contribute price, image, brand and pack',()=>{
 const schema={ '@type':'ItemList',
  itemListElement:[{url:'/sunsilk-shampoo/p/BP_10063277',
   item:{'@type':'Product',name:'Sunsilk Shampoo Smooth Manageable 350ML',
    brand:{'@type':'Brand',name:'Sunsilk'},
    image:'/media/sunsilk-shampoo.jpg',
    offers:{'@type':'Offer',price:'230.00',priceCurrency:'PHP'}}}]};
 const html='<script type="application/ld+json">'+JSON.stringify(schema)+'</script>';
 const result=structuredProducts(html,retailer,'Sunsilk Shampoo Smooth Manageable 350ML');
 assert.equal(result.length,1);
 assert.equal(result[0].brands,'Sunsilk');
 assert.equal(result[0].quantity,'350ML');
 assert.equal(result[0].image_url,'https://www.watsons.com.ph/media/sunsilk-shampoo.jpg');
 assert.equal(result[0].public_price.price,230);
 assert.equal(result[0].public_price.price_per,'UNIT');
 assert.equal(result[0].source_url,'https://www.watsons.com.ph/sunsilk-shampoo/p/BP_10063277');
});
test('unrelated product and prices without PHP denomination are not accepted',()=>{
 const html='<script type="application/ld+json">'+JSON.stringify([
  {'@type':'Product',name:'Another Brand Soap 100g',url:'/soap',offers:{price:90,priceCurrency:'PHP'}},
  {'@type':'Product',name:'Sunsilk Shampoo Smooth Manageable 350ML',url:'/sunsilk',
   offers:{price:5,priceCurrency:'USD'}}
 ])+'</script>';
 const result=structuredProducts(html,retailer,'Sunsilk Shampoo Smooth Manageable 350ML');
 assert.equal(result.length,1);
 assert.equal(result[0].public_price,null);
});
