import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import {currentAppBuild,currentAppVersion,compareAppBuild} from '../ui-motion-v310.mjs';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
const html=read('index.html'),worker=read('sw.js'),app=read('app.js'),id=html.match(/name="app-build" content="(\d+)"/)?.[1];
test('single synchronized release identity and explicit release channel',()=>{assert.ok(Number(id)>1000);assert.equal(html.match(/name="app-release-channel" content="([^"]+)"/)?.[1],['1027','1028','1029','1030','1031','1032','1033','1034','1035','1036','1037','1038','1039','1040','1041','1042','1043','1044','1045','1046','1047','1048','1049'].includes(id)?'preview':'production');assert.ok(worker.includes("const APP_BUILD='"+id+"';"));assert.ok(worker.includes("johairahs-shell-v"+id+"-"));const doc={querySelector:()=>({content:id})};assert.equal(currentAppBuild(doc),id);assert.equal(currentAppVersion(doc),'V'+id);assert.match(app,/App version<\/strong><span>\$\{html\(currentAppVersion\(\)\)\}/);assert.match(app,/app-release-channel/);assert.notEqual(compareAppBuild('1000',id),'current')});
test('release asset query versions match service worker; product cache namespaces unchanged',()=>{const expected=id+'00';const paths=[...html.matchAll(/(?:href|src)="(\/[^"]+\?v=\d+)"/g)].map(x=>x[1]).filter(x=>x.endsWith('?v='+expected));assert.ok(paths.length>=5);for(const p of paths)assert.ok(worker.includes("'"+p+"'"),p);for(const x of app.matchAll(/from '\.\/([^']+\?v=\d+)'/g)){if(x[1].endsWith('?v='+expected))assert.ok(worker.includes("'/"+x[1]+"'"),x[1]);}for(const source of [html,app,worker])assert.doesNotMatch(source,/\?v=100000(?=['"])/);assert.ok(worker.includes("const PRODUCT_CUTOUTS='johairahs-verified-product-cutouts-v575'"));assert.ok(worker.includes("const PRODUCT_PHOTOS='johairahs-product-images-v81'"));assert.ok(worker.includes("const SCRIPTS='johairahs-scripts-v81'"));});

test('background product images share three network slots and resume after the worker budget',async()=>{
 const {runInNewContext}=await import('node:vm');
 const handlers=[],saved=new Map(),requests=[];
 const address=(i)=>'https://store.iloilosupermart.com/images/bakery-fixture-'+i+'.png';
 const cache={match:async r=>saved.get(r.url),put:async(r,value)=>{saved.set(r.url,value)},keys:async()=>[]};
 let now=10000,active=0,peak=0;
 runInNewContext(worker,{
  URL,Request,Response,AbortSignal,Date:{now:()=>now},
  self:{location:{origin:'https://bakery.test'},addEventListener(type,handler){if(type==='message')handlers.push(handler)}},
  caches:{open:async()=>cache},
  fetch(request,options){
   assert.ok(options.signal);active++;peak=Math.max(peak,active);
   return new Promise(resolve=>requests.push({url:request.url,finish(ok=true){active--;resolve(new Response('',{status:ok?200:404,headers:{'Content-Type':'image/png'}}));}}));
  },
 });
 const send=urls=>{let work;for(const handler of handlers)handler({data:{type:'JHB_CACHE_CATALOG_IMAGES_V68',urls},waitUntil(promise){work=promise;}});assert.ok(work);return work;};
 const flush=()=>new Promise(resolve=>setImmediate(resolve));
 const first=send([address(1),address(2),address(3),address(4)]);
 const concurrent=send([address(1),address(4),address(5),'https://example.org/photo.png']);
 assert.equal(first,concurrent);
 await flush();
 assert.deepEqual(requests.map(r=>r.url),[address(1),address(2),address(3)]);
 now+=12000;requests[0].finish(false);requests[1].finish();requests[2].finish();await first;
 assert.equal(requests.length,3);
 const second=send([address(1),address(2),address(3),address(4),address(5)]);
 await flush();
 assert.deepEqual(requests.slice(3).map(r=>r.url),[address(4),address(5)]);
 requests[3].finish();requests[4].finish();await second;
 assert.equal(peak,3);assert.equal(saved.size,4);
});
