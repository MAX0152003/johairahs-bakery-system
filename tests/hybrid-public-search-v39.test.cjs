'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const content=file=>fs.readFileSync(path.join(root,file),'utf8');
const search=require('../api/public-search.js');

test('V40 public search UI lists products instead of dictionary/web discovery',()=>{
 const html=content('index.html'),app=content('app.js'),server=content('server.js');
 assert.ok(!html.includes('/hybrid-product-search-v39.js'));
 assert.ok(!html.includes('/hybrid-search-v39.css'));
 assert.match(html,/type="module" src="\/app\.js\?v=\d+"/);
 assert.ok(!app.includes('Wider web discovery'));
 assert.ok(!app.includes('More public results'));
 assert.ok(!app.includes('id="googleWebSearch"'));
 assert.ok(!app.includes("$('#googleWebSearch')"));
 assert.ok(app.includes('Public product references'));
 assert.ok(app.includes('id="combinedResults"')&&app.includes('<h3>Results</h3>'));
 assert.ok(app.includes('data-reference='));
 assert.ok(!server.includes('hybrid-discovery'));
});

test('Public product reference source, barcode, package and price provenance remain',()=>{
 const api=content('api/public-search.js');
 const app=content('app.js');
 assert.match(api,/world\.openfoodfacts\.org/);
 assert.match(api,/world\.openbeautyfacts\.org/);
 assert.match(api,/world\.openproductsfacts\.org/);
 assert.match(api,/prices\.openfoodfacts\.org/);
 assert.ok(api.includes('match_confidence'));
 assert.ok(api.includes('information_quality'));
 assert.ok(app.includes('publicFactsMarkup(ref)'));
 assert.ok(app.includes('product_source_url'));
 assert.ok(app.includes('source_facts'));
 assert.ok(app.includes('Owner-approved catalog'));
 assert.ok(app.includes('product_source_url'));
});

test('No invented matches and no paid search are enabled',()=>{
 const api=content('api/public-search.js');
 const item=search._test;
 assert.equal(item.sameBarcode('012345678905','9999999999999'),false);
 assert.equal(item.score('Sprite Lemon Lime 330 ml','Sprite Lemon Lime 330 ml')>0,true);
 assert.equal(item.score('Sprite Lemon Lime 500 ml','Sprite Lemon Lime 330 ml'),0);
 assert.match(api,/if\(!FREE_AI_ONLY\s*&&\s*process\.env\.ENABLE_PAID_SEARCH/);
 assert.ok(!api.includes("const DATE_PINOY = '2026-01-31'"));
});

test('V41 restores old live product list with safe idle delay',()=>{
 const app=content('app.js');
 const start=app.indexOf("$('#scanInput')?.addEventListener('input'");
 const end=app.indexOf("$('#scanInput')?.addEventListener('keydown'",start);
 assert.ok(start>0&&end>start);
 const handler=app.slice(start,end);
 assert.ok(handler.includes('updateLookupUI();schedulePublicSearch(state.search)'));
 assert.match(app,/onlineTimer=setTimeout\(\(\)=>searchExternal\(q,refresh\),immediate\?0:\d+\)/);
 assert.ok(app.includes('schedulePublicSearch(q,true)'));
 assert.ok(app.includes('public-reference-visual'));
 assert.ok(app.includes('reference-row-copy'));
 assert.ok(app.includes('Source &amp; confidence'));assert.match(app,/sourceLink\(ref.product_source_url\|\|ref.source_url/);
 assert.ok(!app.includes('public-source-confidence'));
 assert.ok(!app.includes('wider web links below'));
});

test('Free product source search respects rate limits and caching',()=>{
 const api=content('api/public-search.js');
 assert.ok(api.includes("'/cgi/search.pl?action=process&search_simple=1&json=1&search_terms='"));
 assert.ok(api.includes('keywordSearchTimes.length>=60'));
 assert.ok(api.includes('rate_limited'));
 assert.ok(api.includes('pinoyDocument.expires'));
});

test('Product reference suggestions require strong evidence and Owner review',()=>{
 const code=content('catalog-tools.js');
 assert.match(code,/item\?\.source!=='Open Food Facts'/);
 assert.match(code,/pack\(raw\)!==size/);
 const app=content('app.js');
 assert.ok(app.includes('openProductProposal'));
 assert.ok(!app.includes("db.rpc('save_discovered_products'"));
 assert.ok(app.includes("submission_action")||content('staff-product-drafts.js').includes('explicit_staff_estimate'));
});
