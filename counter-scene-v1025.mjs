// Original bakery adaptation: existing approved products and permissions are authoritative.
const make=(doc,tag,klass,text)=>{const el=doc.createElement(tag);if(klass)el.className=klass;if(text)el.textContent=text;return el};
const button=(doc,klass,text)=>{const b=make(doc,'button',klass,text);b.type='button';return b};
const slots=[
 ['21%','26%','-17deg'],['53%','26%','13deg'],['79%','33%','-11deg'],
 ['29%','70%','12deg'],['64%','68%','-11deg'],['86%','72%','9deg']
];
export function mountCounterScene1025(stage,items,{open,add,browse,motion=()=>true}={}){
 if(!stage||stage.querySelector('[data-counter-scene]')||!Array.isArray(items)||items.length<2)return false;
 const doc=stage.ownerDocument,seen=new Set();
 const rows=items.filter(x=>x?.id&&x.image&&x.name&&x.category&&!seen.has(x.id)&&seen.add(x.id)).slice(0,6);
 if(rows.length<2)return false;
 const scene=make(doc,'section','counter-scene1025');scene.dataset.counterScene='';scene.setAttribute('aria-label','Explore products on Johairah’s counter');
 const copy=make(doc,'div','counter-copy1025'), label=make(doc,'span','counter-eyebrow1025','Johairah’s · Shop floor');
 const head=make(doc,'h2','counter-head1025');head.append('Fresh finds.',doc.createElement('br'));head.append(make(doc,'em','','Every day.'));
 const blurb=make(doc,'p','',typeof add==='function'?'Pick products to build an order.':'Explore the products on your counter.');
 const actions=make(doc,'div','counter-actions1025');
 const shop=button(doc,'counter-primary1025','Browse all products');shop.addEventListener('click',()=>browse?.(shop));
 const view=button(doc,'counter-secondary1025','View product details');view.disabled=true;
 actions.append(shop,view);copy.append(label,head,blurb,actions);
 const panel=make(doc,'div','counter-panel1025'),categories=make(doc,'div','counter-categories1025');
 categories.setAttribute('role','group');categories.setAttribute('aria-label','Counter categories');
 const board=make(doc,'div','counter-board1025');board.setAttribute('role','group');board.setAttribute('aria-label','Products on the counter');
 const tray=make(doc,'div','counter-tray1025'),meta=make(doc,'div','counter-meta1025');
 meta.append(make(doc,'small','counter-eyebrow1025','Your picks'));const count=make(doc,'strong','','0 selected');count.setAttribute('aria-live','polite');meta.append(count);
 const pills=make(doc,'div','counter-pills1025');pills.setAttribute('aria-label','Selected products');
 const send=typeof add==='function'?button(doc,'counter-primary1025','Add to checkout'):null;
 if(send)send.disabled=true;
 tray.append(meta,pills);if(send)tray.append(send);
 panel.append(categories,board,tray);scene.append(copy,panel);
 const picks=new Set();let active='',category=null,skipClickUntil=0,drawnCategory;
 const visible=()=>rows.filter(x=>category===null||x.category===category);
 const boardButtons=new Map(),categoryButtons=new Map();
 const sync=()=>{
  if(drawnCategory!==category){drawnCategory=category;head.replaceChildren(doc.createTextNode(category||'Fresh finds.'),doc.createElement('br'),make(doc,'em','',category?'On the counter.':'Every day.'));}
  for(const [key,b] of categoryButtons)b.setAttribute('aria-pressed',String(key===category));
  for(const row of rows){const b=boardButtons.get(row.id);b.hidden=category!==null&&row.category!==category;b.setAttribute('aria-pressed',String(picks.has(row.id)));b.classList.toggle('counter-focused1025',row.id===active);}
  view.disabled=!active;count.textContent=picks.size+' selected';
  pills.replaceChildren(...rows.filter(r=>picks.has(r.id)).map(row=>{
   const b=button(doc,'counter-pick1025',row.name+(row.size?' · '+row.size:'')+' ×');b.setAttribute('aria-label','Remove '+row.name+(row.size?' '+row.size:''));
   b.addEventListener('click',()=>{picks.delete(row.id);sync();const source=boardButtons.get(row.id);(source?.hidden?categoryButtons.get(category):source)?.focus()});
   return b;
  }));
  if(send)send.disabled=picks.size===0;
 };
 for(const cat of [null,...new Set(rows.map(r=>r.category))]){
  const b=button(doc,'counter-chip1025',cat??'All products');
  b.addEventListener('click',()=>{category=cat;const list=visible();if(!list.some(r=>r.id===active))active=list[0]?.id??'';sync()});
  categoryButtons.set(cat,b);categories.append(b);
 }
 rows.forEach((row,i)=>{
  const b=button(doc,'counter-object1025','');const [x,y,a]=slots[i];
  b.style.setProperty('--counter-x',x);b.style.setProperty('--counter-y',y);b.style.setProperty('--counter-rotate',a);b.setAttribute('aria-label','Select '+row.name+(row.size?' '+row.size:'')+(row.price?', '+row.price:''));
  const img=make(doc,'img','counter-product1025');img.src=row.image;img.alt='';img.decoding='async';img.draggable=false;
  const name=make(doc,'span','counter-object-label1025',row.name);b.title=row.name+(row.size?' · '+row.size:'');
  img.addEventListener('error',()=>{img.remove();b.dataset.unavailable='';name.title='Image unavailable'});
  b.addEventListener('click',event=>{if(event.detail>0&&performance.now()<skipClickUntil)return;active=row.id;if(picks.has(row.id))picks.delete(row.id);else picks.add(row.id);sync()});
  b.addEventListener('focus',()=>{active=row.id;sync()});
  boardButtons.set(row.id,b);b.append(img,name);board.append(b);
 });
 scene.dataset.counterMotion=motion()?'on':'off';
 scene.addEventListener('keydown',e=>{
  if(!board.contains(e.target)||!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
  const ids=visible().map(r=>r.id);if(!ids.length)return;
  const index=ids.indexOf(active);const next=e.key==='Home'?0:e.key==='End'?ids.length-1:(index+(e.key==='ArrowLeft'?-1:1)+ids.length)%ids.length;
  e.preventDefault();boardButtons.get(ids[next])?.focus();
 });
 let start;
 board.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse')start=[e.clientX,e.clientY]});
 board.addEventListener('pointercancel',()=>{start=undefined});
 board.addEventListener('pointerup',e=>{
  if(!start)return;const dx=e.clientX-start[0],dy=e.clientY-start[1];start=undefined;
  if(Math.abs(dx)<40||Math.abs(dx)<=Math.abs(dy))return;skipClickUntil=performance.now()+350;
  const ids=visible().map(r=>r.id);if(!ids.length)return;const at=Math.max(0,ids.indexOf(active));
  active=ids[(at+(dx<0?1:-1)+ids.length)%ids.length];sync();
 });
 board.addEventListener('pointermove',e=>{
  if(!motion()||e.pointerType!=='mouse')return;const rect=board.getBoundingClientRect();
  board.style.setProperty('--beam-x',String(Math.round((e.clientX-rect.left)/Math.max(1,rect.width)*100))+'%');
  board.style.setProperty('--beam-y',String(Math.round((e.clientY-rect.top)/Math.max(1,rect.height)*100))+'%');
 });
 view.addEventListener('click',()=>{if(active)open?.(active,view)});
 send?.addEventListener('click',()=>{if(picks.size)add?.([...picks])});
 active=rows[0].id;sync();stage.prepend(scene);stage.dataset.counterReady='';return true;
}
