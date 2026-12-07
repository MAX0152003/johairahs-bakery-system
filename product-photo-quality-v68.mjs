import {imageDetailSignal} from './retail-evidence-v450.mjs';
import {analyzePhotoBounds,photoPresentationIssue} from './photo-analyzer-v196.mjs';
/* V68: conservative image presentation quality for store catalog photos.
 * White/near-white background is preferred; never infer package identity from pixels.
 * Canvas inspection is optional: hosts that prohibit CORS simply have unknown background.
 */
const facts=/^(?:images|static)\.open(?:food|products|beauty|petfood)facts\.org$/i;
export function factsImage(url){
 try{return facts.test(new URL(url).hostname)}catch{return false}
}
const imageCache=new Map();
export async function assessProductImage(url,{timeout=4800,refresh=false}={}){
 const source=String(url||'');
 if(!/^(?:https:\/\/[^\s]+|blob:[^\s]+)$/i.test(source))return null;
 if(!refresh&&imageCache.has(source))return imageCache.get(source);
 const task=new Promise(resolve=>{
  if(typeof Image==='undefined')return resolve(null);
  let settled=false;
  const finish=value=>{if(settled)return;settled=true;clearTimeout(timer);resolve(value)};
  const timer=setTimeout(()=>finish(null),timeout);
  const image=new Image();
  image.crossOrigin='anonymous';image.referrerPolicy='no-referrer';
  image.onload=()=>{
   const width=image.naturalWidth,height=image.naturalHeight;
   if(!width||!height)return finish(null);
   let whiteness=null,isolated=false,blank=null,presentationIssue=null,detailSignal=null;
   try{
    const canvas=document.createElement('canvas');
    canvas.width=48;canvas.height=48;
    const context=canvas.getContext('2d',{willReadFrequently:true});
    context.drawImage(image,0,0,48,48);
    const pixels=context.getImageData(0,0,48,48).data;
    let white=0,count=0,centerNonwhite=0,centerCount=0,visible=0,lo=255,hi=0;
    for(let y=0;y<48;y+=2)for(let x=0;x<48;x+=2){
     const i=(y*48+x)*4,r=pixels[i],g=pixels[i+1],b=pixels[i+2],a=pixels[i+3];
     if(a>=35){visible++;lo=Math.min(lo,r,g,b);hi=Math.max(hi,r,g,b);}
     const neutral=Math.max(r,g,b)-Math.min(r,g,b)<=19;
     const clean=(a<35)||(r>=237&&g>=237&&b>=237&&neutral);
     if(x<7||y<7||x>=41||y>=41){count++;if(clean)white++}
     if(x>=12&&x<36&&y>=12&&y<36){centerCount++;if(!clean)centerNonwhite++}
    }
    whiteness=count?white/count:0;blank=visible===0||(hi-lo<6&&whiteness>.95);
    isolated=whiteness>=.82 && centerNonwhite/Math.max(centerCount,1)>=.12;
    const scale=Math.min(1,256/Math.max(width,height));canvas.width=Math.max(1,Math.round(width*scale));canvas.height=Math.max(1,Math.round(height*scale));context.drawImage(image,0,0,canvas.width,canvas.height);const detailPixels=context.getImageData(0,0,canvas.width,canvas.height).data;presentationIssue=photoPresentationIssue(analyzePhotoBounds(detailPixels,canvas.width,canvas.height));detailSignal=imageDetailSignal(detailPixels,canvas.width,canvas.height);canvas.width=canvas.height=1;
   }catch{/* Cross-origin image cannot safely be inspected; do not guess white. */}
   finish({width,height,whiteness,whiteBackground:isolated,inspected:whiteness!==null,blank,presentationIssue,detailSignal});
  };
  image.onerror=()=>{
   // Some retailers disallow CORS, but still display images in an <img>.
   const fallback=new Image();fallback.referrerPolicy='no-referrer';
   fallback.onload=()=>finish({width:fallback.naturalWidth,height:fallback.naturalHeight,
      whiteness:null,whiteBackground:false,inspected:false});
   fallback.onerror=()=>finish(null);
   fallback.src=source;
  };
  // Image-proxy returns limited, unredirected bytes for trusted Facts hosts,
  // overcoming their cross-origin Canvas restrictions without arbitrary SSRF.
  image.src=factsImage(source)?
   '/api/image-proxy?url='+encodeURIComponent(source):source;
 });
 imageCache.set(source,task);void task.then(value=>{if(!value&&imageCache.get(source)===task)imageCache.delete(source)});
 if(imageCache.size>100)imageCache.delete(imageCache.keys().next().value);
 return task;
}
export function photoQualityScore(quality,source=''){
 if(!quality?.width||!quality?.height)return -100;
 const host=String(source||'').toLowerCase();
 let rank=quality.whiteBackground?150:quality.whiteness!==null&&quality.whiteness>=.67?55:0;
 if(host.includes('iloilo'))rank+=35;
 else if(host.includes('emmaflor'))rank+=30;
 else if(host.includes('merrymart'))rank+=25;
 else if(host.includes('selecta')||host.includes('manufacturer'))rank+=34;
 else if(host.includes('open food facts'))rank-=12;
 rank+=Math.min(50,Math.sqrt(quality.width*quality.height)/30);
 if(Math.min(quality.width,quality.height)<300)rank-=42;
 return rank;
}
// A previously stored Open Facts image is displayed only after objective white
// background and minimum resolution have been verified on the user's own device.
const prefix='jhb-presentable-facts-v68:';
const account=id=>/^[a-f\d-]{16,40}$/i.test(String(id||''))?String(id):'';
const read=id=>{
 try{
  const rows=JSON.parse(localStorage.getItem(prefix+account(id))||'{}');
  return rows&&typeof rows==='object'?rows:{};
 }catch{return {}}
};
export function approvedFactsImage(url,id){
 if(!factsImage(url)||!account(id))return false;
 const row=read(id)[url];
 return Boolean(row&&row.accepted===true&&Date.now()-row.at<30*86400000);
}
export async function auditFactsImage(url,id){
 if(!factsImage(url)||!account(id))return false;
 const data=read(id);
 if(data[url]&&Date.now()-data[url].at<30*86400000)return data[url].accepted===true;
 const quality=await assessProductImage(url);
 const accepted=Boolean(quality?.whiteBackground&&quality.width>=480&&quality.height>=320);
 data[url]={accepted,at:Date.now(),width:quality?.width||0,height:quality?.height||0};
 const keys=Object.keys(data);
 if(keys.length>120)delete data[keys[0]];
 try{localStorage.setItem(prefix+account(id),JSON.stringify(data))}catch{}
 return accepted;
}
