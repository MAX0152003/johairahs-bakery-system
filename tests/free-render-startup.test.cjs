'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const origin='https://johairahs-bakery-ai-preview.onrender.com';
const swSource=fs.readFileSync(path.join(__dirname,'..','sw.js'),'utf8');
const shellCache=swSource.match(/const CACHE='([^']+)'/)[1];
const appBuild=swSource.match(/const APP_BUILD='(\d+)'/)?.[1]||shellCache.split('-v').pop();
const appScript=swSource.match(/'([^']*\/app\.js\?v=\d+)'/)[1];
function worker(){
 const handlers=new Map(),stored=new Map(),requests=[];
 const normalize=value=>new URL(typeof value==='string'?value:value.url,origin).href;
 const key=(name,value)=>name+':'+normalize(value);
 const caches={
  open:async name=>({
   match:async request=>stored.get(key(name,request))?.clone(),
   put:async(request,response)=>{stored.set(key(name,request),response.clone())},
   addAll:async()=>{},
   keys:async()=>[]
  }),
  match:async request=>{
   for(const [k,response] of stored)if(k.endsWith(':'+normalize(request)))return response.clone();
  },
  keys:async()=>[],
  delete:async()=>true
 };
 let responder=async()=>new Response('live',{status:200});
 const fetch=(request,options)=>{requests.push([request,options]);return responder(request,options)};
 const self={location:{origin},addEventListener:(kind,callback)=>handlers.set(kind,callback),
  clients:{claim:async()=>{}},skipWaiting:async()=>{}};
 vm.runInNewContext(swSource,{
  self,caches,fetch,Response,URL,AbortSignal,console,setTimeout,clearTimeout
 },{filename:'sw.js'});
 return {
  handlers,caches,requests,setResponder:fn=>{responder=fn},
  emit(request){
   const event={request,promise:null,waits:[],respondWith(p){this.promise=Promise.resolve(p)},
    waitUntil(p){this.waits.push(Promise.resolve(p))}};
   handlers.get('fetch')(event);return event;
  }
 };
}
test('repeat visit serves cached bakery HTML rather than Render wake page',async()=>{
 const w=worker(),cache=await w.caches.open(shellCache);
 const original=`<!doctype html><meta name="app-build" content="${appBuild}"><div id="app"></div>`;
 await cache.put('/index.html',new Response(original,{headers:{'Content-Type':'text/html'}}));
 w.setResponder(async()=>new Response('<title>Render Application Loading</title>',{
  headers:{'Content-Type':'text/html'}
 }));
 const event=w.emit({method:'GET',url:origin+'/',mode:'navigate',destination:'document'});
 assert.equal(await (await event.promise).text(),original);
 await Promise.all(event.waits);
 assert.equal(await (await cache.match('/index.html')).text(),original);
});
test('navigation refresh accepts only actual bakery HTML, not platform splash',async()=>{
 const w=worker(),cache=await w.caches.open(shellCache);
 await cache.put('/index.html',new Response('old app'));
 const current=`<meta name="app-build" content="${appBuild}"><div id="app"></div>`;
 w.setResponder(async()=>new Response(current,{headers:{'Content-Type':'text/html'}}));
 const event=w.emit({method:'GET',url:origin+'/index.html',mode:'navigate',destination:'document'});
 assert.equal(await (await event.promise).text(),current);
 await Promise.all(event.waits);
 assert.equal(await (await cache.match('/index.html')).text(),current);
});
test('cached application JS does not request sleeping Render',async()=>{
 const w=worker(),cache=await w.caches.open(shellCache);
 await cache.put(appScript,new Response('cached bakery app'));
 const event=w.emit({method:'GET',url:origin+appScript,mode:'cors',destination:'script'});
 assert.equal(await (await event.promise).text(),'cached bakery app');
 assert.equal(w.requests.length,0);
});
test('private calls and live catalog searches are never served from public cache',()=>{
 const w=worker();
 for(const url of ['/api/public-search?q=4801981118571','/api/health','/auth/callback']){
  const event=w.emit({method:'GET',url:origin+url,mode:'cors',destination:'fetch'});
  assert.equal(event.promise,null);
 }
});

test('offline hard reload uses the complete saved shell when fetch fails',async()=>{const w=worker(),cache=await w.caches.open(shellCache);const content='<meta name="app-build" content="'+appBuild+'"><div id="app"></div>';await cache.put('/index.html',new Response(content,{headers:{'Content-Type':'text/html'}}));w.setResponder(async()=>{throw Error('offline')});const e=w.emit({method:'GET',url:origin+'/',mode:'navigate',destination:'document'});assert.equal(await (await e.promise).text(),content);});
test('worker does not serve a newer HTML version against older cached dependencies',async()=>{const w=worker(),cache=await w.caches.open(shellCache);const current='<meta name="app-build" content="'+appBuild+'"><div id="app"></div>';await cache.put('/index.html',new Response(current,{headers:{'Content-Type':'text/html'}}));w.setResponder(async()=>new Response('<meta name="app-build" content="99999"><div id="app"></div>',{headers:{'Content-Type':'text/html'}}));const e=w.emit({method:'GET',url:origin+'/',mode:'navigate',destination:'document'});assert.equal(await (await e.promise).text(),current);});