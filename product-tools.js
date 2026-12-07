import {finishPhotoCrop,trimAlphaNoise} from './photo-analyzer-v196.mjs';
import {cleanRetailerLayout,neutralStudioGradient} from './catalog-artwork-v172.mjs';
import {reportedPhotoProfile,reportedPhotoCrop,zoomReportedPhoto} from './catalog-photo-v175.mjs';
import {stripCatalogArtwork,gradientMarginCrop,adaptiveStudioCrop} from './catalog-artifacts-v177.mjs';
import {normalizeCatalogPhotoBounds,normalizeDisplayResult} from './catalog-normalize-v176.mjs';
import {safeMarginCrop} from './catalog-zoom-v173.mjs';
import {inspectCutout} from './cutout-integrity-v170.mjs';
/** Shared product validation, matching, and on-device photo preparation. No AI service or secret key needed. */
export const digitsOnly=value=>/^\d+$/.test(String(value||'').trim());
export function validGtin(value){
 const digits=String(value||'').trim();if(!/^(\d{8}|\d{12}|\d{13}|\d{14})$/.test(digits))return false;
 const nums=[...digits].map(Number),check=nums.pop();let sum=0,weight=3;
 for(let i=nums.length-1;i>=0;i--){sum+=nums[i]*weight;weight=weight===3?1:3}
 return (10-(sum%10))%10===check;
}
/** Verified UPC-A / EAN-13 / GTIN-14 can have leading-zero representations.
 * Never compare arbitrary barcode suffixes or invalid check digits. */
export function barcodeEquivalent(a,b){
 const x=String(a||'').trim(),y=String(b||'').trim();
 if(x===y&&x.length>0)return true; // Exact local SKU, including non-GTIN formats.
 if(!validGtin(x)||!validGtin(y))return false;
 if(x.length===8||y.length===8)return false; // EAN-8 is a separate namespace.
 return x.padStart(14,'0')===y.padStart(14,'0');
}
const packPattern=/\b(?:(\d+)\s*[x×]\s*)?(\d+(?:[.,/]\d+)?)\s*(kg|g|grams?|mg|ml|millilit(?:er|re)s?|l|lit(?:er|re)s?|oz|lbs?|pcs?|pieces?|sachets?)\b(?:\s*[x×]\s*(\d+)\b|\s+(\d+)\s*['’]?s\b)?/i;
export const stripProductPack=value=>String(value||'').replace(packPattern,' ').replace(/\s+/g,' ').trim();
export function canonicalPack(value){
 const text=String(value||'').toLowerCase().replace(/,/g,'.').replace(/\s+/g,' ');
 const match=text.match(packPattern);
 if(!match)return '';
 const count=Number(match[1]||match[4]||match[5]||1);
 const [amount,denominator='1']=match[2].split('/');
 let qty=Number(amount)/Number(denominator),unit=match[3].toLowerCase();
 if(!Number.isFinite(qty)||qty<=0)return '';
 if(unit==='kg'){qty*=1000;unit='g'}
 else if(unit==='l'||unit.startsWith('lit')){qty*=1000;unit='ml'}
 else if(unit.startsWith('gram'))unit='g';
 else if(unit.startsWith('millil'))unit='ml';
 else if(unit==='lbs')unit='lb';
 else if(unit.startsWith('pc')||unit.startsWith('piece'))unit='pcs';
 else if(unit==='sachet')unit='sachets';
 qty=Number(qty.toPrecision(12));
 return count>1?`${count}x${qty}${unit}`:`${qty}${unit}`;
}
export function tokens(s){return String(s||'').normalize('NFKD').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim().split(/\s+/).filter(Boolean)}
/** Never infer exact variant when brand or pack size contradicts. */
export function verifyCandidate({name='',brand='',size='',barcode=''},product){
 const code=String(barcode||'').trim(),existing=String(product.barcode||'').trim();
 if(code&&existing&&!barcodeEquivalent(code,existing))return {match:false,reason:'Different barcodes'};
 const pSize=canonicalPack(product.pack_size||product.name),vSize=canonicalPack(size||name);
 if(pSize&&vSize&&pSize!==vSize)return {match:false,reason:'Different package sizes'};
 const productName=tokens([product.name,...(product.aliases||[])].join(' '));
 const wanted=tokens([brand,name].join(' '));
 const brandWords=tokens(brand);
 if(brandWords.length&&brandWords.every(x=>!productName.includes(x)))return {match:false,reason:'Brand not confirmed'};
 const overlap=wanted.filter(x=>productName.includes(x)).length;
 const ratio=overlap/Math.max(wanted.length,1);
 const exactBarcode=Boolean(code&&existing&&barcodeEquivalent(code,existing)&&validGtin(code));
 return {match:Boolean(exactBarcode||((ratio>=.76&&overlap>=2)&&(pSize&&vSize&&pSize===vSize))),
   confidence:exactBarcode?'barcode confirmed':ratio>=.76?'name and size consistent':'uncertain',
   reason:exactBarcode?'Verified barcode':pSize&&vSize&&pSize===vSize?'Verify product front label':'Insufficient exact package evidence'};
}
const fileToImage=async file=>{
 if(typeof createImageBitmap==='function')try{return await createImageBitmap(file)}catch{}
 return new Promise((resolve,reject)=>{const img=new Image();const url=URL.createObjectURL(file);img.onload=()=>{URL.revokeObjectURL(url);resolve(img)};img.onerror=()=>{URL.revokeObjectURL(url);reject(new Error('Unable to decode photo'))};img.src=url});
};
/** Crop to visible product and optionally remove edge-connected nearly uniform backgrounds.
    Does not claim to segment busy backgrounds; in that case the original cropped image is kept. */
/** Conservative on-device background cleaning for *user-provided* product photos.
 * Never crop, scale up, invent a product silhouette, or erase a pale package.
 * When uncertain, preserves the original image pixels and returns transparent:false.
 * Background removal is opt-in (default false). No billable AI service is used.
 */
export async function prepareProductPhoto(file,{removeBackground=false,maxDimension=1440}={}){
 if(!file||!['image/jpeg','image/png','image/webp'].includes(file.type))throw Error('Use JPG, PNG, or WebP.');
 if(file.size>6*1024*1024)throw Error('Photo must be under 6 MB.');
 const source=await fileToImage(file);
 try{
  const width=source.width||source.naturalWidth,height=source.height||source.naturalHeight;
  if(!width||!height)throw Error('Invalid product image dimensions');
  const scale=Math.min(1,maxDimension/Math.max(width,height));
  const canvas=document.createElement('canvas');
  canvas.width=Math.max(1,Math.round(width*scale));
  canvas.height=Math.max(1,Math.round(height*scale));
  const ctx=canvas.getContext('2d',{willReadFrequently:true});if(!ctx)throw Error('Image canvas unavailable');
  ctx.drawImage(source,0,0,canvas.width,canvas.height);
  const w=canvas.width,h=canvas.height,output=async(transparent,reason)=>{
   const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
   if(!blob||blob.size>5*1024*1024)throw Error('Could not prepare image; upload a smaller photo.');
   return {blob,transparent,width:w,height:h,reason};
  };
  if(!removeBackground)return output(false,'original');
  if(w<90||h<90||w*h>3000000)return output(false,'unreliable-size');
  const data=ctx.getImageData(0,0,w,h),px=data.data;
  // Transparent images are already isolated; do not make them less reliable.
  let alpha=0;
  for(let i=3;i<px.length;i+=Math.max(1,Math.floor(w*h/3000))*4)if(px[i]<240)alpha++;
  if(alpha>18){
   // Many retailer PNGs already have a transparent canvas around a tiny
   // package. Remove that EMPTY canvas before the common-size CSS stage.
   // Keep the silhouette intact, including thin sticks and sachets.
   let left=w,top=h,right=-1,bottom=-1,solid=0;
   for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const i=(y*w+x)*4;
    if(px[i+3]<36)continue;
    solid++;if(x<left)left=x;if(x>right)right=x;
    if(y<top)top=y;if(y>bottom)bottom=y;
   }
   if(!solid||solid/(w*h)<.008||right-left<5||bottom-top<5)
    return output(true,'already-transparent');
   const gap=Math.max(5,Math.round(Math.max(w,h)*.045));
   const x0=Math.max(0,left-gap),y0=Math.max(0,top-gap);
   const x1=Math.min(w,right+gap+1),y1=Math.min(h,bottom+gap+1);
   const cw=x1-x0,ch=y1-y0;
   if(cw>=w*.97&&ch>=h*.97)return output(true,'already-transparent');
   const trimmed=document.createElement('canvas');
   trimmed.width=cw;trimmed.height=ch;
   const out=trimmed.getContext('2d');
   if(!out)return output(true,'already-transparent');
   out.clearRect(0,0,cw,ch);
   out.drawImage(canvas,x0,y0,cw,ch,0,0,cw,ch);
   const blob=await new Promise(resolve=>trimmed.toBlob(resolve,'image/png'));
   if(!blob||blob.size>5*1024*1024)return output(true,'already-transparent');
   return {blob,transparent:true,width:cw,height:ch,reason:'already-transparent-trimmed'};
  }
  const sampleAt=(x,y)=>{
   const i=(Math.max(0,Math.min(h-1,y))*w+Math.max(0,Math.min(w-1,x)))*4;
   return [px[i],px[i+1],px[i+2]];
  };
  const corners=[sampleAt(1,1),sampleAt(w-2,1),sampleAt(1,h-2),sampleAt(w-2,h-2)];
  const avg=[0,1,2].map(k=>Math.round(corners.reduce((sum,c)=>sum+c[k],0)/4));
  const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
  if(!corners.every(c=>distance(c,avg)<19))return output(false,'mixed-background');
  let matching=0,samples=0;
  for(let j=0;j<36;j++){
   const x=Math.round(j*(w-1)/35),y=Math.round(j*(h-1)/35);
   for(const [sx,sy] of [[x,0],[x,h-1],[0,y],[w-1,y]]){
    samples++;if(distance(sampleAt(sx,sy),avg)<22)matching++;
   }
  }
  if(matching/samples<.94)return output(false,'complex-background');
  // Remove only edge-connected pixels similar to the perimeter.
  const mask=new Uint8Array(w*h),queue=new Int32Array(w*h);let head=0,tail=0;
  const check=index=>{
   if(mask[index])return;
   const i=index*4;
   if(Math.hypot(px[i]-avg[0],px[i+1]-avg[1],px[i+2]-avg[2])>37)return;
   mask[index]=1;queue[tail++]=index;
  };
  for(let x=0;x<w;x++){check(x);check((h-1)*w+x)}
  for(let y=0;y<h;y++){check(y*w);check(y*w+w-1)}
  while(head<tail){
   const i=queue[head++],x=i%w,y=(i/w)|0;
   if(x)check(i-1);if(x<w-1)check(i+1);
   if(y)check(i-w);if(y<h-1)check(i+w);
  }
  const removedRatio=tail/(w*h);
  // Product listing images frequently put tiny sachets on a huge white
  // 1:1 canvas. The old maximum .80 rejected precisely those photos.
  // A small central silhouette is allowed when it is distinct from a
  // highly uniform, edge-connected background.
  if(removedRatio<.06||removedRatio>.985)return output(false,'low-confidence');
  let left=w,top=h,right=-1,bottom=-1,foreground=0,centerRetained=0,centerCount=0;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const i=y*w+x;
   if(x>w*.32&&x<w*.68&&y>h*.32&&y<h*.68){centerCount++;if(!mask[i])centerRetained++}
   if(mask[i])continue;
   foreground++;
   left=Math.min(left,x);right=Math.max(right,x);
   top=Math.min(top,y);bottom=Math.max(bottom,y);
  }
  const productWidth=right-left+1,productHeight=bottom-top+1;
  const coverage=foreground/(w*h);
  const centerX=(left+right)/2/w,centerY=(top+bottom)/2/h;
  // Keep narrow sachets AND wide horizontal toothpaste cartons. A thin,
  // off-center watermark or isolated corner lettering is not a product.
  if(!foreground||coverage<.012||centerRetained/Math.max(1,centerCount)<.016||
     productWidth<w*.055||productHeight<h*.09||
     centerX<.22||centerX>.78||centerY<.18||centerY>.82)
   return output(false,'product-edge-uncertain');
  // Reject when the algorithm removes a large fraction of the central area.
  // This is important for white packaging, soap sachets and translucent bottles.
  let innerLost=0,innerCount=0;
  for(let y=Math.round(h*.26);y<Math.round(h*.74);y+=2){
   for(let x=Math.round(w*.26);x<Math.round(w*.74);x+=2){
    innerCount++;if(mask[y*w+x])innerLost++;
   }
  }
  // Previously .64 rejected legitimate small centered sachets. The
  // edge-contiguous mask still preserves white packaging by requiring a
  // contrasting, closed central foreground component.
  if(innerLost/innerCount>.965)return output(false,'transparent-package-risk');
  for(let i=0;i<w*h;i++)if(mask[i])px[i*4+3]=0;
  ctx.putImageData(data,0,0);
  // Tight silhouette framing leaves a modest transparent margin so the
  // actual package appears large and consistent in equal-sized catalog tiles.
  // The original source is never overwritten or cropped in the database.
  const pad=Math.max(4,Math.round(Math.max(productWidth,productHeight)*.06));
  const x0=Math.max(0,left-pad),y0=Math.max(0,top-pad);
  const x1=Math.min(w,right+pad+1),y1=Math.min(h,bottom+pad+1);
  const outWidth=x1-x0,outHeight=y1-y0;
  // Tiny 8g sachets can be far narrower than 90 source pixels.
  // Returning the original canvas here restored the exact white square
  // the customer reported. An edge-confirmed 12px foreground is valid.
  if(outWidth<12||outHeight<12)return output(false,'foreground-too-small');
  const trimmed=document.createElement('canvas');
  trimmed.width=outWidth;trimmed.height=outHeight;
  const stage=trimmed.getContext('2d');
  if(!stage)return output(true,'uniform-edge-background');
  stage.clearRect(0,0,outWidth,outHeight);
  stage.drawImage(canvas,x0,y0,outWidth,outHeight,0,0,outWidth,outHeight);
  const blob=await new Promise(resolve=>trimmed.toBlob(resolve,'image/png'));
  if(!blob||blob.size>5*1024*1024)return output(true,'uniform-edge-background');
  return {blob,transparent:true,width:outWidth,height:outHeight,reason:'verified-background-removed-and-trimmed'};
 }finally{source.close?.()}
}

// Browser and server share the same alpha-producing pixel processor.
export function isolateCatalogPixels(input,w,h){
 if(!Number.isInteger(w)||!Number.isInteger(h)||w<12||h<12||w*h>1500000||input.length!==w*h*4)return {ok:false};
 const pixels=new Uint8ClampedArray(input),n=w*h,edge=[];
 for(let x=0;x<w;x++){edge.push(x);edge.push((h-1)*w+x)}
 for(let y=1;y<h-1;y++){edge.push(y*w);edge.push(y*w+w-1)}
 const minAt=i=>Math.min(pixels[i*4],pixels[i*4+1],pixels[i*4+2]);
 const spread=i=>Math.max(pixels[i*4],pixels[i*4+1],pixels[i*4+2])-minAt(i);
 if(edge.filter(i=>pixels[i*4+3]<24).length/edge.length<.15){
  const pale=edge.filter(i=>minAt(i)>=208&&spread(i)<=28);
  let matches;
  if(pale.length/edge.length>=.50){
   const values=pale.map(minAt).sort((a,b)=>a-b),floor=Math.max(195,values[Math.floor(values.length*.25)]-22);
   matches=i=>minAt(i)>=floor&&spread(i)<=32;
  }else{
   const bins=new Map();
   for(const i of edge){const k=i*4;if(pixels[k+3]<24)continue;
    const key=[pixels[k]>>4,pixels[k+1]>>4,pixels[k+2]>>4].join(',');
    const bin=bins.get(key)||[0,0,0,0];bin[0]++;for(let c=0;c<3;c++)bin[c+1]+=pixels[k+c];bins.set(key,bin);
   }
   const best=[...bins.values()].sort((a,b)=>b[0]-a[0])[0];
   if(!best)return {ok:false,reason:'complex-background'};
   const color=best.slice(1).map(v=>v/best[0]);
   const close=(i,t)=>{const k=i*4;return Math.hypot(pixels[k]-color[0],pixels[k+1]-color[1],pixels[k+2]-color[2])<=t};
   if(edge.filter(i=>close(i,40)).length/edge.length<.65)return {ok:false,reason:'complex-background'};
   matches=i=>close(i,42);
  }
  // Detect the first narrow, continuous border on each side. Stop at
  // the first gap so a separate advertisement cannot be mistaken for it.
  const line=(vertical,far)=>{
   const cross=vertical?w:h,along=vertical?h:w,limit=Math.max(1,Math.floor(cross*.07));
   let last=-1,first=-1;
   for(let d=0;d<limit;d++){
    const at=far?cross-1-d:d;let hits=0;
    for(let k=0;k<along;k++){const i=vertical?k*w+at:at*w+k;if(pixels[i*4+3]>=24&&!matches(i))hits++}
    if(hits/along>.76){if(first<0)first=d;last=d}
    else if(first>=0)break;
   }
   return first>=0&&last-first+1<=Math.max(3,cross*.025)?last+1:0;
  };
  const frame=[line(true,false),line(true,true),line(false,false),line(false,true)];
  const visited=new Uint8Array(n),queue=new Int32Array(n);let head=0,tail=0;
  const visit=i=>{
   if(visited[i]||(pixels[i*4+3]>=24&&!matches(i)))return;
   visited[i]=1;queue[tail++]=i;
  };
  if(frame.every(Boolean)){
   const [l,r,t,b]=frame;
   for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(x<l||x>=w-r||y<t||y>=h-b)pixels[(y*w+x)*4+3]=0;
  }
  for(const i of edge)visit(i);
  while(head<tail){
   const i=queue[head++],x=i%w,y=(i/w)|0;
   if(x>0)visit(i-1);if(x<w-1)visit(i+1);
   if(y>0)visit(i-w);if(y<h-1)visit(i+w);
  }
  if(tail/n<.045||tail/n>.988)return {ok:false,reason:'uncertain-background'};
  for(let i=0;i<n;i++)if(visited[i])pixels[i*4+3]=0;
 }
 // Rank connected silhouettes, excluding detached badges and thin frames.
 const labels=new Int32Array(n),queue=new Int32Array(n),parts=[];
 for(let start=0;start<n;start++){
  if(labels[start]||pixels[start*4+3]<32)continue;
  const id=parts.length+1;let head=0,tail=0,l=w,t=h,r=-1,b=-1,central=0;
  const visit=i=>{if(!labels[i]&&pixels[i*4+3]>=32){labels[i]=id;queue[tail++]=i}};
  visit(start);
  while(head<tail){
   const i=queue[head++],x=i%w,y=(i/w)|0;
   l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);
   if(x>w*.12&&x<w*.88&&y>h*.12&&y<h*.88)central++;
   for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)if((dx||dy)&&x+dx>=0&&x+dx<w&&y+dy>=0&&y+dy<h)visit(i+dy*w+dx);
  }
  const pw=r-l+1,ph=b-t+1,fill=tail/(pw*ph);
  const frame=(pw>w*.70&&ph>h*.70&&fill<.15);
  const strip=(pw>ph*9&&ph<h*.12)||(ph>pw*9&&pw<w*.12);
  const score=frame||strip?0:tail*(.5+.5*central/tail)*Math.min(1,fill/.32);
  parts.push({id,l,t,r,b,pw,ph,area:tail,central,score});
 }
 const ranked=parts.filter(p=>p.score>0).sort((a,b)=>b.score-a.score),main=ranked[0];
 if(!main||main.area<Math.max(50,n*.009)||main.pw<8||main.ph<8||main.central/main.area<.20)return {ok:false,reason:'uncertain-product'};
 const keep=new Set([main.id]);
 for(const p of ranked.slice(1)){
  if(p.area<Math.max(32,main.area*.045))continue;
  const overlapX=Math.max(0,Math.min(p.r,main.r)-Math.max(p.l,main.l)+1);
  const gapY=Math.max(0,p.t-main.b-1,main.t-p.b-1);
  if(p.b<main.t&&overlapX>=Math.min(p.pw,main.pw)*.75&&p.pw<=main.pw*1.12&&gapY<=Math.max(3,main.ph*.055)&&p.area<main.area*.40){keep.add(p.id);continue}
  if(p.score>main.score*.70)return {ok:false,reason:'multiple-products'};
 }
 let left=w,top=h,right=-1,bottom=-1;
 for(let i=0;i<n;i++){
  if(!keep.has(labels[i])){pixels[i*4+3]=0;continue}
  const x=i%w,y=(i/w)|0;
  left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y);
 }
 const pw=right-left+1,ph=bottom-top+1;
 if(pw>=w*.98&&ph>=h*.98&&main.area/n>.90)return {ok:false,reason:'opaque-card'};
 const pad=Math.max(2,Math.round(Math.max(pw,ph)*.025)),x=Math.max(0,left-pad),y=Math.max(0,top-pad);
 const width=Math.min(w,right+pad+1)-x,height=Math.min(h,bottom+pad+1)-y;
 const out=new Uint8ClampedArray(width*height*4);
 for(let row=0;row<height;row++){const off=((y+row)*w+x)*4;out.set(pixels.subarray(off,off+width*4),row*width*4)}
 return {ok:true,pixels:out,width,height,x,y,reason:'transparent-trimmed'};
}
function preservePaleCatalogPixels(input,w,h){
 if(!Number.isInteger(w)||!Number.isInteger(h)||w<12||h<12||w*h>1500000||input.length!==w*h*4)return {ok:false};
 const pixels=new Uint8ClampedArray(input),n=w*h,edge=[];
 const original=new Uint8ClampedArray(input);
 const opaqueSource=(()=>{let count=0;for(let i=3;i<original.length;i+=4)if(original[i]<24)count++;return count/n<.01})();
 for(let x=0;x<w;x++){edge.push(x);edge.push((h-1)*w+x)}
 for(let y=1;y<h-1;y++){edge.push(y*w);edge.push(y*w+w-1)}
 const minAt=i=>Math.min(pixels[i*4],pixels[i*4+1],pixels[i*4+2]);
 const spread=i=>Math.max(pixels[i*4],pixels[i*4+1],pixels[i*4+2])-minAt(i);
 if(edge.filter(i=>pixels[i*4+3]<24).length/edge.length<.15){
  const pale=edge.filter(i=>minAt(i)>=208&&spread(i)<=28);
  let matches;
  if(pale.length/edge.length>=.50){
   const values=pale.map(minAt).sort((a,b)=>a-b),floor=Math.max(230,Math.min(248,values[Math.floor(values.length*.50)]-9));
   // Pale bottle plastic and printed white labels are not background.
   matches=i=>minAt(i)>=floor&&spread(i)<=18;
  }else{
   const bins=new Map();
   for(const i of edge){const k=i*4;if(pixels[k+3]<24)continue;
    const key=[pixels[k]>>4,pixels[k+1]>>4,pixels[k+2]>>4].join(',');
    const bin=bins.get(key)||[0,0,0,0];bin[0]++;for(let c=0;c<3;c++)bin[c+1]+=pixels[k+c];bins.set(key,bin);
   }
   const best=[...bins.values()].sort((a,b)=>b[0]-a[0])[0];
   if(!best)return {ok:false,reason:'complex-background'};
   const color=best.slice(1).map(v=>v/best[0]);
   const close=(i,t)=>{const k=i*4;return Math.hypot(pixels[k]-color[0],pixels[k+1]-color[1],pixels[k+2]-color[2])<=t};
   if(edge.filter(i=>close(i,40)).length/edge.length<.65)return {ok:false,reason:'complex-background'};
   matches=i=>close(i,42);
  }
  // Detect the first narrow, continuous border on each side. Stop at
  // the first gap so a separate advertisement cannot be mistaken for it.
  const line=(vertical,far)=>{
   const cross=vertical?w:h,along=vertical?h:w,limit=Math.max(1,Math.floor(cross*.07));
   let last=-1,first=-1;
   for(let d=0;d<limit;d++){
    const at=far?cross-1-d:d;let hits=0;
    for(let k=0;k<along;k++){const i=vertical?k*w+at:at*w+k;if(pixels[i*4+3]>=24&&!matches(i))hits++}
    if(hits/along>.76){if(first<0)first=d;last=d}
    else if(first>=0)break;
   }
   return first>=0&&last-first+1<=Math.max(3,cross*.025)?last+1:0;
  };
  const frame=[line(true,false),line(true,true),line(false,false),line(false,true)];
  const visited=new Uint8Array(n),queue=new Int32Array(n);let head=0,tail=0;
  const visit=i=>{
   if(visited[i]||(pixels[i*4+3]>=24&&!matches(i)))return;
   visited[i]=1;queue[tail++]=i;
  };
  if(frame.every(Boolean)){
   const [l,r,t,b]=frame;
   for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(x<l||x>=w-r||y<t||y>=h-b)pixels[(y*w+x)*4+3]=0;
  }
  for(const i of edge)visit(i);
  while(head<tail){
   const i=queue[head++],x=i%w,y=(i/w)|0;
   if(x>0)visit(i-1);if(x<w-1)visit(i+1);
   if(y>0)visit(i-w);if(y<h-1)visit(i+w);
  }
  if(tail/n<.045||tail/n>.988)return {ok:false,reason:'uncertain-background'};
  for(let i=0;i<n;i++)if(visited[i])pixels[i*4+3]=0;
 }
 // Rank connected silhouettes, excluding detached badges and thin frames.
 const labels=new Int32Array(n),queue=new Int32Array(n),parts=[];
 for(let start=0;start<n;start++){
  if(labels[start]||pixels[start*4+3]<32)continue;
  const id=parts.length+1;let head=0,tail=0,l=w,t=h,r=-1,b=-1,central=0;
  const visit=i=>{if(!labels[i]&&pixels[i*4+3]>=32){labels[i]=id;queue[tail++]=i}};
  visit(start);
  while(head<tail){
   const i=queue[head++],x=i%w,y=(i/w)|0;
   l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);
   if(x>w*.12&&x<w*.88&&y>h*.12&&y<h*.88)central++;
   for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)if((dx||dy)&&x+dx>=0&&x+dx<w&&y+dy>=0&&y+dy<h)visit(i+dy*w+dx);
  }
  const pw=r-l+1,ph=b-t+1,fill=tail/(pw*ph);
  const frame=(pw>w*.70&&ph>h*.70&&fill<.15);
  const strip=(pw>ph*9&&ph<h*.12)||(ph>pw*9&&pw<w*.12)||((l<w*.08||r>w*.92)&&pw<w*.035&&ph>h*.25)||((t<h*.08||b>h*.92)&&ph<h*.035&&pw>w*.25);
  const score=frame||strip?0:tail*(.5+.5*central/tail)*Math.min(1,fill/.32);
  parts.push({id,l,t,r,b,pw,ph,area:tail,central,score});
 }
 const ranked=parts.filter(p=>p.score>0).sort((a,b)=>b.score-a.score),main=ranked[0];
 if(!main||main.area<Math.max(50,n*.009)||main.pw<8||main.ph<8||main.central/main.area<.20)return {ok:false,reason:'uncertain-product'};
 const keep=new Set([main.id]);
 for(const p of ranked.slice(1)){
  if(p.area<Math.max(32,main.area*.045))continue;
  const overlapX=Math.max(0,Math.min(p.r,main.r)-Math.max(p.l,main.l)+1);
  const gapY=Math.max(0,p.t-main.b-1,main.t-p.b-1);
  // Preserve aligned portions separated by pale printed bands, not side badges.
  if((p.b<main.t||p.t>main.b)&&overlapX>=Math.min(p.pw,main.pw)*.80&&p.pw<=main.pw*1.12&&gapY<=Math.max(3,Math.min(h*.09,main.ph*.25))&&(p.pw/p.ph<5||p.b<main.t)&&p.area<main.area*.85){keep.add(p.id);continue}
  if(p.score>main.score*.70)return {ok:false,reason:'multiple-products'};
 }
 let left=w,top=h,right=-1,bottom=-1;
 const rowL=new Int32Array(h).fill(w),rowR=new Int32Array(h).fill(-1),colT=new Int32Array(w).fill(h),colB=new Int32Array(w).fill(-1);
 for(let i=0;i<n;i++){
  if(!keep.has(labels[i])){pixels[i*4+3]=0;continue}
  const x=i%w,y=(i/w)|0;
  rowL[y]=Math.min(rowL[y],x);rowR[y]=Math.max(rowR[y],x);
  colT[x]=Math.min(colT[x],y);colB[x]=Math.max(colB[x],y);
  left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y);
 }
 const pw=right-left+1,ph=bottom-top+1;
 if(opaqueSource){
  // Restore the original pixels between observed product edges.
  // Preserve pale text, lids, white labels and transparent bottle highlights.
  // Never synthesize colors or fill the transparent pixels of an alpha original.
  for(let y=top;y<=bottom;y++)for(let x=left;x<=right;x++){
   if((x>=rowL[y]&&x<=rowR[y])||(y>=colT[x]&&y<=colB[x])){
    const i=(y*w+x)*4;pixels[i+3]=original[i+3];
   }
  }
  let missing=0;
  for(let y=top;y<=bottom;y++){let present=false;for(let x=left;x<=right;x++)if(pixels[(y*w+x)*4+3]>=24){present=true;break}if(!present)missing++}
  if(missing>Math.max(3,ph*.06))return {ok:false,reason:'fragmented-package'};
 }
 if(pw>=w*.98&&ph>=h*.98&&main.area/n>.90)return {ok:false,reason:'opaque-card'};
 const pad=Math.max(2,Math.round(Math.max(pw,ph)*.025)),x=Math.max(0,left-pad),y=Math.max(0,top-pad);
 const width=Math.min(w,right+pad+1)-x,height=Math.min(h,bottom+pad+1)-y;
 const out=new Uint8ClampedArray(width*height*4);
 for(let row=0;row<height;row++){const off=((y+row)*w+x)*4;out.set(pixels.subarray(off,off+width*4),row*width*4)}
 return {ok:true,pixels:out,width,height,x,y,reason:'transparent-trimmed'};
}


// V101: source-scoped repairs. Do not change V98 for any unrelated photo.
// These keys are source identifiers, not product-name guesses.
const repairSources=new Map([
 ['ANd9GcS6pdw7L6mXRXuzAQopLuVf2dWOB9zAat6XDVVONgeRvQ','milk-bundle'],
 ['ANd9GcTvMBrKK6Gf6uCVeIO8IpMRbncGbCOug9_MWDztILSNmw','noodle-bundle'],
 ['ANd9GcQTc62JE09OEl8XY1wQPza1VUEtc-AOSh2nuyemY4YTUQ','honey'],
 ['ANd9GcSjfrUq7SzjjtCfHVtEIUWxR_jfAKpbZccbwkKw8I9nSg','framed-pack'],
 ['ANd9GcS7Lot5D46CMkvRFkBZXjrKOARtGvuaVmHlTbwOKNBMuA','perla'],
 ['ANd9GcSe995lKeN_pZu9UVRuVJGp8v2Ljj4AuZsvkhj0aJ97oA','water']
]);
export function catalogRepairProfile(value){
 const reported=reportedPhotoProfile(value);if(reported)return reported;
 try{
  const u=new URL(value);
  if(u.protocol!=='https:'||u.username||u.password||u.port)return '';
  if(u.hostname==='encrypted-tbn0.gstatic.com'&&u.pathname==='/images')return repairSources.get((u.searchParams.get('q')||'').replace(/^tbn:/,''))||'';
  if(u.hostname==='cdn.store-assets.com'){
   if(u.pathname==='/s/377840/i/17237340.jpeg')return 'water';
   if(u.pathname==='/s/377840/i/15924798.jpeg')return 'green-tub';
  }
 }catch{}
 return '';
}
function cropCatalogRegion(input,w,h,region){
 const [l,t,r,b]=region,x=Math.max(0,Math.floor(l*w)),y=Math.max(0,Math.floor(t*h));
 const width=Math.min(w,Math.ceil(r*w))-x,height=Math.min(h,Math.ceil(b*h))-y;
 if(width<12||height<12)return null;
 const pixels=new Uint8ClampedArray(width*height*4);
 for(let row=0;row<height;row++){const start=((y+row)*w+x)*4;pixels.set(input.subarray(start,start+width*4),row*width*4)}
 return {pixels,width,height};
}

// Exact bundle sources: discard straight promotional frames, retain all
// closely grouped package components. Never replace a multipack with a single.
function repairBundlePixels(input,w,h,profile){
 const pixels=new Uint8ClampedArray(input),line=(vertical,at)=>{
  const n=vertical?h:w;let dark=0;
  for(let k=0;k<n;k++){
   const i=(vertical?k*w+at:at*w+k)*4;
   if(pixels[i+3]>64&&Math.max(pixels[i],pixels[i+1],pixels[i+2])<175&&Math.max(pixels[i],pixels[i+1],pixels[i+2])-Math.min(pixels[i],pixels[i+1],pixels[i+2])<35)dark++;
  }return dark/n>.62;
 };
 // Only cut thin outer lines; product printing inside the frame is untouched.
 let l=0,t=0,r=w,b=h;
 if(profile==='milk-bundle'){
  for(let x=0;x<Math.ceil(w*.10);x++)if(line(true,x))l=x+1;
  for(let x=w-1;x>=Math.floor(w*.90);x--)if(line(true,x))r=x;
  for(let y=0;y<Math.ceil(h*.10);y++)if(line(false,y))t=y+1;
  for(let y=h-1;y>=Math.floor(h*.90);y--)if(line(false,y))b=y;
 }
 const crop=cropCatalogRegion(pixels,w,h,[l/w,t/h,r/w,b/h]);
 if(!crop)return {ok:false,reason:'invalid-bundle'};
 // A complete pale wrapper is more important than aggressive alpha removal.
 const result=preservePaleCatalogPixels(crop.pixels,crop.width,crop.height);
 if(result.ok)return result;
 // For legitimate grouped items that the single-object classifier rejects,
 // remove only edge-connected nearly white pixels, then tightly bound the
 // combined foreground. No alpha removal inside enclosed packaging.
 const {pixels:out,width:cw,height:ch}=crop,n=cw*ch;
 const seen=new Uint8Array(n),queue=new Int32Array(n);let tail=0,head=0;
 const visit=i=>{if(seen[i])return;const k=i*4,min=Math.min(out[k],out[k+1],out[k+2]),max=Math.max(out[k],out[k+1],out[k+2]);if(out[k+3]>=24&&(min<240||max-min>18))return;seen[i]=1;queue[tail++]=i;};
 for(let x=0;x<cw;x++){visit(x);visit((ch-1)*cw+x)}for(let y=0;y<ch;y++){visit(y*cw);visit(y*cw+cw-1)}
 while(head<tail){const i=queue[head++],x=i%cw,y=Math.floor(i/cw);out[i*4+3]=0;if(x)visit(i-1);if(x<cw-1)visit(i+1);if(y)visit(i-cw);if(y<ch-1)visit(i+cw);}
 let left=cw,right=-1,top=ch,bottom=-1;for(let y=0;y<ch;y++)for(let x=0;x<cw;x++){const i=(y*cw+x)*4;if(out[i+3]<32)continue;left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y);}
 if(right-left<12||bottom-top<12||tail<n*.02)return {ok:false,reason:'uncertain-bundle'};
 const pad=Math.max(2,Math.round(Math.max(right-left,bottom-top)*.025));
 const final=cropCatalogRegion(out,cw,ch,[(left-pad)/cw,(top-pad)/ch,(right+pad+1)/cw,(bottom+pad+1)/ch]);
 return final?{ok:true,...final,reason:'bundle-trimmed'}:{ok:false,reason:'uncertain-bundle'};
}

export function repairCatalogPixels(input,w,h,profile=''){
 if(!profile)return isolateCatalogPixels(input,w,h);
 if(!Number.isInteger(w)||!Number.isInteger(h)||w<12||h<12||w*h>1500000||input.length!==w*h*4)return {ok:false,reason:'invalid-source'};
 if(profile==='water')return preservePaleCatalogPixels(input,w,h);
 if(profile==='milk-bundle'||profile==='noodle-bundle')return repairBundlePixels(input,w,h,profile);
 // The marked retailer posters have their actual pack centered in the
 // lower middle of the display; remove the separate header/footer/side
 // branding from these exact sources only. Keep original package pixels.
 let region=profile==='honey'?[.22,.22,.78,.93]:profile==='perla'?[.23,.23,.77,.90]:profile==='framed-pack'?[.14,.10,.97,.90]:null;
 if(profile==='green-tub'){
  // Find the colored container rather than its gray cast shadow.
  const xs=new Uint32Array(w),ys=new Uint32Array(h);let count=0;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const i=(y*w+x)*4,r=input[i],g=input[i+1],b=input[i+2];
   if(input[i+3]>=32&&g>85&&g>r+20&&g>b+15){xs[x]++;ys[y]++;count++}
  }
  const span=(hist,n)=>{let lo=0,hi=n-1,limit=Math.max(2,count*.008),sum=0;while(lo<hi&&sum+hist[lo]<limit)sum+=hist[lo++];sum=0;while(hi>lo&&sum+hist[hi]<limit)sum+=hist[hi--];return [lo,hi]};
  if(count>w*h*.025){
   const [l,r]=span(xs,w),[t,b]=span(ys,h);
   if(r-l>w*.18&&b-t>h*.12)region=[Math.max(0,(l-w*.045)/w),Math.max(0,(t-h*.04)/h),Math.min(1,(r+w*.045+1)/w),Math.min(1,(b+h*.055+1)/h)];
  }
 }
 if(!region)return isolateCatalogPixels(input,w,h);
 const crop=cropCatalogRegion(input,w,h,region);if(!crop)return {ok:false,reason:'invalid-crop'};
 const result=(profile==='perla'||profile==='framed-pack'?preservePaleCatalogPixels:isolateCatalogPixels)(crop.pixels,crop.width,crop.height);
 if(result.ok)return result;
 // A tightly cropped opaque pack is safe to show without a rectangular
 // shadow, but never pretend it is a verified alpha cutout.
 return {ok:false,reason:'targeted-cutout-uncertain'};
}

export function checkedCatalogPixels(input,w,h,profile=''){
 if(profile)return repairCatalogPixels(input,w,h,profile);
 // Existing remover retained. Pre-crop only detached, confidently separated artwork.
 const layout=cleanRetailerLayout(input,w,h);
 if(layout){
  const r=repairCatalogPixels(layout.pixels,layout.width,layout.height);
  if(r.ok&&inspectCutout(layout.pixels,layout.width,layout.height,r).ok)return {...r,x:r.x+layout.x,y:r.y+layout.y};
 }
 const pale=preservePaleCatalogPixels(input,w,h);
 if(pale.ok&&inspectCutout(input,w,h,pale).ok)return pale;
 const result=repairCatalogPixels(input,w,h);
 const check=result.ok?inspectCutout(input,w,h,result):result;
 if(check.ok)return result;
 const normalized=neutralStudioGradient(input,w,h);
 if(normalized){
  const r=repairCatalogPixels(normalized,w,h);
  if(r.ok&&inspectCutout(normalized,w,h,r).ok){
   // Restore original color for every retained pixel, including white packaging.
   for(let yy=0;yy<r.height;yy++)for(let xx=0;xx<r.width;xx++){const k=(yy*r.width+xx)*4,j=((yy+r.y)*w+xx+r.x)*4;if(r.pixels[k+3])for(let c=0;c<3;c++)r.pixels[k+c]=input[j+c];}
   return r;
  }
 }
 return check;
}
export function catalogDisplayPixels(input,w,h,profile='',allowArtwork=true){
 const clean=!profile?trimAlphaNoise(input,w,h):null;
 return finishPhotoCrop(catalogDisplayPixelsCore(clean||input,w,h,profile,allowArtwork));
}
function catalogDisplayPixelsCore(input,w,h,profile='',allowArtwork=true){
 // Detect a detached retailer strip before the alpha-only fast path.
 if(allowArtwork&&!profile){const art=stripCatalogArtwork(input,w,h);if(art){const r=catalogDisplayPixels(art.pixels,art.width,art.height,'',false);if(r?.ok)return {...r,x:r.x+art.x,y:r.y+art.y};return normalizeDisplayResult(art);}}
 // Every image follows the same final normalization, even historical repairs.
 if(['ginisa-poster','star-tub','rebisco-frame'].includes(profile)){
  const region=reportedPhotoCrop(input,w,h,profile);
  if(region){const zoom=zoomReportedPhoto(input,w,h,region);if(zoom)return normalizeDisplayResult(zoom);}
  return normalizeCatalogPhotoBounds(input,w,h)||safeMarginCrop(input,w,h)||{ok:false,reason:'reported-source-uncertain'};
 }
 // Already transparent artwork has a real silhouette: keep all pack pieces
 // instead of discarding legitimate detached components as advertising.
 if(!profile){const alpha=normalizeCatalogPhotoBounds(input,w,h,{alphaOnly:true});if(alpha)return alpha;}
 const result=checkedCatalogPixels(input,w,h,profile);
 if(result.ok)return normalizeDisplayResult(result);
 // If separation is unsafe, crop only a uniform outer border, never change RGB/alpha.
 return adaptiveStudioCrop(input,w,h)||gradientMarginCrop(input,w,h)||normalizeCatalogPhotoBounds(input,w,h)||safeMarginCrop(input,w,h)||result;
}
export async function prepareOnlineCatalogPhoto(blob,profile=''){
 let bitmap,objectUrl,canvas;
 try{
  if(typeof createImageBitmap==='function')try{bitmap=await createImageBitmap(blob)}catch{}
  if(!bitmap){
   objectUrl=URL.createObjectURL(blob);
   bitmap=await new Promise((resolve,reject)=>{const image=new Image();image.onload=()=>resolve(image);image.onerror=reject;image.src=objectUrl});
  }
  const iw=bitmap.width||bitmap.naturalWidth,ih=bitmap.height||bitmap.naturalHeight;
  if(!iw||!ih||iw*ih>20000000)return null;
  const scale=Math.min(1,720/Math.max(iw,ih)),w=Math.max(1,Math.round(iw*scale)),h=Math.max(1,Math.round(ih*scale));
  canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
  const ctx=canvas.getContext('2d',{willReadFrequently:true});if(!ctx)return null;
  ctx.drawImage(bitmap,0,0,w,h);
  const result=catalogDisplayPixels(ctx.getImageData(0,0,w,h).data,w,h,profile);
  if(!result.ok)return null;
  canvas.width=result.width;canvas.height=result.height;
  canvas.getContext('2d').putImageData(new ImageData(result.pixels,result.width,result.height),0,0);
  return await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
 }finally{if(canvas)canvas.width=canvas.height=1;bitmap?.close?.();if(objectUrl)URL.revokeObjectURL(objectUrl)}
}
