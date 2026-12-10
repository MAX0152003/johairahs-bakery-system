// V864: bounded, accessible rack. Product metadata and photos are supplied by the existing catalog.
export function rackIndex864(index,count){return count>0?Math.max(0,Math.min(count-1,Math.round(Number(index)||0))):0}
export function rackWindow864(count,index){const focus=rackIndex864(index,count);return Array.from({length:Math.max(0,Math.min(count-1,focus+2)-Math.max(0,focus-2)+1)},(_,i)=>{const n=Math.max(0,focus-2)+i;return {index:n,offset:n-focus}})}
export function rackSwipe864(dx,dy,width){return Math.abs(dx)>=32&&Math.abs(dx)>Math.abs(dy)*1.35?Math.sign(-dx)*Math.max(1,Math.min(3,Math.round(Math.abs(dx)/Math.max(80,width*.36)))):0}
export function rackBundle864(rows,selected){const valid=selected.slice(0,3).map(id=>rows.find(p=>p.id===id)).filter(Boolean);return {count:valid.length,cents:valid.reduce((n,p)=>n+(Number.isSafeInteger(p.cents)&&p.cents>=0?p.cents:0),0),rows:valid}}
export function bindRack864(root,{photo=()=>'',open=()=>{},add=()=>{},money=n=>String(n),motion=()=>false,onPhotos=()=>{}}={}){
 if(!root)return;
 for(const rack of root.querySelectorAll('[data-rack864]')){
  if(rack.dataset.bound864)continue;
  let rows;try{rows=JSON.parse(rack.dataset.rows864)}catch{continue}
  if(!Array.isArray(rows)||!rows.length)continue;
  rack.dataset.bound864='1';
  const doc=rack.ownerDocument,win=doc.defaultView,zone=rack.querySelector('[data-rack-zone864]'),rail=rack.querySelector('[data-rack-items864]'),range=rack.querySelector('[data-rack-range864]'),mode=rack.dataset.rack864;
  let focus=0,selected=[],gesture=null,blockedUntil=0,wheelAt=-Infinity,photoFrame=0,view='rack',bundlePage=0;const pageSize=8;
  const q=s=>rack.querySelector(s),put=(s,v)=>{const el=q(s);if(el)el.textContent=v??''},format=n=>String(n).padStart(2,'0');
  const anim=()=>motion()&&!doc.hidden&&!win.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function changedPhotos(){if(photoFrame)return;photoFrame=win.requestAnimationFrame(()=>{photoFrame=0;if(rack.isConnected)onPhotos()})}
  function draw(animate=false){
   const p=rows[focus];rack.dataset.tone=p.tone||'forest';if(range){range.value=String(focus);range.setAttribute('aria-valuetext',format(focus+1)+' of '+rows.length+', '+p.name);}
   put('[data-rack-index864]',format(focus+1)+' / '+format(rows.length));put('[data-rack-category864]',p.category);put('[data-rack-word864]',view==='lineup'?p.name:p.category);put('[data-rack-name864]',p.name);put('[data-rack-size864]',p.size);put('[data-rack-price864]',p.price);
   const existing=new Map([...rail.children].map(b=>[Number(b.dataset.rackItem864),b])),keep=new Set();let newPhoto=false;
   for(const {index,offset} of rackWindow864(rows.length,focus)){
    const r=rows[index];let b=existing.get(index);
    if(!b){b=doc.createElement('button');b.type='button';b.className='rack-item864';b.dataset.rackItem864=String(index);const label=doc.createElement('span');label.className='rack-tag864';label.textContent=format(index+1);const pic=doc.createElement('span');pic.className='rack-photo864';pic.innerHTML=photo(r.id);const name=doc.createElement('span');name.className='rack-item-name864';name.textContent=r.name;b.append(label,pic,name);rail.append(b);newPhoto=true}
    keep.add(b);b.style.setProperty('--offset864',String(offset));b.style.setProperty('--distance864',String(Math.abs(offset)));b.style.zIndex=String(10-Math.abs(offset));b.dataset.focus864=String(index===focus);b.tabIndex=index===focus?0:-1;b.setAttribute('aria-pressed',String(index===focus));b.setAttribute('aria-label',(index===focus?'Open ':'Focus ')+r.name+', '+r.price);
   }
   for(const b of [...rail.children])if(!keep.has(b))b.remove();
   if(animate&&anim())q('.rack-caption864')?.animate?.([{opacity:.55,translate:'0 7px'},{opacity:1,translate:'0 0'}],{duration:220,easing:'cubic-bezier(.2,.8,.2,1)'});
   if(newPhoto)changedPhotos();
   
  }
  function go(i,keyboard=false){const next=rackIndex864(i,rows.length);if(next===focus)return;focus=next;draw(true);if(keyboard)rail.querySelector('[data-focus864=true]')?.focus({preventScroll:true})}
  function drawBundle(){
   const b=rackBundle864(rows,selected);put('[data-bundle-count864]',b.count+' / 3 selected');put('[data-bundle-total864]',money(b.cents/100));const addButton=q('[data-bundle-add865]');if(addButton)addButton.disabled=b.count>=3;put('[data-shop-selected865]',b.count+' / 3');for(const btn of rack.querySelectorAll('[data-add-choice865]'))btn.disabled=b.count>=3;
   for(const [i,slot] of [...rack.querySelectorAll('[data-bundle-slot864]')].entries()){
    const p=b.rows[i];slot.replaceChildren();slot.disabled=!p;slot.setAttribute('aria-label',p?'Remove '+p.name:'Empty slot '+(i+1));
    if(p){const img=doc.createElement('span');img.className='bundle-photo864';img.innerHTML=photo(p.id);const name=doc.createElement('span');name.textContent=p.name;slot.append(img,name);if(anim())slot.animate?.([{scale:.85,opacity:.5},{scale:1,opacity:1}],{duration:220})}
    else slot.textContent=format(i+1);
   }changedPhotos();
  }
  function addChoice(i){if(selected.length>=3||!rows[i])return;selected.push(rows[i].id);drawBundle()}
  function createCard(row,index){
   const card=doc.createElement('button');card.type='button';card.className='bundle-choice865';card.dataset.tone=row.tone||'forest';card.dataset.addChoice865=String(index);card.setAttribute('aria-label','Select '+row.name+' for preview basket');card.disabled=selected.length>=3;
   const pic=doc.createElement('span');pic.className='shop-photo865';pic.innerHTML=photo(row.id);const name=doc.createElement('strong');name.textContent=row.name;const price=doc.createElement('small');price.textContent=row.price;card.append(pic,name,price);return card;
  }
  function cards(kind){
   const host=q('[data-bundle-choices865]');if(!host||kind!=='bundle')return;const start=bundlePage*pageSize,end=Math.min(rows.length,start+pageSize);host.replaceChildren(...rows.slice(start,end).map((r,i)=>createCard(r,start+i)));
   put('[data-bundle-page865]',(start+1)+'–'+end+' / '+rows.length);
   q('[data-bundle-prev865]').disabled=bundlePage===0;q('[data-bundle-next865]').disabled=end>=rows.length;
   if(anim())host.animate?.([{opacity:.7,translate:'0 5px'},{opacity:1,translate:'0 0'}],{duration:180});changedPhotos();
  }
  const shelves=q('[data-shelves866]');let shelfObserver=null;
  function mountShelf(node){if(node.dataset.loaded866)return;const r=rows[Number(node.dataset.shelfPhoto866)];if(!r)return;node.dataset.loaded866='1';node.innerHTML=photo(r.id);changedPhotos()}
  function observeShelves(){
   if(!shelves||shelves.hidden)return;
   if(!shelfObserver&&win.IntersectionObserver)shelfObserver=new win.IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting){mountShelf(e.target);shelfObserver.unobserve(e.target)}},{rootMargin:'120px'});
   for(const node of shelves.querySelectorAll('[data-shelf-photo866]:not([data-loaded866])')){if(shelfObserver)shelfObserver.observe(node);else mountShelf(node)}
  }
  q('[data-category-jump866]')?.addEventListener('change',e=>{const v=e.target.value;if(v==='')shelves.scrollIntoView({block:'start',behavior:anim()?'smooth':'auto'});else shelves.querySelector('[data-category-shelf866="'+Number(v)+'"]')?.scrollIntoView({block:'start',behavior:anim()?'smooth':'auto'})});
  function setView(next){
   if(!['rack','shop','bundle','lineup'].includes(next)||!q('[data-main865]')||mode==='checkout')return;
   view=next;rack.dataset.view865Active=next;
   for(const b of rack.querySelectorAll('[data-view865]'))b.setAttribute('aria-pressed',String(b.dataset.view865===next));
   q('[data-main865]').hidden=!['rack','lineup'].includes(next);
   for(const panel of rack.querySelectorAll('[data-panel865]'))panel.hidden=panel.dataset.panel865!==next;
   if(shelves){shelves.hidden=!['rack','shop'].includes(next);if(shelves.hidden)shelfObserver?.disconnect();else observeShelves()}
   const heading=q('.rack-head864 h2'),kicker=q('.rack-head864 small');
   if(next==='lineup'){heading.textContent='THE LINEUP';kicker.textContent='THE LINEUP / '+format(rows.length);put('[data-rack-word864]',rows[focus].name)}
   if(next==='rack'){heading.textContent='FIND YOUR FAVORITES';kicker.textContent='THE RACK / '+format(rows.length)+' PRODUCTS';put('[data-rack-word864]',rows[focus].category)}
   const picker=q('[data-bundle-picker865]');if(next==='bundle'&&picker){cards('bundle');if(!picker.options.length){for(const [i,r] of rows.entries()){const option=doc.createElement('option');option.value=String(i);option.textContent=r.name+' · '+r.price;picker.append(option)}}picker.value=String(focus);drawBundle()}
   const panel=next==='rack'||next==='lineup'?q('[data-main865]'):q('[data-panel865="'+next+'"]');if(anim())panel?.animate?.([{opacity:.72,translate:'0 5px'},{opacity:1,translate:'0 0'}],{duration:210,easing:'ease-out'});
  }
  rack.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!rack.contains(b))return;
   if(b.hasAttribute('data-view865')){setView(b.dataset.view865);return}
   if(b.hasAttribute('data-add-choice865')){addChoice(Number(b.dataset.addChoice865));return}
   if(b.hasAttribute('data-inspect-choice865')){const idx=Number(b.dataset.inspectChoice865);if(rows[idx]){focus=idx;draw();open(rows[idx].id,b,mode)}return}
   if(b.hasAttribute('data-bundle-prev865')||b.hasAttribute('data-bundle-next865')){bundlePage=Math.max(0,Math.min(Math.ceil(rows.length/pageSize)-1,bundlePage+(b.hasAttribute('data-bundle-next865')?1:-1)));cards('bundle');return}
   if(b.hasAttribute('data-bundle-add865')){addChoice(Number(q('[data-bundle-picker865]').value));return}
   if(b.hasAttribute('data-bundle-reset865')){selected=[];drawBundle();return}
   if(b.hasAttribute('data-rack-item864')){if(e.detail!==0&&win.performance.now()<blockedUntil)return;const i=Number(b.dataset.rackItem864);if(i===focus)open(rows[focus].id,b,mode);else go(i);return}
   if(b.hasAttribute('data-rack-open864'))open(rows[focus].id,b,mode);
   else if(b.hasAttribute('data-rack-add864'))add(rows[focus].id,rail.querySelector('[data-focus864=true]')||b);
   else if(b.hasAttribute('data-rack-prev864'))go(focus-1);
   else if(b.hasAttribute('data-rack-next864'))go(focus+1);
   else if(b.hasAttribute('data-bundle-add864')&&selected.length<3){selected.push(rows[focus].id);drawBundle()}
   else if(b.hasAttribute('data-bundle-slot864')){selected.splice(Number(b.dataset.bundleSlot864),1);drawBundle()}
  });
  range?.addEventListener('input',()=>go(Number(range.value)));
  zone.addEventListener('keydown',e=>{if(!['ArrowLeft','ArrowRight','Home','End','PageUp','PageDown'].includes(e.key))return;e.preventDefault();go(e.key==='Home'?0:e.key==='End'?rows.length-1:focus+({ArrowLeft:-1,ArrowRight:1,PageUp:-5,PageDown:5}[e.key]||0),true)});
  zone.addEventListener('pointerdown',e=>{if(e.isPrimary&&e.button===0)gesture={id:e.pointerId,x:e.clientX,y:e.clientY,drag:false}},{passive:true});
  zone.addEventListener('pointermove',e=>{if(!gesture||gesture.id!==e.pointerId)return;const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y;if(!gesture.drag&&Math.abs(dx)>10&&Math.abs(dx)>Math.abs(dy)*1.35){gesture.drag=true;try{zone.setPointerCapture(e.pointerId)}catch{}rack.dataset.drag864='true'}if(gesture.drag){rail.style.setProperty('--drag864',Math.max(-90,Math.min(90,dx*.55))+'px');if(e.cancelable)e.preventDefault()}});
  function end(e,cancel=false){const g=gesture;if(!g||g.id!==e.pointerId)return;gesture=null;delete rack.dataset.drag864;rail.style.removeProperty('--drag864');if(!cancel&&g.drag){blockedUntil=win.performance.now()+400;go(focus+rackSwipe864(e.clientX-g.x,e.clientY-g.y,zone.clientWidth))}}
  zone.addEventListener('pointerup',e=>end(e));zone.addEventListener('pointercancel',e=>end(e,true));zone.addEventListener('lostpointercapture',e=>end(e,true));
  zone.addEventListener('wheel',e=>{if(Math.abs(e.deltaX)<12||Math.abs(e.deltaX)<Math.abs(e.deltaY))return;e.preventDefault();const t=win.performance.now();if(t-wheelAt<140)return;wheelAt=t;go(focus+Math.sign(e.deltaX))},{passive:false});
  draw();observeShelves();
 }
}
