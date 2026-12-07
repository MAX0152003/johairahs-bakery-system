// Real DOM/browser smoke test; synthetic catalog only, no auth or live payments.
const {createServer}=require('node:http'),{readFileSync,statSync}=require('node:fs'),{resolve,extname}=require('node:path'),{spawn}=require('node:child_process'),assert=require('node:assert/strict');
const root=resolve(__dirname,'..'),mime={'.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.html':'text/html'};
require('./build-retail-css-v410.cjs').buildRetailCss();
const index=readFileSync(resolve(root,'index.html'),'utf8').replace(/<template id="retail-style-source-manifest">[\s\S]*?<\/template>/,'');
const links=index.match(/<link rel="stylesheet"[^>]*>/g).join(''),source=readFileSync(resolve(root,'app.js'),'utf8');
function extract(name){const start=source.indexOf('function '+name+'('),next=source.slice(start+1).search(/\n(?:async )?function\s/);if(start<0||next<0)throw Error('Missing renderer '+name);return source.slice(start,start+next+1)}
const scanStart=source.indexOf('function scanCamera(event)'),markupStart=source.indexOf('modal.innerHTML=',scanStart),markupEnd=source.indexOf('document.body.append(modal)',markupStart);if(scanStart<0||markupStart<0||markupEnd<0)throw Error('Scanner markup missing');
const pages=['lookupPage','checkoutPage','adminDashboard','ownerDashboard'].map(extract).join('\n')+'\nfunction scannerMarkup(lookupMode){const modal={};'+source.slice(markupStart,markupEnd)+'return modal.innerHTML}';
const logic=String.raw`
import {dailyBrief,themeControls,bindPremiumAppearance,openCommandCenter,applyPremiumAppearance} from '/premium-workspace-v450.mjs';
const premiumBriefMarkup=()=>'<section class="j450-brief">Today at the store</section>';
import {gcashPage} from '/gcash-v103.js';
import {bindReceiptLogFilters,bindPhotoZoom,bindRetailValidation,bindProductContext} from '/retail-interactions-v410.mjs';
const html=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;'),peso=n=>'₱'+Number(n).toFixed(2),uiIcon=()=>'<span aria-hidden="true">◈</span>';
const empty=(a,b)=>'<div><b>'+a+'</b><p>'+b+'</p></div>',savedScansButton=()=>'<button type="button">Saved scans</button>',offlineSalesPanel=()=>'',priceDetailView=()=>'',lookupResults=()=>'',scanSavedMessage='';
const state={search:'',profile:{role:'staff'},offline:false,scanPreviewUrl:'',aiSuggestions:[],externalResults:[],cart:[{id:'p',qty:2}],sales:[],stock:[]},products=[{id:'p',name:'Example product with a long name',sku:'TEST',selling_price:12,active:true,barcode:'12345678'}];
const productBy=id=>products.find(p=>p.id===id),searchProducts=()=>products,owner=()=>state.profile.role==='owner',pagesFor=()=>['lookup','catalog','checkout','gcash','transactions','admin','dashboard','profile','smart'],selectedWorkspace=()=>owner()?'admin':'staff';
const operationCounts=()=>({products:1,reviews:0,receipts:0,low:0,staff:1}),spatialAttentionMarkup=()=>'',workflowPriorityMarkup=()=>'',recentStoreActivity=()=>'',aiHealthMarkup=()=>'',liveAICheckMarkup=()=>'',localReasoningEnabled=()=>false,localReasoningCapable=()=>false,financials=()=>({revenue:90,gross:40,stockValue:70,refunded:10}),operationsAttention=()=>'',gcashOverviewMarkup=()=>'',spatialSalesMarkup=()=> '';
const q=s=>document.querySelector(s),frame=()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(ok))),check=(ok,msg)=>{if(!ok)throw Error(msg)},visible=el=>{if(!el)return false;const r=el.getBoundingClientRect(),s=getComputedStyle(el);return r.width>0&&r.height>0&&s.visibility!=='hidden'&&s.display!=='none'};
const host=q('#fixture'),shell=q('.shell'),result=q('#result');
try{
 for(const [name,render,required] of [['lookup',lookupPage,['#scanInput','#cameraScan','.j410-staff-actions']],['checkout',checkoutPage,['#checkoutForm','.j410-cart-total','[data-cartplus]']],['admin',adminDashboard,['.j410-health','.j311-launch-grid']],['dashboard',ownerDashboard,['.j410-owner-home','.j311-finance-hero']],['gcash',()=>gcashPage(true),['#gcVerify','#gcCamera','#gcUpload','[data-gc-tab="history"]']]]){
  state.profile.role=['admin','dashboard','gcash'].includes(name)?'owner':'staff';shell.dataset.screen=name;host.innerHTML=render();await frame();
  for(const selector of required)check(q(selector),name+' missing '+selector);
  check(document.documentElement.scrollWidth<=innerWidth+2,name+' horizontal overflow');
  if(name==='lookup')check(visible(q('.j410-staff-actions')),'Staff shortcuts hidden');
  if(name==='checkout'){check(q('.j410-cart-total').textContent.includes('24.00'),'Cart total mismatch');bindRetailValidation(host);const cash=q('#checkoutForm [name="received"]');cash.value='';cash.dispatchEvent(new Event('invalid',{cancelable:true}));check(cash.dataset.retailInvalid==='1','Missing field not marked');cash.value='24';cash.dispatchEvent(new Event('input',{bubbles:true}));check(!cash.dataset.retailInvalid,'Valid field stayed marked')}
  if(name==='gcash'){check(visible(q('[data-pick="gcCamera"]'))&&visible(q('[data-pick="gcUpload"]')),'GCash capture actions hidden');q('[data-gc-panel="verify"]').hidden=true;q('[data-gc-panel="history"]').hidden=false;const list=q('#gcReceiptLog');list.innerHTML='<article data-gc410-status="claimed" data-gc410-verified="true">TEST-A</article><article data-gc410-status="unclaimed" data-gc410-verified="true">TEST-B</article><article data-gc410-status="unclaimed" data-gc410-verified="false">TEST-C</article>';bindReceiptLogFilters(q('#gcashModule'));const select=q('#gc410HistoryFilter');select.value='unclaimed';select.dispatchEvent(new Event('change'));check(q('#gc410HistoryCount').textContent==='2 of 3','Unclaimed filter');select.value='verified';select.dispatchEvent(new Event('change'));check(q('#gc410HistoryCount').textContent==='2 of 3','Verified filter');}
 }
 host.innerHTML='';const modal=document.createElement('div');modal.className='modalcover scan-cover scan-classic-v285 scan-compact-v286 scan-fill-v287 j311-scanner j330-scanner j360-camera j410-scanner';modal.innerHTML=scannerMarkup(true);document.body.append(modal);await frame();for(const selector of ['#closeScan','.camera-stage','#readLabelNow','#cameraImageInput','#manualBarcodeInput'])check(q(selector),'Scanner missing '+selector);check(q('#autoIdentifyLabel').checked,'Automatic label reading disabled');check(visible(q('.camera-stage'))&&q('.camera-stage').getBoundingClientRect().height>=80,'Camera area collapsed');check(visible(q('#closeScan'))&&visible(q('#readLabelNow')),'Scanner controls hidden');modal.remove();
 const view=document.createElement('div'),image=document.createElement('img');view.style.cssText='width:200px;height:150px';image.alt='Synthetic product';view.append(image);host.append(view);bindPhotoZoom(view,image);image.dispatchEvent(new KeyboardEvent('keydown',{key:'+',cancelable:true}));check(image.style.transform.includes('scale(1.2)'),'Photo zoom');image.dispatchEvent(new KeyboardEvent('keydown',{key:'Home',cancelable:true}));check(image.style.transform.includes('scale(1)'),'Photo reset');
 host.innerHTML='<button class="staff-product-tile" data-catalog-product="p">Example product</button>';let opened=0;q('.staff-product-tile').onclick=()=>opened++;bindProductContext(host,{productBy,allowed:()=>true});q('.staff-product-tile').dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,cancelable:true}));check(q('.j410-product-context[open]'),'Product context unavailable');q('.j410-product-context button').click();await frame();check(opened===1&&!q('.j410-product-context[open]'),'Context open action did not preserve product handler');
 host.innerHTML=themeControls();bindPremiumAppearance(document);q('[data-j450-theme-choice=dark]').click();await frame();check(document.documentElement.dataset.j450Theme==='dark','Dark appearance not active');shell.dataset.screen='lookup';host.innerHTML=lookupPage();await frame();check(document.documentElement.scrollWidth<=innerWidth+2,'Dark lookup overflow');check(getComputedStyle(shell).backgroundColor!=='rgb(255, 255, 255)','Dark shell still white');host.innerHTML=themeControls();bindPremiumAppearance(document);q('[data-j450-theme-choice=light]').click();check(document.documentElement.dataset.j450Theme==='light','Light appearance not active');
 let chosen='';openCommandCenter({entries:[{key:'inventory',label:'Inventory',aliases:'stock'}],products,recent:[],choosePage:k=>chosen=k,chooseProduct:k=>chosen=k,canOpen:()=>true});const cmd=q('.j450-command-dialog');check(cmd?.open,'Command center not open');const input=cmd.querySelector('input');input.value='open stock';input.dispatchEvent(new Event('input'));check(cmd.querySelector('.j450-command-results button b')?.textContent==='Inventory','Command matching failed');cmd.querySelector('.j450-command-results button').click();await frame();check(chosen==='inventory'&&!q('.j450-command-dialog[open]'),'Command action failed');
 result.textContent='PASS'
}catch(e){result.textContent='FAIL '+e.message}
`;
const script=logic.replace('const state=',pages+'\nconst state=');
const fixture='<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1">'+links+'<div class="shell shell-v3 jhb-ui j311-shell j313-shell j330-shell j361-shell j410-retail" data-screen="lookup"><aside class="sidebar" id="mainSidebar"><div class="brand">Johairah</div></aside><button class="sidebar-scrim" hidden></button><main class="content"><div class="j27-page-body j361-workspace" id="fixture"></div></main></div><pre id="result">PENDING</pre><script type="module">'+script+'</script>';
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
   assert.equal(result,'PASS','Retail layout test at '+width+'px');console.log('Retail layout passed at '+width+'px');
  }
 }catch(e){console.error(err.slice(-2000));throw e}finally{ws?.close();child.kill();await Promise.race([new Promise(ok=>child.once('close',ok)),delay(2500)]);try{rmSync(profile,{recursive:true,force:true})}catch{}}
}
if(require.main===module)server.listen(0,'127.0.0.1',async()=>{try{await smoke(server.address().port)}catch(e){console.error(e);process.exitCode=1}finally{server.close()}});
module.exports={server};
