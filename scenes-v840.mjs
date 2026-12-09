// V840: page-specific editorial scenes, using the existing live DOM and actions.
export const scenePlans840=Object.freeze({
 admin:{kind:'operations',sections:'.flow-hero700,.j458-overview,.j458-actions,.j458-worklist,.j458-manage'},
 dashboard:{kind:'finance',sections:'.flow-welcome700,.j311-finance-hero,.owner-financial-cards,.j450-brief,.j311-owner-secondary,.j360-chart,.j330-activity,.flow-owner700>section.panel'},
 smart:{kind:'chapters',sections:'.j458-ai-title,.j553-smart-group'},
 lookup:{kind:'capture',sections:'.lookup-workspace,.price-panel,.results-heading,.j571-quick-find'},
 products:{kind:'gallery',sections:'.immersive-stage750,.catalog-owner-group'},
 catalog:{kind:'gallery',sections:'.immersive-stage750,.staff-category-group'},
 inventory:{kind:'inventory',sections:'.op382-metrics,.op382-stock-ledger,.op382-inventory .grid2>.panel,#stockCountPanel'},
 checkout:{kind:'basket',sections:'.flow-cashier700>section.panel'},
 gcash:{kind:'payment',sections:'.j311-gc-capture,.j311-gc-form,[data-gc-panel]:not([data-gc-panel=verify])'},
 pricing:{kind:'pricing',sections:'.op382-metrics,.owner-pricing-page,.op382-pricing>section.panel'},
 discoveries:{kind:'review',sections:'[data-staff-estimate-mount],.j330-review-workspace>section,.j330-review-workspace>.panel'},
 receipts:{kind:'receipt',sections:'.op382-metrics,.op382-capture,.op382-receipt-review,.op382-receipt-history'},
 suppliers:{kind:'directory',sections:'.op382-metrics,.op382-directory,.op382-add-supplier,.op382-supplier>section.panel'},
 compare:{kind:'comparison',sections:'.op382-metrics,.op382-workspace>section.panel'},
 sales:{kind:'ledger',sections:'.op382-metrics,.op382-revenue,.op382-sales-ledger'},
 transactions:{kind:'ledger',sections:'.op382-metrics,.op382-workspace>section.panel'},
 team:{kind:'people',sections:'.op382-metrics,.op382-team-roster,.op382-team-invite,.op382-team-security'},
 profile:{kind:'settings',sections:'.profile-hero,.profile-security'}
});
export function scenePlan840(page){return Object.hasOwn(scenePlans840,page)?scenePlans840[page]:{kind:'standard',sections:'.panel'}}
export function scenePhase840(top,height,viewport){
 if(![top,height,viewport].every(Number.isFinite)||height<=0||viewport<=0)return 0;
 return Math.max(0,Math.min(1,(viewport-top)/(viewport+height)));
}
let clean=null;
export function disposeScenes840(){clean?.();clean=null}
export function mountScenes840(shell,{page,canAnimate=()=>false,entry=false}={}){
 disposeScenes840();if(!shell)return;
 const work=shell.querySelector('.j361-workspace'),main=shell.querySelector('#mainContent');if(!work||!main)return;
 const doc=shell.ownerDocument,win=doc.defaultView,plan=scenePlan840(page);
 work.dataset.sceneKind840=plan.kind;
 const known=new Set(),visible=new Set();let frame=0;const chapterHero=shell.querySelector('.chapter-hero850');
 const stopDepth843=mountPhotoDepth843(shell,canAnimate),stopReel850=mountReel850(shell,canAnimate);
 const motion=()=>canAnimate()&&!doc.hidden&&!win.matchMedia('(prefers-reduced-motion: reduce)').matches;
 const reveal=el=>{
  if(el.dataset.sceneSeen840)return;el.dataset.sceneSeen840='1';
  const heading=el.querySelector('.sectiontop h2,.j553-group-title,.catalog-rail-heading h3,.j458-section-heading h2,.j311-command-title h2,h2,h3');
  if(motion()&&heading?.animate)heading.animate([{opacity:.65,transform:'translateY(10px)'},{opacity:1,transform:'none'}],{duration:370,easing:'cubic-bezier(.16,1,.3,1)',fill:'none'});
 };
 const observer=typeof win.IntersectionObserver==='function'?new win.IntersectionObserver(entries=>{for(const e of entries){if(e.isIntersecting){visible.add(e.target);reveal(e.target)}else visible.delete(e.target)}schedule()},{threshold:[0,.2]}):null;
 function refresh(){
  decorateSections851(work,page);
  for(const el of [...known])if(!el.isConnected){observer?.unobserve(el);known.delete(el);visible.delete(el)}
  const found=[...work.querySelectorAll(plan.sections)];
  // Sections stay in their original DOM position; forms, focus and event handlers stay intact.
  for(const el of found){if(known.has(el))continue;known.add(el);el.classList.add('editorial-scene840');observer?.observe(el);if(!observer)reveal(el)}
 }
 function update(){
  frame=0;if(!shell.isConnected)return;
  if(chapterHero){const b=chapterHero.getBoundingClientRect();chapterHero.style.setProperty('--chapter-phase852',String(motion()?scenePhase840(b.top,b.height,win.innerHeight):.5))}
  for(const el of visible){if(!el.isConnected)continue;const b=el.getBoundingClientRect();const phase=motion()?scenePhase840(b.top,b.height,win.innerHeight):.5;el.style.setProperty('--scene-phase840',String(phase))}
 }
 function schedule(){if(!frame)frame=win.requestAnimationFrame(update)}
 refresh();schedule();
 const mutations=typeof win.MutationObserver==='function'?new win.MutationObserver(()=>{refresh();schedule()}):null;
 mutations?.observe(work,{childList:true,subtree:true});
 win.addEventListener('scroll',schedule,{passive:true});main.addEventListener('scroll',schedule,{passive:true});win.addEventListener('resize',schedule,{passive:true});
 // Only animate the actual title, never a container with sticky elements or form fields.
 if(entry&&motion())shell.querySelector('.top-title h1')?.animate?.([{opacity:.6,transform:'translateX(8px)'},{opacity:1,transform:'none'}],{duration:270,easing:'cubic-bezier(.16,1,.3,1)'});
 clean=()=>{stopReel850();stopDepth843();mutations?.disconnect();observer?.disconnect();win.removeEventListener('scroll',schedule);main.removeEventListener('scroll',schedule);win.removeEventListener('resize',schedule);if(frame)win.cancelAnimationFrame(frame)};
}
export function bindShelves840(root){
 if(!root||root.dataset.shelfBound840)return;root.dataset.shelfBound840='1';
 root.addEventListener('keydown',e=>{const rail=e.target.closest?.('[data-scene-shelf840],.basket-shelf840');if(!rail||e.target!==rail||!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;e.preventDefault();const dir=e.key==='ArrowLeft'?-1:1;const x=e.key==='Home'?0:e.key==='End'?Math.max(0,rail.scrollWidth-rail.clientWidth):rail.scrollLeft+dir*rail.clientWidth*.8;rail.scrollTo({left:x,behavior:'instant'})});
}

// V840.3: simulated spatial depth for approved photos; no image, product or transaction writes.
const photo843='img.item-photo[data-catalog-photo="1"]';
const surface843='.immersive-photo750,.j332-depth,.basket-photo840,.basket-visual850,.product-display-stage,.operational-photo852,.immersive-cart-photo750,.price-panel';
const clamp843=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
export function spatialPose843(x,y,px=0,py=0,hero=false){
 if(![x,y,px,py].every(Number.isFinite))return {x:0,y:0,rx:0,ry:0,scale:1};
 x=clamp843(x,-1,1);y=clamp843(y,-1,1);px=clamp843(px,-1,1);py=clamp843(py,-1,1);
 const round=n=>Math.round(n*100)/100||0, strength=hero?1:.62;
 return {x:round((x*5+px*7)*strength),y:round((y*5+py*4)*strength),rx:round((-y*4-py*7)*strength),ry:round((x*9+px*12)*strength),scale:round(.94+.025*(1-Math.abs(x)))};
}
export function mountPhotoDepth843(shell,canAnimate=()=>false){
 const doc=shell.ownerDocument,win=doc.defaultView,root=doc.body;
 if(!root||!win||typeof win.IntersectionObserver!=='function')return ()=>{};
 const known=new Map(),visible=new Set(),reduced=win.matchMedia('(prefers-reduced-motion: reduce)');
 const allow=()=>!doc.hidden&&!reduced.matches&&canAnimate();
 let frame=0,pointer=null,disposed=false;
 const reset=img=>{img.style.removeProperty('--depth-pose843');img.removeAttribute('data-depth-moving843')};
 function schedule(){if(!frame&&!disposed)frame=win.requestAnimationFrame(update)}
 const io=new win.IntersectionObserver(entries=>{for(const e of entries){if(e.isIntersecting)visible.add(e.target);else{visible.delete(e.target);reset(e.target)}}schedule()},{threshold:0.01});
 function add(img){
  if(known.has(img))return;
  const surface=img.closest(surface843);
  if(!surface||(!shell.contains(img)&&!img.closest('dialog.immersive-detail750')))return;
  // Exclude tiny operational thumbnails, original-image editors, receipts and camera feeds.
  if(img.closest('[data-crop-editor],.crop-editor,.photo-editor,.receipt-image,.camera-preview'))return;
  const hero=surface.classList.contains('immersive-photo750')||Boolean(img.closest('dialog.immersive-detail750'));
  known.set(img,{surface,hero});img.dataset.depth843=hero?'hero':'tile';io.observe(img);
 }
 function discover(node){if(node.nodeType!==1)return;if(node.matches(photo843))add(node);node.querySelectorAll(photo843).forEach(add)}
 function prune(){for(const [img] of known)if(!img.isConnected){io.unobserve(img);visible.delete(img);known.delete(img);if(pointer?.img===img)pointer=null}}
 function update(){
  frame=0;if(disposed||!shell.isConnected)return;
  if(!allow()){for(const img of visible)reset(img);return}
  const vw=win.innerWidth,vh=win.innerHeight;
  if(!vw||!vh)return;
  const batch=[...visible].sort((a,b)=>Number(b===pointer?.img)-Number(a===pointer?.img)||Number(known.get(b)?.hero)-Number(known.get(a)?.hero));
  const updates=[];
  // Bound the number of moving layers regardless of catalog size.
  for(const [index,img] of batch.entries()){
   const meta=known.get(img);if(!meta||index>=18){reset(img);continue}
   const r=meta.surface.getBoundingClientRect();
   if(r.width<70||r.height<70||r.bottom<=0||r.top>=vh||r.right<=0||r.left>=vw){reset(img);continue}
   const rail=meta.surface.closest('[data-scene-shelf840],.basket-shelf840');
   const bounds=rail?.getBoundingClientRect();
   const left=Math.max(0,bounds?.left??0),right=Math.min(vw,bounds?.right??vw);
   if(right<=left||r.right<=left||r.left>=right){reset(img);continue}
   const x=(r.left+r.width/2-(left+right)/2)/Math.max(100,(right-left)/2),y=(r.top+r.height/2-vh/2)/Math.max(100,vh/2);
   const p=pointer?.img===img?pointer:null;
   const px=p?(p.x-r.left-r.width/2)/(r.width/2):0,py=p?(p.y-r.top-r.height/2)/(r.height/2):0;
   const pose=spatialPose843(x,y,px,py,meta.hero);
   const transform='perspective(850px) translate3d('+pose.x+'px,'+pose.y+'px,0) rotateX('+pose.rx+'deg) rotateY('+pose.ry+'deg) scale('+pose.scale+')';
   updates.push([img,transform]);
  }
  for(const [img,transform] of updates){if(img.style.getPropertyValue('--depth-pose843')!==transform)img.style.setProperty('--depth-pose843',transform);img.dataset.depthMoving843='1'}
 }
 function point(e){
  if(e.pointerType!=='mouse'||!allow()){if(pointer){pointer=null;schedule()}return}
  const hit=e.target.closest?.('.immersive-pack750,.j458-tile,.basket-choice840,.price-panel');
  const img=hit?.querySelector(photo843);
  if(img&&known.has(img))pointer={img,x:e.clientX,y:e.clientY};
  else if(pointer)pointer=null;else return;
  schedule();
 }
 function clear(){if(pointer){pointer=null;schedule()}}
 const observer=new win.MutationObserver(records=>{for(const r of records)for(const n of r.addedNodes)discover(n);prune();schedule()});
 discover(shell);observer.observe(root,{subtree:true,childList:true});
 win.addEventListener('scroll',schedule,{capture:true,passive:true});
 win.addEventListener('resize',schedule,{passive:true});
 root.addEventListener('pointermove',point,{passive:true});
 root.addEventListener('pointerleave',clear,{passive:true});
 root.addEventListener('pointercancel',clear,{passive:true});
 doc.addEventListener('visibilitychange',schedule);reduced.addEventListener?.('change',schedule);
 schedule();
 return ()=>{disposed=true;observer.disconnect();io.disconnect();if(frame)win.cancelAnimationFrame(frame);win.removeEventListener('scroll',schedule,true);win.removeEventListener('resize',schedule);root.removeEventListener('pointermove',point);root.removeEventListener('pointerleave',clear);root.removeEventListener('pointercancel',clear);doc.removeEventListener('visibilitychange',schedule);reduced.removeEventListener?.('change',schedule);for(const [img] of known){reset(img);delete img.dataset.depth843}known.clear();visible.clear()};
}

// V850: editorial identity for every routed workspace. The data and action handlers remain in app.js.
export const chapters850=Object.freeze({
 admin:['01','Control the floor','Review activity, approvals and store operations.','forest','products','gcash'],
 dashboard:['02','See the bigger picture','Understand sales, costs and the health of your store.','forest','sales','pricing'],
 smart:['03','Work smarter','Explore insights and tools for everyday decisions.','plum','inventory','discoveries'],
 lookup:['04','Find it in seconds','Scan a barcode or search for an approved price.','amber','catalog','checkout'],
 products:['05','Meet your products','Manage the photographs, identity and prices of your catalog.','paprika','pricing','discoveries'],
 catalog:['06','Explore the shelves','Discover products and their Owner-approved selling prices.','paprika','lookup','checkout'],
 inventory:['07','Keep the shelves ready','Track quantities, stock movement and replenishment.','amber','products','receipts'],
 checkout:['08','Build the basket','Choose products, adjust quantities and record a sale.','forest','lookup','transactions'],
 gcash:['09','Payment confidence','Verify receipts against recorded incoming payments.','ocean','lookup','transactions'],
 pricing:['10','Make every peso count','Review costs, margins and approved selling prices.','amber','products','sales'],
 discoveries:['11','Review discoveries','Confirm staff estimates and resolve product identities.','plum','products','lookup'],
 receipts:['12','From receipt to shelf','Capture supplier purchases and verify item costs.','paprika','suppliers','inventory'],
 suppliers:['13','Know your sources','Manage suppliers and review purchasing relationships.','amber','receipts','compare'],
 compare:['14','Compare with confidence','Review historical supplier costs before purchasing.','ocean','suppliers','receipts'],
 sales:['15','Measure what matters','Follow recorded sales, costs and financial performance.','forest','transactions','pricing'],
 transactions:['16','Every sale, recorded','Find and review completed store transactions.','ocean','sales','checkout'],
 team:['17','Your people','Manage staff access and invitations.','plum','admin','profile'],
 profile:['18','Make it yours','Manage your account and device preferences.','forest','lookup','catalog']
});
export function chapter850(page){return Object.hasOwn(chapters850,page)?chapters850[page]:chapters850.lookup}
export function reelIndex850(value,count){const v=Number(value);return Number.isFinite(v)&&Number.isInteger(count)&&count>0?Math.min(count-1,Math.max(0,Math.round(v))):0}
export function mountReel850(shell,canAnimate=()=>false){
 const stage=shell?.querySelector('[data-immersive-stage750]'),slider=stage?.querySelector('[data-reel850]');
 if(!stage)return ()=>{};const productScrub=stage.querySelector('[data-product-reel852]'),picker=stage.querySelector('[data-spotlight-picker810]');
 const win=stage.ownerDocument.defaultView,buttons=[...stage.querySelectorAll('[data-immersive-index780]')],slides=[...stage.querySelectorAll('[data-immersive-slide750]')],out=stage.querySelector('[data-reel-label850]');
 let last=-1;
 function sync(){
  const index=Math.max(0,slides.findIndex(s=>!s.hidden));
  const current=slides[index],label=current?.dataset.category||'Products',part=current?.dataset.reelPart852||'1',parts=current?.dataset.reelParts852||'1';
  if(slider){slider.value=String(index);slider.setAttribute('aria-valuetext',label+' '+part+' of '+parts)}
  if(out)out.textContent=label+' · '+part+'/'+parts+' · '+(index+1)+'/'+slides.length;
  if(productScrub){const cards=[...(current?.querySelectorAll('.immersive-pack750')||[])],focus=reelIndex850(Number(current?.dataset.focus800||0),cards.length);productScrub.max=String(Math.max(0,cards.length-1));productScrub.value=String(focus);productScrub.disabled=cards.length<2;productScrub.setAttribute('aria-valuetext',cards[focus]?.querySelector('.immersive-name750')?.textContent||'Product')}
  if(last!==index){const button=buttons[index],rail=button?.parentElement;if(rail&&button){const r=rail.getBoundingClientRect(),b=button.getBoundingClientRect();if(b.left<r.left||b.right>r.right)rail.scrollTo({left:rail.scrollLeft+b.left-r.left-(r.width-b.width)/2,behavior:'instant'})}}
  if(last!==index&&last!==-1&&canAnimate()&&!stage.ownerDocument.hidden){
   const slide=slides[index];slide?.querySelectorAll('.immersive-photo750').forEach((el,j)=>el.animate?.([{opacity:.45,translate:'0 16px',rotate:(j-1)*10+'deg'},{opacity:1,translate:'0 0',rotate:'0deg'}],{duration:480+j*65,easing:'cubic-bezier(.16,1,.3,1)',fill:'none'}));
  }last=index;
 }
 const change=()=>{const index=reelIndex850(slider.value,slides.length);if(index!==last)buttons[index]?.click();sync()};
 const chooseProduct=()=>{if(!picker||!productScrub)return;picker.value=productScrub.value;picker.dispatchEvent(new win.Event('change',{bubbles:true}));sync()};
 slider?.addEventListener('input',change);productScrub?.addEventListener('input',chooseProduct);picker?.addEventListener('change',sync);
 const observer=new win.MutationObserver(sync);for(const slide of slides)observer.observe(slide,{attributes:true,attributeFilter:['hidden','data-focus800']});observer.observe(stage,{attributes:true,attributeFilter:['data-spotlight800']});sync();
 return ()=>{slider?.removeEventListener('input',change);productScrub?.removeEventListener('input',chooseProduct);picker?.removeEventListener('change',sync);observer.disconnect()};
}
let intro850=false;
export function playOpening850(root,canAnimate=()=>false){
 if(intro850||!root||!canAnimate()||root.ownerDocument.hidden)return;intro850=true;
 const doc=root.ownerDocument,win=doc.defaultView,el=doc.createElement('div');el.className='opening850';el.setAttribute('aria-hidden','true');
 el.innerHTML='<div class="opening-mark850"><img src="/icon-192.png" width="104" height="104" alt=""><strong>Johairah’s</strong><span>BAKERY &amp; MINI STORE</span></div>';
 doc.body.append(el);let timer=win.setTimeout(()=>el.remove(),1200);el.addEventListener('animationend',e=>{if(e.target===el){win.clearTimeout(timer);el.remove()}});
}

// V851: each route has a specific, semantic content composition. Never move forms, tables or nodes.
export const sectionLayouts851=Object.freeze({
 admin:[['.j458-overview','signals'],['.j458-actions','launch'],['.j458-worklist','priority'],['.j458-manage','directory'],['.j311-diagnostics','settings']],
 dashboard:[['.j311-finance-hero','financial'],['.owner-financial-cards','signals'],['.j450-brief','priority'],['.j311-owner-secondary','summary'],['.j360-chart','chart'],['.j330-activity','ledger'],['.flow-owner700>section.panel','directory']],
 smart:[['.j553-smart-group','toolkit'],['.smart-grid>.panel','toolkit']],
 lookup:[['.lookup-workspace','capture'],['.price-panel','spotlight'],['.results-heading','results']],
 products:[['.immersive-stage750','reel'],['.catalog-owner-group','shelf'],['#productform','editor']],
 catalog:[['.immersive-stage750','reel'],['.staff-category-group','shelf']],
 inventory:[['.op382-metrics','signals'],['.op382-stock-ledger','ledger'],['.op382-restock','summary'],['#stockCountPanel','editor']],
 checkout:[['.flow-cashier700>section.panel:first-child','capture'],['.j410-cart','basket']],
 gcash:[['.j311-gc-capture','capture'],['.j311-gc-form','editor'],['[data-gc-panel]:not([data-gc-panel=verify])','ledger']],
 pricing:[['.op382-metrics','signals'],['.owner-pricing-page','ledger'],['.op382-pricing>section.panel:not(.owner-pricing-page)','history']],
 discoveries:[['[data-staff-estimate-mount]','review'],['.j330-review-workspace>section,.j330-review-workspace>.panel','review']],
 receipts:[['.op382-metrics','signals'],['.op382-capture','capture'],['.op382-receipt-review','review'],['.op382-receipt-history','history']],
 suppliers:[['.op382-metrics','signals'],['.op382-directory','directory'],['.op382-add-supplier','editor']],
 compare:[['.op382-comparison','comparison']],
 sales:[['.op382-metrics','signals'],['.op382-revenue','financial'],['.op382-sales-ledger','ledger']],
 transactions:[['.j361-workspace>section.panel','ledger']],
 team:[['.op382-metrics','signals'],['.op382-team-roster','directory'],['.op382-team-invite','editor'],['.op382-team-security','settings']],
 profile:[['.profile-hero','identity'],['.profile-form','editor'],['.profile-security','settings'],['.j410-profile-tools','settings']]
});
export function sectionLayout851(page){return Object.hasOwn(sectionLayouts851,page)?sectionLayouts851[page]:[]}
export function decorateSections851(work,page){
 const all=new Set(),rules=sectionLayout851(page);let number=0;
 for(const [selector,kind] of rules)for(const el of work.querySelectorAll(selector)){
  if(all.has(el))continue;all.add(el);el.dataset.layout851=kind;
  // Label existing titled sections without injecting new focus targets or changing DOM order.
  if(!['signals','reel','shelf','identity','financial'].includes(kind)){
   const heading=el.querySelector(':scope>.sectiontop h2,:scope>.j458-section-heading h2,:scope>.j311-command-title h2,:scope>h2,:scope>h3');
   if(heading){number++;heading.dataset.section851=String(number).padStart(2,'0')}
  }
 }
 return all.size;
}

// V853 — reference-led panoramic product theater, using only real approved photographs.
export function arcPose853(index,focus,count){
 if(!Number.isInteger(count)||count<1||!Number.isInteger(index)||!Number.isInteger(focus))return {distance:0,x:0,y:0,scale:1,roll:0,depth:8};
 let d=((index-focus)%count+count)%count;if(d>count/2)d-=count;
 const a=Math.abs(d);return {distance:d,x:d*13.6,y:a*a*2.4,scale:Math.max(.43,1-a*.18),roll:d*10,depth:8-a};
}
export function chooseArc853(slides){
 const result=[],seen=new Set(),cats=new Set();
 for(const s of slides||[]){if(result.length>=7)break;if(cats.has(s.category))continue;const p=s.products?.find(p=>p?.id&&!seen.has(p.id));if(!p)continue;result.push({product:p,category:s.category,tone:s.tone});cats.add(s.category);seen.add(p.id)}
 for(const s of slides||[]){for(const p of s.products||[]){if(result.length>=7)return result;if(!p?.id||seen.has(p.id))continue;result.push({product:p,category:s.category,tone:s.tone});seen.add(p.id)}}
 return result;
}
export function bindTheater853(root,canAnimate=()=>false){
 if(!root)return;
 function update(stage,index){
  const cards=[...stage.querySelectorAll('[data-arc-card853]')],count=cards.length;if(!count)return;
  index=reelIndex850(index,count);stage.dataset.focus853=String(index);const chosen=cards[index];
  cards.forEach((card,i)=>{const p=arcPose853(i,index,count);card.style.setProperty('--arc-x853',p.x+'%');card.style.setProperty('--arc-y853',p.y+'%');card.style.setProperty('--arc-scale853',String(p.scale));card.style.setProperty('--arc-roll853',p.roll+'deg');card.style.zIndex=String(p.depth);card.setAttribute('aria-pressed',String(i===index))});
  stage.dataset.tone=chosen.dataset.arcTone853||'forest';
  for(const [selector,value] of [['[data-arc-name853]',chosen.dataset.arcName853],['[data-arc-category853]',chosen.dataset.arcCategory853],['[data-arc-price853]',chosen.dataset.arcPrice853],['[data-arc-count853]',String(index+1).padStart(2,'0')+' / '+String(count).padStart(2,'0')]]){const n=stage.querySelector(selector);if(n)n.textContent=value||''}
  const range=stage.querySelector('[data-arc-range853]');if(range){range.value=String(index);range.setAttribute('aria-valuetext',chosen.dataset.arcName853||'Product')}
  const open=stage.querySelector('[data-arc-open853]');if(open){open.dataset.arcOpen853=chosen.dataset.arcId853;open.setAttribute('aria-label','View '+chosen.dataset.arcName853)}
 }
 for(const stage of root.querySelectorAll('[data-theater853]')){if(stage.dataset.bound853)continue;stage.dataset.bound853='1';update(stage,0);}
 if(root.dataset.theaterBound853)return;root.dataset.theaterBound853='1';const win=root.ownerDocument.defaultView;let drag=null,blockUntil=0;
 root.addEventListener('click',e=>{const card=e.target.closest?.('[data-arc-card853]');if(!card||!root.contains(card))return;if(e.detail!==0&&win.performance.now()<blockUntil){e.preventDefault();return}update(card.closest('[data-theater853]'),Number(card.dataset.arcCard853))});
 root.addEventListener('input',e=>{
  const range=e.target.closest?.('[data-arc-range853]');if(range){update(range.closest('[data-theater853]'),Number(range.value));return}
  const spin=e.target.closest?.('[data-spin853]');if(spin){const section=spin.closest('.spin-scene853'),value=Math.min(60,Math.max(-60,Number(spin.value)||0));section.style.setProperty('--spin853',value+'deg');section.querySelector('[data-spin-out853]').textContent=(value>0?'+':'')+value+'°';}
 });
 root.addEventListener('pointerdown',e=>{const zone=e.target.closest?.('[data-arc-zone853]');if(!zone||!e.isPrimary||e.button!==0)return;drag={id:e.pointerId,x:e.clientX,y:e.clientY,stage:zone.closest('[data-theater853]')};},{passive:true});
 root.addEventListener('pointercancel',()=>{drag=null},{passive:true});
 root.addEventListener('pointerup',e=>{const d=drag;drag=null;if(!d||d.id!==e.pointerId)return;const dx=e.clientX-d.x,dy=e.clientY-d.y;if(Math.abs(dx)<44||Math.abs(dx)<Math.abs(dy)*1.45)return;const count=d.stage.querySelectorAll('[data-arc-card853]').length;if(!count)return;blockUntil=win.performance.now()+350;update(d.stage,(Number(d.stage.dataset.focus853)+(dx<0?1:-1)+count)%count)},{passive:true});
}

// V860: one stage, a bounded window around the selected item, no duplicates or sliders.
export function storeWindow860(count,focus){
 if(!Number.isInteger(count)||count<1)return [];
 const n=Math.min(5,count),start=-Math.floor(n/2),result=[];
 for(let j=0;j<n;j++){const offset=start+j;result.push({index:((focus+offset)%count+count)%count,offset})}
 return result;
}
export function bindStore860(root,{motion=()=>false,manage=()=>{}}={}){
 if(!root)return;
 for(const stage of root.querySelectorAll('[data-store-stage860]')){
  if(stage.dataset.bound860)continue;stage.dataset.bound860='1';let rows;
  try{rows=JSON.parse(stage.dataset.storeRows860)}catch{continue}
  if(!Array.isArray(rows)||!rows.length)continue;
  const arc=stage.querySelector('[data-store-arc860]'),doc=stage.ownerDocument,win=doc.defaultView;
  let focus=0,detail=false,start=null,blockUntil=0;
  const put=(s,v)=>{const n=stage.querySelector(s);if(n)n.textContent=v??''};
  function draw(animate=false){
   const p=rows[focus];stage.dataset.tone=p.tone;stage.dataset.detail860=String(detail);
   put('[data-store-count860]',(focus+1)+' / '+rows.length);put('.store-stage-word860',p.category);put('[data-store-category860]',p.category);put('[data-store-name860]',p.name);put('[data-store-price860]',p.price);put('[data-store-size860]',p.size);
   stage.querySelector('[data-store-size860]').hidden=!detail;stage.querySelector('.store-stage-detail860').hidden=!detail;stage.querySelector('[data-store-inspect860]').hidden=detail;
   stage.querySelector('[data-arc-open853]').dataset.arcOpen853=p.id;
   const wanted=detail?[{index:focus,offset:0}]:storeWindow860(rows.length,focus),existing=new Map([...arc.children].map(el=>[Number(el.dataset.storeCard860),el]));
   const keep=new Set();
   for(const {index,offset} of wanted){let button=existing.get(index);if(!button){button=doc.createElement('button');button.type='button';button.className='store-pack860';button.dataset.storeCard860=String(index);button.innerHTML=rows[index].photo;button.setAttribute('aria-label','Select '+rows[index].name);arc.append(button)}keep.add(button);button.style.setProperty('--slot860',String(offset));button.style.setProperty('--x860',offset*70+'%');button.style.setProperty('--y860',Math.abs(offset)*10+'%');button.style.setProperty('--roll860',offset*11+'deg');button.style.setProperty('--scale860',String(detail?1.14:1-Math.abs(offset)*.19));button.style.zIndex=String(8-Math.abs(offset));button.setAttribute('aria-pressed',String(index===focus));}
   for(const el of [...arc.children])if(!keep.has(el))el.remove();
   if(animate&&motion()&&!doc.hidden)stage.querySelector('[data-store-name860]')?.animate?.([{opacity:.4,translate:'0 6px'},{opacity:1,translate:'0 0'}],{duration:220});
  }
  function go(i){focus=((i%rows.length)+rows.length)%rows.length;draw(true)}
  stage.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.storeCard860!==undefined){if(e.detail!==0&&win.performance.now()<blockUntil)return;const i=Number(b.dataset.storeCard860);if(i===focus){detail=true;draw(true)}else go(i)}else if(b.hasAttribute('data-store-inspect860')){detail=true;draw(true)}else if(b.hasAttribute('data-store-back860')){detail=false;draw(true);arc.focus({preventScroll:true})}else if(b.hasAttribute('data-store-manage860'))manage(rows[focus].id)});
  arc.addEventListener('pointerdown',e=>{if(e.isPrimary&&e.button===0)start={id:e.pointerId,x:e.clientX,y:e.clientY}},{passive:true});
  arc.addEventListener('pointercancel',()=>{start=null},{passive:true});
  arc.addEventListener('pointerup',e=>{const s=start;start=null;if(!s||s.id!==e.pointerId||detail)return;const dx=e.clientX-s.x,dy=e.clientY-s.y;if(Math.abs(dx)>=36&&Math.abs(dx)>Math.abs(dy)*1.45){blockUntil=win.performance.now()+420;go(focus+(dx<0?1:-1))}},{passive:true});
  arc.addEventListener('keydown',e=>{if(detail||!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;e.preventDefault();go(e.key==='Home'?0:e.key==='End'?rows.length-1:focus+(e.key==='ArrowRight'?1:-1))});
  draw();
 }
}
export function cartFlight860(source,target,motion=()=>false){
 if(!source?.isConnected||!target||!motion()||source.ownerDocument.hidden)return;if(source.ownerDocument.querySelectorAll('[data-flight870]').length>=4)return;
 const img=source.querySelector('img');if(!img||!img.complete||!img.naturalWidth)return;
 const doc=source.ownerDocument,a=img.getBoundingClientRect(),b=target.getBoundingClientRect();if(!a.width||!b.width)return;
 const fly=img.cloneNode(false);fly.dataset.flight870='1';fly.removeAttribute('id');fly.setAttribute('aria-hidden','true');fly.style.cssText='position:fixed;pointer-events:none;z-index:2147482000;object-fit:contain;left:'+a.left+'px;top:'+a.top+'px;width:'+a.width+'px;height:'+a.height+'px;max-width:none;max-height:none;background:transparent;';doc.body.append(fly);
 if(!fly.animate){fly.remove();return}fly.animate([{transform:'translate(0,0) scale(1)',opacity:1},{transform:'translate('+(b.left+b.width/2-a.left-a.width/2)+'px,'+(b.top+b.height/2-a.top-a.height/2)+'px) scale(.22)',opacity:.3}],{duration:motionMs870('flight',isRush870(target.closest('.store-cashier860'))),easing:'cubic-bezier(.3,.7,.25,1)'}).finished.catch(()=>{}).finally(()=>fly.remove());
}

// V870: action-driven motion, independent of transaction or verification decisions.
export function rushState870(times,now){
 const recent=times.filter(t=>Number.isFinite(t)&&t<=now&&now-t<=5000);
 return {recent,active:recent.length>=4};
}
export function motionMs870(kind,rush=false,reduced=false){
 if(reduced)return 0;const durations={flight:280,cart:290,arrive:300,reel:290,scan:260,receipt:280,package:280};return rush?90:(durations[kind]||280);
}
let cashierTimes870=[],rushTimer870=0;
export function recordCashier870(root,now=Date.now()){
 if(!root)return false;const r=rushState870([...cashierTimes870,now],now);cashierTimes870=r.recent;root.dataset.rush870=String(r.active);
 const status=root.querySelector('[data-rush-status870]');if(status)status.textContent=r.active?'Rush · fast motion':'Ready';
 clearTimeout(rushTimer870);rushTimer870=setTimeout(()=>{cashierTimes870=[];if(root.isConnected){root.dataset.rush870='false';if(status)status.textContent='Ready'}},5100);
 return r.active;
}
export function isRush870(root){return Boolean(root?.dataset.rush870==='true')}
let soundCtx870=null;
export function scannerSound870(){try{return localStorage.getItem('jhb-scan-sound870')==='on'}catch{return false}}
export function setScannerSound870(value){try{localStorage.setItem('jhb-scan-sound870',value?'on':'off')}catch{}if(value)try{const Audio=globalThis.AudioContext||globalThis.webkitAudioContext;if(Audio){soundCtx870??=new Audio();void soundCtx870.resume().catch(()=>{})}}catch{}}
export function scanSignal870(root,motion=()=>false){
 if(root&&motion()&&root.animate&&!root.ownerDocument.hidden)root.animate([{outline:'3px solid #6fb884',filter:'brightness(1.07)'},{outline:'3px solid transparent',filter:'none'}],{duration:260,fill:'none'});
 if(!scannerSound870()||!soundCtx870||soundCtx870.state!=='running')return;
 try{const o=soundCtx870.createOscillator(),g=soundCtx870.createGain(),t=soundCtx870.currentTime;o.frequency.setValueAtTime(940,t);o.frequency.setValueAtTime(1250,t+.045);g.gain.setValueAtTime(.035,t);g.gain.exponentialRampToValueAtTime(.001,t+.12);o.connect(g);g.connect(soundCtx870.destination);o.start(t);o.stop(t+.13)}catch{}
}

const zones890=Object.freeze([
 {id:'front',name:'Shop floor',rooms:['catalog','products','lookup','checkout','gcash']},
 {id:'stock',name:'Stock & deliveries',rooms:['inventory','discoveries','receipts','suppliers','compare']},
 {id:'office',name:'Back office',rooms:['admin','dashboard','sales','pricing','transactions','team']},
 {id:'service',name:'Control room',rooms:['smart','profile']}
]);
export function quickRooms890(allowed){return [allowed.includes('catalog')?'catalog':allowed.includes('products')?'products':'dashboard',allowed.includes('lookup')?'lookup':'sales','map',allowed.includes('checkout')?'checkout':'pricing','gcash'].filter(key=>key==='map'||allowed.includes(key));}
export function roomGroups890(allowed){const a=new Set(allowed);return zones890.map(z=>({...z,rooms:z.rooms.filter(x=>a.has(x))})).filter(z=>z.rooms.length)}
const art890=inside=>'<svg viewBox="0 0 120 90" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">'+inside+'</svg>';
export function cartFrame890(){return art890('<path d="M10 15H21L30 62H99L108 26" fill="none" stroke="#6e8b83" stroke-width="3" stroke-linecap="round"/><path d="M25 25L105 25 96 58H33Z" fill="#c6e0d8" fill-opacity=".16" stroke="#58776d" stroke-width="2"/><path d="M28 36H102M31 47H99M43 25L46 58M57 25L59 58M71 25L71 58M85 25L84 58" stroke="#6f9589" stroke-width="1.3"/><path d="M10 15H25M33 64L29 72H98" stroke="#355b50" stroke-width="4" stroke-linecap="round" fill="none"/><circle cx="38" cy="78" r="7" fill="#344d44" stroke="#91a49a" stroke-width="2"/><circle cx="90" cy="78" r="7" fill="#344d44" stroke="#91a49a" stroke-width="2"/>')}
export function roomArt890(key){
 const shelf='<path d="M12 19H98L111 10H25Z" fill="#bc9a70"/><path d="M98 19L111 10V71L98 82Z" fill="#967953"/><rect x="12" y="19" width="86" height="63" rx="2" fill="#d6bc8e"/><path d="M15 48H95M15 73H95" stroke="#9e7b4f" stroke-width="5"/>';
 const packs=Array.from({length:8},(_,i)=>'<rect x="'+(21+(i%4)*18)+'" y="'+(25+Math.floor(i/4)*25)+'" width="13" height="19" rx="2" fill="'+['#b55b48','#d0ad53','#689482','#7b9eaf'][i%4]+'"/><path d="M'+(23+(i%4)*18)+' '+(32+Math.floor(i/4)*25)+'h9v6h-9Z" fill="#fff1cb"/>').join('');
 const screen='<path d="M15 67H98L113 77H29Z" fill="#c1a77a"/><path d="M22 13H94V59H22Z" fill="#4a6459"/><rect x="27" y="18" width="62" height="36" rx="2" fill="#244b3b"/><path d="M35 26H79M35 34H66M35 42H74" stroke="#a8d0ad" stroke-width="3"/><path d="M56 59V67H43H78" stroke="#566c5f" stroke-width="4" fill="none"/>';
 if(key==='map')return art890('<path d="M10 24L40 12 77 24 110 12V68L77 80 40 68 10 80Z" fill="#e3d0a3" stroke="#54715c" stroke-width="4"/><path d="M40 12V68M77 24V80M10 50L40 39 77 51 110 39" stroke="#54715c" stroke-width="3" fill="none"/><circle cx="58" cy="39" r="7" fill="#bc8051"/>');
 if(['catalog','products','inventory'].includes(key))return art890(shelf+packs);
 if(key==='checkout')return cartFrame890();
 if(key==='lookup')return art890('<ellipse cx="61" cy="79" rx="37" ry="6" fill="#294238" opacity=".18"/><path d="M38 45L49 72Q54 79 66 73L80 66 66 40Z" fill="#53695f"/><path d="M44 43L58 69 66 65 53 42Z" fill="#94a69a"/><path d="M17 19Q21 11 32 10L84 15 100 31 96 49 40 51 16 36Z" fill="#263e36"/><path d="M17 19L80 23 100 31 40 31Z" fill="#71877b"/><path d="M26 24L76 29 80 40 32 36Z" fill="#132b24" stroke="#9aaea2"/><path class="scanner-ray890" d="M33 29L72 33" stroke="#f98174" stroke-width="2"/><circle cx="89" cy="35" r="3" fill="#a0da92"/><path d="M65 72Q91 74 99 84" stroke="#304e40" stroke-width="3" fill="none"/>');
 if(key==='suppliers')return art890('<path d="M6 77L99 77 118 65 30 65Z" fill="#b9b098"/><path d="M17 23H98V72H17Z" fill="#f6dfae"/><path d="M98 23L113 12V61L98 72Z" fill="#bd9c70"/><path d="M10 22L25 7H107L97 22Z" fill="#38654f"/><rect x="21" y="12" width="73" height="13" rx="2" fill="#365e4c"/><path d="M27 16H87" stroke="#e7dcb6" stroke-width="2"/><path d="M11 25H104L98 38H16Z" fill="#f0e4bf"/><path d="M12 25H26L27 38H16ZM40 25H54V38H41ZM68 25H82L80 38H68ZM96 25H104L98 38H94Z" fill="#a64f3b"/><rect x="25" y="43" width="30" height="23" fill="#94b9ad" stroke="#8c7654" stroke-width="2"/><path d="M40 43V66M25 54H55" stroke="#ede9d1" stroke-width="2"/><rect x="65" y="41" width="22" height="31" fill="#577b6a"/><rect x="69" y="45" width="14" height="19" fill="#a2c0b1"/><circle cx="81" cy="67" r="1.5" fill="#f5db9f"/>');
 if(key==='discoveries'||key==='receipts')return art890('<path d="M20 38L57 22 100 38 63 56Z" fill="#d7b580"/><path d="M20 38L63 56V83L20 66Z" fill="#bc9056"/><path d="M63 56L100 38V66L63 83Z" fill="#9b7345"/><path d="M20 38L8 24 47 10 57 22ZM57 22L71 8 111 24 100 38Z" fill="#e6c99d"/><rect x="47" y="22" width="23" height="22" rx="3" fill="#6c9983"/><rect x="50" y="29" width="17" height="7" fill="#fff0cd"/>');
 if(key==='team')return art890('<ellipse cx="61" cy="83" rx="29" ry="5" fill="#657469" opacity=".17"/><path d="M46 52L47 78 57 78 60 56 63 78 73 78 74 52Z" fill="#3e5049"/><path d="M45 77H57V84H42Q41 79 45 77M63 77H74Q79 80 77 84H63Z" fill="#293e35"/><path d="M37 34Q60 25 83 34L78 59 42 59Z" fill="#4b7966"/><path d="M37 35L29 53 37 56 47 40M83 35L90 54 82 57 74 40" fill="#c99a78"/><path d="M51 34L60 46 69 34" fill="#f2e5cb"/><rect x="54" y="24" width="12" height="12" rx="4" fill="#bd8b68"/><ellipse cx="60" cy="17" rx="15" ry="16" fill="#d1a17d"/><path d="M45 15Q44-2 60 1Q78 1 75 19L69 13Q57 16 49 9L47 19Z" fill="#42352e"/><circle cx="55" cy="18" r="1.4" fill="#49382d"/><circle cx="65" cy="18" r="1.4" fill="#49382d"/><path d="M56 25Q60 28 64 25" stroke="#8a5b48" stroke-width="1.4" fill="none"/>');
 if(['sales','pricing','transactions','compare'].includes(key))return art890('<path d="M17 19L97 12 110 63 30 75Z" fill="#af9369"/><path d="M29 10L86 15 78 78 22 73Z" fill="#fff9e4"/><path d="M37 26L76 30M35 37L70 41M33 48L65 52M31 59L60 63" stroke="#8b9a86" stroke-width="3"/><circle cx="86" cy="57" r="11" fill="#d3ae56" stroke="#a48040" stroke-width="2"/>');
 return art890(screen);
}
export function bindMap890(root,{navigate=()=>{}}={}){
 const dialog=root?.querySelector('#storeMap890');if(!dialog)return;let opener=null;
 for(const button of root.querySelectorAll('[data-map-open890]'))button.onclick=()=>{opener=button;if(!dialog.open){dialog.showModal();dialog.querySelector('[data-map-close890]')?.focus()}};
 dialog.querySelector('[data-map-close890]').onclick=()=>dialog.close();
 dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}});
 dialog.addEventListener('close',()=>opener?.isConnected&&opener.focus({preventScroll:true}));
 for(const button of dialog.querySelectorAll('[data-room890]'))button.onclick=()=>{const key=button.dataset.room890;dialog.close();navigate(key)};
 for(const button of dialog.querySelectorAll('[data-workspace-switch]'))button.addEventListener('click',()=>dialog.close(),{capture:true});
}

/* V891 physical rooms: reveal actual live controls in contextual objects, not duplicate forms. */
const drawers891={
 dashboard:[['.j360-sales','sales','Sales report'],['.j330-activity','transactions','Activity ledger']],
 suppliers:[['.op382-add-supplier','suppliers','Register a supplier']],
 team:[['.op382-team-invite','profile','Invitation laptop'],['.op382-team-security','pricing','Private approval notepad']],
 sales:[['.op382-sales-ledger','transactions','Open sales ledger']],
 receipts:[['.op382-capture','receipts','Open delivery package'],['.op382-receipt-history','transactions','Receipt archive']],
 pricing:[['.owner-pricing-page','pricing','Supplier costs and price ledger']],
 profile:[['.profile-security.jhb-export','transactions','Backup documents'],['.profile-security.j331-update','smart','System updates'],['.profile-security.j331-account','team','Account security']]
};
export function bindPhysicalRooms891(root,page,{motion=()=>false}={}){
 const room=root?.querySelector('[data-physical-room891]');if(!room||room.dataset.bound891)return;room.dataset.bound891='1';
 const doc=room.ownerDocument,content=room.querySelector('.room-content891');
 for(const [selector,art,label] of drawers891[page]||[]){
  const node=content.querySelector(selector);if(!node||node.hidden||node.tagName==='DETAILS')continue;
  const details=doc.createElement('details');details.className='physical-drawer891';details.dataset.object891=art;
  const summary=doc.createElement('summary');summary.className='physical-object891';summary.innerHTML='<span class="object-art891">'+roomArt890(art)+'</span><span>'+label+'</span><span aria-hidden="true">↗</span>';
  node.before(details);details.append(summary,node);
  if(node.querySelector('input[type=file]')?.files?.length||node.querySelector('.invite-result')||node.matches('.op382-capture')&&node.querySelector('textarea')?.value)details.open=true;
  details.addEventListener('toggle',()=>{if(details.open&&motion()&&!doc.hidden)node.animate?.([{opacity:.65,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:220})});
 }
 if(page==='team'){const roster=content.querySelector('.op382-team-roster'),office=roster?.querySelector('.owner-office890'),line=roster?.querySelector('.team-list');if(office&&line)line.after(office);}
 if(page==='suppliers'){for(const front of content.querySelectorAll('.company-front860')){const name=front.querySelector('b'),icon=front.querySelector('.storefront-art890'),info=front.querySelector('div');if(!name||!icon||!info)continue;const d=doc.createElement('details'),s=doc.createElement('summary');s.className='supplier-door892';const title=doc.createElement('b');title.textContent=name.textContent;s.append(title,icon);d.append(s,info);front.append(d);d.addEventListener('toggle',()=>{if(d.open&&motion()&&!doc.hidden)info.animate?.([{opacity:.5,translate:'0 -5px'},{opacity:1,translate:'0 0'}],{duration:220})});}}
 if(page==='inventory')for(const row of content.querySelectorAll('.stock-slot870')){
  const identity=row.querySelector('[data-label=Product] .operational-identity852'),action=row.querySelector('[data-label=Action]');
  if(!identity||!action)continue;
  const button=doc.createElement('button');button.type='button';button.className='shelf-inspect891';button.setAttribute('aria-expanded','false');button.setAttribute('aria-label','Inspect '+row.dataset.j363Name);identity.before(button);button.append(identity);
  const extra=[...row.querySelectorAll('td')].filter(td=>['Value','Action'].includes(td.dataset.label));
  for(const td of extra)td.hidden=true;
  button.onclick=()=>{const open=row.dataset.inspected891!=='true';row.dataset.inspected891=String(open);button.setAttribute('aria-expanded',String(open));for(const td of extra)td.hidden=!open};
 }
}
