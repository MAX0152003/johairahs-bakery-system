/* V177: bounded catalog photo loading, fallback and retry. */
(()=>{
 const selector='[data-catalog-photo]:not([data-qc-gate="1"])',pending=new Map(),retryAfter=new Map(),queued=new WeakSet(),active=new WeakSet(),watched=new WeakSet(),timers=new WeakMap(),queue=[];
 let running=0;
 const valid=u=>{try{const x=new URL(u);return x.protocol==='https:'&&!x.username&&!x.password&&!x.port}catch{return false}};
 const proxyHosts=new Set(['encrypted-tbn0.gstatic.com','down-ph.img.susercontent.com','down-vn.img.susercontent.com','images.openfoodfacts.org','images.openproductsfacts.org','images.openbeautyfacts.org','images.openpetfoodfacts.org','cdn.store-assets.com','store.iloilosupermart.com','media.staluciagrocers.com','ph-live-01.slatic.net','assets.unileversolutions.com','www.milo.com.ph','ddmmw-assets.s3.ap-southeast-1.amazonaws.com','www.rosepharmacy.com','images.freshop.ncrcloud.com','aice.co.id','cdn.buldak.com','primomart.ph']);
 const canProxy=url=>{try{return valid(url)&&proxyHosts.has(new URL(url).hostname)}catch{return false}};
 const clear=el=>{clearTimeout(timers.get(el));timers.delete(el)};
 const evidence=el=>({id:el.dataset.productId||'',revision:el.dataset.photoRevision||'',name:el.dataset.productName||'',barcode:el.dataset.productBarcode||'',pack:el.dataset.productPack||'',brand:el.dataset.productBrand||''});
 const knownImages={'4800888607126':'https://primomart.ph/cdn/shop/files/4800888607126_700x700.jpg?v=1754891011'};
 // Persist only successfully decoded verified recovery photos, by signed-in
 // account and exact product identity; never overwrite owner-locked sources.
 const recoveryKey=info=>[info.id,info.revision,info.barcode,info.name,info.pack,info.brand].join('|');
 const accountKey=()=>{const id=window.JohairahOfflineUserId?.();return /^[a-f0-9-]{20,40}$/i.test(String(id||''))?'jhb-catalog-recovered-v177:'+id:''};
 function saved(info){try{const k=accountKey();if(!k)return '';const v=JSON.parse(localStorage.getItem(k)||'{}')[recoveryKey(info)];return v&&valid(v.url)?v.url:''}catch{return ''}}
 function remember(info,url){try{const k=accountKey();if(!k||!valid(url))return;const values=JSON.parse(localStorage.getItem(k)||'{}');values[recoveryKey(info)]={url,at:Date.now()};const keys=Object.keys(values);for(const old of keys.slice(0,Math.max(0,keys.length-350)))delete values[old];localStorage.setItem(k,JSON.stringify(values));navigator.serviceWorker?.controller?.postMessage({type:'JHB_CACHE_CATALOG_IMAGES_V68',urls:[url]})}catch{}}
 function forget(info,url){try{const k=accountKey();if(!k)return;const values=JSON.parse(localStorage.getItem(k)||'{}'),id=recoveryKey(info);if(values[id]?.url===url){delete values[id];localStorage.setItem(k,JSON.stringify(values))}}catch{}}
 const keyOf=(el,info)=>[window.JohairahOfflineUserId?.()||'',info.id,info.revision,info.name,info.barcode,info.pack,info.brand,el.dataset.cutoutSource||''].join('|');
 const allowed=()=>navigator.onLine&&document.visibilityState==='visible'&&window.JohairahPhotoMaintenanceAllowed?.()===true;
 const retryKey=()=>accountKey()?accountKey()+':retries':'';
 function attempts(key){try{return JSON.parse(localStorage.getItem(retryKey())||'{}')[key]||null}catch{return null}}
 function canRetry(key){const r=attempts(key);return !r||r.count<3&&Date.now()>=r.next}
 function recordFailure(key){try{const storageKey=retryKey();if(!storageKey)return;const all=JSON.parse(localStorage.getItem(storageKey)||'{}'),count=Math.min(3,(all[key]?.count||0)+1);all[key]={count,next:Date.now()+[60000,900000,86400000][count-1]};const keys=Object.keys(all);for(const old of keys.slice(0,Math.max(0,keys.length-600)))delete all[old];localStorage.setItem(storageKey,JSON.stringify(all));}catch{}}
 function clearFailure(key){try{const k=retryKey(),all=JSON.parse(localStorage.getItem(k)||'{}');delete all[key];if(k)localStorage.setItem(k,JSON.stringify(all))}catch{}}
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
  if(mode==='offline-cutout')img.classList.add('photo-cutout-applied');
  img.alt=(el.dataset.productName||'Product')+' photo';img.loading='eager';img.decoding='async';img.referrerPolicy='no-referrer';
  el.replaceWith(img);img.src=url;watch(img);
 }
 async function evict(url){if(!valid(url)||!('caches' in window))return;try{const c=await caches.open('johairahs-product-images-v81');await c.delete(url,{ignoreVary:true})}catch{}}
 function fail(el){
  if(!el.isConnected||el.dataset.j550LocalRecovery==='1')return;clear(el);
  const source=el.dataset.cutoutSource||el.getAttribute('src')||'',url=source.replace(/#jhb-photo-rev=[a-z0-9]+$/i,''),rev=source.match(/#jhb-photo-rev=([a-z0-9]+)$/i)?.[1]||'',mode=el.dataset.photoAttempt||'original';
  if(!navigator.onLine&&mode==='offline-cutout'){placeholder(el);return;}
  if(!navigator.onLine){const span=placeholder(el);if(span){span.dataset.photoFailedUrl=url;void Promise.resolve(window.JohairahCachedPhoto?.(source)).then(visual=>{if(visual&&span.isConnected){install(span,visual,'offline-cutout',source);}else if(span.isConnected)enqueue(span)}).catch(()=>{});}return}
  if(mode==='original'&&el.dataset.photoBackup&&el.getAttribute('src')===el.dataset.photoBackup&&valid(url)){void evict(el.dataset.photoBackup);install(el,source,'original',source);return}
  if((mode==='original'||mode==='recovered')&&valid(url)){
   void evict(url);
   if(canProxy(url)){install(el,'/api/image-proxy?url='+encodeURIComponent(url)+(rev?'&rev='+rev:''),mode==='recovered'?'recovered-proxy':'proxy',source);return}
  }
  const span=placeholder(el);if(!span)return;
  if(mode==='recovered'||mode==='recovered-proxy'){forget(evidence(span),url);span.dataset.photoFailedUrl=url;const info=evidence(span);retryAfter.set(keyOf(span,info),Date.now()+60000);}
  if(span.dataset.photoLocked==='1'){span.dataset.photoFailedUrl=source;return;}
  enqueue(span);
 }
 function watch(el){
  if(watched.has(el)||!el.isConnected)return;watched.add(el);
  if(el.complete&&el.naturalWidth>0)return;
  if(el.loading==='lazy'&&!el.getBoundingClientRect().width)return;
  timers.set(el,setTimeout(()=>{if(el.isConnected&&(!el.complete||!el.naturalWidth))fail(el)},10000));
 }
 async function recover(el){
  if(!el.isConnected)return;
  const source=el.dataset.cutoutSource||'',local=source&&await Promise.resolve(window.JohairahCachedPhoto?.(source)).catch(()=>null);if(local&&el.isConnected){install(el,local,'offline-cutout',source);return}
  const status=window.JohairahPhotoStatus?.(source);if(status&&(status.kind||status.status==='owner-review'))return;
  if(!allowed())return;
  if(el.dataset.photoLocked==='1'){if(valid(source)){const k=keyOf(el,evidence(el));if(canRetry(k)&&(retryAfter.get(k)||0)<=Date.now()){recordFailure(k);retryAfter.set(k,Date.now()+120000);install(el,valid(el.dataset.photoBackup)?el.dataset.photoBackup:source,'original',source)}}return;}
  const info=evidence(el);if(info.name.length<4&&!/^\d{8,14}$/.test(info.barcode))return;
  if(info.barcode&&!/^\d{8,14}$/.test(info.barcode))info.barcode='';
  const cached=saved(info);if(cached&&cached!==el.dataset.photoFailedUrl){install(el,cached,'recovered',cached);return}
  if(!navigator.onLine)return;
  const k=keyOf(el,info),now=Date.now();if((retryAfter.get(k)||0)>now||!canRetry(k)||!allowed())return;
  if(!pending.has(k)){
   const job=(async()=>{
    const exclude=el.dataset.photoFailedUrl||el.dataset.cutoutSource||'';
    const known=knownImages[info.barcode];if(known&&known!==exclude)return known;
    for(const [host,fast] of [[location.origin,'1'],[location.origin,'0'],['https://johairahs-bakery-ai-preview.onrender.com','1']]){
     const qs=new URLSearchParams({name:info.name,barcode:info.barcode,pack:info.pack,brand:info.brand,fields:'image',fast,exclude:valid(exclude)?exclude:''});
     try{const response=await fetch(host+'/api/public-image?'+qs,{signal:AbortSignal.timeout(9000),credentials:'omit',headers:{Accept:'application/json'}});
      if(!response.ok)continue;const result=await response.json();
      if(valid(result.image_url)&&result.image_url!==exclude&&['barcode','name_and_pack_size'].includes(result.image_match_basis))return result.image_url;
     }catch{}
    }return '';
   })();pending.set(k,job);void job.finally(()=>{if(pending.get(k)===job)pending.delete(k)});
  }
  const url=await pending.get(k);if(!el.isConnected)return;
  if(url){clearFailure(k);install(el,url,'recovered',url);return}
  recordFailure(k);retryAfter.set(k,Date.now()+120000);if(retryAfter.size>700)retryAfter.delete(retryAfter.keys().next().value);
  el.textContent='Photo unavailable';el.setAttribute('aria-label','No verified product photo found; review required');
 }
 function pump(){while(running<1&&queue.length){const el=queue.shift();queued.delete(el);if(!el.isConnected)continue;running++;active.add(el);void recover(el).finally(()=>{active.delete(el);running--;pump()})}}
 function enqueue(el){if(queued.has(el)||active.has(el))return;queued.add(el);queue.push(el);pump()}
 const observer=typeof IntersectionObserver==='function'?new IntersectionObserver(entries=>{for(const e of entries){if(!e.isIntersecting)continue;observer.unobserve(e.target);if(e.target instanceof HTMLImageElement)watch(e.target);else enqueue(e.target)}},{rootMargin:'220px'}):null;
 function scan(){for(const el of document.querySelectorAll(selector)){if(el instanceof HTMLImageElement){if(el.complete&&el.naturalWidth>0)continue;if(observer)observer.observe(el);else watch(el)}else if(el.classList.contains('photo-empty')){if(observer)observer.observe(el);else enqueue(el)}}}
 document.addEventListener('load',e=>{if(e.target instanceof HTMLImageElement&&e.target.matches(selector)){const el=e.target;clear(el);if(['recovered','recovered-proxy'].includes(el.dataset.photoAttempt)&&el.naturalWidth>0&&el.dataset.photoLocked!=='1')remember(evidence(el),el.dataset.cutoutSource)}},true);
 document.addEventListener('error',e=>{const el=e.target;if(el instanceof HTMLImageElement&&el.matches(selector)&&el.dataset.j550LocalRecovery!=='1')fail(el)},true);
 let timer;new MutationObserver(()=>{clearTimeout(timer);timer=setTimeout(scan,200)}).observe(document.documentElement,{subtree:true,childList:true});
 window.addEventListener('jhb-photo-replaced',e=>{const id=e.detail?.productId;if(!id)return;try{const k=accountKey(),values=JSON.parse(localStorage.getItem(k)||'{}');for(const key of Object.keys(values))if(key.startsWith(id+'|'))delete values[key];localStorage.setItem(k,JSON.stringify(values));}catch{}for(const k of [...retryAfter.keys()])if(k.includes(id))retryAfter.delete(k);});
 window.addEventListener('online',()=>{scan()});
 // Page entry and actual changes schedule recovery. No independent periodic repair loop.
 scan();
})();
