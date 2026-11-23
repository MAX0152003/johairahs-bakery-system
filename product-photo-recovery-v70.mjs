/* V70 verified, bounded photo recovery for staff estimates, saved scans and catalog.
 * Prefer exact GTIN or strict name+package matches, original retailer/manufacturer
 * pages and clean backgrounds. Google Images is a user-verification fallback:
 * an unlicensed thumbnail or name-only search hit is never auto-attached.
 */
import {validGtin,barcodeEquivalent,canonicalPack,stripProductPack,tokens} from './product-tools.js';
import {searchPublicProducts,fetchReferenceDetails,safeReferenceUrl} from './product-assist.js';
import {assessProductImage,photoQualityScore,factsImage} from './product-photo-quality-v68.mjs';

const allowedHosts=new Set([
 'store.iloilosupermart.com','static.wixstatic.com',
 'ddmmw-assets.s3.ap-southeast-1.amazonaws.com',
 'assets.unileversolutions.com','www.milo.com.ph','cdn.store-assets.com','media.staluciagrocers.com','ph-live-01.slatic.net',
 'images.openfoodfacts.org','images.openproductsfacts.org',
 'images.openbeautyfacts.org','images.openpetfoodfacts.org'
]);
const verifiedImage=url=>{
 const safe=safeReferenceUrl(url);
 try{
  const u=new URL(safe);
  if(!allowedHosts.has(u.hostname))return '';
  if(u.hostname==='store.iloilosupermart.com'&&!u.pathname.startsWith('/wp-content/uploads/'))return '';
  if(u.hostname==='static.wixstatic.com'&&!u.pathname.startsWith('/media/'))return '';
  if(u.hostname.includes('ddmmw-assets')&&!u.pathname.startsWith('/products/'))return '';
  if(u.hostname==='assets.unileversolutions.com'&&!/^\/v1\/\d+\.(?:png|jpg|webp)$/i.test(u.pathname))return '';
  if(u.hostname==='www.milo.com.ph'&&!u.pathname.startsWith('/sites/default/files/'))return '';
  if(u.hostname==='cdn.store-assets.com'&&!/^\/s\/377840\/i\/\d+\.(?:jpe?g|png|webp)$/i.test(u.pathname))return '';
  if(u.hostname==='media.staluciagrocers.com'&&!/^\/products\/\d{8,14}-[A-Za-z0-9_-]+\.(?:jpe?g|png|webp)$/i.test(u.pathname))return '';
  if(u.hostname==='ph-live-01.slatic.net'&&!/^\/p\/[a-f0-9]{32}\.(?:jpe?g|png|webp)$/i.test(u.pathname))return '';
  return safe;
 }catch{return ''}
};
const nameWords=value=>[...new Set(tokens(stripProductPack(value)).filter(w=>w.length>=3&&
 !['product','original','pack','piece','pieces','sachet','powder','powdered','instant','drink','milk','ice','cream'].includes(w)))];
const pack=value=>canonicalPack(value||'');
const identityMatches=(input,row)=>{
 const wanted=String(input.barcode||input.code||'').trim(),code=String(row.code||row.barcode||'').trim();
 const exact=validGtin(wanted)&&validGtin(code)&&barcodeEquivalent(wanted,code);
 if(validGtin(wanted)&&validGtin(code)&&!exact)return null;
 const packA=pack(input.pack_size||input.quantity||input.name||input.product_name);
 const packB=pack(row.quantity||row.pack_size||row.product_name||row.name);
 if(packA&&packB&&packA!==packB)return null;
 if(exact)return {level:'barcode',score:170};
 if(!packA||!packB||packA!==packB)return null;
 const a=nameWords(input.name||input.product_name),b=nameWords(row.product_name||row.name);
 const shared=a.filter(w=>b.includes(w)).length,union=new Set([...a,...b]).size;
 if(!a.length||!b.length||shared<Math.min(2,a.length,b.length))return null;
 const overlap=shared/Math.max(Math.min(a.length,b.length),1),jaccard=shared/union;
 if(overlap<.85||jaccard<.58)return null;
 const brand=String(input.brand||input.brands||'').trim().toLowerCase();
 const listed=String(row.brands||row.brand||'').trim().toLowerCase();
 if(brand&&listed&&brand!==listed&&!brand.includes(listed)&&!listed.includes(brand))return null;
 return {level:'name_and_pack_size',score:75+Math.round(jaccard*20)};
};
const cache=new Map(),maxCache=110,storagePrefix='jhb-photo-recovery-v70:';
const account=()=>{
 try{const id=window.JohairahOfflineUserId?.();return /^[a-f\d-]{20,40}$/i.test(String(id))?id:''}
 catch{return ''}
};
const key=item=>[String(item.barcode||item.code||''),String(item.name||item.product_name||'').toLowerCase(),String(item.pack_size||item.quantity||'')].join('|');
function localGet(id){
 if(!id||typeof localStorage==='undefined')return {};
 try{return JSON.parse(localStorage.getItem(storagePrefix+id)||'{}')||{}}catch{return {}}
}
function saveCached(id,k,item){
 if(!id||!item?.image_url)return;
 const values=localGet(id);values[k]={...item,at:Date.now()};
 const keys=Object.keys(values);if(keys.length>85)for(const old of keys.slice(0,keys.length-85))delete values[old];
 try{localStorage.setItem(storagePrefix+id,JSON.stringify(values))}catch{}
}
export const googleImageVerificationUrl=product=>{
 const query=[product?.name||product?.product_name,product?.pack_size||product?.quantity,
   product?.barcode||product?.code,'product packaging Philippines'].filter(Boolean).join(' ').slice(0,150);
 return 'https://www.google.com/search?tbm=isch&q='+encodeURIComponent(query);
};
export function locallySavedPhoto(item){
 const k=key(item),v=localGet(account())[k];
 if(v&&Date.now()-v.at<30*86400000&&verifiedImage(v.image_url))return v;
 return null;
}
const imagesFrom=product=>{
 const records=[product,...(Array.isArray(product?.photo_candidates)?product.photo_candidates.map(candidate=>({...product,...candidate})):[])];
 return records.flatMap(record=>{
  const url=verifiedImage(record.image_url||record.image_front_small_url);
  return url?[{image_url:url,image_source:record.image_source||record.source||'Public reference',
   image_source_url:record.image_source_url||record.source_url||'',source_name:record.product_name||'',record}]:[];
 });
};
export async function resolveProductPhoto(item,{candidates=[],allowOnline=true}={}){
 const existing=locallySavedPhoto(item);
 if(!allowOnline||typeof navigator!=='undefined'&&!navigator.onLine)return existing;
 const k=key(item);
 if(cache.has(k))return cache.get(k);
 const job=(async()=>{
  const rows=[...(Array.isArray(candidates)?candidates:[])];
  const barcode=String(item.barcode||item.code||'');
  const name=String(item.name||item.product_name||'').trim();
  const label=String(item.pack_size||item.quantity||'');
  if(!barcode&&!name)return existing;
  // Exact barcode sources usually deliver the safest photo; keyword discovery
  // supplements sparse barcode indexes (rice, powder, household items).
  try{
   const hint={code:barcode,product_name:name,brands:item.brand||item.brands||'',quantity:label};
   const queries=[];
   if((validGtin(barcode)||label)&&name)queries.push(fetchReferenceDetails(hint,{image:true,price:false}));
   if(name.length>=4)queries.push(searchPublicProducts([name,label].filter(Boolean).join(' ').slice(0,90)));
   else if(validGtin(barcode))queries.push(searchPublicProducts(barcode));
   const settled=await Promise.allSettled(queries);
   for(const record of settled)if(record.status==='fulfilled'){
    const result=record.value;
    if(Array.isArray(result?.products))rows.push(...result.products);
    else if(result?.image_url)rows.push({...hint,...result,source:result.image_source||'Verified public reference',
     source_url:result.image_source_url,quantity:result.reference_pack||label,
     product_name:result.reference_name||name});
   }
  }catch{/* Public sources are optional; saved images remain available. */}
  const choices=new Map();
  for(const row of rows){
   const match=identityMatches(item,row);
   if(!match)continue;
   for(const candidate of imagesFrom(row)){
    const photo=candidate.image_url;
    if(!choices.has(photo)||choices.get(photo).match.score<match.score)
     choices.set(photo,{...candidate,match});
   }
  }
  const evaluate=[...choices.values()].slice(0,7);
  const checked=await Promise.all(evaluate.map(async x=>({
   ...x,quality:await assessProductImage(x.image_url).catch(()=>null)
  })));
  const ranked=checked.filter(x=>{
   if(!x.quality||x.quality.width<240||x.quality.height<200)return false;
   if(factsImage(x.image_url))return x.quality.whiteBackground&&
     x.quality.width>=400&&x.quality.height>=300;
   return true;
  }).sort((a,b)=>(b.match.score+photoQualityScore(b.quality,b.image_source))-
   (a.match.score+photoQualityScore(a.quality,a.image_source)));
  const best=ranked[0];
  if(!best)return existing;
  const result={
   image_url:best.image_url,image_source:best.image_source,
   image_source_url:best.image_source_url,match_basis:best.match.level,
   resolution:best.quality.width+'×'+best.quality.height,
   white_background:best.quality.whiteBackground,verified_at:new Date().toISOString()
  };
  saveCached(account(),k,result);
  try{navigator.serviceWorker?.controller?.postMessage({
   type:'JHB_CACHE_CATALOG_IMAGES_V68',urls:[result.image_url]
  })}catch{}
  return result;
 })();
 if(cache.size>=maxCache)cache.delete(cache.keys().next().value);
 cache.set(k,job);
 return job.finally(()=>{if(cache.get(k)===job)cache.delete(k)});
}

export {identityMatches as matchPhotoIdentity};
