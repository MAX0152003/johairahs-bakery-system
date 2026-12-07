import {validFingerprint} from './recognition-v240.mjs';
import {readKnowledge,mergeKnowledge,photoMemoryKey} from './knowledge-memory-v215.mjs';
// Local computer vision; original photos and approved catalog records are never altered.
import {analyzePhotoBounds} from './photo-analyzer-v196.mjs';
import {revisedPhotoUrl} from './catalog-photo-revision-v177.mjs?v=19502';
import {requiresOriginalPhoto} from './cutout-integrity-v170.mjs';
export const SMARTCROP_URL='https://esm.sh/smartcrop@2.0.5?bundle';
export const BARCODE_WASM_URL='https://cdn.jsdelivr.net/npm/zxing-wasm@3.1.8/dist/reader/zxing_reader.wasm';
let smartcropPromise;
function smartcrop(){if(!smartcropPromise)smartcropPromise=import(SMARTCROP_URL).then(m=>m.default||m).catch(()=>{smartcropPromise=null;return null});return smartcropPromise;}
export function validCrop(c,w,h){
 return Boolean(c&&[c.x,c.y,c.width,c.height,w,h].every(Number.isFinite)&&c.x>=0&&c.y>=0&&c.width>0&&c.height>0&&c.x+c.width<=w+.01&&c.y+c.height<=h+.01);
}
export async function suggestContentCrop(image,width,height){
 const w=image.naturalWidth||image.width,h=image.naturalHeight||image.height;
 if(!w||!h||w*h>25000000||typeof document==='undefined')return null;
 const canvas=document.createElement('canvas'),scale=Math.min(1,640/Math.max(w,h));canvas.width=Math.max(1,Math.round(w*scale));canvas.height=Math.max(1,Math.round(h*scale));
 try{
  const ctx=canvas.getContext('2d');ctx.drawImage(image,0,0,canvas.width,canvas.height);
  const engine=await smartcrop();if(!engine?.crop)return null;
  const result=await engine.crop(canvas,{width,height,minScale:.75});
  const c=result.topCrop;if(!validCrop(c,canvas.width,canvas.height))return null;
  const sx=w/canvas.width,sy=h/canvas.height;
  return {x:c.x*sx,y:c.y*sy,width:c.width*sx,height:c.height*sy};
 }catch{return null}finally{canvas.width=canvas.height=1}
}
export async function croppedLabelPhoto(file){
 if(!file?.type?.startsWith('image/')||file.size>12000000||typeof createImageBitmap!=='function')return null;
 let bitmap,canvas;
 try{bitmap=await createImageBitmap(file);const w=bitmap.width,h=bitmap.height;
  if(w*h>25000000||Math.min(w,h)<80)return null;
  const ratio=w/h,c=await suggestContentCrop(bitmap,ratio>1?640:480,ratio>1?480:640);
  if(!validCrop(c,w,h)||c.width*c.height>w*h*.92)return null;
  canvas=document.createElement('canvas');const k=Math.min(1,1500/Math.max(c.width,c.height));canvas.width=Math.max(1,Math.round(c.width*k));canvas.height=Math.max(1,Math.round(c.height*k));const ctx=canvas.getContext('2d');ctx.drawImage(bitmap,c.x,c.y,c.width,c.height,0,0,canvas.width,canvas.height);
  return await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
 }catch{return null}finally{bitmap?.close();if(canvas)canvas.width=canvas.height=1}
}
// Two-direction difference hash + coarse RGB information. Similarity is advisory,
// not a barcode, package-size or ownership match.
export function imageFingerprint(p,w,h){
 if(w!==9||h!==9||p.length!==324)return null;
 const lum=[],rgb=[0,0,0];let n=0;
 for(let i=0;i<p.length;i+=4){const a=p[i+3]/255,r=p[i]*a+255*(1-a),g=p[i+1]*a+255*(1-a),b=p[i+2]*a+255*(1-a);lum.push(r*.2126+g*.7152+b*.0722);rgb[0]+=r;rgb[1]+=g;rgb[2]+=b;n++;}
 let hash='',vertical='';
 for(let y=0;y<8;y++)for(let x=0;x<8;x++){const i=y*9+x;hash+=lum[i]>lum[i+1]?'1':'0';vertical+=lum[i]>lum[i+9]?'1':'0';}
 const range=Math.max(...lum)-Math.min(...lum);if(range<20)return null;
 return {hash:hash+vertical,rgb:rgb.map(x=>x/n)};
}
export function fingerprintSimilarity(a,b){
 if(!a||!b||a.hash?.length!==128||b.hash?.length!==128||a.rgb?.length!==3||b.rgb?.length!==3)return 0;
 let distance=0;for(let i=0;i<128;i++)if(a.hash[i]!==b.hash[i])distance++;
 const color=a.rgb.reduce((n,x,i)=>n+Math.abs(x-b.rgb[i]),0)/765;
 return Math.max(0,1-distance/128-.35*color);
}
async function fingerprint(blob){
 let bitmap,canvas,sample;
 try{
  if(!blob?.size||blob.size>6000000||typeof createImageBitmap!=='function')return null;
  bitmap=await createImageBitmap(blob);const scale=Math.min(1,480/Math.max(bitmap.width,bitmap.height)),w=Math.max(1,Math.round(bitmap.width*scale)),h=Math.max(1,Math.round(bitmap.height*scale));
  canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;const c=canvas.getContext('2d',{willReadFrequently:true});c.drawImage(bitmap,0,0,w,h);
  const bounds=analyzePhotoBounds(c.getImageData(0,0,w,h).data,w,h);
  sample=document.createElement('canvas');sample.width=sample.height=9;const ctx=sample.getContext('2d',{willReadFrequently:true});ctx.fillStyle='#fff';ctx.fillRect(0,0,9,9);
  const x=bounds?.l||0,y=bounds?.t||0,bw=bounds?.width||w,bh=bounds?.height||h;
  ctx.drawImage(canvas,x,y,bw,bh,0,0,9,9);
  return imageFingerprint(ctx.getImageData(0,0,9,9).data,9,9);
 }catch{return null}finally{bitmap?.close();if(canvas)canvas.width=canvas.height=1;if(sample)sample.width=sample.height=1}
}
const remembered=new Map();let visualCursor=0,visualBusy=false,lastVisualWarm=0;
export function clearPhotoFingerprints(){remembered.clear();visualCursor=0;lastVisualWarm=0}
export function visualProducts(products){return (Array.isArray(products)?products:[]).filter(p=>p?.id&&p.active!==false&&!p.merged_into&&/^https:\/\//i.test(p.image_url||'')).slice(0,5000)}
function visualKey(p){return photoMemoryKey(p,revisedPhotoUrl(p.image_url,p))}
function knownFingerprint(p,memory,shared){const key=visualKey(p);for(const value of [remembered.get(key),memory[key]?.fingerprint,shared[key]?.fingerprint])if(validFingerprint(value))return value;return null}
async function photoCaches(){if(typeof caches==='undefined')return {};const [cache,cutouts]=await Promise.all([caches.open('johairahs-product-images-v81').catch(()=>null),caches.open('johairahs-verified-product-cutouts-v181').catch(()=>null)]);return {cache,cutouts}}
async function cachedFingerprint(p,{cache,cutouts}){
 const key=revisedPhotoUrl(p.image_url,p);let response=null;
 if(cutouts&&!requiresOriginalPhoto(p.image_url))response=await cutouts.match(location.origin+'/__integrity_product_cutout_v196__/'+encodeURIComponent(key)).catch(()=>null);
 // Never substitute a stale original for an owner-locked revision.
 if(!response?.ok&&!p.image_url_locked&&cache)response=await cache.match(p.image_url,{ignoreVary:true}).catch(()=>null);
 if(!response?.ok||response.type==='opaque')return null;
 return fingerprint(await response.blob().catch(()=>null))
}
function rememberVisual(p,value,updates){if(!validFingerprint(value))return;const key=visualKey(p);if(remembered.size>=1000)remembered.delete(remembered.keys().next().value);remembered.set(key,value);updates[key]={fingerprint:value}}
export function rankKnownVisual(target,products,memory={},shared={}){if(!validFingerprint(target))return [];const hits=[];for(const p of visualProducts(products)){const value=knownFingerprint(p,memory,shared);if(!value)continue;const score=fingerprintSimilarity(target,value);if(score>=.86)hits.push({id:String(p.id),score});}return hits.sort((a,b)=>b.score-a.score).slice(0,5)}
export async function warmVisualMemory(products,current=()=>true,scope='',publish=null){
 if(visualBusy||!scope||!publish||!current()||Date.now()-lastVisualWarm<10000)return false;
 visualBusy=true;lastVisualWarm=Date.now();try{const list=visualProducts(products);if(!list.length)return false;const [memory,shared,stores]=await Promise.all([readKnowledge(scope,'photo-dhash-v2'),readKnowledge(scope,'sharedVisual'),photoCaches()]);if(!current())return false;
 const updates={},rows=[],deadline=Date.now()+1200;let checked=0;
 while(current()&&checked<Math.min(24,list.length)&&rows.length<6&&Date.now()<deadline){
  const p=list[visualCursor++%list.length];checked++;const key=visualKey(p);if(validFingerprint(shared[key]?.fingerprint))continue;let value=knownFingerprint(p,memory,shared);if(!value)value=await cachedFingerprint(p,stores);if(!current())return false;if(validFingerprint(value)){rememberVisual(p,value,updates);rows.push({p,value})}
 }
 if(!current())return false;await mergeKnowledge(scope,'photo-dhash-v2',updates,2000);return rows.length?await publish(rows,current):false
 }catch{return false}finally{visualBusy=false}
}
export async function findCachedPhotoMatches(file,products,current=()=>true,scope='',publish=null){
 if(!current())return [];const target=await fingerprint(file);if(!target||!current())return [];
 const [memory,shared,stores]=await Promise.all([readKnowledge(scope,'photo-dhash-v2'),readKnowledge(scope,'sharedVisual'),photoCaches()]);if(!current())return [];
 // All indexed products are cheap to compare; only newly decoded images have a time limit.
 const list=visualProducts(products),updates={},publishable=[],deadline=Date.now()+1800;
 let examined=0;for(const p of list){if(!current()||Date.now()>deadline||examined>=24)break;if(knownFingerprint(p,memory,shared))continue;examined++;const value=await cachedFingerprint(p,stores);if(!current())return [];if(validFingerprint(value)){rememberVisual(p,value,updates);publishable.push({p,value})}}
 if(!current())return [];await mergeKnowledge(scope,'photo-dhash-v2',updates,2000);if(publishable.length&&publish&&current())void publish(publishable,current);
 return current()?rankKnownVisual(target,list,{...memory,...updates},shared):[]
}
export async function wasmBarcodePhoto(file,{timeoutMs=6500}={}){
 if(!file?.type?.startsWith('image/')||file.size>12000000||typeof Worker==='undefined'||navigator.connection?.saveData)return '';
 return new Promise(resolve=>{
  let worker,timer,done=false;const finish=value=>{if(done)return;done=true;clearTimeout(timer);worker?.terminate();resolve(value||'')};
  try{worker=new Worker('/barcode-worker-v210.mjs',{type:'module'});worker.onmessage=e=>finish(e.data?.code);worker.onerror=()=>finish('');timer=setTimeout(()=>finish(''),Math.max(1000,Math.min(30000,Number(timeoutMs)||6500)));worker.postMessage(file);}catch{finish('')}
 });
}

export async function wasmBarcodeCandidates(file,{timeoutMs=3800}={}){
 if(!file?.type?.startsWith('image/')||file.size>10000000||typeof Worker==='undefined'||globalThis.navigator?.connection?.saveData)return [];
 return new Promise(resolve=>{let worker,timer,done=false;const finish=value=>{if(done)return;done=true;clearTimeout(timer);worker?.terminate();resolve(Array.isArray(value)?[...new Set(value.filter(x=>typeof x==='string'&&/^\d{8,14}$/.test(x)))].slice(0,5):[])};
 try{worker=new Worker('/barcode-worker-v210.mjs?v=45003',{type:'module'});worker.onmessage=e=>finish(e.data?.codes);worker.onerror=()=>finish([]);timer=setTimeout(()=>finish([]),Math.max(1000,Math.min(5000,Number(timeoutMs)||3800)));worker.postMessage(file)}catch{finish([])}
 })
}
