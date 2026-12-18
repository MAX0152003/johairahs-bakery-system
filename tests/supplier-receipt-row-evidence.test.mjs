import test from 'node:test';
import assert from 'node:assert/strict';
import {findMatchingReceiptLine,packagingEvidence,detectReceiptPrice} from '../smart-packaging-v63.mjs';
const product={id:'bread',name:'Red Bean Bread',unit:'piece',barcode:'9520000001018'};
const get=(ocrText,rules=[])=>packagingEvidence({product,outerName:'case',ocrText,rules});
const price=text=>detectReceiptPrice(findMatchingReceiptLine(text,product),2,'case');
test('next product row supplies neither selected product conversion nor price',()=>{
 const text='Red Bean Bread\nOrange Soda 24 bottles per case line total ₱960.00';
 assert.equal(findMatchingReceiptLine(text,product),'Red Bean Bread');
 assert.equal(get(text).strength,'unknown');
 assert.equal(price(text).amount,null);
});
test('receipt-wide subtotal is not borrowed even with a verified case rule',()=>{
 const text='Red Bean Bread\nSubtotal ₱960.00';
 const rule={product_id:'bread',outer_name:'case',per_outer:12,per_inner:1,inner_name:'piece',unit_name:'piece'};
 assert.equal(get(text,[rule]).perOuter,12);
 assert.equal(price(text).basis,null);
});
test('unbound continuation requires owner input rather than guessing',()=>{
 const text='Red Bean Bread\n12 pieces per case 2 x ₱30.00 = ₱60.00';
 assert.equal(get(text).strength,'unknown');
 assert.equal(price(text).amount,null);
});
test('same-line conversion and price survive',()=>{
 const text='Red Bean Bread 12 pieces per case line total ₱60.00\nOrange Soda line total ₱960.00';
 assert.equal(get(text).perOuter,12);
 assert.equal(get(text).strength,'receipt-printed');
 assert.equal(price(text).amount,60);
});
test('exact barcode and ambiguous labels keep their safeguards',()=>{
 assert.equal(price('9520000001018 ₱30.00 per case\nSubtotal ₱960.00').amount,30);
 assert.equal(price('Red Bean Bread line total ₱60.00\nRed Bean Bread line total ₱90.00').amount,null);
});
