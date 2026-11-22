'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const fromRoot=file=>fs.readFileSync(path.resolve(__dirname,'..',file),'utf8');
test('catalog displays approved product photos without automatic zoom/crop',()=>{
 const studio=fromRoot('catalog-photo-studio-v33.js');
 assert.ok(!studio.includes('ctx.drawImage(bitmap,0,0,w,h)'),'Destructive image cropping must stay disabled');
 assert.ok(!studio.includes('URL.createObjectURL(result)'),'Catalog should use the original product image');
 assert.ok(studio.includes('data-studio-original'),'Legacy cached cutouts must be restored');
});
test('all product catalog and detail images use full contain fit',()=>{
 const css=fromRoot('catalog-full-image-v36.css');
 assert.ok(css.includes('object-fit:contain!important'));
 assert.ok(css.includes('object-position:50% 50%!important'));
 assert.ok(css.includes('.product-detail-dialog.catalog-approved-dialog .product-display-stage img'));
 assert.ok(css.includes('transform:none!important'));
});
test('latest full-product CSS and verified photo recovery are linked without Photo Library',()=>{
 const index=fromRoot('index.html');
 assert.ok(index.includes('catalog-full-image-v36.css?v=36'));
 assert.ok(index.includes('photo-recovery-v70.css?v=70'));
 assert.ok(!index.includes('catalog-photo-studio-v33.js'));
 assert.ok(index.includes('product-image-white-v69.css?v=69'));
 assert.ok(fromRoot('app.js').includes('resolveProductPhoto'));
});
