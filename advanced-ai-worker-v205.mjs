import {guardCatalogMask} from './catalog-subject-v574.mjs?v=57400';
import {catalogTrimap,catalogAlphaFromTrimap} from './catalog-trimap-v567.mjs?v=56700';
import {readKnowledge,mergeKnowledge,vectorValid} from './knowledge-memory-v215.mjs';
import {finishPhotoCrop} from './photo-analyzer-v196.mjs';
import {rankEmbeddings,normalizeSuggestions,validateCutout,safeAutomaticMask,rankMobileClasses} from './advanced-ai-core-v205.mjs?v=57400';
const tfUrl='https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1/dist/transformers.min.js';
const cvUrl='https://esm.sh/@techstark/opencv-js@4.10.0-release.1?bundle';
const progress=p=>{if(p?.status==='progress'&&Number.isFinite(p.progress))self.postMessage({progress:Math.round(p.progress)});};
async function pixels(file,max=1024){
 const bitmap=await createImageBitmap(file);try{const scale=Math.min(1,max/Math.max(bitmap.width,bitmap.height)),w=Math.max(1,Math.round(bitmap.width*scale)),h=Math.max(1,Math.round(bitmap.height*scale)),c=new OffscreenCanvas(w,h),ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(bitmap,0,0,w,h);return {canvas:c,ctx,data:ctx.getImageData(0,0,w,h),w,h};}finally{bitmap.close()}
}
async function cvAnalysis(file){
 const mod=await import(cvUrl);let cv=mod.default;
 if(cv instanceof Promise)cv=await cv;
 if(!cv?.Mat)await new Promise(resolve=>{cv.onRuntimeInitialized=resolve});
 const im=await pixels(file),mat=cv.matFromImageData(im.data),gray=new cv.Mat(),lap=new cv.Mat(),mean=new cv.Mat(),std=new cv.Mat(),edges=new cv.Mat();
 try{cv.cvtColor(mat,gray,cv.COLOR_RGBA2GRAY);cv.Laplacian(gray,lap,cv.CV_64F);cv.meanStdDev(lap,mean,std);cv.Canny(gray,edges,60,150);return {variance:Number(std.doubleAt(0,0))**2,edgeRatio:cv.countNonZero(edges)/(im.w*im.h),width:im.w,height:im.h};}
 finally{for(const m of [mat,gray,lap,mean,std,edges])m.delete()}
}
async function transformers(useCache){
 const tf=await import(tfUrl);tf.env.allowLocalModels=false;tf.env.useBrowserCache=!!useCache;tf.env.backends.onnx.wasm.numThreads=1;tf.env.backends.onnx.wasm.proxy=false;return tf;
}
const opts={device:'wasm',dtype:'q8',progress_callback:progress};
async function semantic(tf,query,candidates,scope){
 const pipe=await tf.pipeline('feature-extraction','Xenova/all-MiniLM-L6-v2',{...opts,revision:'751bff3'});
 try{const q=await pipe(query,{pooling:'mean',normalize:true}),dim=q.dims.at(-1),all=new Float32Array((candidates.length+1)*dim);all.set(q.data,0);
 const memory=await readKnowledge(scope,'minilm-751bff3-q8'),updates={},missing=[];
 for(let i=0;i<candidates.length;i++){const c=candidates[i],key=JSON.stringify([c.id,c.label]);const v=memory[key]?.vector;if(vectorValid(v,dim))all.set(v,(i+1)*dim);else missing.push({i,key,label:c.label});}
 for(let i=0;i<missing.length;i+=12){const group=missing.slice(i,i+12),t=await pipe(group.map(c=>c.label),{pooling:'mean',normalize:true});for(let j=0;j<group.length;j++){const c=group[j],vector=Array.from(t.data.subarray(j*dim,(j+1)*dim));all.set(vector,(c.i+1)*dim);updates[c.key]={vector};}self.postMessage({progress:Math.round(100*Math.min(missing.length,i+12)/missing.length)});}
 await mergeKnowledge(scope,'minilm-751bff3-q8',updates,300);
 return {suggestions:rankEmbeddings(all,dim,candidates)};}finally{await pipe.dispose()}
}
async function visual(tf,file,candidates){
 // CLIP ranks description labels, never certifies barcode, SKU or package size.
 const pipe=await tf.pipeline('zero-shot-image-classification','Xenova/clip-vit-base-patch32',{...opts,revision:'d15189d'});
 try{const im=await pixels(file,768),image=new tf.RawImage(im.data.data,im.w,im.h,4),labels=[...new Set(candidates.map(c=>c.label))];
 // One shared softmax candidate set; scores across batches are not comparable.
 const results=await pipe(image,labels);const map=new Map(results.map(r=>[r.label,r.score]));
 return {suggestions:normalizeSuggestions(candidates.map(c=>({id:c.id,score:map.get(c.label)})),candidates)};}finally{await pipe.dispose()}
}
// rembg's U2NETP preprocessing: ImageNet normalization, 320x320,
 // max-RGB normalization, first output's min-max normalized alpha.
const u2netUrl='https://huggingface.co/tomjackson2023/rembg/resolve/cd3a3d6767a7859efea31ef0f2f373582cf06d82/u2netp.onnx';
const u2netHash='309c8469258dda742793dce0ebea8e6dd393174f89934733ecc8b14c76f4ddd8';
async function checkedWeights(useCache){
 const storage=useCache&&typeof caches!=='undefined'?await caches.open('johairahs-public-ai-models-v1').catch(()=>null):null;
 let response=await storage?.match(u2netUrl);if(!response){response=await fetch(u2netUrl,{credentials:'omit'});if(!response.ok)throw Error('U²-Net-p weights unavailable');}
 const bytes=await response.arrayBuffer();if(bytes.byteLength>6000000||bytes.byteLength<1000000)throw Error('Unexpected model size');
 const hash=[...new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))].map(v=>v.toString(16).padStart(2,'0')).join('');
 if(hash!==u2netHash){await storage?.delete(u2netUrl);throw Error('Model checksum failed');}
 if(storage)try{await storage.put(u2netUrl,new Response(bytes,{headers:{'Content-Type':'application/octet-stream'}}))}catch{}
 return bytes;
}
async function segment(file,useCache,automatic=false,refine=false,solid=false,context={}){
 const ort=await import('https://cdn.jsdelivr.net/npm/onnxruntime-web@1.22.0/dist/ort.min.mjs');
 ort.env.wasm.numThreads=1;ort.env.wasm.proxy=false;ort.env.wasm.wasmPaths='https://cdn.jsdelivr.net/npm/onnxruntime-web@1.22.0/dist/';
 const im=await pixels(file,refine?640:960),c=new OffscreenCanvas(320,320),ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(im.canvas,0,0,320,320);
 const src=ctx.getImageData(0,0,320,320).data,N=320*320,values=new Float32Array(N*3);let peak=1;
 for(let i=0;i<N;i++)peak=Math.max(peak,src[i*4],src[i*4+1],src[i*4+2]);
 const means=[.485,.456,.406],std=[.229,.224,.225];
 for(let ch=0;ch<3;ch++)for(let i=0;i<N;i++)values[ch*N+i]=(src[i*4+ch]/peak-means[ch])/std[ch];
 const session=await ort.InferenceSession.create(await checkedWeights(useCache),{executionProviders:['wasm'],graphOptimizationLevel:'all'});
 let output;
 try{
  const result=await session.run({[session.inputNames[0]]:new ort.Tensor('float32',values,[1,3,320,320])});
  output=result[session.outputNames[0]];
  if(!output||output.data.length!==N)throw Error('Unexpected mask shape');
  let lo=Infinity,hi=-Infinity;for(const v of output.data){if(!Number.isFinite(v))throw Error('Invalid mask');lo=Math.min(lo,v);hi=Math.max(hi,v);}
  if(hi-lo<.01)throw Error('No reliable foreground mask');
  const mask=ctx.createImageData(320,320);for(let i=0;i<N;i++){const v=Math.round((output.data[i]-lo)/(hi-lo)*255);mask.data.set([v,v,v,255],i*4);}
  ctx.putImageData(mask,0,0);
  const large=new OffscreenCanvas(im.w,im.h),lc=large.getContext('2d',{willReadFrequently:true});lc.drawImage(c,0,0,im.w,im.h);const alpha=lc.getImageData(0,0,im.w,im.h).data;
  let data=new Uint8ClampedArray(im.data.data);let removed=0;for(let i=0;i<data.length;i+=4){const old=data[i+3];data[i+3]=Math.min(old,alpha[i]);if(old>127&&data[i+3]<128)removed++;}
  let refinement='U2-Net';
  if(refine){const a=new Uint8Array(im.w*im.h);for(let i=0;i<a.length;i++)a[i]=alpha[i*4];const refined=await refineCatalogMask(im,a,solid);if(refined?.data){data=refined.data;refinement=refined.engine;}else throw Error('Ambiguous trimap');}
  if(!removed||!validateCutout(im.data.data,data)||automatic&&!refine&&!safeAutomaticMask(im.data.data,data,im.w,im.h))throw Error('Unsafe or ineffective mask. Keep the original.');if(automatic){data=guardCatalogMask(im.data.data,data,im.w,im.h,{...context,solid});if(!data)throw Error('Product integrity check failed');}
  const cropped=finishPhotoCrop({ok:true,pixels:data,width:im.w,height:im.h});im.canvas.width=cropped.width;im.canvas.height=cropped.height;im.canvas.getContext('2d').putImageData(new ImageData(cropped.pixels,cropped.width,cropped.height),0,0);return {blob:await im.canvas.convertToBlob({type:'image/png'}),engine:refinement};
 }finally{await session.release()}
}
async function refineCatalogMask(im,alpha,solid){
 const trimap=catalogTrimap(im.data.data,alpha,im.w,im.h,{solid});if(!trimap)return null;
 let cv,src,rgb,mask,bg,fg,rect;
 try{
  const mod=await import(cvUrl);cv=mod.default;if(cv instanceof Promise)cv=await cv;
  if(!cv?.Mat)await new Promise(resolve=>{cv.onRuntimeInitialized=resolve});
  if(typeof cv.grabCut!=='function')throw Error('GrabCut unavailable');
  src=cv.matFromImageData(im.data);rgb=new cv.Mat();cv.cvtColor(src,rgb,cv.COLOR_RGBA2RGB);
  mask=new cv.Mat(im.h,im.w,cv.CV_8UC1);mask.data.set(trimap.labels);bg=new cv.Mat();fg=new cv.Mat();rect=new cv.Rect(0,0,im.w,im.h);
  cv.grabCut(rgb,mask,rect,bg,fg,2,cv.GC_INIT_WITH_MASK);
  const data=catalogAlphaFromTrimap(im.data.data,trimap,new Uint8Array(mask.data),im.w,im.h);
  if(data&&validateCutout(im.data.data,data))return {data,engine:'U2-Net + OpenCV GrabCut'};
 }catch{}finally{for(const m of [src,rgb,mask,bg,fg])m?.delete?.();rect?.delete?.();}
 const data=catalogAlphaFromTrimap(im.data.data,trimap,trimap.labels,im.w,im.h);
 return data&&validateCutout(im.data.data,data)?{data,engine:'U2-Net + local trimap'}:null;
}
async function birefnet(tf,file,automatic,lite=false,context={}){
 const id=lite?'onnx-community/BiRefNet_lite-ONNX':'onnx-community/BiRefNet-ONNX',revision=lite?'de15b22ba131738a16dff04aab8bdf8dc32e3ac1':'534d3c82d3bb8b2f0867db6dfbc3a525b8e42f67';
 let model,processor;
 try{
  model=await tf.AutoModel.from_pretrained(id,{...opts,revision,...(lite?{dtype:'fp32'}:{})});
  processor=await tf.AutoProcessor.from_pretrained(id,{revision});
  const im=await pixels(file,960),image=new tf.RawImage(im.data.data,im.w,im.h,4);
  const {pixel_values}=await processor(image);
  const {output_image}=await model({input_image:pixel_values});
  if(!output_image)throw Error('Missing segmentation mask');
  const mask=await tf.RawImage.fromTensor(output_image[0].sigmoid().mul(255).to('uint8')).resize(im.w,im.h);
  if(mask.data.length!==im.w*im.h)throw Error('Unexpected segmentation mask');
  let data=new Uint8ClampedArray(im.data.data);
  for(let i=0;i<mask.data.length;i++)data[i*4+3]=Math.min(data[i*4+3],mask.data[i]);
  if(!validateCutout(im.data.data,data))throw Error('Unsafe mask. Keep original.');if(automatic){const checked=guardCatalogMask(im.data.data,data,im.w,im.h,context);if(!checked||!safeAutomaticMask(im.data.data,checked,im.w,im.h))throw Error('Product integrity check failed');data=checked;}
  const cropped=finishPhotoCrop({ok:true,pixels:data,width:im.w,height:im.h});
  im.canvas.width=cropped.width;im.canvas.height=cropped.height;im.canvas.getContext('2d').putImageData(new ImageData(cropped.pixels,cropped.width,cropped.height),0,0);
  return {blob:await im.canvas.convertToBlob({type:'image/png'}),engine:lite?'BiRefNet Lite':'BiRefNet'};
 }finally{await model?.dispose?.();await processor?.dispose?.()}
}
async function upscale(tf,file){
 const bitmap=await createImageBitmap(file);let pipe;try{if(Math.max(bitmap.width,bitmap.height)>256||Math.min(bitmap.width,bitmap.height)<24)throw Error('Image outside neural upscale limits');const im=await pixels(file,256);for(let i=3;i<im.data.data.length;i+=4)if(im.data.data[i]!==255)throw Error('Preserve transparent packaging edges');pipe=await tf.pipeline('image-to-image','Xenova/swin2SR-classical-sr-x2-64',{...opts,dtype:'fp32',revision:'ced171ba9dd9698b8a1169364885cb304a4b92a9'});const output=await pipe(new tf.RawImage(im.data.data,im.w,im.h,4).rgb());if(output.width!==im.w*2||output.height!==im.h*2||output.channels!==3)throw Error('Unexpected upscale result');const c=new OffscreenCanvas(output.width,output.height),ctx=c.getContext('2d'),out=ctx.createImageData(output.width,output.height);for(let i=0,j=0;i<out.data.length;i+=4,j+=3){out.data[i]=output.data[j];out.data[i+1]=output.data[j+1];out.data[i+2]=output.data[j+2];out.data[i+3]=255;}ctx.putImageData(out,0,0);return {blob:await c.convertToBlob({type:'image/png'})};}finally{bitmap.close();await pipe?.dispose?.()}
}
async function mobileNet(tf,file,candidates){
 const model='onnx-community/mobilenetv4s-webnn',pipe=await tf.pipeline('image-classification',model,{...opts,revision:'4d0797f'});
 try{const im=await pixels(file,512),image=new tf.RawImage(im.data.data,im.w,im.h,4);const classes=await pipe(image,{top_k:5});return {suggestions:rankMobileClasses(classes,candidates),classes};}finally{await pipe.dispose()}
}
self.onmessage=async({data})=>{
 try{let result;
  if(data.engine==='cv')result=await cvAnalysis(data.file);
  else if(data.engine==='segment')result=await segment(data.file,data.cache,data.automatic===true,false,data.solid===true,data.context||{});
  else if(data.engine==='catalog-refine')result=await segment(data.file,data.cache,true,true,data.solid===true,data.context||{});
  else{const tf=await transformers(data.cache);if(data.engine==='upscale')result=await upscale(tf,data.file);else if(data.engine==='text')result=await semantic(tf,data.query,data.candidates,data.scope);else if(data.engine==='vision')result=await visual(tf,data.file,data.candidates);else if(data.engine==='mobilenet')result=await mobileNet(tf,data.file,data.candidates);else if(data.engine==='birefnet'||data.engine==='birefnet-lite')result=await birefnet(tf,data.file,data.automatic===true,data.engine==='birefnet-lite',data.context||{});else throw Error('Unknown model');}
  self.postMessage({result});
 }catch(e){self.postMessage({error:String(e?.message||e).slice(0,250)})}
};
