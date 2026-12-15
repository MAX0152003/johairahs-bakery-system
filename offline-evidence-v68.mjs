import {matchingAutoPhotoBackupPath} from './catalog-photo-revision-v177.mjs?v=19502';
/* V68: read-only, per-account offline public references and product image warmup.
 * Never caches credentials, private receipts, customer details or auth tokens.
 * Store prices are dated references, never approved sale prices.
 */
const prefix='jhb-public-evidence-v68:';
const maxQueries=45,maxProducts=24,maxAge=30*86400000;
const clean=value=>String(value||'').toLowerCase().trim().replace(/\s+/g,' ');
const safeAccount=id=>/^[a-f0-9-]{16,40}$/i.test(String(id||''))?String(id):'';
const key=id=>prefix+safeAccount(id);
const safePrice=p=>{
 const amount=Number(p?.price);
 if(!Number.isFinite(amount)||amount<=0||amount>200000||p?.currency!=='PHP'||!['retailer','observed','suggested','wholesale_case'].includes(p.kind)||(p.price_per&&p.price_per!=='UNIT'))return null;
 if(p.kind==='wholesale_case'){const count=Number(p.case_quantity),total=Number(p.case_price);if(!Number.isSafeInteger(count)||count<2||!Number.isFinite(total)||total<=0||Math.abs(amount-Math.round(total/count*100)/100)>.011)return null;}
 try{const u=new URL(p.source_url);if(u.protocol!=='https:'||u.username||u.password||u.port)return null;}catch{return null;}
 return {price:amount,currency:'PHP',kind:p.kind,price_per:p.price_per||'UNIT',
  source:String(p.source||'').slice(0,60),source_url:String(p.source_url||'').slice(0,700),
  case_price:Number(p.case_price)||undefined,case_quantity:Number(p.case_quantity)||undefined,
  date:p.date||'',retrieved_at:p.retrieved_at||''};
};
const publicRow=r=>({
 code:String(r.code||'').slice(0,20),product_name:String(r.product_name||'').slice(0,160),
 brands:String(r.brands||'').slice(0,80),quantity:String(r.quantity||'').slice(0,40),
 description:String(r.description||'').slice(0,280),categories:String(r.categories||'').slice(0,160),
 source:String(r.source||'').slice(0,60),source_url:String(r.source_url||'').slice(0,700),
 image_url:String(r.image_url||'').slice(0,700),image_front_small_url:String(r.image_front_small_url||'').slice(0,700),
 image_source:String(r.image_source||'').slice(0,60),image_source_url:String(r.image_source_url||'').slice(0,700),
 identity_only:r.identity_only===true,identity_conflict:r.identity_conflict===true,
 match_basis:String(r.match_basis||'').slice(0,48),match_confidence:String(r.match_confidence||'').slice(0,180),
 public_price:r.identity_only||r.identity_conflict?null:safePrice(r.public_price),
 price_references:!r.identity_only&&!r.identity_conflict&&Array.isArray(r.price_references)?r.price_references.slice(0,6).map(safePrice).filter(Boolean):[],
 retrieved_at:r.retrieved_at||'',
 photo_candidates:Array.isArray(r.photo_candidates)?r.photo_candidates.slice(0,4).map(p=>({
  image_url:String(p.image_url||'').slice(0,700),image_source:String(p.image_source||'').slice(0,60),
  image_source_url:String(p.image_source_url||'').slice(0,700)})):[]
});
const storage=()=>{try{return typeof localStorage!=='undefined'?localStorage:null}catch{return null}};
function records(id){
 const store=storage(),idKey=key(id);
 if(!idKey.endsWith(':')&&store)try{
  const value=JSON.parse(store.getItem(idKey)||'null');
  if(Array.isArray(value))return value.filter(x=>x&&typeof x.query==='string'&&Date.now()-x.at<maxAge).slice(0,maxQueries);
 }catch{}
 return [];
}
const titleWords=value=>new Set(clean(value).replace(/[^a-z0-9]+/g,' ').split(' ').filter(x=>x.length>=2));
const looksLike=(row,q)=>{
 const term=clean(q),code=String(row.code||'');
 if(/^\d{8,14}$/.test(term))return code===term||code.length!==8&&term.length!==8&&/^\d{12,14}$/.test(code)&&/^\d{12,14}$/.test(term)&&code.padStart(14,'0')===term.padStart(14,'0');
 const words=titleWords(term),name=titleWords([row.brands,row.product_name,row.quantity].join(' '));
 return words.size>0&&[...words].every(w=>name.has(w)||[...name].some(x=>x.startsWith(w)&&w.length>=4));
};
export function offlinePublicResults(query,id){
 if(!safeAccount(id))return {products:[],sources:[],source_status:'offline_saved',offline:true};
 const term=clean(query),entries=records(id).sort((a,b)=>b.at-a.at);
 const selected=new Map();
 // A conflict recorded in the latest exact scan takes precedence over older
 // apparently complete cached results for the same barcode.
 const latest=entries.find(x=>x.query===term);
 if(latest?.products?.some(r=>r.identity_conflict||r.identity_only)){
  return {products:latest.products.filter(r=>looksLike(r,term)).map(r=>({...r,offline_reference:true})),sources:[{name:'Saved public references',status:'offline'}],source_status:'offline_saved',offline:true,cached_at:latest.at,note:'Saved identity evidence · check the original package.'};
 }
 // Exact cached query first; broader cached related products only after that.
 for(const record of entries.sort((a,b)=>Number(b.query===term)-Number(a.query===term)||b.at-a.at))
  for(const row of record.products||[]){
   if(!looksLike(row,term))continue;
   const label=row.code||clean(row.product_name+' '+row.quantity);
   if(!selected.has(label))selected.set(label,{...row,offline_reference:true});
   if(selected.size>=maxProducts)break;
  }
 const products=[...selected.values()].slice(0,maxProducts);
 return {products,sources:[{name:'Saved public references',status:'offline'}],
  source_status:'offline_saved',offline:true,
  cached_at:entries.find(x=>x.query===term)?.at||entries[0]?.at||null,
  note:'Saved public information · prices may be outdated. No internet request was made.'};
}
export function rememberPublicResults(query,id,data){
 const store=storage();if(!store||!safeAccount(id)||!Array.isArray(data?.products))return false;
 const q=clean(query);if(!q||q.length>100)return false;
 const next=records(id).filter(x=>x.query!==q);
 next.unshift({query:q,at:Date.now(),products:data.products.slice(0,maxProducts).map(publicRow)});
 try{store.setItem(key(id),JSON.stringify(next.slice(0,maxQueries)));return true}catch{return false}
}
let lastWarmKey='',lastWarmAt=0;
export async function precacheProductImages(products=[],photos=[],db=null,{force=false,current=()=>true}={}){
 if(typeof navigator==='undefined'||!navigator.serviceWorker?.controller||!navigator.onLine||navigator.connection?.saveData||!current())return;
 try{const space=await navigator.storage?.estimate?.();if(space?.quota&&((space.usage||0)/space.quota>.85||space.quota-(space.usage||0)<32*1024*1024))return;}catch{}
 const urls=new Set();
 for(const p of products.filter(p=>p.active!==false&&!p.merged_into).slice(0,500)){
  const url=p.image_url;if(typeof url==='string'&&url.startsWith('https://'))urls.add(url);
  const autoPath=matchingAutoPhotoBackupPath(p);if(db&&autoPath)try{urls.add(db.storage.from('catalog-product-photos').getPublicUrl(autoPath).data.publicUrl)}catch{}
  if(db&&p.image_url_locked&&p.photo_revision&&p.image_backup_path===String(p.image_backup_path||'')&&p.image_backup_path.split('/')[1]===p.id&&p.image_backup_path.split('/')[2]==='manual-'+p.photo_revision+'.png')try{urls.add(db.storage.from('catalog-product-photos').getPublicUrl(p.image_backup_path).data.publicUrl)}catch{}
 }
 if(db)for(const item of photos.slice(0,500))if(item.storage_path)
  try{urls.add(db.storage.from('catalog-product-photos').getPublicUrl(item.storage_path).data.publicUrl)}catch{}
 if(!urls.size||!navigator.onLine||navigator.connection?.saveData||!current())return;
 const list=[...urls].slice(0,600),key=list.slice().sort().join('\n');if(!force&&key===lastWarmKey&&Date.now()-lastWarmAt<55000)return;
 try{const controller=navigator.serviceWorker.controller;if(!controller)return;controller.postMessage({type:'JHB_CACHE_CATALOG_IMAGES_V68',urls:list});lastWarmKey=key;lastWarmAt=Date.now();}catch{}
}
