// Local-first upload and catalog pipeline with optional authenticated CPU fallback. Original bytes are never edited.
import {packagingContext} from './catalog-subject-v574.mjs?v=57400';
import {prepareProtectedCatalogPhoto,prepareCatalogSubject,compareCatalogCutout,inspectCatalogCandidate,photoBlobAlphaKind,validCutoutBlob,prepareWhiteStudioPhoto,prepareHaloCorrectedPhoto} from './catalog-media-v169.mjs?v=60100';
import {repairCatalogNeural} from './advanced-ai-ui-v205.mjs?v=57400';
const clamp=(n,l=0,h=255)=>Math.max(l,Math.min(h,n));
let cpuAuth=null;const cpuRetryAt=new Map();
export function configurePhotoCPU(auth){cpuAuth=auth;}
export function resetPhotoCPUBackoff(){cpuRetryAt.clear();}
async function cpuCandidate(blob,current,{manual=false,stage=()=>{},advanced=false}={}){
 const endpoint=advanced?'/api/photo-repair?engine=advanced':'/api/photo-repair';
 if(blob.size>4000000){stage('CPU upload exceeds size limit — local fallback');return null;}
 if(!cpuAuth||!current()||!navigator.onLine||(!manual&&navigator.connection?.saveData)||Date.now()<(cpuRetryAt.get(endpoint)||0)){stage('CPU unavailable — local fallback');return null;}
 try{const auth=await cpuAuth();if(!auth?.token||!auth?.key||!current())return null;
 const r=await fetch(endpoint,{method:'POST',body:blob,headers:{'Content-Type':blob.type,'Authorization':'Bearer '+auth.token,'X-Supabase-Key':auth.key},signal:AbortSignal.timeout(advanced?80000:35000),cache:'no-store',credentials:'omit'});
 if(!r.ok){if(r.status!==422)cpuRetryAt.set(endpoint,Date.now()+120000);stage(r.status===422?'CPU candidate rejected — trying alternate':'CPU unavailable — local fallback');return null;}
 if(r.headers.get('content-type')?.split(';')[0]!=='image/png')return null;
 const output=await r.blob();return output.size<=3800000?{blob:output,engine:r.headers.get('X-Photo-Engine')||''}:null;
 }catch{cpuRetryAt.set(endpoint,Date.now()+120000);stage('CPU timed out — local fallback');return null;}
}
export function analyzePixels(p,w,h){
 if(!p||p.length!==w*h*4||w<16||h<16)throw Error('Invalid photo');
 const edge=[],luma=i=>.2126*p[i]+.7152*p[i+1]+.0722*p[i+2];let sum=0,sq=0,n=0,grad=0,pale=0,bright=0,shadow=0,transparent=0,edges=0;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4,v=luma(i);if(!x||!y||x===w-1||y===h-1)edge.push([p[i],p[i+1],p[i+2],p[i+3]]);if(p[i+3]<16){transparent++;continue;}sum+=v;sq+=v*v;n++;if(v>220&&Math.max(p[i],p[i+1],p[i+2])-Math.min(p[i],p[i+1],p[i+2])<22)pale++;if(v>246)bright++;if(v<48)shadow++;if(x&&y){const g=Math.abs(v-luma(i-4))+Math.abs(v-luma(i-w*4));grad+=g;if(g>36)edges++;}}
 const med=a=>{a.sort((a,b)=>a-b);return a[Math.floor(a.length/2)]};const bg=[0,1,2].map(c=>med(edge.filter(e=>e[3]>240).map(e=>e[c]))??255);const noise=med(edge.map(e=>Math.max(...bg.map((v,c)=>Math.abs(v-e[c])))))||0;const brightness=sum/Math.max(1,n),contrast=Math.sqrt(Math.max(0,sq/Math.max(1,n)-brightness**2));
 return {background:bg,edgeNoise:noise,brightness,contrast,edgeComplexity:edges/Math.max(1,n),meanGradient:grad/Math.max(1,n),clutter:noise>14||edges/Math.max(1,n)>.22,pale:pale/Math.max(1,n)>.32,highlights:bright/Math.max(1,n),shadows:shadow/Math.max(1,n),transparent:transparent/(w*h)>.05,route:noise>14?'neural':'studio',threshold:clamp(noise+4,4,14)};
}
// Decontaminate only fractional edge pixels, never opaque print or clear pixels inside a product.
export function refineEdgePixels(p,w,h,bg,{sensitive=false}={}){
 const out=new Uint8ClampedArray(p);if(sensitive)return out;
 for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){const i=(y*w+x)*4,a=p[i+3]/255;if(a<.20||a>.94)continue;let outside=false,inside=false;for(const j of [i-4,i+4,i-w*4,i+w*4]){outside||=p[j+3]<20;inside||=p[j+3]>235;}if(!outside||!inside)continue;for(let c=0;c<3;c++){const recovered=clamp((p[i+c]-(1-a)*bg[c])/a);out[i+c]=Math.round(p[i+c]+clamp(recovered-p[i+c],-35,35)*.75);}}
 return out;
}
export function paddedBounds(p,w,h,pad=.075){let l=w,t=h,r=-1,b=-1;for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(p[(y*w+x)*4+3]>8){l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);}if(r<l)return null;const width=r-l+1,height=b-t+1,margin=Math.max(3,Math.ceil(Math.max(width,height)*pad));return {l,t,width,height,margin};}
async function pixels(blob,max=1440){let im,c;try{im=await createImageBitmap(blob);if(im.width*im.height>20000000)throw Error('Image dimensions exceed limit');let scale=Math.min(1,max/Math.max(im.width,im.height));c=document.createElement('canvas');c.width=Math.max(1,Math.round(im.width*scale));c.height=Math.max(1,Math.round(im.height*scale));const ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(im,0,0,c.width,c.height);return {p:ctx.getImageData(0,0,c.width,c.height).data,w:c.width,h:c.height};}finally{im?.close();if(c)c.width=c.height=1;}}
async function finish(blob,analysis,context){const {p,w,h}=await pixels(blob),q=refineEdgePixels(p,w,h,analysis.background,{sensitive:context.pale||!context.solid||analysis.clutter}),b=paddedBounds(q,w,h);if(!b)return null;let c=document.createElement('canvas'),s=document.createElement('canvas');try{s.width=w;s.height=h;s.getContext('2d').putImageData(new ImageData(q,w,h),0,0);c.width=b.width+2*b.margin;c.height=b.height+2*b.margin;c.getContext('2d').drawImage(s,b.l,b.t,b.width,b.height,b.margin,b.margin,b.width,b.height);return await new Promise(ok=>c.toBlob(ok,'image/png'));}finally{c.width=c.height=s.width=s.height=1;}}
// Sequential engine attempts: every failure falls through, a passed candidate stops editing.
export async function runPhotoRepairStages(stages,{current=()=>true,stage=()=>{}}={}){
 const attempts=[];
 for(const item of stages){
  if(!current())break;
  stage(item.label);let result=null;
  try{result=await item.run();}catch{}
  attempts.push({engine:item.label,passed:Boolean(result)});
  if(result&&current())return {result,attempts};
 }
 return {result:null,attempts};
}
const jobs=new WeakMap();let queue=Promise.resolve();
export function processUploadedProductPhoto(file,product={},current=()=>true,options={}){
 if(!file||!['image/jpeg','image/png','image/webp','image/avif'].includes(file.type)||file.size>5242880)return Promise.resolve({blob:file,transparent:false,reason:'unsupported-photo'});
 const key=JSON.stringify([product.id||'',product.name||'',product.pack_size||'',product.category||'',options.manual===true,options.identity||'']);let map=jobs.get(file);if(!map){map=new Map();jobs.set(file,map);}if(map.has(key))return map.get(key);
 const run=queue.then(()=>pipeline(file,product,current,options)).catch(()=>({blob:file,transparent:false,reason:'original-retained'}));queue=run.then(()=>{});map.set(key,run);void run.then(()=>map.delete(key));return run;
}
async function pipeline(original,product,current,{manual=false,stage=()=>{},identity='',contextOverride={}}={}){
 if(!current())return {blob:original,transparent:false,reason:'cancelled'};
 stage('Analyzing original photo');
 const {p,w,h}=await pixels(original,420),analysis=analyzePixels(p,w,h),context={...packagingContext(product),...contextOverride};context.pale||=analysis.pale;context.solid&&=!/transparent|glass|water|fur/i.test(product.name||'');
 const quality=async b=>Boolean(current()&&b&&b.size<=3800000&&await validCutoutBlob(b)&&await photoBlobAlphaKind(b)==='transparent'&&!(await inspectCatalogCandidate(b,{allowGrouped:context.grouped})).length&&(await compareCatalogCutout(original,b,context)).ok);
 if(original.type==='image/png'&&await quality(original))return {blob:original,transparent:true,reason:'clean-original-locked',analysis,attempts:[]};
 // A pre-cut source can contain translucent material or damage that no engine can reconstruct. Preserve its bytes instead of compounding the cut.
 if(analysis.transparent)return {blob:original,transparent:false,reason:'existing-alpha-retained-needs-review',analysis,attempts:[]};
 if(!current())return {blob:original,transparent:false,reason:'cancelled',analysis};
 let accepted=null;
 const accept=async (b,finalized=false)=>{if(!current()||!b)return false;
  if(!await quality(b)){if((await compareCatalogCutout(original,b,context)).reason!=='white-background-halo')return false;stage('Removing source-confirmed white fringe');b=await prepareHaloCorrectedPhoto(original,b,context);if(!current()||!await quality(b))return false;}
  stage('Checking edges, padding and package integrity');const final=finalized?b:await finish(b,analysis,context);if(!final||!await quality(final))return false;accepted=final;return true;};
 const white={label:'Adaptive white-background isolation',run:async()=>{const b=await prepareWhiteStudioPhoto(original,context);return await accept(b,true)?{blob:accepted,reason:'adaptive-white-source-checked'}:null;}};
 const cpu={label:'Vercel CPU analyzer · background removal',run:async()=>{
  let input=original;if(original.type==='image/avif'){const {p,w,h}=await pixels(original,1200),c=document.createElement('canvas');try{c.width=w;c.height=h;c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(p),w,h),0,0);input=await new Promise(ok=>c.toBlob(ok,'image/png'));}finally{c.width=c.height=1;}}
  const candidate=input&&input.size<=5242880?await cpuCandidate(input,current,{manual,stage}):null;
  return await accept(candidate?.blob,true)?{blob:accepted,reason:'self-hosted-cpu-checked'}:null;
 }};
 const advanced={label:'Detached label OCR / LaMa mask repair',run:async()=>{
  // Expensive reconstruction is attempted only for manual repair of ordinary solid packs.
  if(!manual||analysis.clutter||context.pale||!context.solid||context.grouped||original.type==='image/avif')return null;
  const candidate=await cpuCandidate(original,current,{manual,stage,advanced:true});
  return await accept(candidate?.blob,true)?{blob:accepted,reason:candidate.engine==='ppocr-lama-u2netp-checked'?'ppocr-lama-candidate-checked':'ppocr-candidate-checked'}:null;
 }};
 const local={label:'Local OpenCV-style source repair',run:async()=>{if(analysis.clutter)return null;const b=await prepareProtectedCatalogPhoto(original,{sensitive:context.pale,allowArtwork:true,productName:context.name,packGroup:context.grouped});return await accept(b)?{blob:accepted,reason:'studio-source-checked'}:null;}};
 const neural={label:'U²-Net / OpenCV / BiRefNet fallback',run:async()=>{const subject=await prepareCatalogSubject(original,context);const r=await repairCatalogNeural(subject||original,identity||('upload-v584-'+(product.id||product.name||'')+'-'+original.size+'-'+(original.lastModified||0)),current,{solid:context.solid&&!context.grouped,context,accept});return r&&accepted?{blob:accepted,reason:r.engine}:null;}};
 const {result,attempts}=await runPhotoRepairStages(manual?[white,cpu,local,neural,advanced]:[white,local,cpu,neural],{current,stage});
 return result?{...result,transparent:true,analysis,attempts}:{blob:original,transparent:false,reason:'unverified-original-retained',analysis,attempts};
}
