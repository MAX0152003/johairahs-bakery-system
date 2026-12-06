// Real DOM/browser smoke test; synthetic receipts only, no auth or live payments.
const {createServer}=require('node:http'),{readFileSync,statSync}=require('node:fs'),{resolve,extname}=require('node:path'),{spawn}=require('node:child_process'),assert=require('node:assert/strict');
const root=resolve(__dirname,'..'),mime={'.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.html':'text/html'};
const fixture=`<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="/ui-receipt-editor-v185.css?v=185"><link rel="stylesheet" href="/roadmap-ui-v195.css?v=195"><div id="host"></div><pre id="result">PENDING</pre><script type="module">
import {editReceipt} from '/receipt-editor-v185.mjs?v=195';
try{
 const source=document.createElement('canvas');source.width=400;source.height=600;const ctx=source.getContext('2d');ctx.fillStyle='#222';ctx.fillRect(0,0,400,600);ctx.fillStyle='#fff';ctx.fillRect(60,40,280,520);ctx.fillStyle='#111';ctx.font='20px sans-serif';ctx.fillText('SYNTHETIC RECEIPT',75,100);
 const blob=await new Promise(ok=>source.toBlob(ok,'image/png')),job=editReceipt(document.querySelector('#host'),blob);
 let d;for(let i=0;i<300;i++){d=document.querySelector('dialog[open]');if(d)break;await new Promise(ok=>setTimeout(ok,30));}
 if(!d)throw Error('Editor not opened');
 d.querySelector('[data-detect]').click();if(d.querySelector('[data-perspective]').getAttribute('aria-pressed')!=='true')throw Error('Document edge suggestion not activated');
 d.querySelector('[data-clarity]').click();if(d.getBoundingClientRect().width>innerWidth)throw Error('Editor overflow');
 d.querySelector('[data-apply]').click();const result=await job;
 if(!result||result.original!==blob||result.file===blob)throw Error('Original not preserved or no edited output');
 const pic=await createImageBitmap(result.file);if(pic.width>=400||pic.height>=600||pic.width<200||pic.height<400)throw Error('Unexpected corrected output '+pic.width+'x'+pic.height);pic.close();
 document.querySelector('#result').textContent='PASS';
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
  for(const width of [360,768,1280]){
   await send('Emulation.setDeviceMetricsOverride',{width,height:800,deviceScaleFactor:1,mobile:false});
   const url='http://127.0.0.1:'+port+'/__browser_smoke?width='+width;
   await send('Page.navigate',{url});
   const result=await waitFor(async()=>{const r=await send('Runtime.evaluate',{expression:"location.href==="+JSON.stringify(url)+"?document.querySelector('#result')?.textContent:null",returnByValue:true});const value=r.result?.value;return value&&value!=='PENDING'?value:null},25000);
   assert.equal(result,'PASS','Browser editor test at '+width+'px');console.log('Browser smoke passed at '+width+'px');
  }
 }catch(e){console.error(err.slice(-2000));throw e}finally{ws?.close();child.kill();await Promise.race([new Promise(ok=>child.once('close',ok)),delay(2500)]);try{rmSync(profile,{recursive:true,force:true})}catch{}}
}
server.listen(0,'127.0.0.1',async()=>{try{await smoke(server.address().port)}catch(e){console.error(e);process.exitCode=1}finally{server.close()}});
