'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const file=name=>fs.readFileSync(path.join(root,name),'utf8');
test('the camera uses built-in recognition without an external Lens button',()=>{
 const source=file('app.js');
 assert.ok(source.includes("id=\"autoIdentifyLabel\""));
 assert.ok(source.includes('id="scanQualityTip"'));assert.ok(!source.includes('Good light, no glare'));assert.ok(!source.includes('Full barcode or front label'));assert.ok(!source.includes('Hold still and focus'));
 assert.match(source,/captureProductFrame\(video\)[\s\S]*identifyVisualProduct\(photo\)/);
 assert.ok(!source.includes('href="https://lens.google.com/"'));
});
test('the scan guide distinguishes unusable video frames and the OCR parser extracts package data',async()=>{
 const {evaluateScanFrame,parseProductLabel}=await import('../scan-assist.js');
 function frame(pixels){return {width:4,height:4,data:Uint8ClampedArray.from(pixels.flatMap(v=>[v,v,v,255]))};}
 const dark=evaluateScanFrame(frame(Array(16).fill(23)));
 const glare=evaluateScanFrame(frame(Array(16).fill(255)));
 const blurred=evaluateScanFrame(frame(Array(16).fill(115)));
 const clear=frame(Array.from({length:16},(_,i)=>i%2?170:75));
 const steady=evaluateScanFrame(clear);
 assert.equal(dark.condition,'dark');
 assert.equal(glare.condition,'glare');
 assert.equal(blurred.condition,'soft');
 assert.equal(steady.ready,true);
 assert.equal(evaluateScanFrame(clear,blurred.luminance).condition,'moving');
 const label=parseProductLabel('Lucky Me!\nPancit Canton Original\n80 g\n4807 7702 73704\nNutrition Facts',92);
 assert.equal(label.barcode,'4807770273704');
 assert.equal(label.pack,'80 g');
 assert.match(label.name,/Pancit Canton Original/);
 assert.ok(!label.candidates.includes('Nutrition Facts'));
});
test('the source-status button is not loaded into the UI',()=>{
 const html=file('index.html');
 assert.ok(!html.includes('source-health-v30.js'));
 assert.ok(!html.includes('catalog-photo-studio-v33.js'));
 assert.ok(html.includes('catalog-photo-lightbox-v33.js'));
 assert.ok(html.includes('photo-recovery-v70.css'));
 assert.ok(file('app.js').includes('resolveProductPhoto'));
 assert.ok(!file('app.js').includes('APPROVED PHOTO LIBRARY'));
});
test('photo proxy rejects unsafe URLs and non-GET requests',async()=>{
 const handler=require('../api/image-proxy.js');
 const query=async(method,url)=>new Promise((resolve,reject)=>{
  const res={statusCode:200,headers:{},setHeader(k,v){this.headers[k]=v},end(value){resolve({status:this.statusCode,body:String(value||'')})}};
  Promise.resolve(handler({method,query:{url}},res)).catch(reject);
 });
 const bad=await query('GET','http://127.0.0.1/admin');
 assert.equal(bad.status,400);
 const fake=await query('GET','https://evil.example.com/unsafe.jpg');
 assert.equal(fake.status,400);
 const method=await query('POST','https://images.openfoodfacts.org/a.jpg');
 assert.equal(method.status,405);
});
