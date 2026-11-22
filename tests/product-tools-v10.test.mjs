import assert from 'node:assert/strict';
import {test} from 'node:test';
import {validGtin,canonicalPack,verifyCandidate} from '../product-tools.js';

test('barcode rejects bad EAN13 and accepts valid EAN13 / UPC-A / EAN8 / GTIN14',()=>{
 assert.equal(validGtin('4006381333931'),true);
 assert.equal(validGtin('4006381333932'),false);
 assert.equal(validGtin('036000291452'),true);
 assert.equal(validGtin('96385074'),true);
 assert.equal(validGtin('01234567890128'),true);
 assert.equal(validGtin('12345'),false);
});
test('size normalization',()=>{
 assert.equal(canonicalPack('Drink 1L'),'1000ml');
 assert.equal(canonicalPack('Drink 1000 ml'),'1000ml');
 assert.equal(canonicalPack('60 grams chips'),'60g');
 assert.equal(canonicalPack('2 × 1.001 kg'),'2x1001g');
 assert.equal(canonicalPack('250 ml 6’s'),'6x250ml');
 assert.equal(canonicalPack('Flour 1/4 kg'),'250g');
});
test('different packs never auto match',()=>{
 const prod={name:'Lucky Me Original',pack_size:'80 g',barcode:null};
 assert.equal(verifyCandidate({name:'Lucky Me Original',size:'60g',brand:'Lucky Me'},prod).match,false);
});
