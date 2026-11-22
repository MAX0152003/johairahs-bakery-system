'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const read=filename=>fs.readFileSync(path.join(__dirname,'..',filename),'utf8');

test('V44 public reference popup matches the approved compact hierarchy',()=>{
 const app=read('app.js'),a=app.indexOf('function priceDetailView(){'),b=app.indexOf('function lookupPage(){',a);
 const view=app.slice(a,b),reference=view.slice(0,view.indexOf('if(state.aiReference'));
 assert.match(reference,/reference-product reference-compact/);
 assert.match(reference,/data-reference-image/);
 assert.match(reference,/publicPhoto\(ref,'hero'\)/);
 assert.match(reference,/ref\.quantity\|\|extractPack\(ref\.product_name\)/);
 assert.match(reference,/publicShortDetail\(ref\)/);
 assert.match(reference,/publicPriceDetail\(ref\)/);
 assert.match(reference,/compact-estimate-form/);
 assert.match(reference,/id="proposePublicReference"/);
 assert.ok(!reference.includes('referenceEvidenceMarkup(ref)'));
 assert.ok(!reference.includes('publicFactsMarkup(ref)'));
 assert.ok(!reference.includes('reference-warning'));
});
test('Price source is still linked and clearly not an Owner-approved price',()=>{
 const app=read('app.js');
 assert.match(app,/function publicPriceDetail\(ref\)/);
 assert.match(app,/safeReferenceUrl\(entry\?\.source_url\)/);
 assert.match(app,/target="_blank" rel="noopener noreferrer"/);
 assert.match(app,/Your estimate · not approved/);
 assert.match(app,/sourceType\+' · '\+sourceName/);
 assert.ok(!app.includes("const label='Approved store selling price'"));
});
test('Public detail photo uses contain, no destructive zoom or manual 3D buttons',()=>{
 const css=read('product-modals-v44.css');
 assert.match(css,/\.reference-compact \.reference-stage img\.public-photo\.hero/);
 assert.match(css,/object-fit:contain!important/);
 assert.match(css,/object-position:center center!important/);
 assert.match(css,/transform:none!important/);
 assert.match(css,/\.compact-reference-dialog \.detail-dialog-header/);
 assert.match(css,/\.reference-compact \.reference-propose-button/);
});
test('Staff proposal reuses real form fields in approved photo-first layout',()=>{
 const s=read('staff-product-drafts.js');
 assert.match(s,/staff-smart-hero/);
 assert.match(s,/form\.prepend\(hero\)/);
 assert.match(s,/detailFields\.prepend\(field\('product_name'\)\.closest\('label'\)\)/);
 assert.match(s,/form\.insertBefore\(scanGuide,submit\)/);
 assert.match(s,/scanGuide\.open=true/);
 assert.match(s,/staff-smart-filled-badge/);
 assert.match(s,/function refreshHero\(\)/);
 assert.match(s,/staff-guide-chips/);
 assert.match(s,/photoQualityNote\.dataset\.condition/);
 assert.match(s,/Submit for Owner approval/);
 assert.match(s,/status:'pending'/);
});
test('V44 asset versions are connected and style applies last',()=>{
 const html=read('index.html');
 assert.match(html,/\/product-modals-v44\.css\?v=44/);
 assert.match(html,/\/app\.js\?v=44/);
 const index=html.indexOf('/product-modals-v44.css?v=44');
 assert.ok(index>html.indexOf('/catalog-image-v37.css?v=38'));
 assert.match(read('app.js'),/staff-product-drafts\.js\?v=44/);
});
test('Suggest Product does not auto-authorize inventory or invent prices',()=>{
 const s=read('staff-product-drafts.js'),a=read('product-assist.js');
 assert.match(s,/db\.from\('staff_price_estimates'\)\.insert/);
 assert.ok(!s.includes("db.from('products').insert"));
 assert.match(a,/best:wantedPack&&exact\.length===1&&!ambiguous/);
 assert.match(a,/price\.currency!=='PHP'/);
 assert.match(s,/not an approved store price/);
});
