// Real DOM/browser smoke test; synthetic receipts only, no auth or live payments.
const {createServer}=require('node:http'),{readFileSync,statSync}=require('node:fs'),{resolve,extname}=require('node:path'),{spawn}=require('node:child_process'),assert=require('node:assert/strict');
const root=resolve(__dirname,'..'),mime={'.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.html':'text/html'};
const links=readFileSync(resolve(root,'index.html'),'utf8').match(/<link rel="stylesheet"[^>]*>/g).join('');
const fixture='<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1">'+links+`<div class="shell shell-v3 jhb-ui j311-shell j313-shell j330-shell j361-shell" data-screen="products"><aside class="sidebar" id="mainSidebar"><div class="brand">Johairah</div></aside><button class="sidebar-scrim" hidden></button><main class="content"><div class="j27-page-body j361-workspace"><section class="panel catalog-owner-page j311-catalog j332-gallery"><div class="catalog-owner-groups compact-owner-catalog jhb-catalog-grid" id="group"><section class="catalog-owner-group"><div class="catalog-rail-heading"><h3>Baby Care <small>6 products</small></h3></div><div class="owner-product-grid catalog-rail-expanded" data-catalog-full="1" data-v366-grid data-catalog-rail="owner:Baby Care" id="rail"></div></section></div></section></div></main></div><pre id="result">PENDING</pre><script type="module">
import {virtualChunks,mountVirtualCatalog} from '/product-studio-v363.mjs';
const products=Array.from({length:6},(_,i)=>({id:String(i)}));const rail=document.querySelector('#rail'),group=document.querySelector('#group'),result=document.querySelector('#result');
const escape=s=>s.replaceAll('&','&amp;').replaceAll('"','&quot;');
const card=id=>'<article class="owner-product-tile j311-product"><button class="j311-product-open j331-floating"><span class="owner-product-photo j311-product-visual j332-depth"><img alt="product" src="/icon.svg"></span><span class="j311-product-copy"><strong>Lampein Baby Diapers Medium</strong><small>15pcs</small><b>₱120.00</b></span></button></article>';
const frame=()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(ok)));
try{for(const mode of ['grid','list','grid']){group.className='catalog-owner-groups compact-owner-catalog jhb-catalog-'+mode;rail.innerHTML=virtualChunks(products,'owner',escape);mountVirtualCatalog(document,card);await frame();const chunk=rail.firstElementChild,tiles=[...chunk.querySelectorAll('.j311-product')],r=rail.getBoundingClientRect(),c=chunk.getBoundingClientRect(),a=tiles[0].getBoundingClientRect(),b=tiles[1].getBoundingClientRect(),copy=tiles[0].querySelector('.j311-product-copy').getBoundingClientRect();if(tiles.length!==6)throw Error('Products not mounted');if(getComputedStyle(rail).display!=='block'||Math.abs(c.width-r.width)>2)throw Error('Nested or narrowed grid '+r.width+'/'+c.width);if(mode==='list'){if(Math.abs(a.width-c.width)>2||b.top<=a.top||copy.width<c.width*.48)throw Error('Narrow list '+copy.width+'/'+c.width+' article '+a.width+' button '+tiles[0].firstElementChild.getBoundingClientRect().width+' columns '+getComputedStyle(tiles[0].firstElementChild).gridTemplateColumns);}else{if(b.left<=a.left||Math.abs(a.top-b.top)>2||a.width<65)throw Error('Broken grid '+a.width);}if(document.documentElement.scrollWidth>innerWidth+2)throw Error('Horizontal overflow');}result.textContent='PASS'}catch(e){result.textContent='FAIL '+e.message}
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
  for(const [width,height,mobile] of [[360,800,true],[440,956,true],[768,1024,true],[956,440,true],[1280,800,false]]){
   await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile});
   const url='http://127.0.0.1:'+port+'/__browser_smoke?width='+width;
   await send('Page.navigate',{url});
   const result=await waitFor(async()=>{const r=await send('Runtime.evaluate',{expression:"location.href==="+JSON.stringify(url)+"?document.querySelector('#result')?.textContent:null",returnByValue:true});const value=r.result?.value;return value&&value!=='PENDING'?value:null},25000);
   assert.equal(result,'PASS','Catalog geometry test at '+width+'px');console.log('Catalog geometry passed at '+width+'px');
  }
 }catch(e){console.error(err.slice(-2000));throw e}finally{ws?.close();child.kill();await Promise.race([new Promise(ok=>child.once('close',ok)),delay(2500)]);try{rmSync(profile,{recursive:true,force:true})}catch{}}
}
server.listen(0,'127.0.0.1',async()=>{try{await smoke(server.address().port)}catch(e){console.error(e);process.exitCode=1}finally{server.close()}});
