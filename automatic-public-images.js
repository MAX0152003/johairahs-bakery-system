/* V25: automatic public reference image recovery; no AI button or manual step. */
(()=>{
 const cache=new Map(),pending=new Set();
 const safe=s=>String(s||'').trim();
 const jobs=()=>[...document.querySelectorAll('.public-reference-card,.reference-product')].filter(el=>el.querySelector('.photo-empty')&&!el.dataset.imageLookupDone);
 async function fill(el){
  if(el.dataset.imageLookupDone)return;
  const name=safe(el.querySelector('.reference-row-copy strong,.reference-product h2')?.textContent);
  const pack=safe(el.querySelector('.reference-row-copy small,.reference-size')?.textContent).replace(/Variant unconfirmed|Product packaging reference/gi,'').split(' · ').pop().trim();
  if(name.length<4)return;
  el.dataset.imageLookupDone='true';
  const key=name+'|'+pack;
  if(!cache.has(key)){
   cache.set(key,(async()=>{try{
    const r=await fetch('/api/public-image?'+new URLSearchParams({name,pack}),{signal:AbortSignal.timeout(9000)});
    if(!r.ok)return null;const data=await r.json();return data?.image_url&&/^https:\/\//.test(data.image_url)?data:null;
   }catch{return null}})());
  }
  const data=await cache.get(key);if(!data)return;
  if(!el.isConnected)return;
  const empty=el.querySelector('.photo-empty');if(!empty)return;
  const img=document.createElement('img');img.className=empty.className.replace('photo-empty','').trim();img.src=data.image_url;img.alt=name+' · matched public product photo';img.loading='lazy';img.referrerPolicy='no-referrer';
  img.onerror=()=>{img.replaceWith(empty);el.dataset.imageLookupDone='failed'};
  empty.replaceWith(img);
  if(el.classList.contains('reference-product'))el.querySelector('.reference-stage')?.classList.replace('no-image','has-image');
  const note=document.createElement('small');note.className='auto-photo-source';note.textContent='Photo matched via '+data.image_source+' · verify packaging';
  (el.querySelector('.reference-row-copy')||el).append(note);
 }
 let timer;
 const observer=new MutationObserver(()=>{clearTimeout(timer);timer=setTimeout(()=>{for(const el of jobs().slice(0,24))fill(el)},140)});
 observer.observe(document.querySelector('#app')||document.body,{childList:true,subtree:true});
 document.addEventListener('error',e=>{const img=e.target;if(!(img instanceof HTMLImageElement)||!img.matches('.public-reference-card img,.reference-product img'))return;const card=img.closest('.public-reference-card,.reference-product');if(!card||card.dataset.imageLookupDone)return;const placeholder=document.createElement('span');placeholder.className='public-photo photo-empty';placeholder.setAttribute('aria-label','Image unavailable, searching matching public reference');img.replaceWith(placeholder);fill(card)},true);
 for(const el of jobs())fill(el);
})();
