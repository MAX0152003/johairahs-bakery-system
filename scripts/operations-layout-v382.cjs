// Real DOM/browser smoke test; synthetic catalog only, no auth or live payments.
const {createServer}=require('node:http'),{readFileSync,statSync}=require('node:fs'),{resolve,extname}=require('node:path'),{spawn}=require('node:child_process'),assert=require('node:assert/strict');
const root=resolve(__dirname,'..'),mime={'.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.html':'text/html'};
// The exact current page render functions are exercised with synthetic data, not rewritten mock markup.
require('./build-retail-css-v410.cjs').buildRetailCss();
const links=readFileSync(resolve(root,'index.html'),'utf8').replace(/<template id="retail-style-source-manifest">[\s\S]*?<\/template>/,'').match(/<link rel="stylesheet"[^>]*>/g).join('');
const appSource=readFileSync(resolve(root,'app.js'),'utf8');
function extract(name){const start=appSource.indexOf('function '+name+'(');if(start<0)throw Error('Missing renderer '+name);const next=appSource.slice(start+1).search(/\n(?:async )?function\s/);if(next<0)throw Error('Missing next function '+name);return appSource.slice(start,start+next+1)}
const names=['operationMetrics','suppliersPage','inventoryPage','receiptsPage','pricingMobileCard','pricingPage','comparePage','salesPage','salesFilterMarkup','salesTable','teamPage','receivingPreview873','closingMarkup871'];
const pages=names.map(extract).join('\n');
const logic=String.raw`
import {applyPremiumAppearance} from '/premium-workspace-v450.mjs';
import {supplierGroups884} from '/living-supplier-v883.mjs';
import {receiptComposition873} from '/living-insights-v873.mjs';
import {manilaDay871} from '/living-v871.mjs';
const owner=()=>true,photo=()=>'<img alt="Synthetic product" src="/icon.svg">',staffAvatar869=()=>'<span>QA</span>',restockEvidence880=()=>'<details class="living-restock880"><summary>Restock preview fixture</summary></details>';
import {stockSummary,receiptSummary,supplierSummary,bindOperationsWorkspace} from '/operations-workspace-v382.mjs';
import {bindStockFilter,bindManagementFilters} from '/product-studio-v363.mjs';
const html=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;'),peso=n=>'₱'+Number(n).toFixed(2),fmtDate=x=>String(x||''),uiIcon=()=>'<span aria-hidden="true">◈</span>';
const empty=(title,body)=>'<div><b>'+html(title)+'</b><p>'+html(body)+'</p></div>',options=rows=>rows.map(r=>'<option value="'+html(r.id)+'">'+html(r.name)+'</option>').join('');
const products=[{id:'p1',name:'Lampein Baby Diapers Medium',brand:'Lampein',pack_size:'15 pcs',unit:'pack',active:true,selling_price:120},{id:'p2',name:'Milo Chocolate 22g',brand:'Milo',pack_size:'22g',unit:'piece',active:true,selling_price:9},{id:'p3',name:'Nescafe Classic',brand:'Nescafe',unit:'piece',active:true,selling_price:12}];
const suppliers=[{id:'s1',name:'Example wholesale supplier',phone:'09000000000'},{id:'s2',name:'Second supplier with a very long name'}],purchases=[{id:'d1',supplier_id:'s1',status:'draft',purchased_on:'2026-01-02',invoice_no:'D001',total_cost:120,ocr_text:''},{id:'r1',supplier_id:'s2',status:'posted',purchased_on:'2026-01-01',invoice_no:'P001',total_cost:80}];
const state={products,stock:[{product_id:'p1',on_hand:0},{product_id:'p2',on_hand:3}],suppliers,purchases,purchaseItems:[{id:'l1',purchase_id:'d1',product_id:'p1',quantity:1,line_cost:80},{id:'l2',purchase_id:'r1',product_id:'p2',quantity:10,line_cost:80}],selectedPurchase:'d1',priceHistory:[{product_id:'p2',old_price:8,new_price:9,changed_at:'2026-01-01'}],sales:[{id:'sale1',transaction_no:'TEST-001',payment_method:'cash',total:100,created_at:'2026-01-01'}],team:[{user_id:'u1',full_name:'Example Active Staff',role:'staff',active:true,created_at:'2026-01-01'},{user_id:'u2',full_name:'Example Inactive Staff',role:'staff',active:false,created_at:'2026-01-02'}],staffInvites:[],newStaffCode:null,refundCodeConfigured:true};
const productBy=id=>products.find(p=>p.id===id),stockOf=id=>({p1:0,p2:3,p3:20})[id]||0,costOf=()=>6,stockInsights=()=>[{name:'Milo',suggested:2,units:6}],bestCatalogDisplay=x=>x,supplierUnitEvidence=p=>({hasReceipts:p.id==='p2',baseline:6}),supplierCostDetails=p=>p.id==='p2'?'₱6.00':'No cost evidence',receiptReconciliation=()=>({status:'unavailable'}),receiptOcrSuggestions=()=>'',packagingWorksheet=()=>'',receiptPackagingDetails=()=>'',financials=()=>({grossSales:100,refunded:10,revenue:90,gross:40}),refundedOnSale=()=>10;
const q=s=>document.querySelector(s),frame=()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(ok))),check=(ok,msg)=>{if(!ok)throw Error(msg)},change=(el,value,event='input')=>{el.value=value;el.dispatchEvent(new Event(event,{bubbles:true}))};
const shell=q('.shell'),host=q('#fixture'),result=q('#result');
try{for(const theme of ['dark','light']){localStorage.setItem('j450-theme',JSON.stringify(theme));applyPremiumAppearance();host.innerHTML=pricingPage();shell.dataset.screen='pricing';await frame();const visible=el=>el.getBoundingClientRect().width>0&&el.getBoundingClientRect().height>0;const lum=c=>{const rgb=c.match(/[\d.]+/g).slice(0,3).map(x=>{const v=Number(x)/255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4});return rgb[0]*.2126+rgb[1]*.7152+rgb[2]*.0722};for(const el of [...host.querySelectorAll('.owner-pricing-page td b,.pricing-mobile-card h3,.pricing-mobile-metrics strong')].filter(visible)){let n=el,bg;while(n){bg=getComputedStyle(n).backgroundColor;if(bg!=='rgba(0, 0, 0, 0)')break;n=n.parentElement}const l=lum(getComputedStyle(el).color),b=lum(bg);check((Math.max(l,b)+.05)/(Math.min(l,b)+.05)>=4.5,theme+' pricing contrast '+el.textContent)}}for(const theme of ['dark','light']){localStorage.setItem('j450-theme',JSON.stringify(theme));applyPremiumAppearance();shell.dataset.screen='inventory';host.innerHTML=inventoryPage();await frame();const luminance=c=>{const v=c.match(/[0-9.]+/g).slice(0,3).map(x=>{const a=Number(x)/255;return a<=.04045?a/12.92:((a+.055)/1.055)**2.4});return v[0]*.2126+v[1]*.7152+v[2]*.0722};for(const el of host.querySelectorAll('.op382-stock-table td b,.op382-stock-table .tag,.op382-stock-ledger .notice')){if(!el.getClientRects().length)continue;let n=el,bg;while(n){bg=getComputedStyle(n).backgroundColor;if(bg!=='rgba(0, 0, 0, 0)')break;n=n.parentElement}const l=luminance(getComputedStyle(el).color),b=luminance(bg);check((Math.max(l,b)+.05)/(Math.min(l,b)+.05)>=4.5,theme+' inventory contrast '+el.textContent)}}for(const [name,render,required] of [
 ['suppliers',suppliersPage,['#addSupplier','.op382-directory','.op382-add-supplier']],
 ['inventory',inventoryPage,['#j363StockSearch','.op382-stock-table','[data-stock]']],
 ['receipts',receiptsPage,['#addReceipt','#addPurchaseItem','#postPurchase','.op382-receipt-history','.op382-receipt-review']],
 ['pricing',pricingPage,['[data-editprice]','[data-op-query]','.pricing-mobile-cards']],
 ['compare',comparePage,['[data-op-query]','.op382-cost-card']],
 ['sales',salesPage,['#j363SaleSearch','[data-refund]','.op382-revenue']],
 ['team',teamPage,['#generateStaffCode','#refundCodeForm','[data-staffactive]']]
 ]){shell.dataset.screen=name;host.innerHTML=render();bindOperationsWorkspace(document);bindStockFilter(document);bindManagementFilters(document);await frame();for(const sel of required)check(q(sel),name+' missing '+sel);
 check(document.documentElement.scrollWidth<=innerWidth+2,name+' horizontal overflow '+document.documentElement.scrollWidth+'/'+innerWidth);
 for(const panel of host.querySelectorAll('.panel')){const r=panel.getBoundingClientRect();if(r.width>0)check(r.width<=host.clientWidth+2,name+' panel overflow')}
 if(name==='inventory'){check(q('#j363StockCount').textContent==='3 of 3 products','stock total');const filter=q('#j363StockFilter');filter.value='untracked';filter.dispatchEvent(new Event('change'));check(q('#j363StockCount').textContent==='1 of 3 products','unrecorded stock filter');check([...host.querySelectorAll('[data-j363-stock]')].filter(x=>!x.hidden)[0].dataset.j363Stock==='untracked','unknown stock is not zero');filter.value='out';filter.dispatchEvent(new Event('change'));check(q('#j363StockCount').textContent==='1 of 3 products','zero stock filter');filter.value='all';filter.dispatchEvent(new Event('change'));change(q('#j363StockSearch'),'milo');check(q('#j363StockCount').textContent==='1 of 3 products','stock search');check([...host.querySelectorAll('[data-j363-stock]')].filter(x=>!x.hidden).length===1,'stock visibility');}
 if(name==='receipts'){check(q('.op382-capture')!==q('.op382-receipt-review'),'receipt split');check(Boolean(q('.op382-receipt-review').compareDocumentPosition(q('.op382-receipt-history'))&Node.DOCUMENT_POSITION_FOLLOWING),'receipt reading order');check(q('[data-purchase="d1"]').getAttribute('aria-pressed')==='true','selected receipt state');change(q('#j363ReceiptFilter'),'posted','change');check(q('#j363ReceiptCount').textContent==='1 of 2','receipt status filter')}
 if(name==='pricing'){change(q('[data-op-query]'),'milo 22g');check(q('[data-op-count]').textContent==='1 of 3','price filter');check([...host.querySelectorAll('[data-op-entry]')].filter(x=>!x.hidden).every(x=>x.dataset.opId==='p2'),'price filter both layouts')}
 if(name==='compare'){change(q('[data-op-query]'),'impossible');check(q('[data-op-count]').textContent==='0 of 1','compare search');}
 if(name==='sales'){change(q('#j363SaleFilter'),'refunded','change');check(q('#j363SaleCount').textContent==='1 of 1','sales refunds filter')}
 if(name==='team'){change(q('[data-op-filter]'),'inactive','change');check(q('[data-op-count]').textContent==='1 of 2','team filter');check(q('[data-op-id="u1"]').hidden,'inactive filter')}
 }result.textContent='PASS'}catch(e){result.textContent='FAIL '+e.message}
`;
const script=logic.replace('const products=',pages+'\nconst products=');
const fixture='<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1">'+links+'<div class="shell shell-v3 jhb-ui j311-shell j313-shell j330-shell j361-shell j410-retail" data-screen="products"><aside class="sidebar" id="mainSidebar"><div class="brand">Johairah</div></aside><button class="sidebar-scrim" hidden></button><main class="content"><div class="j27-page-body j361-workspace" id="fixture"></div></main></div><pre id="result">PENDING</pre><script type="module">'+script+'</script>';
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
   assert.equal(result,'PASS','Operations layout test at '+width+'px');console.log('Operations layout passed at '+width+'px');
  }
 }catch(e){console.error(err.slice(-2000));throw e}finally{ws?.close();child.kill();await Promise.race([new Promise(ok=>child.once('close',ok)),delay(2500)]);try{rmSync(profile,{recursive:true,force:true})}catch{}}
}
if(require.main===module)server.listen(0,'127.0.0.1',async()=>{try{await smoke(server.address().port)}catch(e){console.error(e);process.exitCode=1}finally{server.close()}});
module.exports={server};
