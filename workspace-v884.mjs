// Reference-inspired operational scenes. Never replace or move live forms or transaction controls.
export function contrastInk884(hex){
 if(!/^#[0-9a-f]{6}$/i.test(hex||''))return '#ffffff';
 const rgb=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);
 const l=.2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2];const darkLum=.0076;return (l+.05)/(darkLum+.05)>=4.5?'#161513':1.05/(l+.05)>=4.5?'#ffffff':'#000000';
}
const tones=['#a92b34','#b85825','#684397','#26734d','#b18429','#28679b','#825044','#a34670'];
export function productTone884(key){let hash=2166136261;for(const c of String(key||'')){hash=Math.imul(hash^c.charCodeAt(0),16777619)}return tones[(hash>>>0)%tones.length]}
export const workspaceKinds884=Object.freeze({admin:'command',dashboard:'finance',smart:'intelligence',lookup:'scan',products:'collection',catalog:'collection',inventory:'stock',checkout:'cashier',gcash:'verification',pricing:'prices',discoveries:'review',receipts:'documents',suppliers:'directory',compare:'comparison',sales:'ledger',transactions:'ledger',team:'access',profile:'settings'});
export function mountWorkspace884(shell,{page,canAnimate=()=>false}={}){
 const work=shell?.querySelector('.j361-workspace');if(!work)return ()=>{};
 const doc=work.ownerDocument,win=doc.defaultView;work.dataset.cineLayout884=workspaceKinds884[page]||'standard';
 const rails=new Map(),chapters=new Map();let disposed=false,frame=0,drag=null,blockClickUntil=0;
 const animate=()=>canAnimate()&&!doc.hidden&&!win.matchMedia('(prefers-reduced-motion: reduce)').matches;
 const railSelector='.j311-launch-grid,.j363-directory-grid,.op382-cost-grid,.story-points,.j881-rail';
 function refresh(){
  frame=0;if(disposed)return;
  for(const [rail,prev] of rails)if(!rail.isConnected){rails.delete(rail)}
  for(const rail of work.querySelectorAll(railSelector)){
   if(rails.has(rail)||rail.closest('[hidden]')||rail.children.length<2)continue;
   rails.set(rail,{tabindex:rail.getAttribute('tabindex'),role:rail.getAttribute('role'),label:rail.getAttribute('aria-label')});
   rail.dataset.cineRail884='';if(!rail.hasAttribute('tabindex'))rail.tabIndex=0;
   if(!rail.hasAttribute('role'))rail.setAttribute('role','region');
   if(!rail.hasAttribute('aria-label'))rail.setAttribute('aria-label',rail.closest('section')?.querySelector('h2,h3')?.textContent?.trim()||'Browse workspace cards');
  }
  for(const [el] of chapters)if(!el.isConnected)chapters.delete(el);
  for(const el of work.querySelectorAll('.editorial-scene840'))if(!chapters.has(el)){
   if(el.matches('.immersive-stage750,.op382-metrics,.j311-owner-secondary'))continue;
   const heading=el.querySelector('.sectiontop h2,.sectiontop h3,.j458-section-heading h2,.catalog-rail-heading h3,.j311-command-title h2,h2,h3');
   if(!heading||heading.closest('button,form'))continue;
   chapters.set(el,heading);heading.classList.add('cine-heading884');
  }
 }
 function schedule(){if(!frame&&!disposed)frame=win.requestAnimationFrame(refresh)}
 function railFor(e){return e.target.closest?.('[data-cine-rail884]')}
 function onKey(e){const rail=railFor(e);if(!rail||e.target!==rail||rail.scrollWidth<=rail.clientWidth+2||!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
  e.preventDefault();const x=e.key==='Home'?0:e.key==='End'?rail.scrollWidth-rail.clientWidth:rail.scrollLeft+(e.key==='ArrowRight'?1:-1)*Math.max(100,rail.clientWidth*.75);rail.scrollTo({left:x,behavior:animate()?'smooth':'instant'});
 }
 function down(e){const rail=railFor(e);if(!rail||e.pointerType!=='mouse'||e.button!==0||rail.scrollWidth<=rail.clientWidth+2||e.target.closest('input,textarea,select,[contenteditable]'))return;blockClickUntil=0;drag={rail,id:e.pointerId,x:e.clientX,y:e.clientY,left:rail.scrollLeft,owned:false}}
 function move(e){if(!drag||drag.id!==e.pointerId)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
  if(!drag.owned&&Math.abs(dy)>10&&Math.abs(dy)>Math.abs(dx)){drag=null;return}
  if(!drag.owned&&Math.abs(dx)>8&&Math.abs(dx)>Math.abs(dy)*1.25){drag.owned=true;try{drag.rail.setPointerCapture(e.pointerId)}catch{}drag.rail.classList.add('cine-drag884')}
  if(drag.owned){drag.rail.scrollLeft=drag.left-dx;if(e.cancelable)e.preventDefault()}
 }
 function end(e){if(!drag||drag.id!==e.pointerId)return;const d=drag;drag=null;d.rail.classList.remove('cine-drag884');if(d.owned)blockClickUntil=win.performance.now()+350}
 function click(e){if(blockClickUntil>win.performance.now()&&railFor(e)&&e.detail!==0){blockClickUntil=0;e.preventDefault();e.stopImmediatePropagation()}}
 work.addEventListener('keydown',onKey);work.addEventListener('pointerdown',down);work.addEventListener('pointermove',move);work.addEventListener('pointerup',end);work.addEventListener('pointercancel',end);work.addEventListener('lostpointercapture',end);work.addEventListener('click',click,true);
 const observer=typeof win.MutationObserver==='function'?new win.MutationObserver(records=>{if(records.some(r=>[...r.addedNodes,...r.removedNodes].some(n=>n.nodeType===1&&n.matches?.(railSelector+',.editorial-scene840')||n.nodeType===1&&n.querySelector?.(railSelector+',.editorial-scene840'))))schedule()}):null;
 observer?.observe(work,{childList:true,subtree:true});refresh();
 return ()=>{disposed=true;observer?.disconnect();if(frame)win.cancelAnimationFrame(frame);if(drag)drag.rail.classList.remove('cine-drag884');work.removeEventListener('keydown',onKey);work.removeEventListener('pointerdown',down);work.removeEventListener('pointermove',move);work.removeEventListener('pointerup',end);work.removeEventListener('pointercancel',end);work.removeEventListener('lostpointercapture',end);work.removeEventListener('click',click,true);for(const [rail,prev] of rails){delete rail.dataset.cineRail884;for(const [k,v] of Object.entries(prev)){const name=k==='label'?'aria-label':k;if(v===null)rail.removeAttribute(name);else rail.setAttribute(name,v)}}for(const [,heading] of chapters)heading.classList.remove('cine-heading884');delete work.dataset.cineLayout884};
}
