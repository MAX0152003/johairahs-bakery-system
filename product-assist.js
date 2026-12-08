import {barcodeEquivalent, canonicalPack, validGtin} from './product-tools.js';
import {suggestCategory} from './catalog-tools.js';
import {offlinePublicResults,rememberPublicResults} from './offline-evidence-v68.mjs?v=59900';

const searchCache = new Map();
const evidenceCache = new Map();
const sizePattern = /\b(?:\d+\s*[x×]\s*)?\d+(?:[.,/]\d+)?\s*(?:kg|g|grams?|mg|ml|l|liters?|litres?|oz|lbs?|pcs?|pieces?|sachets?)\b(?:\s*[x×]\s*\d+\b|\s+\d+\s*['’]?s\b)?/i;
const normalize = value => String(value || '').normalize('NFKD').toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
const nameKey = value => normalize(String(value || '').replace(sizePattern, '')).replace(/\bcoke\b/g, 'coca cola');
export const extractPack = value => String(value || '').match(sizePattern)?.[0] || '';

function packKey(value) {
 const pack=extractPack(value).replace('×','x');
 const first=pack.match(/^(\d+)\s*x\s*/i),last=pack.match(/\s*x\s*(\d+)$|\s+(\d+)\s*['’]?s$/i);
 const count=Number(first?.[1]||last?.[1]||last?.[2]||1);
 const unit=pack.replace(/^\d+\s*x\s*/i,'').replace(/\s*x\s*\d+$|\s+\d+\s*['’]?s$/i,'');
 const size=canonicalPack(unit)||normalize(unit).replace(/ /g,'');
 return size&&(count>1?`${count}x${size}`:size);
}

const approvedRetailPhotoHosts={
 'store.iloilosupermart.com':'/wp-content/uploads/',
 'static.wixstatic.com':'/media/',
 'ddmmw-assets.s3.ap-southeast-1.amazonaws.com':'/products/',
 'assets.unileversolutions.com':'/v1/',
 'www.milo.com.ph':'/sites/default/files/',
 'cdn.store-assets.com':'/s/377840/i/'
};
export function safeRetailProductImage(value){
 const url=safeReferenceUrl(value);
 if(!url)return '';
 try{
  const parsed=new URL(url),host=parsed.hostname.toLowerCase();
  if(host==='localhost'||host==='share.google'||host.endsWith('.local')||
    host.endsWith('.internal')||host.includes(':')||
    /^\d{1,3}(?:\.\d{1,3}){3}$/.test(host))return '';
  if((host==='store.iloilosupermart.com'&&parsed.pathname.startsWith('/product/'))||
    (host==='www.citimartdelivery.com.ph'&&parsed.pathname.startsWith('/products/')))return '';
  return url;
 }catch{return ''}
}
export async function resolveImageLink(input) {
 const url=safeReferenceUrl(input);if(!url)return null;
 try {
  const response=await getJSON('/api/resolve-image?'+new URLSearchParams({url}),{timeout:14000});
  return response?.image_url&&safeReferenceUrl(response.image_url)?response:null;
 }catch{return null}
}
export function safeReferenceUrl(value) {
 try {
  const url=new URL(value);
  return url.protocol==='https:'&&!url.username&&!url.password&&!url.port?url.href:'';
 } catch { return ''; }
}

// The static preview and older Vercel builds may lack an /api backend.
// Retry read-only public requests against the known AI-preview search service.
const publicSearchBackend='https://johairahs-bakery-ai-preview.onrender.com';
const publicSearchBackup='https://johairahs-bakery-system.vercel.app';
let renderApiCoolingUntil=0;
async function getJSON(path, {signal, timeout=19000}={}) {
 if(signal?.aborted)throw new DOMException('Search canceled','AbortError');
 const origin=typeof window!=='undefined'?window.location?.origin:'';
 const alternative=/^\/api\/(?:public-search|public-image|resolve-image)(?:\?|$)/.test(path)&&
  origin&&origin!==publicSearchBackend;
 // The Render UI is a static server; requesting /api there returns an HTML
 // fallback after a long delay. Call the existing Render AI backend directly.
 const staticRender=origin==='https://johairahs-bakery-preview.onrender.com';
 const render=publicSearchBackend+path,backup=publicSearchBackup+path;
 // Free Render web services can show HTTP 503 "Application loading" while waking.
 // Use the already-running backup for 90 seconds after a Render API failure.
 const cooling=Date.now()<renderApiCoolingUntil;
 const targets=alternative
  ?(staticRender?(cooling?[backup,render,render]:[render,backup,render,render]):
    [...new Set([path,render,backup,render])]):[path];
 let lastError, fallbackData;
 for(let i=0;i<targets.length;i++){
  if(signal?.aborted)throw new DOMException('Search canceled','AbortError');
  // A second request can reach the free-tier instance after its 503 boot screen.
  if(targets[i].startsWith(publicSearchBackend)&&i>0){
   await new Promise(resolve=>setTimeout(resolve,Math.min(4300,i*1500)));
   if(signal?.aborted)throw new DOMException('Search canceled','AbortError');
  }
  const controller=new AbortController();
  const cancel=()=>controller.abort();
  const remote=targets[i].startsWith(publicSearchBackend);
  const delay=alternative?(remote?Math.min(timeout,12000):23000):Math.max(timeout,21000);
  const timer=setTimeout(()=>controller.abort(),delay);
  signal?.addEventListener('abort',cancel,{once:true});
  try{
   const response=await fetch(targets[i],{signal:controller.signal,credentials:'omit',headers:{Accept:'application/json'}});
   if(!response.ok)throw Error('Search HTTP '+response.status);
   // Some static SPA servers return a successful HTML page for unknown /api paths.
   const kind=response.headers?.get?.('content-type')||'';
   if(kind&&!/\bapplication\/(?:json|[\w.-]+\+json)\b/i.test(kind))throw Error('Search API returned HTML, not JSON');
   const data=await response.json();
   if(!data||typeof data!=='object')throw Error('Invalid search API response');
   if(/^\/api\/public-search\?/.test(path)){
    if(!Array.isArray(data.products))throw Error('Invalid product search response');
    if(i<targets.length-1&&!data.products.length&&['source_timeout','source_unavailable','rate_limited'].includes(data.source_status)){
     fallbackData=data;
     continue;
    }
   }
   if(remote)renderApiCoolingUntil=0;
   return data;
  }catch(error){
   if(signal?.aborted)throw error;
   if(remote)renderApiCoolingUntil=Date.now()+90000;
   lastError=error;
  }
  finally{clearTimeout(timer);signal?.removeEventListener('abort',cancel);}
 }
 if(fallbackData)return fallbackData;
 throw lastError||Error('No public search service was reachable');
}

function userForEvidence(){
 try{return typeof window==='undefined'?'':String(window.JohairahOfflineUserId?.()||'')}catch{return ''}
}
function cachedPublicResults(query){return offlinePublicResults(query,userForEvidence())}
export async function searchPublicProducts(query,{signal,refresh=false}={}){
 const key=query.toLowerCase().trim(),account=userForEvidence();
 const offline=typeof navigator!=='undefined'&&(!navigator.onLine||window.JohairahOfflineActive?.());
 if(offline)return offlinePublicResults(query,account);
 const cached=searchCache.get(key);
 if(!refresh&&cached&&cached.expires>Date.now()&&!signal?.aborted)return cached.value;
 try{
  const data=await getJSON('/api/public-search?'+new URLSearchParams({q:query}),{signal});
  if(!Array.isArray(data.products))throw Error('Invalid product search response');
  if(searchCache.size>=60)searchCache.delete(searchCache.keys().next().value);
  if(['ok','no_match'].includes(data.source_status)){
   searchCache.set(key,{value:data,expires:Date.now()+(data.source_status==='ok'?5*60*1000:15000)});
   if(data.products.length)rememberPublicResults(query,account,data);
  }
  return data;
 }catch(error){
  if(signal?.aborted)throw error;
  const saved=offlinePublicResults(query,account);
  if(saved.products.length)return {...saved,source_status:'cached_source_unavailable'};
  throw error;
 }
}

export {cachedPublicResults};
export function referencePrice(ref) {
 const price=ref?.public_price;
 const amount=Number(price?.price);
 if(!['observed','suggested','retailer','wholesale_case'].includes(price?.kind)||price.currency!=='PHP'||
  !safeReferenceUrl(price.source_url)||!Number.isFinite(amount)||amount<=0||amount>200000||
  (price.price_per&&price.price_per!=='UNIT'))return null;
 if(price.kind==='wholesale_case'){const count=Number(price.case_quantity),total=Number(price.case_price);if(!Number.isSafeInteger(count)||count<2||!Number.isFinite(total)||total<=0||Math.abs(amount-Math.round(total/count*100)/100)>.011)return null;}
 return price;
}

export function referencePriceDate(price) {
 if(price?.date)return 'Dated '+price.date.slice(0,10);
 const checked=new Date(price?.retrieved_at||'');
 if(Number.isFinite(checked.valueOf()))return 'Checked '+checked.toLocaleDateString('en-PH',{timeZone:'Asia/Manila',dateStyle:'medium'});
 return 'Date unavailable';
}

export function fetchReferenceDetails(ref,{image=true,price=true,exclude=''}={}) {
 const barcode=validGtin(ref.code)?ref.code:'';
 const pack=ref.quantity||extractPack(ref.product_name);
 if(!barcode&&!pack)return Promise.resolve(null);
 const params=new URLSearchParams({name:ref.product_name||'',brand:ref.brands||'',pack,barcode,
  fields:[image?'image':'',price?'price':''].filter(Boolean).join(','),exclude});
 const key=params.toString();
 const cached=evidenceCache.get(key);
 if(cached&&cached.expires>Date.now())return cached.value;
 if(evidenceCache.size>=70)evidenceCache.delete(evidenceCache.keys().next().value);
 const entry={expires:Infinity,value:null};
 entry.value=getJSON('/api/public-image?'+key,{timeout:23000}).then(result=>{
  entry.expires=Date.now()+(result.image_url||result.public_price?300000:35000);
  return result;
 },()=>{evidenceCache.delete(key);return null;});
 evidenceCache.set(key,entry);
 return entry.value;
}

export function addReferenceEvidence(ref,details,{replaceImage=false}={}) {
 if(!details)return ref;
 const result={...ref};
 if((replaceImage||!(ref.image_url||ref.image_front_small_url))&&safeRetailProductImage(details.image_url)){
  Object.assign(result,{image_url:details.image_url,image_front_small_url:details.image_front_small_url||'',
   image_source:details.image_source,image_source_url:details.image_source_url,image_match_basis:details.match_confidence});
 }
 if(!referencePrice(ref)&&referencePrice(details))result.public_price=details.public_price;
 return result;
}

export function draftQuery({name,brand,pack,barcode,photoName}) {
 if(validGtin(barcode))return barcode;
 const base=name||photoName||'';
 const branded=brand&&!(` ${normalize(base)} `).includes(` ${normalize(brand)} `)?brand+' '+base:base;
 return [branded,pack&&!extractPack(branded)?pack:''].filter(Boolean).join(' ').slice(0,90).trim();
}

export function draftMatches(products,{name,brand,pack,barcode,photoName}) {
 const wantedPack=packKey(pack)||packKey(name)||packKey(photoName),wantedName=nameKey(name||photoName);
 const wantedBrand=normalize(brand);
 const compatible=products.filter(item=>{
  const size=packKey(item.quantity)||packKey(item.product_name);
  const labels=normalize([item.brands,item.product_name].join(' '));
  return (!wantedPack||!size||wantedPack===size)&&(!wantedBrand||!item.brands||(` ${labels} `).includes(` ${wantedBrand} `));
 });
 const exactCode=validGtin(barcode)?compatible.filter(item=>barcodeEquivalent(barcode,item.code)):[];
 if(exactCode.length===1)return {best:exactCode[0],choices:exactCode,basis:'Exact barcode'};
 const choices=(exactCode.length?exactCode:compatible).slice(0,5);
 if(validGtin(barcode)||!wantedName)return {best:null,choices,basis:''};
 const exactName=item=>[item.product_name,[item.brands,item.product_name].filter(Boolean).join(' ')].some(value=>nameKey(value)===wantedName);
 const exact=compatible.filter(item=>exactName(item)&&(!wantedPack||wantedPack===(packKey(item.quantity)||packKey(item.product_name))));
 const ambiguous=compatible.some(item=>item!==exact[0]&&(!wantedPack||exactName(item)));
 // A name without a pack-size or exact barcode is not enough evidence to
 // auto-fill a price, photo or barcode for a specific store SKU.
 return {best:wantedPack&&exact.length===1&&!ambiguous?exact[0]:null,
  choices,basis:wantedPack?'Name and pack size':'Select the exact pack and variant'};
}

/**
 * Free local assistance before an exact public product has been selected.
 * These hints only echo the user's text or a reliable category rule; they
 * never guess a barcode, price, brand, expiry date, or packaging photo.
 */
export function draftLocalHints({name='',brand='',pack='',photoName=''},catalog=[]) {
 const product=String(name||photoName||'').trim();
 const parsedPack=extractPack(product);
 const suggested=suggestCategory({product_name:product,brand},catalog);
 const category=suggested.confidence==='unknown'?'':suggested.category;
 return {pack_size:pack?'':parsedPack,category,source:'On-device text and category rules'};
}

export function proposalValues(item,catalog) {
 const name=item.product_name||'';
 const pack=item.quantity||extractPack(name);
 const brand=item.brands||'';
 const category=suggestCategory({product_name:name,brand},catalog);
 const formatted=[name,brand&&!normalize(name).includes(normalize(brand))?brand:'',pack&&!extractPack(name)?pack:''].filter(Boolean).join(' · ');
 const price=referencePrice(item);
 return {product_name:name,brand,pack_size:pack,barcode:validGtin(item.code)?item.code:'',
  category:category.confidence==='unknown'?'':category.category,description:item.description||formatted,
  estimated_price:price?Number(price.price).toFixed(2):''};
}
