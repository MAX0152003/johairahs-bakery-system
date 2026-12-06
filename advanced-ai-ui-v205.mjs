import {ENGINES,validImage,catalogCandidates,normalizeSuggestions,textQuery,canRunEngine} from './advanced-ai-core-v205.mjs?v=205';
import {catalogDisplayPixels} from './product-tools.js?v=196';
import {analyzePhotoBounds,photoPresentationIssue} from './photo-analyzer-v196.mjs';
let active=null;
export function stopAdvancedAI(){active?.cancel?.()}
const el=(tag,text,cls)=>{const e=document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;return e};
const button=(text,handler)=>{const b=el('button',text,'btn outline small');b.type='button';b.onclick=handler;return b};
function workerJob(payload,progress,signal){
 return new Promise((resolve,reject)=>{const w=new Worker('/advanced-ai-worker-v205.mjs?v=205',{type:'module'});let done=false;
  const finish=(error,value)=>{if(done)return;done=true;clearTimeout(timer);signal.removeEventListener('abort',cancel);w.terminate();error?reject(error):resolve(value)};
  const cancel=()=>finish(Error('Analysis canceled'));const timer=setTimeout(()=>finish(Error('Model download or analysis timed out')),150000);
  signal.addEventListener('abort',cancel,{once:true});if(signal.aborted){cancel();return}
  w.onerror=()=>finish(Error('Model worker could not start'));w.onmessage=({data})=>{if(Number.isFinite(data.progress))progress(data.progress);else if(data.error)finish(Error(data.error));else if(data.result)finish(null,data.result);};
  w.postMessage(payload);
 });
}
async function paddle(file,signal){
 // Browser SDK is loaded only when explicitly requested. No image is sent to an OCR API.
 const {PaddleOCR}=await import('https://cdn.jsdelivr.net/npm/@paddleocr/paddleocr-js@0.4.2/+esm');
 if(signal.aborted)throw Error('Analysis canceled');
 const ocr=await PaddleOCR.create({lang:'en',ocrVersion:'PP-OCRv5',worker:false,ortOptions:{backend:'wasm',numThreads:1}});
 try{if(signal.aborted)throw Error('Analysis canceled');const [result]=await ocr.predict(file,{textDetLimitSideLen:960});if(signal.aborted)throw Error('Analysis canceled');return {text:(result?.items||[]).map(x=>String(x.text||'')).filter(Boolean).join('\n').slice(0,12000)};}
 finally{await ocr.dispose()}
}
async function localFallback(file,engine){
 const bmp=await createImageBitmap(file);const c=document.createElement('canvas');try{const k=Math.min(1,960/Math.max(bmp.width,bmp.height));c.width=Math.max(1,Math.round(bmp.width*k));c.height=Math.max(1,Math.round(bmp.height*k));const ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(bmp,0,0,c.width,c.height);const p=ctx.getImageData(0,0,c.width,c.height);
 if(engine==='cv'){const b=analyzePhotoBounds(p.data,c.width,c.height);return {local:true,quality:b?(photoPresentationIssue(b)||'No obvious margin or centering issue'):'No reliable foreground bounds detected'};}
 if(engine==='segment'){const out=catalogDisplayPixels(p.data,c.width,c.height);if(!out?.ok)throw Error('Safe crop unavailable. Keep original.');c.width=out.width;c.height=out.height;c.getContext('2d').putImageData(new ImageData(out.pixels,out.width,out.height),0,0);return {local:true,blob:await new Promise(ok=>c.toBlob(ok,'image/png'))};}
 throw Error('No local fallback for this engine');
 }finally{bmp.close();c.width=c.height=1;}
}
export function mountAdvancedAI(host,{products=[],query='',selectProduct,receipt=false,getFile=null,sourceOnly=false,allowed=null,onCutout=null,reviewText=null,fallbackSearch=null}={}){
 if(!host||host.dataset.aiMounted)return;host.dataset.aiMounted='1';
 const candidates=catalogCandidates(products),details=el('details',null,'jhb-ai-panel'),summary=el('summary',receipt?'Advanced OCR (optional)':'Advanced AI analysis (optional)');details.append(summary);
 const note=el('p',receipt?'Read text only. Check every digit against the original; this cannot confirm payment.':'Models run on this device. First use downloads public model files. Suggestions never change catalog data or prices.','muted');details.append(note);
 const select=el('select');select.setAttribute('aria-label','Analysis engine');
 for(const [k,v] of Object.entries(ENGINES)){if(receipt&&k!=='ocr'||allowed&&!allowed.includes(k))continue;const option=el('option',v.label+' — '+v.purpose);option.value=k;select.append(option);}
 details.append(select);
 const file=el('input');file.type='file';file.accept='image/png,image/jpeg,image/webp,image/avif';file.setAttribute('aria-label','Photo to analyze');details.append(file);if(getFile){details.append(el('small',sourceOnly?'Analyze the currently selected catalog photograph. Original source remains unchanged.':'If no new file is selected, the last captured photo is used.','muted'));}
 const input=el('input');input.type='search';input.maxLength=90;input.value=query;input.placeholder='Product name or description';input.setAttribute('aria-label','Semantic search query');details.append(input);
 const cache=el('input');cache.type='checkbox';try{cache.checked=localStorage.getItem('jhb-ai-cache-opt-in-v205')==='1'}catch{}cache.onchange=()=>{try{localStorage.setItem('jhb-ai-cache-opt-in-v205',cache.checked?'1':'0')}catch{}};const cacheLabel=el('label',null,'jhb-ai-cache');cacheLabel.append(cache,document.createTextNode(' Keep compatible downloaded model files for later use'));details.append(cacheLabel);
 const info=el('small',null,'muted');details.append(info);
 const status=el('p',null,'jhb-ai-status');status.setAttribute('role','status');details.append(status);
 const result=el('div',null,'jhb-ai-results');details.append(result);
 let url='',controller=null;
 const cleanup=()=>{if(url)URL.revokeObjectURL(url);url='';result.replaceChildren()};
 const change=()=>{const k=select.value;input.hidden=k!=='text';file.hidden=sourceOnly||k==='text';cacheLabel.hidden=!['text','vision','segment'].includes(k);info.textContent=ENGINES[k]?.heavy?'Large model: may need hundreds of MB of storage and significant memory. Prefer desktop.':k==='segment'?'U²-Net-p model is about 4.6 MB, plus runtime.':k==='text'?'Quantized MiniLM weights are about 23 MB, plus runtime.':k==='ocr'?'Extra OCR resources require internet; the normal receipt scanner is unchanged.':'OpenCV runtime downloads on first use.';try{const tested=JSON.parse(localStorage.getItem('jhb-ai-tested-'+k)||'null');if(tested?.at)info.textContent+=' Last successful run: '+new Date(tested.at).toLocaleDateString('en-PH')+(tested.offline?' (offline).':' (online).');}catch{}};
 select.onchange=change;change();
 const row=el('div',null,'jhb-ai-actions');
 const cancel=button('Cancel',()=>controller?.abort());cancel.disabled=true;
 const run=button('Analyze',async()=>{
  if(active){status.textContent='Another advanced analysis is running. Cancel it first.';return}
  const engine=select.value,q=textQuery(input.value);let img=sourceOnly?null:file.files?.[0];
  if(engine==='text'&&(!q||!candidates.length)){status.textContent='Enter a product name, not a barcode.';return;}
  if(engine!=='text'&&img&&!validImage(img)||engine!=='text'&&!img&&!getFile){status.textContent='Choose a PNG, JPEG, WebP or AVIF image up to 12 MB.';return;}
  if(engine==='vision'&&!candidates.length){status.textContent='No approved catalog loaded.';return;}
  const memory=navigator.deviceMemory,online=navigator.onLine,why=canRunEngine(engine,{memory,saveData:navigator.connection?.saveData,online,cache:cache.checked&&engine!=='ocr'&&engine!=='cv'});
  if(why&&!['cv','segment','text'].includes(engine)){status.textContent=why;return;}
  if(!why&&online&&!confirm('Download and run '+ENGINES[engine].label+' locally? Large models may use significant data and memory.'))return;
  cleanup();controller=new AbortController();const signal=controller.signal;active={cancel:()=>controller?.abort()};run.disabled=true;cancel.disabled=false;select.disabled=true;file.disabled=true;input.disabled=true;cache.disabled=true;status.textContent='Preparing '+ENGINES[engine].label+'…';
  try{
   if(engine!=='text'&&!img){img=await getFile(signal);if(signal.aborted||!host.isConnected)return;if(!validImage(img))throw Error('No readable current photo. Choose a new image or use normal capture.');}
   let out;try{if(why)throw Error(why);
    out=engine==='ocr'?await paddle(img,signal):await workerJob({engine,file:img,query:q,candidates,cache:cache.checked},p=>{if(host.isConnected)status.textContent='Loading or analyzing · '+p+'%'},signal);
   }catch(e){if(signal.aborted)throw e;if(engine==='text'&&fallbackSearch){out={local:true,suggestions:fallbackSearch(q)};}else{if(!['cv','segment'].includes(engine))throw e;out=await localFallback(img,engine);}out.fallbackReason=String(e?.message||e).slice(0,120);}
   if(signal.aborted||!host.isConnected)return;
   if(out.suggestions){const hits=normalizeSuggestions(out.suggestions,candidates);result.append(el('small','Suggestions only — verify exact barcode, variant and size.'));for(const hit of hits){const p=candidates.find(x=>x.id===hit.id);if(!p)continue;result.append(button(p.label,()=>selectProduct?.(p.id)));}if(!hits.length)result.append(el('p','No matching suggestions.'));}
   if(typeof out.text==='string'){const pre=el('pre',out.text||'No text recognized.');result.append(pre);if(reviewText){const fields=reviewText(out.text);for(const field of fields||[])result.append(el('small',String(field)));}}
   if(out.blob){url=URL.createObjectURL(out.blob);const preview=el('img');preview.src=url;preview.alt='Proposed product cutout';result.append(preview,el('small','Inspect the original and preview before replacing any photo.'));const a=el('a','Save preview','btn outline small');a.href=url;a.download='product-cutout.png';result.append(a);if(onCutout){const apply=button('Use preview on this device',async()=>{apply.disabled=true;try{if(!confirm('Apply this crop to the current product on this device? Original source and prices stay unchanged.'))return;await onCutout(out.blob);if(host.isConnected)status.textContent='Preview saved to this device. Original image retained.';}catch(e){if(host.isConnected)status.textContent=String(e.message||e);}finally{apply.disabled=false}});result.append(apply);}}
   if(out.quality)result.append(el('p',out.quality));
   if(Number.isFinite(out.variance))result.append(el('p','Sharpness indicator: '+out.variance.toFixed(1)+' · Edge density: '+(out.edgeRatio*100).toFixed(1)+'%. Values depend on product and image size.'));
   if(!out.local)try{localStorage.setItem('jhb-ai-tested-'+engine,JSON.stringify({at:Date.now(),offline:!navigator.onLine}))}catch{}
   status.textContent=out.local?'Advanced model unavailable — existing local analyzer used. '+(out.fallbackReason||''):ENGINES[engine].label+' completed. Review the result.';
  }catch(e){if(host.isConnected)status.textContent=signal.aborted?'Canceled. Existing tools are available.':'Advanced model unavailable: '+String(e?.message||e).slice(0,150)+'. Use the normal scanner or search.';}
  finally{active=null;controller=null;run.disabled=false;cancel.disabled=true;select.disabled=false;file.disabled=false;input.disabled=false;cache.disabled=false;}
 });
 row.append(run,cancel);details.append(row);host.append(details);
 const observer=new MutationObserver(()=>{if(!host.isConnected){controller?.abort();cleanup();observer.disconnect()}});
 observer.observe(document.body,{childList:true,subtree:true});
}
