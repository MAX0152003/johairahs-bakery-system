// Presentation-only catalog browsing: bounded, deterministic, real approved products.
export function immersiveTone750(category){
 const c=String(category||'').toLowerCase();
 return /noodle|pasta|snack|chip|biscuit|cracker/.test(c)?'paprika':/coffee|tea|bread|bakery|flour|rice|grain/.test(c)?'gold':/drink|beverage|water|juice|soft drink/.test(c)?'ocean':/milk|dairy|ice cream|frozen|personal|beauty/.test(c)?'berry':'forest';
}
export function immersiveSlides750(groups,eligible=()=>true,{complete=false}={}){
 const slides=[],seen=new Set();
 for(const g of groups||[]){
  if(!complete&&slides.length>=8)break;
  const rows=[];
  for(const p of g.products||[]){
   if(!p?.id||p.active===false||p.merged_into||seen.has(p.id)||!eligible(p))continue;
   seen.add(p.id);rows.push(p);if(!complete&&rows.length===3)break;
  }
  if(rows.length){
   const category=String(g.category||'Products'),pages=Math.ceil(rows.length/3);
   for(let i=0;i<pages;i++)slides.push({category,tone:immersiveTone750(g.category),products:rows.slice(i*3,i*3+3),part:i+1,parts:pages});
  }
 }
 return slides;
}
export function bindImmersive750(root,canAnimate=()=>false){
 if(!root||root.dataset.immersiveBound)return;
 root.dataset.immersiveBound='1';
 root.addEventListener('click',e=>{
  const button=e.target.closest?.('[data-immersive-step750],[data-immersive-index780]');
  if(!button||!root.contains(button))return;
  const stage=button.closest('[data-immersive-stage750]');if(!stage)return;
  const slides=[...stage.querySelectorAll('[data-immersive-slide750]')];
  if(slides.length<2)return;
  const index=slides.findIndex(s=>!s.hidden),step=Number(button.dataset.immersiveStep750);
  const direct=button.dataset.immersiveIndex780;
  if(direct===undefined&&step!==1&&step!==-1)return;
  const next=direct===undefined?(Math.max(0,index)+step+slides.length)%slides.length:Number(direct);
  if(!Number.isInteger(next)||next<0||next>=slides.length||next===index)return;
  const direction=direct===undefined?step:next>index?1:-1;
  slides.forEach((s,i)=>{s.hidden=i!==next;});
  stage.dataset.tone=slides[next].dataset.tone;
  if(canAnimate()&&stage.classList?.contains('immersive-stage750'))stage.animate?.([{backgroundPosition:'48% 55%'},{backgroundPosition:'50% 50%'}],{duration:440,easing:'cubic-bezier(.16,1,.3,1)'});
  stage.querySelectorAll?.('[data-immersive-index780]').forEach?.(b=>{if(b.dataset.immersiveIndex780!==undefined)b.setAttribute('aria-pressed',String(Number(b.dataset.immersiveIndex780)===next))});
  const label=stage.querySelector('[data-immersive-count750]');if(label)label.textContent=(next+1)+' / '+slides.length;
  const live=stage.querySelector('[data-immersive-live750]');if(live)live.textContent=slides[next].dataset.category+' · '+(next+1)+' of '+slides.length;
  if(canAnimate()&&typeof slides[next].animate==='function'){
   slides[next].animate([{opacity:.35,transform:'translateX('+(direction*24)+'px)'},{opacity:1,transform:'none'}],{duration:390,easing:'cubic-bezier(.2,.8,.2,1)'});
   slides[next].querySelectorAll?.('.immersive-photo750').forEach((node,i)=>node.animate?.([{opacity:.65,translate:(direction*14)+'px 8px'},{opacity:1,translate:'0 0'}],{duration:330+i*35,easing:'cubic-bezier(.2,.8,.2,1)',fill:'none'}));
  }
 });
}
