'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {mergeCooperativeEvidence,compatible}=require('../lib/cooperative-product-evidence.js');
// Synthetic restricted-circulation identifiers, with valid GS1 check digits.
const barcode='2000000000015';
const otherBarcode='2000000000022';
const corruptBarcode='2000000000016';
const base={
 code:barcode,product_name:'Nestle Milo Activ-Go Chocolate Malt Drink 300 g',
 brands:'Nestle',quantity:'300 g',source:'Open Food Facts',
 source_url:'https://world.openfoodfacts.org/product/'+barcode,
 image_url:'https://images.openfoodfacts.org/images/products/200/000/000/0015/front_en.4.400.jpg'
};
const seller={
 code:'',product_name:'Nestle Milo Activ-Go Chocolate Malt Drink 300 g',
 brands:'Nestle',quantity:'300 g',source:'Citimart Delivery',
 source_url:'https://www.citimartdelivery.com.ph/products/milo-300',
 public_price:{price:99.5,currency:'PHP',kind:'retailer',price_per:'UNIT',
  source:'Citimart Delivery',source_url:'https://www.citimartdelivery.com.ph/products/milo-300'}
};
const secondary={
 ...seller,source:'Iloilo Supermart',
 source_url:'https://store.iloilosupermart.com/product/milo-300',
 image_url:'https://store.iloilosupermart.com/wp-content/uploads/2026/01/milo.jpg',
 public_price:{price:102,currency:'PHP',kind:'retailer',price_per:'UNIT',
 source:'Iloilo Supermart',source_url:'https://store.iloilosupermart.com/product/milo-300'}
};
test('barcode, picture, price and description from different sources become one record',()=>{
 const r=mergeCooperativeEvidence([
  {...base,description:'Chocolate malt beverage'},seller,secondary
 ],{onlyBarcode:barcode});
 assert.equal(r.length,1);
 assert.equal(r[0].code,barcode);
 assert.equal(r[0].description,'Chocolate malt beverage');
 assert.ok(r[0].image_url);
 assert.ok(r[0].public_price);
 assert.equal(r[0].price_references.length,2);
 assert.equal(r[0].evidence_sources.length,3);
 assert.equal(r[0].evidence_completeness.price,true);
 assert.equal(r[0].evidence_completeness.image,true);
});
test('reject different pack, variant and conflicting barcode',()=>{
 const variants=[
  {...seller,quantity:'500 g',product_name:'Nestle Milo Activ-Go Chocolate Malt Drink 500 g'},
  {...seller,product_name:'Nestle Milo Strawberry Malt Drink 300 g'},
  {...seller,code:otherBarcode}
 ];
 for(const v of variants)assert.equal(compatible(base,v),'');
 const r=mergeCooperativeEvidence([base,...variants],{onlyBarcode:barcode});
 assert.equal(r.length,1);
 assert.equal(r[0].public_price,undefined);
});
test('source with a name but no pack contributes metadata without leaking price',()=>{
 const item={...seller,quantity:'',product_name:'Nestle Milo Activ-Go Chocolate Malt Drink'};
 const result=mergeCooperativeEvidence([base,item],{onlyBarcode:barcode});
 assert.equal(result.length,1);
 assert.equal(result[0].public_price,undefined);
 assert.equal(result[0].evidence_sources.length,2);
});
test('preserve evidence from two-phase merging',()=>{
 const first=mergeCooperativeEvidence([base,seller],{onlyBarcode:barcode});
 const joined=mergeCooperativeEvidence([...first,secondary],{onlyBarcode:barcode});
 assert.equal(joined.length,1);
 assert.equal(joined[0].price_references.length,2);
 assert.equal(joined[0].evidence_sources.length,3);
});

test('a mistyped check digit cannot satisfy an exact barcode lookup',()=>{
 const records=[{...base,code:corruptBarcode},seller];
 assert.deepEqual(mergeCooperativeEvidence(records,{onlyBarcode:corruptBarcode}),[]);
 assert.deepEqual(mergeCooperativeEvidence(records,{onlyBarcode:barcode}),[]);
});
