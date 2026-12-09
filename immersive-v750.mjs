// Presentation-only catalog browsing: bounded, deterministic, real approved products.
export function immersiveTone750(category){
 const c=String(category||'').toLowerCase();
 return /noodle|pasta|snack|chip|biscuit|cracker/.test(c)?'paprika':/coffee|tea|bread|bakery|flour|rice|grain/.test(c)?'gold':/drink|beverage|water|juice|soft drink/.test(c)?'ocean':/milk|dairy|ice cream|frozen|personal|beauty/.test(c)?'berry':'forest';
}
export function immersiveSlides750(groups,eligible=()=>true){
 const slides=[],seen=new Set();
 for(const g of groups||[]){
  if(slides.length>=4)break;
  const rows=[];
  for(const p of g.products||[]){
   if(!p?.id||p.active===false||p.merged_into||seen.has(p.id)||!eligible(p))continue;
   seen.add(p.id);rows.push(p);if(rows.length===3)break;
  }
  if(rows.length)slides.push({category:String(g.category||'Products'),tone:immersiveTone750(g.category),products:rows});
 }
 return slides;
}
export function bindImmersive750(root,canAnimate=()=>false){
 if(!root||root.dataset.immersiveBound)return;
 root.dataset.immersiveBound='1';
 root.addEventListener('click',e=>{
  const button=e.target.closest?.('[data-immersive-step750]');
  if(!button||!root.contains(button))return;
  const stage=button.closest('[data-immersive-stage750]');if(!stage)return;
  const slides=[...stage.querySelectorAll('[data-immersive-slide750]')];
  if(slides.length<2)return;
  const index=slides.findIndex(s=>!s.hidden),step=Number(button.dataset.immersiveStep750);
  if(step!==1&&step!==-1)return;
  const next=(Math.max(0,index)+step+slides.length)%slides.length;
  slides.forEach((s,i)=>{s.hidden=i!==next;});
  stage.dataset.tone=slides[next].dataset.tone;
  const label=stage.querySelector('[data-immersive-count750]');if(label)label.textContent=(next+1)+' / '+slides.length;
  const live=stage.querySelector('[data-immersive-live750]');if(live)live.textContent=slides[next].dataset.category+' · '+(next+1)+' of '+slides.length;
  if(canAnimate()&&typeof slides[next].animate==='function')slides[next].animate([{opacity:.3,transform:'translateX('+(step*12)+'px)'},{opacity:1,transform:'none'}],{duration:260,easing:'cubic-bezier(.2,.8,.2,1)'});
 });
}
