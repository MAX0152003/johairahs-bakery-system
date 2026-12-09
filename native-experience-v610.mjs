// Native App Experience and System Refinement Upgrade — V604–V610.
export function createNativeHistory(history,nonce){
 let scope='',page='';
 const entry=(s,p)=>({jhbNative:nonce,scope:s,page:p});
 const write=(method,value)=>{try{history[method](value,'');}catch{/* Restricted browser history must not block the UI. */}};
 const matches=(s,p)=>history.state?.jhbNative===nonce&&history.state.scope===s&&history.state.page===p;
 return {
  sync(s,p){if(!s){scope='';page='';return;}if(s!==scope){write('replaceState',entry(s,p));scope=s;page=p;return;}if(p!==page){if(!matches(s,p))write('pushState',entry(s,p));page=p;}else if(!matches(s,p))write('replaceState',entry(s,p));},
  accepts(e,s,allowed){return Boolean(s&&e?.jhbNative===nonce&&e.scope===s&&allowed(e.page));},
  restore(s,p){if(s&&!matches(s,p))write('pushState',entry(s,p));scope=s;page=p;},
  clear(){scope='';page='';}
 };
}
const filterKeys={products:['search','ownerCatalogCategory','ownerCatalogArchivedOnly','ownerCatalogVisible'],catalog:['staffCatalogSearch','staffCatalogCategory','staffCatalogVisible'],lookup:['search'],checkout:['search'],discoveries:['discoveryFilter'],pricing:['search'],inventory:['search'],suppliers:['search'],compare:['search'],sales:['search'],transactions:['search']};
export function createTabMemory(){
 const rows=new Map();
 return {save(scope,page,state){if(!scope)return;const value={};for(const k of filterKeys[page]||[]){const v=state[k];if(['string','boolean','number'].includes(typeof v))value[k]=typeof v==='string'?v.slice(0,180):v;}rows.set(scope+'|'+page,value);if(rows.size>60)rows.delete(rows.keys().next().value);},restore(scope,page,state){Object.assign(state,rows.get(scope+'|'+page)||{});},clear(){rows.clear();}};
}
export function verticalGesture(a,b,{distance=80,ratio=1.8,age=1000}={}){
 if(!a||!b)return false;const dx=b.x-a.x,dy=b.y-a.y;return b.t-a.t<=age&&dy>=distance&&dy>=Math.abs(dx)*ratio;
}
export function keyboardRaised({height,viewport,offset=0,editing}){
 return Boolean(editing&&Number.isFinite(height)&&Number.isFinite(viewport)&&height-viewport-Math.max(0,offset)>Math.max(120,height*.18));
}
export function nativeHaptic(kind,nav=globalThis.navigator){
 try{if(!nav?.vibrate)return false;return nav.vibrate(kind==='scan'?35:kind==='success'?20:10)===true;}catch{return false;}
}
const interactive='button,a,input,textarea,select,[contenteditable],canvas,video,.category-chip-list,.jhb-owner-chips,.table-wrap,.product-angles,[data-native-dismiss]';
const point=t=>({x:t.clientX,y:t.clientY,t:Date.now()});
export function bindNativePullRefresh(root,{allowed,refresh,win=globalThis.window,doc=globalThis.document}){
 if(!root||root.dataset.nativePullBound)return;root.dataset.nativePullBound='1';let start=null,active=false,pending=false;
 const indicator=doc.createElement('div');indicator.className='native-pull-status';indicator.setAttribute('role','status');indicator.hidden=true;root.prepend(indicator);
 const atTop=()=>win.scrollY<=2&&(doc.getElementById('mainContent')?.scrollTop||0)<=2;
 const reset=()=>{start=null;active=false;if(!pending)indicator.hidden=true;};
 root.addEventListener('touchstart',e=>{reset();if(pending||e.touches.length!==1||!allowed()||!atTop()||e.target.closest(interactive)||!e.target.closest('#mainContent'))return;start=point(e.touches[0]);},{passive:true});
 root.addEventListener('touchmove',e=>{if(!start)return;if(e.touches.length!==1||!allowed()||!atTop()){reset();return;}const p=point(e.touches[0]),dx=p.x-start.x,dy=p.y-start.y;if(dy<-8||Math.abs(dx)>Math.max(18,dy/1.8)){reset();return;}if(dy>22){active=true;if(e.cancelable)e.preventDefault();indicator.hidden=false;indicator.textContent=dy>=85?'Release to refresh':'Pull to refresh';}},{passive:false});
 root.addEventListener('touchcancel',reset,{passive:true});
 root.addEventListener('touchend',e=>{const should=active&&e.changedTouches.length===1&&verticalGesture(start,point(e.changedTouches[0]),{distance:85,age:2000})&&allowed();reset();if(!should||pending)return;pending=true;indicator.hidden=false;indicator.textContent='Refreshing…';Promise.resolve().then(refresh).catch(()=>{}).finally(()=>{pending=false;indicator.hidden=true;});},{passive:true});
}
export function bindNativePreviewDismiss(dialog,{doc=globalThis.document,motion=()=>true}={}){
 if(!dialog||dialog.dataset.nativeDismissBound)return;dialog.dataset.nativeDismissBound='1';const grip=doc.createElement('div');grip.className='native-preview-grip';grip.dataset.nativeDismiss='1';grip.setAttribute('aria-hidden','true');dialog.prepend(grip);let start=null,id=null;
 const reset=()=>{start=null;id=null;dialog.style.removeProperty('translate');};
 grip.addEventListener('pointerdown',e=>{if(!e.isPrimary||e.pointerType!=='touch')return;start=point(e);id=e.pointerId;try{grip.setPointerCapture(id);}catch{}});
 grip.addEventListener('pointermove',e=>{if(!start||e.pointerId!==id)return;const p=point(e),dy=p.y-start.y;if(Math.abs(p.x-start.x)>Math.max(20,dy/1.8)){reset();return;}if(dy>0&&motion())dialog.style.translate='0 '+Math.min(180,dy*.75)+'px';});
 grip.addEventListener('pointerup',e=>{const close=e.pointerId===id&&verticalGesture(start,point(e));reset();if(close&&dialog.open)dialog.close();});
 for(const name of ['pointercancel','lostpointercapture'])grip.addEventListener(name,reset);
 dialog.addEventListener('close',reset,{once:true});
}
let keyboardBound=false;
export function installNativeKeyboard({doc=globalThis.document,win=globalThis.window}={}){
 if(keyboardBound||!doc||!win)return;keyboardBound=true;const vv=win.visualViewport;let baseline=win.innerHeight;
 const update=()=>{const field=doc.activeElement,editing=Boolean(field?.matches('input:not([type=checkbox]):not([type=radio]):not([type=button]):not([type=file]):not([type=range]),textarea,[contenteditable=true]'));if(!editing)baseline=Math.max(win.innerHeight,vv?.height||0);const raised=keyboardRaised({height:baseline,viewport:vv?.height||win.innerHeight,offset:0,editing});doc.documentElement.toggleAttribute('data-native-keyboard',raised);};
 for(const name of ['resize','orientationchange'])win.addEventListener(name,()=>{if(name==='orientationchange')baseline=win.innerHeight;update()},{passive:true});
 vv?.addEventListener('resize',update,{passive:true});vv?.addEventListener('scroll',update,{passive:true});doc.addEventListener('focusin',update);doc.addEventListener('focusout',()=>win.requestAnimationFrame(update));update();
}

/* V618–V623: scoped, bounded session helpers. Never store payment values, tokens or photos. */
const draftFields623={product:['name','sku','barcode','brand','category','price','pack_size','description','unit','aliases','image_url'],receipt:['supplier_id','purchased_on','invoice_no']};
export function createNativeDrafts(storage){
 const key=(scope,kind)=>'jhb-native-draft-v623:'+scope+':'+kind;
 const clean=(kind,input)=>Object.fromEntries((draftFields623[kind]||[]).filter(k=>typeof input?.[k]==='string').map(k=>[k,input[k].slice(0,1000)]));
 return {save(scope,kind,value){if(!scope||!draftFields623[kind])return false;try{storage.setItem(key(scope,kind),JSON.stringify({at:Date.now(),fields:clean(kind,value)}));return true;}catch{return false;}},read(scope,kind){if(!scope||!draftFields623[kind])return null;try{const r=JSON.parse(storage.getItem(key(scope,kind))||'null');if(!r||!Number.isFinite(r.at)||r.at>Date.now()+1000||Date.now()-r.at>86400000)return null;return clean(kind,r.fields);}catch{return null;}},clear(scope,kind){if(scope&&draftFields623[kind])try{storage.removeItem(key(scope,kind));}catch{}},clearScope(scope){for(const kind of Object.keys(draftFields623))this.clear(scope,kind);}};
}
export function updatedReceived623(value,previousTotal,nextTotal){return value!==''&&Number.isFinite(Number(value))&&Math.abs(Number(value)-previousTotal)<.005?Number(nextTotal).toFixed(2):String(value);}
export function readyPhotoRows623(rows,products){
 const byId=new Map((products||[]).map(p=>[p.id,p]));
 return (rows||[]).filter(r=>{const p=byId.get(r.product_id);return r.status==='ready'&&p&&p.active!==false&&!p.merged_into&&!p.image_url_locked&&p.image_url===r.source&&String(p.photo_revision||'')===String(r.revision||'')&&/^[a-f0-9-]{36}\/[a-f0-9-]{36}\/processed-[a-f0-9]{64}\.png$/i.test(r.storage_path||'')&&r.storage_path.split('/')[1]===p.id;}).slice(0,2000).map(r=>({product_id:r.product_id,source:r.source,revision:r.revision||null,status:'ready',storage_path:r.storage_path}));
}
export function idleWarm623({current,work,win=globalThis.window}){
 const run=()=>{if(current())void Promise.resolve().then(work).catch(()=>{});};
 if(typeof win?.requestIdleCallback==='function')win.requestIdleCallback(run,{timeout:1800});else win?.setTimeout(run,500);
}
