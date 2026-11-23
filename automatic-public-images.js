/* V32: recover missing public product photos in cards AND body-level dialogs.
   Barcode/name/package matching is performed by the server. Never invent product art. */
(()=>{
 const cache=new Map();
 const rootSelector='.public-reference-card,.reference-product';
 const targetSelector='.public-photo';
 const safe=value=>String(value||'').trim();
 const https=value=>{
  try{
   const u=new URL(value),hosts={
    'store.iloilosupermart.com':'/wp-content/uploads/',
    'static.wixstatic.com':'/media/',
    'ddmmw-assets.s3.ap-southeast-1.amazonaws.com':'/products/',
    'cdn.store-assets.com':'/s/377840/i/',
    'assets.unileversolutions.com':'/v1/',
    'www.milo.com.ph':'/sites/default/files/',
    'media.staluciagrocers.com':'/products/',
    'ph-live-01.slatic.net':'/p/'
   };
   return u.protocol==='https:'&&!u.port&&!u.username&&!u.password&&Boolean(hosts[u.hostname]?.length)&&u.pathname.startsWith(hosts[u.hostname])&&
    (u.hostname!=='ph-live-01.slatic.net'||/^\/p\/[a-f0-9]{32}\.(?:jpe?g|png|webp)$/i.test(u.pathname));
  }catch{return false}
 };
 const canSearch=card=>{
  const slot=card.querySelector(targetSelector);
  if(!slot||!slot.classList.contains('photo-empty'))return false;
  const status=card.dataset.publicPhotoState;
  return status!=='pending'&&status!=='done'&&status!=='no-match'&&status!=='failed';
 };
 const evidence=card=>{
  const slot=card.querySelector(targetSelector);
  return {
   name:safe(slot?.dataset.publicName||card.querySelector('.reference-row-copy strong,.reference-product h2')?.textContent),
   pack:safe(slot?.dataset.publicPack||''),
   barcode:safe(slot?.dataset.publicBarcode||'')
  };
 };
 async function recover(card){
  if(!card.isConnected||!canSearch(card))return;
  const info=evidence(card);
  if(info.name.length<4&&!/^\d{8,14}$/.test(info.barcode))return;
  const key=info.barcode+'|'+info.name.toLowerCase()+'|'+info.pack.toLowerCase();
  card.dataset.publicPhotoState='pending';
  if(!cache.has(key))cache.set(key,(async()=>{
   try{
    const params=new URLSearchParams(info);
    const render='https://johairahs-bakery-ai-preview.onrender.com';
    const backup='https://johairahs-bakery-system.vercel.app';
    const sources=location.origin==='https://johairahs-bakery-preview.onrender.com'
     ?[render,backup,render]:[location.origin,render,backup,render];
    for(let i=0;i<sources.length;i++){
     const origin=sources[i];
     if(origin===render&&i>0)await new Promise(resolve=>setTimeout(resolve,1800));
     try{
      const r=await fetch(origin+'/api/public-image?'+params,
       {signal:AbortSignal.timeout(origin===render?12000:20000),
        credentials:'omit',headers:{Accept:'application/json'}});
      if(!r.ok||!/application\/json/i.test(r.headers.get('content-type')||''))continue;
      const data=await r.json();
      if(https(data?.image_url)&&['barcode','name_and_pack_size'].includes(data.image_match_basis))return data;
     }catch{/* Retry a second verified source after a Render cold start. */}
    }
    return null;
   }catch{return null}
  })());
  const data=await cache.get(key);
  if(!card.isConnected)return;
  const current=card.querySelector(targetSelector);
  if(!data||!current?.classList.contains('photo-empty')){card.dataset.publicPhotoState='no-match';return}
  const img=document.createElement('img');
  img.className=current.className.replace(/\bphoto-empty\b/g,'').trim();
  img.src=data.image_url;
  img.alt=info.name+' — independently matched public product photo';
  img.loading=card.classList.contains('reference-product')?'eager':'lazy';
  img.decoding='async';
  img.referrerPolicy='no-referrer';
  Object.assign(img.dataset,{publicName:info.name,publicPack:info.pack,publicBarcode:info.barcode,recovered:'yes'});
  img.addEventListener('error',()=>{
   if(!img.isConnected)return;
   const placeholder=document.createElement('span');
   placeholder.className=current.className;
   placeholder.setAttribute('aria-label','Public product photo unavailable');
   Object.assign(placeholder.dataset,{publicName:info.name,publicPack:info.pack,publicBarcode:info.barcode});
   img.replaceWith(placeholder);
   card.dataset.publicPhotoState='failed';
  },{once:true});
  card.dataset.publicPhotoState='done';
  current.replaceWith(img);
  const stage=card.querySelector('.reference-stage');
  stage?.classList.replace('no-image','has-image');
  const note=document.createElement('small');
  note.className='auto-photo-source';
  note.textContent='Matched photo · '+(data.image_source||'public source')+' · verify packaging';
  const destination=card.querySelector('.reference-row-copy')||stage||card;
  if(!destination.querySelector('.auto-photo-source'))destination.append(note);
 }
 // Limit source requests so public lookup stays responsive on mobile data.
 const waiting=[],queued=new WeakSet();let running=0;
 function pump(){
  while(running<3&&waiting.length){
   const card=waiting.shift();
   if(!card.isConnected||!canSearch(card))continue;
   running++;
   void recover(card).finally(()=>{running--;pump()});
  }
 }
 function scan(){
  for(const card of document.querySelectorAll(rootSelector)){
   if(!canSearch(card)||queued.has(card))continue;
   queued.add(card);
   waiting.push(card);
  }
  pump();
 }
 let timer;
 const observer=new MutationObserver(()=>{clearTimeout(timer);timer=setTimeout(scan,150)});
 // Product detail dialogs are appended to body, not inside #app.
 observer.observe(document.body,{subtree:true,childList:true});
 document.addEventListener('error',event=>{
  const img=event.target;
  if(!(img instanceof HTMLImageElement)||!img.matches('.public-photo'))return;
  const card=img.closest(rootSelector);
  if(!card)return;
  if(img.dataset.recovered==='yes'){card.dataset.publicPhotoState='failed';return}
  const placeholder=document.createElement('span');
  placeholder.className=img.className+' photo-empty';
  placeholder.setAttribute('aria-label','Photo loading failed; looking for a matched public photo');
  Object.assign(placeholder.dataset,{publicName:img.dataset.publicName||'',publicPack:img.dataset.publicPack||'',publicBarcode:img.dataset.publicBarcode||''});
  img.replaceWith(placeholder);
  delete card.dataset.publicPhotoState;
  void recover(card);
 },true);
 scan();
})();
