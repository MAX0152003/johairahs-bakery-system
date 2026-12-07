// Reviewed, licensed product assets only. Empty until genuine assets are supplied.
// Each entry: {productId,barcode,packSize,model,sha256,source,license}.
// No remote URLs, no fuzzy matching and no fabricated product identity.
export const VERIFIED_MODELS=Object.freeze([]);
export function verifiedAsset(product,entries=VERIFIED_MODELS){
 const norm=s=>String(s??'').trim().toLowerCase().replace(/\s+/g,'');
 if(!product?.id||!norm(product.barcode)||!norm(product.pack_size))return null;
 return entries.find(e=>String(e.productId)===String(product.id)&&norm(e.barcode)===norm(product.barcode)&&norm(e.packSize)===norm(product.pack_size)&&/^\/assets\/verified-models\/[a-z0-9_-]+\.glb$/i.test(e.model)&&/^[a-f0-9]{64}$/i.test(e.sha256)&&e.source&&e.license)||null;
}
export async function loadVerifiedModel(product,{signal,fetcher=fetch,entries=VERIFIED_MODELS}={}){
 const entry=verifiedAsset(product,entries);if(!entry)return null;
 const key='/__verified-model-cache/'+entry.sha256.toLowerCase();let cache;try{if(typeof caches!=='undefined')cache=await caches.open('jhb-verified-models-v370')}catch{}
 const digest=async bytes=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),v=>v.toString(16).padStart(2,'0')).join('');
 if(signal?.aborted)throw new Error('Model load canceled');
 try{const saved=await cache?.match(key);if(saved){const bytes=new Uint8Array(await saved.arrayBuffer());if(bytes.length<=8*1024*1024&&await digest(bytes)===entry.sha256.toLowerCase())return {bytes,entry};await cache.delete(key)}}catch{}
 const r=await fetcher(entry.model,{signal,credentials:'same-origin',redirect:'error'});
 if(!r.ok||Number(r.headers.get('content-length')||0)>8*1024*1024)throw Error('Model unavailable');
 const reader=r.body?.getReader();if(!reader)throw Error('Model stream unavailable');
 const chunks=[];let total=0;try{while(true){const {done,value}=await reader.read();if(done)break;total+=value.length;if(total>8*1024*1024)throw Error('Model too large');chunks.push(value)}}finally{await reader.cancel().catch(()=>{});reader.releaseLock()}
 const bytes=new Uint8Array(total);let offset=0;for(const chunk of chunks){bytes.set(chunk,offset);offset+=chunk.length}
 const hash=await digest(bytes);
 if(hash!==entry.sha256.toLowerCase())throw Error('Model integrity mismatch');
 if(signal?.aborted)throw Error('Model load canceled');
 try{if(cache){const keys=await cache.keys();for(const old of keys.slice(0,Math.max(0,keys.length-3)))await cache.delete(old);await cache.put(key,new Response(bytes,{headers:{'Content-Type':'model/gltf-binary'}}))}}catch{}
 return {bytes,entry};
}
