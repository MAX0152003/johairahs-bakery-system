// Dedicated swipe area. Never take over the screen's edge or vertical scrolling.
export function swipeIntent810(dx,dy,threshold=45){
 return Number.isFinite(dx)&&Number.isFinite(dy)&&Math.abs(dx)>=threshold&&Math.abs(dx)>Math.abs(dy)*1.45?(dx<0?1:-1):0;
}
export function nextIndex810(i,step,n){return Number.isInteger(n)&&n>0&&Number.isInteger(i)&&Number.isInteger(step)?((i+step)%n+n)%n:0}
export function bindSwipeShowcase810(root){
 if(!root||root.dataset.swipeShowcase810)return;
 root.dataset.swipeShowcase810='1';const win=root.ownerDocument.defaultView;let start=null,block=null;
 const reset=()=>{const s=start;start=null;if(s?.zone.hasPointerCapture?.(s.id))try{s.zone.releasePointerCapture(s.id)}catch{}};
 const move=(stage,step)=>{
  if(stage.dataset.spotlight800==='1'){
   const slide=stage.querySelector('[data-immersive-slide750]:not([hidden])'),cards=slide?.querySelectorAll('.immersive-pack750'),picker=stage.querySelector('[data-spotlight-picker810]');
   if(!picker||!cards||cards.length<2)return false;picker.value=String(nextIndex810(Number(slide.dataset.focus800||0),step,cards.length));picker.dispatchEvent(new win.Event('change',{bubbles:true}));return true;
  }
  const buttons=[...stage.querySelectorAll('[data-immersive-index780]')];if(buttons.length<2)return false;
  const i=buttons.findIndex(b=>b.getAttribute('aria-pressed')==='true');buttons[nextIndex810(Math.max(i,0),step,buttons.length)].click();return true;
 };
 root.addEventListener('pointerdown',e=>{
  if(start&&e.pointerId!==start.id){reset();return;}if(!e.isPrimary||e.button!==0)return;
  const zone=e.target.closest?.('[data-showcase-swipe810]');if(!zone||!root.contains(zone))return;
  const stage=zone.closest('[data-immersive-stage750]');if(!stage)return;block=null;start={id:e.pointerId,x:e.clientX,y:e.clientY,zone,stage,owned:false};
 },{passive:true});
 root.addEventListener('pointermove',e=>{const s=start;if(!s||s.id!==e.pointerId)return;const dx=e.clientX-s.x,dy=e.clientY-s.y;if(!s.owned&&Math.abs(dy)>12&&Math.abs(dy)>Math.abs(dx)){reset();return;}if(!s.owned&&swipeIntent810(dx,dy,14)){s.owned=true;try{s.zone.setPointerCapture(e.pointerId)}catch{}}},{passive:true});
 root.addEventListener('pointerup',e=>{const s=start;if(!s||s.id!==e.pointerId)return;const step=swipeIntent810(e.clientX-s.x,e.clientY-s.y);if(step||s.owned)block={zone:s.zone,until:win.performance.now()+450};reset();if(step)move(s.stage,step)},{passive:true});
 root.addEventListener('pointercancel',reset,{passive:true});root.addEventListener('lostpointercapture',e=>{if(start&&e.target===start.zone&&e.pointerId===start.id)reset()},{passive:true});
 root.addEventListener('click',e=>{if(!block||win.performance.now()>block.until){block=null;return;}if(e.detail!==0&&block.zone.contains(e.target)){block=null;e.preventDefault();e.stopImmediatePropagation()}},true);
 root.addEventListener('keydown',e=>{const zone=e.target.closest?.('[data-showcase-swipe810]');if(!zone||e.target!==zone||!['ArrowLeft','ArrowRight'].includes(e.key))return;if(move(zone.closest('[data-immersive-stage750]'),e.key==='ArrowRight'?1:-1))e.preventDefault()});
}
