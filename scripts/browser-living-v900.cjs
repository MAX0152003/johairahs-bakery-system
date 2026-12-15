// Real Chromium fixture test. No live database, accounts or payments.
const {createServer}=require('node:http'),{readFileSync,statSync,existsSync,mkdtempSync,rmSync}=require('node:fs'),{resolve,extname,join}=require('node:path'),{tmpdir}=require('node:os'),{spawnSync}=require('node:child_process'),{createRequire}=require('node:module'),assert=require('node:assert/strict');
const root=resolve(__dirname,'..'),pub=resolve(root,'public'),source=readFileSync(resolve(root,'app.js'),'utf8'),index=readFileSync(resolve(pub,'index.html'),'utf8');
const css=index.replace(/<template id="retail-style-source-manifest">[\s\S]*?<\/template>/,'').match(/<link rel="stylesheet"[^>]*>/g).join('');
const extract=name=>{const i=source.indexOf('function '+name+'('),n=source.slice(i+1).search(/\n(?:async )?function\s/);if(i<0||n<0)throw Error('Missing renderer '+name);return source.slice(i,i+n+1).trim()};
const names=['receivingPreview873','comparePage','closingMarkup871','bindClosing871','livingFeedbackMarkup892'];
const functions=names.map(extract).join('\n');
const fixture='<!doctype html><html data-j450-theme="light"><meta name="viewport" content="width=device-width,initial-scale=1">'+css+'<div id="app"><main id="fixture" style="padding:12px;max-width:100%;min-width:0"></main></div><pre id="result">PENDING</pre><script type="module">'+
"import {receiptComposition873,paymentComparison873} from '/living-insights-v873.mjs';import {dailyPreview871,manilaDay871,cashPreview871,replay872} from '/living-v871.mjs';import {supplierGroups884,supplierComparisonEvidence} from '/living-supplier-v883.mjs';import {closingBounds886,receivingEvidence887,replayFilter888,closingReview890} from '/living-closing-v886.mjs';import {closingSnapshot880} from '/living-planning-v880.mjs';import {createFeedback892} from '/living-device-v891.mjs';import {associateLabels896,createReplayGate898} from '/living-release-v900.mjs';\n"+functions+'\n'+
"const $=s=>document.querySelector(s),html=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('\"','&quot;'),peso=n=>'₱'+Number(n).toFixed(2),fmtDate=x=>String(x),empty=(a,b)=>html(a)+' '+html(b),photo=()=>'<img src=\"/icon.svg\" alt=\"Synthetic product\">',warn=x=>{throw Error(x)},owner=()=>state.profile.role==='owner';const products=Array.from({length:28},(_,i)=>({id:'p'+i,name:'Product '+i+' long label',active:true,selling_price:10})),productBy=id=>products.find(p=>p.id===id),purchaseItems=products.map((p,i)=>({id:'line'+i,purchase_id:'r',product_id:p.id,quantity:2,line_cost:10})),state={user:{id:'qa'},profile:{role:'owner'},offline:false,products,purchaseItems,purchases:[{id:'r',status:'posted',supplier_id:'s',purchased_on:'2026-12-10'}],suppliers:[{id:'s',name:'Example supplier'}],sales:[{id:'s1',total:100,payment_method:'cash',created_at:'2026-12-10T01:00:00Z',transaction_no:'QA-1'}],refunds:[]};const feedback892=createFeedback892({storage:()=>null});const db={from(){throw Error('Synthetic fixture does not use live database')}};const check=(ok,m)=>{if(!ok)throw Error(m)};try{const host=$('#fixture');host.innerHTML='<div class=\"field\"><label>Example field</label><input></div>'+receivingPreview873(state.purchases[0],purchaseItems)+comparePage()+closingMarkup871()+livingFeedbackMarkup892();associateLabels896(host);check(host.querySelector('.field label').htmlFor===host.querySelector('.field input').id,'label association');check(host.querySelectorAll('.receiving-product873').length===28,'all receiving items');check(host.querySelectorAll('.op382-cost-card').length===28,'supplier cards');check(host.querySelector('#livingSound892').checked===false,'audio opt-in');bindClosing871();const day=$('#closingDate871');day.value='2026-12-10';day.dispatchEvent(new Event('input',{bubbles:true}));check($('[data-close871=\"cash\"]').textContent==='₱100.00','closing cash');const replay=$('[data-replay-list872]').firstElementChild;const counted=$('[data-cash871=\"counted\"]');counted.value='100';counted.dispatchEvent(new Event('input',{bubbles:true}));check($('[data-replay-list872]').firstElementChild===replay,'replay DOM reused');$('#cashReviewed890').checked=true;counted.value='120';counted.dispatchEvent(new Event('input',{bubbles:true}));check(!$('#cashReviewed890').checked,'review reset');day.value='2026-12-11';day.dispatchEvent(new Event('input',{bubbles:true}));check(counted.value===''&&$('[data-close871=\"cash\"]').textContent==='₱0.00','date reset');state.profile.role='staff';check(closingMarkup871()==='','owner-only close');state.profile.role='owner';document.querySelectorAll('details').forEach(d=>d.open=true);await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));check(document.documentElement.scrollWidth<=innerWidth+2,'horizontal overflow '+document.documentElement.scrollWidth+'/'+innerWidth);$('#result').textContent='PASS'}catch(e){$('#result').textContent='FAIL '+e.message}</script>";
const mime={'.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.html':'text/html','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp'};
const server=createServer((req,res)=>{try{const p=new URL(req.url,'http://127.0.0.1').pathname;if(p==='/__living900'){res.setHeader('Content-Type','text/html; charset=utf-8');return res.end(fixture)}const file=resolve(pub,'.'+p);if(!file.startsWith(pub+'/')||!statSync(file).isFile())throw Error('not found');res.setHeader('Content-Type',mime[extname(file)]||'application/octet-stream');res.end(readFileSync(file))}catch{res.statusCode=404;res.end('not found')}});
(async()=>{let browser,dir;try{dir=mkdtempSync(join(tmpdir(),'jhb-browser900-'));require('node:fs').writeFileSync(join(dir,'package.json'),JSON.stringify({private:true,overrides:{'bare-fs':'4.4.4'}}));const install=spawnSync('npm',['install','--prefix',dir,'--no-save','--package-lock=false','--ignore-scripts','--omit=optional','--no-audit','--no-fund','playwright-core@1.51.1','@sparticuz/chromium@133.0.0'],{stdio:'inherit',timeout:120000});assert.equal(install.status,0,'browser QA dependency install failed');const req=createRequire(join(dir,'package.json')),pw=req('playwright-core'),pack=req('@sparticuz/chromium');browser=await pw.chromium.launch({executablePath:await pack.executablePath(),args:pack.args,headless:true});await new Promise(ok=>server.listen(0,'127.0.0.1',ok));const context=await browser.newContext({reducedMotion:'reduce',serviceWorkers:'block'}),page=await context.newPage();const pageErrors=[];page.on('pageerror',e=>{pageErrors.push(e.message);console.error('QA page error:',e.message)});for(const [width,height] of [[360,800],[440,956],[768,1024],[956,440],[1280,800]]){await page.setViewportSize({width,height});await page.goto('http://127.0.0.1:'+server.address().port+'/__living900');await page.waitForFunction(()=>document.querySelector('#result')?.textContent!=='PENDING',{},{timeout:15000});assert.equal(await page.locator('#result').textContent(),'PASS','Chromium '+width+'x'+height);console.log('V900 Chromium fixture PASS '+width+'x'+height)}console.log('V900 five Chromium viewport checks passed');
const rackSource=source.slice(source.indexOf('function catalogViews865('),source.indexOf('let rackPhotoFrame864='));
await page.setViewportSize({width:390,height:844});
await page.evaluate(async src=>{const {bindRack864}=await import('/rack-v864.mjs');const {immersiveTone750}=await import('/immersive-v750.mjs');const {mountStations870}=await import('/stations-v870.mjs');const {mountWorkspace780}=await import('/interactive-v780.mjs');const h=x=>String(x??'').replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;');const render=new Function('html','peso','catalogDisplayName','catalogPackDisplay','immersiveTone750','empty','uiIcon',src+';return rackMarkup864')(h,n=>'PHP '+n,String,p=>p.pack_size||'',immersiveTone750,()=>'',()=>'<svg></svg>');const rows=[{category:'Baby Care',products:[{id:'a',name:'Lampein Small',selling_price:110,pack_size:'15 pcs'},{id:'b',name:'Lampein Medium',selling_price:115}]},{category:'Coffee',products:[{id:'c',name:'Coffee',selling_price:10}]}];const app=document.querySelector('#app');app.innerHTML='<div class="station-world870 rack-world864 native-world866 j410-retail j361-shell atelier902 studio910 showroom911"><div class="j361-workspace">'+render(rows,'owner')+'</div></div>';const canvas=document.createElement('canvas');canvas.width=180;canvas.height=180;const ctx=canvas.getContext('2d');ctx.fillStyle='#d0ab85';ctx.fillRect(8,50,164,90);const url=canvas.toDataURL();bindRack864(app,{photo:()=>'<img class="item-photo photo-cutout-applied" src="'+url+'" alt="Fixture product">',money:String,motion:()=>true,open:id=>window.inspected901=id});mountStations870(app.firstElementChild,{page:'products',canAnimate:()=>true});mountWorkspace780(app.firstElementChild,{page:'products',canAnimate:()=>true});window.qaRack901=app;},rackSource);
await page.waitForFunction(()=>{const x=document.querySelector('[data-focus864=true] .rack-suspension901');return x&&parseInt(x.style.getPropertyValue('--rack-contact901'))>0});
assert.equal(await page.locator('[data-explore-select867],[data-category-jump866],.station-steps870,.scene-index780').count(),0);
assert.equal(await page.locator('[data-rack-index864]').textContent(),'01 / 03');
const geometry=await page.evaluate(()=>{const b=document.querySelector('.rack-beam864').getBoundingClientRect(),h=document.querySelector('[data-focus864=true] .rack-hook901').getBoundingClientRect(),c=document.querySelector('[data-focus864=true] .rack-hook901 i').getBoundingClientRect(),im=document.querySelector('[data-focus864=true] .rack-photo864 img').getBoundingClientRect();return {rail:b.top,hook:h.top,clip:c.bottom,photoTop:im.top,photoWidth:im.width,photoHeight:im.height,overflow:document.documentElement.scrollWidth-innerWidth}});assert.ok(Math.abs(geometry.rail-geometry.hook)<5,'hanger attaches to rail');assert.ok(geometry.clip>=geometry.photoTop,'clamp reaches photo');assert.ok(geometry.overflow<=2,'rack overflow');
await page.emulateMedia({reducedMotion:'no-preference'});const box=await page.locator('[data-rack-zone864]').boundingBox();await page.mouse.move(box.x+box.width*.65,box.y+65);await page.mouse.down();await page.mouse.move(box.x+box.width*.23,box.y+65,{steps:8});await page.mouse.up();assert.notEqual(await page.locator('[data-rack-index864]').textContent(),'01 / 03');assert.ok(await page.evaluate(()=>[...document.querySelectorAll('.rack-suspension901')].some(el=>el.getAnimations().length>0)),'physical sway was not started');await page.waitForFunction(()=>[...document.querySelectorAll('.rack-suspension901')].every(el=>el.getAnimations().every(a=>a.playState==='finished'||a.playState==='idle')),{},{timeout:3500});await page.locator('[data-rack-zone864]').focus();await page.keyboard.press('End');assert.equal(await page.locator('[data-rack-name864]').textContent(),'Coffee');await page.locator('[data-rack-open864]').click();assert.equal(await page.evaluate(()=>window.inspected901),'c');await page.emulateMedia({reducedMotion:'reduce'});await page.locator('[data-rack-zone864]').focus();await page.keyboard.press('Home');await page.waitForFunction(()=>[...document.querySelectorAll('.rack-suspension901')].every(el=>el.getAnimations().length===0),{},{timeout:1500});assert.equal(await page.locator('[data-rack-index864]').textContent(),'01 / 03');console.log('V901 physical rack attachment, swipe inertia, all-category access, keyboard, reduced motion and duplicate-control checks passed');
await page.locator('[data-compare-category869="0"]').click();assert.equal(await page.locator('[data-compare-title904]').textContent(),'Baby Care · Compare');await page.locator('[data-luxe-zoom980]').evaluate(el=>{el.value='150';el.dispatchEvent(new Event('input',{bubbles:true}))});assert.equal(await page.locator('[data-luxe-zoom-value980]').textContent(),'150%');assert.equal(await page.locator('[data-compare-stage904]').evaluate(el=>el.style.getPropertyValue('--luxe-zoom980')),'1.5');await page.locator('[data-luxe-zoom980]').evaluate(el=>{el.value='100';el.dispatchEvent(new Event('input',{bubbles:true}))});console.log('V980 linked comparison zoom passed');assert.equal(await page.locator('.compare-column904').count(),2);await page.locator('.compare-column904 [data-pin904]').first().click();assert.equal(await page.locator('.compare-column904').count(),1);await page.locator('.compare-option904 [data-pin904][aria-pressed=false]').first().click();assert.equal(await page.locator('.compare-column904').count(),2);await page.locator('.compare-back869').click();assert.equal(await page.locator('[data-main865]').isVisible(),true);assert.equal(await page.locator('.lane903').count(),2);assert.equal(await page.locator('.lane903 [data-inspect-choice865]').count(),3);assert.equal(await page.locator('.lane903 .shelf-product866').first().evaluate(el=>getComputedStyle(el).borderTopWidth),'0px');console.log('V910 actual comparison pin/unpin, category selection, back and borderless lane checks passed');await page.locator('[data-rack-range864]').fill('2');assert.equal(await page.locator('[data-rack-name864]').textContent(),'Coffee');assert.equal(await page.locator('.lane-stage911').count(),2);assert.equal(await page.locator('.lane-progress911').count(),2);await page.locator('[data-rack-range864]').fill('0');assert.equal(await page.locator('[data-rack-name864]').textContent(),'Lampein Small');console.log('V911 interactive rack scrubber and continuous category stage verified');assert.equal(await page.locator('.lane-progress911').first().isVisible(),false);assert.equal(await page.locator('.shelf-track866').first().evaluate(el=>getComputedStyle(el).scrollbarWidth),'none');assert.equal(await page.locator('.lane-copy903 small').first().evaluate(el=>getComputedStyle(el).color),'rgb(83, 101, 91)');console.log('V914 shelf progress hidden, horizontal scroll retained and product sizes readable');assert.equal(await page.locator('[data-category-jump925]').count(),2);await page.locator('[data-category-jump925="1"]').click();assert.equal(await page.locator('[data-rack-name864]').textContent(),'Coffee');assert.equal(await page.locator('.lane-stage911').first().evaluate(el=>getComputedStyle(el).borderTopWidth),'0px');await page.locator('[data-rack864]').evaluate(el=>el.dispatchEvent(new CustomEvent('minimal-action925',{detail:{kind:'basket',id:'c'}})));assert.equal(await page.locator('[data-bundle-count864]').textContent(),'1 / 3 selected');await page.locator('[data-bundle-reset865]').click();await page.locator('[data-rack864]').evaluate(el=>el.dispatchEvent(new CustomEvent('minimal-action925',{detail:{kind:'compare',id:'a'}})));assert.equal(await page.locator('[data-compare-title904]').textContent(),'Baby Care · Compare');await page.locator('.compare-back869').click();console.log('V925 visual category navigation, borderless gallery and product quick actions passed');await page.evaluate(()=>document.querySelector('#app>div').classList.add('rebirth950'));for(const theme of ['light','dark']){await page.evaluate(t=>document.documentElement.dataset.j450Theme=t,theme);assert.equal(await page.locator('.rebirth-stage950').evaluate(el=>getComputedStyle(el).display),'grid');assert.equal(await page.locator('.rebirth-aisle-photos950').first().locator('[data-shelf-photo866]').count(),2);await page.locator('[data-category-jump925="1"]').click();assert.equal(await page.locator('[data-category-jump925="1"]').getAttribute('aria-pressed'),'true');assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'REBIRTH mobile catalog overflow');}await page.setViewportSize({width:1280,height:800});assert.ok(await page.locator('.rebirth-stage950').evaluate(el=>getComputedStyle(el).gridTemplateColumns.split(' ').length===2),'REBIRTH desktop stage columns');await page.setViewportSize({width:390,height:844});await page.evaluate(()=>document.documentElement.dataset.j450Theme='light');console.log('V950 actual merchandise stage, category focus, responsive composition and two palettes passed');await page.evaluate(()=>{const shell=document.querySelector('#app>div');shell.classList.add('signature951');shell.dataset.experience951='market'});await page.locator('[data-category-jump925="0"]').click();const sceneA=await page.locator('.rebirth-stage950').evaluate(el=>getComputedStyle(el).backgroundImage);await page.locator('[data-category-jump925="1"]').click();const sceneB=await page.locator('.rebirth-stage950').evaluate(el=>getComputedStyle(el).backgroundImage);assert.notEqual(sceneA,sceneB);assert.ok(sceneB.includes('radial-gradient'));assert.equal(await page.locator('.rebirth-stage950 .rack-head864 h2').evaluate(el=>getComputedStyle(el).fontWeight),'900');for(const theme of ['light','dark']){await page.evaluate(t=>document.documentElement.dataset.j450Theme=t,theme);assert.equal(await page.locator('.rack-word864').isVisible(),false);assert.equal(await page.locator('.rack-suspension901').first().evaluate(el=>getComputedStyle(el,'::after').display),'none');assert.equal(await page.locator('.rack-photo864 img').first().evaluate(el=>getComputedStyle(el).objectFit),'contain');assert.equal(await page.locator('.rack-photo864 img').first().evaluate(el=>getComputedStyle(el).clipPath),'none');assert.equal(await page.locator('.rack-count864').evaluate(el=>getComputedStyle(el).whiteSpace),'nowrap');}await page.evaluate(()=>document.documentElement.dataset.j450Theme='light');console.log('V952 fixture-free merchandise stage and uncropped image sizing passed in both themes');await page.emulateMedia({reducedMotion:'reduce'});for(const theme of ['light','dark'])for(const width of [360,390,440,1280]){await page.setViewportSize({width,height:844});await page.evaluate(t=>document.documentElement.dataset.j450Theme=t,theme);await page.locator('[data-rack-range864]').fill('0');const first=await page.locator('.rebirth-stage950').boundingBox();await page.locator('[data-rack-name864]').evaluate(e=>e.textContent='A very long merchandise title with additional package information and extra descriptions that previously caused the full featured rack to resize');await page.locator('.rack-head864 h2').evaluate(e=>e.textContent='A very long category heading that must not change the outer panel dimensions');const long=await page.locator('.rebirth-stage950').boundingBox();assert.ok(Math.abs(first.height-long.height)<1&&Math.abs(first.width-long.width)<1,'V984 title-induced rack shift');await page.locator('[data-rack-range864]').fill('2');const next=await page.locator('.rebirth-stage950').boundingBox();assert.ok(Math.abs(next.height-first.height)<1&&Math.abs(next.width-first.width)<1,'V984 focus-induced rack shift');const visual=await page.evaluate(()=>{const focused=document.querySelector('[data-focus864=true] .rack-photo864'),side=document.querySelector('[data-focus864=false] .rack-photo864');return {center:focused.getBoundingClientRect().width,side:side.getBoundingClientRect().width,palettes:[...document.querySelectorAll('.lane-stage911')].map(e=>getComputedStyle(e).backgroundImage),label:getComputedStyle(document.querySelector('.rack-scrub911 label')).backgroundImage}});assert.ok(visual.center>visual.side*1.1,'V984 focal zoom '+theme+' '+width+' '+JSON.stringify(visual));assert.ok(visual.palettes.every(x=>x.includes('radial-gradient'))&&new Set(visual.palettes).size===2,'V984 category palettes');assert.equal(visual.label,'none');}await page.setViewportSize({width:390,height:844});await page.evaluate(()=>document.documentElement.dataset.j450Theme='light');console.log('V984 locked rack geometry, center zoom, restored category backgrounds and scrubber label passed');await page.evaluate(()=>document.querySelector('#app>div').classList.remove('signature951'));console.log('V951 real product selection changes the merchandise scene palette');await page.evaluate(async()=>{const {openCommandCenter}=await import('/premium-workspace-v450.mjs');window.rbChoice=null;openCommandCenter({entries:[{key:'inventory',label:'Inventory'}],products:[{id:'coffee',name:'Coffee',active:true,pack_size:'25g'}],canOpen:()=>true,choosePage:key=>window.rbChoice=key,chooseProduct:id=>window.rbChoice=id})});await page.locator('.rebirth-command950 input').fill('Coffee');assert.equal(await page.locator('.rebirth-command-section950').textContent(),'Approved products');await page.locator('.rebirth-command950 input').press('Enter');assert.equal(await page.evaluate(()=>window.rbChoice),'coffee');await page.locator('.rebirth-command950').waitFor({state:'detached'});console.log('V950 grouped command search and keyboard selection passed');await page.evaluate(async()=>{const {openCommandCenter}=await import('/premium-workspace-v450.mjs');window.luxeSearch980=null;openCommandCenter({entries:[],products:[],records:[{id:'s1',kind:'supplier',label:'Sample wholesaler',detail:'Supplier'}],canOpen:()=>true,choosePage:()=>{},chooseProduct:()=>{},chooseRecord:r=>window.luxeSearch980=r.id})});await page.locator('.rebirth-command950 input').fill('wholesaler');assert.equal(await page.locator('.rebirth-command-section950').textContent(),'Store records');await page.locator('.rebirth-command950 input').press('Enter');assert.equal(await page.evaluate(()=>window.luxeSearch980),'s1');await page.locator('.rebirth-command950').waitFor({state:'detached'});console.log('V980 authorized record search passed');
await page.locator('[data-view865="bundle"]').click();await page.locator('[data-add-choice865="0"]').click();await page.locator('[data-add-choice865="1"]').click();assert.equal(await page.locator('[data-bundle-count864]').textContent(),'2 / 3 selected');assert.equal(await page.locator('[data-product874]').count(),2);assert.equal(await page.locator('.signature-slot-price912').count(),2);await page.locator('[data-bundle-slot864="0"]').click();assert.equal(await page.locator('[data-bundle-count864]').textContent(),'1 / 3 selected');await page.locator('[data-bundle-reset865]').click();assert.equal(await page.locator('[data-bundle-count864]').textContent(),'0 / 3 selected');assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'basket overflow');await page.getByRole('button',{name:'Shop',exact:true}).click();console.log('V912 basket add, remove, reset, slot prices and mobile layout passed');

await page.evaluate(async()=>{const {themeControls,bindPremiumAppearance}=await import('/premium-workspace-v450.mjs');const app=document.querySelector('#app');app.innerHTML='<div class="j410-retail j361-shell flow-ui700 flow-profile700 immersive-ui750 interactive-ui780 editorial-ui840 store-world860 native-world866 station-world870 atelier902 studio910 showroom911"><header class="topbar"><span class="scene-progress800"></span></header><div class="profile-layout profile-v5 j331-settings premium-profile670 flow-profile700"><section class="panel profile-main">'+themeControls()+'</section></div></div>';bindPremiumAppearance(document)});for(const theme of ['light','dark']){await page.locator('[data-j450-theme-choice="'+theme+'"]').click();assert.equal(await page.locator('.scene-progress800').isVisible(),false);const positions=await page.locator('.signature-theme-options913 button').evaluateAll(nodes=>nodes.map(el=>{const r=el.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,color:getComputedStyle(el).color}}));assert.equal(positions.length,3);assert.ok(positions.every(p=>p.h>=44&&p.w>0&&Math.abs(p.y-positions[0].y)<2),'theme selector not horizontal '+JSON.stringify(positions));assert.ok(positions[0].x<positions[1].x&&positions[1].x<positions[2].x);assert.equal(await page.locator('[data-j450-theme-choice="'+theme+'"]').evaluate(el=>getComputedStyle(el).color),theme==='dark'?'rgb(21, 41, 31)':'rgb(255, 253, 249)');}await page.locator('[data-j450-theme-choice="light"]').click();console.log('V914 horizontal profile theme controls and hidden header progress passed in both themes');
const testedSections=await page.evaluate(async()=>{const {mountWorkspace780,disposeWorkspace780}=await import('/interactive-v780.mjs'),{mountStations870,disposeStations870,stationPlans870}=await import('/stations-v870.mjs');const app=document.querySelector('#app');const checked=[];for(const [page,plan] of Object.entries(stationPlans870)){disposeWorkspace780();disposeStations870();app.innerHTML='<div class="station-world870 interactive-ui780"><header class="topbar"><h1>Test</h1></header><main id="mainContent"><div class="j361-workspace"><section class="profile-hero"><h2>Profile</h2></section><section class="profile-security j450-appearance"><h2>Appearance</h2></section><section class="j410-profile-tools"><h2>Tools</h2></section><section class="j331-update"><h2>Updates</h2></section></div></main></div>';const shell=app.firstElementChild,work=shell.querySelector('.j361-workspace');for(const [label,selector] of plan.steps){if(work.querySelector(selector))continue;const m=selector.match(/^([.#])([a-zA-Z0-9_-]+)$/);if(!m)continue;const node=document.createElement('section');if(m[1]==='.')node.className=m[2];else node.id=m[2];const h=document.createElement('h2');h.textContent=label;node.append(h);work.append(node)}mountWorkspace780(shell,{page});mountStations870(shell,{page});if(shell.querySelector('.station-steps870,.scene-index780,.scene-section-picker780'))throw Error('duplicate shortcut navigation on '+page);if(work.dataset.station870!==page)throw Error('missing module identity '+page);checked.push(page)}disposeWorkspace780();disposeStations870();return checked.length});assert.equal(testedSections,18);console.log('V901 duplicate shortcut removal verified in all 18 synthetic station module layouts');
const atelierSource=extract('atelierNav986')+'\n'+extract('atelierOverview986')+'\n'+extract('selectAtelier986');
for(const theme of ['light','dark'])for(const width of [360,390,1280]){
 await page.setViewportSize({width,height:844});
 await page.evaluate(({theme,atelierSource})=>{document.documentElement.dataset.j450Theme=theme;const h=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');const {nav,overview,select}=new Function('html',atelierSource+';return {nav:atelierNav986,overview:atelierOverview986,select:selectAtelier986}')(h);document.querySelector('#app').innerHTML='<div class="showroom911 studio910 atelier902 rebirth950 signature951 luxe980"><div class="signature-receiving951" data-atelier986="receipts">'+overview('receiving',3,'Receipt journal',[['Drafts',2,'low'],['Posted',1,'in']])+nav('Receiving',[['capture','Capture',null],['review','Review',2],['history','History',3]])+'<section data-atelier-pane986="capture"><input id="draft986" value="unsaved"></section><section data-atelier-pane986="review">Review</section><section data-atelier-pane986="history">History</section></div></div>';const root=document.querySelector('[data-atelier986]');for(const b of root.querySelectorAll('[data-atelier-choice986]'))b.onclick=()=>select(root,b.dataset.atelierChoice986);select(root,'capture')},{theme,atelierSource});
 assert.equal(await page.locator('[data-atelier-pane986=review]').isVisible(),false);await page.locator('[data-atelier-choice986=review]').click();assert.equal(await page.locator('[data-atelier-pane986=review]').isVisible(),true);assert.equal(await page.locator('[data-atelier-pane986=capture]').isVisible(),false);await page.locator('[data-atelier-choice986=capture]').click();assert.equal(await page.locator('#draft986').inputValue(),'unsaved');assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'V986 workspace overflow');assert.ok(await page.locator('.atelier-overview986').evaluate(e=>getComputedStyle(e).backgroundImage.includes('radial-gradient')));
}console.log('V986 functional receiving view switching, form preservation and responsive hero passed');
const luxeStockSource=extract('luxeStockStatus980')+'\n'+extract('luxeStockMap980');
const luxeMapSource=extract('luxeDialog980')+'\n'+extract('luxeStoreMap980');
for(const theme of ['light','dark'])for(const width of [390,1280]){
 await page.setViewportSize({width,height:844});await page.evaluate(async({theme,luxeStockSource,luxeMapSource})=>{
 document.documentElement.dataset.j450Theme=theme;
 const app=document.querySelector('#app');app.innerHTML='<div class="showroom911 studio910 atelier902 rebirth950 signature951 luxe980"><aside id="mainSidebar"><section data-rebirth-department950="Shop"><button data-page="lookup" title="Price lookup">Lookup</button><button data-page="team" title="Team">Team</button></section></aside><input id="j363StockSearch"><select id="j363StockFilter"><option value="all">All</option><option value="low">Low</option><option value="out">Out</option><option value="untracked">Unknown</option></select><span id="j363StockCount"></span><div id="luxeStockMap980" class="luxe-stock980 stock-shelf985"><small data-luxe-stock-count980></small><button data-luxe-stock-filter980="all">All</button><button data-luxe-stock-filter980="low">Low</button><button data-luxe-stock-filter980="untracked">Unknown</button><div class="luxe-stock-bins980" data-luxe-stock-bins980></div><button data-luxe-stock-prev980>Previous</button><button data-luxe-stock-next980>Next</button></div><table><tbody>'+Array.from({length:40},(_,i)=>'<tr data-j363-stock="'+(i===0?'untracked':i===1?'0':i===2?'3':'8')+'" data-j363-name="Product '+i+'"><td>Product '+i+'</td><td><button data-stock="'+i+'">Adjust</button></td></tr>').join('')+'</tbody></table></div>';
 const {bindStockFilter}=await import('/product-studio-v363.mjs');bindStockFilter(document);new Function('motionAllowed',luxeStockSource+';luxeStockMap980()')(()=>false);
 const st={profile:{role:'staff'},user:{id:'fixture'},page:'lookup',busy:false,scanning:false};window.luxeDestination980=null;
 new Function('state','selectedWorkspace','html','uiIcon','nativeAllowed610','nativeNavigate610',luxeMapSource+';luxeStoreMap980()')(st,()=> 'staff',x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;'),()=>'<svg></svg>',p=>p==='lookup',p=>window.luxeDestination980=p);
 },{theme,luxeStockSource,luxeMapSource});
 assert.equal(await page.locator('[data-luxe-go980]').count(),1);assert.equal(await page.locator('[data-luxe-go980]').getAttribute('data-luxe-go980'),'lookup');await page.locator('[data-luxe-go980]').click();await page.locator('.luxe-dialog980').waitFor({state:'detached'});assert.equal(await page.evaluate(()=>window.luxeDestination980),'lookup');
 assert.equal(await page.locator('[data-stock-tone980]').count(),12);assert.equal(await page.locator('.stock-photo985').count(),12);assert.equal(await page.locator('[data-stock-tone980=out]').evaluate(e=>getComputedStyle(e).backgroundColor),'rgba(0, 0, 0, 0)');assert.ok(await page.locator('.stock-shelf985 .luxe-stock-bins980').evaluate(e=>getComputedStyle(e).backgroundImage.includes('radial-gradient')));await page.locator('[data-luxe-stock-next980]').click();assert.equal(await page.locator('[data-stock-tone980]').count(),12);await page.locator('[data-luxe-stock-filter980="low"]').click();assert.equal(await page.locator('[data-stock-tone980]').count(),1);assert.equal(await page.locator('[data-stock-tone980]').getAttribute('data-stock-tone980'),'low');await page.locator('[data-luxe-stock-filter980="untracked"]').click();assert.equal(await page.locator('[data-stock-tone980]').count(),1);assert.equal(await page.locator('[data-stock-tone980]').getAttribute('data-stock-tone980'),'untracked');await page.locator('[data-stock-tone980]').click();assert.equal(await page.evaluate(()=>document.activeElement?.dataset.stock),'0');
 console.log('V980 role-filtered store map and synchronized stockroom filters '+theme+' '+width+' passed');
}
await page.setViewportSize({width:390,height:844});await page.evaluate(()=>document.documentElement.dataset.j450Theme='light');

const gcSource=readFileSync(resolve(root,'gcash-v103.js'),'utf8').match(/export function gcashPage\([\s\S]*?\n\}/)?.[0]?.replace('export function','function');
assert.ok(gcSource);
const profileSource=extract('profilePage'),livingFeedbackSource=extract('livingFeedbackMarkup892');
for(const theme of ['light','dark'])for(const [width,height] of [[390,844],[1280,800]]){
 await page.setViewportSize({width,height});await page.evaluate(t=>document.documentElement.dataset.j450Theme=t,theme);
 await page.evaluate(async({profileSource,gcSource,livingFeedbackSource})=>{
 const {themeControls}=await import('/premium-workspace-v450.mjs');
 const h=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
 const section=()=>'<section class="profile-security"><div><strong>Example setting</strong></div><button type="button">Configure</button></section>';
 const args=['state','avatarMarkup','html','owner','displayPreferenceMarkup','themeControls','appearanceMarkup','deviceSettings630','livingFeedbackMarkup892','deviceCheckMarkup','timingText630','currentAppVersion','uiIcon'];
 const render=new Function(...args,profileSource+';return profilePage()');
 const renderFeedback=new Function('state','feedback892',livingFeedbackSource+';return livingFeedbackMarkup892()');
 const profile=render({profile:{full_name:'Fixture owner',bio:'',phone:''},user:{email:'owner@example.invalid'}},()=>'<span>J</span>',h,()=>true,section,themeControls,section,section,()=>renderFeedback({user:{id:'u'}},{get:()=>({sound:false,haptic:false,mode:'auto'})}),section,()=>'',()=> '951',()=>'<svg></svg>');
 const gc=new Function('uiIcon','input','historyImportMarkup',gcSource+';return gcashPage(true)')(()=>'<svg></svg>',(name,label,attrs)=>'<label class="gc-field">'+label+'<input name="'+name+'" '+attrs+'></label>',()=>'<div></div>');
 const app=document.querySelector('#app');app.innerHTML='<div class="showroom911 studio910 atelier902 rebirth950 signature951 j410-retail j361-shell" data-experience951="account"><div class="j361-workspace signature-work951">'+profile+'</div></div>';
 window.gcFixture951=gc;
 },{profileSource,gcSource,livingFeedbackSource});
 assert.equal(await page.locator('#updateProfileForm').count(),1);
 assert.equal(await page.getByText('Test feedback',{exact:true}).count(),0);
 assert.equal(await page.getByText('Advanced tools',{exact:true}).count(),0);
 for(const id of ['livingSound892','livingHaptic893','livingPerformance894'])assert.equal(await page.locator('#'+id).count(),1);
 assert.equal(await page.locator('.signature-settings951 [data-j450-theme-choice]').count(),3);
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'V951 account overflow');
 if(width>=1050){const pos=await page.locator('.signature-identity951,.signature-settings951').evaluateAll(nodes=>nodes.map(e=>e.getBoundingClientRect().x));assert.ok(pos[1]>pos[0],'desktop account settings must be beside identity')}
 await page.evaluate(()=>{const shell=document.querySelector('#app>div');shell.dataset.experience951='payment';shell.querySelector('.signature-work951').innerHTML=window.gcFixture951});
 assert.equal(await page.locator('#gcVerify').count(),1);assert.equal(await page.locator('[data-pick="gcCamera"]').count(),1);assert.equal(await page.locator('[data-pick="gcUpload"]').count(),1);assert.equal(await page.locator('[data-gc-panel="status"]').isVisible(),false);
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'V951 payment overflow');
 if(width>=1050){const pos=await page.locator('.signature-payment-desk951 .validation-counter860,#gcVerify').evaluateAll(nodes=>nodes.map(e=>e.getBoundingClientRect().x));assert.ok(pos[1]>pos[0],'desktop payment form must be beside capture')}
 console.log('V951 actual account and GCash renderers '+theme+' '+width+'x'+height+' passed');
}
await page.setViewportSize({width:390,height:844});await page.evaluate(()=>document.documentElement.dataset.j450Theme='light');


const scanInputHandler=extract('handleScanKey');
for(const width of [360,1280]){
 await page.setViewportSize({width,height:800});
 const result=await page.evaluate(src=>{
  const root=document.querySelector('#fixture')??document.querySelector('#app');
  root.innerHTML='<input id="fixtureScan" aria-label="Fixture barcode"><output id="fixtureQuantity">0</output>';
  const input=root.querySelector('#fixtureScan'),quantity=root.querySelector('#fixtureQuantity');
  let scans=0;
  const submit=()=>{scans++;quantity.value=String(scans);};
  const handle=new Function('findLookup',src+';return handleScanKey')(submit);
  input.addEventListener('keydown',handle);
  input.value='9521234567899';input.focus();
  const key=(flags={})=>{const event=new KeyboardEvent('keydown',{key:'Enter',cancelable:true,bubbles:true,...flags});input.dispatchEvent(event);return event.defaultPrevented;};
  const prevented=[key({isComposing:true}),key({keyCode:229}),key(),key({repeat:true}),key({repeat:true}),key()];
  return {quantity:quantity.value,prevented,focus:document.activeElement===input};
 },scanInputHandler);
 assert.deepEqual(result,{quantity:'2',prevented:[false,false,true,true,true,true],focus:true});
}
console.log('Cashier Enter handling passed in Chromium at 360px and 1280px');

const packLookupSource=['cokeZeroBarcodeConflict1047','cokeZeroScanHold1049','lookupCode'].map(extract).join('\n');
for(const width of [360,1280]){
 await page.setViewportSize({width,height:800});
 const hold=await page.evaluate(async source=>{
  const {barcodePackConflict,knownPackBarcode}=await import('/catalog-reconcile-v260.mjs');
  const {exactLookupCandidates}=await import('/recognition-v240.mjs');
  const {barcodeEquivalent}=await import('/product-tools.js');
  const code='4807770273247',piece={id:'piece',name:'Fixture seasoning',pack_size:'4 g',unit:'piece',barcode:code};
  const pack={...piece,id:'pack',unit:'pack',pack_size:'12 × 8 g'};
  const run=(products,raw=code,page='checkout')=>{
   const state={page},cart=[],warnings=[];
   const names=['state','exactStoreMatches','cartAdd','linkApprovedBarcode','enrichApprovedProduct','validGtin','knownPackBarcode','barcodePackConflict','clearTimeout','render','warn','savedBarcodeScans','referenceSearchPage','barcodeEquivalent'];
   const lookup=new Function(...names,'let onlineTimer,onlineController,externalStatus,scanSavedMessage;'+source+';return lookupCode')(
    state,v=>exactLookupCandidates(v,products),id=>cart.push(id),()=>{throw Error('No barcode linking in checkout')},()=>{throw Error('No catalog enrichment in checkout')},
    ()=>true,knownPackBarcode,barcodePackConflict,()=>{},()=>{},m=>warnings.push(m),{remember:()=>{throw Error('A known multipack must not be saved as unknown')}},()=>false,barcodeEquivalent);
   const result=lookup(raw);return {cart,warnings,hold:result?.hold||null};
  };
  const coke={id:'1136c237-7872-4f73-86dd-b1cd033c13cd',name:'Coca-Cola Zero Sugar',barcode:'5449000133328',pack_size:'1.5 L',active:true};
  return {piece:run([piece]),pack:run([piece,pack]),coke:run([coke],coke.barcode),equivalent:run([coke],'0'+coke.barcode,'lookup'),corrected:run([{...coke,pack_size:'1 L'}],coke.barcode),sku:run([{...coke,sku:'COKE-15'}],'COKE-15')};
 },packLookupSource);
 assert.deepEqual(hold.piece.cart,[]);
 assert.match(hold.piece.warnings[0],/12 × 8g multipack/);
 assert.deepEqual(hold.pack.cart,['pack']);
 assert.deepEqual(hold.coke.cart,[]);assert.match(hold.coke.hold,/Search by name and check the bottle size/);
 assert.deepEqual(hold.equivalent.cart,[]);assert.equal(hold.equivalent.hold,hold.coke.hold);
 assert.equal(hold.corrected.cart.length,1);assert.equal(hold.sku.cart.length,1);
}
console.log('Confirmed multipack and exact disputed Coke Zero scan guards passed in Chromium at 360px and 1280px');

const receivingPostingSource=extract('receivingPostingReview')+'\nasync '+extract('postPurchaseFromReview');
for(const width of [360,1280]){
 await page.setViewportSize({width,height:800});
 const reviewed=await page.evaluate(async source=>{
  const {receiptComposition873}=await import('/living-insights-v873.mjs');
  const {duplicateInvoices}=await import('/business-operations-v250.mjs');
  const receipt={id:'draft-preview',status:'draft',supplier_id:'s',invoice_no:'QA-12'};
  const state={selectedPurchase:receipt.id,purchases:[receipt],purchaseItems:[{purchase_id:receipt.id,product_id:'p',quantity:12,line_cost:48}],products:[{id:'p',name:'Test product'}],suppliers:[{id:'s',name:'Fixture supplier'}]};
  const prompts=[],requests=[];let accepted=false;
  const names=['state','receiptComposition873','duplicateInvoices','peso','owner','confirm','task','db','warn','load'];
  const post=new Function(...names,source+';return postPurchaseFromReview')(
   state,receiptComposition873,duplicateInvoices,n=>'₱'+n.toFixed(2),()=>true,copy=>{prompts.push(copy);return accepted},fn=>fn(),
   {rpc:async(name,input)=>{requests.push({name,input});return {error:null}}},()=>{},async()=>{}
  );
  const host=document.querySelector('#fixture')??document.querySelector('#app');
  host.innerHTML='<button type="button" id="postPurchase">Approve &amp; add stock</button>';
  const button=host.querySelector('#postPurchase');
  let result;button.addEventListener('click',()=>{result=post()});
  button.click();await result;
  const afterCancel=requests.length;
  accepted=true;button.click();await result;
  return {afterCancel,prompts,requests};
 },receivingPostingSource);
 assert.equal(reviewed.afterCancel,0);
 assert.equal(reviewed.prompts.length,2);
 assert.match(reviewed.prompts[1],/Fixture supplier · QA-12[\s\S]*12 sellable units[\s\S]*₱48\.00/);
 assert.deepEqual(reviewed.requests,[{name:'post_purchase',input:{p_purchase_id:'draft-preview'}}]);
}
console.log('Receiving post review and cancellation passed in Chromium at 360px and 1280px');

const stockAdjustSource=['luxeDialog980','stockAdjustmentValues','openStockAdjustment'].map(extract).join('\n');
for(const theme of ['light','dark'])for(const width of [360,1280]){
 await page.setViewportSize({width,height:800});
 await page.evaluate(({source,theme})=>{
  document.documentElement.dataset.j450Theme=theme;
  const state={profile:{role:'owner'},user:{id:'qa-owner'},stock:[{product_id:'qa-stock',on_hand:7}]};
  const requests=[];window.stockAdjustmentFixtureRequests=requests;
  const names=['state','selectedWorkspace','productBy','owner','html','task','db','errorMsg','warn','load'];
  const open=new Function(...names,source+';return openStockAdjustment')(
   state,()=> 'stock',id=>id==='qa-stock'?{id,name:'Fixture stock'}:null,()=>true,String,async fn=>fn(),
   {rpc:async(name,input)=>{requests.push({name,input});return {error:null}}},String,()=>{},async()=>{}
  );
  const host=document.querySelector('#fixture')??document.querySelector('#app');
  host.innerHTML='<button type="button" id="fixtureStockAdjust">Adjust stock</button>';
  host.querySelector('#fixtureStockAdjust').onclick=()=>open('qa-stock');
 },{source:stockAdjustSource,theme});
 await page.locator('#fixtureStockAdjust').click();
 const dialog=page.getByRole('dialog',{name:'Adjust inventory'});
 assert.match(await dialog.textContent(),/Last loaded stock: 7/);
 const fits=await dialog.evaluate(node=>{const r=node.getBoundingClientRect();return r.left>=0&&r.right<=window.innerWidth+1&&node.scrollWidth<=node.clientWidth+1;});
 assert.equal(fits,true,'Stock adjustment fits '+theme+' '+width);
 await page.keyboard.press('Escape');
 await dialog.waitFor({state:'detached'});
 assert.equal(await page.evaluate(()=>document.activeElement?.id),'fixtureStockAdjust');
 assert.deepEqual(await page.evaluate(()=>window.stockAdjustmentFixtureRequests),[]);
 await page.locator('#fixtureStockAdjust').click();
 await dialog.getByLabel('Units to add or remove').fill('-2');
 await dialog.getByLabel('Reason').fill('Damaged pack');
 await dialog.getByRole('button',{name:'Adjust stock'}).click();
 await dialog.waitFor({state:'detached'});
 assert.deepEqual(await page.evaluate(()=>window.stockAdjustmentFixtureRequests),[{name:'adjust_stock',input:{p_product_id:'qa-stock',p_delta:-2,p_reason:'Damaged pack'}}]);
}
await page.evaluate(()=>document.documentElement.dataset.j450Theme='light');
console.log('Inventory adjustment: modal, keyboard return, exact product and no overflow at 360px/1280px in both themes');

const saleDetailSource=extract('luxeDialog980')+'\n'+extract('saleDetails');
for(const [theme,width] of [['light',360],['dark',1280]]){
 await page.setViewportSize({width,height:800});
 await page.evaluate(async({source,theme})=>{
  const {focusWithinDialog}=await import('/ui-motion-v310.mjs');
  document.documentElement.dataset.j450Theme=theme;
  const state={profile:{role:'staff'},user:{id:'qa-staff'},sales:[{id:'s',transaction_no:'QA-14',created_at:'2026-12-14T18:00:00Z',payment_method:'cash',total:50}],saleItems:[{sale_id:'s',quantity:2,unit_price:25,line_total:50}],refunds:[{sale_id:'s',amount:25,reason:'Test refund',restock:false}]};
  const names=['state','selectedWorkspace','html','productBy','peso','refundedOnSale','focusWithinDialog'];
  const view=new Function(...names,source+';return saleDetails')(state,()=> 'transactions',x=>String(x??''),()=>({name:'Synthetic bread'}),n=>'₱'+Number(n).toFixed(2),()=>25,focusWithinDialog);
  const host=document.querySelector('#fixture')??document.querySelector('#app');host.innerHTML='<button id="fixtureSaleDetails" type="button">View items</button>';
  host.querySelector('button').onclick=()=>view('s');
 },{source:saleDetailSource,theme});
 await page.locator('#fixtureSaleDetails').click();
 const dialog=page.getByRole('dialog',{name:'Transaction QA-14'});
 assert.match(await dialog.textContent(),/Dec 15, 2026[\s\S]*Synthetic bread[\s\S]*Net sale₱25\.00[\s\S]*No restock/);
 assert.equal(await dialog.evaluate(node=>{const r=node.getBoundingClientRect();return r.left>=0&&r.right<=window.innerWidth+1&&node.scrollWidth<=node.clientWidth+1}),true);
 await page.keyboard.press('Tab');
 assert.equal(await dialog.evaluate(node=>node.contains(document.activeElement)),true);
 await page.keyboard.press('Escape');
 await dialog.waitFor({state:'detached'});
 assert.equal(await page.evaluate(()=>document.activeElement?.id),'fixtureSaleDetails');
}
await page.evaluate(()=>document.documentElement.dataset.j450Theme='light');
console.log('Sales detail keyboard, Manila time and fitting checks passed on phone and desktop');

for(const width of [360,1280]){
 await page.setViewportSize({width,height:800});
 await page.evaluate(async()=>{
  const {openProductProposal}=await import('/staff-product-drafts.js?v=103900');
  const host=document.querySelector('#fixture')??document.querySelector('#app');
  host.innerHTML='<button id="fixtureStaffDraft" type="button">Add estimate</button>';
  window.staffDraftFixture=[];
  host.querySelector('button').onclick=()=>openProductProposal({db:{from(){throw Error('Offline must not write remotely')}},user:{id:'qa-staff'},catalog:[],
   opener:host.querySelector('button'),notify:message=>window.staffDraftFixture.push(message),accountCurrent:()=>true,offline:()=>true,
   saveOffline:async(uid,record,photo)=>window.staffDraftFixture.push({uid,record,preserved:photo===null})});
 });
 await page.locator('#fixtureStaffDraft').click();
 const formDialog=page.getByRole('dialog',{name:'Add estimate'});
 await formDialog.waitFor({state:'visible'});
 await formDialog.evaluate(node=>{
  const f=node.querySelector('form');
  f.elements.product_name.value='Synthetic staff estimate';
  f.elements.estimated_price.value='24.50';
  f.elements.pack_size.value='4 g';
  f.requestSubmit();
 });
 await formDialog.waitFor({state:'detached'});
 const events=await page.evaluate(()=>window.staffDraftFixture);
 assert.equal(events.length,2);
 assert.equal(events[0].uid,'qa-staff');
 assert.equal(events[0].record.status,'pending');
 assert.equal(events[0].record.estimated_price,24.5);
 assert.equal(events[0].preserved,true);
 assert.match(events[1],/saved on this device/);
}
console.log('Staff estimate local submission and success dismissal passed at 360px and 1280px');

const estimateQueue=await page.evaluate(async()=>{
 const {countEstimatePackHolds,listEstimateDrafts,saveEstimateDraft,syncEstimateDrafts,resolveEstimatePackHold}=await import('/offline-estimates-v129.mjs?v=103900');
 const user='qa-offline-queue',form={submitted_by:user,product_name:'Synthetic individual sachet',pack_size:'4 g',estimated_price:10};
 const valid=await saveEstimateDraft(user,{...form,barcode:''},null);
 const r=indexedDB.open('jhb-estimates-v129',1);
 const existing=await new Promise((resolve,reject)=>{r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)});
 try{
  const tx=existing.transaction('pending','readwrite');
  await new Promise((resolve,reject)=>{
   tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);
   tx.objectStore('pending').put({user,id:'older-hold',record:{...form,barcode:'4807770273247'},photo:{blob:new Blob(['original photo fixture'],{type:'image/png'}),ext:'png',type:'image/png'}});
  });
 }finally{existing.close()}
 const calls=[];
 const fake={
  from(){return {select(){return {eq(){return {eq(){return {maybeSingle:async()=>({data:null,error:null})}}}}}},
   insert:async record=>{calls.push(record.id);return {error:null}}};}
 };
 const posted=await syncEstimateDrafts(fake,user,()=>true);
 const remaining=await listEstimateDrafts(user);
 let wrongAccount=false,knownPack=false;
 try{await resolveEstimatePackHold('different-account','older-hold','',()=>true)}catch{wrongAccount=true;}
 try{await resolveEstimatePackHold(user,'older-hold','4807770273247',()=>true)}catch{knownPack=true;}
 const fixed=await resolveEstimatePackHold(user,'older-hold','',()=>true);
 const after=await listEstimateDrafts(user);
 const preserved=await after[0]?.photo?.blob?.text();
 return {posted,calls,valid,held:countEstimatePackHolds(remaining),remaining:remaining.map(x=>x.id),fixed,preserved,wrongAccount,knownPack,after:after.map(x=>({id:x.id,barcode:x.record.barcode,price:x.record.estimated_price,pack:x.record.pack_size}))};
});
assert.equal(estimateQueue.posted,1);
assert.deepEqual(estimateQueue.calls,[estimateQueue.valid]);
assert.equal(estimateQueue.held,1);
assert.deepEqual(estimateQueue.remaining,['older-hold']);
assert.equal(estimateQueue.wrongAccount,true);
assert.equal(estimateQueue.knownPack,true);
assert.equal(estimateQueue.fixed,'older-hold');
assert.equal(estimateQueue.preserved,'original photo fixture');
assert.deepEqual(estimateQueue.after,[{id:'older-hold',barcode:'',price:10,pack:'4 g'}]);
console.log('Staff held-estimate correction preserves original photo, price, unit and draft ID');
console.log('Staff offline IndexedDB queue retained conflicting old draft and synced only valid estimate');

const heldReviewSource=extract('luxeDialog980')+'\n'+extract('reviewHeldEstimate');
for(const width of [360,1280]){
 await page.setViewportSize({width,height:800});
 await page.evaluate(source=>{
  const host=document.querySelector('#fixture')??document.querySelector('#app');
  host.innerHTML='<button id="fixtureReviewHeld">Review saved estimate</button>';
  const row={user:'qa',id:'held',record:{product_name:'Fixture packet',barcode:'4807770273247',pack_size:'4 g',estimated_price:10}};
  const state={profile:{role:'staff'},user:{id:'qa'}},writes=[];window.fixtureHoldWrites=writes;
  const defs=['state','authRefreshVersion','estimateNeedsPackReview','html','peso','luxeDialog980','selectedWorkspace','confirm','resolveEstimatePackHold','warn','refreshOfflineReadiness','errorMsg'];
  const view=new Function(...defs.filter(x=>x!=='luxeDialog980'),source+';return reviewHeldEstimate')(
   state,5,()=>true,String,n=>'₱'+n,()=> 'staff',()=>true,
   async(uid,id,barcode,allowed)=>{if(!allowed())throw Error('Invalid fixture session');writes.push({uid,id,barcode});},()=>{},()=>{},String);
  host.querySelector('button').onclick=()=>view(row);
 },heldReviewSource);
 await page.locator('#fixtureReviewHeld').click();
 const dialog=page.getByRole('dialog',{name:'Review saved estimate'});
 assert.match(await dialog.textContent(),/Held barcode: 4807770273247/);
 assert.equal(await dialog.evaluate(n=>{const r=n.getBoundingClientRect();return r.left>=0&&r.right<=window.innerWidth+1;}),true);
 await dialog.getByRole('button',{name:'Save draft correction'}).click();
 await dialog.waitFor({state:'detached'});
 assert.deepEqual(await page.evaluate(()=>window.fixtureHoldWrites),[{uid:'qa',id:'held',barcode:''}]);
}
console.log('Staff held-estimate review and explicit save without barcode passed at 360px and 1280px');

const checkoutSource=extract('checkoutPage'),browseSource=extract('checkoutMatches623');
const cartFixture=async({src,browse,lines})=>{const $=s=>document.querySelector(s),html=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;'),peso=n=>'₱'+Number(n).toFixed(2),state={cart:Array.from({length:lines},(_,i)=>({id:'p'+i,qty:1})),search:'',products:Array.from({length:52},(_,i)=>({id:'p'+i,name:'Product '+i,category:i<26?'Coffee':'Snacks',selling_price:10}))},productBy=id=>({id,selling_price:10}),savedScansButton=()=>'<button type="button">Saved scans</button>',scanSavedMessage='',rushMarkup872=()=>'<label>Speed <select><option>Auto</option></select></label>',uiIcon=()=>'<svg viewBox="0 0 24 24"></svg>',resultCards=items=>'<div class="result-list">'+items.map(p=>'<button type="button" class="result-item" data-addcart="'+p.id+'"><span>'+p.name+'</span><span class="result-price">₱10.00</span></button>').join('')+'</div>',checkoutMatches623=new Function('state','html','bestCatalogDisplay','categoryOf','searchProducts','resultCards','empty','let cashierBrowse906={category:"",page:0};'+browse+';return checkoutMatches623')(state,html,p=>p,p=>p.category,()=>state.products.filter(p=>p.name===state.search),resultCards,()=>'<p>Empty</p>'),queueMarkup871=()=>'<details><summary>Held carts</summary></details>',cartSheet860=false,cartSerial860=1,cartLines623=()=>state.cart.map(x=>'<div class="cartline"><b>'+x.id+'</b><button type="button" data-cartplus="'+x.id+'">+</button></div>').join(''),offlineSalesPanel=()=>'',render=new Function('state','productBy','savedScansButton','scanSavedMessage','html','rushMarkup872','uiIcon','checkoutMatches623','queueMarkup871','cartSheet860','cartSerial860','cartLines623','peso','offlineSalesPanel',src+';return checkoutPage()');const app=$('#app');app.innerHTML='<div class="shell shell-v3 jhb-ui j311-shell j313-shell j330-shell j361-shell j410-retail premium-ui670 flow-ui700 flow-repair710 immersive-ui750 interactive-ui780 cinematic-ui800 flow-unified810 editorial-ui840 premiere850 reference853 store-world860 rack-world864 native-world866 station-world870 atelier902 studio910 showroom911 rebirth950" data-screen="checkout" data-rebirth-surface950="register" data-workspace="staff"><aside class="sidebar flow-sidebar700" id="mainSidebar"><div class="brand">Store</div><nav class="nav">Navigation</nav></aside><button class="sidebar-scrim" hidden></button><main id="mainContent" class="content"><header class="topbar j311-topbar"><div class="top-title"><h1>Cashier</h1></div></header><div class="j361-workspace">'+render(state,productBy,savedScansButton,scanSavedMessage,html,rushMarkup872,uiIcon,checkoutMatches623,queueMarkup871,cartSheet860,cartSerial860,cartLines623,peso,offlineSalesPanel)+'</div></main></div>';const root=$('.store-cashier860');$('#cartDock860').onclick=()=>{root.dataset.cartOpen860='true'};$('#cartClose860').onclick=()=>{root.dataset.cartOpen860='false'};$('#cartScrim860').onclick=()=>{root.dataset.cartOpen860='false'};$('#checkoutForm').onsubmit=e=>e.preventDefault();document.querySelectorAll('[data-addcart]').forEach(b=>b.onclick=()=>{$('#nativeCartCount623').textContent=++window.qaCart902+' pcs'});window.qaCart902=lines;};
for(const theme of ['light','dark'])for(const [width,height] of [[360,800],[440,956],[768,1024],[956,440],[1280,800],[1440,900]]){
 await page.setViewportSize({width,height});await page.evaluate(t=>document.documentElement.dataset.j450Theme=t,theme);await page.evaluate(cartFixture,{src:checkoutSource,browse:browseSource,lines:24});assert.equal(await page.locator('[data-addcart]').count(),24);assert.equal(await page.locator('[data-rack864]').count(),0);assert.equal(await page.locator('#posCategory906 option').count(),3);assert.equal(await page.getByText('Checkout speed',{exact:true}).count(),0);assert.equal(await page.locator('#scanInput').count(),1);const desktop=width>=821&&height>=620;
 assert.equal(await page.locator('.cashier-floor860').evaluate(el=>getComputedStyle(el).backgroundColor),theme==='dark'?'rgb(32, 44, 37)':'rgb(253, 251, 245)');assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'V902 cashier horizontal overflow '+width+' '+theme);
 if(desktop)console.log('V902 desktop geometry '+JSON.stringify(await page.evaluate(()=>Object.fromEntries(['.store-cashier860','.cashier-floor860','.cashier-products902','#cartPanel860','[data-addcart]'].map(s=>{const e=document.querySelector(s),r=e.getBoundingClientRect(),st=getComputedStyle(e);return [s,{top:r.top,bottom:r.bottom,left:r.left,right:r.right,height:r.height,display:st.display,overflow:st.overflowY}]})))));await page.locator('[data-addcart]').first().click({timeout:6000});assert.equal(await page.locator('#nativeCartCount623').textContent(),'25 pcs');
 if(!desktop){await page.locator('#cartDock860').click();await page.locator('#cartPanel860').waitFor({state:'visible'})}
 const bounds=await page.evaluate(()=>{const rect=s=>{const e=document.querySelector(s),r=e.getBoundingClientRect();return {top:r.top,bottom:r.bottom,left:r.left,right:r.right,height:r.height,scroll:e.scrollHeight,client:e.clientHeight,overflow:getComputedStyle(e).overflowY}};return {cart:rect('#cartPanel860'),lines:rect('#nativeCartLines623'),pay:rect('.cashier-payment902'),products:rect('.cashier-products902'),view:innerHeight}});
 assert.ok(bounds.lines.height>0&&bounds.lines.scroll>bounds.lines.client,'V902 cart must independently scroll '+JSON.stringify(bounds));assert.ok(bounds.pay.height>0,'payment area hidden');assert.ok(bounds.cart.bottom<=bounds.view+3,'cart extends below viewport '+JSON.stringify(bounds));if(desktop){assert.ok(bounds.products.scroll>bounds.products.client,'product shelf should independently scroll');assert.ok(bounds.products.right<=bounds.cart.left+3,'desktop cart overlaps product area');const geometry=await page.evaluate(()=>{const a=document.querySelector('.cashier-input906').getBoundingClientRect(),b=document.querySelector('.cashier-products902').getBoundingClientRect();return {inputBottom:a.bottom,productsTop:b.top,productsWidth:b.width}});assert.ok(geometry.inputBottom<=geometry.productsTop+3&&geometry.productsWidth>=180,'compact register '+JSON.stringify(geometry))}else{await page.locator('#cartClose860').click();assert.equal(await page.locator('#cartPanel860').isVisible(),false)}
 console.log('V910 cashier fixture '+theme+' '+width+'x'+height+' passed');
}

const registerCards=source.slice(source.indexOf('function resultCards('),source.indexOf('const googleWebSearchUrl'));
await page.setViewportSize({width:1280,height:800});await page.evaluate(src=>{const render=new Function('html','peso','photo','catalogDisplayName',src+';return resultCards')((x)=>String(x),n=>'PHP '+Number(n).toFixed(2),()=>'<img src="/icon.svg" alt="Synthetic packaging">',String);const host=document.querySelector('#lookupMatches');host.innerHTML=render(Array.from({length:12},(_,i)=>({id:'s'+i,name:'Fixture merchandise '+i,pack_size:'25g',selling_price:15})),'checkout');},registerCards);assert.equal(await page.locator('.signature-register-item912').count(),12);assert.equal(await page.locator('.signature-register-shelf912').evaluate(el=>getComputedStyle(el).display),'grid');assert.equal(await page.locator('.signature-register-item912').first().getAttribute('aria-label'),'Add Fixture merchandise 0, PHP 15.00 to cart');assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'signature shelf overflow');console.log('V912 actual direct-add merchandise renderer and desktop shelf passed');
for(const theme of ['light','dark'])for(const width of [360,390,440,1280]){await page.setViewportSize({width,height:844});await page.evaluate(t=>document.documentElement.dataset.j450Theme=t,theme);await page.evaluate(()=>{for(const [i,img] of [...document.querySelectorAll('.signature-merch912 img')].entries()){img.src='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="'+(i%2?120:900)+'" height="'+(i%2?900:120)+'"><rect width="100%" height="100%" fill="green"/></svg>');img.className='item-photo medium photo-cutout-applied';}});const errors=await page.evaluate(()=>[...document.querySelectorAll('.signature-register-item912')].flatMap(tile=>{const box=tile.getBoundingClientRect(),stage=tile.querySelector('.signature-merch912').getBoundingClientRect(),image=tile.querySelector('img').getBoundingClientRect(),copy=tile.querySelector('.result-copy').getBoundingClientRect(),price=tile.querySelector('.result-price').getBoundingClientRect(),plus=tile.querySelector('.result-chevron').getBoundingClientRect();return image.top<stage.top-1||image.bottom>stage.bottom+1||image.left<stage.left-1||image.right>stage.right+1||stage.bottom>copy.top+1||copy.bottom>price.top+1||plus.bottom>box.bottom+1||plus.height<43?[{box:box.height,stage:stage.height,image:image.height,copy:copy.height,price:price.height,plus:plus.height}]:[]}));assert.deepEqual(errors,[],'V982 image/text/price containment '+theme+' '+width);}
console.log('V982 tall and wide product containment on phone and desktop passed');
const origin='http://127.0.0.1:'+server.address().port;
await page.goto(origin+'/__living900');await page.waitForFunction(()=>document.querySelector('#result')?.textContent==='PASS');
const other=await page.context().newPage();try{
await other.goto(origin+'/__living900');await other.waitForFunction(()=>document.querySelector('#result')?.textContent==='PASS');
const setup=async()=>{const {createDeviceQueue882}=await import('/living-device-queue-v882.mjs');window.qaQueue900=createDeviceQueue882();return window.qaQueue900.mode('qa-cart-900')};
assert.equal(await page.evaluate(setup),'device');assert.equal(await other.evaluate(setup),'device');
const uid='qa-cart-900';await page.evaluate(u=>window.qaQueue900.clear(u),uid);
assert.equal(await page.evaluate(u=>window.qaQueue900.hold(u,[{id:'sample',qty:2}]),uid),1);
assert.deepEqual(await other.evaluate(u=>window.qaQueue900.list(u),uid),[{id:1,items:[{id:'sample',qty:2}]}]);
const take=u=>window.qaQueue900.take(u,1,()=>true);const results=await Promise.all([page.evaluate(take,uid),other.evaluate(take,uid)]);assert.equal(results.filter(Boolean).length,1,'atomic cross-tab resume');await page.evaluate(u=>window.qaQueue900.clear(u),uid);
console.log('V900 actual Chromium Web Locks and device storage cross-tab resume passed');
}finally{await other.close()}
// AURA V987–V988: test the real shell renderer with an isolated synthetic role/state.
const auraSource=source.slice(source.indexOf('function auraDock988('),source.indexOf('const empty=(heading'));
const auraRoles=[['owner','admin',['admin','smart','lookup','checkout','gcash','products','inventory','discoveries','receipts','suppliers','compare','team','profile']],['owner','owner',['dashboard','sales','pricing','gcash','profile']],['staff','staff',['lookup','catalog','checkout','gcash','transactions','profile']]];
for(const [role,mode,allowed] of auraRoles){
 for(const theme of ['light','dark'])for(const [width,height] of [[320,568],[360,640],[390,844],[440,900],[768,1024],[820,1180],[1024,768],[1280,844],[1366,768],[1440,900],[1920,1080],[2560,1440],[844,390],[956,440]]){
  await page.setViewportSize({width,height});
  await page.evaluate(({auraSource,role,mode,allowed,theme})=>{
   document.documentElement.dataset.j450Theme=theme;
   const html=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
   const icon=()=>'<svg viewBox="0 0 24 24" width="20" height="20"><path d="M3 12H21" stroke="currentColor"/></svg>';
   const state={page:allowed[0],profile:{role,full_name:'QA Staff'},mobileNavOpen:false,offline:false};
   const title=Object.fromEntries(allowed.map(key=>[key,key==='admin'?'Operation center':key==='dashboard'?'Owner dashboard':key==='lookup'?'Price lookup':key]));
   const render=new Function('state','title','owner','selectedWorkspace','pendingStaffEstimates','pagesFor','html','uiIcon','avatarMarkup','chapter850','workspaceTone780','signaturePage951','homeFor','workspaceSwitch','sidebarGlyph','offlineReadinessMarkup','scenePlan840','currentAppVersion','j313SidebarCollapsed',auraSource+';return shell')(state,title,()=>role==='owner',()=>mode,()=>0,()=>allowed,html,icon,icon,()=>['','','','forest'],()=> 'forest',()=> 'command',()=>allowed[0],()=>'',icon,()=>'',()=>({kind:'overview'}),()=> '988',false);
   document.querySelector('#app').innerHTML=render('<section class="panel"><div class="sectiontop"><h2>Current task</h2></div><p>Actual task content remains mounted.</p></section>');
  },{auraSource,role,mode,allowed,theme});
  const result=await page.evaluate(()=>{const nav=[...document.querySelectorAll('.quick-nav-item')],shell=document.querySelector('.aura988'),head=document.querySelector('.signature-mast951'),dock=document.querySelector('.bottom-nav');return {keys:nav.map(e=>e.dataset.page),active:nav.filter(e=>e.getAttribute('aria-current')==='page').length,background:getComputedStyle(head).backgroundColor,overflow:document.documentElement.scrollWidth-innerWidth,context:document.querySelectorAll('.aura-context988').length,footer:document.querySelectorAll('.app-footer').length,topProfile:document.querySelector('.aura-dock-profile-duplicate')?.getBoundingClientRect().width,dockWidth:dock.getBoundingClientRect().width,innerPadding:parseFloat(getComputedStyle(document.querySelector('.signature-work951')).paddingBottom),mainMax:getComputedStyle(document.querySelector('#mainContent')).maxWidth,shell:!!shell}});
  assert.ok(result.shell);assert.equal(result.keys.length,5);assert.ok(result.keys.every(k=>allowed.includes(k)));assert.equal(result.active,1);assert.equal(result.background,theme==='dark'?'rgb(16, 27, 28)':'rgb(241, 245, 243)');assert.ok(result.overflow<=2,'AURA shell overflow '+role+' '+theme+' '+width);assert.equal(result.mainMax,'none','AURA desktop cap removed');if(width<=820||height<620){assert.ok(result.dockWidth<=width-18,'AURA dock width');assert.ok(result.innerPadding<=12.1,'No duplicate navigation clearance');}assert.equal(result.context,0,'No redundant subtitle');assert.equal(result.footer,0,'No duplicate footer');if(width<=820)assert.equal(result.topProfile,0,'Profile already in dock');
 }
}
console.log('V987–V988 AURA actual shell, authorized dock, theme palette and 84 responsive combinations passed');
await page.evaluate(async()=>{const {mountOwnerPreview,syncCustomerPreview}=await import('/aura-evolution-previews.mjs');const app=document.querySelector('#app');app.innerHTML='<section data-smart-group="insights"><div class="smart-grid"></div></section><div class="cashier-payment902"></div>';let allowed=true;const state={products:[{id:'a',name:'Actual fixture',selling_price:'12.50'}],stock:[{product_id:'a',on_hand:2}],purchases:[{id:'p',status:'draft'}],priceHistory:[{id:'h',product_id:'a',new_price:'12.50',changed_at:'2026-12-11T16:05:00Z'}]};const opts={getCart:()=>[{id:'a',qty:2}],getProducts:()=>state.products,allowed:()=>allowed,money:n=>'PHP '+n.toFixed(2)};mountOwnerPreview(app,{getState:()=>({...state,discoveries:[]}),getHandoverCoverage:()=> 'ready',allowed:()=>allowed});syncCustomerPreview(app,opts);const owner=app.querySelector('.aura-owner-preview details'),customer=app.querySelector('.aura-customer-preview');owner.open=true;owner.dispatchEvent(new Event('toggle'));const select=owner.querySelector('select');select.value='a';select.dispatchEvent(new Event('change'));if(!owner.textContent.includes('PHP 12.50')||!owner.textContent.includes('Dec 12, 2026')||!owner.textContent.includes('Manila')||!owner.textContent.includes('Draft supplier receipts'))throw Error('Owner preview records missing');customer.open=true;syncCustomerPreview(app,opts);if(!customer.textContent.includes('Total due: PHP 25.00'))throw Error('Customer total incorrect');allowed=false;syncCustomerPreview(app,opts);owner.dispatchEvent(new Event('toggle'));if(customer.querySelector('[role=status]').textContent||owner.querySelector('[role=status]').textContent||select.options.length!==1)throw Error('Preview access revocation failed');});console.log('AURA read-only owner timeline Manila dates, handover and customer preview interaction passed');
await page.evaluate(async()=>{const {mountOwnerPreview}=await import('/aura-evolution-previews.mjs?v=104900');const app=document.querySelector('#app');app.innerHTML='<section data-smart-group="insights"><div class="smart-grid"></div></section>';const map=new Map(),storage={setItem:(k,v)=>map.set(k,v),getItem:k=>map.get(k),removeItem:k=>map.delete(k)},state={products:[{id:'a',name:'A'}],stock:[],purchases:[],discoveries:[]};let allowed=true,coverage='loading';mountOwnerPreview(app,{getState:()=>state,getHandoverCoverage:()=>coverage,allowed:()=>allowed,account:'fixture-owner',storage});const d=app.querySelector('.aura-owner-preview details');d.open=true;d.dispatchEvent(new Event('toggle'));const save=d.querySelector('.aura-handover-actions button');if(!save.disabled||!d.textContent.includes('Loading handover records'))throw Error('Handover loading displayed reliable zero');save.click();if(map.size)throw Error('Unconfirmed handover saved');coverage='limited';d.dispatchEvent(new Event('handovercoverage'));if(!save.disabled||!d.textContent.includes('reached its load limit'))throw Error('Limited handover not blocked');coverage='ready';d.dispatchEvent(new Event('handovercoverage'));if(save.disabled)throw Error('Verified loaded rows should allow saving');save.click();if(!d.textContent.includes('Saved on this device'))throw Error('handover was not saved');allowed=false;d.dispatchEvent(new Event('toggle'));if(d.textContent.includes('Saved on this device'))throw Error('handover disclosure not cleared');});console.log('AURA device-scoped handover loading, cap, measured save and access cleanup passed');
const displayPage=await page.context().newPage();const nonce='0123456789abcdef0123456789abcdef';await displayPage.goto(new URL('/customer-display.html#'+nonce,page.url()).href);await page.evaluate(n=>{window.auraDisplayFixtureChannel=new BroadcastChannel('jhb-customer:'+n);window.auraDisplayFixtureChannel.postMessage({kind:'cart',data:{lines:[{name:'Fixture coffee',size:'25g',quantity:2,amount:2500}],total:2500,count:2}})},nonce);await displayPage.waitForFunction(()=>document.querySelector('#items').textContent.includes('Fixture coffee'));await page.evaluate(()=>{window.auraDisplayFixtureChannel.postMessage({kind:'closed'});window.auraDisplayFixtureChannel.close()});await displayPage.waitForFunction(()=>document.querySelector('#state').textContent.includes('connection closed')&&!document.querySelector('#items').textContent);await displayPage.close();console.log('AURA separate customer screen, cart display and revocation passed');
await page.evaluate(async()=>{
 const {syncCustomerPreview}=await import('/aura-evolution-previews.mjs?v=104900');
 const app=document.querySelector('#app');app.innerHTML='<div class="cashier-payment902"></div>';
 window.customerFixture={allowed:true,qty:2};syncCustomerPreview(app,{allowed:()=>window.customerFixture.allowed,getCart:()=>[{id:'coffee',qty:window.customerFixture.qty}],getProducts:()=>[{id:'coffee',name:'Fixture coffee',selling_price:'12.50'}],money:String});
 app.querySelector('.aura-customer-preview').open=true;
});
let screenPromise=page.context().waitForEvent('page');
await page.getByRole('button',{name:'Open customer screen',exact:true}).click();
let screen=await screenPromise;
await screen.waitForFunction(()=>document.querySelector('#items')?.textContent.includes('2 × Fixture coffee'));
await page.waitForFunction(()=>document.querySelector('.aura-customer-preview small')?.textContent==='Customer screen connected.');
await page.evaluate(()=>window.customerFixture.qty=3);
await screen.waitForFunction(()=>document.querySelector('#items').textContent.includes('3 × Fixture coffee'));
await page.getByRole('button',{name:'Stop customer display',exact:true}).click();
await screen.waitForFunction(()=>document.querySelector('#state').textContent.includes('connection closed')&&!document.querySelector('#items').textContent&&document.querySelector('#total').textContent==='—');
await screen.close();
screenPromise=page.context().waitForEvent('page');
await page.getByRole('button',{name:'Open customer screen',exact:true}).click();
screen=await screenPromise;
await screen.waitForFunction(()=>document.querySelector('#items')?.textContent.includes('3 × Fixture coffee'));
await page.evaluate(async()=>{window.customerFixture.allowed=false;(await import('/aura-evolution-previews.mjs?v=104900')).reconcileCustomerDisplay()});
await screen.waitForFunction(()=>document.querySelector('#state').textContent.includes('connection closed')&&!document.querySelector('#items').textContent);
await screen.close();
console.log('AURA 1040 customer screen reports actual connection, keeps cart current, stops and clears, and closes on account revocation');

await page.evaluate(async()=>{const {mountReadinessPreview}=await import('/aura-evolution-previews.mjs');const app=document.querySelector('#app');app.innerHTML='<details class="j553-ai-diagnostics" open><summary>AI</summary></details>';let allowed=true;mountReadinessPreview(app,{allowed:()=>allowed,getSnapshot:()=>({build:'fixture',ai:{success:2,fallback:1,cached:0},photos:{active:3,protected:1,missing:1,needsReview:0,checked:0,unverified:1}}),checkLocal:async()=>({shell:'cached',quota:'available'}),checkHost:async()=>'reachable',checkProvider:async()=>({result:{providers:[{provider:'fixture',status:'configured'}]}})});const d=app.querySelector('.aura-readiness-preview');d.open=true;d.querySelector('button').click();await new Promise(resolve=>setTimeout(resolve,30));if(!d.textContent.includes('1 protected')||!d.textContent.includes('Not certified'))throw Error('Missing diagnostic evidence');allowed=false;d.open=false;d.dispatchEvent(new Event('toggle'));if(d.querySelector('[role=status]').textContent)throw Error('Diagnostics did not clear');});console.log('AURA local/catalog/provider diagnostic preview and cleanup passed');
await page.evaluate(async()=>{
 const {mountReadinessPreview}=await import('/aura-evolution-previews.mjs?v=104900');
 const app=document.querySelector('#app');app.innerHTML='<details class="j553-ai-diagnostics" open><summary>AI</summary></details>';
 const root=app.firstElementChild;
 let release;const provider=new Promise(resolve=>{release=resolve});
 mountReadinessPreview(app,{allowed:()=>true,getSnapshot:()=>({build:'fixture',ai:{success:0,fallback:0,cached:0},photos:{active:0,protected:0,missing:0,needsReview:0,checked:0,unverified:0}}),checkLocal:async()=>({shell:'fixture cached',quota:'fixture available'}),checkHost:async()=>{throw Error('fixture host down')},checkProvider:()=>provider});
 const detail=root.querySelector('.aura-readiness-preview');detail.open=true;detail.querySelector('button').click();
 await new Promise(resolve=>setTimeout(resolve,35));const out=detail.querySelector('[role=status]');
 if(!out.textContent.includes('fixture cached')||!out.textContent.includes('Unavailable')||!out.textContent.includes('Checking…'))throw Error('Readiness checks incorrectly wait for slow provider');
 root.open=false;root.dispatchEvent(new Event('toggle'));release({result:{providers:[{provider:'stale provider',status:'configured'}]}});await new Promise(resolve=>setTimeout(resolve,35));
 if(out.textContent||detail.querySelector('button').disabled)throw Error('Readiness update survived closed diagnostics');
});console.log('AURA 1043 independent readiness checks and stale provider cleanup passed');

await page.evaluate(async()=>{const {mountReadinessPreview,catalogPhotoEvidence}=await import('/aura-evolution-previews.mjs?v=100600');const app=document.querySelector('#app');app.innerHTML='<details class="j553-ai-diagnostics" open><summary>AI</summary></details>';let allowed=true,opened='';const evidence=catalogPhotoEvidence([{id:'missing',name:'Missing fixture',pack_size:'100 g'},{id:'locked',name:'Protected fixture',image_url_locked:true,image_url:'x'},{id:'unverified',name:'Unverified fixture',image_url:'y'}],[]);mountReadinessPreview(app,{allowed:()=>allowed,getSnapshot:()=>({build:'fixture',ai:{success:0,fallback:0,cached:0},photos:evidence.summary,photoRows:evidence.items}),checkLocal:async()=>({}),checkHost:async()=>'',checkProvider:async()=>null,openProduct:id=>{opened=id}});const d=app.querySelector('.aura-readiness-preview');d.open=true;d.querySelector('button').click();await new Promise(r=>setTimeout(r,30));const review=d.querySelector('.aura-photo-review');review.open=true;review.dispatchEvent(new Event('toggle'));if(!review.textContent.includes('Missing fixture')||review.querySelectorAll('.aura-photo-review-row').length!==1)throw Error('missing photo queue');review.querySelector('.aura-photo-review-row button').click();if(opened!=='missing')throw Error('review selected wrong product');const select=review.querySelector('select');select.value='protected';select.dispatchEvent(new Event('change'));if(!review.textContent.includes('Protected fixture'))throw Error('protected photo filter missing');allowed=false;d.open=false;d.dispatchEvent(new Event('toggle'));if(d.querySelector('.aura-photo-review'))throw Error('catalog review remained after closing');});console.log('AURA actionable catalog photo evidence, filters and Owner access cleanup passed');
// V989–V990: actual rack renderer, same-item flight identity and basket/lookup wiring.
const auraFlightSource=source.slice(source.indexOf('function auraPhotoOrigin989('),source.indexOf('function showPriceDialog('));
await page.setViewportSize({width:390,height:844});await page.emulateMedia({reducedMotion:'reduce'});
await page.evaluate(async({rackSource,auraFlightSource})=>{
 const {bindRack864}=await import('/rack-v864.mjs');const {immersiveTone750}=await import('/immersive-v750.mjs');const h=x=>String(x??'').replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;');
 const render=new Function('html','peso','catalogDisplayName','catalogPackDisplay','immersiveTone750','empty','uiIcon',rackSource+';return rackMarkup864')(h,n=>'PHP '+n,String,p=>p.pack_size||'',immersiveTone750,()=>'',()=>'<svg></svg>');
 const groups=[{category:'Baby Care',products:[{id:'a',name:'Long product label with a long package description',selling_price:110,pack_size:'15 pcs'},{id:'b',name:'Short',selling_price:115}]},{category:'Coffee',products:[{id:'c',name:'Coffee',selling_price:10}]}];
 document.documentElement.dataset.j450Theme='light';document.querySelector('#app').innerHTML='<div class="station-world870 rack-world864 native-world866 j410-retail j361-shell atelier902 studio910 showroom911 rebirth950 signature951 luxe980 aura988"><div class="j361-workspace">'+render(groups,'owner')+'</div></div>';
 bindRack864(document.querySelector('#app'),{photo:id=>'<img class="item-photo photo-cutout-applied" data-product-id="'+id+'" src="/icon.svg" alt="Fixture product">',money:String,motion:()=>false,open:()=>{}});
 window.auraFlightQA=new Function(auraFlightSource+';return {origin:auraPhotoOrigin989,rect:auraPhotoRect989,back:auraReturnPhoto989}')();
},{rackSource,auraFlightSource});
await page.waitForFunction(()=>document.querySelector('[data-focus864=true] img')?.complete);
const firstAuraRack=await page.locator('.rebirth-stage950').boundingBox();
const originCheck=await page.evaluate(()=>{const open=document.querySelector('[data-rack-open864]');return [window.auraFlightQA.origin(open,'a')?.dataset.productId,window.auraFlightQA.origin(open,'b')===null]});assert.deepEqual(originCheck,['a',true]);
await page.locator('[data-rack-range864]').fill('2');const secondAuraRack=await page.locator('.rebirth-stage950').boundingBox();assert.ok(Math.abs(firstAuraRack.height-secondAuraRack.height)<1&&Math.abs(firstAuraRack.width-secondAuraRack.width)<1,'AURA gallery geometry');
assert.equal(await page.evaluate(()=>{const source=document.querySelector('[data-focus864=true] img');return window.auraFlightQA.back(source,window.auraFlightQA.rect(source),()=>false)}),false);
assert.equal(await page.locator('.aura-flight989').count(),0);
assert.ok(await page.locator('.rebirth-stage950').evaluate(e=>getComputedStyle(e).borderRadius==='24px'));
assert.ok(source.includes('aura-lookup-hint990')&&source.includes('Build a bundle')&&source.includes('mobilePhotoFlight871(origin989||opener'));
console.log('V989–V990 actual gallery dimensions, source-identity flight guard, reduced-motion and scan/basket integration passed');

for(const theme of ['light','dark'])for(const width of [390,1280]){
 await page.setViewportSize({width,height:844});await page.evaluate(t=>document.documentElement.dataset.j450Theme=t,theme);
 await page.evaluate(cartFixture,{src:checkoutSource,browse:browseSource,lines:24});await page.evaluate(()=>document.querySelector('#app>.shell').classList.add('signature951','luxe980','aura988'));
 assert.ok(await page.locator('.cashier-console870').evaluate(e=>getComputedStyle(e).backgroundImage.includes('radial-gradient')));assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'AURA checkout overflow');await page.locator('[data-addcart]').first().click();assert.equal(await page.locator('#nativeCartCount623').textContent(),'25 pcs');
 if(width<821)await page.locator('#cartDock860').click();assert.equal(await page.locator('#checkoutForm').isVisible(),true);assert.equal(await page.locator('#paymentMethod option').count(),2);
 await page.evaluate(gcSource=>{const gc=new Function('uiIcon','input','historyImportMarkup',gcSource+';return gcashPage(true)')(()=>'<svg></svg>',(name,label,attrs)=>'<label class="gc-field">'+label+'<input name="'+name+'" '+attrs+'></label>',()=>'<div></div>');document.querySelector('#app').innerHTML='<div class="showroom911 studio910 atelier902 rebirth950 signature951 luxe980 aura988"><div class="j361-workspace">'+gc+'</div></div>'},gcSource);assert.equal(await page.locator('.terminal-keypad870').isVisible(),false);assert.equal(await page.locator('[data-terminal-message876]').isVisible(),true);assert.equal(await page.locator('[data-pick=gcCamera]').isVisible(),true);assert.equal(await page.locator('[data-pick=gcUpload]').isVisible(),true);assert.equal(await page.locator('#gcVerify').isVisible(),true);assert.match(await page.locator('.gc-required-hint').textContent(),/not proof of payment/);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'AURA GCash overflow');
}
for(const [theme,width,height] of [['light',390,844],['dark',768,1024],['dark',956,440],['light',1280,844]]){
 await page.setViewportSize({width,height});await page.evaluate(t=>document.documentElement.dataset.j450Theme=t,theme);
 await page.evaluate(cartFixture,{src:checkoutSource,browse:browseSource,lines:4});
 await page.evaluate(async(source)=>{
  const {focusWithinDialog}=await import('/ui-motion-v310.mjs?v=104900');const $=s=>document.querySelector(s),noop=()=>{};
  new Function('$','focusWithinDialog','bindQueue871','syncRush872','syncCashier877','let cartSheet860=false;'+source+';bindCart860()')($,focusWithinDialog,noop,noop,noop);
 },extract('syncCartSheetA11y860').split('\nfor(const breakpoint of ')[0]+'\n'+extract('bindCart860'));
 const panel=page.locator('#cartPanel860');
 if(width>1000){assert.equal(await panel.getAttribute('aria-modal'),null);assert.equal(await panel.isVisible(),true);continue}
 await page.locator('#cartDock860').click();
 assert.equal(await page.evaluate(()=>document.activeElement.id),'cartClose860');
 assert.equal(await panel.getAttribute('aria-modal'),'true');
 assert.equal(await page.getByRole('dialog',{name:/Pushcart/}).count(),1);
 await page.keyboard.press('Shift+Tab');assert.ok(await panel.evaluate(e=>e.contains(document.activeElement)&&document.activeElement.id!=='cartClose860'));
 await page.keyboard.press('Tab');assert.equal(await page.evaluate(()=>document.activeElement.id),'cartClose860');
 await page.keyboard.press('Escape');assert.equal(await panel.getAttribute('aria-modal'),null);assert.equal(await page.evaluate(()=>document.activeElement.id),'cartDock860');
}
console.log('AURA 1044 mobile and tablet cart keyboard containment and desktop non-modal layout passed');
const noticePage=await page.context().newPage();
await noticePage.goto(new URL('/__living900',page.url()).href);
await noticePage.clock.install();
await noticePage.evaluate(async()=>{
 const {showStoreNotice,clearStoreNotice}=await import('/ui-motion-v310.mjs?v=104900');
 const visual=document.createElement('div'),live=document.createElement('p');
 visual.setAttribute('aria-hidden','true');live.setAttribute('role','status');live.setAttribute('aria-atomic','true');
 document.body.append(visual,live);
 window.checkNotice={visual,live,show:(txt,tone)=>showStoreNotice(visual,live,txt,tone),clear:()=>clearStoreNotice(live)};
 window.checkNotice.show('First action','#247550');
});
await noticePage.clock.runFor(2000);
assert.equal(await noticePage.evaluate(()=>window.checkNotice.live.textContent),'First action');
await noticePage.evaluate(()=>window.checkNotice.show('Latest action'));
await noticePage.clock.runFor(2300);
assert.deepEqual(await noticePage.evaluate(()=>{const {visual,live}=window.checkNotice;return [visual.textContent,live.textContent,visual.classList.contains('show'),visual.style.background]}),['Latest action','Latest action',true,'']);
await noticePage.clock.runFor(2000);
assert.deepEqual(await noticePage.evaluate(()=>{const {visual,live}=window.checkNotice;return [visual.textContent,live.textContent,visual.classList.contains('show')]}),['','',false]);
await noticePage.evaluate(()=>{window.checkNotice.show('Prior account');window.checkNotice.clear()});
await noticePage.clock.runFor(100);
assert.equal(await noticePage.evaluate(()=>window.checkNotice.live.textContent),'');
assert.match(index,/<p id="storeNoticeStatus" class="sr-only" role="status" aria-atomic="true"/);
assert.match(source,/clearStoreNotice\(\$\('#storeNoticeStatus'\)\)/);
await noticePage.close();
console.log('AURA 1045 newer feedback stays visible, announces separately and clears on render');
const cokeHoldSource=source.slice(source.indexOf('function cokeZeroBarcodeConflict1047('),source.indexOf('function canReviewReportedPhoto981('));
for(const [theme,width] of [['light',390],['dark',1280]]){
 await page.setViewportSize({width,height:844});
 await page.evaluate(async({theme,code})=>{
  const {immersiveTone750}=await import('/immersive-v750.mjs');
  document.documentElement.dataset.j450Theme=theme;
  const original='https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSKZ9dQcmFjRZMmxCy97ffr_jmt9zg3C74N4E5Mdc3NLg&s=10';
  const p={id:'1136c237-7872-4f73-86dd-b1cd033c13cd',name:'Coca-Cola Zero Sugar',active:true,pack_size:'1.5 L',barcode:'5449000133328',image_url:original,image_url_locked:false};
  let candidate={url:original};let gallery=[];
  const context={immersiveTone750,basePhotoUrl:x=>x,photoGallery:()=>gallery,selectedApprovedPhoto:()=>candidate,failedRestoredPhotosV568:new Map(),royalMiniReviewedDisplayPath:()=>'',lockedPhotoDisplayPath:()=>'',reportedLidLoss952:()=>false,markedRepair:()=>null,inspectedCatalogAsset:()=>'',ownerPhotoBackupUrl:()=>'',isImmutableCatalogAsset:()=>false,photoReviewVisual981:()=>'',qcReadyPreview:()=>'',catalogPreviewKinds:new Map(),productShowcasePalette:()=> 'aqua',categoryOf:()=> 'drinks',uiIcon:()=>'<svg></svg>',html:x=>String(x??'').replaceAll('&','&amp;').replaceAll('"','&quot;')};
  const v=new Function(...Object.keys(context),code+';return {hold:cokeZeroPhotoHold1047,stage:approvalPhotoStage,note:photoIdentityNote981,wrong:photoKnownWrong981}')(...Object.values(context));
  const app=document.querySelector('#app');
  app.innerHTML='<section id="held-coke">'+v.stage(p)+'<p>'+v.note(p)+'</p></section>';
  if(!v.wrong(p,original)||v.note({...p,barcode:'different'})||v.note({...p,pack_size:'1 L'})||v.wrong({...p,barcode:'different'},original)||v.wrong({...p,photo_revision:'reviewed'},original)||v.wrong({...p,pack_size:'1 L'},original)||v.wrong({...p,image_url_locked:true},original)||v.hold(p,original,true))throw Error('Photo hold escaped exact record scope');
  candidate={id:'owner-approved',url:'/icon.svg'};gallery=[candidate];app.insertAdjacentHTML('beforeend','<section id="verified-coke">'+v.stage(p)+'<p>'+v.note(p)+'</p></section>');
 },{theme,code:cokeHoldSource+'\n'+['strictCatalogVisual','strictCatalogMarkup','approvalPhotoStage'].map(extract).join('\n')});
 const held=page.locator('#held-coke');
 assert.equal(await held.locator('img,.j361-showcase-zoom,.j363-orbit-open').count(),0);
 assert.equal(await held.locator('[aria-label="Photo awaiting product verification"]').count(),1);
 assert.match(await held.textContent(),/listed for 1 L, not 1.5 L/);
 const verified=page.locator('#verified-coke');
 assert.equal(await verified.locator('img').getAttribute('src'),'/icon.svg');
 assert.equal(await verified.locator('.j361-showcase-zoom').count(),1);
 assert.match(await verified.textContent(),/listed for 1 L, not 1.5 L/);
}
console.log('AURA 1047 wrong-volume photo shown as unverified; approved replacement and separate barcode warning remain visible');
console.log('V991–V992 actual checkout and receipt verification controls, responsive layout and payment safeguards passed');
await page.evaluate(async({luxeStockSource})=>{
 document.querySelector('#app').innerHTML='<div class="showroom911 studio910 atelier902 rebirth950 signature951 luxe980 aura988"><div class="signature-stock951"><input id="j363StockSearch"><select id="j363StockFilter"><option value="all">All</option><option value="low">Low</option></select><select id="auraStockCategory993"><option value="">All categories</option><option>Coffee</option><option>Snacks</option></select><span id="j363StockCount"></span><div id="luxeStockMap980" class="luxe-stock980 stock-shelf985"><small data-luxe-stock-count980></small><button data-luxe-stock-filter980="all">All</button><button data-luxe-stock-filter980="low">Low</button><div data-luxe-stock-bins980 class="luxe-stock-bins980"></div><button data-luxe-stock-prev980>Previous</button><button data-luxe-stock-next980>Next</button></div><table><tbody><tr data-j363-stock="2" data-j363-name="Coffee A" data-aura-category993="Coffee"><td>Coffee A</td><td><button data-stock="a">Adjust</button></td></tr><tr data-j363-stock="9" data-j363-name="Coffee B" data-aura-category993="Coffee"><td>Coffee B</td><td><button data-stock="b">Adjust</button></td></tr><tr data-j363-stock="2" data-j363-name="Snack A" data-aura-category993="Snacks"><td>Snack A</td><td><button data-stock="c">Adjust</button></td></tr></tbody></table></div></div>';
 const {bindStockFilter}=await import('/product-studio-v363.mjs?v=100600');bindStockFilter(document);new Function('motionAllowed',luxeStockSource+';luxeStockMap980()')(()=>false);
},{luxeStockSource});await page.locator('#auraStockCategory993').selectOption('Coffee');assert.equal(await page.locator('[data-stock-tone980]').count(),2);await page.locator('[data-luxe-stock-filter980=low]').click();assert.equal(await page.locator('[data-stock-tone980]').count(),1);await page.locator('[data-stock-tone980]').click();assert.equal(await page.evaluate(()=>document.activeElement.dataset.stock),'a');assert.equal(await page.locator('#j363StockCount').textContent(),'1 of 3 products');
console.log('V993 actual category and stock-status filter intersection, shelf synchronization and exact adjustment focus passed');
assert.ok(source.includes('data-editprice=')&&source.includes('data-staff-estimate-mount'));assert.ok(source.includes('aura-receipt-evidence995')&&source.includes('aura-receipt-items995')&&source.includes('id="postPurchase"')&&source.includes('data-openreceipt='));
await page.evaluate(async src=>{const {supplierComparisonEvidence}=await import('/living-supplier-v883.mjs');const html=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');const state={products:[],purchases:[],purchaseItems:[],suppliers:[]};const fn=new Function('state','supplierGroups884','supplierComparisonEvidence','html','photo','fmtDate','peso','empty',src+';return comparePage()');const items=[{price:20,supplier:'Latest supplier',date:'2027-01-02',purchaseId:'latest'},{price:10,supplier:'Lowest supplier',date:'2027-01-01',purchaseId:'lowest'}];document.querySelector('#app').innerHTML='<div class="showroom911 studio910 atelier902 rebirth950 signature951 luxe980 aura988">'+fn(state,()=>({groups:[{product:{name:'Fixture'},items}],excluded:0}),supplierComparisonEvidence,html,()=>'<img src="/icon.svg">',String,n=>'PHP '+n,()=>'<p>Empty</p>')+'</div>'},extract('comparePage'));assert.equal(await page.locator('.aura-cost-track996 i').count(),2);assert.equal(await page.locator('.aura-cost-track996 i').nth(1).evaluate(e=>e.style.width),'50%');assert.equal(await page.locator('[data-cost-receipt=lowest]').count(),1);assert.match(await page.locator('.op382-cost-card').textContent(),/Lowest supplier.*2027-01-01/);assert.match(await page.locator('.op382-cost-card').textContent(),/No earlier same-supplier cost/);
console.log('V994–V996 source wiring and actual recorded unit-cost comparison renderer passed');

const auraFinalRenderers=Object.fromEntries(['adminDashboard','ownerDashboard','salesTable','teamPage','receiptsPage','pricingMobileCard','suppliersPage'].map(name=>[name,extract(name)]));
for(const theme of ['light','dark'])for(const [width,height] of [[320,568],[390,844],[768,1024],[1024,768],[1280,844],[1366,768],[1920,1080],[2560,1440],[956,440]]){
 await page.setViewportSize({width,height});await page.evaluate(({theme,renderers})=>{
 document.documentElement.dataset.j450Theme=theme;
 const shell=body=>'<div class="showroom911 studio910 atelier902 rebirth950 signature951 luxe980 aura988"><div class="j361-workspace">'+body+'</div></div>';
 const html=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;'),icon=()=>'<svg></svg>',stub=()=>'',empty=(h,d)=>'<p>'+html(h)+' '+html(d)+'</p>',peso=n=>'PHP '+Number(n).toFixed(2);
 const fixture={profile:{role:'owner'},offline:false,suppliers:[{id:'s',name:'Fixture supplier'}],purchases:[{id:'r',supplier_id:'s',status:'draft',purchased_on:'2026-12-12',receipt_path:'private-receipt',ocr_text:'Fixture total 20',total_cost:20}],selectedPurchase:'r',products:[{id:'p',name:'Fixture product',selling_price:20}],purchaseItems:[{id:'l',purchase_id:'r',product_id:'p',quantity:2,line_cost:20}],team:[{user_id:'u',role:'staff',active:true,full_name:'Fixture staff',created_at:'2026-12-12'}],staffInvites:[],refundCodeConfigured:false};
 const base={state:fixture,html,uiIcon:icon,empty,peso,fmtDate:String,owner:()=>true,lookupPage:()=>'<p>Lookup</p>',flowWelcome700:()=>'<p>Welcome</p>',operationCounts:()=>({products:3,reviews:2,receipts:1,low:1,staff:1}),workflowPriorityMarkup:()=>'<section class="panel"><h2>Needs attention</h2><button data-page="inventory">Review stock</button></section>',recentStoreActivity:stub,aiHealthMarkup:stub,liveAICheckMarkup:stub,localReasoningEnabled:()=>false,localReasoningCapable:()=>false,financials:()=>({revenue:100,grossComplete:false,gross:999,stockValue:20,refunded:5}),timingText630:()=> 'Fixture diagnostics',premiumBriefMarkup:stub,operationsAttention:stub,gcashOverviewMarkup:stub,spatialSalesMarkup:stub,refundedOnSale:id=>id==='b'?20:0,operationMetrics:stub,pagesFor:()=>['lookup'],workspaceFor:()=> 'staff',title:{lookup:'Lookup'},staffAvatar869:()=>'<span>F</span>',receiptReconciliation:()=>({status:'matches'}),receiptSummary:()=>({total:1,draft:1,posted:0}),atelierOverview986:stub,atelierNav986:stub,options:()=>'<option value="p">Fixture</option>',receiptOcrSuggestions:stub,packagingWorksheet:stub,receivingPreview873:stub,productBy:id=>fixture.products.find(p=>p.id===id),receiptPackagingDetails:stub,supplierUnitEvidence:()=>({hasReceipts:false}),supplierCostDetails:()=>'<span>No verified cost</span>',photo:()=>'<img src="/icon.svg" alt="">',supplierSummary:()=>({contacts:0,by:new Map([['s',{count:1,latest:'2026-12-12'}]])})};
 const render=(name,args=[])=>new Function(...Object.keys(base),renderers[name]+';return '+name+'(...arguments[arguments.length-1])')(...Object.values(base),args);
 window.auraFinalFixture1000={shell,fixture,render};
 document.querySelector('#app').innerHTML=shell(render('adminDashboard'));
 },{theme,renderers:auraFinalRenderers});
 assert.equal(await page.locator('#luxeMap980').count(),1);assert.equal(await page.locator('#nativeTiming630').count(),1);
 assert.ok(await page.locator('.signature-command951').evaluate(e=>getComputedStyle(e).gridTemplateAreas.includes('priorities')));assert.ok(await page.locator('.j458-worklist').evaluate(e=>!!(e.compareDocumentPosition(document.querySelector('.j458-overview'))&Node.DOCUMENT_POSITION_FOLLOWING)));assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Admin overflow');
 await page.evaluate(()=>{const {shell,render}=window.auraFinalFixture1000;document.querySelector('#app').innerHTML=shell(render('ownerDashboard'))});assert.match(await page.locator('.owner-financial-cards').textContent(),/Cost evidence incomplete/);assert.ok(!(await page.locator('.owner-financial-cards').textContent()).includes('999'));
 await page.evaluate(async()=>{const {shell,render}=window.auraFinalFixture1000;const rows=[{id:'b',transaction_no:'Refunded',payment_method:'cash',total:20,created_at:'2026-12-11T09:00:00Z'},{id:'a',transaction_no:'Latest',payment_method:'gcash',total:100,created_at:'2026-12-11T17:00:00Z'}];document.querySelector('#app').innerHTML=shell('<div class="signature-journal951"><input id="j363SaleSearch"><select id="j363SaleFilter"><option value="all">All</option><option value="refunded">Refunded</option></select><span id="j363SaleCount"></span>'+render('salesTable',[rows])+'</div>');const {bindManagementFilters}=await import('/product-studio-v363.mjs?v=100600');bindManagementFilters(document)});
 assert.equal(await page.locator('[data-aura-day998]').count(),2);assert.match(await page.locator('[data-aura-day998]').first().textContent(),/Dec 12/);assert.equal(await page.locator('[data-saledetail]').first().getAttribute('data-saledetail'),'a');assert.equal(await page.locator('[data-refund=b]').count(),0);await page.locator('#j363SaleFilter').selectOption('refunded');assert.equal(await page.locator('[data-aura-day998]:visible').count(),1);assert.equal(await page.locator('#j363SaleCount').textContent(),'1 of 2');
 await page.evaluate(()=>{const {shell,render}=window.auraFinalFixture1000;document.querySelector('#app').innerHTML=shell(render('teamPage'))});assert.equal(await page.locator('[data-staffactive=u]').getAttribute('data-activeto'),'false');assert.equal(await page.locator('#refundCodeForm input[name=code]').getAttribute('type'),'password');assert.equal(await page.locator('#generateStaffCode').isVisible(),true);
 await page.evaluate(()=>{const {shell,render}=window.auraFinalFixture1000;document.querySelector('#app').innerHTML=shell(render('receiptsPage'))});assert.equal(await page.locator('.aura-receipt-evidence995 [data-openreceipt=r]').count(),1);assert.equal(await page.locator('.aura-receipt-items995 #postPurchase').count(),1);assert.equal(await page.locator('#postPurchase').isEnabled(),true);assert.ok(await page.locator('.aura-receipt-review995').evaluate(e=>getComputedStyle(e).gridTemplateColumns.split(' ').length)===(width>=1050?2:1));assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Receipt overflow');
 await page.evaluate(()=>{const {shell,render,fixture}=window.auraFinalFixture1000;document.querySelector('#app').innerHTML=shell('<div class="signature-price951">'+render('pricingMobileCard',[fixture.products[0]])+'</div>')});assert.match(await page.locator('.pricing-mobile-card').textContent(),/Estimated margin: —/);assert.equal(await page.locator('[data-editprice=p]').count(),1);
 await page.evaluate(()=>{const {shell,render}=window.auraFinalFixture1000;document.querySelector('#app').innerHTML=shell(render('suppliersPage'))});assert.equal(await page.locator('[data-luxe-supplier980=s]').count(),1);assert.equal(await page.locator('#addSupplier').count(),1);
 console.log('V994–V999 actual receipt, supplier, price, admin, owner, journal and staff renderers '+theme+' '+width+' passed');
}
assert.ok(source.includes('aura-auth999')&&source.includes('aura-smart-label997'));
console.log('AURA cross-module actual renderer checks: 126 module/viewport/theme combinations; authenticated and physical-device acceptance remain separate');



await page.route('**/*',async route=>{const u=new URL(route.request().url());if(u.origin===origin){if(u.pathname==='/config.js')return route.fulfill({contentType:'text/javascript',body:"window.JOHAIRAH_CONFIG={url:'https://qa.invalid',publishableKey:'qa-public-key'};"});return route.continue()}if(u.hostname==='esm.sh'&&['/@supabase/supabase-js@2.90.1','/@supabase/supabase-js@2.95.0'].includes(u.pathname))return route.fulfill({contentType:'text/javascript',body:"export function createClient(){const q={select(){return this},eq(){return this},single:async()=>({data:{owner_registration_open:false},error:null})};return {auth:{getSession:async()=>({data:{session:null}}),getUser:async()=>({data:{user:null},error:null}),onAuthStateChange(){},startAutoRefresh(){},stopAutoRefresh(){}},from(){return q},channel(){return {on(){return this},subscribe(){return this}}}}}"});return route.abort()});
await page.setViewportSize({width:390,height:844});await page.goto(origin+'/index.html');await page.locator('#loginform').waitFor({state:'visible',timeout:20000});assert.equal(await page.locator('input[name="email"]').count(),1);assert.equal(await page.locator('input[name="password"]').getAttribute('type'),'password');assert.equal(await page.locator('[data-j450-theme-choice]').count(),3);await page.locator('[data-j450-theme-choice="dark"]').click();assert.equal(await page.evaluate(()=>document.documentElement.dataset.j450Theme),'dark');assert.equal(await page.locator('[data-j450-theme-choice="dark"]').getAttribute('aria-pressed'),'true');assert.equal(await page.locator('.auth-card').evaluate(el=>getComputedStyle(el).backgroundColor),'rgb(32, 44, 37)');await page.reload();await page.locator('#loginform').waitFor({state:'visible'});assert.equal(await page.evaluate(()=>document.documentElement.dataset.j450Theme),'dark');await page.locator('[data-j450-theme-choice="system"]').click();await page.emulateMedia({colorScheme:'light'});await page.waitForFunction(()=>document.documentElement.dataset.j450Theme==='light');await page.emulateMedia({colorScheme:'dark'});await page.waitForFunction(()=>document.documentElement.dataset.j450Theme==='dark');await page.locator('[data-j450-theme-choice="light"]').click();assert.equal(await page.evaluate(()=>document.documentElement.dataset.j450Theme),'light');assert.equal(await page.locator('.auth-card').evaluate(el=>getComputedStyle(el).backgroundColor),'rgb(253, 251, 245)');console.log('V913 login theme switching, persistence and automatic device appearance passed');assert.equal(await page.getByLabel('Email address',{exact:true}).count(),1);await page.locator('[data-authtab="staff"]').click();await page.locator('#signupStaffForm').waitFor({state:'visible'});await page.locator('[data-authtab="login"]').click();await page.locator('#loginform').waitFor({state:'visible'});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'login overflow');await page.waitForTimeout(250);assert.deepEqual(pageErrors,[],'unexpected browser exceptions');console.log('V900 real app entry, labeled login and Staff registration navigation passed with mocked unauthenticated backend; zero browser exceptions');await page.close();}finally{await browser?.close();server.close();if(dir)rmSync(dir,{recursive:true,force:true})}})().catch(e=>{console.error(e);process.exitCode=1});
