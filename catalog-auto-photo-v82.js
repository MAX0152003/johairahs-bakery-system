/* V173: bounded catalog photo loading, fallback and retry. */
(()=>{
 const selector='[data-catalog-photo]',pending=new Map(),retryAfter=new Map(),queued=new WeakSet(),active=new WeakSet(),watched=new WeakSet(),timers=new WeakMap(),queue=[];
 let running=0;
 const valid=u=>{try{const x=new URL(u);return x.protocol==='https:'&&!x.username&&!x.password&&!x.port}catch{return false}};
 const proxyHosts=new Set(['encrypted-tbn0.gstatic.com','down-ph.img.susercontent.com','down-vn.img.susercontent.com','images.openfoodfacts.org','images.openproductsfacts.org','images.openbeautyfacts.org','images.openpetfoodfacts.org','cdn.store-assets.com','store.iloilosupermart.com','media.staluciagrocers.com','ph-live-01.slatic.net','assets.unileversolutions.com','www.milo.com.ph','ddmmw-assets.s3.ap-southeast-1.amazonaws.com','www.rosepharmacy.com','images.freshop.ncrcloud.com','aice.co.id','cdn.buldak.com']);
 const canProxy=url=>{try{return valid(url)&&proxyHosts.has(new URL(url).hostname)}catch{return false}};
 const clear=el=>{clearTimeout(timers.get(el));timers.delete(el)};
 const evidence=el=>({name:el.dataset.productName||'',barcode:el.dataset.productBarcode||'',pack:el.dataset.productPack||'',brand:el.dataset.productBrand||''});
 const keyOf=(el,info)=>[window.JohairahOfflineUserId?.()||'',info.name,info.barcode,info.pack,info.brand,el.dataset.cutoutSource||''].join('|');
 function placeholder(el){
  clear(el);if(!el.isConnected)return null;
  const span=document.createElement('span');span.className=el.className.replace(/\bphoto-cutout-applied\b|\bphoto-crop-only\b|\bphoto-targeted-repair\b/g,'')+' photo-empty';
  Object.assign(span.dataset,el.dataset);
  span.setAttribute('aria-label','Product photo unavailable');span.textContent='Photo unavailable';
  el.replaceWith(span);return span;
 }
 function install(el,url,mode,source=url){
  if(!el.isConnected)return;
  clear(el);const img=document.createElement('img');
  img.className=el.className.replace(/\bphoto-empty\b|\bphoto-cutout-applied\b|\bphoto-crop-only\b|\bphoto-targeted-repair\b/g,'').trim();
  Object.assign(img.dataset,el.dataset,{photoAttempt:mode,cutoutSource:source});
  img.alt=(el.dataset.productName||'Product')+' photo';img.loading='eager';img.decoding='async';img.referrerPolicy='no-referrer';
  el.replaceWith(img);img.src=url;watch(img);
 }
 async function evict(url){if(!valid(url)||!('caches' in window))return;try{const c=await caches.open('johairahs-product-images-v81');await c.delete(url,{ignoreVary:true})}catch{}}
 function fail(el){
  if(!el.isConnected)return;clear(el);
  const url=el.dataset.cutoutSource||el.getAttribute('src')||'',mode=el.dataset.photoAttempt||'original';
  if(!navigator.onLine){placeholder(el);return}
  if((mode==='original'||mode==='recovered')&&valid(url)){
   void evict(url);
   if(canProxy(url)){install(el,'/api/image-proxy?url='+encodeURIComponent(url),mode==='recovered'?'recovered-proxy':'proxy',url);return}
  }
  const span=placeholder(el);if(!span)return;
  if(mode==='recovered'||mode==='recovered-proxy'){span.dataset.photoFailedUrl=url;const info=evidence(span);retryAfter.set(keyOf(span,info),Date.now()+60000);}
  if(span.dataset.photoLocked==='1')return;
  enqueue(span);
 }
 function watch(el){
  if(watched.has(el)||!el.isConnected)return;watched.add(el);
  if(el.complete&&el.naturalWidth>0)return;
  el.loading='eager';timers.set(el,setTimeout(()=>{if(el.isConnected&&(!el.complete||!el.naturalWidth))fail(el)},10000));
 }
 async function recover(el){
  if(!el.isConnected||!navigator.onLine||el.dataset.photoLocked==='1')return;
  const info=evidence(el);if(info.name.length<4&&!/^\d{8,14}$/.test(info.barcode))return;
  if(info.barcode&&!/^\d{8,14}$/.test(info.barcode))info.barcode='';
  const k=keyOf(el,info),now=Date.now();if((retryAfter.get(k)||0)>now)return;
  el.textContent='Finding photo…';el.setAttribute('aria-label','Finding verified product photo');
  if(!pending.has(k)){
   const job=(async()=>{
    const exclude=el.dataset.photoFailedUrl||el.dataset.cutoutSource||'';
    const qs=new URLSearchParams({...info,fields:'image',fast:'1',exclude:valid(exclude)?exclude:''});
    for(const host of [...new Set([location.origin,'https://johairahs-bakery-ai-preview.onrender.com'])]){
     try{const response=await fetch(host+'/api/public-image?'+qs,{signal:AbortSignal.timeout(9000),credentials:'omit',headers:{Accept:'application/json'}});
      if(!response.ok)continue;const result=await response.json();
      if(valid(result.image_url)&&result.image_url!==exclude&&['barcode','name_and_pack_size'].includes(result.image_match_basis))return result.image_url;
     }catch{}
    }return '';
   })();pending.set(k,job);void job.finally(()=>{if(pending.get(k)===job)pending.delete(k)});
  }
  const url=await pending.get(k);if(!el.isConnected)return;
  if(url){install(el,url,'recovered',url);return}
  retryAfter.set(k,Date.now()+120000);if(retryAfter.size>700)retryAfter.delete(retryAfter.keys().next().value);
  el.textContent='Photo unavailable';el.setAttribute('aria-label','No verified product photo found; will retry online');
 }
 function pump(){while(running<3&&queue.length){const el=queue.shift();queued.delete(el);if(!el.isConnected)continue;running++;active.add(el);void recover(el).finally(()=>{active.delete(el);running--;pump()})}}
 function enqueue(el){if(queued.has(el)||active.has(el)||!navigator.onLine||el.dataset.photoLocked==='1')return;queued.add(el);queue.push(el);pump()}
 const observer=typeof IntersectionObserver==='function'?new IntersectionObserver(entries=>{for(const e of entries){if(!e.isIntersecting)continue;observer.unobserve(e.target);if(e.target instanceof HTMLImageElement)watch(e.target);else enqueue(e.target)}},{rootMargin:'220px'}):null;
 function scan(){for(const el of document.querySelectorAll(selector)){if(el instanceof HTMLImageElement){if(el.complete&&el.naturalWidth>0)continue;if(observer)observer.observe(el);else watch(el)}else if(el.classList.contains('photo-empty')){if(observer)observer.observe(el);else enqueue(el)}}}
 document.addEventListener('load',e=>{if(e.target instanceof HTMLImageElement&&e.target.matches(selector))clear(e.target)},true);
 document.addEventListener('error',e=>{const el=e.target;if(el instanceof HTMLImageElement&&el.matches(selector))fail(el)},true);
 let timer;new MutationObserver(()=>{clearTimeout(timer);timer=setTimeout(scan,200)}).observe(document.documentElement,{subtree:true,childList:true});
 window.addEventListener('online',()=>{retryAfter.clear();scan()});
 setInterval(()=>{if(document.visibilityState==='visible'&&navigator.onLine)scan()},30000);
 scan();
})();
