// Stable storage schema: application releases never change these names.
const DB='johairah-photo-integrity',VERSION=1,MAX_FAILURES=3;
export const PHOTO_CACHE='johairahs-verified-product-cutouts-v523';
export const PHOTO_PATH='/__integrity_product_cutout_v523__/';
export function photoKey(account,source){return JSON.stringify([String(account||''),String(source||'')])}
export function photoLocalUrl(source,origin=globalThis.location?.origin){return origin+PHOTO_PATH+encodeURIComponent(source)}
export function repairDue(record,now=Date.now()){return !record||record.status==='pending'||(record.status==='failed'&&record.attempts<MAX_FAILURES&&record.nextAttempt<=now)}
export function failedPhotoRecord(old,now=Date.now(),reason='source unavailable'){
 const attempts=Math.min(MAX_FAILURES,Number(old?.attempts||0)+1);
 return {status:attempts>=MAX_FAILURES?'owner-review':'failed',issue:'unavailable',attempts,nextAttempt:attempts>=MAX_FAILURES?null:now+[60000,900000,3600000][attempts-1],reason,at:now};
}
export function catalogSignature(products,photos=[]){const fields=['id','name','sku','barcode','brand','pack_size','unit','category','category_manual','selling_price','active','merged_into','archive_hidden_at','description','image_url','image_url_locked','photo_revision','image_backup_path','auto_image_backup_path','auto_image_backup_source','auto_image_backup_revision','aliases','merged_skus'];return JSON.stringify([products.map(p=>fields.map(k=>p[k]??null)).sort((a,b)=>String(a[0]).localeCompare(String(b[0]))),photos.map(p=>[p.id,p.product_id,p.storage_path,p.angle,p.is_primary]).sort((a,b)=>String(a[0]).localeCompare(String(b[0])))])}
export function canPatchCatalogProduct(before,after){return Boolean(before&&after&&before.id===after.id&&['name','brand','sku','barcode','pack_size','unit','category','category_manual','active','merged_into','archive_hidden_at','aliases','merged_skus'].every(k=>JSON.stringify(before[k]??null)===JSON.stringify(after[k]??null)))}
const request=r=>new Promise((ok,fail)=>{r.onsuccess=()=>ok(r.result);r.onerror=()=>fail(r.error||Error('Photo database request failed'))});
async function withStore(store,mode,work){
 if(!globalThis.indexedDB)throw Error('IndexedDB unavailable');
 const opening=indexedDB.open(DB,VERSION);
 opening.onupgradeneeded=()=>{const db=opening.result;const meta=db.createObjectStore('records',{keyPath:'key'});meta.createIndex('account','account');db.createObjectStore('originals');db.createObjectStore('fallbacks')};
 const db=await request(opening);
 try{const tx=db.transaction(store,mode),done=new Promise((ok,fail)=>{tx.oncomplete=ok;tx.onerror=()=>fail(tx.error);tx.onabort=()=>fail(tx.error||Error('Photo transaction aborted'))});try{const result=await work(tx.objectStore(store));await done;return result}catch(e){await done.catch(()=>{});throw e}}finally{db.close()}
}
export const photoDB={
 list:account=>withStore('records','readonly',s=>request(s.index('account').getAll(account))),
 put:record=>withStore('records','readwrite',s=>request(s.put(record))),
 original:key=>withStore('originals','readonly',s=>request(s.get(key))),
 saveOriginal:(key,blob)=>withStore('originals','readwrite',s=>request(s.put(blob,key))),
 fallback:key=>withStore('fallbacks','readonly',s=>request(s.get(key))),
 saveFallback:(key,blob)=>withStore('fallbacks','readwrite',s=>request(s.put(blob,key))),
 clearSource:async(account,source)=>{const key=photoKey(account,source);await Promise.all(['records','originals','fallbacks'].map(store=>withStore(store,'readwrite',s=>request(s.delete(key))).catch(()=>{})))}
};
export async function localPhotoRouteAvailable(controller=globalThis.navigator?.serviceWorker?.controller){
 if(!controller||typeof MessageChannel==='undefined')return false;
 return new Promise(ok=>{const c=new MessageChannel();let settled=false;const finish=v=>{if(settled)return;settled=true;clearTimeout(timer);c.port1.close();ok(v)};const timer=setTimeout(()=>finish(false),220);c.port1.onmessage=e=>finish(e.data?.photoLocalRoute===true);try{controller.postMessage({type:'JHB_PHOTO_ROUTE_CAPABILITY'},[c.port2])}catch{finish(false)}});
}
export async function readLocalPreview(cache,source,origin=globalThis.location?.origin){const response=await cache.match(photoLocalUrl(source,origin));if(!response||response.headers.get('X-JHB-Photo-Integrity')!=='v523-source-preserved'||response.headers.get('content-type')!=='image/png')return null;return response}
