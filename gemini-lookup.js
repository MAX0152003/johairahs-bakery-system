/* Johairah's Bakery — Lens-style Gemini product lookup UI.
   No Gemini API key is stored or used here. User JWT is sent through Supabase Functions.
   All model output is rendered as text (not HTML) to prevent injection. */
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.95.0';

const cfg = window.JOHAIRAH_CONFIG || {};
const supabase = cfg.url && cfg.publishableKey ? createClient(cfg.url, cfg.publishableKey, {
  auth: { persistSession: true, autoRefreshToken: false, detectSessionInUrl: false },
}) : null;
let pending = null;
let current = null;
let requestNumber = 0;
let previewUrl = null;
let autoTimer = null;
let lastQuery = '';
let lastRunAt = 0;
const cache = new Map();
const $ = (selector) => document.querySelector(selector);

const cameraSvg = `<svg viewBox="0 0 24 24" width="23" height="23" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.8 4H9.2L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.2-3Z"/><circle cx="12" cy="13" r="3.6"/><path d="m19 11 1 0"/></svg>`;
const searchSvg = `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></svg>`;
function isLookup() { return Boolean($('.lookup-entry #scanInput') && $('#pricePanel') && $('#unifiedAISlot')); }

function setStatus(message,isError=false){
 const node=$('#unifiedAIStatus');if(!node)return;
 node.textContent=message;node.hidden=!message;node.classList.toggle('is-error',isError);
}
function mount(){
 if(!isLookup())return;
 const wrap=$('.lookup-entry .searchbar-wrap');
 if(wrap&&!$('#geminiLensUpload')){
  const lens=document.createElement('label');lens.className='gemini-lens-camera';
  lens.title='Take or upload a product photo';lens.setAttribute('aria-label','Identify product with photo');
  lens.innerHTML=cameraSvg+'<input id="geminiLensUpload" type="file" accept="image/*" capture="environment" aria-label="Take or upload product photo"/>';
  wrap.append(lens);$('.lookup-entry')?.classList.add('gemini-lens-entry');
 }
 const search=$('#lookupSubmit');
 if(search&&!search.classList.contains('unified-search-button')){
  search.classList.add('unified-search-button');search.innerHTML=searchSvg+'<span>Search</span>';
 }
 const slot=$('#unifiedAISlot');
 if(slot&&!$('#unifiedAIStatus')){
  const s=document.createElement('p');s.id='unifiedAIStatus';s.className='unified-ai-status';s.role='status';s.hidden=true;slot.append(s);
  const row=document.createElement('div');row.id='unifiedAIIdentity';slot.append(row);
 }
 updateView();
}
function parseIdentity(data,query=''){
 const text=String(data?.text||'');
 const extract=label=>{
  const m=text.split(/\r?\n/).find(line=>new RegExp('^\\s*'+label+'\\s*:','i').test(line));
  return String(m||'').replace(/^[^:]*:\s*/,'').trim();
 };
 let name=extract('PRODUCT').replace(/\s*\((?:variant|model|unverified|ambiguous)[^)]*\)\s*/ig,'').trim();
 if(/^(?:unknown|not identifiable|unable to identify|not visible|unidentified|n\/a|none|no product)/i.test(name))name='';
 if(!name&&query&&!/^\d{8,14}$/.test(query))name=query;
 if(!name)return null;
 const specs=extract('3\\s+KEY\\s+SPECS').split(/(?:\s*\d+\.\s*|\s*;\s*)/).map(x=>x.trim().slice(0,100)).filter(Boolean).slice(0,3);
 return {name:name.slice(0,130),brand:extract('BRAND\\s*\\/\\s*MODEL').slice(0,80),size:extract('SIZE').slice(0,45),specs};
}
function updateView(){
 const area=$('#unifiedAIIdentity');if(!area)return;
 area.replaceChildren();if(!current?.identity)return;
 const hasMatches=Boolean($('#storeSection:not([hidden]) .result-item, #internetSection:not([hidden]) .reference-row'));
 const row=document.createElement('div');row.className=hasMatches?'unified-ai-match-summary':'unified-ai-identification';
 if(current.imageUrl&&!hasMatches){
  const img=document.createElement('img');img.src=current.imageUrl;img.alt='Photo used for identification';img.className='unified-ai-photo';row.append(img);
 }
 const info=document.createElement('div');info.className='unified-ai-copy';
 const name=document.createElement('strong');name.textContent=current.identity.name;info.append(name);
 const size=document.createElement('small');size.textContent=[current.identity.brand,current.identity.size].filter(Boolean).join(' · ')||'Confirm exact packaging and size';info.append(size);row.append(info);
 if(!hasMatches){const price=document.createElement('b');price.className='unified-ai-price';price.textContent='Price unavailable';row.append(price)}
 const view=document.createElement('button');view.type='button';view.className='unified-view-identity';view.textContent='View';view.addEventListener('click',()=>{
  window.JohairahUnifiedLookup?.applyIdentity(current.identity,{fromPhoto:false,forceView:true});
  if(window.innerWidth<=820)$('#pricePanel')?.scrollIntoView({behavior:'smooth',block:'nearest'});
 });row.append(view);area.append(row);
}

async function compressImage(file) {
  if (!/^image\//.test(file.type)) throw Error('Choose an image file.');
  if (file.size > 20 * 1024 * 1024) throw Error('Photo must be under 20 MB.');
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = objectUrl;
    await new Promise((resolve, reject) => {img.onload=resolve;img.onerror=()=>reject(Error('Cannot read this photo. Try JPEG or PNG.'));});
    const original = Math.max(img.naturalWidth,img.naturalHeight);
    if (!original) throw Error('Image contains no pixels.');
    for (const limit of [1400, 1100, 800]) {
      const ratio = Math.min(1, limit / original);
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(img.naturalWidth * ratio));
      canvas.height = Math.max(1, Math.round(img.naturalHeight * ratio));
      canvas.getContext('2d', {alpha:false}).drawImage(img,0,0,canvas.width,canvas.height);
      const blob = await new Promise(resolve => canvas.toBlob(resolve,'image/jpeg',limit===1400?.79:.7));
      if (!blob) throw Error('Unable to compress image.');
      if (blob.size <= 1_800_000) {
        const base64 = await new Promise((resolve,reject) => {
          const fr = new FileReader();
          fr.onload = () => resolve(String(fr.result).split(',')[1]);fr.onerror=()=>reject(Error('Could not read compressed photo.'));
          fr.readAsDataURL(blob);
        });
        return { imageBase64:base64, mimeType:'image/jpeg' };
      }
    }
    throw Error('This photo is still too large. Try a closer photo.');
  } finally { URL.revokeObjectURL(objectUrl); }
}


async function runSearch({query='',imageFile=null,force=false}={}){
 if(!supabase||!navigator.onLine||!isLookup())return false;
 query=String(query||'').trim().slice(0,200);
 if(!query&&!imageFile)return false;
 if(pending){if(!imageFile)return false;requestNumber++;try{await pending}catch{}}
 const key=imageFile?null:query.toLocaleLowerCase('en-PH');
 if(!force&&key===lastQuery&&Date.now()-lastRunAt<60000)return false;
 if(!force&&Date.now()-lastRunAt<11000)return false;
 const seq=++requestNumber;lastRunAt=Date.now();lastQuery=key;mount();setStatus(imageFile?'Identifying photo…':'Identifying product…');
 if(key&&cache.has(key)){current={identity:cache.get(key),imageUrl:null};setStatus('');updateView();return true}
 try{
  const {data:{session}}=await supabase.auth.getSession();if(!session?.access_token)throw Error('Sign in to use product identification.');
  const body={query};if(imageFile)Object.assign(body,await compressImage(imageFile));
  pending=supabase.functions.invoke('product-search',{body});
  const {data,error}=await pending;
  if(error){let message=error.message||'AI identification unavailable';try{const info=await error.context?.json?.();if(info?.error)message=info.error}catch{}throw Error(message)}
  const identity=parseIdentity(data,query);
  if(!identity)throw Error('Cannot identify an exact product. Try a clearer photo or type its name.');
  if(seq!==requestNumber||!isLookup())return false;
  if(!imageFile&&$('#scanInput')?.value.trim()!==query)return false;
  if(key){if(cache.size>=30)cache.delete(cache.keys().next().value);cache.set(key,identity)}
  if(current?.imageUrl)URL.revokeObjectURL(current.imageUrl);
  current={identity,imageUrl:imageFile?URL.createObjectURL(imageFile):null};
  setStatus('');
  window.JohairahUnifiedLookup?.applyIdentity(identity,{fromPhoto:Boolean(imageFile)});
  updateView();return true;
 }catch(error){
  if(seq===requestNumber){setStatus(String(error?.message||'AI identification unavailable; free public lookup remains available.').slice(0,180),true);updateView()}
  return false;
 }finally{pending=null}
}
async function analyzePhoto(file){return runSearch({query:$('#scanInput')?.value||'',imageFile:file,force:true})}
window.JohairahUnifiedAI={analyzePhoto,runSearch};



document.addEventListener('change',event=>{
 if(event.target?.id!=='geminiLensUpload')return;
 const file=event.target.files?.[0];event.target.value='';
 if(file)void window.JohairahUnifiedLookup?.identifyPhoto(file);
});
document.addEventListener('click',event=>{
 if(!isLookup())return;
 if(event.target.closest('#lookupSubmit')){const query=$('#scanInput')?.value.trim();if(query)void runSearch({query,force:true})}
 if(event.target.closest('#clearSearch')){
  requestNumber++;if(current?.imageUrl)URL.revokeObjectURL(current.imageUrl);
  current=null;lastQuery='';setStatus('');updateView();
 }
});
document.addEventListener('keydown',event=>{
 if(event.target?.id==='scanInput'&&event.key==='Enter'&&isLookup()){
  const query=event.target.value.trim();if(query)void runSearch({query,force:true});
 }
});
document.addEventListener('input',event=>{
 if(event.target?.id!=='scanInput'||!isLookup())return;
 requestNumber++;if(current?.imageUrl)URL.revokeObjectURL(current.imageUrl);
 current=null;updateView();clearTimeout(autoTimer);
 const query=event.target.value.trim();if(query.length<4)return;
 autoTimer=setTimeout(()=>{
  if(!isLookup()||$('#scanInput')?.value.trim()!==query)return;
  if(!$('#storeSection')?.hidden)return;
  void runSearch({query});
 },2100);
});


const appRoot = $('#app');
let mounting=false;
if(appRoot){new MutationObserver(()=>{
 if(mounting)return;mounting=true;
 queueMicrotask(()=>{mounting=false;mount()});
}).observe(appRoot,{childList:true,subtree:false})}
mount();