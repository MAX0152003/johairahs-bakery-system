import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {barcodePackConflict} from '../catalog-reconcile-v260.mjs';
const moduleSource=readFileSync(new URL('../staff-product-drafts.js',import.meta.url),'utf8');
const appSource=readFileSync(new URL('../app.js',import.meta.url),'utf8');
const code=moduleSource.slice(moduleSource.indexOf(' form.onsubmit=async event=>{'),moduleSource.indexOf('\n function close(){'));
const names=['form','dialog','accountCurrent','FormData','refreshDuplicate','status','validGtin','offline','stopLookup','submit','File','imageTypes','user','crypto','db','photoPreview','matched','referencePrice','safeReferenceUrl','safeRetailProductImage','saveOffline','originatingDialog','notify','requestAnimationFrame','barcodePackConflict'];

function setup({startOffline=false,changeOnUpload=false,changeOnInsert=false,codeEntered='',uploadPhoto=true}={}){
 let active=true,offlineCalls=0;
 const events=[], form={}, status={},submit={},dialog={open:true,close(){this.open=false;events.push('close proposal');}};
 const originatingDialog={open:true,close(){this.open=false;events.push('close origin');}};
 class Photo{constructor(){this.type='image/png';this.size=10;}}
 const photo=new Photo();
 const values=new Map(Object.entries({product_name:'Fixture packet',estimated_price:'20.00',barcode:codeEntered,pack_size:'4 g',photo:uploadPhoto?photo:null}));
 class Data{get(k){return values.get(k);}}
 const db={
  storage:{from(){return {async upload(){events.push('upload');if(changeOnUpload)active=false;return {error:null}},getPublicUrl(){return {data:{publicUrl:'https://example.invalid/fixture.png'}}}}}},
  from(){return {async insert(record){events.push({insert:record});if(changeOnInsert)active=false;return {error:null};}}}
 };
 new Function(...names,'let submitting=false,submitted=false;'+code)(form,dialog,()=>active,Data,()=>false,status,()=>true,()=>++offlineCalls===1?startOffline:!startOffline,()=>{},submit,Photo,['image/png'],{id:'fixture-user'},{randomUUID:()=> 'fixture-id'},db,{hidden:true},null,()=>null,()=>'',x=>x,async(id,record,local)=>events.push({queued:{id,record,local}}),originatingDialog,m=>events.push(m),()=>{},barcodePackConflict);
 return {submit:()=>form.onsubmit({preventDefault(){}}),events,status,dialog,photo,checks:()=>offlineCalls};
}

test('an attempt starting offline keeps its original photo on the local-save route and closes only after success',async()=>{
 const f=setup({startOffline:true});await f.submit();
 assert.equal(f.checks(),1);
 assert.equal(f.events[0].queued.local.blob,f.photo);
 assert.equal(f.events[0].queued.record.status,'pending');
 assert.deepEqual(f.events.slice(1,3),['close proposal','close origin']);
 assert.equal(f.events.some(x=>x?.insert),false);
});
test('an online attempt never silently switches routes; a changed account cannot submit or show confirmation',async()=>{
 const f=setup();await f.submit();
 assert.equal(f.checks(),1);
 assert.equal(f.events[1].insert.draft_photo_url,'https://example.invalid/fixture.png');
 assert.equal(f.events.some(x=>x?.queued),false);
 const g=setup({changeOnUpload:true});await g.submit();assert.deepEqual(g.events,['upload']);
 const h=setup({changeOnInsert:true,uploadPhoto:false});await h.submit();assert.equal(h.events.length,1);assert.ok(h.events[0].insert);
 assert.match(appSource,/accountCurrent:\(\)=>state\.user\?\.id===uid&&authRefreshVersion===epoch/);
});
test('known outer pack does not submit as a single-piece Staff price',async()=>{
 const f=setup({codeEntered:'4807770273247'});await f.submit();
 assert.match(f.status.textContent,/outer-pack barcode/);
 assert.deepEqual(f.events,[]);
});
