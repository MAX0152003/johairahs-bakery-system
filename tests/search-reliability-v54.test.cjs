'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=p=>fs.readFileSync(path.resolve(__dirname,'..',p),'utf8');
test('Server exposes only public reference endpoints across both preview hosts',()=>{
 const code=read('server.js');
 assert.ok(code.includes("res.setHeader('Access-Control-Allow-Origin','*')"));
 for(const api of ['/api/public-search','/api/public-image','/api/price-trends'])assert.ok(code.includes("'"+api+"'"));
 const allow=code.slice(code.indexOf("if(['/api/public-search'"),code.indexOf("if(url.pathname==='/api/image-proxy')"));
 assert.ok(!allow.includes('/api/ai-workforce'));
});
test('Static preview HTML fallback reaches the AI search service',async()=>{
 const source=read('product-assist.js');
 const chunk=source.slice(source.indexOf('const publicSearchBackend='),source.indexOf('export async function searchPublicProducts'));
 const requests=[];
 const context={window:{location:{origin:'https://johairahs-bakery-preview.onrender.com'}},
  fetch:async url=>{
   requests.push(String(url));
   return requests.length===1?
    {ok:true,headers:{get:()=> 'text/html'},json:async()=>({})}:
    {ok:true,headers:{get:()=> 'application/json'},json:async()=>({products:[{code:'4801234567890'}],sources:['Open Food Facts'],source_status:'ok'})};
  },
  AbortController,DOMException,URLSearchParams,setTimeout,clearTimeout,Error};
 vm.createContext(context);vm.runInContext(chunk+'\nthis.getJSON=getJSON;',context);
 const result=await context.getJSON('/api/public-search?q=rice');
 assert.equal(result.products.length,1);
 assert.deepEqual(requests,[
  '/api/public-search?q=rice',
  'https://johairahs-bakery-ai-preview.onrender.com/api/public-search?q=rice'
 ]);
});
test('Canceled searches never trigger an old-query fallback',async()=>{
 const source=read('product-assist.js');
 const chunk=source.slice(source.indexOf('const publicSearchBackend='),source.indexOf('export async function searchPublicProducts'));
 const requests=[],parent=new AbortController();
 const context={window:{location:{origin:'https://johairahs-bakery-preview.onrender.com'}},
  fetch:async url=>{requests.push(String(url));parent.abort();throw Error('canceled')},
  AbortController,DOMException,URLSearchParams,setTimeout,clearTimeout,Error};
 vm.createContext(context);vm.runInContext(chunk+'\nthis.getJSON=getJSON;',context);
 await assert.rejects(context.getJSON('/api/public-search?q=milk',{signal:parent.signal}));
 assert.equal(requests.length,1);
});
test('Slow third-party providers resolve to explicit timeout without hanging the handler',async()=>{
 const deadline=require('../api/public-search.js')._test.deadline;
 assert.equal(await deadline(new Promise(()=>{}),8,'source_timeout'),'source_timeout');
 assert.equal(await deadline(Promise.resolve('products'),300,'timeout'),'products');
 const code=read('api/public-search.js'),app=read('app.js');
 assert.ok(code.includes("source_status:'source_timeout'"));
 assert.ok(app.includes('id="retryPublicSearch"'));
 assert.ok(app.includes('Retry internet search'));
});
test('New cache version preserves catalog price safeguards',()=>{
 const html=read('index.html'),sw=read('sw.js'),app=read('app.js');
 const version=html.match(/app-build" content="(\d+)"/)?.[1];
 assert.ok(Number(version)>=54);
 assert.ok(html.includes('/app.js?v='+version));
 assert.ok(sw.includes('/app.js?v='+version));
 assert.ok(sw.includes('johairahs-shell-v'+version));
 assert.ok(app.includes('Owner-approved catalog'));
 assert.ok(app.includes('selling_price:latest.selling_price'));
});
