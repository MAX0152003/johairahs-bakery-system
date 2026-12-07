// Real DOM/browser smoke test; synthetic catalog only, no auth or live payments.
const {createServer}=require('node:http'),{readFileSync,statSync}=require('node:fs'),{resolve,extname}=require('node:path'),{spawn}=require('node:child_process'),assert=require('node:assert/strict');
const root=resolve(__dirname,'..'),mime={'.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.html':'text/html'};
require('./build-retail-css-v410.cjs').buildRetailCss();
const index=readFileSync(resolve(root,'index.html'),'utf8').replace(/<template id="retail-style-source-manifest">[\s\S]*?<\/template>/,'');
const links=index.match(/<link rel="stylesheet"[^>]*>/g).join(''),source=readFileSync(resolve(root,'app.js'),'utf8');
function extract(name){const start=source.indexOf('function '+name+'('),next=source.slice(start+1).search(/\n[ \t]*(?:async )?function\s/);if(start<0||next<0)throw Error('Missing renderer '+name);return source.slice(start,start+next+1)}
const scanStart=source.indexOf('function scanCamera(event)'),markupStart=source.indexOf('modal.innerHTML=',scanStart),markupEnd=source.indexOf('document.body.append(modal)',markupStart);if(scanStart<0||markupStart<0||markupEnd<0)throw Error('Scanner markup missing');
const managerStart=source.indexOf('cover.innerHTML=',source.indexOf('function openEditProductDialog(')),managerEnd=source.indexOf('document.body.append(cover)',managerStart);if(managerStart<0||managerEnd<0)throw Error('Manager markup missing');
const refundStart=source.indexOf('modal.innerHTML=',source.indexOf('function refundDialog(')),refundEnd=source.indexOf('document.body.append(modal)',refundStart);if(refundStart<0||refundEnd<0)throw Error('Refund markup missing');
const pages=['lookupPage','checkoutPage','adminDashboard','ownerDashboard','priceDetailView','authView','operationsAttention','spatialSalesMarkup','receiptOcrSuggestions','smartOperationsPage','applySmartOperationsFilter','bakeryPlannerMarkup'].map(extract).join('\n')+'\nfunction managerMarkup(p){const cover={},recordedCost=0,packConflict=recordedPackConflict(p,canonicalPack);'+source.slice(managerStart,managerEnd)+'return cover.innerHTML}'+'\nfunction refundMarkup(sale,lines){const modal={},saleId=sale.id;'+source.slice(refundStart,refundEnd)+'return modal.innerHTML}'+'\nfunction scannerMarkup(lookupMode){const modal={};'+source.slice(markupStart,markupEnd)+'return modal.innerHTML}';
const logic=String.raw`
import {dailyBrief,themeControls,bindPremiumAppearance,openCommandCenter,applyPremiumAppearance} from '/premium-workspace-v450.mjs';
import {gcashOverviewMarkup} from '/gcash-overview-v106.mjs';
import {recordedSalesDays} from '/spatial-core-v360.mjs';
const premiumBriefMarkup=()=>'<section class="j450-brief">Today at the store</section>';
import {gcashPage} from '/gcash-v103.js';
import {canonicalPack} from '/product-tools.js';
import {recordedPackConflict} from '/catalog-media-v169.mjs';
import {photoDB,photoKey,photoLocalUrl,readLocalPreview,repairDue} from '/photo-lifecycle.mjs';
import {motionAllowed,visualMotion} from '/ui-motion-v310.mjs';
import {bindReceiptLogFilters,bindPhotoZoom,bindRetailValidation,bindProductContext} from '/retail-interactions-v410.mjs';
const html=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;'),peso=n=>'₱'+Number(n).toFixed(2),uiIcon=()=>'<span aria-hidden="true">◈</span>';
const empty=(a,b)=>'<div><b>'+a+'</b><p>'+b+'</p></div>',savedScansButton=()=>'<button type="button">Saved scans</button>',offlineSalesPanel=()=>'',lookupResults=()=>'',scanSavedMessage='';
const configured=true;const state={authTab:'login',setupOpen:false,authMessage:'',user:null,search:'',profile:{role:'staff'},offline:false,scanPreviewUrl:'',aiSuggestions:[],externalResults:[],cart:[{id:'p',qty:2}],sales:[],stock:[]},products=[{id:'p',name:'Example product with a long name',sku:'TEST',selling_price:12,active:true,barcode:'12345678'}];
const productBy=id=>products.find(p=>p.id===id),searchProducts=()=>products,owner=()=>state.profile.role==='owner',pagesFor=()=>['lookup','catalog','checkout','gcash','transactions','admin','dashboard','profile','smart'],selectedWorkspace=()=>owner()?'admin':'staff';
const operationCounts=()=>({products:214,reviews:12,receipts:1,low:213,staff:3}),spatialAttentionMarkup=()=>'',workflowPriorityMarkup=()=>'',recentStoreActivity=()=>'',aiHealthMarkup=()=>'',liveAICheckMarkup=()=>'',localReasoningEnabled=()=>false,localReasoningCapable=()=>false,financials=()=>({revenue:90,gross:40,stockValue:70,refunded:10}),stockAttention=()=>({out:[],low:[],untracked:[]}),stockOf=()=>0,refundedOnSale=()=>0,receiptSuggestions=()=>[],receiptArithmeticHints=()=>[{quantity:2,unitPrice:10,suggestedTotal:20,rawLine:'Synthetic OCR'}];
import {bakeryJournalMarkup} from '/bakery-journal-v132.mjs';
import {preorderMarkup} from '/bakery-preorders-v260.mjs';
const catalogKnowledgeAudit=()=>({total:1,counts:{},priority:[],priorityCount:0}),consistencyAudit=()=>({affected:0,issues:[],stockIssues:0}),demandBacktest=()=>({status:'insufficient'}),storeInsights=()=>({revenue:0,sold:0,top:[],slow:[],lostMargin:[]}),duplicateAudit=()=>[],catalogEvidenceAlerts=()=>({issues:[],barcodeConflicts:[]}),demandForecast=()=>[],purchaseBudget=()=>({rows:[],total:0}),postedUnitEvidence=()=>({count:0}),knowledgeIssueLabel=Object.fromEntries(['image','source','category','brand','pack','barcode_missing','barcode_unverified','metadata'].map(k=>[k,k])),reconciliationMarkup=()=>'',marginMarkup=()=>'<p class="smart-note">No cost evidence</p>';
const q=s=>document.querySelector(s),frame=()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(ok))),check=(ok,msg)=>{if(!ok)throw Error(msg)},visible=el=>{if(!el)return false;const r=el.getBoundingClientRect(),s=getComputedStyle(el);return r.width>0&&r.height>0&&s.visibility!=='hidden'&&s.display!=='none'};
const host=q('#fixture'),shell=q('.shell'),result=q('#result');
const photo=()=>'<img class="item-photo photo-cutout-applied" alt="Synthetic photo" src="/icon.svg">',catalogDisplayName=x=>x,productShowcasePalette=()=>'neutral',categoryOptions=()=>'<option>Food</option>',displayCatalogPhotoUrl=x=>x||'',selectedPublic=()=>null,approvalPhotoStage=()=>'<div class="product-display-stage j361-showcase">'+photo()+'<button class="j361-showcase-zoom">View image</button></div>',approvedOnlinePriceComparison=()=>'<p>No verified reference</p>';
function contrast(a,b){const parse=c=>{const v=c.match(/[\d.]+/g).map(Number);return v.slice(0,3).map(n=>{const x=n/255;return x<=.04045?x/12.92:Math.pow((x+.055)/1.055,2.4)})};const lum=c=>{const p=parse(c);return p[0]*.2126+p[1]*.7152+p[2]*.0722};const x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)}
function effectiveBackground(el){for(let n=el;n;n=n.parentElement){const c=getComputedStyle(n).backgroundColor;if(c!=='rgba(0, 0, 0, 0)'&&c!=='transparent')return c}return 'rgb(255, 255, 255)'}
function checkContrast(el,label){check(Boolean(el),label+' missing');const color=getComputedStyle(el).color,bg=effectiveBackground(el),ratio=contrast(color,bg);check(ratio>=4.5,label+' contrast '+ratio.toFixed(2)+' ('+color+' on '+bg+')')}
async function checkDashboardGeometry(theme){
 state.profile={role:'owner'};shell.dataset.screen='admin';host.innerHTML=adminDashboard();await frame();
 const areas=['.j458-overview','.j458-actions','.j458-manage'].map(sel=>q(sel).getBoundingClientRect());
 check(areas[0].bottom+4<=areas[1].top,theme+' overview overlaps quick actions '+JSON.stringify(areas.map(r=>[r.top,r.bottom])));
 check(areas[1].bottom+4<=areas[2].top,theme+' quick actions overlap management');
 for(const section of ['.j458-overview','.j458-actions']){
  const parent=q(section).getBoundingClientRect();const children=[...q(section).querySelectorAll('button')].map(el=>el.getBoundingClientRect());
  for(let i=0;i<children.length;i++){const r=children[i];check(r.left>=parent.left-1&&r.right<=parent.right+1&&r.top>=parent.top-1&&r.bottom<=parent.bottom+1,theme+' button outside '+section);
   for(let j=i+1;j<children.length;j++){const b=children[j];check(!(Math.min(r.right,b.right)-Math.max(r.left,b.left)>1&&Math.min(r.bottom,b.bottom)-Math.max(r.top,b.top)>1),theme+' overlapping buttons '+section);}}
 }
 check(document.documentElement.scrollWidth<=innerWidth+2,theme+' dashboard overflow');
}
async function checkAuthPalette(theme){
 const old=state.profile;state.profile=null;state.authTab='login';shell.style.setProperty('display','none','important');
 const auth=document.createElement('div');auth.innerHTML=authView();document.body.insertBefore(auth,shell);
 try{
  bindPremiumAppearance(document);auth.querySelector('[data-j450-theme-choice='+theme+']').click();await frame();
  const css=getComputedStyle(document.documentElement),color=v=>{const n=document.createElement('span');n.style.color=css.getPropertyValue(v).trim();auth.append(n);const val=getComputedStyle(n).color;n.remove();return val};
  check(getComputedStyle(auth.querySelector('.auth-card')).backgroundColor===color('--j454-surface'),theme+' auth surface mismatch');
  check(getComputedStyle(auth.querySelector('.auth-side')).backgroundColor===color('--retail-bg'),theme+' auth page background mismatch');
  check(getComputedStyle(auth.querySelector('.auth-story')).backgroundColor===color('--j451-hero'),theme+' auth story palette mismatch');
  for(const sel of ['.auth-heading h2','.auth-heading p','input[name=email]','input[name=password]','.auth-primary','.auth-tabs button.current','.auth-help'])checkContrast(auth.querySelector(sel),theme+' auth '+sel);
  check(auth.querySelector('.brandmark img')?.getAttribute('src')==='/icon-192.png',theme+' auth logo mismatch');
  check(document.documentElement.scrollWidth<=innerWidth+2,theme+' auth horizontal overflow');
  state.authTab='staff';auth.innerHTML=authView();await frame();check(auth.querySelector('#signupStaffForm')&&auth.querySelector('input[name=invite_code]'),theme+' staff registration lost');
  checkContrast(auth.querySelector('.auth-heading h2'),theme+' registration heading');checkContrast(auth.querySelector('.auth-primary'),theme+' registration submit');
  check(document.documentElement.scrollWidth<=innerWidth+2,theme+' registration horizontal overflow');
 }finally{auth.remove();shell.style.removeProperty('display');state.profile=old;state.authTab='login'}
}
async function checkSmartGeometry(theme){
 state.profile={role:'owner'};state.products=products;shell.dataset.screen='smart';host.innerHTML=smartOperationsPage();await frame();
 const root=q('#smartOperationsHub'),groups=[...root.querySelectorAll('[data-smart-group]')],panels=[...root.querySelectorAll('.smart-grid>.panel')];
 check(groups.map(x=>x.dataset.smartGroup).join(',')==='review,inventory,pricing,insights,maintenance,tools',theme+' smart groups order');
 check(panels.length===18,theme+' missing smart panels '+panels.length);
 check(!q('.j553-ai-diagnostics').open,theme+' diagnostics not collapsed');
 const bounds=el=>el.getBoundingClientRect();for(let i=1;i<groups.length;i++)check(bounds(groups[i-1]).bottom<=bounds(groups[i]).top+1,theme+' smart group overlap');
 for(const p of panels){const r=bounds(p),g=bounds(p.parentElement);check(r.width>0&&r.height>0&&r.left>=g.left-1&&r.right<=g.right+1,theme+' smart panel overflow');}
 for(const group of groups){const list=[...group.querySelectorAll('.smart-grid>.panel')];for(let i=0;i<list.length;i++)for(let j=i+1;j<list.length;j++){const x=bounds(list[i]),y=bounds(list[j]);check(!(Math.min(x.right,y.right)-Math.max(x.left,y.left)>1&&Math.min(x.bottom,y.bottom)-Math.max(x.top,y.top)>1),theme+' smart cards overlap')}}
 checkContrast(q('.j553-group-title'),theme+' smart heading');checkContrast(q('.smart-note'),theme+' smart note');
 for(const filter of ['catalog','inventory','pricing','insights','tools','all']){applySmartOperationsFilter(root,filter);await frame();check(panels.every(p=>p.hidden===(filter!=='all'&&p.dataset.smartCategory!==filter)),theme+' smart filter '+filter);check(groups.every(g=>g.hidden===[...g.querySelectorAll('.smart-grid>.panel')].every(p=>p.hidden)),theme+' empty smart group');}
 check(document.documentElement.scrollWidth<=innerWidth+2,theme+' smart horizontal overflow');
}
async function checkOperationalTheme(theme){
 state.profile={role:'owner'};shell.dataset.screen='dashboard';host.innerHTML=ownerDashboard();await frame();
 for(const sel of ['.jhb-health-grid b','.jhb-health-grid small','.gc-overview-kpi span','.gc-overview-kpi strong','.gc-overview-kpi small','.gc-overview-unclaimed','.j360-chart small','#j360ChartValue'])checkContrast(q(sel),theme+' owner '+sel);
 check(q('.j360-chart button[data-zero=true]'),'Zero sales state missing');
 const color=getComputedStyle(q('.j360-bar-space')).backgroundColor;check(theme!=='dark'||color!=='rgb(242, 244, 244)',theme+' old chart background');
 shell.dataset.screen='gcash';host.innerHTML=gcashPage(true);q('[data-gc-panel="verify"]').hidden=true;q('[data-gc-panel="history"]').hidden=false;q('#gcReceiptLog').innerHTML='<div class="gc-receipt-log"><article class="gc-history-row"><div><b>TEST-REF</b><small>Receipt date</small><span class="gc-state" data-state="pending">Not yet claimed</span><small>Receipt only · funds not verified</small></div><strong>₱100.00</strong></article></div>';await frame();
 for(const sel of ['.gc-history-row b','.gc-history-row small','.gc-history-row strong','.gc-history-row .gc-state'])checkContrast(q(sel),theme+' GCash '+sel);
 shell.dataset.screen='receipts';host.innerHTML='<div class="j410-receipts">'+receiptOcrSuggestions({status:'draft',ocr_text:'Synthetic OCR'})+'</div>';await frame();
 for(const sel of ['.receipt-ai-suggestions h3','.receipt-ai-arithmetic summary','.receipt-cost-note','.receipt-ai-suggestions .tag'])checkContrast(q(sel),theme+' OCR '+sel);
 const modal=document.createElement('div');modal.className='modalcover';modal.innerHTML=refundMarkup({id:'s',transaction_no:'TEST-REF',total:45},[{id:'l',product_id:'p',available:3,unit_price:15}]);document.body.append(modal);await frame();
 try{for(const sel of ['h2','h3','.refund-line b','.refund-line small','.refund-estimate strong','label.checkrow','textarea','.notice','#refundForm>button[type=submit]'])checkContrast(modal.querySelector(sel),theme+' refund '+sel);
 const dialog=modal.querySelector('.refund-modal');check(dialog.getBoundingClientRect().height<=innerHeight+1,theme+' refund overflow');const submit=modal.querySelector('#refundForm>button[type=submit]');submit.scrollIntoView({block:'end'});await frame();check(submit.getBoundingClientRect().bottom<=innerHeight+2,theme+' refund submit unreachable');
 }finally{modal.remove()}
}
async function checkProductDialogs(theme){
 const p={id:'p',name:'Example 40g',pack_size:'20g',sku:'TEST',unit:'piece',brand:'Example',selling_price:25,active:true,description:'Synthetic product'};
 state.profile.role='owner';state.lookup=p;state.productPhotos=[];
 const cover=document.createElement('div');cover.id='editExistingProduct';cover.className='modalcover product-manager-cover j362-manager';cover.innerHTML=managerMarkup(p);document.body.append(cover);await frame();
 for(const selector of ['.product-manager-head h2','.j362-product-identity strong','.j361-manager-price','.product-manager-cost strong','.product-manager-cost small','.manager-photo-help strong','.manager-photo-source','.product-manager-image-link label','input[name=price]','input[name=image_url]','#saveProductManager','.j523-pack-warning'])checkContrast(cover.querySelector(selector),theme+' manager '+selector);
 const nav=cover.querySelector('.j330-manager-nav'),scroll=cover.querySelector('.product-manager-scroll'),footer=cover.querySelector('.product-manager-save');check(nav.getBoundingClientRect().bottom<=scroll.getBoundingClientRect().top+2,theme+' manager nav overlaps scroll');check(scroll.getBoundingClientRect().bottom<=footer.getBoundingClientRect().top+2,theme+' manager footer overlaps scroll');check(scroll.clientHeight>20,theme+' manager content collapsed');cover.remove();
 const dialog=document.createElement('dialog');dialog.className='product-detail-dialog j361-product-detail j410-product-detail';dialog.innerHTML='<div class="detail-dialog-header"><span>Product details</span><button class="close-detail">×</button></div><section class="panel price-panel price-v6">'+priceDetailView()+'</section>';document.body.append(dialog);dialog.showModal();await frame();
 for(const selector of ['.detail-dialog-header span','.close-detail','.current-product h2','.reference-size','.j361-price-block small','.approved-price','.j361-approved-tag','.j361-product-more summary','.catalog-photo-compare-launch','.j523-pack-warning'])checkContrast(dialog.querySelector(selector),theme+' product detail '+selector);
 check(dialog.getBoundingClientRect().width<=innerWidth+2,theme+' detail overflow');dialog.close();dialog.remove();state.lookup=null;
}

try{
 const source='https://example.invalid/stable-photo.png',account='isolated-browser-fixture',key=photoKey(account,source),cache=await caches.open('jhb-test-durable-media'),width=new URL(location.href).searchParams.get('width');
 if(width==='360'||new URL(location.href).searchParams.get('seed')==='1'){const canvas=document.createElement('canvas');canvas.width=canvas.height=32;const ctx=canvas.getContext('2d');ctx.fillStyle='red';ctx.fillRect(8,8,16,16);const blob=await new Promise(ok=>canvas.toBlob(ok,'image/png'));await photoDB.saveOriginal(key,blob);await photoDB.saveFallback(key,blob);await photoDB.put({key,account,source,status:'ready',kind:'transparent',at:Date.now()});await cache.put(photoLocalUrl(source,location.origin),new Response(blob,{headers:{'Content-Type':'image/png','X-JHB-Photo-Integrity':'v523-source-preserved'}}))}
 const persisted=(await photoDB.list(account)).find(r=>r.key===key);check(persisted?.status==='ready'&&!repairDue(persisted),'Persisted image lifecycle lost');const original=await photoDB.original(key),fallback=await photoDB.fallback(key),cached=await readLocalPreview(cache,source,location.origin);check(original?.size>0&&fallback?.size===original.size&&cached&&(await cached.blob()).size===original.size,'Original/processed cache lost across navigation');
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
 host.innerHTML=themeControls();bindPremiumAppearance(document);q('[data-j450-theme-choice=dark]').click();await frame();check(document.documentElement.dataset.j450Theme==='dark','Dark appearance not active');await checkDashboardGeometry('dark');await checkSmartGeometry('dark');await checkOperationalTheme('dark');await checkAuthPalette('dark');await checkProductDialogs('dark');shell.dataset.screen='lookup';host.innerHTML=lookupPage();await frame();check(document.documentElement.scrollWidth<=innerWidth+2,'Dark lookup overflow');check(getComputedStyle(shell).backgroundColor!=='rgb(255, 255, 255)','Dark shell still white');const darkScanner=document.createElement('div');darkScanner.className='modalcover scan-cover scan-classic-v285 scan-compact-v286 scan-fill-v287 j311-scanner j330-scanner j360-camera j410-scanner';darkScanner.innerHTML=scannerMarkup(true);document.body.append(darkScanner);await frame();check(visible(darkScanner.querySelector('#scannerTitle')),'Dark scanner title hidden');checkContrast(darkScanner.querySelector('#scannerTitle'),'Dark scanner title');check(visible(darkScanner.querySelector('.camera-manual-entry')),'Manual barcode control hidden');darkScanner.remove();host.innerHTML='<div class="approved-match-list"><button class="result-item"><span class="photo-empty"></span><span class="result-copy"><strong>Sample product</strong><small>250g</small></span><span class="result-price"><strong>₱25.00</strong></span><span class="result-chevron">›</span></button></div><section id="staffEstimateQueue" class="staff-estimate-restored staff-estimate-v59"><details class="staff-estimate-expand"><summary class="staff-estimate-line"><span class="staff-estimate-photo staff-estimate-placeholder"></span><span class="staff-estimate-info"><strong>Sample estimate</strong><small>250g</small></span><span class="staff-estimate-head-prices"><span><small>Staff estimate</small><b>₱25.00</b></span></span><span class="staff-estimate-chevron">›</span></summary></details></section><div class="smart-hub"><header class="smart-hub-header"><h2>Smart operations</h2></header></div>';await frame();for(const selector of ['.result-copy strong','.staff-estimate-info strong','.smart-hub-header h2'])checkContrast(q(selector),selector+' dark text');for(const selector of ['.approved-match-list','.staff-estimate-expand','.smart-hub-header'])check(getComputedStyle(q(selector)).backgroundColor!=='rgb(255, 255, 255)',selector+' dark surface');check(document.documentElement.scrollWidth<=innerWidth+2,'Dark results overflow');document.documentElement.dataset.j450Effects='reduced';check(!motionAllowed(),'Reduced resource motion guard');check(visualMotion(q('.result-item'),[{opacity:0},{opacity:1}])===null,'Reduced mode animated');host.innerHTML=themeControls();bindPremiumAppearance(document);q('[data-j450-theme-choice=light]').click();check(document.documentElement.dataset.j450Theme==='light','Light appearance not active');await checkDashboardGeometry('light');await checkSmartGeometry('light');await checkOperationalTheme('light');await checkAuthPalette('light');await checkProductDialogs('light');
 let chosen='';openCommandCenter({entries:[{key:'inventory',label:'Inventory',aliases:'stock'}],products,recent:[],choosePage:k=>chosen=k,chooseProduct:k=>chosen=k,canOpen:()=>true});const cmd=q('.j450-command-dialog');check(cmd?.open,'Command center not open');const input=cmd.querySelector('input');input.value='open stock';input.dispatchEvent(new Event('input'));check(cmd.querySelector('.j450-command-results button b')?.textContent==='Inventory','Command matching failed');cmd.querySelector('.j450-command-results button').click();await frame();check(chosen==='inventory'&&!q('.j450-command-dialog[open]'),'Command action failed');
 result.textContent='PASS'
}catch(e){result.textContent='FAIL '+e.message}
`;
const script=logic.replace('const state=',()=>pages+'\nconst state=');
const fixture='<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1">'+links+'<script>window.addEventListener("error",e=>{const r=document.querySelector("#result");if(r)r.textContent="FAIL "+e.message});window.addEventListener("unhandledrejection",e=>{const r=document.querySelector("#result");if(r)r.textContent="FAIL "+String(e.reason)})</script><div class="shell shell-v3 jhb-ui j311-shell j313-shell j330-shell j361-shell j410-retail" data-screen="lookup"><aside class="sidebar" id="mainSidebar"><div class="brand">Johairah</div></aside><button class="sidebar-scrim" hidden></button><main class="content"><div class="j27-page-body j361-workspace" id="fixture"></div></main></div><pre id="result">PENDING</pre><script type="module">'+script+'</script>';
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
  for(const [width,height,mobile] of [[360,800,true],[440,956,true],[768,1024,true],[956,440,true],[1024,768,false],[1280,800,false],[1720,864,false],[1920,1080,false]]){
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
