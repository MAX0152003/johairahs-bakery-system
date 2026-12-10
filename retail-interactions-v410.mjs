export function horizontalIntent(a,b){if(!a||!b)return 0;const x=b.x-a.x,y=b.y-a.y;return Math.abs(x)>=56&&Math.abs(x)>=Math.abs(y)*1.6?Math.sign(x):0}
export function adjacentProduct(ids,id,d){const i=ids.indexOf(id);return i>=0?ids[i+d]??null:null}
export function bindSwipe(el,fn,allow=()=>true){if(!el)return;let a;el.addEventListener('touchstart',e=>{a=e.touches.length===1&&allow(e)?{x:e.touches[0].clientX,y:e.touches[0].clientY,t:Date.now()}:null},{passive:true});el.addEventListener('touchcancel',()=>a=null,{passive:true});el.addEventListener('touchend',e=>{const start=a;a=null;if(!start||Date.now()-start.t>850||e.changedTouches.length!==1)return;const p=e.changedTouches[0],d=horizontalIntent(start,{x:p.clientX,y:p.clientY});if(d)fn(d,start)},{passive:true})}
// V631–V635: one gesture owner; no browser-history or finger-driven page transforms.
export function sidebarIntent650(start,end,{edge=44,distance=65,ratio=1.6}={}){
 if(!start||!end||(!start.open&&start.x>edge))return 0;
 const dx=end.x-start.x,dy=end.y-start.y;
 if(Math.abs(dx)<distance||Math.abs(dx)<=Math.abs(dy)*ratio)return 0;
 return start.open&&dx<0?-1:!start.open&&dx>0?1:0;
}
export function bindEdgeNavigation(el,{open,allowed,set}){
 if(!el||el.dataset.sidebarGesture650)return;
 el.dataset.sidebarGesture650='1';let start=null;
 const blocked='input,textarea,select,a,button,[contenteditable],.category-chip-list,[data-rack864],.jhb-owner-chips,.scene-categories780,.scene-index-rail780,.spotlight-toolbar800,[data-immersive-stage750],.j363-chunk,[data-scene-shelf840],.basket-shelf840,.product-angles,canvas,video,.table-wrap,[data-native-dismiss]';
 const point=t=>({x:t.clientX,y:t.clientY,id:t.identifier});
 const reset=()=>{start=null};
 el.addEventListener('touchstart',e=>{reset();if(e.touches.length!==1||!allowed())return;const target=e.target;const opened=open();if(target.closest?.(blocked)&&!(opened&&target.closest?.('#closeMenuScrim')))return;const p=point(e.touches[0]);if(opened||p.x<=44)start={...p,open:opened};},{passive:true});
 el.addEventListener('touchmove',e=>{if(!start)return;if(!allowed()||e.touches.length!==1||start.open!==open()){reset();return;}const p=point(e.touches[0]),dx=p.x-start.x,dy=p.y-start.y;if(p.id!==start.id||Math.abs(dy)>12&&Math.abs(dy)>Math.abs(dx)){reset();return;}if(sidebarIntent650(start,p,{distance:12})&&e.cancelable)e.preventDefault();},{passive:false});
 el.addEventListener('touchend',e=>{const a=start;reset();if(!a||!allowed()||a.open!==open()||e.changedTouches.length!==1||e.touches.length)return;const p=point(e.changedTouches[0]);if(p.id!==a.id)return;const d=sidebarIntent650(a,p);if(d)set(d===1);},{passive:true});
 el.addEventListener('touchcancel',reset,{passive:true});
}
export function bindSearchClear650(doc){
 for(const button of doc.querySelectorAll('[data-clear-search650]')){
  const input=doc.getElementById(button.dataset.clearSearch650);if(!input||button.dataset.bound650)continue;button.dataset.bound650='1';
  const sync=()=>{button.hidden=!input.value;};sync();input.addEventListener('input',sync);
  button.addEventListener('click',()=>{input.value='';input.dispatchEvent(new Event('input',{bubbles:true}));input.focus({preventScroll:true});});
 }
}
// V878: shared zoom controller, usable by touch, mouse, keyboard and visible controls.
export function photoPose878(scale,x,y,width,height){const s=Math.max(1,Math.min(4,Number.isFinite(scale)?scale:1)),w=Math.max(0,Number(width)||0)*(s-1)/2,h=Math.max(0,Number(height)||0)*(s-1)/2;return {scale:s,x:Math.max(-w,Math.min(w,Number.isFinite(x)?x:0))||0,y:Math.max(-h,Math.min(h,Number.isFinite(y)?y:0))||0}}
export function bindPhotoZoom(viewer,img,{onChange=()=>{}}={}){let scale=1,x=0,y=0;const points=new Map(),dist=()=>{const [a,b]=points.values();return a&&b?Math.hypot(a.x-b.x,a.y-b.y):0},draw=()=>{const r=viewer.getBoundingClientRect(),p=photoPose878(scale,x,y,r.width,r.height);scale=p.scale;x=p.x;y=p.y;img.style.transform='translate('+x+'px,'+y+'px) scale('+scale+')';onChange(p)},zoom=n=>{scale=Math.max(1,Math.min(4,n));if(scale===1)x=y=0;draw()},pan=(dx,dy)=>{if(scale<=1)return;x+=dx;y+=dy;draw()};
 img.style.touchAction='none';img.draggable=false;img.tabIndex=0;img.setAttribute('aria-label',img.alt+' · pinch or use plus and minus to zoom; arrow keys pan');img.onpointerdown=e=>{if(e.pointerType==='mouse'&&e.button!==0)return;if(points.size>=2)return;points.set(e.pointerId,{x:e.clientX,y:e.clientY});try{img.setPointerCapture(e.pointerId)}catch{}};img.onpointermove=e=>{const a=points.get(e.pointerId);if(!a)return;const d=dist();points.set(e.pointerId,{x:e.clientX,y:e.clientY});if(points.size===2&&d>3)zoom(scale*dist()/d);else if(points.size===1&&scale>1)pan(e.clientX-a.x,e.clientY-a.y)};img.onpointerup=img.onpointercancel=img.onlostpointercapture=e=>points.delete(e.pointerId);img.ondblclick=()=>zoom(scale===1?2:1);img.onkeydown=e=>{if(['+','=','-','Home'].includes(e.key)){e.preventDefault();zoom(e.key==='Home'?1:scale*(e.key==='-'?1/1.2:1.2));return}const step={ArrowLeft:[24,0],ArrowRight:[-24,0],ArrowUp:[0,24],ArrowDown:[0,-24]}[e.key];if(step&&scale>1){e.preventDefault();pan(...step)}};
 draw();return {zoomIn:()=>zoom(scale*1.2),zoomOut:()=>zoom(scale/1.2),reset:()=>zoom(1),pan,getScale:()=>scale};
}
export function filterReceiptLog(rows,q='',mode='all'){q=String(q).trim().toLowerCase();return rows.filter(r=>(!q||String(r.search||'').toLowerCase().includes(q))&&(mode==='all'||(mode==='verified'?r.verified===true:r.status===mode)))}
export function bindReceiptLogFilters(root){const input=root.querySelector('#gc410HistoryQuery'),select=root.querySelector('#gc410HistoryFilter'),count=root.querySelector('#gc410HistoryCount'),list=root.querySelector('#gcReceiptLog');if(!input||!select||!count||!list)return;const apply=()=>{const rows=[...list.querySelectorAll('[data-gc410-status]')].map(el=>({el,status:el.dataset.gc410Status,verified:el.dataset.gc410Verified==='true',search:el.textContent})),match=new Set(filterReceiptLog(rows,input.value,select.value));for(const row of rows)row.el.hidden=!match.has(row);count.textContent=rows.length?match.size+' of '+rows.length:''};input.oninput=select.onchange=apply;const obs=new MutationObserver(apply);obs.observe(list,{childList:true,subtree:true});const clean=new MutationObserver(()=>{if(!root.isConnected){obs.disconnect();clean.disconnect()}});clean.observe(root.ownerDocument.body,{childList:true,subtree:true});apply()}

export function markRetailInvalid(field){if(!field?.validity||field.disabled||field.validity.valid)return false;field.dataset.retailInvalid='1';field.setAttribute('aria-invalid','true');return true}
export function markRequiredFields(form){let first=null;for(const field of form?.elements||[]){if(field.required&&markRetailInvalid(field)&&!first)first=field}return first}
export function bindRetailValidation(root){if(!root)return;root.addEventListener('invalid',e=>markRetailInvalid(e.target),true);const clear=e=>{const f=e.target;if(f?.dataset?.retailInvalid&&f.validity?.valid){delete f.dataset.retailInvalid;f.removeAttribute('aria-invalid')}};root.addEventListener('input',clear);root.addEventListener('change',clear)}
// Product cards open by a normal tap; never open a custom hold or context popup.
export function bindProductTouchCalloutGuard(root){
 if(!root||root.dataset.productCalloutGuard)return;
 root.dataset.productCalloutGuard='1';
 root.addEventListener('contextmenu',e=>{
  if(!e.target.closest?.('.j311-product-open[data-editproduct],.staff-product-tile[data-catalog-product]'))return;
  if(e.pointerType==='touch'||e.pointerType==='pen'||(!e.pointerType&&globalThis.matchMedia?.('(any-pointer: coarse)').matches))e.preventDefault();
 });
}
