import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const worker=readFileSync(new URL('../sw.js',import.meta.url),'utf8');
const publicCode=worker.slice(worker.indexOf('const OPTIONAL_WARM_BUDGET_MS='),worker.indexOf('// Install only after'));
const optionalCode=worker.slice(worker.indexOf('let optionalWarm598='),worker.indexOf("self.addEventListener('message',event=>{if(event.data?.type==='JHB_RELEASE_INFO'"));
function fixture(){
 let now=0,publicSlow=true,missing=false;
 const calls=[],stores=new Map(),staticPaths=['/optional-a.js','/optional-b.js'];
 const response=(type='text/javascript',body='export const x=1')=>({ok:true,headers:{get:()=>type},clone(){return this},text:async()=>body});
 const caches={open:async name=>{
  if(!stores.has(name))stores.set(name,new Map());
  const m=stores.get(name);
  return {match:async p=>m.get(p),put:async(p,r)=>m.set(p,r),keys:async()=>[...m.keys()].map(k=>({url:new URL(k,'https://fixture.invalid').href}))};
 }};
 const fetch=async(path,{signal})=>{
  calls.push({path,deadline:now+signal.ms});
  if(publicSlow&&String(path).startsWith('https:')){
   now+=signal.ms;throw Error('simulated stalled network');
  }
  now+=10;
  if(missing&&String(path).startsWith('https:'))return {ok:false};
  return path.endsWith('.wasm')?response('application/wasm'):response();
 };
 const build=new Function('caches','fetch','Date','AbortSignal','URL','Response','SCRIPTS','CACHE','STATIC',publicCode+optionalCode+';return warmOptionalResources598');
 return {calls,stores,loadFast(){publicSlow=false},missingPublic(){publicSlow=false;missing=true},run:build(caches,fetch,{now:()=>now},{timeout:ms=>({ms})},URL,Response,'scripts','shell',staticPaths),time:()=>now};
}
test('slow public assets use one shared deadline and do not mark ready',async()=>{
 const f=fixture();await f.run();
 assert.equal(f.time(),14000);
 assert.ok(f.calls.length<8);
 assert.ok(f.calls.every(x=>x.deadline<=14000));
 assert.equal(f.stores.get('shell').has('/__jhb_optional_ready_598__'),false);
});
test('a later successful run resumes cached assets and marks complete only after both tiers',async()=>{
 const f=fixture();await f.run();f.loadFast();await f.run();
 const first=f.calls.length;
 assert.ok(f.stores.get('shell').has('/optional-a.js'));
 assert.ok(f.stores.get('shell').has('/__jhb_optional_ready_598__'));
 await f.run();assert.equal(f.calls.length,first);
});
test('a failed public dependency does not produce a misleading completion marker',async()=>{
 const f=fixture();f.missingPublic();await f.run();
 assert.ok(f.stores.get('shell').has('/optional-a.js'));
 assert.equal(f.stores.get('shell').has('/__jhb_optional_ready_598__'),false);
});
