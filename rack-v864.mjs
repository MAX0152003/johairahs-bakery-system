// V901: horizontal carriage with a separate, gravity-damped suspension; actual catalog photos stay unchanged.
export function rackImpulse901(dx,velocity=0){const x=Number(dx)||0,v=Number(velocity)||0;return Math.max(-18,Math.min(18,x*.055+v*8))}
export function rackSway901(angle,velocity=0){const a=Math.max(-18,Math.min(18,Number(angle)||0)),v=Math.max(-85,Math.min(85,Number(velocity)||0));const w=9.5,d=3.8,frames=[];for(let i=0;i<=16;i++){const t=i/16*1.05;const theta=Math.exp(-d*t)*(a*Math.cos(w*t)+(v+d*a)/w*Math.sin(w*t));frames.push({offset:i/16,transform:'rotate('+Math.max(-20,Math.min(20,theta)).toFixed(3)+'deg)'})}frames[16].transform='rotate(0deg)';return frames}

// Flexible merchandise hangs; rigid packaging rests on a fixture.
export function packageStyle912(row={}){const s=[row.name,row.category,row.size].join(' ').toLowerCase();if(/\b(sachet|pouch|packet|bag|diaper|lampein|gulaman|jelly powder)\b/.test(s))return 'pack';if(/\b(can|canned|jar|bottle|bottled|carton|box|water|oil|yakult|nutella|ice cream|sundae|juice|drink|beverage)\b/.test(s)||/\b\d+(?:\.\d+)?\s*(?:ml|liters?|litres?|l)\b/.test(s))return 'rigid';return /\b(snacks?|chips?|crackers?|biscuits?|noodles?|pasta|powder|baby care|coffee|rice|flour|seasonings?)\b/.test(s)?'pack':'rigid'}
export function showroomArc911(offset){const x=Math.max(-2,Math.min(2,Number(offset)||0));return {tilt:-x*7,depth:Math.abs(x)*9,scale:1-Math.abs(x)*.10}}
export function rackIndex864(index,count){return count>0?Math.max(0,Math.min(count-1,Math.round(Number(index)||0))):0}
export function rackWindow864(count,index){const focus=rackIndex864(index,count);return Array.from({length:Math.max(0,Math.min(count-1,focus+2)-Math.max(0,focus-2)+1)},(_,i)=>{const n=Math.max(0,focus-2)+i;return {index:n,offset:n-focus}})}
export function rackSwipe864(dx,dy,width){return Math.abs(dx)>=32&&Math.abs(dx)>Math.abs(dy)*1.35?Math.sign(-dx)*Math.max(1,Math.min(3,Math.round(Math.abs(dx)/Math.max(80,width*.36)))):0}
export function basketCapacity874(v){const n=Number(v);return Number.isSafeInteger(n)&&n>=2&&n<=6?n:3}
export function rackBundle864(rows,selected,capacity=3){const valid=selected.slice(0,basketCapacity874(capacity)).map(id=>rows.find(p=>p.id===id)).filter(Boolean);return {count:valid.length,cents:valid.reduce((n,p)=>n+(Number.isSafeInteger(p.cents)&&p.cents>=0?p.cents:0),0),rows:valid}}
export function resizeBasket874(selected,capacity){return selected.slice(0,basketCapacity874(capacity))}
export function categoryIndices867(rows,category){return rows.flatMap((r,i)=>r.category===category?[i]:[])}
export function catalogView867(view){return ['shop','rack','lineup','bundle'].includes(view)?view:'shop'}
export function bundleMatches869(rows,query){const words=String(query||'').toLowerCase().trim().split(/\s+/).filter(Boolean);return rows.flatMap((r,i)=>words.every(w=>[r.name,r.category,r.size].join(' ').toLowerCase().includes(w))?[i]:[])}
export function bindRack864(root,{stock=()=>null,photo=()=>'',open=()=>{},add=()=>{},money=n=>String(n),motion=()=>false,onPhotos=()=>{},draft880=null}={}){
 if(!root)return;
 for(const rack of root.querySelectorAll('[data-rack864]')){
  if(rack.dataset.bound864)continue;
  let rows;try{rows=JSON.parse(rack.dataset.rows864)}catch{continue}
  if(!Array.isArray(rows)||!rows.length)continue;
  rack.dataset.bound864='1';
  const doc=rack.ownerDocument,win=doc.defaultView,zone=rack.querySelector('[data-rack-zone864]'),rail=rack.querySelector('[data-rack-items864]'),range=rack.querySelector('[data-rack-range864]'),mode=rack.dataset.rack864;
  let focus=0,selected=[],capacity=3,gesture=null,blockedUntil=0,wheelAt=-Infinity,photoFrame=0,view=mode==='checkout'?'rack':'shop',bundlePage=0,bundleQuery='';const pageSize=8;const categories=[...new Set(rows.map(r=>r.category))];let category=rows[0].category;const indices=()=>mode==='checkout'||view==='shop'?rows.map((_,i)=>i):categoryIndices867(rows,category);let lineupObserver=null,lineupCategory=null,pins904=[];
  const q=s=>rack.querySelector(s),put=(s,v)=>{const el=q(s);if(el)el.textContent=v??''},format=n=>String(n).padStart(2,'0');
  const anim=()=>motion()&&!doc.hidden&&!win.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Measure only already-loaded alpha pixels; never fetch, alter, upload or replace a photograph.
  const contactCache=new WeakMap();let contactFrame=0;
  function measureContact(img){const suspension=img.closest('.rack-suspension901');if(!suspension||!img.naturalWidth||!img.naturalHeight)return;const src=img.currentSrc||img.src;let found=contactCache.get(img);if(found?.src!==src){let fraction=0;try{const canvas=doc.createElement('canvas');canvas.width=48;canvas.height=48;const ctx=canvas.getContext('2d',{willReadFrequently:true});ctx.drawImage(img,0,0,48,48);const data=ctx.getImageData(0,0,48,48).data;outer:for(let y=0;y<48;y++){let n=0;for(let x=19;x<29;x++)if(data[(y*48+x)*4+3]>80)n++;if(n>=3){fraction=y/48;break outer}}}catch{}found={src,fraction};contactCache.set(img,found)}const height=Math.min(img.clientHeight,img.clientWidth*img.naturalHeight/img.naturalWidth);suspension.style.setProperty('--rack-contact901',Math.round(Math.min(45,height*found.fraction))+'px')}
  function scheduleContacts(){if(contactFrame)return;contactFrame=win.requestAnimationFrame(()=>{contactFrame=0;if(rack.isConnected)for(const img of rail.querySelectorAll('.rack-photo864 img'))if(img.complete)measureContact(img)})}
  const resize=win.ResizeObserver?new win.ResizeObserver(scheduleContacts):null;resize?.observe(zone);rail.addEventListener('load',e=>{if(e.target?.matches?.('.rack-photo864 img')){scheduleContacts();updateLensButton()}},true);
  rail.addEventListener('error',e=>{if(e.target?.matches?.('.rack-photo864 img'))updateLensButton()},true);
  let closeLens=null;const lensButton=q('[data-rack-lens]');
  const focusPhoto=()=>rail.querySelector('[data-focus864=true] .rack-photo864 img');
  function updateLensButton(){if(!lensButton)return;const img=focusPhoto();lensButton.disabled=!img?.naturalWidth||!img.complete;}
  lensButton?.addEventListener('click',()=>{const img=focusPhoto();if(!img?.naturalWidth)return;closeLens?.();closeLens=openShowroomLens(doc,img,rows[focus],lensButton);});
  function changedPhotos(){scheduleContacts();if(photoFrame)return;photoFrame=win.requestAnimationFrame(()=>{photoFrame=0;if(rack.isConnected)onPhotos()})}
  const aisleChoices=[...rack.querySelectorAll('[data-category-jump925]')],aisleStage=q('[data-main865]');
  function paintFocusedAisle(p){
   if(view!=='shop'||mode==='checkout')return;
   category=p.category;const name=String(category||'').trim().toLowerCase();
   if(aisleStage){aisleStage.dataset.aisle984=name;aisleStage.dataset.tone=p.tone||'forest';}
   for(const choice of aisleChoices){const active=String(categories[Number(choice.dataset.categoryJump925)]===category);if(choice.getAttribute('aria-pressed')!==active)choice.setAttribute('aria-pressed',active);}
   put('.rack-head864 h2',category);const heading=q('.rack-head864 h2');if(heading)heading.title=category;
  }
  function draw(animate=false){
   const p=rows[focus],group=indices(),position=Math.max(0,group.indexOf(focus));paintFocusedAisle(p);rack.dataset.tone=p.tone||'forest';if(range){range.value=String(focus);range.setAttribute('aria-valuetext',format(focus+1)+' of '+rows.length+', '+p.name);}
   put('[data-rack-index864]',format(position+1)+' / '+format(group.length));put('[data-rack-category864]',p.category);put('[data-rack-word864]',view==='lineup'?p.name:p.category);put('[data-rack-name864]',p.name);const title=q('[data-rack-name864]');if(title)title.title=p.name;put('[data-rack-size864]',p.size);put('[data-rack-price864]',p.price);const stockBadge=q('[data-rack-stock864]');if(stockBadge){const count=stock(p.id);stockBadge.hidden=!Number.isFinite(count);if(!stockBadge.hidden)stockBadge.textContent=count<=0?'Out of stock':count.toLocaleString('en-PH')+' in stock';}
   const existing=new Map([...rail.children].map(b=>[Number(b.dataset.rackItem864),b])),keep=new Set();let newPhoto=false;
   for(const {index:localIndex,offset} of rackWindow864(group.length,position)){const index=group[localIndex];
    const r=rows[index];let b=existing.get(index);
    if(!b){b=doc.createElement('button');b.type='button';b.className='rack-item864';b.dataset.rackItem864=String(index);const label=doc.createElement('span');label.className='rack-tag864';label.textContent=format(localIndex+1);const pic=doc.createElement('span');pic.className='rack-photo864';pic.innerHTML=photo(r.id);const name=doc.createElement('span');name.className='rack-item-name864';name.textContent=r.name;const suspension=doc.createElement('span');suspension.className='rack-suspension901';const hook=doc.createElement('span');hook.className='rack-hook901';hook.setAttribute('aria-hidden','true');hook.innerHTML='<svg viewBox="0 0 28 28" focusable="false"><path d="M19 4a8 8 0 1 0 0 13" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M14 18v9" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg><i></i>';suspension.append(hook,pic);b.append(label,suspension,name);rail.append(b);newPhoto=true}
    keep.add(b);b.style.setProperty('--offset864',String(offset));b.style.setProperty('--distance864',String(Math.abs(offset)));const arc=showroomArc911(offset);b.style.setProperty('--arc-angle911',arc.tilt+'deg');b.style.setProperty('--arc-depth911',arc.depth+'px');b.style.setProperty('--arc-scale911',String(arc.scale));b.style.zIndex=String(10-Math.abs(offset));b.dataset.focus864=String(index===focus);b.dataset.package902=packageStyle912(r);b.tabIndex=index===focus?0:-1;b.setAttribute('aria-pressed',String(index===focus));b.setAttribute('aria-label',(index===focus?'Open ':'Focus ')+r.name+', '+r.price);
   }
   for(const b of [...rail.children])if(!keep.has(b))b.remove();
   if(animate&&anim())q('.rack-caption864')?.animate?.([{opacity:.55,translate:'0 7px'},{opacity:1,translate:'0 0'}],{duration:220,easing:'cubic-bezier(.2,.8,.2,1)'});
   updateLensButton();
   if(newPhoto)changedPhotos();
   
  }
  const swinging=new WeakMap();let dragAngle=0;
  function stopSwing(node){swinging.get(node)?.cancel();swinging.delete(node)}
  function dragSway(dx,velocity){dragAngle=rackImpulse901(dx,velocity);if(!anim())return;const shift=Math.max(-.85,Math.min(.85,dx*.55/Math.max(1,rail.querySelector('.rack-item864')?.offsetWidth||zone.clientWidth/3)));for(const item of rail.children){const offset=Number(item.style.getPropertyValue('--offset864'))||0;item.style.setProperty('--live-scale984',String(1-.18*Math.min(1.6,Math.abs(offset+shift))))}for(const node of rail.querySelectorAll('.rack-suspension901')){stopSwing(node);const distance=Number(node.parentElement.style.getPropertyValue('--distance864'))||0,weight=node.parentElement.dataset.package902==='rigid'?.36:.78;node.style.transform='rotate('+(dragAngle*weight*(1-distance*.12))+'deg)'}}
  function releaseSway(angle=0,velocity=0){for(const item of rail.children)item.style.removeProperty('--live-scale984');for(const node of rail.querySelectorAll('.rack-suspension901')){stopSwing(node);node.style.removeProperty('transform');if(anim()&&node.animate&&Math.abs(angle)+Math.abs(velocity)>1){const distance=Number(node.parentElement.style.getPropertyValue('--distance864'))||0;const weight=node.parentElement.dataset.package902==='rigid'?.36:.78;const a=node.animate(rackSway901(angle*weight*(1-distance*.12),velocity*weight*(1-distance*.12)),{duration:1050,easing:'linear',fill:'none'});swinging.set(node,a);a.finished.catch(()=>{}).finally(()=>{if(swinging.get(node)===a){swinging.delete(node);a.cancel()}})}}dragAngle=0}
  function go(i,keyboard=false){const group=indices(),next=group[rackIndex864(i,group.length)];if(next===undefined||next===focus)return;const direction=Math.sign(next-focus);focus=next;draw(true);if(!gesture&&!touch&&dragAngle===0)releaseSway(direction*5,direction*18);if(keyboard)rail.querySelector('[data-focus864=true]')?.focus({preventScroll:true})}
  function selectCategory(value,prefer=focus){category=value;const group=indices();focus=group.includes(prefer)?prefer:group[0]??0;const select=q('[data-explore-select867]');if(select)select.value=String(categories.indexOf(category));put('[data-explore-count867]',group.length+' products');if(view==='rack'||view==='shop'){put('.rack-head864 h2',category);put('.rack-head864 small',view==='shop'?'FEATURED RACK':'THE RACK / DISCOVER')}draw();if(view==='lineup')renderLineup();}
  function step(delta,keyboard=false){go(Math.max(0,indices().indexOf(focus))+delta,keyboard)}
  function drawBundle(){
   const b=rackBundle864(rows,selected,capacity),tray=q('[data-bundle-tray874]');const save=q('[data-bundle-save880]'),restore=q('[data-bundle-restore880]');if(save)save.disabled=!b.count||!draft880;if(restore)restore.disabled=!draft880?.has();put('[data-bundle-count864]',b.count+' / '+capacity+' selected');put('[data-bundle-total864]',money(b.cents/100));put('[data-bundle-heading874]',capacity+'-item preview');put('[data-bundle-note874]',b.count===capacity?'Basket complete · approved prices only':(capacity-b.count)+' more to fill this basket');const addButton=q('[data-bundle-add865]');if(addButton)addButton.disabled=b.count>=capacity;put('[data-shop-selected865]',b.count+' / '+capacity);for(const btn of rack.querySelectorAll('[data-add-choice865]'))btn.disabled=b.count>=capacity;
   if(tray){tray.dataset.capacity874=String(capacity);while(tray.children.length>capacity)tray.lastElementChild.remove();while(tray.children.length<capacity){const slot=doc.createElement('button');slot.type='button';slot.dataset.bundleSlot864=String(tray.children.length);tray.append(slot)}}
   for(const [i,slot] of [...rack.querySelectorAll('[data-bundle-slot864]')].entries()){
    const p=b.rows[i],same=p&&slot.dataset.product874===p.id;slot.disabled=!p;slot.setAttribute('aria-label',p?'Remove '+p.name+', '+p.price:'Empty slot '+(i+1));
    if(same)continue;
    slot.replaceChildren();if(p){slot.dataset.product874=p.id;const img=doc.createElement('span');img.className='bundle-photo864';img.innerHTML=photo(p.id);const name=doc.createElement('span');name.textContent=p.name;const price=doc.createElement('small');price.className='signature-slot-price912';price.textContent=p.price;const remove=doc.createElement('i');remove.className='signature-slot-remove912';remove.setAttribute('aria-hidden','true');remove.textContent='×';slot.append(img,name,price,remove);if(anim())slot.animate?.([{scale:.88,opacity:.6},{scale:1.025,opacity:1},{scale:1,opacity:1}],{duration:260,easing:'ease-out'})}
    else{delete slot.dataset.product874;slot.textContent=format(i+1)}
   }changedPhotos();
  }
  function addChoice(i,source){if(selected.length>=capacity||!rows[i])return;const start=source?.querySelector('.shop-photo865 img')?.getBoundingClientRect();selected.push(rows[i].id);drawBundle();const dest=q('[data-bundle-slot864="'+(selected.length-1)+'"] .bundle-photo864');if(start&&dest&&anim()&&start.width>0&&start.height>0){const end=dest.getBoundingClientRect();if(end.width>0&&end.height>0&&start.bottom>0&&start.top<win.innerHeight&&end.bottom>0&&end.top<win.innerHeight){const dx=start.left+start.width/2-end.left-end.width/2,dy=start.top+start.height/2-end.top-end.height/2,scale=Math.max(.35,Math.min(1.8,start.width/end.width));dest.animate?.([{transform:'translate('+dx+'px,'+dy+'px) scale('+scale+')',opacity:.45},{transform:'translate(0,0) scale(1.04)',opacity:1,offset:.86},{transform:'translate(0,0) scale(1)',opacity:1}],{duration:360,easing:'cubic-bezier(.22,.7,.23,1)',fill:'none'})}}}
  q('[data-bundle-size874]')?.addEventListener('change',e=>{const next=basketCapacity874(e.target.value);if(next<selected.length&&!win.confirm('Reduce basket size and remove the last '+(selected.length-next)+' selections?')){e.target.value=String(capacity);return}capacity=next;selected=resizeBasket874(selected,capacity);drawBundle()});
  function createCard(row,index){
   const card=doc.createElement('button');card.type='button';card.className='bundle-choice865';card.dataset.tone=row.tone||'forest';card.dataset.addChoice865=String(index);card.setAttribute('aria-label','Select '+row.name+' for preview basket');card.disabled=selected.length>=capacity;
   const pic=doc.createElement('span');pic.className='shop-photo865';pic.innerHTML=photo(row.id);const name=doc.createElement('strong');name.textContent=row.name;const price=doc.createElement('small');price.textContent=row.price;card.append(pic,name,price);return card;
  }
  function cards(kind){
   const host=q('[data-bundle-choices865]');if(!host||kind!=='bundle')return;const matches=bundleMatches869(rows,bundleQuery);bundlePage=Math.min(bundlePage,Math.max(0,Math.ceil(matches.length/pageSize)-1));const start=bundlePage*pageSize,end=Math.min(matches.length,start+pageSize);host.replaceChildren(...matches.slice(start,end).map(i=>createCard(rows[i],i)));if(!matches.length){const msg=doc.createElement('p');msg.textContent='No matching products';host.append(msg)}
   put('[data-bundle-page865]',(matches.length?start+1:0)+'–'+end+' / '+matches.length);
   q('[data-bundle-prev865]').disabled=bundlePage===0;q('[data-bundle-next865]').disabled=end>=matches.length;
   if(anim())host.animate?.([{opacity:.7,translate:'0 5px'},{opacity:1,translate:'0 0'}],{duration:180});changedPhotos();
  }
  q('[data-bundle-search869]')?.addEventListener('input',e=>{bundleQuery=e.target.value;bundlePage=0;cards('bundle')});
  const shelves=q('[data-shelves866]');let shelfObserver=null;
  const laneFrames=new Map(),laneHandlers=new Map();
  function updateLane911(track){laneFrames.delete(track);if(!track.isConnected||track.closest('[hidden]'))return;const bounds=track.getBoundingClientRect();if(!bounds.width)return;const items=[...track.querySelectorAll('.shelf-product866')];let closest=0,best=Infinity;for(const [i,b] of items.entries()){const r=b.getBoundingClientRect(),d=(r.left+r.width/2-(bounds.left+bounds.width/2))/Math.max(1,bounds.width/2);if(Math.abs(d)<best){closest=i;best=Math.abs(d)}if(Math.abs(d)<2){b.style.setProperty('--lane-tilt911',Math.max(-7,Math.min(7,d*5))+'deg');b.style.setProperty('--lane-rise911',Math.round(8*Math.min(1,Math.abs(d)))+'px');b.style.setProperty('--lane-scale911',String(1-.08*Math.min(1,Math.abs(d))))}}
  const section=track.closest('.lane903');if(!section)return;const progress=section.querySelector('[data-lane-position911]');if(progress)progress.textContent=format(closest+1)+' / '+format(items.length);section.style.setProperty('--lane-progress911',((closest+1)/Math.max(1,items.length)*100)+'%');}
  function scheduleLane911(track){if(!laneFrames.has(track))laneFrames.set(track,win.requestAnimationFrame(()=>updateLane911(track)))}
  // Signature shelves: native touch scroll, deliberate desktop drag and keyboard browsing.
  const laneAbort=new win.AbortController(),laneBlocked=new WeakMap();
  for(const track of shelves?.querySelectorAll('[data-shelf-track866]')||[]){
   const handler=()=>scheduleLane911(track);laneHandlers.set(track,handler);
   track.addEventListener('scroll',handler,{passive:true,signal:laneAbort.signal});scheduleLane911(track);
   let drag=null;
   const listen=(event,fn,options={})=>track.addEventListener(event,fn,{...options,signal:laneAbort.signal});
   listen('pointerdown',e=>{if(e.pointerType==='mouse'&&e.isPrimary&&e.button===0)drag={id:e.pointerId,x:e.clientX,y:e.clientY,left:track.scrollLeft,active:false}},{passive:true});
   listen('pointermove',e=>{
    if(!drag||drag.id!==e.pointerId)return;
    if(!(e.buttons&1)){if(drag.active)laneBlocked.set(track,win.performance.now()+350);delete track.dataset.dragSignature;drag=null;return}
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if(!drag.active&&Math.abs(dx)>9&&Math.abs(dx)>Math.abs(dy)*1.35){drag.active=true;track.dataset.dragSignature='true';try{track.setPointerCapture(e.pointerId)}catch{}}
    if(drag.active){track.scrollLeft=drag.left-dx;if(e.cancelable)e.preventDefault()}
   });
   const finish=e=>{if(!drag||drag.id!==e.pointerId)return;if(drag.active)laneBlocked.set(track,win.performance.now()+350);drag=null;delete track.dataset.dragSignature};
   for(const event of ['pointerup','pointercancel','lostpointercapture'])listen(event,finish);
   listen('pointerleave',e=>{if(!drag?.active)finish(e)},{passive:true});
   listen('click',e=>{if(e.detail!==0&&win.performance.now()<(laneBlocked.get(track)||0)){e.preventDefault();e.stopPropagation()}},{capture:true});
   listen('dragstart',e=>e.preventDefault());
   listen('keydown',e=>{if(e.target!==track||!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;e.preventDefault();track.scrollTo({left:e.key==='Home'?0:e.key==='End'?track.scrollWidth:track.scrollLeft+(e.key==='ArrowLeft'?-1:1)*track.clientWidth*.7,behavior:anim()?'smooth':'auto'})});
  }
  const laneResize=win.ResizeObserver?new win.ResizeObserver(entries=>{for(const e of entries)scheduleLane911(e.target)}):null;for(const track of laneHandlers.keys())laneResize?.observe(track);
  function mountShelf(node){if(node.dataset.loaded866)return;const r=rows[Number(node.dataset.shelfPhoto866)];if(!r)return;node.dataset.loaded866='1';node.innerHTML=photo(r.id);changedPhotos()}
  function observeShelves(){
   if(!shelves||shelves.hidden)return;
   if(!shelfObserver&&win.IntersectionObserver)shelfObserver=new win.IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting){mountShelf(e.target);shelfObserver.unobserve(e.target)}},{rootMargin:'120px'});
   for(const node of shelves.querySelectorAll('[data-shelf-photo866]:not([data-loaded866])')){if(shelfObserver)shelfObserver.observe(node);else mountShelf(node)}
  }
  q('[data-category-jump866]')?.addEventListener('change',e=>{const v=e.target.value;if(v==='')shelves.scrollIntoView({block:'start',behavior:anim()?'smooth':'auto'});else {const chosen=categories[Number(v)];if(view==='shop'&&chosen!==undefined)selectCategory(chosen);shelves.querySelector('[data-category-shelf866="'+Number(v)+'"]')?.scrollIntoView({block:'start',behavior:anim()?'smooth':'auto'})}});
  const zoom980=q('[data-luxe-zoom980]');function syncCompareZoom980(){const v=Math.min(160,Math.max(100,Number(zoom980?.value)||100));q('[data-compare-stage904]')?.style.setProperty('--luxe-zoom980',String(v/100));put('[data-luxe-zoom-value980]',v+'%')}zoom980?.addEventListener('input',syncCompareZoom980);
  function renderPins904(){
   const host=q('[data-compare-stage904]');if(!host)return;host.replaceChildren();put('[data-compare-title904]',category+' · Compare');put('[data-compare-status904]',pins904.length+' of 3 pinned · select products below');
   const amounts980=pins904.map(i=>rows[i]?.cents).filter(n=>Number.isSafeInteger(n)&&n>=0),min980=amounts980.length===pins904.length&&amounts980.length>1?Math.min(...amounts980):null;
   for(const i of pins904){const p=rows[i];if(!p)continue;const card=doc.createElement('article');card.className='compare-column904';const inspect=doc.createElement('button');inspect.type='button';inspect.dataset.inspectChoice865=String(i);inspect.className='compare-inspect904';inspect.setAttribute('aria-label','Inspect '+p.name);const picture=doc.createElement('span');picture.className='compare-photo904';picture.innerHTML=photo(p.id);const name=doc.createElement('strong');name.textContent=p.name;const size=doc.createElement('small');size.textContent=p.size||'Size not recorded';const price=doc.createElement('b');price.textContent=p.price;inspect.append(picture,name,size,price);const remove=doc.createElement('button');remove.type='button';remove.className='compare-pin904';remove.dataset.pin904=String(i);remove.setAttribute('aria-label','Unpin '+p.name);remove.textContent='Unpin';card.append(inspect);if(min980!==null){const difference=doc.createElement('small');difference.className='luxe-price-delta980';difference.textContent=p.cents===min980?'Lowest listed price':'+'+money((p.cents-min980)/100)+' vs lowest';card.append(difference)}card.append(remove);host.append(card)}
   if(!pins904.length){const p=doc.createElement('p');p.textContent='Choose products below to build a comparison.';host.append(p)}
   for(const b of rack.querySelectorAll('[data-lineup-track867] [data-pin904]')){const active=pins904.includes(Number(b.dataset.pin904));b.setAttribute('aria-pressed',String(active));b.textContent=active?'Pinned −':'Pin +';b.disabled=!active&&pins904.length>=3}
   syncCompareZoom980();changedPhotos();
  }
  function renderLineup(){
   const host=q('[data-lineup-track867]');if(!host)return;
   if(lineupCategory!==category){lineupObserver?.disconnect();lineupCategory=category;host.replaceChildren();const group=indices();pins904=[...new Set([focus,...group])].filter(i=>group.includes(i)).slice(0,2);
    for(const i of group){const r=rows[i],b=doc.createElement('button');b.type='button';b.className='lineup-card867';b.dataset.inspectChoice865=String(i);b.setAttribute('aria-label','Inspect '+r.name+', '+r.size+', '+r.price);
     const pic=doc.createElement('span');pic.className='lineup-photo867';pic.dataset.lineupPhoto867=String(i);const name=doc.createElement('strong');name.textContent=r.name;const size=doc.createElement('small');size.textContent=r.size;const price=doc.createElement('b');price.textContent=r.price;b.append(pic,name,size,price);const card=doc.createElement('article');card.className='compare-option904';const pin=doc.createElement('button');pin.type='button';pin.className='compare-pin904';pin.dataset.pin904=String(i);pin.setAttribute('aria-label','Pin or unpin '+r.name);card.append(b,pin);host.append(card);}
    const mount=node=>{if(node.dataset.loaded867)return;const r=rows[Number(node.dataset.lineupPhoto867)];if(!r)return;node.dataset.loaded867='1';node.innerHTML=photo(r.id);changedPhotos()};
    if(win.IntersectionObserver){lineupObserver=new win.IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting){mount(e.target);lineupObserver.unobserve(e.target)}},{root:host,rootMargin:'0px 150px'});for(const node of host.querySelectorAll('[data-lineup-photo867]'))lineupObserver.observe(node)}
    else for(const node of host.querySelectorAll('[data-lineup-photo867]'))mount(node);
   }
   renderPins904();
   const selectedCard=host.querySelector('[data-inspect-choice865="'+focus+'"]')?.closest('.compare-option904');if(selectedCard){host.scrollLeft=Math.max(0,selectedCard.offsetLeft-(host.clientWidth-selectedCard.offsetWidth)/2)}
  }
  const lineup=q('[data-lineup-track867]');let mouseDrag=null,lineupBlocked=0;
  lineup?.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button===0)mouseDrag={id:e.pointerId,x:e.clientX,left:lineup.scrollLeft,drag:false}},{passive:true});
  lineup?.addEventListener('pointermove',e=>{if(!mouseDrag||mouseDrag.id!==e.pointerId)return;const dx=e.clientX-mouseDrag.x;if(!mouseDrag.drag&&Math.abs(dx)>8){mouseDrag.drag=true;lineup.dataset.drag867='true';try{lineup.setPointerCapture(e.pointerId)}catch{}}if(mouseDrag.drag){lineup.scrollLeft=mouseDrag.left-dx;if(e.cancelable)e.preventDefault()}});
  function finishLineup(e){if(!mouseDrag||mouseDrag.id!==e.pointerId)return;if(mouseDrag.drag)lineupBlocked=win.performance.now()+350;mouseDrag=null;delete lineup.dataset.drag867}
  for(const ev of ['pointerup','pointercancel','lostpointercapture'])lineup?.addEventListener(ev,finishLineup);
  lineup?.addEventListener('keydown',e=>{if(e.target!==lineup||!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;e.preventDefault();lineup.scrollTo({left:e.key==='Home'?0:e.key==='End'?lineup.scrollWidth:lineup.scrollLeft+(e.key==='ArrowLeft'?-1:1)*lineup.clientWidth*.7,behavior:anim()?'smooth':'auto'})});
  q('[data-explore-select867]')?.addEventListener('change',e=>{const next=categories[Number(e.target.value)];if(next!==undefined)selectCategory(next)});
  function setView(next){
   if(!['rack','shop','bundle','lineup'].includes(next)||!q('[data-main865]')||mode==='checkout')return;
   view=catalogView867(next);rack.dataset.view865Active=view;
   for(const b of rack.querySelectorAll('[data-view865]'))b.setAttribute('aria-pressed',String(b.dataset.view865===view));
   q('[data-main865]').hidden=!['shop','rack'].includes(view);
   const explore=q('[data-explore-category867]');if(explore)explore.hidden=view==='bundle';
   for(const panel of rack.querySelectorAll('[data-panel865]'))panel.hidden=panel.dataset.panel865!==view;
   if(shelves){shelves.hidden=view!=='shop';if(shelves.hidden)shelfObserver?.disconnect();else {observeShelves();for(const track of laneHandlers.keys())scheduleLane911(track)}}
   if(['shop','rack','lineup'].includes(view))selectCategory(rows[focus].category);
   const picker=q('[data-bundle-picker865]');if(view==='bundle'&&picker){cards('bundle');if(!picker.options.length){for(const [i,r] of rows.entries()){const option=doc.createElement('option');option.value=String(i);option.textContent=r.name+' · '+r.price;picker.append(option)}}picker.value=String(focus);drawBundle()}
   const panel=view==='rack'?q('[data-main865]'):view==='shop'?shelves:q('[data-panel865="'+view+'"]');if(anim())panel?.animate?.([{opacity:.8,translate:'0 4px'},{opacity:1,translate:'0 0'}],{duration:180,easing:'ease-out'});
  }
  // Catalog quick actions reuse the existing preview basket and comparison state.
  rack.addEventListener('minimal-action925',e=>{if(mode==='checkout'||!rack.isConnected)return;const i=rows.findIndex(p=>p.id===e.detail?.id);if(i<0)return;const kind=e.detail?.kind;if(kind!=='basket'&&kind!=='compare')return;focus=i;category=rows[i].category;if(kind==='basket'){setView('bundle');if(selected.length<capacity)addChoice(i);else put('[data-bundle-status880]','Basket is full. Remove an item or increase the basket size.');q('[data-panel865="bundle"]')?.scrollIntoView({block:'start',behavior:anim()?'smooth':'auto'});}else{setView('lineup');if(!pins904.includes(i)){if(pins904.length>=3){put('[data-compare-status904]','Three products are pinned. Unpin a product before adding another.')}else{pins904.push(i);renderPins904()}}q('[data-panel865="lineup"]')?.scrollIntoView({block:'start',behavior:anim()?'smooth':'auto'})}});
  rack.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!rack.contains(b))return;
   if(b.hasAttribute('data-category-jump925')){const i=Number(b.dataset.categoryJump925),c=categories[i],target=q('[data-category-shelf866="'+i+'"]');if(c!==undefined&&target&&view==='shop'){const indices=categoryIndices867(rows,c);selectCategory(c,indices[0]);target.scrollIntoView({block:'start',behavior:anim()?'smooth':'auto'});target.querySelector('[data-shelf-track866]')?.focus({preventScroll:true})}return}
   if(b.hasAttribute('data-pin904')){const i=Number(b.dataset.pin904);if(view!=='lineup'||!indices().includes(i)||b.disabled||(b.closest('[data-lineup-track867]')&&e.detail!==0&&win.performance.now()<lineupBlocked))return;if(pins904.includes(i))pins904=pins904.filter(x=>x!==i);else if(pins904.length<3)pins904.push(i);renderPins904();if(!b.isConnected)q('[data-lineup-track867] [data-pin904="'+i+'"]')?.focus({preventScroll:true});return}
   if(b.hasAttribute('data-compare-category869')){const c=categories[Number(b.dataset.compareCategory869)];if(c!==undefined){const matching=categoryIndices867(rows,c);if(!matching.length)return;focus=matching.includes(focus)?focus:matching[0];category=c;setView('lineup');q('[data-panel865="lineup"]')?.scrollIntoView({block:'start',behavior:anim()?'smooth':'auto'})}return}
   if(b.hasAttribute('data-view865')){setView(b.dataset.view865);if(b.classList.contains('compare-back869'))rack.scrollIntoView({block:'start',behavior:anim()?'smooth':'auto'});return}
   if(b.hasAttribute('data-add-choice865')){addChoice(Number(b.dataset.addChoice865),b);return}
   if(b.hasAttribute('data-inspect-choice865')){const idx=Number(b.dataset.inspectChoice865);if(b.closest('[data-lineup-track867]')&&e.detail!==0&&win.performance.now()<lineupBlocked)return;if(rows[idx]){focus=idx;category=rows[idx].category;if(view==='shop')selectCategory(category,idx);open(rows[idx].id,b,mode)}return}
   if(b.hasAttribute('data-bundle-prev865')||b.hasAttribute('data-bundle-next865')){bundlePage=Math.max(0,Math.min(Math.ceil(bundleMatches869(rows,bundleQuery).length/pageSize)-1,bundlePage+(b.hasAttribute('data-bundle-next865')?1:-1)));cards('bundle');return}
   if(b.hasAttribute('data-bundle-add865')){addChoice(Number(q('[data-bundle-picker865]').value));return}
   if(b.hasAttribute('data-bundle-save880')){put('[data-bundle-status880]',draft880?.save(selected,capacity)?(draft880.durable?.()?'Preview kept in this tab, including refresh. Cleared on sign-out.':'Preview kept in memory only. No sale recorded.'):'Unable to keep preview.');drawBundle();return}
   if(b.hasAttribute('data-bundle-restore880')){const d=draft880?.read(rows);if(!d){put('[data-bundle-status880]','Saved products are not all in this view. Clear the search or open the full catalog.');return}selected=d.ids;capacity=d.capacity;const size=q('[data-bundle-size874]');if(size)size.value=String(capacity);drawBundle();put('[data-bundle-status880]','Preview restored at current prices.');return}
   if(b.hasAttribute('data-bundle-reset865')){selected=[];drawBundle();return}
   if(b.hasAttribute('data-rack-item864')){if(e.detail!==0&&win.performance.now()<blockedUntil)return;const i=Number(b.dataset.rackItem864);if(i===focus)open(rows[focus].id,b,mode);else go(indices().indexOf(i));return}
   if(b.hasAttribute('data-rack-open864'))open(rows[focus].id,b,mode);
   else if(b.hasAttribute('data-rack-add864'))add(rows[focus].id,rail.querySelector('[data-focus864=true]')||b);
   else if(b.hasAttribute('data-rack-prev864'))step(-1);
   else if(b.hasAttribute('data-rack-next864'))step(1);
   else if(b.hasAttribute('data-bundle-add864')&&selected.length<capacity){selected.push(rows[focus].id);drawBundle()}
   else if(b.hasAttribute('data-bundle-slot864')){const index=Number(b.dataset.bundleSlot864);selected.splice(index,1);drawBundle();if(b.disabled)q('[data-bundle-search869]')?.focus({preventScroll:true})}
  });
  range?.addEventListener('input',()=>go(Number(range.value)));
  zone.addEventListener('keydown',e=>{if(!['ArrowLeft','ArrowRight','Home','End','PageUp','PageDown'].includes(e.key))return;e.preventDefault();go(e.key==='Home'?0:e.key==='End'?indices().length-1:indices().indexOf(focus)+({ArrowLeft:-1,ArrowRight:1,PageUp:-5,PageDown:5}[e.key]||0),true)});
  zone.addEventListener('pointerdown',e=>{if(e.pointerType!=='touch'&&e.isPrimary&&e.button===0)gesture={id:e.pointerId,x:e.clientX,y:e.clientY,drag:false,lastX:e.clientX,lastAt:win.performance.now(),velocity:0}},{passive:true});
  zone.addEventListener('pointermove',e=>{if(!gesture||gesture.id!==e.pointerId)return;const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y;if(!gesture.drag&&Math.abs(dx)>10&&Math.abs(dx)>Math.abs(dy)*1.35){gesture.drag=true;try{zone.setPointerCapture(e.pointerId)}catch{}rack.dataset.drag864='true'}if(gesture.drag){const now=win.performance.now();gesture.velocity=(e.clientX-gesture.lastX)/Math.max(12,now-gesture.lastAt);gesture.lastX=e.clientX;gesture.lastAt=now;rail.style.setProperty('--drag864',Math.max(-90,Math.min(90,dx*.55))+'px');dragSway(dx,gesture.velocity);if(e.cancelable)e.preventDefault()}});
  function end(e,cancel=false){const g=gesture;if(!g||g.id!==e.pointerId)return;gesture=null;delete rack.dataset.drag864;rail.style.removeProperty('--drag864');if(!cancel&&g.drag){blockedUntil=win.performance.now()+400;step(rackSwipe864(e.clientX-g.x,e.clientY-g.y,zone.clientWidth))}releaseSway(cancel?0:dragAngle,cancel?0:g.velocity*42)}
  zone.addEventListener('pointerup',e=>end(e));zone.addEventListener('pointercancel',e=>end(e,true));zone.addEventListener('lostpointercapture',e=>end(e,true));
  zone.addEventListener('wheel',e=>{if(Math.abs(e.deltaX)<12||Math.abs(e.deltaX)<Math.abs(e.deltaY))return;e.preventDefault();const t=win.performance.now();if(t-wheelAt<140)return;wheelAt=t;step(Math.sign(e.deltaX))},{passive:false});
  // Touch uses explicit horizontal intent on iOS; vertical gestures stay native.
  let touch=null;
  zone.addEventListener('touchstart',e=>{touch=e.touches.length===1?{id:e.touches[0].identifier,x:e.touches[0].clientX,y:e.touches[0].clientY,drag:false,lastX:e.touches[0].clientX,lastAt:win.performance.now(),velocity:0}:null},{passive:true});
  zone.addEventListener('touchmove',e=>{if(!touch||e.touches.length!==1){touch=null;delete rack.dataset.drag864;rail.style.removeProperty('--drag864');releaseSway();return}const t=e.touches[0];if(t.identifier!==touch.id)return;const dx=t.clientX-touch.x,dy=t.clientY-touch.y;if(!touch.drag&&Math.abs(dy)>12&&Math.abs(dy)>Math.abs(dx)){touch=null;return}if(!touch.drag&&Math.abs(dx)>10&&Math.abs(dx)>Math.abs(dy)*1.35){touch.drag=true;rack.dataset.drag864='true'}if(touch.drag){if(e.cancelable)e.preventDefault();const now=win.performance.now();touch.velocity=(t.clientX-touch.lastX)/Math.max(12,now-touch.lastAt);touch.lastX=t.clientX;touch.lastAt=now;rail.style.setProperty('--drag864',Math.max(-100,Math.min(100,dx*.65))+'px');dragSway(dx,touch.velocity)}},{passive:false});
  zone.addEventListener('touchend',e=>{const g=touch;touch=null;delete rack.dataset.drag864;rail.style.removeProperty('--drag864');if(!g?.drag){releaseSway();return}const t=Array.from(e.changedTouches).find(p=>p.identifier===g.id);if(t){blockedUntil=win.performance.now()+400;step(rackSwipe864(t.clientX-g.x,t.clientY-g.y,zone.clientWidth));if(e.cancelable)e.preventDefault()}releaseSway(dragAngle,g.velocity*42)},{passive:false});
  zone.addEventListener('touchcancel',()=>{touch=null;delete rack.dataset.drag864;rail.style.removeProperty('--drag864');releaseSway()},{passive:true});
  const stopMotion=()=>{if(!anim())releaseSway()};const reduced=win.matchMedia('(prefers-reduced-motion: reduce)');reduced.addEventListener?.('change',stopMotion);doc.addEventListener('visibilitychange',stopMotion);
  // Disconnect lazy observers when a search/navigation replaces this rack.
  if(win.MutationObserver){const cleanup=new win.MutationObserver(()=>{if(!rack.isConnected){closeLens?.();shelfObserver?.disconnect();lineupObserver?.disconnect();reduced.removeEventListener?.('change',stopMotion);doc.removeEventListener('visibilitychange',stopMotion);for(const n of rail.querySelectorAll('.rack-suspension901'))stopSwing(n);resize?.disconnect();laneResize?.disconnect();laneAbort.abort();for(const [track,handler] of laneHandlers)track.removeEventListener('scroll',handler);for(const frame of laneFrames.values())win.cancelAnimationFrame(frame);laneFrames.clear();laneHandlers.clear();if(contactFrame)win.cancelAnimationFrame(contactFrame);cleanup.disconnect()}});cleanup.observe(doc.documentElement,{childList:true,subtree:true})}
  if(mode==='checkout')draw();else setView('shop');
 }
}

export function lensGeometry(width,height,naturalWidth,naturalHeight,x=.5,y=.5,zoom=2){
 if(!(width>0&&height>0&&naturalWidth>0&&naturalHeight>0))return null;
 const scale=Math.min(width/naturalWidth,height/naturalHeight),w=naturalWidth*scale,h=naturalHeight*scale;
 const clamp=v=>Math.max(0,Math.min(1,v));
 const px=(width-w)/2+w*clamp(x),py=(height-h)/2+h*clamp(y);
 return {px,py,w,h,left:((width-w)/2-px)*zoom,top:((height-h)/2-py)*zoom};
}

function openShowroomLens(doc,source,product,trigger){
 const dialog=doc.createElement('dialog');
 if(typeof dialog.showModal!=='function')return null;
 dialog.className='aura-tuft-dialog';dialog.setAttribute('aria-label',product.name+' photo lens');
 const el=(tag,cls,text)=>{const t=doc.createElement(tag);if(cls)t.className=cls;if(text)t.textContent=text;return t};
 const head=el('header','aura-tuft-dialog-heading'),titles=el('div'),title=el('h2','',product.name),pack=el('small','',[product.size,product.price].filter(Boolean).join(' · '));
 const close=el('button','aura-tuft-close','Close');close.type='button';titles.append(title,pack);head.append(titles,close);
 const stage=el('div','aura-tuft-lens-stage');stage.tabIndex=0;stage.setAttribute('role','group');stage.setAttribute('aria-label','Product photo. Drag or use arrow keys to move the lens.');
 const image=el('img'),detail=el('img'),glass=el('span','aura-tuft-glass');const src=source.currentSrc||source.src;
 image.alt=product.name;detail.alt='';image.draggable=false;detail.draggable=false;glass.setAttribute('aria-hidden','true');
 image.src=src;detail.src=src;glass.append(detail);stage.append(image,glass);
 const bar=el('label','aura-tuft-lens-range','Zoom');const slider=el('input');slider.type='range';slider.min='1.5';slider.max='3';slider.step='.25';slider.value='2';
 const output=el('output','','2×');output.setAttribute('aria-hidden','true');bar.append(slider,output);
 dialog.append(head,stage,bar);doc.body.append(dialog);
 let x=.5,y=.5,drag=null,closed=false;
 function paint(){
  const z=Number(slider.value),g=lensGeometry(stage.clientWidth,stage.clientHeight,source.naturalWidth,source.naturalHeight,x,y,z);if(!g)return;
  Object.assign(glass.style,{left:g.px+'px',top:g.py+'px'});
  Object.assign(detail.style,{width:g.w*z+'px',height:g.h*z+'px',left:'calc(50% + '+g.left+'px)',top:'calc(50% + '+g.top+'px)'});
  output.textContent=z+'×';slider.setAttribute('aria-valuetext',z+' times');
 }
 function move(e){const b=stage.getBoundingClientRect(),g=lensGeometry(b.width,b.height,source.naturalWidth,source.naturalHeight,x,y);if(!g)return;const clamp=v=>Math.max(0,Math.min(1,v));x=clamp((e.clientX-b.left-(b.width-g.w)/2)/g.w);y=clamp((e.clientY-b.top-(b.height-g.h)/2)/g.h);paint()}
 stage.addEventListener('pointerdown',e=>{if(!e.isPrimary||e.button!==0)return;e.preventDefault();stage.focus({preventScroll:true});drag=e.pointerId;stage.setPointerCapture(e.pointerId);move(e)});
 stage.addEventListener('pointermove',e=>{if(e.pointerId===drag||(e.pointerType==='mouse'&&drag===null))move(e)});
 stage.addEventListener('lostpointercapture',()=>{drag=null});
 stage.addEventListener('keydown',e=>{const dir={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1],Home:[0,0]}[e.key];if(!dir)return;e.preventDefault();const clamp=v=>Math.max(0,Math.min(1,v));x=e.key==='Home'?.5:clamp(x+dir[0]*.08);y=e.key==='Home'?.5:clamp(y+dir[1]*.08);paint()});
 slider.addEventListener('input',paint);
 const resize=doc.defaultView.ResizeObserver?new doc.defaultView.ResizeObserver(paint):null;resize?.observe(stage);
 function dispose(){if(closed)return;closed=true;resize?.disconnect();dialog.remove();if(trigger.isConnected)trigger.focus({preventScroll:true})}
 close.addEventListener('click',()=>dialog.close());
 dialog.addEventListener('close',dispose,{once:true});dialog.addEventListener('click',e=>{if(e.target===dialog){const b=dialog.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dialog.close()}});
 try{dialog.showModal();paint();close.focus({preventScroll:true});}catch{dispose();return null}
 return ()=>{if(dialog.open)dialog.close();dispose()};
}
