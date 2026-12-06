// Real DOM/browser smoke test; synthetic receipts only, no auth or live payments.
const {createServer}=require('node:http'),{readFileSync,statSync}=require('node:fs'),{resolve,extname}=require('node:path'),{spawn}=require('node:child_process'),assert=require('node:assert/strict');
const root=resolve(__dirname,'..'),mime={'.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.html':'text/html'};
const engine=process.argv[2]||'cv';assert.ok(['cv','text','vision','segment','ocr'].includes(engine));
const fixture=`<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="/advanced-ai-v205.css?v=205"><div id="host"></div><pre id="result">PENDING</pre><script type="module">
import {mountAdvancedAI} from '/advanced-ai-ui-v205.mjs?v=205';
try{
 window.confirm=()=>true;
 const engine=${JSON.stringify(engine)},host=document.querySelector('#host');
 mountAdvancedAI(host,{products:[{id:'rice',name:'Rice',brand:'',pack_size:'500g'},{id:'soap',name:'Laundry soap',pack_size:'100g'}],query:'Rice 500g'});
 const panel=host.querySelector('details');panel.open=true;
 const select=panel.querySelector('select');select.value=engine;select.dispatchEvent(new Event('change'));
 const c=document.createElement('canvas');c.width=520;c.height=400;const ctx=c.getContext('2d');
 ctx.fillStyle='#777';ctx.fillRect(0,0,c.width,c.height);
 ctx.fillStyle='#fff';ctx.fillRect(115,40,290,320);ctx.fillStyle='#193b25';ctx.font='bold 48px sans-serif';ctx.fillText('RICE',185,160);ctx.font='bold 32px sans-serif';ctx.fillText('500 G',200,225);
 const blob=await new Promise(ok=>c.toBlob(ok,'image/png')),transfer=new DataTransfer();transfer.items.add(new File([blob],'synthetic.png',{type:'image/png'}));panel.querySelector('input[type=file]').files=transfer.files;
 panel.querySelector('.jhb-ai-actions button').click();
 let status='';for(let i=0;i<350;i++){status=panel.querySelector('.jhb-ai-status').textContent;if(status.includes(' completed.')||status.includes('unavailable')||status.includes('Canceled'))break;await new Promise(ok=>setTimeout(ok,500));}
 if(!status.includes(' completed.'))throw Error(status||'No completed inference result');
 const out=panel.querySelector('.jhb-ai-results');if(engine==='cv'&&!out.textContent.includes('Sharpness indicator:'))throw Error('No OpenCV result');
 if(engine==='text'&&!out.querySelector('button')?.textContent.startsWith('Rice'))throw Error('Semantic match did not rank rice first');
 if(engine==='vision'&&!out.querySelector('button'))throw Error('No CLIP candidates');
 if(engine==='ocr'&&!/RICE/i.test(out.textContent))throw Error('OCR did not recognize the synthetic label');
 if(engine==='segment'&&!out.querySelector('img'))throw Error('No segmentation preview');
 document.querySelector('#result').textContent='PASS '+engine+' '+status;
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
