'use strict';
const assert=require('node:assert/strict');

async function runOfflineScannerFixture(browser,origin){
 const url=new URL(origin);
 assert.equal(url.protocol,'http:');
 assert.equal(url.hostname,'127.0.0.1');
 // The outer harness closes contexts together; its single-process Chromium
 // must not close the first context before the other fixtures start.
 const context=await browser.newContext();
  await context.route('**/*',route=>new URL(route.request().url()).origin===origin?route.continue():route.abort());
  const page=await context.newPage();
  await page.goto(origin+'/__aura-barcode');
  await page.evaluate(()=>navigator.serviceWorker.register('/sw.js'));
  await page.waitForFunction(()=>Boolean(navigator.serviceWorker.controller),{},{timeout:45000});
  const cached=await page.evaluate(async()=>{
   const cache=await caches.open('johairahs-shell-v1006-photo-integrity-tuft-workspaces-2');
   return Promise.all(['/scanner-camera-v260.mjs?v=100504','/zxing-browser-0.1.5.min.js','/app.js?v=100603','/retail-bundle-v410.css?v=100603'].map(async p=>Boolean(await cache.match(p))));
  });
  assert.deepEqual(cached,[true,true,true,true],'Cache exact styled shell and local scanner fallback during install');
  await context.setOffline(true);
  const results=await page.evaluate(async()=>{
   const {nativeBarcodeDetector,localBarcodeReader}=await import('/scanner-camera-v260.mjs?v=100504');
   const failedNative=await nativeBarcodeDetector(class{static async getSupportedFormats(){throw Error('unavailable')}});
   const validNative=await nativeBarcodeDetector(class{static async getSupportedFormats(){return ['aztec','ean_13']}constructor(options){this.used=options.formats}});
   const left=['0001101','0011001','0010011','0111101','0100011','0110001','0101111','0111011','0110111','0001011'];
   const right=left.map(bits=>bits.replace(/[01]/g,bit=>bit==='0'?'1':'0'));
   const code='4006381333931';
   const parity='LGLLGG'; // EAN lead digit 4
   const leftSide=Array.from(code.slice(1,7),(n,i)=>parity[i]==='L'?left[Number(n)]:Array.from(right[Number(n)]).reverse().join('')).join('');
   const rightSide=Array.from(code.slice(7),n=>right[Number(n)]).join('');
   const bars='101'+leftSide+'01010'+rightSide+'101';
   const canvas=document.createElement('canvas');
   canvas.width=4*(bars.length+24);canvas.height=180;
   const c=canvas.getContext('2d');
   c.fillStyle='white';c.fillRect(0,0,canvas.width,canvas.height);
   c.fillStyle='black';Array.from(bars,(bit,i)=>{if(bit==='1')c.fillRect(4*(i+12),22,4,136)});
   const reader=await localBarcodeReader();
   const result=reader.decodeFromCanvas(canvas);
   return {offline:!navigator.onLine,failedNative,validNative:validNative?.used,text:result.getText()};
  });
  assert.deepEqual(results,{offline:true,failedNative:null,validNative:['ean_13'],text:'4006381333931'});
  console.log('AURA offline scanner fallback passed: shell precached local reader, unusable native probe and real EAN-13 decode offline');

}
module.exports={runOfflineScannerFixture};
