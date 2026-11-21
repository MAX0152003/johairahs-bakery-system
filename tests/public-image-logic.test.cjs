'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {size,sameName,validUrl,match}=require('../api/public-image.js')._test;
const image='https://images.openfoodfacts.org/images/products/1234567890123/front.jpg';
const sample={code:'1234567890123',product_name:'Coca Cola Classic',quantity:'290 ml',image_front_url:image};
test('metric pack sizes are equivalent before photo matching',()=>{
 assert.equal(size('0.5 L'),size('500 ml'));
 assert.equal(size('0.25 kg'),size('250 g'));
 assert.notEqual(size('290 ml'),size('295 ml'));
});
test('approved image sources reject unrelated domains',()=>{
 assert.equal(validUrl(image),true);
 assert.equal(validUrl('https://example.com/fake-product.png'),false);
 assert.equal(validUrl('http://images.openfoodfacts.org/foo.jpg'),false);
});
test('exact product names with matching pack resolve a public photo',()=>{
 const result=match(sample,'Coca Cola Classic','290 ml','');
 assert.equal(result?.image_url,image);
 assert.equal(result?.match_confidence,'name_and_pack_size');
});
test('different packages never cross-match unless exact barcode proves identity',()=>{
 assert.equal(match(sample,'Coca Cola Classic','295 ml',''),null);
 assert.equal(match(sample,'Coca Cola Classic','295 ml','1234567890123')?.match_confidence,'barcode');
});
test('unrelated brands and untrusted images are not assigned',()=>{
 assert.equal(match(sample,'Sprite Mismo','290 ml',''),null);
 assert.equal(match({...sample,image_front_url:'https://untrusted.example/photo.jpg'},'Coca Cola Classic','290 ml',''),null);
});
