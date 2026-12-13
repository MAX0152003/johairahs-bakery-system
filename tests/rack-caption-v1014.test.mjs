import test from 'node:test';
import assert from 'node:assert/strict';
import {rackCaptionSize1014} from '../rack-v864.mjs';

test('same product pack is not repeated in the Staff showcase caption',()=>{
 assert.equal(rackCaptionSize1014("Roger's Tru-Mayo All Purpose Dressing 3.5L",'3.5 L'),'');
 assert.equal(rackCaptionSize1014('Smart Dishwashing Paste Kalamansi 200g','200 g'),'');
 assert.equal(rackCaptionSize1014('Lampein Medium (15 pieces)','15 pcs'),'');
});
test('different values, useful size notes and ambiguous quantities stay visible',()=>{
 for(const [name,size] of [
  ['Dishwashing Paste 1200g','200 g'],
  ['Dressing 3.5 L','1.8 L'],
  ['Pack 500 g','500 g × 2'],
  ['Dishwashing Paste','200 g'],
  ['Paste 200ml','200 g'],
  ['Dressing','Check size'],
 ])assert.equal(rackCaptionSize1014(name,size),size);
});
