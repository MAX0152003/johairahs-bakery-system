import {validGtin} from './product-tools.js';
import {extractPack} from './product-assist.js';
import {wasmBarcodePhoto} from './photo-finder-v210.mjs';

const phoneAdvice = {
 dark: 'Add light or turn on the flashlight.',
 glare: 'Tilt the package slightly to reduce glare.',
 moving: 'Rest your hands and hold the package still.',
 soft: 'Move closer until the barcode or label is sharp.',
 ready: 'Frame the whole barcode or the front label.'
};

export function evaluateScanFrame({data,width,height}, previous) {
 const luminance=new Float32Array(width*height);
 let light=0,clipped=0,motion=0,edges=0;
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){
  const i=y*width+x,offset=i*4;
  const value=data[offset]*.2126+data[offset+1]*.7152+data[offset+2]*.0722;
  luminance[i]=value;
  light+=value;
  if(value>248)clipped++;
  if(previous?.length===luminance.length)motion+=Math.abs(value-previous[i]);
  if(x&&y)edges+=Math.max(Math.abs(value-luminance[i-1]),Math.abs(value-luminance[i-width]));
 }
 const count=luminance.length;
 let condition='ready';
 if(light/count<45)condition='dark';
 else if(clipped/count>.3&&light/count>155)condition='glare';
 else if(motion/count>14)condition='moving';
 else if(edges/count<4.5)condition='soft';
 return {luminance,condition,ready:condition==='ready',hint:phoneAdvice[condition]};
}

export function scanQualitySampler() {
 const canvas=document.createElement('canvas');
 canvas.width=96;canvas.height=64;
 const ctx=canvas.getContext('2d',{willReadFrequently:true});
 let previous;
 return (source,width,height)=>{
  if(!ctx||!width||!height)return null;
  const cropWidth=width*.72,cropHeight=height*.72;
  ctx.drawImage(source,(width-cropWidth)/2,(height-cropHeight)/2,cropWidth,cropHeight,0,0,canvas.width,canvas.height);
  const quality=evaluateScanFrame(ctx.getImageData(0,0,canvas.width,canvas.height),previous);
  previous=quality.luminance;
  return quality;
 };
}

const barcodeDecoderUrl='https://esm.sh/@zxing/browser@0.1.5';
let decoderWarmup=null;
export async function warmOfflineBarcodeReader(){
 if(typeof navigator==='undefined'||!navigator.onLine||navigator.connection?.saveData)return false;
 if(!decoderWarmup)decoderWarmup=import(barcodeDecoderUrl).then(()=>true,()=>{decoderWarmup=null;return false;});
 return decoderWarmup;
}
async function readNativeOrZXingPhoto(image) {
 if(!image?.type?.startsWith('image/'))return '';
 if(typeof BarcodeDetector!=='undefined'){
  let bitmap;
  try{
   const supported=await BarcodeDetector.getSupportedFormats?.()||[];
   const formats=['ean_13','ean_8','upc_a','upc_e'].filter(f=>supported.includes(f));
   if(formats.length){
    bitmap=typeof createImageBitmap==='function'?await createImageBitmap(image):null;
    const detector=new BarcodeDetector({formats});
    const results=await detector.detect(bitmap||image);
    const code=results.map(x=>String(x.rawValue||'').trim()).find(validGtin);
    if(code)return code;
   }
  }catch{}finally{bitmap?.close();}
 }
 // A previously cached ZXing module still works without internet.
 // Do not disable camera/barcode scanning merely because the app is offline.
 const url=URL.createObjectURL(image);
 let timer;
 try{
  const {BrowserMultiFormatReader}=await import(barcodeDecoderUrl);
  const reader=new BrowserMultiFormatReader();
  const timeout=new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('Photo barcode scan timed out')),5000);});
  let code='';try{const result=await Promise.race([reader.decodeFromImageUrl(url),timeout]);code=String(result?.getText?.()||'').trim();}catch{}if(validGtin(code))return code;
  clearTimeout(timer);
  // Retry a rotated, contrast-enhanced copy without guessing a barcode.
  let bmp;try{bmp=await createImageBitmap(image,{imageOrientation:'from-image'});const scale=Math.min(1,1600/Math.max(bmp.width,bmp.height));const w=Math.max(1,Math.round(bmp.width*scale)),h=Math.max(1,Math.round(bmp.height*scale));const canvas=document.createElement('canvas');canvas.width=h;canvas.height=w;const ctx=canvas.getContext('2d');ctx.translate(h,0);ctx.rotate(Math.PI/2);ctx.filter='grayscale(1) contrast(1.4)';ctx.drawImage(bmp,0,0,w,h);const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',.92));canvas.width=canvas.height=1;if(!blob)return '';const alt=URL.createObjectURL(blob);try{const result=await Promise.race([reader.decodeFromImageUrl(alt),new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('Barcode retry timed out')),5000)})]);code=String(result?.getText?.()||'').trim();return validGtin(code)?code:''}finally{clearTimeout(timer);URL.revokeObjectURL(alt)}}catch{return ''}finally{bmp?.close();}
 }catch{return '';}finally{clearTimeout(timer);URL.revokeObjectURL(url);}
}

export async function readBarcodeFromPhoto(image,{skipWasm=false}={}){
 const primary=await readNativeOrZXingPhoto(image);if(primary||skipWasm)return primary;
 const code=await wasmBarcodePhoto(image);return validGtin(code)?code:'';
}

export function parseProductLabel(text,confidence=0) {
 const lines=String(text||'').split(/\r?\n/).map(line=>line.trim()).filter(Boolean);
 const barcode=lines.flatMap(line=>line.match(/\b\d(?:[ -]?\d){7,13}\b/g)||[])
  .map(value=>value.replace(/\D/g,'')).find(validGtin)||'';
 const noise=/\b(nutrition|ingredients|calories|servings?|manufactured|expiry|expiration|best before|lot number|barcode|customer service|product of|daily value|store in|distributed)\b|(?:www\.|https?:)/i;
 const clean=lines.filter(line=>!noise.test(line));
 const pack=clean.slice(0,6).map(extractPack).find(Boolean)||'';
 const labels=clean.map(line=>line.replace(extractPack(line),'').replace(/[^\p{L}\p{N} .&'’()+\-]/gu,' ').replace(/\s+/g,' ').trim())
  .filter(line=>line.length>=3&&line.length<=65&&/[a-z]{2}/i.test(line)&&! /^(?:net\b|weight\b|made in\b|keep\b)/i.test(line));
 const candidates=[...new Set(labels)].slice(0,4);
 const [first,second]=candidates;
 const combined=first&&second&&first.length<=24&&!second.toLowerCase().includes(first.toLowerCase())?`${first} ${second}`:'';
 const name=(combined||first||'').slice(0,76);
 return {barcode,name,pack,candidates,confidence:Number(confidence)||0};
}

export async function readProductLabel(image) {
 let worker;
 try {
  const {createWorker}=await import('https://esm.sh/tesseract.js@6.0.1');
  worker=await createWorker('eng');
  const {data}=await worker.recognize(image);
  return parseProductLabel(data?.text,data?.confidence);
 } finally { await worker?.terminate().catch(()=>{}); }
}

export async function photoQuality(image) {
 const url=URL.createObjectURL(image);
 let preview;
 try{
  preview=new Image();
  preview.src=url;
  await preview.decode();
  return scanQualitySampler()(preview,preview.naturalWidth,preview.naturalHeight);
 }catch{return null;}finally{URL.revokeObjectURL(url);}
}

export function captureProductFrame(video,max=1280) {
 const width=video.videoWidth,height=video.videoHeight;
 if(!width||!height)return Promise.resolve(null);
 const scale=Math.min(1,max/Math.max(width,height));
 const canvas=document.createElement('canvas');
 canvas.width=Math.round(width*scale);canvas.height=Math.round(height*scale);
 const ctx=canvas.getContext('2d');
 if(!ctx)return Promise.resolve(null);
 ctx.drawImage(video,0,0,canvas.width,canvas.height);
 return new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',.9));
}
