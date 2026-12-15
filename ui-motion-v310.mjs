// Local UI only. No network, model, transaction or receipt data.
// Light-only interface; discard legacy theme preference. Motion remains independently configurable.
export function normalizeTheme(){return 'light'}
export function effectiveTheme(){return 'light'}
export function normalizeMotion(value){return value==='off'?'off':'system'}
function read(key,fallback){try{return localStorage.getItem(key)||fallback}catch{return fallback}}
function write(key,value){try{localStorage.setItem(key,value)}catch{}}
export function applyAppearance(root=globalThis.document?.documentElement){if(!root)return;delete root.dataset.j27Theme;root.dataset.j27Motion=normalizeMotion(read('j27-motion','system'));const theme=root.dataset.j450Theme==='dark'?'dark':'light';globalThis.document?.querySelector('meta[name="theme-color"]')?.setAttribute('content','#173d32');return theme}
export function appearanceMarkup(){return '<section class="profile-security j27-appearance"><div><strong>Animations</strong></div><div class="jhb-layout-switch" role="group" aria-label="Animation preference"><button type="button" data-j27-motion="system">On</button><button type="button" data-j27-motion="off">Off</button></div></section>'}
export function bindAppearance(root=globalThis.document){if(!root)return;const motions=[...root.querySelectorAll('button[data-j27-motion]')];function update(){applyAppearance();motions.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.j27Motion===normalizeMotion(read('j27-motion','system')))))}motions.forEach(b=>b.onclick=()=>{write('j27-motion',normalizeMotion(b.dataset.j27Motion));update()});update()}
export function motionAllowed(){return read('j27-motion','system')!=='off'&&globalThis.document?.documentElement?.dataset.j450Effects!=='reduced'&&globalThis.document?.documentElement?.dataset.livingEffects891!=='reduced'&&!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches}
// Generation motion: bounded and cancellable; no business-state changes.
export const motionTokens=Object.freeze({tap:90,selection:130,page:110,sheet:180,photo:200,ease:'cubic-bezier(.2,.8,.2,1)'});
// Adaptive motion: no delay or change to business state.
export function auraMotionDuration(duration,node){const n=Number(duration);if(!Number.isFinite(n)||n<0)return 0;const route=node?.closest?.('[data-screen]')?.dataset?.screen;return ['checkout','lookup','gcash','receipts','inventory'].includes(route)?Math.min(n,100):Math.min(n,260)}
const storeNotices=new WeakMap();
export function clearStoreNotice(live){
 if(!live)return;
 const active=storeNotices.get(live);
 if(active){clearTimeout(active.announce);clearTimeout(active.dismiss);active.visual.classList.remove('show');active.visual.textContent='';storeNotices.delete(live);}
 live.textContent='';
}
export function showStoreNotice(visual,live,message,background=''){
 if(!visual)return;
 const key=live||visual;clearStoreNotice(key);
 const text=String(message??'');
 visual.textContent=text;visual.style.background=background;visual.classList.add('show');
 const active={visual,announce:null,dismiss:null};
 storeNotices.set(key,active);
 if(live)active.announce=setTimeout(()=>{if(visual.isConnected&&live.isConnected&&storeNotices.get(key)===active)live.textContent=text},60);
 active.dismiss=setTimeout(()=>{if(storeNotices.get(key)===active)clearStoreNotice(key)},4200);
}
const animations=new WeakMap();
export function visualMotion(node,frames,duration=motionTokens.selection){if(!node?.isConnected||!motionAllowed()||globalThis.document?.hidden||typeof node.animate!=='function')return null;animations.get(node)?.cancel();try{const a=node.animate(frames,{duration:auraMotionDuration(duration,node),easing:motionTokens.ease,fill:'none'});animations.set(node,a);a.finished.catch(()=>{}).finally(()=>{if(animations.get(node)===a)animations.delete(node)});return a}catch{return null}}
export function enterPage(node,changed=false){if(changed&&node)visualMotion(node,[{transform:'translateY(2px)'},{transform:'none'}],motionTokens.page)}
export function nativePressFeedback(root=globalThis.document){
 if(!root||root.dataset?.nativePressBound)return;if(root.dataset)root.dataset.nativePressBound='1';let active=null;
 const reset=()=>{active?.classList.remove('native-pressed');active=null};
 root.addEventListener('pointerdown',e=>{reset();if(e.button!==0||!e.isPrimary)return;const b=e.target.closest?.('button:not([disabled]),[role=button]');if(!b||b.getAttribute('aria-disabled')==='true'||!motionAllowed())return;active=b;b.classList.add('native-pressed')},{passive:true});
 for(const n of ['pointerup','pointercancel','pointerleave','dragstart'])root.addEventListener(n,reset,{passive:true});
 root.addEventListener('pointermove',e=>{if(active&&!active.contains(e.target))reset()},{passive:true});
}
export function photoFlight(a,b){if(!a||!b||a.width<8||b.width<8||a.height<8||b.height<8)return null;return{x:Math.max(-500,Math.min(500,a.left+a.width/2-b.left-b.width/2)),y:Math.max(-500,Math.min(500,a.top+a.height/2-b.top-b.height/2)),s:Math.max(.25,Math.min(1,a.width/b.width,a.height/b.height))}}
export function animateProductDetail(opener,dialog){const from=opener?.querySelector('img'),to=dialog?.querySelector('.product-display-stage img');if(!from||!to||!motionAllowed())return;const a=from.getBoundingClientRect(),p=photoFlight(a,to.getBoundingClientRect());if(!p||a.bottom<0||a.top>innerHeight)return;visualMotion(to,[{transform:'translate('+p.x+'px,'+p.y+'px) scale('+p.s+')',opacity:.45},{transform:'none',opacity:1}],motionTokens.photo);dialog.addEventListener('close',()=>{if(!from.isConnected)return;const r=from.getBoundingClientRect();if(r.bottom>=0&&r.top<=innerHeight)visualMotion(from,[{opacity:.6},{opacity:1}],motionTokens.selection)},{once:true})}
// V603: selecting the current navigation tab returns the page, not nested lists, to its top.
export function returnToPageTop({doc=globalThis.document,win=globalThis.window,smooth=motionAllowed()}={}){
 const behavior=smooth?'smooth':'instant',main=doc?.getElementById?.('mainContent');
 const options={top:0,behavior};
 // The app normally scrolls the document. Also support a constrained main
 // scroll container on larger screens, without resetting horizontal rails.
 if(main&&main.scrollTop>0&&main!==doc.scrollingElement){
  if(typeof main.scrollTo==='function')main.scrollTo(options);else main.scrollTop=0;
 }
 if(typeof win?.scrollTo==='function')win.scrollTo({...options,left:0});
 else if(doc?.scrollingElement)doc.scrollingElement.scrollTop=0;
}
export function createScrollMemory(limit=30){const entries=new Map();return{remember(key,top){if(!key||!Number.isFinite(top))return;entries.delete(key);entries.set(key,Math.max(0,top));while(entries.size>limit)entries.delete(entries.keys().next().value)},get:key=>entries.get(key)||0,clear:()=>entries.clear()}}
export function initAppearance(){try{localStorage.removeItem('j27-theme')}catch{}applyAppearance()}

// Native transition for intentional navigation only. All updates still run without browser support.
let navigationSerial=0,activeTransition=null;
export function navigateWithMotion(update){++navigationSerial;activeTransition?.skipTransition?.();update();return false}


let visualInstalled=false;
export function installVisualFeedback(doc=globalThis.document){if(!doc||visualInstalled)return;visualInstalled=true;doc.addEventListener('load',e=>{const img=e.target;if(!img?.matches?.('img[data-catalog-photo],img.public-photo')||!motionAllowed()||img.dataset.j330Seen)return;img.dataset.j330Seen='1';visualMotion(img,[{opacity:.65},{opacity:1}],140);},true);}
export function focusWithinDialog(container,{enabled=()=>true}={}){if(!container)return;container.addEventListener('keydown',e=>{if(e.key!=='Tab'||!enabled())return;const list=[...container.querySelectorAll('button:not([disabled]),input:not([disabled]):not([type=hidden]),select:not([disabled]),textarea:not([disabled]),a[href],summary,[tabindex="0"]')].filter(el=>el.tabIndex>=0&&el.getClientRects().length&&!el.closest('[hidden],[inert]')&&getComputedStyle(el).visibility!=='hidden');if(!list.length)return;const first=list[0],last=list[list.length-1],active=container.ownerDocument.activeElement;if(e.shiftKey&&(active===first||!container.contains(active))){e.preventDefault();last.focus()}else if(!e.shiftKey&&(active===last||!container.contains(active))){e.preventDefault();first.focus()}});}

export function currentAppBuild(doc=globalThis.document){const value=doc?.querySelector('meta[name="app-build"]')?.content;return /^\d+$/.test(value||'')?value:null}
export function currentAppVersion(doc=globalThis.document){const build=currentAppBuild(doc);return build?'V'+build:'Version unavailable'}
export function compareAppBuild(local,remote){if(!/^\d+$/.test(local||'')||!/^\d+$/.test(remote||''))return 'unknown';const a=Number(local),b=Number(remote);if(!Number.isSafeInteger(a)||!Number.isSafeInteger(b))return 'unknown';return b>a?'update':b<a?'older':'current'}
export function bindReleaseUpdate(){
 const b=document.getElementById('j331CheckUpdate'),out=document.getElementById('j331UpdateStatus');if(!b||!out)return;
 const check=async()=>{if(!navigator.onLine){out.textContent='Offline · reconnect to check updates.';return}
  b.disabled=true;out.textContent='Checking…';
  try{
   const local=currentAppBuild();if(!local)throw Error('Local version unavailable');
   const r=await fetch('/index.html?release-check='+encodeURIComponent(local)+'&t='+Date.now(),{cache:'no-store',signal:AbortSignal.timeout(8000)});
   if(!r.ok)throw Error('Version unavailable');const markup=await r.text(),remote=new DOMParser().parseFromString(markup,'text/html').querySelector('meta[name="app-build"]')?.content;
   const status=compareAppBuild(local,remote);if(status==='unknown')throw Error('Version unavailable');
   if(status==='current'){out.textContent='Latest version loaded · V'+local;return}
   const rollback=status==='older';
   out.textContent=(rollback?'Server rollback available · V':'Update available · V')+remote+'. Save any unfinished work before switching.';
   if(b.isConnected){b.textContent=rollback?'Restore V'+remote:'Install V'+remote;b.onclick=()=>location.assign('/release-recovery.html?build='+encodeURIComponent(remote))}
  }catch{out.textContent='Update check unavailable. Current build: '+currentAppVersion()}
  finally{b.disabled=false}
 };b.onclick=check;
}


// Product depth effects are presentation-only. One bounded reveal per visible
// product per gallery mount. No continuously running frames, no sensor access.
export function galleryTilt(x,y,w,h){if(!w||!h)return {rx:0,ry:0};const clamp=v=>Math.max(-1,Math.min(1,v));return{rx:-clamp((y/h-.5)*2)*7,ry:clamp((x/w-.5)*2)*9}}
let galleryObserver=null,activeTilt=null,tiltFrame=0,tiltPoint=null,galleryInstalled=false;
const gallerySelector='.j332-gallery .j332-depth';
function resetGalleryTilt(){if(tiltFrame)cancelAnimationFrame(tiltFrame);tiltFrame=0;if(activeTilt){activeTilt.style.removeProperty('--j332-rx');activeTilt.style.removeProperty('--j332-ry');activeTilt.classList.remove('j332-tilting')}activeTilt=null;tiltPoint=null}
export function installGalleryMotion(){galleryInstalled=true}
export function observeGalleryMotion(){galleryObserver?.disconnect();resetGalleryTilt()}
// AURA Motion: one bounded dock accent; do not animate navigation geometry or intercept gestures.
const auraDockAnimations=new WeakMap();
export function motionDockFeedback(node,engine=globalThis.Motion){
 if(!node)return null;
 auraDockAnimations.get(node)?.cancel();
 animations.get(node)?.cancel();
 if(!node.isConnected||!motionAllowed()||globalThis.document?.hidden)return null;
 if(typeof engine?.animate!=='function')return visualMotion(node,[{transform:'scale(.87)',opacity:.72},{transform:'scale(1.035)',opacity:1,offset:.72},{transform:'scale(1)',opacity:1}],motionTokens.selection);
 const style=node.style,prior=style.getPropertyValue('scale'),priority=style.getPropertyPriority('scale');
 let last='',done=false,control;
 const release=()=>{if(done)return;done=true;if(style.getPropertyValue('scale')===last&&last){if(prior)style.setProperty('scale',prior,priority);else style.removeProperty('scale')}if(auraDockAnimations.get(node)===state)auraDockAnimations.delete(node)};
 const state={cancel(){release();try{control?.stop()}catch{}}};
 auraDockAnimations.set(node,state);
 try{
  control=engine.animate(0,1,{duration:auraMotionDuration(160,node)/1000,ease:[.2,.8,.2,1],onUpdate(progress){
   if(done)return;
   if(!node.isConnected||!motionAllowed()||globalThis.document?.hidden){state.cancel();return}
   const t=Math.max(0,Math.min(1,Number(progress)||0));
   const scale=t<.72?.90+.135*t/.72:1.035-.035*(t-.72)/.28;
   last=String(Math.round(scale*1000)/1000);style.setProperty('scale',last);
  },onComplete:release});
  if(done)control?.stop?.();
  return state;
 }catch{state.cancel();return visualMotion(node,[{transform:'scale(.87)'},{transform:'none'}],motionTokens.selection)}
}

let dockPrevious=null,dockResize=null;
export function bindSpatialDock(doc=globalThis.document){const dock=doc?.querySelector('.bottom-nav'),selected=dock?.querySelector('.quick-nav-item.selected');if(!dock)return;const items=[...dock.querySelectorAll('.quick-nav-item')],index=items.indexOf(selected),scope=dock.closest('[data-workspace]')?.dataset.workspace+'|'+items.map(x=>x.dataset.page).join(',');const prev=dockPrevious;dockPrevious={index,scope};if(index<0||!prev||prev.scope!==scope||prev.index===index)return;motionDockFeedback(selected.querySelector('.quick-nav-icon'))}
export function bindPhotoSwipe(panel){const stage=panel?.querySelector('.product-display-stage'),buttons=[...(panel?.querySelectorAll('[data-productphoto]')||[])];if(!stage||buttons.length<2||stage.dataset.j360SwipeBound)return;stage.dataset.j360SwipeBound='1';let start=null;stage.addEventListener('touchstart',e=>{if(e.touches.length===1)start={x:e.touches[0].clientX,y:e.touches[0].clientY}},{passive:true});stage.addEventListener('touchend',e=>{if(!start||!e.changedTouches.length)return;const t=e.changedTouches[0],dx=t.clientX-start.x,dy=t.clientY-start.y;start=null;if(Math.abs(dx)<50||Math.abs(dx)<Math.abs(dy)*1.6)return;const i=Math.max(0,buttons.findIndex(b=>b.classList.contains('active'))),next=i+(dx<0?1:-1);if(buttons[next])buttons[next].click()},{passive:true});stage.addEventListener('touchcancel',()=>{start=null},{passive:true})}
export function animateSpatialEntry(opener,target){if(!opener||!target||!motionAllowed()||typeof target.animate!=='function')return;const from=opener.querySelector('img');if(!from)return;requestAnimationFrame(()=>{if(!target.isConnected)return;const a=from.getBoundingClientRect(),b=target.getBoundingClientRect();if(!a.width||!b.width)return;const s=Math.max(.45,Math.min(1,a.width/b.width));target.animate([{transform:'scale('+s+') translateY(8px)',opacity:.65},{transform:'none',opacity:1}],{duration:250,easing:'cubic-bezier(.2,.75,.25,1)'})})}
let prefetchObserver=null;
export function primeNearbyPhotos(doc=globalThis.document){prefetchObserver?.disconnect();if(!doc||!navigator.onLine||navigator.connection?.saveData||/2g/.test(navigator.connection?.effectiveType||'')||typeof IntersectionObserver!=='function')return;let budget=4;const imgs=[...doc.querySelectorAll('.j332-gallery img[loading="lazy"]')];prefetchObserver=new IntersectionObserver((entries,observer)=>{for(const e of entries){if(!e.isIntersecting)continue;observer.unobserve(e.target);if(budget<=0){observer.disconnect();break}if(!e.target.complete&&e.target.isConnected){e.target.loading='eager';budget--}}},{rootMargin:'180px 0px'});imgs.forEach(img=>prefetchObserver.observe(img))}

let generationInstalled=false;
export function installGenerationMotion(doc=globalThis.document){if(!doc?.body||generationInstalled)return;generationInstalled=true;doc.addEventListener('toggle',e=>{const d=e.target;if(!d?.matches?.('details.staff-estimate-expand,details.gc-receipt-extra,details.j330-public-group,details.j311-diagnostics')||!d.open)return;for(const n of [...d.children].filter(n=>n.tagName!=='SUMMARY'&&!n.hidden).slice(0,4))visualMotion(n,[{opacity:.5,transform:'translateY(-3px)'},{opacity:1,transform:'none'}],motionTokens.selection)},true);if(typeof MutationObserver==='function'){const seen=new WeakSet();const scan=node=>{if(node?.nodeType!==1)return;for(const d of [node,...node.querySelectorAll('dialog,.modalcover')]){if(!d.matches('dialog[open],.modalcover')||seen.has(d)||d.closest('.j410-scanner,.scan-cover'))continue;seen.add(d);if(d.matches('.j410-product-detail'))continue;visualMotion(d.matches('.modalcover')?d.firstElementChild:d,[{opacity:.65,transform:'translateY(8px)'},{opacity:1,transform:'none'}],motionTokens.sheet)}};new MutationObserver(records=>{for(const r of records){if(r.type==='attributes')scan(r.target);else for(const n of r.addedNodes)scan(n)}}).observe(doc.body,{childList:true,subtree:true,attributes:true,attributeFilter:['open']})}}
export function animateOverview(doc=globalThis.document,changed=false){if(!changed||!motionAllowed())return;for(const n of [...(doc?.querySelectorAll('.j458-overview .ops-kpi>strong,.j311-finance-hero>strong,.smart-kpis b')||[])].slice(0,8))visualMotion(n,[{transform:'translateY(2px)'},{transform:'none'}],140)}
