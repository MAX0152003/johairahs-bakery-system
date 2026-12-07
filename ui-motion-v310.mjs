// Local UI only. No network, model, transaction or receipt data.
// Light-only interface; discard legacy theme preference. Motion remains independently configurable.
export function normalizeTheme(){return 'light'}
export function effectiveTheme(){return 'light'}
export function normalizeMotion(value){return value==='off'?'off':'system'}
function read(key,fallback){try{return localStorage.getItem(key)||fallback}catch{return fallback}}
function write(key,value){try{localStorage.setItem(key,value)}catch{}}
export function applyAppearance(root=globalThis.document?.documentElement){if(!root)return;delete root.dataset.j27Theme;root.dataset.j27Motion=normalizeMotion(read('j27-motion','system'));globalThis.document?.querySelector('meta[name="theme-color"]')?.setAttribute('content','#f7f7f8');return 'light'}
export function appearanceMarkup(){return '<section class="profile-security j27-appearance"><div><strong>Animations</strong></div><div class="jhb-layout-switch" role="group" aria-label="Animation preference"><button type="button" data-j27-motion="system">On</button><button type="button" data-j27-motion="off">Off</button></div></section>'}
export function bindAppearance(root=globalThis.document){if(!root)return;const motions=[...root.querySelectorAll('button[data-j27-motion]')];function update(){applyAppearance();motions.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.j27Motion===normalizeMotion(read('j27-motion','system')))))}motions.forEach(b=>b.onclick=()=>{write('j27-motion',normalizeMotion(b.dataset.j27Motion));update()});update()}
export function motionAllowed(){return read('j27-motion','system')!=='off'&&!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches}
export function enterPage(node,changed){if(!node||!changed||!motionAllowed())return;node.classList.add('j27-page-enter');node.addEventListener('animationend',()=>node.classList.remove('j27-page-enter'),{once:true})}
export function animateProductDetail(opener,dialog){if(!motionAllowed()||typeof dialog?.animate!=='function'||!opener?.isConnected)return;const from=opener.querySelector('img'),to=dialog.querySelector('.product-display-stage img');if(!from||!to)return;const a=from.getBoundingClientRect(),b=to.getBoundingClientRect();if(!a.width||!a.height||!b.width||!b.height)return;const scale=Math.max(.6,Math.min(1,a.width/b.width,a.height/b.height));if(typeof to.animate!=='function')return;to.animate([{transform:'scale('+scale+')',opacity:.65},{transform:'scale(1)',opacity:1}],{duration:200,easing:'cubic-bezier(.2,.75,.25,1)'})}
export function createScrollMemory(limit=30){const entries=new Map();return{remember(key,top){if(!key||!Number.isFinite(top))return;entries.delete(key);entries.set(key,Math.max(0,top));while(entries.size>limit)entries.delete(entries.keys().next().value)},get:key=>entries.get(key)||0,clear:()=>entries.clear()}}
export function initAppearance(){try{localStorage.removeItem('j27-theme')}catch{}applyAppearance()}

// Native transition for intentional navigation only. All updates still run without browser support.
let navigationSerial=0,activeTransition=null;
export function navigateWithMotion(update,doc=globalThis.document){const serial=++navigationSerial;activeTransition?.skipTransition?.();if(!motionAllowed()||!doc?.startViewTransition||doc.hidden||doc.querySelector('dialog[open],.modalcover')){update();return false}try{const t=doc.startViewTransition(()=>{if(serial===navigationSerial)update()});activeTransition=t;t.finished.catch(()=>{}).finally(()=>{if(activeTransition===t)activeTransition=null});t.updateCallbackDone.catch(()=>{});t.ready.catch(()=>{});return true}catch{update();return false}}

let visualInstalled=false;
export function installVisualFeedback(doc=globalThis.document){if(!doc||visualInstalled)return;visualInstalled=true;doc.addEventListener('load',e=>{const img=e.target;if(!img?.matches?.('img[data-catalog-photo],img.public-photo')||!motionAllowed()||img.dataset.j330Seen)return;img.dataset.j330Seen='1';if(typeof img.animate==='function')img.animate([{opacity:.65},{opacity:1}],{duration:140,easing:'ease-out'});},true);}
export function focusWithinDialog(container){if(!container)return;container.addEventListener('keydown',e=>{if(e.key!=='Tab')return;const list=[...container.querySelectorAll('button:not([disabled]),input:not([disabled]):not([type=hidden]),select:not([disabled]),textarea:not([disabled]),a[href],summary,[tabindex="0"]')].filter(el=>el.getClientRects().length&&!el.closest('[hidden]'));if(!list.length)return;const first=list[0],last=list[list.length-1],active=container.ownerDocument.activeElement;if(e.shiftKey&&(active===first||!container.contains(active))){e.preventDefault();last.focus()}else if(!e.shiftKey&&(active===last||!container.contains(active))){e.preventDefault();first.focus()}});}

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
   if(status==='older'){out.textContent='Server is serving an older build (V'+remote+').';return}
   if(status==='current'){out.textContent='Latest version loaded · V'+local;return}
   out.textContent='Update available · V'+remote;
   const reg=await navigator.serviceWorker?.getRegistration();if(reg)await reg.update();
   if(b.isConnected){b.textContent='Reload app';b.onclick=()=>location.reload()}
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
export function installGalleryMotion(doc=globalThis.document){if(!doc||galleryInstalled)return;galleryInstalled=true;
 doc.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'||!motionAllowed()||!globalThis.matchMedia?.('(hover:hover) and (pointer:fine)')?.matches){if(activeTilt)resetGalleryTilt();return}const tile=e.target.closest?.('.j332-gallery .j311-product-open,.j332-gallery .staff-product-tile'),visual=tile?.querySelector('.j332-depth');if(!visual){if(activeTilt)resetGalleryTilt();return}if(activeTilt!==visual){resetGalleryTilt();activeTilt=visual;visual.classList.add('j332-tilting')}tiltPoint={x:e.clientX,y:e.clientY};if(!tiltFrame)tiltFrame=requestAnimationFrame(()=>{tiltFrame=0;if(!activeTilt?.isConnected||!tiltPoint){resetGalleryTilt();return}const r=activeTilt.parentElement.getBoundingClientRect(),t=galleryTilt(tiltPoint.x-r.left,tiltPoint.y-r.top,r.width,r.height);activeTilt.style.setProperty('--j332-rx',t.rx+'deg');activeTilt.style.setProperty('--j332-ry',t.ry+'deg')})},{passive:true});
 doc.addEventListener('pointerout',e=>{if(activeTilt&&!activeTilt.parentElement?.contains(e.relatedTarget))resetGalleryTilt()},{passive:true});doc.addEventListener('visibilitychange',()=>{if(doc.hidden)resetGalleryTilt()});doc.addEventListener('pointerdown',()=>{if(activeTilt)resetGalleryTilt()},{passive:true});
}
export function observeGalleryMotion(doc=globalThis.document){if(!doc)return;galleryObserver?.disconnect();resetGalleryTilt();if(!motionAllowed()||typeof IntersectionObserver!=='function')return;const visuals=[...doc.querySelectorAll(gallerySelector)].filter(v=>!v.dataset.j332Shown);if(!visuals.length)return;
 galleryObserver=new IntersectionObserver((entries,observer)=>{let delay=0;for(const e of entries){if(!e.isIntersecting)continue;const el=e.target;observer.unobserve(el);el.dataset.j332Shown='1';if(delay>=144||!motionAllowed()||!el.isConnected)continue;const img=el.querySelector('img');if(!img?.complete||!img.naturalWidth||typeof el.animate!=='function')continue;el.animate([{opacity:.65,transform:'translateY(8px) scale(.94)'},{opacity:1,transform:'translateY(0) scale(1)'}],{duration:240,delay,easing:'cubic-bezier(.2,.75,.25,1)'});delay+=24;}},{threshold:.25});
 visuals.forEach(v=>galleryObserver.observe(v));
}

let dockPrevious=null,dockResize=null;
export function bindSpatialDock(doc=globalThis.document){dockResize?.disconnect();const dock=doc?.querySelector('.bottom-nav'),selected=dock?.querySelector('.quick-nav-item.selected');if(!dock||!selected)return;dock.querySelector('.j360-dock-pill')?.remove();const items=[...dock.querySelectorAll('.quick-nav-item')],index=items.indexOf(selected),scope=dock.closest('[data-workspace]')?.dataset.workspace+'|'+items.map(x=>x.dataset.page||'menu').join(',');let prev=dockPrevious;dockPrevious={index,scope};const pill=doc.createElement('span');pill.className='j360-dock-pill';pill.setAttribute('aria-hidden','true');dock.prepend(pill);const position=()=>{if(!dock.isConnected)return;const r=dock.getBoundingClientRect(),i=selected.querySelector('.quick-nav-icon')?.getBoundingClientRect();if(!i||!i.width)return;const left=i.left-r.left+i.width/2-25;Object.assign(pill.style,{left:left+'px',top:(i.top-r.top+i.height/2-15)+'px',opacity:'1'});if(prev?.scope===scope&&prev.index!==index&&motionAllowed()&&typeof pill.animate==='function'){const old=items[prev.index]?.querySelector('.quick-nav-icon')?.getBoundingClientRect();if(old)pill.animate([{transform:'translateX('+(old.left+old.width/2-i.left-i.width/2)+'px)'},{transform:'translateX(0)'}],{duration:200,easing:'cubic-bezier(.2,.75,.25,1)'})}prev=null};requestAnimationFrame(position);if(typeof ResizeObserver==='function'){dockResize=new ResizeObserver(()=>{if(!dock.isConnected){dockResize?.disconnect();return}position()});dockResize.observe(dock)}}
export function bindPhotoSwipe(panel){const stage=panel?.querySelector('.product-display-stage'),buttons=[...(panel?.querySelectorAll('[data-productphoto]')||[])];if(!stage||buttons.length<2||stage.dataset.j360SwipeBound)return;stage.dataset.j360SwipeBound='1';let start=null;stage.addEventListener('touchstart',e=>{if(e.touches.length===1)start={x:e.touches[0].clientX,y:e.touches[0].clientY}},{passive:true});stage.addEventListener('touchend',e=>{if(!start||!e.changedTouches.length)return;const t=e.changedTouches[0],dx=t.clientX-start.x,dy=t.clientY-start.y;start=null;if(Math.abs(dx)<50||Math.abs(dx)<Math.abs(dy)*1.6)return;const i=Math.max(0,buttons.findIndex(b=>b.classList.contains('active'))),next=i+(dx<0?1:-1);if(buttons[next])buttons[next].click()},{passive:true});stage.addEventListener('touchcancel',()=>{start=null},{passive:true})}
export function animateSpatialEntry(opener,target){if(!opener||!target||!motionAllowed()||typeof target.animate!=='function')return;const from=opener.querySelector('img');if(!from)return;requestAnimationFrame(()=>{if(!target.isConnected)return;const a=from.getBoundingClientRect(),b=target.getBoundingClientRect();if(!a.width||!b.width)return;const s=Math.max(.45,Math.min(1,a.width/b.width));target.animate([{transform:'scale('+s+') translateY(8px)',opacity:.65},{transform:'none',opacity:1}],{duration:250,easing:'cubic-bezier(.2,.75,.25,1)'})})}
let prefetchObserver=null;
export function primeNearbyPhotos(doc=globalThis.document){prefetchObserver?.disconnect();if(!doc||!navigator.onLine||navigator.connection?.saveData||/2g/.test(navigator.connection?.effectiveType||'')||typeof IntersectionObserver!=='function')return;let budget=4;const imgs=[...doc.querySelectorAll('.j332-gallery img[loading="lazy"]')];prefetchObserver=new IntersectionObserver((entries,observer)=>{for(const e of entries){if(!e.isIntersecting)continue;observer.unobserve(e.target);if(budget<=0){observer.disconnect();break}if(!e.target.complete&&e.target.isConnected){e.target.loading='eager';budget--}}},{rootMargin:'180px 0px'});imgs.forEach(img=>prefetchObserver.observe(img))}
