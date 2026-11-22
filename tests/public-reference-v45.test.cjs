'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const read=file=>fs.readFileSync(path.join(root,file),'utf8');

test('V45 launches current UI instead of old cached V42 assets on installed mobile app',()=>{
 const sw=read('sw.js'),index=read('index.html'),app=read('app.js');
 assert.match(sw,/johairahs-shell-v45/);
 assert.match(sw,/johairahs-scripts-v45/);
 assert.ok(!sw.includes("'/app.js?v=42'"));
 assert.ok(sw.includes("'/app.js?v=45'"));
 assert.ok(sw.includes("'/product-modals-v44.css?v=44'"));
 assert.ok(sw.includes("'/public-reference-v45.css?v=45'"));
 assert.ok(sw.includes("'/staff-product-drafts.js?v=45'"));
 assert.ok(index.includes('app-build" content="45"'));
 assert.ok(index.includes('/app.js?v=45'));
 assert.ok(index.includes('/public-reference-v45.css?v=45'));
 assert.ok(app.includes("staff-product-drafts.js?v=45"));
});
test('Only product, pack size, one detail, price and essential actions appear in current popup',()=>{
 const app=read('app.js');
 const start=app.indexOf('function priceDetailView(){');
 const end=app.indexOf('if(state.aiReference&&!p)',start);
 assert.ok(start>-1&&end>start);
 const html=app.slice(start,end);
 assert.match(html,/data-reference-image/);
 assert.match(html,/publicPhoto\(ref,'hero'\)/);
 assert.match(html,/ref\.quantity\|\|extractPack\(ref\.product_name\)/);
 assert.match(html,/publicShortDetail\(ref\)/);
 assert.match(html,/publicPriceDetail\(ref\)/);
 assert.match(html,/id="estimateReference"/);
 assert.match(html,/id="proposePublicReference"/);
 assert.doesNotMatch(html,/referenceEvidenceMarkup/);
 assert.doesNotMatch(html,/publicFactsMarkup/);
 assert.doesNotMatch(html,/reference-warning/);
});
test('Picture must fit inside the center stage without overspill or cropping',()=>{
 const css=read('public-reference-v45.css');
 assert.match(css,/\.product-detail-dialog\.compact-reference-dialog \.current-product \.product-display-stage\.reference-stage/);
 assert.match(css,/contain:layout paint/);
 assert.match(css,/overflow:hidden!important/);
 assert.match(css,/object-fit:contain!important/);
 assert.match(css,/object-position:center center!important/);
 assert.match(css,/max-height:100%!important/);
 assert.match(css,/transform:none!important/);
 assert.match(css,/position:static!important/);
 assert.ok(!css.includes('object-fit:cover'));
});
test('No giant missing-price dash or invented currency in product reference details',()=>{
 const app=read('app.js');
 assert.match(app,/function publicPriceDetail\(ref\)/);
 assert.match(app,/entry\.currency==='PHP'/);
 assert.match(app,/available\?peso\(amount\):'Price unavailable'/);
 assert.match(app,/reference-unavailable/);
 assert.match(app,/safeReferenceUrl\(entry\?\.source_url\)/);
 const css=read('public-reference-v45.css');
 assert.match(css,/\.reference-amount\.reference-unavailable/);
});
test('Compatibility style hides obsolete ingredient tables and lengthy source/confidence cards',()=>{
 const css=read('public-reference-v45.css');
 assert.match(css,/\.reference-product \.reference-evidence/);
 assert.match(css,/\.reference-product \.public-facts-sheet/);
 assert.match(css,/\.reference-product \.reference-warning/);
 assert.match(css,/display:none!important/);
});
