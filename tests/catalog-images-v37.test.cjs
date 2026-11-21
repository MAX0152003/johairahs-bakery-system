'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const content=file=>fs.readFileSync(path.join(root,file),'utf8');
test('inner image square is removed; the outer card still exists',()=>{
 const css=content('catalog-image-v37.css');
 assert.match(css,/\.staff-catalog-page \.staff-product-tile \.store-product-visual\s*\{/);
 assert.match(css,/background:transparent!important/);
 assert.match(css,/border:0!important/);
 assert.match(css,/object-fit:contain!important/);
 assert.ok(!css.includes('object-fit:cover!important'));
});
test('full approved product is never cropped by background processing',()=>{
 const code=content('product-tools.js');
 assert.match(code,/removeBackground=false/);
 assert.ok(!code.includes('cut.getContext'));
 assert.match(code,/ctx\.putImageData\(data,0,0\)/);
 assert.match(code,/return output\(false,'product-edge-uncertain'\)/);
});
test('Staff chooses background removal and sees original-safe preview',()=>{
 const code=content('staff-product-drafts.js');
 assert.ok(code.includes('id="staffRemoveBackground"'));
 assert.ok(code.includes('staff-upload-preview'));
 assert.ok(code.includes("if(backgroundChoice.checked)try"));
 assert.ok(code.includes("Original photo retained"));
});
test('3D is only a reversible visual effect with no image conversion',()=>{
 const js=content('product-image-ai-v37.js');
 assert.ok(js.includes("'3d'"));
 assert.ok(js.includes("'2d'"));
 assert.ok(js.includes("aria-pressed"));
 assert.ok(!js.includes('canvas'));
});
test('current release includes new image styles and controls',()=>{
 const html=content('index.html');
 assert.ok(html.includes('/catalog-image-v37.css?v=37'));
 assert.ok(html.includes('/product-image-ai-v37.js?v=37'));
 assert.ok(html.includes('/staff-product-drafts.js?v=37'));
});
