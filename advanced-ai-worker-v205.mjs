import {rankEmbeddings,normalizeSuggestions,validateCutout} from './advanced-ai-core-v205.mjs';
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
async function semantic(tf,query,candidates){
 const pipe=await tf.pipeline('feature-extraction','Xenova/all-MiniLM-L6-v2',{...opts,revision:'751bff3'});
 try{const q=await pipe(query,{pooling:'mean',normalize:true}),dim=q.dims.at(-1),all=new Float32Array((candidates.length+1)*dim);all.set(q.data,0);
 for(let i=0;i<candidates.length;i+=12){const t=await pipe(candidates.slice(i,i+12).map(c=>c.label),{pooling:'mean',normalize:true});all.set(t.data,(i+1)*dim);self.postMessage({progress:Math.round(100*Math.min(candidates.length,i+12)/candidates.length)});}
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
async function segment(tf,file){
 const im=await pixels(file,960),image=new tf.RawImage(im.data.data,im.w,im.h,4).rgb();
 const model=await tf.AutoModel.from_pretrained('onnx-community/BiRefNet_lite-ONNX',{...opts,revision:'de15b22'});
 try{const proc=await tf.AutoProcessor.from_pretrained('onnx-community/BiRefNet_lite-ONNX',{revision:'de15b22',progress_callback:progress});const {pixel_values}=await proc(image);
 const result=await model({input_image:pixel_values});const tensor=result.output_image;if(!tensor)throw Error('Model mask unavailable');
 const mask=await tf.RawImage.fromTensor(tensor[0].sigmoid().mul(255).to('uint8')).resize(im.w,im.h);
 const output=new Uint8ClampedArray(im.data.data);for(let i=0;i<im.w*im.h;i++)output[i*4+3]=Math.min(output[i*4+3],mask.data[i*mask.channels]);
 if(!validateCutout(im.data.data,output))throw Error('Unsafe or empty mask. Keep the original.');
 im.ctx.putImageData(new ImageData(output,im.w,im.h),0,0);
 return {blob:await im.canvas.convertToBlob({type:'image/png'})};
 }finally{await model.dispose()}
}
self.onmessage=async({data})=>{
 try{let result;
  if(data.engine==='cv')result=await cvAnalysis(data.file);
  else{const tf=await transformers(data.cache);if(data.engine==='text')result=await semantic(tf,data.query,data.candidates);else if(data.engine==='vision')result=await visual(tf,data.file,data.candidates);else if(data.engine==='segment')result=await segment(tf,data.file);else throw Error('Unknown model');}
  self.postMessage({result});
 }catch(e){self.postMessage({error:String(e?.message||e).slice(0,250)})}
};
