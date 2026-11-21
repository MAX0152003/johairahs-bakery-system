/* Johairah's Bakery — Lens-style Gemini product lookup UI.
   No Gemini API key is stored or used here. User JWT is sent through Supabase Functions.
   All model output is rendered as text (not HTML) to prevent injection. */
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.95.0';

const cfg = window.JOHAIRAH_CONFIG || {};
const supabase = cfg.url && cfg.publishableKey ? createClient(cfg.url, cfg.publishableKey, {
  auth: { persistSession: true, autoRefreshToken: false, detectSessionInUrl: false },
}) : null;
let pending = null;
let previewUrl = null;
let autoTimer = null;
let lastQuery = '';
let lastRunAt = 0;
const cache = new Map();
const $ = (selector) => document.querySelector(selector);

const cameraSvg = `<svg viewBox="0 0 24 24" width="23" height="23" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.8 4H9.2L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.2-3Z"/><circle cx="12" cy="13" r="3.6"/><path d="m19 11 1 0"/></svg>`;
const searchSvg = `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></svg>`;
function isLookup() { return Boolean($('.lookup-entry #scanInput')) && Boolean($('#pricePanel')); }
function panel() { return $('#geminiResultPanel'); }
function setStatus(message, isError = false) {
  const node = $('#geminiStatus');
  if (node) { node.textContent = message; node.classList.toggle('is-error', isError); }
}
function mount() {
  if (!isLookup() || $('#geminiLensUpload')) return;
  const wrap = $('.lookup-entry .searchbar-wrap');
  const form = $('.lookup-entry');
  if (!wrap || !form) return;
  const lens = document.createElement('label');
  lens.className = 'gemini-lens-camera';
  lens.title = 'Take or upload a product photo';
  lens.setAttribute('aria-label', 'Take or upload a product photo for AI product search');
  lens.innerHTML = `${cameraSvg}<input id="geminiLensUpload" type="file" accept="image/*" capture="environment" aria-label="Product photo to identify" />`;
  wrap.append(lens);
  form.classList.add('gemini-lens-entry');
  const search = $('#lookupSubmit');
  if (search) { search.innerHTML = `${searchSvg}<span>Search</span>`; search.title = 'Search store, internet and Gemini'; }

  const section = document.createElement('section');
  section.className = 'gemini-lens-panel';
  section.id = 'geminiResultPanel';
  section.hidden = true;
  section.setAttribute('aria-live','polite');
  section.innerHTML = `<div class="gemini-panel-top"><span class="gemini-panel-title">✦ Gemini product search</span><button type="button" id="geminiClose" class="gemini-dismiss" aria-label="Close AI results">×</button></div>
    <div class="gemini-progress"><img id="geminiImagePreview" hidden alt="Uploaded product photo"/><p id="geminiStatus" role="status"></p></div>
    <div id="geminiSummary"></div><div id="geminiSources"></div><small class="gemini-reference-note">Internet/AI reference · Not the Owner-approved selling price</small>`;
  form.insertAdjacentElement('afterend', section);
}

function validLink(url) {
  try {const u = new URL(url); return u.protocol === 'https:' ? u.href : null;} catch {return null;}
}
function renderResult(data) {
  const summary = $('#geminiSummary'), sources = $('#geminiSources');
  if (!summary || !sources) return;
  summary.replaceChildren(); sources.replaceChildren();
  const result = document.createElement('p'); result.className = 'gemini-summary-text';
  result.textContent = String(data?.text || 'No product details returned.').slice(0, 5000);
  summary.append(result);
  const items = (Array.isArray(data?.sources) ? data.sources :
    (data?.groundingMetadata?.groundingChunks || []).map(x => ({title:x.web?.title, url:x.web?.uri})))
    .filter(x => x && validLink(x.url)).slice(0,8);
  if (items.length) {
    const title = document.createElement('h4');title.textContent = 'Sources and stores';sources.append(title);
    const links = document.createElement('div');links.className = 'gemini-source-links';
    items.forEach((item, i) => {
      const a = document.createElement('a'); a.href = validLink(item.url);
      a.target='_blank';a.rel='noopener noreferrer';a.textContent = String(item.title || `Source ${i+1}`).slice(0,70);
      links.append(a);
    });
    sources.append(links);
  } else {
    const hint = document.createElement('small');
    hint.textContent = 'No verifiable Google Search links returned. Do not treat estimates as checked store prices.';
    sources.append(hint);
  }
  // Preserve Google's search-suggestion attribution without trusting arbitrary HTML in our page.
  const htmlSnippet = data?.searchEntryPoint?.renderedContent || data?.groundingMetadata?.searchEntryPoint?.renderedContent;
  if (typeof htmlSnippet === 'string' && htmlSnippet.length < 20000) {
    const iframe = document.createElement('iframe');
    iframe.className = 'gemini-google-suggestions';
    iframe.setAttribute('title','Google Search suggestions');
    iframe.setAttribute('sandbox','allow-popups allow-popups-to-escape-sandbox');
    iframe.setAttribute('referrerpolicy','no-referrer');
    iframe.srcdoc = htmlSnippet;
    sources.append(iframe);
  }
}
function loading(query, hasImage) {
  mount();
  const result = panel(); if(!result) return;
  result.hidden = false;
  $('#geminiSummary')?.replaceChildren();$('#geminiSources')?.replaceChildren();
  setStatus(hasImage ? 'Identifying photo and checking current Philippine listings…' : `Searching the web for “${query.slice(0,55)}”…`);
  $('#geminiImagePreview').hidden = !previewUrl;
  if (previewUrl) $('#geminiImagePreview').src = previewUrl;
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

async function runSearch({query='',imageFile=null,force=false}={}) {
  if (!supabase || !navigator.onLine || !isLookup()) return;
  query = String(query || '').trim().slice(0,200);
  if (!query && !imageFile) return;
  const key = imageFile ? null : query.toLocaleLowerCase('en-PH');
  if (!force && key === lastQuery && Date.now()-lastRunAt < 30000) return;
  if (!force && Date.now()-lastRunAt < 10000) return; // Avoid accidental bills while typing.
  if (pending) return;
  const runFor = query;
  lastRunAt=Date.now();lastQuery=key;
  loading(query, Boolean(imageFile));
  if(key && cache.has(key)) { setStatus('AI search result');renderResult(cache.get(key));return; }
  try {
    const { data: {session} } = await supabase.auth.getSession();
    if (!session?.access_token) throw Error('Sign in to use Gemini search.');
    const body = {query};
    if (imageFile) Object.assign(body,await compressImage(imageFile));
    pending = supabase.functions.invoke('product-search',{body});
    const {data,error} = await pending;
    if (error) {
      let message = error.message || 'AI search unavailable.';
      try {const detail = await error.context?.json?.(); if(detail?.error) message = detail.error;}catch{}
      throw Error(message);
    }
    if (!isLookup() || (!imageFile && $('.lookup-entry #scanInput')?.value.trim() !== runFor)) return;
    if(key) {if(cache.size>35)cache.delete(cache.keys().next().value);cache.set(key,data);}
    setStatus(data?.warning || (data?.grounded ? 'Google-grounded product reference' : 'AI product reference · verify price and variant'),Boolean(data?.warning));
    renderResult(data);
  } catch(error) {
    setStatus(error?.message || 'Search failed. Public product lookup is still available.',true);
    $('#geminiSummary')?.replaceChildren();$('#geminiSources')?.replaceChildren();
  } finally {pending=null;}
}

// Existing app controls keep working; Lens uses the same Price Lookup input.
document.addEventListener('change', async event => {
  if (event.target?.id !== 'geminiLensUpload') return;
  const file=event.target.files?.[0]; if(!file) return;
  if(previewUrl) URL.revokeObjectURL(previewUrl);
  previewUrl=URL.createObjectURL(file);
  try { await runSearch({query:$('#scanInput')?.value||'',imageFile:file,force:true}); }
  finally {event.target.value='';}
});
document.addEventListener('click', event => {
  if(event.target.closest('#geminiClose')) {
    if(panel())panel().hidden=true;
    if(previewUrl){URL.revokeObjectURL(previewUrl);previewUrl=null;}
  }
  if(event.target.closest('#lookupSubmit') && isLookup()) {
    const query=$('#scanInput')?.value.trim(); if(query) void runSearch({query,force:true});
  }
});
document.addEventListener('keydown',event => {
  if(event.target?.id==='scanInput' && event.key==='Enter' && isLookup()) {
    const query=event.target.value.trim();if(query)void runSearch({query,force:true});
  }
});
document.addEventListener('input',event => {
  if(event.target?.id !== 'scanInput' || !isLookup())return;
  clearTimeout(autoTimer);
  const query=event.target.value.trim();
  if(query.length < 4)return;
  autoTimer=setTimeout(()=>{
    if(!isLookup()||$('#scanInput')?.value.trim()!==query)return;
    // The approved catalog and free public source are already searched by the main app.
    // Use paid AI only for no-match queries, after users pause typing.
    const store = $('#storeSection');
    if (!store || !store.hidden) return;
    void runSearch({query});
  },2200);
});

const appRoot = $('#app');
if(appRoot){new MutationObserver(mount).observe(appRoot,{childList:true});}
mount();