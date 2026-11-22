const CACHE='johairahs-shell-v66';
const SCRIPTS='johairahs-scripts-v66';
const STATIC=[
 '/','/index.html','/manifest.webmanifest','/icon.svg',
 '/apple-touch-icon.png','/style.css?v=17','/gemini-lookup.css?v=15','/ui-refinement-v18.css?v=18',
 '/ui-refinement-v19.css?v=19','/automatic-search-quality.css?v=22','/ui-refinement-v23.css?v=23','/staff-product-drafts.css?v=24',
 '/ui-refinement-v26.css?v=26','/workflow-ui-v27.css?v=27','/public-proposal-v28.css?v=28','/ui-v30.css?v=30',
 '/catalog-uniform-v31.css?v=31','/ui-integration-v32.css?v=43','/catalog-photo-v33.css?v=33','/chatgpt-readiness-v35.css?v=35',
 '/catalog-full-image-v36.css?v=36','/catalog-image-v37.css?v=38','/config.js','/free-ai-mode.js?v=34',
 '/app.js?v=66','/automatic-search-quality.js?v=22','/workflow-ui-v27.js?v=27',
 '/smart-search-v30.js?v=30','/catalog-photo-studio-v33.js?v=36','/catalog-photo-lightbox-v33.js?v=33','/chatgpt-readiness-v35.js?v=35',
 '/product-image-ai-v37.js?v=38','/icon-192.png','/icon-512.png','/product-tools.js',
 '/catalog-tools.js','/smart-operations-v62.mjs','/smart-packaging-v63.mjs','/catalog-smart-v61.mjs','/avatar-crop.js','/product-assist.js','/scan-assist.js','/brand-directory-v57.js',
 '/saved-barcode-scans.js','/saved-barcode-scans.css?v=55',
 '/staff-product-drafts.js?v=66','/receipt-cost-assist.js?v=49', '/staff-estimate-approval.js?v=66','/staff-estimate-evidence-v59.js',
 '/product-modals-v44.css?v=44','/public-reference-v45.css?v=45','/product-search-v46.css?v=46', '/staff-estimate-restored-v49.css?v=49','/receipt-pricing-v49.css?v=49','/review-history-v51.css?v=51','/catalog-workflow-v50.css?v=50','/product-manager-v52.css?v=56','/layout-search-v53.css?v=53','/brand-directory-v57.css?v=57','/product-manager-v58.css?v=58','/staff-estimate-expand-v59.css?v=59','/ui-stability-v60.css?v=60','/mobile-form-smart-v61.css?v=61','/smart-operations-v62.css?v=62','/ui-stability-v63.css?v=63','/ui-refinement-v65.css?v=65','/catalog-identity-v65.mjs','/retailer-source-v64.css?v=64'
];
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
