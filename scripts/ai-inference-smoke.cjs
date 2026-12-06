// Real DOM/browser smoke test; synthetic receipts only, no auth or live payments.
const {createServer}=require('node:http'),{readFileSync,statSync}=require('node:fs'),{resolve,extname}=require('node:path'),{spawn}=require('node:child_process'),assert=require('node:assert/strict');
const root=resolve(__dirname,'..'),mime={'.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.html':'text/html'};
const engine=process.argv[2]||'cv';assert.ok(['cv','text','vision','segment','ocr','crop','barcode','photoMatch','resize'].includes(engine));
const fixture=`<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="/advanced-ai-v205.css?v=205"><div id="host"></div><pre id="result">PENDING</pre><script type="module">
import {runLocalModel} from '/advanced-ai-ui-v205.mjs?v=211';
import {suggestContentCrop,validCrop,wasmBarcodePhoto,findCachedPhotoMatches} from '/photo-finder-v210.mjs';
import {highQualityResize} from '/image-intelligence-v217.mjs';
try{
 const engine=${JSON.stringify(engine)},c=document.createElement('canvas');c.width=520;c.height=400;const ctx=c.getContext('2d');
 ctx.fillStyle='#777';ctx.fillRect(0,0,c.width,c.height);
 ctx.fillStyle='#fff';ctx.fillRect(115,40,290,320);ctx.fillStyle='#193b25';ctx.font='bold 48px sans-serif';ctx.fillText('RICE',185,160);ctx.font='bold 32px sans-serif';ctx.fillText('500 G',200,225);
 const blob=await new Promise(ok=>c.toBlob(ok,'image/png')),file=new File([blob],'synthetic.png',{type:'image/png'}),candidates=[{id:'rice',label:'Rice · 500g'},{id:'soap',label:'Laundry soap · 100g'}];
 let out;
 if(engine==='resize'){const target=document.createElement('canvas');target.width=260;target.height=200;const used=await highQualityResize(c,target);if(!used)throw Error('Pica resize did not run');const pixel=target.getContext('2d').getImageData(130,130,1,1).data;if(pixel[3]!==255||c.width!==520)throw Error('Resize did not preserve source');}
 else if(engine==='crop'){const r=await suggestContentCrop(c,200,200);if(!validCrop(r,c.width,c.height)||Math.abs(r.width-r.height)>2)throw Error('Smartcrop did not return a valid square');}
 else if(engine==='barcode'){
  const L=['0001101','0011001','0010011','0111101','0100011','0110001','0101111','0111011','0110111','0001011'],G=L.map(s=>[...s].reverse().map(x=>x==='0'?'1':'0').join('')),R=L.map(s=>[...s].map(x=>x==='0'?'1':'0').join('')),code='4006381333931',parity='LGLLGG';
  let bits='101';for(let i=1;i<7;i++)bits+=(parity[i-1]==='L'?L:G)[Number(code[i])];bits+='01010';for(let i=7;i<13;i++)bits+=R[Number(code[i])];bits+='101';
  const bc=document.createElement('canvas');bc.width=460;bc.height=180;const x=bc.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,460,180);x.fillStyle='#000';for(let i=0;i<bits.length;i++)if(bits[i]==='1')x.fillRect(40+i*4,15,4,150);const b=await new Promise(r=>bc.toBlob(r,'image/png'));const value=await wasmBarcodePhoto(b,{timeoutMs:30000});if(value!==code)throw Error('WASM barcode mismatch: '+value);
 }else if(engine==='photoMatch'){
  const key='https://example.invalid/synthetic-product.png',cache=await caches.open('johairahs-product-images-v81');await cache.put(key,new Response(blob,{headers:{'Content-Type':'image/png'}}));const matches=await findCachedPhotoMatches(file,[{id:'rice',name:'Rice',image_url:key}]);if(matches[0]?.id!=='rice'||matches[0].score<.99)throw Error('Cached product image match failed');
 }else out=await runLocalModel({engine,file,query:'Rice 500g',candidates,cache:true});
 if(engine==='cv'&&!Number.isFinite(out.variance))throw Error('No OpenCV result');
 if(engine==='text'&&out.suggestions?.[0]?.id!=='rice')throw Error('Semantic match did not rank rice first');
 if(engine==='vision'&&!out.suggestions?.length)throw Error('No CLIP candidates');
 if(engine==='ocr'&&!/RICE/i.test(out.text))throw Error('OCR did not recognize the synthetic label');
 if(engine==='segment'&&!out.blob)throw Error('No segmentation result');
 document.querySelector('#result').textContent='PASS '+engine;

}catch(e){document.querySelector('#result').textContent='FAIL '+e.message}
</script>`;
const server=createServer((req,res)=>{try{const p=new URL(req.url,'http://localhost').pathname;if(p==='/__browser_smoke'){res.setHeader('Content-Type','text/html');return res.end(fixture);}const file=resolve(root,'.'+p);if(!file.startsWith(root+'/')||!statSync(file).isFile())throw Error('not found');res.setHeader('Content-Type',mime[extname(file)]||'application/octet-stream');res.end(readFileSync(file));}catch{res.statusCode=404;res.end('not found')}});
const {mkdtempSync,rmSync}=require('node:fs'),{tmpdir}=require('node:os');
const delay=ms=>new Promise(ok=>setTimeout(ok,ms));
async function waitFor(fn,ms=20000){const until=Date.now()+ms;while(Date.now()<until){try{const v=await fn();if(v)return v;}catch{}await delay(100)}throw Error('Timed out waiting for browser readiness')}
async function smoke(port){
 const profile=mkdtempSync(resolve(tmpdir(),'jhb-browser-')),browser=process.env.CHROME_BIN||'google-chrome';
 const child=spawn(browser,['--headless','--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--no-first-run','--disable-background-networking','--remote-debugging-port=0','--user-data-dir='+profile,'about:blank'],{stdio:['ignore','ignore','pipe']});
 let err='',launchError=null,ws;child.stderr.on('data',v=>err+=v);child.on('error',e=>launchError=e);
 try{
  const devPort=await waitFor(()=>{if(launchError)throw launchError;return Number(readFileSync(resolve(profile,'DevToolsActivePort'),'utf8').split('\n')[0])});
  const targets=await waitFor(async()=>{const r=await fetch('http://127.0.0.1:'+devPort+'/json/list');return (await r.json()).find(t=>t.type==='page'&&t.webSocketDebuggerUrl)});
  ws=new WebSocket(targets.webSocketDebuggerUrl);await new Promise((ok,fail)=>{ws.addEventListener('open',ok,{once:true});ws.addEventListener('error',fail,{once:true})});
  let seq=0;const pending=new Map();
  ws.addEventListener('message',e=>{const msg=JSON.parse(e.data);const p=pending.get(msg.id);if(p){pending.delete(msg.id);clearTimeout(p.timer);msg.error?p.fail(Error(msg.error.message)):p.ok(msg.result)}});
  const send=(method,params={})=>new Promise((ok,fail)=>{const id=++seq,timer=setTimeout(()=>{pending.delete(id);fail(Error('Browser command timed out: '+method))},15000);pending.set(id,{ok,fail,timer});ws.send(JSON.stringify({id,method,params}))});
  await send('Page.enable');
  for(const width of [1280]){
   await send('Emulation.setDeviceMetricsOverride',{width,height:800,deviceScaleFactor:1,mobile:false});
   const url='http://127.0.0.1:'+port+'/__browser_smoke?width='+width;
   await send('Page.navigate',{url});
   const result=await waitFor(async()=>{const r=await send('Runtime.evaluate',{expression:"location.href==="+JSON.stringify(url)+"?document.querySelector('#result')?.textContent:null",returnByValue:true});const value=r.result?.value;return value&&value!=='PENDING'?value:null},185000);
   console.log('MODEL INFERENCE '+engine+': '+result);assert.match(result,/^PASS /,'Actual model inference: '+engine);
  }
 }catch(e){console.error(err.slice(-2000));throw e}finally{ws?.close();child.kill();await Promise.race([new Promise(ok=>child.once('close',ok)),delay(2500)]);try{rmSync(profile,{recursive:true,force:true})}catch{}}
}
server.listen(0,'127.0.0.1',async()=>{try{await smoke(server.address().port)}catch(e){console.error(e);process.exitCode=1}finally{server.close()}});
