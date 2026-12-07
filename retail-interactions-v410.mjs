export function horizontalIntent(a,b){if(!a||!b)return 0;const x=b.x-a.x,y=b.y-a.y;return Math.abs(x)>=56&&Math.abs(x)>=Math.abs(y)*1.6?Math.sign(x):0}
export function adjacentProduct(ids,id,d){const i=ids.indexOf(id);return i>=0?ids[i+d]??null:null}
export function bindSwipe(el,fn,allow=()=>true){if(!el)return;let a;el.addEventListener('touchstart',e=>{a=e.touches.length===1&&allow(e)?{x:e.touches[0].clientX,y:e.touches[0].clientY,t:Date.now()}:null},{passive:true});el.addEventListener('touchcancel',()=>a=null,{passive:true});el.addEventListener('touchend',e=>{const start=a;a=null;if(!start||Date.now()-start.t>850||e.changedTouches.length!==1)return;const p=e.changedTouches[0],d=horizontalIntent(start,{x:p.clientX,y:p.clientY});if(d)fn(d,start)},{passive:true})}
export function bindEdgeNavigation(el,{open,allowed,set}){
 const eligible=e=>allowed()&&!e.target.closest('input,textarea,select,button,a,[contenteditable],.category-chip-list,.jhb-owner-chips,.j363-chunk,.product-angles,canvas,video,.table-wrap');
 // Preserve the original swipe threshold and navigation action. During a
 // qualified horizontal gesture only, move the sidebar with the finger.
 let gesture=null,frame=0;
 const sidebar=()=>el?.querySelector('.sidebar');
 const clear=()=>{if(frame)cancelAnimationFrame(frame);frame=0;const side=sidebar();if(side){side.style.removeProperty('transform');side.style.removeProperty('transition');side.style.removeProperty('visibility')}gesture=null};
 const effects=()=>document.documentElement.dataset.j450Effects==='full'&&document.documentElement.dataset.j27Motion!=='off'&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
 el?.addEventListener('touchstart',e=>{clear();if(e.touches.length!==1||!eligible(e)||!effects())return;const p=e.touches[0],opened=open();if(!opened&&(p.clientX<10||p.clientX>44))return;gesture={x:p.clientX,y:p.clientY,opened,dx:0}}, {passive:true});
 el?.addEventListener('touchmove',e=>{if(!gesture||!allowed()||!effects()||e.touches.length!==1){clear();return}const p=e.touches[0],dx=p.clientX-gesture.x,dy=p.clientY-gesture.y;if(Math.abs(dy)>18&&Math.abs(dy)>Math.abs(dx)){clear();return}if(Math.abs(dx)<14||Math.abs(dx)<Math.abs(dy)*1.6)return;if((gesture.opened&&dx>0)||(!gesture.opened&&dx<0))return;gesture.dx=dx;if(!frame)frame=requestAnimationFrame(()=>{frame=0;const side=sidebar();if(!gesture||!side)return;const w=side.offsetWidth,offset=Math.max(-w,Math.min(0,(gesture.opened?0:-w)+gesture.dx));side.style.setProperty('visibility','visible','important');side.style.setProperty('transition','none','important');side.style.setProperty('transform','translateX('+offset+'px)','important')})},{passive:true});
 el?.addEventListener('touchcancel',clear,{passive:true});el?.addEventListener('touchend',clear,{passive:true});
 bindSwipe(el,(d,a)=>{if(!allowed())return;if(d===1&&!open()&&a.x>=10&&a.x<=44)set(true);else if(d===-1&&open())set(false)},eligible)
}
export function bindPhotoZoom(viewer,img){let scale=1,x=0,y=0;const points=new Map(),dist=()=>{const [a,b]=points.values();return a&&b?Math.hypot(a.x-b.x,a.y-b.y):0},draw=()=>{const r=viewer.getBoundingClientRect();x=Math.max(-r.width*(scale-1)/2,Math.min(r.width*(scale-1)/2,x));y=Math.max(-r.height*(scale-1)/2,Math.min(r.height*(scale-1)/2,y));img.style.transform='translate('+x+'px,'+y+'px) scale('+scale+')'},zoom=n=>{scale=Math.max(1,Math.min(4,n));if(scale===1)x=y=0;draw()};
 img.style.touchAction='none';img.draggable=false;img.tabIndex=0;img.setAttribute('aria-label',img.alt+' · pinch or use plus and minus to zoom');img.onpointerdown=e=>{if(e.pointerType==='mouse'&&e.button!==0)return;points.set(e.pointerId,{x:e.clientX,y:e.clientY});try{img.setPointerCapture(e.pointerId)}catch{}};img.onpointermove=e=>{const a=points.get(e.pointerId);if(!a)return;const d=dist();points.set(e.pointerId,{x:e.clientX,y:e.clientY});if(points.size===2&&d>3)zoom(scale*dist()/d);else if(points.size===1&&scale>1){x+=e.clientX-a.x;y+=e.clientY-a.y;draw()}};img.onpointerup=img.onpointercancel=img.onlostpointercapture=e=>points.delete(e.pointerId);img.ondblclick=()=>zoom(scale===1?2:1);img.onkeydown=e=>{if(!['+','=','-','Home'].includes(e.key))return;e.preventDefault();zoom(e.key==='Home'?1:scale*(e.key==='-'?1/1.2:1.2))}}
export function filterReceiptLog(rows,q='',mode='all'){q=String(q).trim().toLowerCase();return rows.filter(r=>(!q||String(r.search||'').toLowerCase().includes(q))&&(mode==='all'||(mode==='verified'?r.verified===true:r.status===mode)))}
export function bindReceiptLogFilters(root){const input=root.querySelector('#gc410HistoryQuery'),select=root.querySelector('#gc410HistoryFilter'),count=root.querySelector('#gc410HistoryCount'),list=root.querySelector('#gcReceiptLog');if(!input||!select||!count||!list)return;const apply=()=>{const rows=[...list.querySelectorAll('[data-gc410-status]')].map(el=>({el,status:el.dataset.gc410Status,verified:el.dataset.gc410Verified==='true',search:el.textContent})),match=new Set(filterReceiptLog(rows,input.value,select.value));for(const row of rows)row.el.hidden=!match.has(row);count.textContent=rows.length?match.size+' of '+rows.length:''};input.oninput=select.onchange=apply;const obs=new MutationObserver(apply);obs.observe(list,{childList:true,subtree:true});const clean=new MutationObserver(()=>{if(!root.isConnected){obs.disconnect();clean.disconnect()}});clean.observe(root.ownerDocument.body,{childList:true,subtree:true});apply()}

export function markRetailInvalid(field){if(!field?.validity||field.disabled||field.validity.valid)return false;field.dataset.retailInvalid='1';field.setAttribute('aria-invalid','true');return true}
export function markRequiredFields(form){let first=null;for(const field of form?.elements||[]){if(field.required&&markRetailInvalid(field)&&!first)first=field}return first}
export function bindRetailValidation(root){if(!root)return;root.addEventListener('invalid',e=>markRetailInvalid(e.target),true);const clear=e=>{const f=e.target;if(f?.dataset?.retailInvalid&&f.validity?.valid){delete f.dataset.retailInvalid;f.removeAttribute('aria-invalid')}};root.addEventListener('input',clear);root.addEventListener('change',clear)}
export function bindProductContext(root,{productBy,allowed}){
 if(!root)return;let hold=null,timer=0,suppress=null,until=0;
 const tileOf=e=>e.target.closest?.('.j311-product-open[data-editproduct],.staff-product-tile[data-catalog-product]');
 const cancel=()=>{clearTimeout(timer);timer=0;hold=null};
 function show(tile){
  if(!root.isConnected||!tile.isConnected||!allowed()||document.querySelector('dialog[open],.modalcover'))return;
  const product=productBy(tile.dataset.editproduct||tile.dataset.catalogProduct);if(!product||product.active===false||product.merged_into)return;
  suppress=tile;until=Date.now()+1200;const d=document.createElement('dialog');d.className='j410-product-context';d.setAttribute('aria-label','Product actions');
  const title=document.createElement('h2');title.textContent=product.name;const status=document.createElement('p');status.setAttribute('role','status');
  const button=(label,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=fn;return b};
  const copy=async value=>{try{await navigator.clipboard.writeText(String(value));status.textContent='Copied'}catch{status.textContent='Clipboard unavailable on this device.'}};
  d.append(title,button('Open product',()=>{suppress=null;d.close();if(tile.isConnected)tile.click()}),button('Copy product name',()=>copy(product.name)));if(product.barcode)d.append(button('Copy barcode',()=>copy(product.barcode)));d.append(status,button('Close',()=>d.close()));
  document.body.append(d);d.addEventListener('close',()=>{d.remove();if(tile.isConnected&&!document.querySelector('dialog[open],.modalcover'))tile.focus({preventScroll:true})},{once:true});d.showModal();
 }
 root.addEventListener('contextmenu',e=>{const tile=tileOf(e);if(!tile||!allowed())return;e.preventDefault();cancel();show(tile)});
 root.addEventListener('pointerdown',e=>{cancel();const tile=tileOf(e);if(!tile||!['touch','pen'].includes(e.pointerType)||!e.isPrimary||!allowed())return;hold={tile,x:e.clientX,y:e.clientY,id:e.pointerId};timer=setTimeout(()=>{const a=hold;cancel();if(a)show(a.tile)},520)},{passive:true});
 root.addEventListener('pointermove',e=>{if(hold&&(e.pointerId!==hold.id||Math.hypot(e.clientX-hold.x,e.clientY-hold.y)>12))cancel()},{passive:true});
 for(const name of ['pointerup','pointercancel','pointerleave'])root.addEventListener(name,cancel,{passive:true});
 root.addEventListener('click',e=>{if(e.isTrusted&&suppress&&Date.now()<until&&tileOf(e)===suppress){e.preventDefault();e.stopImmediatePropagation();suppress=null}},true);
}
