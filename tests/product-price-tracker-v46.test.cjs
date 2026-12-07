'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
const history=require('../api/price-trends.js');
const normal=require('../lib/public-product-match.js');
const barcode='5449000000996';
const request=(query={barcode},method='GET')=>new Promise((resolve,reject)=>{
 const res={statusCode:200,headers:{},setHeader(k,v){this.headers[k]=v},end(raw){resolve({status:this.statusCode,body:JSON.parse(raw)})}};
 Promise.resolve(history({method,query},res)).catch(reject);
});

test('validate barcode and reject mutating requests',async()=>{
 assert.equal((await request({barcode:'hello'})).status,400);
 assert.equal((await request({barcode},'POST')).status,405);
 assert.ok(normal.codePattern.test(barcode));
});
test('reject fake pricing, bad dates, wrong barcode, foreign currency, and weights',()=>{
 const sample=[
  {id:100,date:'2026-11-10',price:19.50,currency:'PHP',product_code:barcode,price_per:'UNIT',location:{osm_name:'PH test shop'}},
  {id:101,date:'2026-10-10',price:18.25,currency:'PHP',product_code:barcode,price_per:'UNIT'},
  {id:101,date:'2026-10-10',price:18.25,currency:'PHP',product_code:barcode,price_per:'UNIT'},
  {id:102,date:'2026-11-18',price:5,currency:'USD',product_code:barcode,price_per:'UNIT'},
  {id:103,date:'2026-11-18',price:50,currency:'PHP',product_code:'9999999999999',price_per:'UNIT'},
  {id:104,date:'2026-11-18',price:5,currency:'PHP',product_code:barcode,price_per:'KILOGRAM'},
  {id:105,date:'2026-02-30',price:5,currency:'PHP',product_code:barcode,price_per:'UNIT'},
  {id:106,date:'2099-12-31',price:6,currency:'PHP',product_code:barcode,price_per:'UNIT'},
  {id:107,date:'2026-11-02',price:-2,currency:'PHP',product_code:barcode,price_per:'UNIT'},
  {id:108,date:'2026-11-07',price:12,currency:'PHP',product_code:barcode,duplicate_of:5}
 ];
 const rows=history._test.normalizeObservations(sample,barcode);
 assert.equal(rows.length,2);
 assert.deepEqual(rows.map(r=>r.price),[19.5,18.25]);
 assert.ok(rows.every(r=>r.source==='Open Prices'));
 assert.ok(rows.every(r=>r.source_url.startsWith('https://prices.openfoodfacts.org/')));
});
test('history endpoint returns community price evidence without paid API or store prices',async()=>{
 const orig=global.fetch;
 global.fetch=async(url)=>{
  const u=new URL(url);
  assert.equal(u.hostname,'prices.openfoodfacts.org');
  assert.equal(u.searchParams.get('product_code'),barcode);
  assert.equal(u.searchParams.get('currency'),'PHP');
  return {ok:true,json:async()=>({items:[
   {date:'2026-10-02',price:30,currency:'PHP',product_code:barcode,price_per:'UNIT',id:770},
   {date:'2026-09-02',price:25,currency:'PHP',product_code:barcode,price_per:'UNIT',id:771}
  ]})};
 };
 try{
  const out=await request();
  assert.equal(out.status,200);
  assert.equal(out.body.count,2);
  assert.deepEqual(out.body.range,{min:25,max:30});
  assert.equal(out.body.latest.date,'2026-10-02');
  assert.equal(out.body.paid_api_used,false);
  assert.match(out.body.note,/not a current store selling price/);
 }finally{global.fetch=orig}
});
test('product results use four official databases and never trust web snippets as store prices',()=>{
 const api=read('api/public-search.js'),helpers=read('product-assist.js');
 for(const name of ['Open Food Facts','Open Beauty Facts','Open Pet Food Facts','Open Products Facts'])
  assert.ok(api.includes(name));
 assert.ok(api.includes('keywordSearchTimes.length>=60'));
 assert.ok(api.includes('slice(0,36)'));
 assert.ok(helpers.includes("price.currency!=='PHP'"));
 assert.ok(helpers.includes("['observed','suggested','retailer','wholesale_case']"));
 assert.match(api,/if\(!FREE_AI_ONLY\s*&&\s*process\.env\.ENABLE_PAID_SEARCH/);
});
test('retail website links are product-only, history stays collapsed and triggered on user action',()=>{
 const app=read('app.js'),index=read('index.html'),css=read('product-search-v46.css');
 assert.ok(app.includes("function displayReadyPublicReference("));
 assert.ok(!app.includes("function productRetailLinks("));
 assert.ok(read('api/public-search.js').includes('lazadaSearch(lookup'));
 assert.ok(read('api/public-search.js').includes('staLuciaSearch(lookup'));
 assert.ok(app.includes("function productPriceTools(ref)"));
 assert.ok(app.includes('<details class="product-price-tools"'));
 assert.ok(app.includes("if(details.open)void hydratePriceTools(details)"));
 assert.ok(app.includes("'/api/price-trends?barcode='"));
 assert.ok(!app.includes('Search more product listings'));
 assert.ok(!app.includes('Wider web discovery'));
 assert.ok(index.includes('product-search-v46.css?v=46'));
 assert.match(index,/app\.js\?v=\d+/);
 assert.match(css,/price-history-list/);
});
test('offline app shell and Render preview include new search and price API',()=>{
 const sw=read('sw.js'),version=read('index.html').match(/app-build" content="(\d+)"/)?.[1];
 assert.ok(version);
 assert.ok(sw.includes('johairahs-shell-v'+version));
 assert.ok(sw.includes("'"+read('index.html').match(/src="(\/app\.js\?v=\d+)"/)[1]+"'"));
 assert.ok(read('sw.js').includes("'/product-search-v46.css?v=46'"));
 assert.ok(read('server.js').includes("url.pathname==='/api/price-trends'"));
});
