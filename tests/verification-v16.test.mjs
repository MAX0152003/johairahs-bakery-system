/** V16 verified candidate matching: free local test with no API keys. */
import assert from 'node:assert/strict';
import {verifyCandidate,barcodeEquivalent,validGtin} from '../product-tools.js';
const owner={name:'Example Soda 330ml',pack_size:'330ml',barcode:'0036000291452',aliases:['Soda 330ml']};
assert.equal(validGtin('036000291452'),true);
assert.equal(barcodeEquivalent('036000291452',owner.barcode),true);
const match=verifyCandidate({name:'Example Soda',size:'330ml',barcode:'036000291452'},owner);
assert.equal(match.match,true);
assert.equal(match.confidence,'barcode confirmed');
assert.equal(verifyCandidate({name:'Example Soda',size:'500ml',barcode:'036000291452'},owner).match,false);
assert.equal(verifyCandidate({name:'Example Soda',size:'330ml',barcode:'036000291453'},owner).match,false);
assert.equal(verifyCandidate({name:'Example Soda',size:'330ml',barcode:'12345678'},owner).match,false);
console.log('V16 candidate barcode normalization and conflict tests passed');
