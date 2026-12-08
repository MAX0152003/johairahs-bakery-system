// Local-first upload and catalog pipeline with optional authenticated CPU fallback. Original bytes are never edited.
import {packagingContext} from './catalog-subject-v574.mjs?v=57400';
import {prepareProtectedCatalogPhoto,prepareCatalogSubject,compareCatalogCutout,inspectCatalogCandidate,photoBlobAlphaKind,validCutoutBlob} from './catalog-media-v169.mjs?v=57900';
import {repairCatalogNeural} from './advanced-ai-ui-v205.mjs?v=57400';
const clamp=(n,l=0,h=255)=>Math.max(l,Math.min(h,n));
let cpuAuth=null,cpuRetryAt=0;
export function configurePhotoCPU(auth){cpuAuth=auth;}
async function cpuCandidate(blob,current){
 if(!cpuAuth||!current()||!navigator.onLine||navigator.connection?.saveData||Date.now()<cpuRetryAt)return null;
 try{const auth=await cpuAuth();if(!auth?.token||!auth?.key||!current())return null;
 const r=await fetch('https://johairahs-photo-cpu.onrender.com/v1/product-photo',{method:'POST',body:blob,headers:{'Content-Type':blob.type,'Authorization':'Bearer '+auth.token,'X-Supabase-Key':auth.key},signal:AbortSignal.timeout(35000),cache:'no-store',credentials:'omit'});
 if(!r.ok){if(r.status!==422)cpuRetryAt=Date.now()+120000;return null;}
 if(r.headers.get('content-type')?.split(';')[0]!=='image/png')return null;
 const output=await r.blob();return output.size<=3800000?output:null;
 }catch{cpuRetryAt=Date.now()+120000;return null;}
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
const jobs=new WeakMap();let queue=Promise.resolve();
export function processUploadedProductPhoto(file,product={},current=()=>true){
 if(!file||!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>5242880)return Promise.resolve({blob:file,transparent:false,reason:'unsupported-photo'});
 // Cache by file and identity; serialize work so mobile tabs do not start several models simultaneously.
 const key=JSON.stringify([product.name||'',product.pack_size||'',product.category||'']);let map=jobs.get(file);if(!map){map=new Map();jobs.set(file,map);}if(map.has(key))return map.get(key);
 const run=queue.then(()=>pipeline(file,product,current)).catch(()=>({blob:file,transparent:false,reason:'original-retained'}));queue=run.then(()=>{});map.set(key,run);return run;
}
async function pipeline(original,product,current){
 if(!current())return {blob:original,transparent:false,reason:'cancelled'};
 const {p,w,h}=await pixels(original,420),analysis=analyzePixels(p,w,h),context=packagingContext(product);context.pale||=analysis.pale;context.solid&&=!/transparent|glass|water|fur/i.test(product.name||'');
 const quality=async b=>Boolean(b&&b.size<=3800000&&await validCutoutBlob(b)&&await photoBlobAlphaKind(b)==='transparent'&&!(await inspectCatalogCandidate(b,{allowGrouped:context.grouped})).length&&(await compareCatalogCutout(original,b,context)).ok);
 if(original.type==='image/png'&&await quality(original))return {blob:original,transparent:true,reason:'clean-original-locked',analysis};
 if(!current())return {blob:original,transparent:false,reason:'cancelled',analysis};
 let accepted=null,engine='';
 const accept=async b=>{if(!current()||!await quality(b))return false;const final=await finish(b,analysis,context);if(!final||!await quality(final))return false;accepted=final;return true;};
 // Existing subject detector separates detached promotional graphics only. Never inpaint genuine packaging.
 if(!analysis.clutter){const local=await prepareProtectedCatalogPhoto(original,{sensitive:context.pale,allowArtwork:true,productName:context.name,packGroup:context.grouped});if(await accept(local))engine='studio-source-checked';}
 if(!accepted&&current()){const candidate=await cpuCandidate(original,current);if(await accept(candidate))engine='self-hosted-cpu-checked';}
 if(!accepted&&current()){const subject=await prepareCatalogSubject(original,context);const r=await repairCatalogNeural(subject||original,'upload-v579-'+(product.name||'')+'-'+original.size+'-'+(original.lastModified||0),current,{solid:context.solid&&!context.grouped,context,accept});if(r&&accepted)engine=r.engine;}
 return accepted?{blob:accepted,transparent:true,reason:engine,analysis}:{blob:original,transparent:false,reason:'unverified-original-retained',analysis};
}
