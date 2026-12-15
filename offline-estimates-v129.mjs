import {withAccountLock} from './operations-reliability-v128.mjs';
import {barcodePackConflict} from './catalog-reconcile-v260.mjs';
import {validGtin} from './product-tools.js';
const DB='jhb-estimates-v129',STORE='pending';
const result=req=>new Promise((ok,fail)=>{req.onsuccess=()=>ok(req.result);req.onerror=()=>fail(req.error)});
async function operation(mode,fn){const open=indexedDB.open(DB,1);open.onupgradeneeded=()=>{const s=open.result.createObjectStore(STORE,{keyPath:['user','id']});s.createIndex('user','user')};const db=await result(open);try{const tx=db.transaction(STORE,mode);const done=new Promise((ok,fail)=>{tx.oncomplete=ok;tx.onerror=()=>fail(tx.error);tx.onabort=()=>fail(tx.error||Error('Draft not saved'))});try{const out=await fn(tx.objectStore(STORE));await done;return out}catch(error){await done.catch(()=>{});throw error}}finally{db.close()}}
export const estimateNeedsPackReview=record=>Boolean(record&&barcodePackConflict({...record,unit:'piece'}));
export const countEstimatePackHolds=rows=>Array.isArray(rows)?rows.filter(row=>estimateNeedsPackReview(row?.record)).length:0;
export function pendingEstimateRecord(user,record,id){if(!user||!id||record.submitted_by!==user||!String(record.product_name||'').trim()||!Number.isFinite(Number(record.estimated_price))||Number(record.estimated_price)<=0||Number(record.estimated_price)>200000)throw Error('Invalid estimate');if(estimateNeedsPackReview(record))throw Error('This estimate needs Owner barcode review before submission.');const fields=['product_name','brand','pack_size','barcode','category','description','image_url','draft_photo_url','source_url'];return {...Object.fromEntries(fields.map(k=>[k,String(record[k]||'')])),id,submitted_by:user,estimated_price:Number(record.estimated_price),status:'pending',submission_action:'explicit_staff_estimate'}}
export async function saveEstimateDraft(user,record,photo){const id=crypto.randomUUID();if(photo?.blob?.size>5*1024*1024)throw Error('Choose a photo under 5 MB');const clean=pendingEstimateRecord(user,record,id);await operation('readwrite',store=>result(store.put({user,id,record:clean,photo:photo||null,createdAt:Date.now()})));return id}
export const listEstimateDrafts=user=>operation('readonly',store=>result(store.index('user').getAll(user)));
const remove=(user,id)=>operation('readwrite',store=>result(store.delete([user,id])));
export async function resolveEstimatePackHold(user,id,value,isActive){
 if(!user||!id||typeof isActive!=='function'||!isActive())throw Error('This draft belongs to a different session.');
 const barcode=String(value??'').trim();
 if(barcode&&!validGtin(barcode))throw Error('Enter a valid individual barcode or leave it blank.');
 return withAccountLock('estimates:'+user,()=>operation('readwrite',async store=>{
  if(!isActive())throw Error('The account changed. Open your local drafts again.');
  const row=await result(store.get([user,id]));
  if(!isActive()||row?.user!==user||row.record?.submitted_by!==user||!estimateNeedsPackReview(row.record))throw Error('This held draft is no longer available.');
  const record=pendingEstimateRecord(user,{...row.record,barcode},id);
  await result(store.put({...row,record}));
  return id;
 }));
}
export async function syncEstimateDrafts(db,user,isActive){if(!user||!isActive())return 0;return withAccountLock('estimates:'+user,async()=>{let posted=0;for(const row of await listEstimateDrafts(user)){if(!isActive())break;try{
const check=await db.from('staff_price_estimates').select('id').eq('id',row.id).eq('submitted_by',user).maybeSingle();if(check.error)throw check.error;
if(check.data){await remove(user,row.id);posted++;continue}
if(estimateNeedsPackReview(row.record))continue;
const record=pendingEstimateRecord(user,row.record,row.id);
if(row.photo?.blob){if(!isActive())break;const bucket=db.storage.from('product-review-photos'),path=user+'/'+row.id+'.'+row.photo.ext;const upload=await bucket.upload(path,row.photo.blob,{upsert:false,contentType:row.photo.type});if(upload.error&&!['409','Duplicate','ResourceAlreadyExists'].includes(String(upload.error.statusCode||upload.error.error)))throw upload.error;record.image_url=record.draft_photo_url=bucket.getPublicUrl(path).data.publicUrl;}
if(!isActive())break;const insert=await db.from('staff_price_estimates').insert(record);if(insert.error)throw insert.error;await remove(user,row.id);posted++;
}catch(e){console.warn('Estimate remains queued',e?.message);if(!isActive())break;}}return posted})}
