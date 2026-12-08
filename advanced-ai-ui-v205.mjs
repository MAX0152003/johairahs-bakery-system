import {evidenceDecision,contextualQuery} from './recognition-v240.mjs';
import {sharedCorrectionMatches} from './shared-knowledge-v226.mjs';
import {ENGINES,validImage,catalogCandidates,normalizeSuggestions,textQuery,canRunEngine} from './advanced-ai-core-v205.mjs?v=57400';
import {findCachedPhotoMatches,clearPhotoFingerprints} from './photo-finder-v210.mjs';
import {lexicalSuggestions} from './lexical-ai-v209.mjs';
import {catalogDisplayPixels} from './product-tools.js?v=196';
import {analyzePhotoBounds,photoPresentationIssue} from './photo-analyzer-v196.mjs';
let active=null;
export function stopAdvancedAI(){active?.cancel?.()}
const el=(tag,text,cls)=>{const e=document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;return e};
const button=(text,handler)=>{const b=el('button',text,'btn outline small');b.type='button';b.onclick=handler;return b};
function workerJob(payload,progress,signal){
 return new Promise((resolve,reject)=>{const w=new Worker('/advanced-ai-worker-v205.mjs?v=57400',{type:'module'});let done=false;
  const finish=(error,value)=>{if(done)return;done=true;clearTimeout(timer);signal.removeEventListener('abort',cancel);w.terminate();error?reject(error):resolve(value)};
  const cancel=()=>finish(Error('Analysis canceled'));const timer=setTimeout(()=>finish(Error('Model download or analysis timed out')),150000);
  signal.addEventListener('abort',cancel,{once:true});if(signal.aborted){cancel();return}
  w.onerror=()=>finish(Error('Model worker could not start'));w.onmessage=({data})=>{if(Number.isFinite(data.progress))progress(data.progress);else if(data.error)finish(Error(data.error));else if(data.result)finish(null,data.result);};
  w.postMessage(payload);
 });
}
async function paddle(file,signal){
 // Local-only OCR; no receipt bytes are sent to an inference API.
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

const jobs=new Map(),hostJobs=new WeakMap(),photoKeys=new WeakMap();
let photoSeq=0,ocrBusy=false;
const attempted=new Map();
function photoKey(file){if(!photoKeys.has(file))photoKeys.set(file,++photoSeq);return photoKeys.get(file)}
function deviceAllows(engine){
 if(typeof navigator==='undefined'||navigator.connection?.saveData)return false;
 if(!navigator.onLine){try{if(!['text','vision','segment','catalog-refine','birefnet','mobilenet'].includes(engine)||localStorage.getItem('jhb-ai-ready-'+engine)!=='1')return false;}catch{return false;}}
 if(engine==='upscale'&&((navigator.deviceMemory||0)<4||/iPhone|iPad|Android/i.test(navigator.userAgent||'')))return false;
 if(engine==='vision'&&((navigator.deviceMemory||0)<4||/iPhone|iPad|Android/i.test(navigator.userAgent||'')))return false;
 return true;
}
function countResult(engine,success){
 try{const key='jhb-ai-health-v206',h=JSON.parse(localStorage.getItem(key)||'{}');
 const n=h[engine]||{ok:0,failed:0};n[success?'ok':'failed']++;n.at=Date.now();h[engine]=n;localStorage.setItem(key,JSON.stringify(h));}catch{}
}
export async function automaticReceiptOCR(file,{timeoutMs=20000}={}){
 if(ocrBusy||!validImage(file)||!deviceAllows('ocr')||!Number.isFinite(timeoutMs)||timeoutMs<500)return '';
 active?.cancel?.();
 ocrBusy=true;const controller=new AbortController();let timer;
 const work=paddle(file,controller.signal).then(x=>{countResult('ocr',true);return x.text||''}).catch(()=>{countResult('ocr',false);return ''}).finally(()=>{ocrBusy=false});
 try{return await Promise.race([work,new Promise(resolve=>{timer=setTimeout(()=>{controller.abort();resolve('')},Math.min(20000,timeoutMs))})]);}
 finally{clearTimeout(timer)}
}
function modelJob(key,payload){
 if(jobs.has(key))return jobs.get(key);
 const previous=attempted.get(key);if(previous&&Date.now()-previous.at<(previous.result?300000:30000))return Promise.resolve(previous.result);
 if(active||ocrBusy||!deviceAllows(payload.engine))return Promise.resolve(null);
 const controller=new AbortController();active={cancel:()=>controller.abort()};
 const timeout=setTimeout(()=>controller.abort(),['birefnet','birefnet-lite'].includes(payload.engine)?140000:payload.engine==='vision'?90000:85000);
 const run=workerJob({...payload,cache:true},()=>{},controller.signal)
 .then(result=>{countResult(payload.engine,true);try{localStorage.setItem('jhb-ai-ready-'+payload.engine,'1')}catch{}return result})
 .catch(()=>{countResult(payload.engine,false);return null})
 .finally(()=>{clearTimeout(timeout);active=null;jobs.delete(key)});
 const saved=run.then(result=>{attempted.set(key,{at:Date.now(),result});while(attempted.size>24)attempted.delete(attempted.keys().next().value);return result});
 jobs.set(key,saved);return saved;
}
function suggestions(host,hits,candidates,selectProduct){
 host.replaceChildren();if(!hits.length)return;
 const section=el('div',null,'ai-suggestions'),list=el('div');
 section.append(el('small','Other possible catalog matches'),list);
 for(const hit of hits){const p=candidates.find(c=>c.id===hit.id);if(p)list.append(button(p.label,()=>selectProduct?.(p.id)))}
 if(list.childElementCount)host.append(section);
}
// Normal app events call this automatically. No engine selector, extra uploader,
// confirmation prompt, or Analyze button is exposed. No model sets prices or IDs.
export function mountAdvancedAI(host,{products=[],query='',selectProduct,receipt=false,getFile=null,sourceOnly=false,allowed=null,reviewText=null,fallbackSearch=null,scope='',publishVisual=null}={}){
 if(!host||receipt||sourceOnly)return; // Catalog cutout pipeline retains its existing safety gates.
 const q=textQuery(query),candidates=catalogCandidates(products);
 const old=hostJobs.get(host);if(old)clearTimeout(old.timer);
 const token={};hostJobs.set(host,token);host.replaceChildren();
 if(!candidates.length)return;
 const current=()=>host.isConnected&&hostJobs.get(host)===token;
 token.timer=setTimeout(async()=>{
  if(!current())return;
  let file=null;try{file=await getFile?.(new AbortController().signal)}catch{}
  if(!current())return;
  // Exact/barcode and ordinary catalog matches stay first; semantic fallback is advisory.
  if(q&&fallbackSearch?.(q)?.length)return;
  if(q&&contextualQuery(q)!==q){const hits=fallbackSearch?.(contextualQuery(q))||[];if(hits.length){suggestions(host,hits,candidates,selectProduct);return;}}
  if(q){const corrected=await sharedCorrectionMatches(scope,q,products);if(!current())return;if(corrected.length){suggestions(host,corrected,candidates,selectProduct);return;}}
  if(q){const hits=await lexicalSuggestions(q,candidates).catch(()=>[]);if(!current())return;if(hits.length){countResult('lexical',true);suggestions(host,hits,candidates,selectProduct);return;}}
  if(!q&&validImage(file)){const hits=await findCachedPhotoMatches(file,products,current,scope,publishVisual).catch(()=>[]);if(!current())return;if(hits.length){countResult('photoMatch',true);const decision=evidenceDecision({signals:hits.map(h=>({...h,kind:'photo'}))},products);suggestions(host,normalizeSuggestions(hits.filter(h=>decision.ids.includes(String(h.id))),candidates),candidates,selectProduct);return;}}
  const engine=q?'text':validImage(file)?(deviceAllows('vision')?'vision':'mobilenet'):'';
  if(!engine||!deviceAllows(engine))return;
  const signature=candidates.map(c=>c.id+':'+c.label).join('|');
  const key=scope+'|'+engine+'|'+(q||photoKey(file))+'|'+signature;
  let out=await modelJob(key,{engine,file,query:q,candidates,scope});
  if(!current())return;
  if(engine==='vision'&&!out?.suggestions?.length&&deviceAllows('mobilenet'))out=await modelJob('mobilenet|'+key,{engine:'mobilenet',file,candidates});
  if(!current()||!out?.suggestions)return;
  const hits=normalizeSuggestions(out.suggestions,candidates).filter(x=>x.score>=(engine==='text' ? .42 : .08));
  suggestions(host,hits,candidates,selectProduct);
 },700);
}

// Direct local inference entry point for regression fixtures and non-UI callers.
export async function runLocalModel(payload,signal=new AbortController().signal){
 if(!payload||!Object.hasOwn(ENGINES,payload.engine))throw Error('Unknown local engine');
 if(payload.engine!=='text'&&!validImage(payload.file))throw Error('Invalid model image');
 if(payload.engine==='ocr')return paddle(payload.file,signal);
 return workerJob(payload,()=>{},signal);
}
// Additional image engines run only as a fallback on compatible devices.
// The returned cutout is display-only, not an owner product-photo replacement.
export async function neuralProductUpscale(file,identity){
 if(!validImage(file)||!deviceAllows('upscale')||!navigator.onLine||document.hidden)return null;let b;try{b=await createImageBitmap(file);if(Math.max(b.width,b.height)>256||Math.min(b.width,b.height)<24)return null;}catch{return null}finally{b?.close()}
 const result=await modelJob('upscale|'+String(identity||photoKey(file)).slice(0,1500),{engine:'upscale',file,candidates:[]});return result?.blob||null;
}
export async function automaticCatalogImage(file,identity){
 if(!validImage(file)||!deviceAllows('segment'))return null;
 const mobile=/iPhone|iPad|Android/i.test(navigator.userAgent||'');if(mobile){const result=await modelJob('segment|'+String(identity||photoKey(file)).slice(0,1500),{engine:'segment',file,candidates:[],automatic:true});return result?.blob||null;}
 if(!deviceAllows('cv')||(navigator.deviceMemory||0)<4)return null;
 const key=String(identity||photoKey(file)).slice(0,1500);
 const quality=await modelJob('cv|'+key,{engine:'cv',file,candidates:[]});
 if(!quality||!Number.isFinite(quality.variance)||!Number.isFinite(quality.edgeRatio))return null;
 const result=await modelJob('segment|'+key,{engine:'segment',file,candidates:[],automatic:true});
 if(result?.blob)return result.blob;
 if((navigator.deviceMemory||0)<8||!navigator.onLine)return null;
 try{const space=await navigator.storage?.estimate?.();if(!space||space.quota-space.usage<700000000)return null;}catch{return null;}
 const advanced=await modelJob('birefnet|'+key,{engine:'birefnet',file,candidates:[],automatic:true});return advanced?.blob||null;
}

// Catalog repair is display-only. The source remains unchanged; callers must
// independently validate the final pixels and the actual package identity.
export async function repairCatalogNeural(file,identity,current=()=>true,{solid=false,context={},accept=async()=>true}={}){
 if(!validImage(file)||!current()||!deviceAllows('segment')||document.hidden)return null;
 const key=String(identity||photoKey(file)).slice(0,1200);
 const attempt=async(engine,label)=>{if(!current()||!deviceAllows(engine))return null;const r=await modelJob('catalog-repair-v567|'+engine+'|'+key,{engine,file,candidates:[],automatic:true,solid,context});if(!current()||!r?.blob||!await accept(r.blob))return null;return {blob:r.blob,engine:r.engine||label}};
 const refined=await attempt('catalog-refine','U2-Net + trimap');if(refined)return refined;
 const plain=await attempt('segment','U2-Net');if(plain)return plain;
 if((navigator.deviceMemory||0)<4||!navigator.onLine||/iPhone|iPad|Android/i.test(navigator.userAgent||''))return null;
 try{const s=await navigator.storage?.estimate?.();if(!s||s.quota-s.usage<350000000)return null}catch{return null}
 const lite=await attempt('birefnet-lite','BiRefNet Lite');if(lite)return lite;
 if((navigator.deviceMemory||0)<8)return null;try{const s=await navigator.storage?.estimate?.();if(!s||s.quota-s.usage<700000000)return null}catch{return null}return attempt('birefnet','BiRefNet');
}
export function clearAIWork(){clearPhotoFingerprints();active?.cancel?.();attempted.clear();jobs.clear();}
export function aiHealthMarkup(){
 let stats={};try{stats=JSON.parse(localStorage.getItem('jhb-ai-health-v206')||'{}')||{}}catch{}
 const labels={upscale:'Swin2SR',ocr:'PaddleOCR',cv:'OpenCV',segment:'U²-Net','catalog-refine':'U²-Net + OpenCV refinement',birefnet:'BiRefNet','birefnet-lite':'BiRefNet Lite',text:'MiniLM',vision:'CLIP',mobilenet:'MobileNet V4',lexical:'Local fuzzy search',photoMatch:'Cached photo matching'};
 return '<section class="panel"><div class="sectiontop"><h2>AI engine health</h2><span class="tag">This device</span></div><div class="stack">'+Object.entries(labels).map(([k,label])=>{const x=stats[k]||{},ok=Math.max(0,Math.floor(Number(x.ok)||0)),failed=Math.max(0,Math.floor(Number(x.failed)||0));return '<div class="subtle"><b>'+label+'</b> · '+ok+' completed · '+failed+' fallback/errors'+(!ok&&!failed?' · Not used yet':'')+'</div>'}).join('')+'</div><small class="muted">Automatic local processing. Cloud suggestions require separately configured no-billing provider accounts.</small></section>';
}
