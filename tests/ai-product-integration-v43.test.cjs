'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const read=filename=>fs.readFileSync(path.join(__dirname,'..',filename),'utf8');
const matches=require('../lib/public-product-match.js');

test('AI-assisted product form offers an automatic source-backed workflow',()=>{
 const s=read('staff-product-drafts.js');
 assert.match(s,/draftLocalHints/);
 assert.match(s,/fillLocalHints\(\)/);
 assert.match(s,/setValue\('barcode',label\.barcode\)/);
 assert.match(s,/readProductLabel\(image\)/);
 assert.match(s,/readBarcodeFromPhoto\(image\)/);
 assert.match(s,/draftMatches\(result\.products,input\)/);
 assert.match(s,/fetchReferenceDetails\(item,\{image,price\}\)/);
 assert.match(s,/photoQualityNote\.dataset\.condition/);
 assert.match(s,/Scan Quality Guide/);
 assert.match(s,/referencePrice\(matched\)/);
 assert.match(s,/Owner approval/);
});
test('Never auto-fill product price, image or barcode from ambiguous name alone',()=>{
 const s=read('product-assist.js');
 assert.match(s,/best:wantedPack&&exact\.length===1&&!ambiguous/);
 assert.match(s,/export function draftLocalHints/);
 assert.match(s,/extractPack\(product\)/);
 assert.match(s,/confidence==='unknown'/);
 assert.match(s,/return \{pack_size:pack\?'':parsedPack/);
 assert.match(s,/\['observed','suggested','retailer','wholesale_case'\]/);
});
test('Internet photo matches require correct exact barcode or exact name + package size',()=>{
 assert.equal(matches.matchIdentity(
  {product_name:'Sprite 330 ml',brands:'Sprite',quantity:'330 ml',code:'5449000000996'},
  {product_name:'Sprite 500 ml',brands:'Sprite',quantity:'500 ml',code:'5449000000996'}),'');
 assert.equal(matches.matchIdentity(
  {product_name:'Sprite 330 ml',brands:'Sprite',quantity:'330 ml'},
  {product_name:'Sprite 330 ml',brands:'Sprite',quantity:'330 ml'}),'name_and_pack_size');
 assert.equal(matches.matchIdentity(
  {product_name:'Sprite 330 ml',brands:'Sprite',quantity:'330 ml',code:'5449000000996'},
  {product_name:'Sprite 330 ml',brands:'Sprite',quantity:'330 ml',code:'9999999999999'}),'');
});
test('Public search progressively attaches photos/prices with bounded requests and iOS fallback',()=>{
 const s=read('app.js');
 assert.match(s,/while\(budget\.active<2&&budget\.started<8/);
 assert.match(s,/typeof IntersectionObserver==='undefined'\?null/);
 assert.match(s,/extractPack\(ref\.product_name\)/);
 assert.match(s,/fetchReferenceDetails\(ref,\{image,price,exclude\}\)/);
 assert.match(s,/card\.querySelector\('\.public-reference-visual'\)\.innerHTML=publicPhoto\(ref\)/);
 assert.match(s,/card\.querySelector\('\.reference-row-price'\)\.innerHTML=publicReferencePrice\(ref\)/);
 assert.match(s,/brokenReferencePhotos\.add\(url\)/);
});
test('Only source-backed PHP amounts can autofill proposed prices and Owner must approve',()=>{
 const s=read('product-assist.js'),form=read('staff-product-drafts.js');
 assert.match(s,/price\.currency!=='PHP'/);
 assert.match(s,/!safeReferenceUrl\(price\.source_url\)/);
 assert.match(s,/price\.price_per!=='UNIT'/);
 assert.match(form,/public reference only/);
 assert.match(form,/status:'pending'/);
 assert.match(form,/!Number\.isFinite\(amount\)/);
});
test('Scan quality guide is active and gives readable camera and photo feedback',()=>{
 const s=read('app.js'),guide=read('scan-assist.js'),styles=read('ui-integration-v32.css');
 assert.match(s,/scan-live-status/);assert.doesNotMatch(s,/class="scan-guide-tips"/);
 assert.match(s,/scanQualitySampler\(\)/);
 assert.match(s,/updateTip\(quality\.hint,quality\.condition\)/);
 assert.match(guide,/condition='glare'/);
 assert.match(guide,/condition='moving'/);
 assert.match(styles,/\.staff-photo-quality/);
 assert.match(styles,/\.scan-guide-tips/);
});
test('No paid generative inference, and catalog sale prices remain independent',()=>{
 const mode=require('../api/free-ai-policy.js');
 assert.equal(mode.FREE_AI_ONLY,true);
 assert.equal(mode.hostedGenerativeAI,false);
 const form=read('staff-product-drafts.js');
 assert.ok(!form.includes("db.from('products').insert"));
 assert.ok(form.includes("db.from('staff_price_estimates').insert"));
});
