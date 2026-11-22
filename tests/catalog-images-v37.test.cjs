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
test('product image mode is automatic and no manual 2D/3D buttons are created',()=>{
 const js=content('product-image-ai-v37.js');
 assert.ok(js.includes("modeFor(name)"));
 assert.ok(js.includes("dimensional.test(text)?'3d':'2d'"));
 assert.ok(js.includes("querySelectorAll('.product-view-modes')"));
 assert.ok(!js.includes("createElement('button')"));
 assert.ok(!js.includes('aria-pressed'));
 assert.ok(!js.includes('canvas'));
});
test('latest release loads automatic image rules and hides the legacy controls',()=>{
 const html=content('index.html');
 const css=content('catalog-image-v37.css');
 assert.ok(html.includes('/catalog-image-v37.css?v=38'));
 assert.ok(html.includes('/product-image-ai-v37.js?v=38'));
 assert.match(content('app.js'),/import \{openProductProposal\} from '\.\/staff-product-drafts\.js\?v=\d+'/);
 assert.ok(css.includes('.product-view-modes{display:none!important}'));
});
