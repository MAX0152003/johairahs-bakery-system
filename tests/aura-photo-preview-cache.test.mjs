import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const app=readFileSync(new URL('../app.js',import.meta.url),'utf8');
const body=app.slice(app.indexOf('function canReviewReportedPhoto981('),app.indexOf('function scheduleReportedPhotos981('));
function fixture({original=true,offline=false,bad=false,lockDuringVerify=false}={}){
 const state={user:{id:'owner'},offline};
 const p={id:'product',image_url_locked:false,photo_revision:'rev',pack_size:'4 g'};
 const source='/approved.jpg',cached={kind:'candidate',size:5},src={kind:'original',size:9},events=[];
 const photoDB={fallback:async()=>cached,original:async()=>original?src:null,saveFallback:async()=>events.push('cached'),saveOriginal:async()=>events.push('original saved')};
 const make=new Function('state','photoReport981','markedRepair','basePhotoUrl','isImmutableCatalogAsset','reportedLidLoss952','photoKnownWrong981','photoReviewKey981','photoReview981','photoRetry981','authRefreshVersion','productBy','selectedApprovedPhoto','photoKey','photoDB','navigator','location','cutoutProxyHosts','photoBlobAlphaKind','compareCatalogCutout','inspectCatalogCandidate','packagingContext','processUploadedProductPhoto','makeCatalogPreview','strictCatalogVisual','document',
 'let photoReviewBusy981=false;'+body+';return repairReportedPhoto981');
 const own={tagName:'IMG',dataset:{productId:'product',cutoutSource:source},classList:{add(){},remove(){}}};
 const other={tagName:'IMG',dataset:{productId:'different',cutoutSource:source},classList:{add(){},remove(){}}};
 const run=make(state,()=> 'repair',()=>null,String,()=>false,()=>false,()=>false,(x,url)=>x.photo_revision+url,new Map(),new Map(),5,()=>p,()=>({url:source}),(a,b)=>a+b,photoDB,{onLine:!offline},{origin:'https://example.invalid'},new Set(),b=>b.kind==='original'?'opaque':'transparent',
 async (x,y)=>{assert.equal(x,src);events.push(y===cached?'compare cache':'compare regenerated');if(lockDuringVerify)p.image_url_locked=true;return {ok:!bad&&y===cached}},async()=>{events.push('shape check');return []},()=>({grouped:false}),
 async()=>{events.push('regenerate');return {transparent:true,blob:{kind:'new',size:5}}},()=> 'blob:example',()=>{events.push('shown');return 'blob:example';},{querySelectorAll:()=>[own,other]});
 return {run:()=>run(p,source),events,own,other};
}
test('a cached reported preview is shown only after comparison with its source and alpha/shape checks',async()=>{
 const f=fixture({offline:true});await f.run();
 assert.deepEqual(f.events,['compare cache','shape check','shown']);
 assert.equal(f.own.src,'blob:example');assert.equal(f.other.src,undefined);
});
test('offline cache without source or with rejected comparison preserves the original',async()=>{
 const f=fixture({offline:true,original:false});await f.run();assert.deepEqual(f.events,[]);
 const g=fixture({offline:true,bad:true});await g.run();assert.deepEqual(g.events,['compare cache']);
});
test('new lock or a bad fresh derivative prevents display and caching',async()=>{
 const f=fixture({lockDuringVerify:true});await f.run();assert.deepEqual(f.events,['compare cache']);
 const g=fixture({bad:true});await g.run();assert.deepEqual(g.events,['compare cache','regenerate','compare regenerated']);
});
