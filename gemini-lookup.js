/* Johairah's Bakery · one free-tier product lookup pipeline.
 * Gemini identifies; the existing public-search endpoint supplies evidence/photos/PHP references.
 * No key or grounded prices in browser. Uploaded photos are compressed before upload.
 */
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.95.0';
const config=window.JOHAIRAH_CONFIG||{};
const db=config.url&&config.publishableKey?createClient(config.url,config.publishableKey,{auth:{persistSession:true,autoRefreshToken:false,detectSessionInUrl:false}}):null;
const $=s=>document.querySelector(s);
const searchSvg='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></svg>';
let current=null,pending=null,lastQuery='',lastRunAt=0,requestNumber=0,quotaUntil=0;
const cache=new Map();
function isLookup(){return Boolean($('.lookup-entry #scanInput')&&$('#pricePanel')&&$('#unifiedAISlot'));}
function compact(text,n=150){return String(text||'').replace(/[\x00-\x1f]/g,'').trim().slice(0,n);}
function getSection(text,heading){const lines=String(text||'').split(/\r?\n/);const idx=lines.findIndex(l=>new RegExp('^\\s*'+heading+'\\s*:', 'i').test(l));return idx<0?'':compact(lines[idx].replace(/^[^:]*:\s*/,''),140);}
function parseIdentity(data,query=''){
 const text=String(data?.text||'');
 const product=getSection(text,'PRODUCT');
 const brand=getSection(text,'BRAND\\s*\\/\\s*MODEL');
 const size=getSection(text,'SIZE');
 let name=product.replace(/\s*\((?:variant|model|unverified|ambiguous)[^)]*\)\s*/ig,'').trim();
 if(/^(?:unknown|not identifiable|unable to identify|not visible|unidentified|n\/a|none|no product)/i.test(name))name='';
 const specsPart=String(text.match(/3\s+KEY\s+SPECS\s*:\s*([^\n]*)/i)?.[1]||'');
 const specs=specsPart.split(/(?:\s*\d+\.\s*|\s*;\s*)/).map(x=>compact(x,90)).filter(Boolean).slice(0,3);
 if(!name&&query&&!/^\d{8,14}$/.test(query))name=compact(query,130);
 if(!name)return null;
 return {name:compact(name,130),brand:compact(brand,80),size:compact(size,45),specs};
}
function errorText(error){return compact(error?.message||'AI unavailable. Free catalog and internet lookup remain available.',150);}
function status(message,error=false){const el=$('#unifiedAIStatus');if(!el)return;el.textContent=message;el.classList.toggle('is-error',error);el.hidden=!message;}
function mount(){
 if(!isLookup())return;
 const button=$('#lookupSubmit');if(button&&!button.classList.contains('unified-search-button')){
  button.classList.add('unified-search-button');button.innerHTML=searchSvg+'<span>Search</span>';button.title='Search approved products and free public references';
 }
 const slot=$('#unifiedAISlot');if(slot&&!$('#unifiedAIStatus')){
  const p=document.createElement('p');p.id='unifiedAIStatus';p.className='unified-ai-status';p.setAttribute('role','status');p.hidden=true;slot.append(p);
  const row=document.createElement('div');row.id='unifiedAIIdentity';slot.append(row);
  const action=document.createElement('button');action.type='button';action.className='btn outline small on-demand-ai';action.id='tryGeminiIdentification';action.textContent='Try AI identification';action.hidden=true;action.title='Optional AI identification uses a limited free quota';slot.append(action);
 }
 updateView();
}
function updateView(){
 const area=$('#unifiedAIIdentity');if(!area)return;
 const action=$('#tryGeminiIdentification');if(action)action.hidden=Boolean(current?.identity)||Date.now()<quotaUntil||!$('#scanInput')?.value.trim();
 area.replaceChildren();
 if(!current?.identity)return;
 const hasRows=Boolean($('#storeSection:not([hidden]) .result-item, #internetSection:not([hidden]) .reference-row'));
 const hint=document.createElement('div');hint.className=hasRows?'unified-ai-match-summary':'unified-ai-identification';
 if(current.imageUrl&&!hasRows){const image=document.createElement('img');image.src=current.imageUrl;image.alt='Photo used for identification';image.className='unified-ai-photo';hint.append(image)}
 const details=document.createElement('div');details.className='unified-ai-copy';
 const name=document.createElement('strong');name.textContent=current.identity.name;details.append(name);
 const size=document.createElement('small');size.textContent=[current.identity.brand,current.identity.size].filter(Boolean).join(' · ')||'Confirm exact product and size';details.append(size);
 hint.append(details);
 if(!hasRows){const price=document.createElement('b');price.textContent='Price unavailable';price.className='unified-ai-price';hint.append(price)}
 const show=document.createElement('button');show.type='button';show.className='unified-view-identity';show.textContent='View';show.setAttribute('aria-label','View AI product identification');
 show.addEventListener('click',()=>{
   window.JohairahUnifiedLookup?.applyIdentity(current.identity,{fromPhoto:false,forceView:true});
   if(window.innerWidth<=820)$('#pricePanel')?.scrollIntoView({behavior:'smooth',block:'nearest'});
 });
 hint.append(show);area.append(hint);
}
async function compressImage(file){
 if(!/^image\//.test(file?.type||''))throw Error('Choose an image.');
 if(file.size>20*1024*1024)throw Error('Photo exceeds 20 MB.');
 const url=URL.createObjectURL(file);
 try{
  const image=new Image();image.src=url;
  await new Promise((resolve,reject)=>{image.onload=resolve;image.onerror=()=>reject(Error('Cannot open this photo. Try JPG or PNG.'))});
  const max=Math.max(image.naturalWidth,image.naturalHeight);if(!max)throw Error('Photo is empty.');
  for(const limit of [1400,1100,800]){
   const ratio=Math.min(1,limit/max),canvas=document.createElement('canvas');
   canvas.width=Math.max(1,Math.round(image.naturalWidth*ratio));canvas.height=Math.max(1,Math.round(image.naturalHeight*ratio));
   canvas.getContext('2d',{alpha:false}).drawImage(image,0,0,canvas.width,canvas.height);
   const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',limit===1400?.78:.68));
   if(!blob)throw Error('Cannot compress photo.');if(blob.size>1_800_000)continue;
   const encoded=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(String(reader.result).split(',')[1]);reader.onerror=()=>reject(Error('Cannot read compressed photo.'));reader.readAsDataURL(blob)});
   return {imageBase64:encoded,mimeType:'image/jpeg'};
  }
  throw Error('Photo is still too large. Try another image.');
 }finally{URL.revokeObjectURL(url)}
}
async function runSearch({query='',imageFile=null,force=false}={}){
 if(!isLookup()||!db||!navigator.onLine)return false;
 if(Date.now()<quotaUntil){status('Free AI quota used up. Barcode, catalog and internet lookup still work.');return false;}
 query=compact(query,200);if(!query&&!imageFile)return false;
 if(pending)return false;
 const dedupeKey=imageFile?'':query.toLowerCase();
 if(!force&&dedupeKey===lastQuery&&Date.now()-lastRunAt<60000)return false;
 if(!force&&Date.now()-lastRunAt<11000)return false;
 lastQuery=dedupeKey;lastRunAt=Date.now();const seq=++requestNumber;
 mount();status(imageFile?'Identifying the photo…':'Identifying product…');
 if(dedupeKey&&cache.has(dedupeKey)){
  current={identity:cache.get(dedupeKey),imageUrl:null};status('');updateView();return Boolean(current.identity);
 }
 try{
  const {data:{session}}=await db.auth.getSession();if(!session?.access_token)throw Error('Sign in to identify products.');
  const body={query};if(imageFile)Object.assign(body,await compressImage(imageFile));
  pending=db.functions.invoke('product-search',{body});
  const {data,error}=await pending;
  if(error){let message=error.message||'Gemini identification unavailable';let statusCode=error.context?.status;try{const info=await error.context?.json?.();if(info?.error)message=info.error;if(info?.diagnosticCode==='GEMINI_QUOTA')statusCode=429}catch{}if(statusCode===429||/quota|limit reached|resource exhausted/i.test(message)){quotaUntil=Date.now()+60*60*1000;throw Error('Free AI quota reached. Use the camera barcode scanner, label OCR, or free public search.')}throw Error(message)}
  const identity=parseIdentity(data,query);
  if(!identity)throw Error('Could not identify the exact product. Try another photo or a clearer name.');
  if(seq!==requestNumber||!isLookup())return false;
  if(!imageFile&&$('#scanInput')?.value.trim()!==query)return false;
  if(dedupeKey){if(cache.size>=30)cache.delete(cache.keys().next().value);cache.set(dedupeKey,identity)}
  if(current?.imageUrl)URL.revokeObjectURL(current.imageUrl);
  current={identity,imageUrl:imageFile?URL.createObjectURL(imageFile):null};
  status('');
  // When a camera scan identifies a product, the existing app automatically
  // searches local approved items and free internet sources using that identity.
  if(imageFile)window.JohairahUnifiedLookup?.applyIdentity(identity,{fromPhoto:true});
  else window.JohairahUnifiedLookup?.applyIdentity(identity,{fromPhoto:false});
  updateView();return true;
 }catch(error){
  if(seq===requestNumber){status(errorText(error),true);updateView()}
  return false;
 }finally{pending=null}
}
async function analyzePhoto(file){return runSearch({query:$('#scanInput')?.value||'',imageFile:file,force:true})}
window.JohairahUnifiedAI={analyzePhoto,runSearch};

document.addEventListener('click',event=>{
 if(!isLookup())return;
 if(event.target.closest('#tryGeminiIdentification')){
  const query=$('#scanInput')?.value.trim();if(query)void runSearch({query,force:true});
 }
 if(event.target.closest('#clearSearch')){requestNumber++;if(current?.imageUrl)URL.revokeObjectURL(current.imageUrl);current=null;lastQuery='';status('');updateView()}
});
document.addEventListener('input',event=>{
 if(event.target?.id!=='scanInput'||!isLookup())return;
 requestNumber++;if(current?.imageUrl)URL.revokeObjectURL(current.imageUrl);current=null;status('');updateView();
 // Searching and Enter always use catalog + free public product sources only.
 // Gemini is an explicit on-demand option or a camera-photo fallback.
});
// The main app replaces the lookup DOM after selecting products/camera scans.
// Remount just the small icon + AI identity in the same results list.
const appRoot=$('#app');
let mounting=false;
if(appRoot){new MutationObserver(()=>{
 if(mounting)return;mounting=true;
 queueMicrotask(()=>{mounting=false;mount()});
}).observe(appRoot,{childList:true,subtree:false})}
mount();