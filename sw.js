const lockedPhotoAssets=["/catalog-locked-photo-v1007-a527f2fb-7518-4a91-b3ca-2fdf1120c134.svg", "/catalog-locked-photo-v1007-a6bcf91a-8980-4ef4-b3a1-02cd5d019dac.svg", "/catalog-locked-photo-v1014-b5376cc1-4d9a-4f0f-9eea-f85a831dd7bd.svg", "/catalog-locked-photo-v1014-d229bdc8-cb61-43c9-8827-f297c5b2ac96.svg"];
const royalPreviewAsset='/catalog-repaired-assets/f013c794-6d4a-4f7e-bd59-7ab4ec16a7a1-fda4e09bc46f.webp';
const APP_BUILD='1048';
const CACHE='johairahs-shell-v1048-floating-products';
const PRODUCT_CUTOUTS='johairahs-verified-product-cutouts-v575';
const SCRIPTS='johairahs-scripts-v81';
const PRODUCT_PHOTOS='johairahs-product-images-v81';
const imageOrigins=new Set([
 'store.iloilosupermart.com','static.wixstatic.com','ddmmw-assets.s3.ap-southeast-1.amazonaws.com',
 'images.openfoodfacts.org','static.openfoodfacts.org','images.openproductsfacts.org',
 'images.openbeautyfacts.org','images.openpetfoodfacts.org',
 'assets.unileversolutions.com','www.milo.com.ph','www.daily.com.ph','down-ph.img.susercontent.com','cdn.store-assets.com','media.staluciagrocers.com','ph-live-01.slatic.net',
 'm.media-amazon.com','images-na.ssl-images-amazon.com','cdn.shopify.com','i5.walmartimages.com','i.ebayimg.com','down-vn.img.susercontent.com','www.rosepharmacy.com','images.freshop.ncrcloud.com','aice.co.id','cdn.buldak.com'
]);
const approvedImage=(url)=>{
 if(url.origin===self.location.origin&&lockedPhotoAssets.includes(url.pathname)&&!url.search)return true;
 if(url.origin===self.location.origin&&/^\/(?:catalog-collage-v585|catalog-owner-repair-v580|catalog-reviewed-v595|catalog-reviewed-v597|catalog-reviewed-v600)\/[a-f0-9-]{36}\.png$/.test(url.pathname)&&!url.search)return true;
 if(url.origin===self.location.origin&&/^\/(?:catalog-repaired-assets|catalog-verified-v566)\/[a-f0-9-]{36}-[a-f0-9]{12}\.webp$/.test(url.pathname)&&!url.search)return true;
 if(url.protocol!=='https:')return false;
 if(url.hostname==='ever.ph')return /^\/cdn\/shop\/files\/[A-Za-z0-9_-]+\.(?:jpe?g|png|webp)$/i.test(url.pathname);
 if(url.hostname==='png.pngtree.com')return /^\/png-clipart\/\d{8}\/original\/[A-Za-z0-9_-]+\.png$/i.test(url.pathname);
 if(url.hostname==='primomart.ph')return /^\/cdn\/shop\/files\/\d{8,14}(?:_\d+x\d+)?\.(?:jpe?g|png|webp)$/i.test(url.pathname);
 if(url.hostname==='media.staluciagrocers.com')return /^\/products\/[a-z0-9_-]+\.(?:jpe?g|png|webp)$/i.test(url.pathname);
 if(url.hostname==='ph-live-01.slatic.net')return /^\/p\/[a-f0-9]{32}\.(?:jpe?g|png|webp)$/i.test(url.pathname);
 if(imageOrigins.has(url.hostname))return true;
 if(/^encrypted-tbn\d+\.gstatic\.com$/.test(url.hostname))return true;
 return url.hostname.endsWith('.supabase.co')&&url.pathname.startsWith('/storage/v1/object/public/catalog-product-photos/');
};
// Avoid scanning the entire persistent image cache for each photograph.
let imageWrites=0,imageTrim=Promise.resolve();
async function imageCachePut(cache,req,response){
 if(!response || !(response.ok||response.type==='opaque'))return;
 if(response.type!=='opaque'&&!/^image\//i.test(response.headers.get('Content-Type')||''))return;
 try{
  await cache.put(req,response.clone());
  if(++imageWrites===1||imageWrites%16===0){
   imageTrim=imageTrim.catch(()=>{}).then(async()=>{const keys=await cache.keys();if(keys.length>600)for(const key of keys.slice(0,keys.length-584))await cache.delete(key);});
   await imageTrim;
  }
 }catch{ /* Storage pressure must not interrupt image loading. */ }
}
const PHOTO_WARM_BUDGET_MS=12000,PHOTO_WARM_LIMIT=600,PHOTO_WARM_RETRY_MS=300000;
const pendingPhotoWarm=new Set(),photoWarmRetry=new Map();
let photoWarmRun=null;
function photoWarmAllowed(url){
 if(typeof url!=='string'||url.length>800)return false;
 try{const parsed=new URL(url);return approvedImage(parsed)&&!parsed.username&&!parsed.password&&!parsed.port}catch{return false}
}
async function cacheProductPhotoOnce(url,deadline){
 try{
  const request=new Request(url,{mode:'no-cors',credentials:'omit'});
  const cache=await caches.open(PRODUCT_PHOTOS);
  if(await cache.match(request))return true;
  const remaining=deadline-Date.now();if(remaining<=0)return null;
  const response=await fetch(request,{signal:AbortSignal.timeout(Math.min(remaining,5000))});
  await imageCachePut(cache,request,response);
  return Boolean(await cache.match(request));
 }catch{return false}
}
function warmCatalogImages(candidates){
 const now=Date.now();
 for(const [url,until] of photoWarmRetry)if(until<=now)photoWarmRetry.delete(url);
 for(const url of candidates.slice(0,PHOTO_WARM_LIMIT)){
  if(pendingPhotoWarm.size>=PHOTO_WARM_LIMIT)break;
  if(!photoWarmRetry.has(url)&&photoWarmAllowed(url))pendingPhotoWarm.add(url);
 }
 if(photoWarmRun)return photoWarmRun;
 const deadline=now+PHOTO_WARM_BUDGET_MS;
 photoWarmRun=(async()=>{
  while(pendingPhotoWarm.size&&Date.now()<deadline){
   const batch=[];for(const url of pendingPhotoWarm){batch.push(url);if(batch.length===3)break;}
   await Promise.all(batch.map(async url=>{
    const result=await cacheProductPhotoOnce(url,deadline);
    if(result!==null)pendingPhotoWarm.delete(url);
    if(result===false){if(photoWarmRetry.size>=PHOTO_WARM_LIMIT)photoWarmRetry.delete(photoWarmRetry.keys().next().value);photoWarmRetry.set(url,Date.now()+PHOTO_WARM_RETRY_MS);}
   }));
  }
 })().finally(()=>{photoWarmRun=null});
 return photoWarmRun;
}
self.addEventListener('message',event=>{
 if(event.data?.type==='JHB_PHOTO_ROUTE_CAPABILITY'){event.ports?.[0]?.postMessage({photoLocalRoute:true});return;}
 if(event.data?.type==='JHB_WARM_PUBLIC_MODULES_V184'){event.waitUntil(warmOptionalResources598());return;}
 if(event.data?.type==='JHB_INVALIDATE_CATALOG_PHOTO_V177'&&Array.isArray(event.data.urls)){
  event.waitUntil((async()=>{const cache=await caches.open(PRODUCT_PHOTOS);for(const raw of event.data.urls.slice(0,4)){try{const url=new URL(raw);if(approvedImage(url))await cache.delete(url.href,{ignoreVary:true});}catch{}}})());return;
 }
 if(event.data?.type!=='JHB_CACHE_CATALOG_IMAGES_V68'||!Array.isArray(event.data.urls))return;
 event.waitUntil(warmCatalogImages(event.data.urls));
});

const STATIC=[
 '/catalog-locked-photo-v1007.mjs?v=104800',...lockedPhotoAssets,
 royalPreviewAsset,
 '/motion-v1001.js','/aura-evolution-previews.mjs','/aura-evolution-previews.mjs?v=104800','/customer-display.html','/customer-display.mjs','/customer-display.css',
 '/react-rails/bakery-rails.mjs?v=104800','/native-experience-v610.mjs?v=104800','/app.js?v=104800','/retail-bundle-v410.css?v=104800','/rack-v864.mjs?v=104800','/stations-v870.mjs?v=104800','/premium-workspace-v450.mjs?v=104800','/ui-motion-v310.mjs?v=104800','/ui-showroom-v911.css?v=104800','/ui-rebirth-v950.css?v=104800','/ui-aura-v988.css?v=104800','/product-studio-v363.mjs?v=104800',
 '/app.js?v=91100','/retail-bundle-v410.css?v=91100','/rack-v864.mjs?v=91100','/stations-v870.mjs?v=91100','/ui-showroom-v911.css?v=91101',
 '/app.js?v=91000','/retail-bundle-v410.css?v=91000','/rack-v864.mjs?v=91000','/stations-v870.mjs?v=91000','/ui-studio-v910.css?v=91000',
 '/app.js?v=90200','/retail-bundle-v410.css?v=90200','/rack-v864.mjs?v=90200','/stations-v870.mjs?v=90200','/staff-estimate-approval.js?v=104800','/offline-evidence-v68.mjs?v=104800','/ui-atelier-v902.css?v=90200',
 '/app.js?v=90100','/retail-bundle-v410.css?v=90100','/rack-v864.mjs?v=90100','/stations-v870.mjs?v=90100','/interactive-v780.mjs?v=90100','/ui-physical-v901.css?v=90100',
 '/app.js?v=90000','/retail-bundle-v410.css?v=90000','/living-release-v900.mjs?v=90000','/ui-living-v900.css?v=90000',
 '/app.js?v=89500','/retail-bundle-v410.css?v=89500','/living-device-v891.mjs?v=89500','/ui-motion-v310.mjs?v=89500','/ui-living-v895.css?v=89500',
 '/app.js?v=89000','/retail-bundle-v410.css?v=89000','/living-closing-v886.mjs?v=89000','/ui-living-v890.css?v=89000',
 '/app.js?v=88500','/retail-bundle-v410.css?v=88500','/living-supplier-v883.mjs?v=88500','/living-supplier-v883.mjs?v=104800','/ui-living-v885.css?v=88500',
 '/app.js?v=88200','/retail-bundle-v410.css?v=88200','/living-device-queue-v882.mjs?v=88200',
 '/app.js?v=88100','/retail-bundle-v410.css?v=88100','/living-planning-v880.mjs?v=88100','/rack-v864.mjs?v=88100',
 '/app.js?v=88000','/retail-bundle-v410.css?v=88000','/living-planning-v880.mjs?v=88000','/rack-v864.mjs?v=88000','/ui-living-v880.css?v=88000',
 '/app.js?v=87900','/retail-bundle-v410.css?v=87900','/ui-living-v879.css?v=87900',
 '/app.js?v=87800','/retail-bundle-v410.css?v=87800','/retail-interactions-v410.mjs?v=87800','/ui-living-v878.css?v=87800',
 '/app.js?v=87700','/retail-bundle-v410.css?v=87700','/living-cashier-v877.mjs?v=87700','/ui-living-v877.css?v=87700',
 '/app.js?v=87600','/retail-bundle-v410.css?v=87600','/gcash-v103.js?v=87600','/gcash-v103.js?v=104800','/living-terminal-v876.mjs?v=87600','/ui-living-v876.css?v=87600',
 '/app.js?v=87500','/retail-bundle-v410.css?v=87500','/living-queue-v875.mjs?v=87500','/ui-living-v875.css?v=87500',
 '/app.js?v=87400','/retail-bundle-v410.css?v=87400','/rack-v864.mjs?v=87400','/ui-living-v874.css?v=87400',
 '/app.js?v=87300','/retail-bundle-v410.css?v=87300','/living-insights-v873.mjs?v=87300','/ui-living-v873.css?v=87300',
 '/app.js?v=87200','/retail-bundle-v410.css?v=87200','/living-v871.mjs?v=87200','/ui-living-v872.css?v=87200',
 '/app.js?v=87100','/retail-bundle-v410.css?v=87100','/living-v871.mjs?v=87100','/ui-living-v871.css?v=87100',
 '/app.js?v=87000','/retail-bundle-v410.css?v=87000','/stations-v870.mjs?v=87000','/ui-stations-v870.css?v=87000','/gcash-v103.js?v=87000',
 '/app.js?v=86900','/retail-bundle-v410.css?v=86900','/rack-v864.mjs?v=86900','/ui-polish-v869.css?v=86900',
 '/app.js?v=86800','/retail-bundle-v410.css?v=86800','/rack-v864.mjs?v=86800','/ui-shop-v868.css?v=86800',
 '/app.js?v=86700','/retail-bundle-v410.css?v=86700','/rack-v864.mjs?v=86700','/scenes-v840.mjs?v=86700','/ui-workflow-v867.css?v=86700',
 '/app.js?v=86600','/retail-bundle-v410.css?v=86600','/rack-v864.mjs?v=86600','/scenes-v840.mjs?v=86600','/ui-native-v866.css?v=86600',
 '/app.js?v=86500','/retail-bundle-v410.css?v=86500','/rack-v864.mjs?v=86500','/ui-catalog-v865.css?v=86500',
 '/app.js?v=86400','/retail-bundle-v410.css?v=86400','/rack-v864.mjs?v=86400','/ui-rack-v864.css?v=86400','/retail-interactions-v410.mjs?v=86400','/scenes-v840.mjs?v=86400',
 '/app.js?v=86300','/retail-bundle-v410.css?v=86300','/scenes-v840.mjs?v=86300','/ui-editorial-v863.css?v=86300',
 '/app.js?v=86200','/retail-bundle-v410.css?v=86200','/premium-workspace-v450.mjs?v=86200','/ui-refine-v862.css?v=86200',
 '/app.js?v=86101','/ui-motion-v310.mjs?v=86101',
 '/catalog-publication-v575.mjs?v=57500','/catalog-publication-v575.mjs?v=59600','/catalog-publication-v575.mjs?v=59700','/catalog-publication-v575.mjs?v=58500','/catalog-subject-v574.mjs?v=57400','/advanced-ai-core-v205.mjs?v=57400','/advanced-ai-worker-v205.mjs?v=57400','/advanced-ai-ui-v205.mjs?v=57400','/catalog-subject-v574.mjs?v=57400','/catalog-subject-v574.mjs?v=58500','/advanced-ai-core-v205.mjs?v=58500','/advanced-ai-worker-v205.mjs?v=58500','/advanced-ai-ui-v205.mjs?v=58500','/catalog-trimap-v567.mjs?v=56700','/advanced-ai-worker-v205.mjs?v=56700','/advanced-ai-ui-v205.mjs?v=56700','/photo-lifecycle.mjs?v=56600',
 '/photo-lifecycle.mjs?v=57500','/photo-lifecycle.mjs?v=58500','/catalog-auto-photo-v82.js?v=58500',
 '/app.js?v=58500','/app.js?v=58600','/app.js?v=58700','/app.js?v=59400','/app.js?v=59500','/app.js?v=59600','/app.js?v=59700','/app.js?v=59800','/app.js?v=59900','/app.js?v=60000','/app.js?v=60100','/app.js?v=60200','/app.js?v=60300','/app.js?v=61000','/app.js?v=61001','/app.js?v=61700','/app.js?v=62300','/app.js?v=63000','/app.js?v=63001','/app.js?v=63002','/app.js?v=65000','/app.js?v=67000','/retail-bundle-v410.css?v=67000','/retail-bundle-v410.css?v=67100','/app.js?v=70000','/app.js?v=71000','/app.js?v=75000','/app.js?v=78000','/app.js?v=78001','/app.js?v=80000','/app.js?v=81000','/app.js?v=81002','/app.js?v=84000','/app.js?v=84001','/interactive-v780.mjs?v=85300','/app.js?v=86100','/retail-bundle-v410.css?v=86100','/scenes-v840.mjs?v=86100','/app.js?v=86000','/retail-bundle-v410.css?v=86000','/scenes-v840.mjs?v=86000','/premium-workspace-v450.mjs?v=86000','/gcash-v103.js?v=86000','/staff-estimate-approval.js?v=86000','/app.js?v=85400','/retail-bundle-v410.css?v=85400','/app.js?v=85300','/retail-bundle-v410.css?v=85300','/scenes-v840.mjs?v=85300','/app.js?v=85200','/retail-bundle-v410.css?v=85200','/scenes-v840.mjs?v=85200','/immersive-v750.mjs?v=85200','/interactive-v780.mjs?v=85200','/app.js?v=85100','/retail-bundle-v410.css?v=85100','/scenes-v840.mjs?v=85100','/interactive-v780.mjs?v=85100','/app.js?v=85000','/retail-bundle-v410.css?v=85000','/scenes-v840.mjs?v=85000','/app.js?v=84003','/retail-bundle-v410.css?v=84003','/scenes-v840.mjs?v=84003','/app.js?v=84002','/retail-bundle-v410.css?v=84002','/scenes-v840.mjs?v=84002','/retail-interactions-v410.mjs?v=84002','/retail-bundle-v410.css?v=84001','/scenes-v840.mjs?v=84001','/retail-bundle-v410.css?v=84000','/scenes-v840.mjs?v=84000','/scenes-v840.mjs','/product-studio-v363.mjs?v=84000','/immersive-v750.mjs?v=84000','/retail-interactions-v410.mjs?v=84000','/swipe-showcase-v810.mjs?v=81002','/retail-bundle-v410.css?v=81000','/retail-bundle-v410.css?v=81001','/swipe-showcase-v810.mjs?v=81000','/swipe-showcase-v810.mjs','/cinematic-v800.mjs?v=81000','/retail-interactions-v410.mjs?v=81000','/retail-bundle-v410.css?v=80000','/cinematic-v800.mjs?v=80000','/cinematic-v800.mjs','/retail-interactions-v410.mjs?v=80000','/retail-bundle-v410.css?v=78001','/interactive-v780.mjs?v=78001','/retail-interactions-v410.mjs?v=78001','/retail-bundle-v410.css?v=78000','/interactive-v780.mjs?v=78000','/interactive-v780.mjs','/immersive-v750.mjs?v=78000','/retail-bundle-v410.css?v=75000','/immersive-v750.mjs?v=75000','/immersive-v750.mjs','/retail-bundle-v410.css?v=71000','/retail-bundle-v410.css?v=70000','/retail-bundle-v410.css?v=65000','/retail-interactions-v410.mjs?v=65000','/ui-motion-v310.mjs?v=65000','/native-experience-v610.mjs?v=65000','/retail-interactions-v410.mjs?v=63002','/retail-bundle-v410.css?v=63002','/native-experience-v610.mjs?v=63001','/native-device-v630.mjs?v=63000','/retail-bundle-v410.css?v=63000','/native-experience-v610.mjs?v=62300','/product-studio-v363.mjs?v=62300','/ui-motion-v310.mjs?v=61700','/retail-bundle-v410.css?v=61700','/native-experience-v610.mjs?v=61001','/native-experience-v610.mjs?v=61000','/retail-bundle-v410.css?v=61000','/ui-motion-v310.mjs?v=60300','/catalog-media-v169.mjs?v=60100','/catalog-publication-v575.mjs?v=60100','/photo-pipeline-v579.mjs?v=60100','/retail-bundle-v410.css?v=60000','/staff-product-drafts.js?v=60000','/staff-product-drafts.js?v=104800','/owner-photo-review-v585.mjs?v=60000','/product-assist.js?v=59900','/offline-evidence-v68.mjs?v=59900','/receipt-boot-v126.js?v=59800','/catalog-runtime-v370.mjs?v=59800','/retail-bundle-v410.css?v=58500','/retail-bundle-v410.css?v=58700','/retail-bundle-v410.css?v=59500','/ui-motion-v310.mjs?v=58500','/premium-workspace-v450.mjs?v=58500','/catalog-media-v169.mjs?v=58500','/catalog-media-v169.mjs?v=59600','/catalog-media-v169.mjs?v=59700',
 '/app.js?v=55200','/retail-bundle-v410.css?v=55200',
 '/app.js?v=55100','/retail-bundle-v410.css?v=55100',
 '/app.js?v=55001','/retail-bundle-v410.css?v=55001','/catalog-auto-photo-v82.js?v=55001','/offline-evidence-v68.mjs?v=55001',
 '/app.js?v=55000','/retail-bundle-v410.css?v=55000','/photo-cloud-backup.mjs','/photo-lifecycle.mjs',
 '/app.js?v=54000','/retail-bundle-v410.css?v=54000','/photo-lifecycle.mjs','/catalog-media-v169.mjs?v=54000','/catalog-photo-revision-v177.mjs?v=54000','/catalog-runtime-v370.mjs?v=54000',
 '/app.js?v=52300','/retail-bundle-v410.css?v=52300','/catalog-media-v169.mjs?v=52300',
 '/app.js?v=52200','/retail-bundle-v410.css?v=52200','/retail-evidence-v450.mjs?v=52200','/workspace-v245.mjs?v=52200','/offline-store-v127.mjs?v=52200',
 '/app.js?v=50600','/retail-bundle-v410.css?v=50600','/recognition-v240.mjs?v=50600','/premium-workspace-v450.mjs?v=50600','/live-ai-check-v260.mjs?v=50600','/smart-packaging-v63.mjs?v=50600','/gcash-v103.js?v=50600',
 '/app.js?v=49800','/retail-bundle-v410.css?v=49800','/ui-motion-v310.mjs?v=49800',
 '/app.js?v=49000','/retail-bundle-v410.css?v=49000','/catalog-media-v169.mjs?v=49000','/offline-resilience-v184.mjs?v=49000','/premium-workspace-v450.mjs?v=49000','/retail-evidence-v450.mjs?v=49000',
 '/app.js?v=48700','/retail-bundle-v410.css?v=48700','/saved-barcode-scans.js?v=48700','/gcash-v103.js?v=48700',
 '/app.js?v=48600','/retail-bundle-v410.css?v=48600','/saved-barcode-scans.js?v=48600','/gcash-v103.js?v=48600',
 '/app.js?v=48500','/retail-bundle-v410.css?v=48500','/saved-barcode-scans.js?v=48400',
 '/sync-guard-v220.mjs','/local-reasoning-v221.mjs','/local-reasoning-worker-v221.mjs','/image-intelligence-v217.mjs','/image-intelligence-v217.mjs?v=281','/document-worker-v216.mjs','/receipt-reconcile-v216.mjs','/business-forecast-v218.mjs','/knowledge-memory-v215.mjs','/catalog-knowledge-v212.mjs','/photo-finder-v210.mjs','/barcode-worker-v210.mjs','/lexical-ai-v209.mjs','/advanced-ai-core-v205.mjs','/advanced-ai-core-v205.mjs?v=205','/advanced-ai-core-v205.mjs?v=207','/advanced-ai-core-v205.mjs?v=208','/advanced-ai-core-v205.mjs?v=209','/advanced-ai-core-v205.mjs?v=210','/advanced-ai-core-v205.mjs?v=211','/advanced-ai-core-v205.mjs?v=290','/advanced-ai-worker-v205.mjs','/advanced-ai-worker-v205.mjs?v=205','/advanced-ai-worker-v205.mjs?v=207','/advanced-ai-worker-v205.mjs?v=208','/advanced-ai-worker-v205.mjs?v=209','/advanced-ai-worker-v205.mjs?v=210','/advanced-ai-worker-v205.mjs?v=211','/advanced-ai-worker-v205.mjs?v=290','/advanced-ai-ui-v205.mjs','/advanced-ai-ui-v205.mjs?v=205','/advanced-ai-ui-v205.mjs?v=206','/advanced-ai-ui-v205.mjs?v=207','/advanced-ai-ui-v205.mjs?v=208','/advanced-ai-ui-v205.mjs?v=209','/advanced-ai-ui-v205.mjs?v=210','/advanced-ai-ui-v205.mjs?v=211','/advanced-ai-ui-v205.mjs?v=290','/receipt-media-v126.mjs?v=206','/receipt-media-v126.mjs?v=207','/receipt-media-v126.mjs?v=208','/receipt-media-v126.mjs?v=209','/receipt-media-v126.mjs?v=210','/receipt-media-v126.mjs?v=211','/advanced-ai-v205.css?v=205',
 '/receipt-editor-v185.mjs','/receipt-editor-v185.mjs?v=195','/receipt-intelligence-v186.mjs','/roadmap-operations-v195.mjs','/roadmap-ui-v195.css?v=195','/ui-receipt-editor-v185.css?v=185','/offline-resilience-v184.mjs','/ui-icons-v182.mjs','/ui-icons-v182.css?v=182','/ui-alignment-v183.css?v=183',
 '/','/index.html','/release-recovery.html','/manifest.webmanifest','/icon.svg',
 '/apple-touch-icon.png','/style.css?v=17','/gemini-lookup.css?v=15','/ui-refinement-v18.css?v=18',
 '/ui-refinement-v19.css?v=19','/automatic-search-quality.css?v=22','/ui-refinement-v23.css?v=23','/staff-product-drafts.css?v=24',
 '/ui-refinement-v26.css?v=26','/workflow-ui-v27.css?v=27','/public-proposal-v28.css?v=28','/ui-v30.css?v=30',
 '/catalog-uniform-v31.css?v=31','/ui-integration-v32.css?v=43','/catalog-photo-v33.css?v=33','/chatgpt-readiness-v35.css?v=35',
 '/catalog-full-image-v36.css?v=36','/catalog-image-v37.css?v=38','/config.js','/free-ai-mode.js?v=34',
 '/workspace-v104.mjs?v=105','/workspace-v104.css?v=106','/gcash-overview-v106.mjs?v=150','/gcash-v103.js?v=195','/gcash-v103.js?v=197','/gcash-v103.js?v=205','/gcash-v103.js?v=206','/gcash-v103.js?v=207','/gcash-v103.js?v=208','/gcash-v103.js?v=209','/gcash-v103.js?v=210','/gcash-v103.js?v=211','/offline-gcash-v134.mjs','/gcash-v103.css?v=180','/gcash-setup.html','/offline-evidence-v68.mjs?v=19502','/offline-catalog-v134.mjs','/app.js?v=195','/app.js?v=19502','/app.js?v=196','/app.js?v=197','/app.js?v=205','/app.js?v=206','/app.js?v=207','/app.js?v=208','/app.js?v=209','/app.js?v=210','/app.js?v=211','/app.js?v=212','/app.js?v=215','/app.js?v=219','/app.js?v=222','/app.js?v=223','/app.js?v=224','/app.js?v=235','/app.js?v=240','/app.js?v=245','/app.js?v=250','/app.js?v=255','/app.js?v=260','/app.js?v=280','/app.js?v=28003','/app.js?v=28004','/app.js?v=28005','/app.js?v=28006','/app.js?v=28007','/app.js?v=28008','/app.js?v=28009','/app.js?v=28101','/app.js?v=28102','/app.js?v=28103','/app.js?v=29001','/app.js?v=31001','/app.js?v=31101','/app.js?v=31201','/app.js?v=31301','/app.js?v=33001','/app.js?v=33101','/app.js?v=33201','/app.js?v=36001','/app.js?v=36101','/app.js?v=36201','/app.js?v=36301','/app.js?v=36401','/app.js?v=36501','/app.js?v=36601','/app.js?v=36603','/app.js?v=36604','/app.js?v=36605','/app.js?v=36801','/app.js?v=37001','/app.js?v=37201','/app.js?v=37501','/app.js?v=37901','/app.js?v=38001','/app.js?v=38101','/app.js?v=38201','/app.js?v=38202','/app.js?v=38301','/app.js?v=41001','/app.js?v=41002','/app.js?v=41003','/app.js?v=41004','/app.js?v=45001','/app.js?v=45002','/app.js?v=48400','/app.js?v=48301','/app.js?v=48300','/app.js?v=48201','/app.js?v=48200','/app.js?v=46200','/app.js?v=45200','/app.js?v=45009','/app.js?v=45008','/app.js?v=45007','/app.js?v=45006','/app.js?v=45005','/app.js?v=45003','/retail-bundle-v410.css?v=48200','/retail-bundle-v410.css?v=45200','/retail-bundle-v410.css?v=45100','/retail-bundle-v410.css?v=45008','/retail-bundle-v410.css?v=45007','/retail-bundle-v410.css?v=45006','/retail-bundle-v410.css?v=45005','/retail-bundle-v410.css?v=45004','/retail-bundle-v410.css?v=45003','/premium-workspace-v450.mjs?v=48201','/premium-workspace-v450.mjs?v=45003','/retail-evidence-v450.mjs?v=45003','/photo-finder-v210.mjs?v=45003','/scan-assist.js?v=45003','/barcode-worker-v210.mjs?v=45003','/product-studio-v363.mjs?v=45003','/package-preview-v364.mjs?v=45003','/retail-bundle-v410.css?v=45002','/gcash-v103.js?v=45002','/product-photo-quality-v68.mjs?v=45002','/retail-evidence-v450.mjs','/retail-bundle-v410.css?v=45001','/premium-workspace-v450.mjs','/retail-bundle-v410.css?v=41004','/gcash-v103.js?v=41003','/retail-bundle-v410.css?v=41003','/retail-bundle-v410.css?v=41002','/gcash-v103.js?v=410','/retail-interactions-v410.mjs?v=48201','/retail-interactions-v410.mjs','/ui-retail-v410.css?v=48200','/ui-retail-v410.css?v=45200','/ui-retail-v410.css?v=45100','/ui-retail-v410.css?v=45008','/ui-retail-v410.css?v=45007','/ui-retail-v410.css?v=45006','/ui-retail-v410.css?v=45005','/ui-retail-v410.css?v=45004','/ui-retail-v410.css','/ui-motion-v310.mjs?v=46200','/ui-motion-v310.mjs?v=383','/product-studio-v363.mjs?v=382','/legacy-asset-sync-v381.mjs?v=382','/operations-workspace-v382.mjs','/ui-operations-v382.css','/product-studio-v363.mjs?v=381','/legacy-asset-sync-v381.mjs','/product-tools.js?v=45006','/product-tools.js?v=380','/device-check-v260.mjs?v=375','/product-studio-v363.mjs?v=372','/glb-product-v368.mjs?v=372','/package-preview-v364.mjs?v=372','/viewer-gestures-v372.mjs','/ui-product-v363.css?v=372','/product-studio-v363.mjs?v=370','/verified-product-assets-v368.mjs?v=370','/catalog-runtime-v370.mjs','/product-studio-v363.mjs?v=368','/verified-product-assets-v368.mjs','/glb-product-v368.mjs','/product-studio-v363.mjs?v=36605','/product-studio-v363.mjs?v=366','/ui-product-v363.css?v=366','/ui-product-v363.css?v=36602','/ui-product-v363.css?v=36603','/ui-product-v363.css?v=36604','/product-studio-v363.mjs?v=365','/package-preview-v364.mjs?v=365','/ui-product-v363.css?v=365','/package-preview-v364.mjs','/ui-product-v363.css?v=364','/product-studio-v363.mjs?v=363','/qa-v363.html','/ui-product-v363.css?v=363','/ui-motion-v310.mjs?v=363','/ui-repair-v362.css?v=362','/ui-motion-v310.mjs?v=362','/ui-editorial-v361.css?v=361','/ui-motion-v310.mjs?v=361','/ui-spatial-v360.css?v=360','/spatial-core-v360.mjs?v=360','/ui-motion-v310.mjs?v=360','/gcash-v103.js?v=36001','/ui-v332.css?v=332','/ui-motion-v310.mjs?v=332','/ui-v331.css?v=331','/gcash-v103.js?v=33101','/ui-motion-v310.mjs?v=331','/receipt-boot-v126.js?v=331','/device-check-v260.mjs?v=331','/ui-2027-v330.css?v=330','/ui-motion-v310.mjs?v=330','/gcash-v103.js?v=33001','/ui-2027-v310.css?v=313','/ui-studio-v311.css?v=313','/ui-motion-v310.mjs?v=313','/ui-2027-v310.css?v=312','/ui-studio-v311.css?v=312','/ui-motion-v310.mjs?v=312','/ui-studio-v311.css?v=311','/ui-2027-v310.css?v=310','/ui-motion-v310.mjs?v=310','/ui-v287.css?v=287','/gcash-v103.js?v=287','/gcash-v103.js?v=288','/gcash-v103.js?v=289','/gcash-v103.js?v=290','/gcash-v103.js?v=291','/gcash-v103.js?v=292','/gcash-v103.js?v=29001','/gcash-v103.js?v=31001','/gcash-v103.js?v=31101','/ui-v286.css?v=286','/receipt-label-v286.mjs','/receipt-media-v126.mjs?v=286','/receipt-fast-v282.mjs?v=286','/gcash-v103.js?v=286','/ui-v285.css?v=285','/receipt-crop-v285.mjs','/catalog-media-v169.mjs?v=48300','/catalog-media-v169.mjs?v=45008','/catalog-media-v169.mjs?v=285','/gcash-v103.js?v=285','/receipt-media-v126.mjs?v=285','/ui-v284.css?v=284','/receipt-progress-v284.mjs','/gcash-v103.js?v=284','/ocr-pool-v283.mjs','/ui-refresh-v283.css?v=283','/receipt-boot-v126.js?v=283','/gcash-v103.js?v=283','/receipt-media-v126.mjs?v=283','/ui-preferences-v280.mjs','/workflow-intelligence-v260.mjs','/supplier-pdf-v260.mjs','/bakery-preorders-v260.mjs','/scanner-camera-v260.mjs','/live-ai-check-v260.mjs','/live-ai-check-v260.mjs?v=36604','/device-check-v260.mjs','/ui-v260.css','/ui-v280.css?v=280','/ui-v281.css?v=281','/ui-scanner-v282.css?v=282','/receipt-fast-v282.mjs','/receipt-fast-v282.mjs?v=283','/catalog-backup-v255.mjs','/gcash-claim-guard-v254.mjs','/business-operations-v250.mjs','/workspace-v245.mjs','/ui-v245.css','/recognition-v240.mjs','/shared-visual-v238.mjs','/ai-client-v235.mjs','/shared-knowledge-v226.mjs','/gemini-hybrid-v223.mjs','/product-assist.js?v=89','/automatic-search-quality.js?v=22','/automatic-public-images.js?v=81','/workflow-ui-v27.js?v=58500',
 '/smart-search-v30.js?v=30','/catalog-photo-lightbox-v33.js?v=33','/chatgpt-readiness-v35.js?v=35',
 '/product-image-ai-v37.js?v=38','/icon-192.png','/icon-512.png','/product-tools.js','/product-tools.js?v=102','/product-tools.js?v=170','/product-tools.js?v=172','/product-tools.js?v=181','/product-tools.js?v=196','/photo-analyzer-v196.mjs','/product-photo-quality-v68.mjs?v=196','/ui-photo-v196.css?v=196','/catalog-artwork-v172.mjs','/catalog-zoom-v173.mjs','/catalog-zoom-v173.css?v=173','/catalog-photo-v175.mjs','/catalog-photo-v175.css?v=175','/catalog-normalize-v176.mjs','/catalog-artifacts-v177.mjs','/catalog-photo-revision-v177.mjs','/catalog-photo-revision-v177.mjs?v=19502','/catalog-normalize-v176.css?v=176','/product-photo-recovery-v70.mjs','/product-photo-quality-v68.mjs','/photo-recovery-v70.css?v=70',
 '/cutout-integrity-v170.mjs','/catalog-media-v169.mjs','/catalog-rails-v169.css?v=170','/business-intelligence-v168.mjs','/catalog-tools.js','/catalog-tools.js?v=168','/smart-operations-v62.mjs','/smart-packaging-v63.mjs','/catalog-smart-v61.mjs','/avatar-crop.js','/product-assist.js','/scan-assist.js','/brand-directory-v57.js',
 '/saved-barcode-scans.js','/saved-barcode-scans.js?v=48400','/saved-barcode-scans.js?v=102','/saved-barcode-scans.css?v=55',
 '/owner-photo-review-v585.mjs?v=58500','/owner-photo-review-v585.mjs?v=59500','/owner-photo-review-v585.mjs?v=59700','/owner-photo-review-v580.mjs','/owner-photo-review-v580.mjs?v=58500','/photo-pipeline-v579.mjs?v=58500','/photo-pipeline-v579.mjs?v=58600','/photo-pipeline-v579.mjs?v=59400','/photo-pipeline-v579.mjs?v=59600','/photo-pipeline-v579.mjs?v=59700','/staff-product-drafts.js?v=58500','/staff-product-drafts.js?v=58600','/staff-product-drafts.js?v=59400','/staff-product-drafts.js?v=59600','/staff-product-drafts.js?v=59700','/staff-product-drafts.js?v=81','/staff-product-drafts.js?v=129','/offline-estimates-v129.mjs','/offline-estimates-v129.mjs?v=104800','/receipt-cost-assist.js?v=49', '/staff-estimate-approval.js?v=81','/staff-estimate-approval.js?v=310','/staff-estimate-evidence-v59.js',
 '/product-modals-v44.css?v=44','/public-reference-v45.css?v=45','/product-search-v46.css?v=46', '/staff-estimate-restored-v49.css?v=49','/receipt-pricing-v49.css?v=49','/review-history-v51.css?v=51','/catalog-workflow-v50.css?v=50','/product-manager-v52.css?v=56','/layout-search-v53.css?v=53','/brand-directory-v57.css?v=57','/product-manager-v58.css?v=58','/staff-estimate-expand-v59.css?v=59','/ui-stability-v60.css?v=60','/mobile-form-smart-v61.css?v=61','/smart-operations-v62.css?v=62','/ui-stability-v63.css?v=63','/ui-refinement-v65.css?v=65','/catalog-identity-v65.mjs','/catalog-reconcile-v260.mjs','/catalog-identity-v65.mjs?v=102','/retailer-source-v64.css?v=64',
 '/offline-store-v127.mjs','/offline-store-v127.mjs?v=134','/receipt-media-v126.mjs','/receipt-media-v126.mjs?v=128','/receipt-media-v126.mjs?v=129','/receipt-media-v126.mjs?v=135','/catalog-repair-v135.css?v=153','/operations-reliability-v128.mjs','/operations-reliability-v128.mjs?v=131','/ui-operations-v131.css','/ui-bakery-v132.css','/bakery-journal-v132.mjs','/stock-reconciliation-v130.mjs','/receipt-boot-v126.js?v=184','/catalog-photo-standards-v83.css?v=83','/catalog-auto-photo-v82.js?v=184','/public-compact-v90.css?v=90','/catalog-compact-v94.css?v=94','/catalog-showcase-v95.css?v=95','/catalog-photo-fix-v96.css?v=101','/offline-evidence-v68.mjs','/product-image-white-v69.css?v=69'
];
// Explicitly warm the pinned public dependency graph even when the first
// online page started before the service worker acquired control.
const OPTIONAL_WARM_BUDGET_MS=14000;
function warmFetchUntil(path,deadline,timeout,options={}){
 const remaining=deadline-Date.now();
 if(remaining<=0)throw Error('Optional warm budget exhausted');
 return fetch(path,{...options,signal:AbortSignal.timeout(Math.min(timeout,remaining))});
}
async function warmPublicModules(deadline){
 const cache=await caches.open(SCRIPTS),seen=new Set(),queue=['https://esm.sh/@supabase/supabase-js@2.90.1','https://esm.sh/@zxing/browser@0.1.5','https://esm.sh/minisearch@7.2.0?bundle','https://esm.sh/fuse.js@7.1.0?bundle','https://esm.sh/smartcrop@2.0.5?bundle','https://esm.sh/pica@9.0.1?bundle','https://esm.sh/zxing-wasm@3.1.8/reader?bundle'];
 const wasm='https://cdn.jsdelivr.net/npm/zxing-wasm@3.1.8/dist/reader/zxing_reader.wasm';
 let complete=true;
 try{if(!await cache.match(wasm)){const r=await warmFetchUntil(wasm,deadline,4500,{credentials:'omit'});if(r.ok&&/application\/wasm/i.test(r.headers.get('content-type')||''))await cache.put(wasm,r);else complete=false;}}catch{complete=false;}
 while(queue.length&&seen.size<100&&Date.now()<deadline){
  const url=queue.shift();if(seen.has(url))continue;seen.add(url);
  try{let res=await cache.match(url);if(!res){res=await warmFetchUntil(url,deadline,4500,{credentials:'omit'});if(!res.ok){complete=false;continue;}await cache.put(url,res.clone());}
   const source=await res.text();
   for(const m of source.matchAll(/(?:from\s*|import\s*\(?\s*|export\s*\*\s*from\s*)["']([^"']+)["']/g)){
    const next=new URL(m[1],url);if(next.origin==='https://esm.sh'&&!seen.has(next.href))queue.push(next.href);
   }
  }catch{complete=false;}
 }
 return complete&&queue.length===0;
}
// Install only after the current HTML and its directly referenced local resources are cached.
// Obsolete optional aliases must not prevent newer releases from activating.
const shellPaths=new Set(STATIC.map(p=>p.split('?')[0]));
function isShellAsset(path){return STATIC.includes(path)||(/^\/[a-zA-Z0-9_.-]+\.(?:m?js|css)\?v=\d{1,10}$/.test(path)&&shellPaths.has(path.split('?')[0]));}
async function installShell(){
 const cache=await caches.open(CACHE);
 const response=await fetch('/index.html',{cache:'reload',signal:AbortSignal.timeout(15000)});
 if(!response.ok)throw Error('Shell unavailable');
 const source=await response.clone().text();
 if(!source.includes('name="app-build" content="'+APP_BUILD+'"')||!source.includes('id="app"'))throw Error('Wrong shell version');
 const critical=new Set(['/index.html','/','/release-recovery.html',...lockedPhotoAssets]);
 const liveSource=source.replace(/<template id="retail-style-source-manifest">[\s\S]*?<\/template>/,'');
 for(const match of liveSource.matchAll(/(?:src|href)="(\/[^"]+)"/g)){const path=match[1];if(isShellAsset(path))critical.add(path)}
 const app=[...critical].find(p=>p.startsWith('/app.js?'));if(!app)throw Error('Missing app entry');
 const appResponse=await fetch(app,{cache:'reload',signal:AbortSignal.timeout(15000)});if(!appResponse.ok)throw Error('App entry unavailable');const appSource=await appResponse.clone().text();await cache.put(app,appResponse);
 for(const match of appSource.matchAll(/(?:from\s*|import\s*|import\s*\(\s*)['"](\.\/[^'"]+)['"]/g)){const path='/'+match[1].slice(2);if(isShellAsset(path))critical.add(path)}
 await cache.put('/index.html',response.clone());await cache.put('/',response.clone());
 const required=[...critical].filter(p=>p!=='/'&&p!=='/index.html'&&p!==app);
 // Traverse local module imports at their exact versioned URLs, including transitive dependencies.
 for(let i=0;i<required.length;){
  const group=required.slice(i,i+12);i+=group.length;
  await Promise.all(group.map(async path=>{
   const r=await fetch(path,{cache:'reload',signal:AbortSignal.timeout(15000)});if(!r.ok)throw Error('Missing required asset: '+path);
   if(/\.(?:m?js)(?:\?|$)/.test(path)){
    const content=await r.clone().text();
    for(const match of content.matchAll(/(?:from\s*|import\s*|import\s*\(\s*)['"](\.\/[^'"]+)['"]/g)){
     const resolved=new URL(match[1],new URL(path,self.location.origin));const child=resolved.pathname+resolved.search;
     if(isShellAsset(child)&&!critical.has(child)){critical.add(child);required.push(child)}
    }
   }
   await cache.put(path,r);
  }));
 }
 // Critical HTML and dependency graph are now fully cached.
 // Optional legacy files are warmed only after activation, not on the install path.
}
let optionalWarm598=null;
function warmOptionalResources598(){
 if(optionalWarm598)return optionalWarm598;
 optionalWarm598=(async()=>{
  const cache=await caches.open(CACHE),marker='/__jhb_optional_ready_598__';
  if(await cache.match(marker))return;
  // A slow CDN must not keep the current worker alive indefinitely.
  // Successfully cached dependencies are reused on the next preparation run.
  const deadline=Date.now()+OPTIONAL_WARM_BUDGET_MS;
  const publicComplete=await warmPublicModules(deadline);
  if(Date.now()>=deadline)return;
  const keys=new Set((await cache.keys()).map(r=>new URL(r.url).pathname));
  const optional=[...new Map(STATIC.map(p=>[p.split('?')[0],p])).values()].filter(p=>!keys.has(p.split('?')[0]));
  let all=true,i=0;
  for(;i<optional.length&&Date.now()<deadline;i+=3)await Promise.all(optional.slice(i,i+3).map(async p=>{try{const r=await warmFetchUntil(p,deadline,3000);if(r.ok)await cache.put(p,r);else all=false;}catch{all=false;}}));
  if(publicComplete&&all&&i>=optional.length&&Date.now()<deadline)await cache.put(marker,new Response('ready'));
 })().catch(()=>{}).finally(()=>{optionalWarm598=null});
 return optionalWarm598;
}
self.addEventListener('message',event=>{if(event.data?.type==='JHB_RELEASE_INFO'&&event.ports?.[0])event.ports[0].postMessage({build:APP_BUILD});});
self.addEventListener('install',event=>event.waitUntil(installShell().then(()=>self.skipWaiting()).catch(async error=>{await caches.delete(CACHE);throw error})));

self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>{const previous=keys.filter(k=>k.startsWith('johairahs-shell-')&&k!==CACHE).sort((a,b)=>Number(b.match(/shell-v(\d+)/)?.[1]||0)-Number(a.match(/shell-v(\d+)/)?.[1]||0));return Promise.all(previous.slice(1).map(k=>caches.delete(k)))}).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
 const req=event.request,url=new URL(req.url);
 if(req.method!=='GET'||req.headers?.has('Authorization'))return;
 if(url.origin===self.location.origin&&req.mode==='navigate'&&url.pathname==='/release-recovery.html'){
  event.respondWith(caches.open(CACHE).then(async cache=>(await cache.match('/release-recovery.html'))||fetch(req)));
  return;
 }
 if(url.origin===self.location.origin&&url.pathname.startsWith('/__integrity_product_cutout_v575__/')&&!url.search){event.respondWith((async()=>{const cache=await caches.open(PRODUCT_CUTOUTS);const saved=await cache.match(req,{ignoreVary:true});return saved&&saved.headers.get('X-JHB-Photo-Integrity')==='v575-source-compared'?saved:new Response('',{status:404,headers:{'Cache-Control':'no-store'}})})());return;}
 // Only the PUBLIC, static app shell can be served before Render wakes.
 // Never cache authentication, account data, price approvals or /api/*.
 // On subsequent visits this bypasses Render's free-tier wake-up splash.
 if(url.origin===self.location.origin&&req.mode==='navigate'&&
    (url.pathname==='/'||url.pathname==='/index.html')){
  // A verified cached shell must not wait on network latency. Account data is
  // still checked by the application; this route caches only static HTML.
  const cachePromise=caches.open(CACHE);
  const savedPromise=cachePromise.then(async cache=>{for(const key of ['/index.html','/']){const saved=await cache.match(key);if(!saved?.ok)continue;const markup=await saved.clone().text();if(markup.includes('name="app-build" content="'+APP_BUILD+'"')&&markup.includes('id="app"'))return saved;}return null;}).catch(()=>null);
  const livePromise=(async()=>{try{
   const response=await fetch(req,{cache:'no-store',signal:AbortSignal.timeout(2500)});
   if(response.ok&&/text\/html/i.test(response.headers.get('content-type')||'')){
    const content=await response.clone().text();
    if(content.includes('name="app-build" content="'+APP_BUILD+'"')&&content.includes('id="app"')){
     const cache=await cachePromise;await cache.put('/index.html',response.clone());return response;
    }
   }
   // A different build must be installed atomically by its service worker.
   return null;
  }catch{return null;}})();
  event.waitUntil(livePromise.then(()=>undefined));
  event.respondWith(savedPromise.then(async saved=>saved||await livePromise||new Response('The application is temporarily unavailable. Reconnect and reload.',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8','Cache-Control':'no-store'}})));
  return;
 }
 // Cache only approved product-photo assets, never auth/API responses.
 if(req.destination==='image'&&approvedImage(url)){
  event.respondWith((async()=>{
   if(url.origin===self.location.origin&&(lockedPhotoAssets.includes(url.pathname)||url.pathname===royalPreviewAsset)){const installed=await (await caches.open(CACHE)).match(req);if(installed)return installed;}
   const cache=await caches.open(PRODUCT_PHOTOS);
   const saved=await cache.match(req,{ignoreVary:true});
   if(saved){
    return saved; // Persistent local original: no network request on every catalog visit.
   }
   try{
    const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),10000);
    let response;try{response=await fetch(req,{signal:controller.signal})}finally{clearTimeout(timeout)}
    if(response.ok||response.type==='opaque')event.waitUntil(imageCachePut(cache,req,response));
    return response;
   }catch{return Response.error()}
  })());return;
 }
 // Cache public ESM modules after the first online visit; no Auth, API, or account data is cached by the service worker.
 const publicOcrAsset=url.hostname==='cdn.jsdelivr.net'&&/^\/npm\/(?:tesseract\.js@6\.0\.1\/dist\/|tesseract\.js-core@6\.0\.0\/|@tesseract\.js-data\/eng@1\.0\.0\/)/.test(url.pathname);
 const publicAiRuntime=url.hostname==='cdn.jsdelivr.net'&&/^\/npm\/(?:@huggingface\/transformers@3\.8\.1|onnxruntime-web@1\.22\.0)\/dist\/[a-zA-Z0-9_.-]+\.(?:js|mjs|wasm)$/.test(url.pathname);
 const publicPdfAsset=url.hostname==='cdn.jsdelivr.net'&&/^\/npm\/pdfjs-dist@4\.10\.38\/legacy\/build\/pdf(?:\.worker)?\.mjs$/.test(url.pathname);
 const publicBarcodeWasm=url.href==='https://cdn.jsdelivr.net/npm/zxing-wasm@3.1.8/dist/reader/zxing_reader.wasm';
 if(publicPdfAsset||publicBarcodeWasm||(url.hostname==='esm.sh'&&(req.destination==='script'||req.destination==='worker'))||publicOcrAsset||publicAiRuntime){
  event.respondWith(caches.open(SCRIPTS).then(async cache=>{
   const cached=await cache.match(req,{ignoreVary:true});
   if(cached)return cached;
   const res=await fetch(req);
   if(res.ok)await cache.put(req,res.clone());return res;
  }));return;
 }
 if(url.origin!==self.location.origin||url.pathname.startsWith('/api/'))return;
 const shell=isShellAsset(url.pathname+url.search);
 if(!shell)return;
 // After SW installation, serve versioned JS/CSS and icons locally rather
 // than waiting for an idle Render instance for every static resource.
 event.respondWith((async()=>{
  const cache=await caches.open(CACHE);
  const saved=await cache.match(req);
  if(saved)return saved;
  try{
   const res=await fetch(req);
   if(res.ok)await cache.put(req,res.clone());
   return res;
  }catch{return await cache.match(url.pathname)||Response.error()}
 })());
});

// V626: intentionally generic push messages; never display receipts, prices or personal information.
self.addEventListener('push',event=>{event.waitUntil((async()=>{let payload={};try{payload=event.data?.json()||{}}catch{}const badge=Number(payload.badge);if(Number.isSafeInteger(badge)&&badge>=0&&badge<=99){try{if(badge&&self.navigator?.setAppBadge)await self.navigator.setAppBadge(badge);else if(!badge&&self.navigator?.clearAppBadge)await self.navigator.clearAppBadge()}catch{}}await self.registration.showNotification('Johairah’s Bakery',{body:'You have new store activity. Open the app to review.',icon:'/icon-192.png',badge:'/icon-192.png',tag:'jhb-store-activity',data:{open:'/'}});})());});
self.addEventListener('notificationclick',event=>{event.notification.close();event.waitUntil((async()=>{const windows=await self.clients.matchAll({type:'window',includeUncontrolled:true});const match=windows.find(c=>{try{return new URL(c.url).origin===self.location.origin}catch{return false}});if(match){await match.focus();return;}await self.clients.openWindow('/');})());});
