const CACHE='johairahs-shell-v16';
const SCRIPTS='johairahs-scripts-v16';
const STATIC=['/','/index.html','/style.css?v=16','/app.js?v=16','/product-tools.js','/catalog-tools.js','/avatar-crop.js','/gemini-lookup.js?v=15','/gemini-lookup.css?v=15','/config.js','/icon.svg','/icon-192.png','/icon-512.png','/apple-touch-icon.png','/manifest.webmanifest'];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(STATIC)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>![CACHE,SCRIPTS].includes(k)).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
 const req=event.request,url=new URL(req.url);
 if(req.method!=='GET')return;
 // Cache public ESM modules after the first online visit; no Auth, API, or account data is cached by the service worker.
 if(url.hostname==='esm.sh'&&req.destination==='script'){
  event.respondWith(caches.open(SCRIPTS).then(async cache=>{
   const cached=await cache.match(req);
   if(cached)return cached;
   const res=await fetch(req);
   if(res.ok)await cache.put(req,res.clone());return res;
  }));return;
 }
 if(url.origin!==self.location.origin||url.pathname.startsWith('/api/'))return;
 const shell=STATIC.includes(url.pathname+url.search)||STATIC.includes(url.pathname);
 if(!shell)return;
 event.respondWith(fetch(req).then(async res=>{
  if(res.ok){const cache=await caches.open(CACHE);await cache.put(req,res.clone());}
  return res;
 }).catch(async()=>await caches.match(req)||await caches.match(url.pathname)));
});
