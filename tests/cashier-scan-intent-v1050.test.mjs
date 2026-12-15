import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import test from 'node:test';
const app=readFileSync(new URL('../app.js',import.meta.url),'utf8');
const extract=name=>{
 const match=app.match(new RegExp('\\nfunction '+name+'\\([^\\n]*\\)\\{[\\s\\S]*?\\n\\}'));
 assert.ok(match,name);
 return match[0];
};
test('held Enter and IME confirmation cannot add items, while intentional repeated scans can',()=>{
 let scans=0;
 const handle=new Function('findLookup',extract('handleScanKey')+';return handleScanKey')(()=>scans++);
 const send=props=>{let prevented=0;handle({key:'Enter',...props,preventDefault(){prevented++;}});return prevented};
 assert.equal(send({isComposing:true}),0);
 assert.equal(send({keyCode:229}),0);
 assert.equal(send({key:'Escape'}),0);
 assert.equal(send({repeat:true}),1);
 assert.equal(scans,0);
 assert.equal(send({}),1);
 assert.equal(send({repeat:true}),1);
 assert.equal(send({}),1);
 assert.equal(scans,2);
 assert.match(app,/addEventListener\('keydown',handleScanKey\)/);
});

test('known Checkout scans add only to the cart; Look up retains its catalog enrichment',async()=>{
 const state={page:'checkout',user:{id:'synthetic'},search:''};
 const catalog={id:'fixture-product',name:'Fixture item',barcode:'9521234567899'};
 const calls=[];
 const noop=()=>{};
 const fn=new Function('state','exactStoreMatches','cartAdd','linkApprovedBarcode','enrichApprovedProduct','validGtin','knownPackBarcode','clearTimeout','onlineTimer','onlineController','savedBarcodeScans','render','referenceSearchPage','warn','cokeZeroScanHold1049',extract('lookupCode')+';let externalStatus,scanSavedMessage;return lookupCode');
 const lookup=fn(state,()=>[catalog],id=>calls.push(['cart',id]),async(p,code)=>{calls.push(['link',p.id,code]);return false},p=>calls.push(['enrich',p.id]),()=>true,()=>null,noop,0,null,{remember:()=>{throw Error('Known item must not be saved as an unmatched scan')}},noop,()=>false,noop,()=>false);
 lookup(catalog.barcode);
 assert.deepEqual(calls,[['cart',catalog.id]]);
 state.page='lookup';
 lookup(catalog.barcode);
 await Promise.resolve();
 assert.deepEqual(calls,[['cart',catalog.id],['link',catalog.id,catalog.barcode],['enrich',catalog.id]]);
});
