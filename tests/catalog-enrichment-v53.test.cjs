'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const read=p=>fs.readFileSync(path.resolve(__dirname,'..',p),'utf8');
const matcher=require('../api/public-search.js')._test;
test('wide free product search expands rice, flour, ice cream and local names',()=>{
 assert.equal(matcher.canonicalSearch('Bigas 25kg'),'rice 25kg');
 assert.equal(matcher.canonicalSearch('Harina 1kg'),'flour 1kg');
 assert.equal(matcher.canonicalSearch('Sorbetes 1L'),'ice cream 1L');
 assert.equal(matcher.canonicalSearch('Itlog'),'eggs');
 assert.equal(matcher.canonicalSearch('Icecream'),'ice cream');
 assert.match(read('catalog-tools.js'),/Frozen & Ice Cream/);
});
test('Trusted repeat scans enrich metadata; Owner selling price is never set by scan',()=>{
 const app=read('app.js'),route=read('supabase/functions/catalog-enrich/index.ts');
 const source=read('supabase/functions/_shared/catalog-enrichment.mjs');
 assert.match(app,/db\.functions\.invoke\('catalog-enrich'/);
 assert.match(app,/void linkApprovedBarcode\(product,code\)\.then/);assert.match(app,/void enrichApprovedProduct\(product,code\)/);
 const label=app.slice(app.indexOf('async function recognizeLabel('),app.indexOf('async function recognizeWithCloud('));assert.match(label,/evidenceDecision\(/);assert.doesNotMatch(label,/enrichApprovedProduct\(/);
 assert.match(app,/function matchingUncodedCatalogProduct/);
 assert.match(label,/Label-only recognition is advisory/);
 assert.match(app,/selling_price:latest\.selling_price/);
 assert.match(source,/catalog_enrichment_events/);
 assert.match(route,/auth\.getUser\(token\)/);
 assert.match(route,/enrichCatalogProduct\(db, product/);
 assert.match(source,/db\.from\('products'\)\.update\(next\)/);
 assert.match(source,/if \(!oldCode\)/);
 assert.match(source,/set\('barcode', String\(ref.code\)\)/);
 assert.ok(!source.includes('next.selling_price'));
});
test('brand field is editable by Owner and Staff proposal gets enrichment',()=>{
 const app=read('app.js');
 assert.match(app,/brand:String\(values\.brand/);
 assert.match(app,/brand:f\.brand\.trim/);
 assert.match(read('staff-product-drafts.js'),/catalog-enrich/);
 assert.match(read('staff-product-drafts.js'),/approvedCatalogMatch/);
 assert.match(read('catalog-identity-v65.mjs'),/return choices.length===1/);
});
test('fixed responsive layouts and grocery shortcuts are loaded by PWA',()=>{
 const app=read('app.js'),html=read('index.html'),sw=read('sw.js');
 const version=html.match(/app-build" content="(\d+)"/)?.[1];
 assert.ok(Number(version)>=53);
 assert.ok(html.includes('/layout-search-v53.css?v=53'));
 assert.ok(sw.includes('/layout-search-v53.css?v=53'));
 assert.ok(sw.includes('/app.js?v='+version));
 assert.ok(sw.includes('johairahs-shell-v'+version));
 assert.match(read('layout-search-v53.css'),/overflow-x:clip/);
 assert.match(app,/data-grocery-search/);
});
