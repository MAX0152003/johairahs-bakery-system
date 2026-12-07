import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, existsSync} from 'node:fs';
import vm from 'node:vm';
import {mergeReceiptReadings,parseIncomingHistory} from '../gcash-v103.js';
import {checkReceiptSize,receiptImage,supplierDraftId} from '../receipt-media-v126.mjs';

test('contradictory OCR values stay empty after a third reading',()=>{
 const readings=[{ref:'00000011',amount:'24.00'},{ref:'00000012',amount:'24.00'},{ref:'00000011'}];
 assert.deepEqual(mergeReceiptReadings(readings,['ref','amount']),{ref:'',amount:'24.00'});
 assert.throws(()=>mergeReceiptReadings([{bank:'landbank'},{bank:'gotyme'}],['bank']));
});

test('a mixed-reference history block cannot become an incoming payment',()=>{
 const sample='Received Money\nAmount 200.00\nRef No. 0000001234\nTransaction ID ABCD123456\nNov 22, 2026 6:46 PM';
 assert.equal(parseIncomingHistory(sample).rows.length,0);
});

test('invalid receipt files fail before image decoding or OCR',async()=>{
 assert.throws(()=>checkReceiptSize({size:0}),/empty/);
 assert.throws(()=>checkReceiptSize({size:24*1024*1024+1}),/24 MB/);
 await assert.rejects(receiptImage(new Blob(['broken'],{type:'image/png'})),/Unrecognized/);
});

test('retrying a supplier photo after reopening the form addresses the same draft',async()=>{
 const fields={supplier_id:'supplier',purchased_on:'2026-11-25',invoice_no:' ABC '};
 const id=await supplierDraftId('owner',fields,new Blob(['same image']));
 assert.equal(id,await supplierDraftId('owner',{...fields,invoice_no:'abc'},new Blob(['same image'])));
 assert.notEqual(id,await supplierDraftId('owner',fields,new Blob(['different image'])));
});

test('the worker installs unique, existing assets and covers the first-visit shell',async()=>{
 let install,completion,assets;
 assets=[];const self={location:{origin:'https://fixture.example'},addEventListener:(kind,handler)=>{if(kind==='install')install=handler},skipWaiting:()=>{}};
 const caches={open:async()=>({put:async path=>{assets.push(path)}})};
 const fetch=async(path,opts)=>{assert.equal(opts.cache,'reload');const file=path.split('?')[0]==='/'?'/index.html':path.split('?')[0];const url=new URL('..'+file,import.meta.url);return existsSync(url)?new Response(readFileSync(url)):new Response('',{status:404})};
 vm.runInNewContext(readFileSync(new URL('../sw.js',import.meta.url),'utf8'),{self,caches,fetch,URL,AbortSignal});
 install({waitUntil:promise=>{completion=promise}});await completion;
 assert.equal(assets.length,new Set(assets).size);
 for(const asset of assets)assert.ok(existsSync(new URL('..'+asset.split('?')[0],import.meta.url)),asset);
 const activePreview=assets.find(x=>/^\/package-preview-v364\.mjs\?v=\d+$/.test(x));assert.ok(activePreview,'transitive product preview cached');assert.ok(assets.includes('/viewer-gestures-v372.mjs'),'gesture dependency cached');
 const html=readFileSync(new URL('../index.html',import.meta.url),'utf8').replace(/<template id="retail-style-source-manifest">[\s\S]*?<\/template>/,'');
 assert.ok(assets.some(p=>p.startsWith('/retail-bundle-v410.css?v=')),'consolidated stylesheet cached');
 for(const [,url] of html.matchAll(/(?:src|href)="(\/[^"]+)"/g))assert.ok(assets.includes(url),url);
});
