// V800 presentation layer. Never changes product records, images, routes or transaction state.
export function focusIndex800(current,step,count){
 if(!Number.isInteger(count)||count<1||!Number.isInteger(step)||!Number.isInteger(current))return 0;
 return ((current+step)%count+count)%count;
}
const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
export function depth800(x,y,width,height){
 if(![x,y,width,height].every(Number.isFinite)||width<=0||height<=0)return {x:0,y:0};
 return {x:clamp((.5-y/height)*12,-6,6),y:clamp((x/width-.5)*16,-8,8)};
}
export function scrollFraction800(top,height,view){
 if(![top,height,view].every(Number.isFinite)||height<=view)return 0;
 return clamp(top/(height-view),0,1);
}
export function syncSpotlight800(stage){
 if(!stage)return;
 const slide=stage.querySelector('[data-immersive-slide750]:not([hidden])'),cards=[...(slide?.querySelectorAll('.immersive-pack750')||[])];
 const count=cards.length,focus=focusIndex800(Number(slide?.dataset.focus800||0),0,count),solo=stage.dataset.spotlight800==='1';
 cards.forEach((card,i)=>{card.hidden=solo&&i!==focus;});
 if(slide){slide.dataset.focus800=String(focus);slide.dataset.spotlight800=solo?'1':'0';}
 const toggle=stage.querySelector('[data-spotlight-toggle800]');if(toggle){toggle.setAttribute('aria-pressed',String(solo));toggle.textContent=solo?'All products':'Spotlight';}
 const controls=stage.querySelector('.spotlight-controls800');if(controls)controls.hidden=!solo||count<2;
 const out=stage.querySelector('[data-spotlight-count800]');if(out)out.textContent=(focus+1)+' / '+count;
 const picker=stage.querySelector('select[data-spotlight-picker810]');if(picker?.ownerDocument){picker.replaceChildren(...cards.map((card,i)=>{const o=picker.ownerDocument.createElement('option');o.value=String(i);o.textContent=card.querySelector('.immersive-name750')?.textContent||('Product '+(i+1));return o}));picker.value=String(focus);}
}
export function bindCinematicCatalog800(root,canAnimate=()=>false){
 if(!root||root.dataset.cinematic800)return;
 root.dataset.cinematic800='1';
 root.addEventListener('click',e=>{
  const button=e.target.closest?.('[data-spotlight-toggle800],[data-spotlight-step800],[data-immersive-step750],[data-immersive-index780]');
  if(!button||!root.contains(button))return;const stage=button.closest('[data-immersive-stage750]');if(!stage)return;
  if(button.hasAttribute('data-spotlight-toggle800'))stage.dataset.spotlight800=stage.dataset.spotlight800==='1'?'0':'1';
  else if(button.hasAttribute('data-spotlight-step800')){
   const slide=stage.querySelector('[data-immersive-slide750]:not([hidden])');if(!slide)return;
   const step=Number(button.dataset.spotlightStep800);if(step!==1&&step!==-1)return;
   slide.dataset.focus800=String(focusIndex800(Number(slide.dataset.focus800||0),step,slide.querySelectorAll('.immersive-pack750').length));
  }
  // Run after the existing category controller has updated the visible slide.
  queueMicrotask(()=>{if(!stage.isConnected)return;syncSpotlight800(stage);
   if(stage.dataset.spotlight800==='1'&&canAnimate()&&!root.ownerDocument.hidden){
    const card=stage.querySelector('[data-immersive-slide750]:not([hidden]) .immersive-pack750:not([hidden]) .immersive-photo750');
    card?.animate?.([{opacity:.65,scale:.93},{opacity:1,scale:1}],{duration:270,easing:'cubic-bezier(.2,.8,.2,1)'});
   }
  });
 });
 root.addEventListener('change',e=>{const picker=e.target.closest?.('[data-spotlight-picker810]');if(!picker)return;const stage=picker.closest('[data-immersive-stage750]'),slide=stage?.querySelector('[data-immersive-slide750]:not([hidden])');const i=Number(picker.value);if(!slide||!Number.isInteger(i)||i<0||i>=slide.querySelectorAll('.immersive-pack750').length)return;slide.dataset.focus800=String(i);syncSpotlight800(stage)});
 let last=null,frame=0;const win=root.ownerDocument.defaultView;
 function reset(){if(frame)win.cancelAnimationFrame(frame);frame=0;if(last){last.style.removeProperty('--tilt-x800');last.style.removeProperty('--tilt-y800');last=null;}}
 root.addEventListener('pointermove',e=>{
  if(e.pointerType!=='mouse'||!canAnimate()||root.ownerDocument.hidden){reset();return;}
  const card=e.target.closest?.('.immersive-pack750');if(!card){reset();return;}
  if(last!==card){reset();last=card;}const rect=card.getBoundingClientRect(),t=depth800(e.clientX-rect.left,e.clientY-rect.top,rect.width,rect.height);
  if(frame)win.cancelAnimationFrame(frame);frame=win.requestAnimationFrame(()=>{frame=0;if(last!==card)return;card.style.setProperty('--tilt-x800',t.x+'deg');card.style.setProperty('--tilt-y800',t.y+'deg')});
 },{passive:true});
 root.addEventListener('pointerleave',reset,{passive:true});
 root.addEventListener('pointercancel',reset,{passive:true});
}
let cleanup=null;
export function disposeCinematic800(){cleanup?.();cleanup=null;}
export function mountCinematic800(shell,canAnimate=()=>false){
 disposeCinematic800();if(!shell)return;
 const main=shell.querySelector('#mainContent'),header=shell.querySelector('.topbar'),work=shell.querySelector('.j361-workspace');
 if(!main||!header||!work)return;const doc=shell.ownerDocument,win=doc.defaultView;
 const progress=doc.createElement('span');progress.className='scene-progress800';progress.setAttribute('aria-hidden','true');header.append(progress);
 let frame=0;
 function update(){frame=0;if(!shell.isConnected)return;const sc=main.scrollHeight>main.clientHeight+4&&getComputedStyle(main).overflowY.match(/auto|scroll/)?main:doc.scrollingElement;
 if(!sc)return;const amount=scrollFraction800(sc.scrollTop,sc.scrollHeight,sc.clientHeight);progress.hidden=sc.scrollHeight-sc.clientHeight<250;progress.style.setProperty('--scroll-progress800',String(amount));}
 const schedule=()=>{if(!frame)frame=win.requestAnimationFrame(update)};
 win.addEventListener('scroll',schedule,{passive:true});main.addEventListener('scroll',schedule,{passive:true});win.addEventListener('resize',schedule,{passive:true});
 const size=typeof win.ResizeObserver==='function'?new win.ResizeObserver(schedule):null;size?.observe(work);
 // One-shot, non-blocking reveal only for existing section headings. No content is hidden.
 const headings=[...work.querySelectorAll('.sectiontop h2,.j553-group-title,.catalog-rail-heading h3,.j458-section-heading h2,.j311-command-title h2')].slice(0,32);
 const observer=typeof win.IntersectionObserver==='function'?new win.IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting){observer.unobserve(e.target);if(canAnimate()&&!doc.hidden)e.target.animate?.([{opacity:.78,translate:'0 5px'},{opacity:1,translate:'0 0'}],{duration:240,easing:'cubic-bezier(.2,.8,.2,1)',fill:'none'});}}, {threshold:.35}):null;
 headings.forEach(el=>observer?.observe(el));update();
 cleanup=()=>{observer?.disconnect();size?.disconnect();win.removeEventListener('scroll',schedule);main.removeEventListener('scroll',schedule);win.removeEventListener('resize',schedule);if(frame)win.cancelAnimationFrame(frame);progress.remove()};
}
export function pulse800(node,canAnimate=()=>false){
 if(!node?.isConnected||!canAnimate()||node.ownerDocument.hidden)return;
 node.animate?.([{scale:1},{scale:1.035},{scale:1}],{duration:210,easing:'ease-out',fill:'none'});
}
