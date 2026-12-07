// Durable copies of locally accepted transparent photos only.
export const CLOUD_TABLE='catalog_processed_photos_v545',CLOUD_MAX=350000;
const hex=bytes=>Array.from(new Uint8Array(bytes),v=>v.toString(16).padStart(2,'0')).join('');
export async function mediaDigest(value){return hex(await crypto.subtle.digest('SHA-256',typeof value==='string'?new TextEncoder().encode(value):await value.arrayBuffer()))}
const id=value=>/^[a-f0-9-]{36}$/i.test(String(value||''));
export function validCloudRecord(row,product,hash){
 return Boolean(row&&id(row.owner_id)&&id(product)&&row.product_id===product&&row.source_hash===hash&&/^[a-f0-9]{64}$/.test(row.content_hash)&&row.kind==='transparent'&&Number.isInteger(row.byte_size)&&row.byte_size>0&&row.byte_size<=CLOUD_MAX&&row.storage_path===row.owner_id+'/'+product+'/processed-'+hash+'.png');
}
export async function restoreCloudPreview(db,product,source,current=()=>true,load=globalThis.fetch){
 if(!id(product)||!current())return null;
 try{const hash=await mediaDigest(source);if(!current())return null;const {data,error}=await db.from(CLOUD_TABLE).select('product_id,source_hash,content_hash,owner_id,storage_path,byte_size,kind').eq('product_id',product).eq('source_hash',hash).maybeSingle();if(error||!current()||!validCloudRecord(data,product,hash))return null;
  const url=db.storage.from('catalog-product-photos').getPublicUrl(data.storage_path).data.publicUrl;const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),8000);try{const response=await load(url,{credentials:'omit',signal:controller.signal});if(!response.ok||!/^image\/png(?:;|$)/i.test(response.headers.get('content-type')||'')||Number(response.headers.get('content-length')||0)>CLOUD_MAX)return null;const blob=await response.blob();if(blob.size!==data.byte_size||await mediaDigest(blob)!==data.content_hash||!current())return null;return blob;}finally{clearTimeout(timer)}
 }catch{return null}
}
export async function saveCloudPreview(db,owner,product,source,blob,current=()=>true){
 if(!id(owner)||!id(product)||blob?.type!=='image/png'||!blob.size||blob.size>CLOUD_MAX||!current())return 'skipped';
 try{
  const source_hash=await mediaDigest(source),content_hash=await mediaDigest(blob),storage_path=owner+'/'+product+'/processed-'+source_hash+'.png';if(!current())return 'paused';
  const table=db.from(CLOUD_TABLE),existing=await table.select('product_id,source_hash,content_hash,owner_id,storage_path,byte_size,kind').eq('product_id',product).eq('source_hash',source_hash).maybeSingle();
  if(existing.error||!current())return 'unavailable';if(validCloudRecord(existing.data,product,source_hash))return 'already-backed-up';
  const bucket=db.storage.from('catalog-product-photos');const upload=await bucket.upload(storage_path,blob,{contentType:'image/png',cacheControl:'31536000',upsert:false});if(upload.error)return 'unavailable';
  if(!current())return 'paused';
  const result=await db.from(CLOUD_TABLE).insert({product_id:product,source_hash,content_hash,owner_id:owner,storage_path,byte_size:blob.size,kind:'transparent'});
  if(result.error){if(current()&&result.error.code!=='23505')await bucket.remove([storage_path]).catch(()=>{});return 'unavailable'}return 'backed-up';
 }catch{return 'unavailable'}
}
