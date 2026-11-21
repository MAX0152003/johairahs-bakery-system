'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const hybrid=require('../api/hybrid-discovery.js');
const source=pathName=>fs.readFileSync(path.join(__dirname,'..',pathName),'utf8');
const invoke=(handler,req={method:'GET',query:{q:'coke'}})=>new Promise((resolve,reject)=>{
 const res={statusCode:200,headers:{},setHeader(k,v){this.headers[k]=v},end(body=''){resolve({status:this.statusCode,body:JSON.parse(String(body))})}};
 Promise.resolve(handler(req,res)).catch(reject);
});
test('hybrid route validates requests and rejects bad inputs',async()=>{
 assert.equal((await invoke(hybrid,{method:'POST',query:{q:'coke'}})).status,405);
 assert.equal((await invoke(hybrid,{method:'GET',query:{q:'x'}})).status,400);
 assert.equal((await invoke(hybrid,{method:'GET',query:{q:'<script>'}})).status,400);
});
test('web discovery creates safe source-specific destinations with no billable API',()=>{
 const links=hybrid._test.searchLinks('Coca Cola 330ml');
 assert.deepEqual(links.map(x=>x.name),['Google Web','Google Images','Bing Web','DuckDuckGo','Shopee PH','Lazada PH']);
 for(const ref of links){assert.equal(new URL(ref.url).protocol,'https:');assert.ok(!ref.url.includes('javascript:'))}
 assert.equal(hybrid._test.configuredSearx(),null);
});
test('general web results are not auto-approved catalog products or price estimates',async()=>{
 const oldFetch=global.fetch,oldURL=process.env.SEARCH_METASEARCH_URL;
 delete process.env.SEARCH_METASEARCH_URL;
 global.fetch=async url=>{
  assert.match(String(url),/^https:\/\/en\.wikipedia\.org\/w\/rest\.php/);
  return {ok:true,json:async()=>({pages:[{title:'Coca-Cola',key:'Coca-Cola',excerpt:'Soft drink brand'},{title:'Other',key:'Other',excerpt:'Context'}]})};
 };
 try{
  const r=await invoke(hybrid,{method:'GET',query:{q:'Coca Cola test 330ml'}});
  assert.equal(r.status,200);
  assert.equal(r.body.mode,'hybrid_free');
  assert.equal(r.body.web_status,'not_configured');
  assert.equal(r.body.automatic_web_results,false);
  assert.equal(r.body.saved_to_database,false);
  assert.equal(r.body.paid_api_used,false);
  assert.ok(r.body.context_results.length>=1);
  const context=r.body.context_results[0];
  assert.equal(context.kind,'general_context');
  assert.equal(context.eligibility,'not_for_catalog');
  assert.equal(context.publisher,'Wikipedia');
  assert.equal(context.public_price,undefined);
  assert.equal(context.image_url,undefined);
 }finally{
  global.fetch=oldFetch;
  if(oldURL===undefined)delete process.env.SEARCH_METASEARCH_URL;else process.env.SEARCH_METASEARCH_URL=oldURL;
 }
});
test('only structured official and pack-specific records can enter automatic owner-review queue',()=>{
 const code=source('catalog-tools.js');
 assert.match(code,/item\?\.source!=='Open Food Facts'/);
 assert.match(code,/pack\(raw\)!==size/);
 assert.ok(!source('hybrid-product-search-v39.js').includes("db.from("));
});
test('UI keeps web and public product sources separate and uses consistent icons',()=>{
 const index=source('index.html');
 const app=source('app.js');
 assert.ok(index.includes('/hybrid-product-search-v39.js?v=39'));
 assert.ok(index.includes('/hybrid-search-v39.css?v=39'));
 assert.ok(app.includes('publicFactsMarkup(ref)'));
 assert.ok(app.includes("uiIcon('book')"));
 assert.ok(app.includes('state.publicSources=data.sources||[]'));
});
test('paid web providers remain hard-disabled',()=>{
 const code=source('api/public-search.js');
 assert.match(code,/if\(!FREE_AI_ONLY && process\.env\.ENABLE_PAID_SEARCH/);
 assert.ok(code.includes("publication date not independently verified")||code.includes('Publication date not independently verified'));
});

test('Official Open Facts search uses documented legacy keyword endpoint, not v2 full text',()=>{
 const api=source('api/public-search.js');
 assert.ok(api.includes("'/cgi/search.pl?action=process&search_simple=1&json=1&search_terms='"));
 assert.ok(!api.includes("'/api/v2/search?search_terms='"));
 assert.ok(api.includes('keywordSearchTimes.length>=2'));
 assert.ok(api.includes('rate_limited'));
 assert.ok(api.includes('pinoyDocument.expires'));
 assert.ok(!api.includes("const DATE_PINOY = '2026-01-31'"));
});
test('Remote databases are not called from every search input keystroke',()=>{
 const app=source('app.js');
 const start=app.indexOf("$('#scanInput')?.addEventListener('input'");
 const end=app.indexOf("$('#scanInput')?.addEventListener('keydown'",start);
 assert.ok(start>0&&end>start);
 const handler=app.slice(start,end);
 assert.ok(!handler.includes('schedulePublicSearch(state.search)'));
 assert.ok(handler.includes("onlineController?.abort()"));
 assert.ok(app.includes('schedulePublicSearch(q,true)'));
});
