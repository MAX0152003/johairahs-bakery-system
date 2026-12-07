import {validCorners} from './receipt-intelligence-v186.mjs';
let engine;
const delay=ms=>new Promise(resolve=>setTimeout(()=>resolve(null),ms));
export async function highQualityResize(source,target){
 const w=source.naturalWidth||source.width,h=source.naturalHeight||source.height;
 if(!w||!h||!target?.width||!target?.height)return false;
 const native=()=>{const ctx=target.getContext('2d');ctx.imageSmoothingQuality='high';ctx.drawImage(source,0,0,target.width,target.height);return false};
 if(typeof navigator==='undefined'||navigator.connection?.saveData||!navigator.onLine||w*h>12000000||Math.max(w,h)<Math.max(target.width,target.height)*1.25)return native();
 let temp,from;
 try{
  if(!engine)engine=import('https://esm.sh/pica@9.0.1?bundle').then(m=>(m.default||m)({features:['js','wasm'],concurrency:1})).catch(()=>{engine=null;return null});
  const p=await Promise.race([engine,delay(1800)]);if(!p)return native();
  from=document.createElement('canvas');from.width=w;from.height=h;from.getContext('2d').drawImage(source,0,0);
  temp=document.createElement('canvas');temp.width=target.width;temp.height=target.height;
  const job=p.resize(from,temp,{quality:3}).then(()=>true,()=>false);
  const success=await Promise.race([job,delay(3500)]);
  if(!success){const a=from,b=temp;from=temp=null;void job.finally(()=>{a.width=a.height=b.width=b.height=1});return native();}
  target.getContext('2d').drawImage(temp,0,0);return true;
 }catch{return native()}finally{if(from)from.width=from.height=1;if(temp)temp.width=temp.height=1}
}
export function safeDetectedCorners(points){
 if(!validCorners(points)||points.some(p=>p.x<.015||p.y<.015||p.x>.985||p.y>.985))return null;
 const area=Math.abs(points.reduce((n,p,i)=>{const q=points[(i+1)%4];return n+p.x*q.y-q.x*p.y},0))/2;
 return area>=.22&&area<=.92?points:null;
}
export async function alternativeDocumentCorners(image){
 if(typeof Worker==='undefined'||typeof navigator==='undefined'||!navigator.onLine||navigator.connection?.saveData)return null;
 const w=image.width,h=image.height,k=Math.min(1,480/Math.max(w,h));if(!w||!h)return null;
 const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w*k));c.height=Math.max(1,Math.round(h*k));c.getContext('2d').drawImage(image,0,0,c.width,c.height);
 const data=c.getContext('2d').getImageData(0,0,c.width,c.height);c.width=c.height=1;
 return new Promise(resolve=>{let worker,timer,done=false;const finish=v=>{if(done)return;done=true;clearTimeout(timer);worker?.terminate();resolve(safeDetectedCorners(v))};try{worker=new Worker('/document-worker-v216.mjs',{type:'module'});worker.onmessage=e=>finish(e.data?.corners);worker.onerror=()=>finish(null);timer=setTimeout(()=>finish(null),8000);worker.postMessage(data,[data.data.buffer]);}catch{finish(null)}});
}

export async function prepareDisplayInput(blob){
 if(typeof createImageBitmap!=='function'||!blob?.size||blob.size>8000000)return blob;
 let bmp,c;
 try{bmp=await createImageBitmap(blob);const w=bmp.width,h=bmp.height,k=Math.min(1,720/Math.max(w,h));if(w*h>12000000)return blob;
 if(Math.max(w,h)<480){const scale=Math.min(3,960/Math.max(w,h));c=document.createElement('canvas');c.width=Math.round(w*scale);c.height=Math.round(h*scale);const ctx=c.getContext('2d',{willReadFrequently:true});ctx.imageSmoothingQuality='high';ctx.drawImage(bmp,0,0,c.width,c.height);const im=ctx.getImageData(0,0,c.width,c.height),src=new Uint8ClampedArray(im.data),stride=c.width*4;for(let y=1;y<c.height-1;y++)for(let x=1;x<c.width-1;x++){const i=y*stride+x*4;if(src[i+3]<250||[i-4,i+4,i-stride,i+stride].some(j=>src[j+3]<250))continue;for(let ch=0;ch<3;ch++){const j=i+ch;im.data[j]=src[j]+.18*(4*src[j]-src[j-4]-src[j+4]-src[j-stride]-src[j+stride]);}}ctx.putImageData(im,0,0);return await new Promise(ok=>c.toBlob(ok,'image/png'))||blob;}
 if(k>.8)return blob;
 c=document.createElement('canvas');c.width=Math.max(1,Math.round(w*k));c.height=Math.max(1,Math.round(h*k));
 if(!await highQualityResize(bmp,c))return blob;
 return await new Promise(ok=>c.toBlob(ok,'image/png'))||blob;
 }catch{return blob}finally{bmp?.close();if(c)c.width=c.height=1}
}
