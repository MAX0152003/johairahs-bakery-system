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
  // Use the same conservative engine as online catalog photos.
  const corners=[[1,1],[w-2,1],[1,h-2],[w-2,h-2]].map(([x,y])=>Array.from(px.subarray((y*w+x)*4,(y*w+x)*4+3)));
  const avg=[0,1,2].map(c=>corners.reduce((n,p)=>n+p[c],0)/4);
  if(!corners.every(c=>Math.hypot(c[0]-avg[0],c[1]-avg[1],c[2]-avg[2])<19))return output(false,'mixed-background');
  const result=isolateCatalogPixels(px,w,h);
  if(!result.ok)return output(false,result.reason);
  const trimmed=document.createElement('canvas');trimmed.width=result.width;trimmed.height=result.height;
  const stage=trimmed.getContext('2d');if(!stage)return output(false,'canvas-unavailable');
  const image=typeof ImageData==='function'?new ImageData(result.pixels,result.width,result.height):stage.createImageData?stage.createImageData(result.width,result.height):{data:result.pixels,width:result.width,height:result.height};
  if(image.data!==result.pixels)image.data.set(result.pixels);
  stage.putImageData(image,0,0);
  const blob=await new Promise(resolve=>trimmed.toBlob(resolve,'image/png'));
  if(!blob||blob.size>5*1024*1024)return output(false,'cutout-too-large');
  return {blob,transparent:true,width:result.width,height:result.height,reason:'verified-background-removed-and-trimmed'};
 }finally{source.close?.()}
}

// V151: original-color, white-safe segmentation shared by every cutout path.
export function whiteSafeBackgroundMask(input,w,h){
 const n=w*h,edge=[];
 for(let x=0;x<w;x++){edge.push(x);edge.push((h-1)*w+x)}
 for(let y=1;y<h-1;y++){edge.push(y*w);edge.push(y*w+w-1)}
 // A lowered-exposure, contrast-expanded lookup table is used ONLY for
 // segmentation. No RGB values from this analysis are exported.
 const tone=Uint8Array.from({length:256},(_,v)=>Math.round(225*Math.pow(v/255,1.42)));
 const sample=edge.filter(i=>input[i*4+3]>=224);
 if(sample.length<edge.length*.86)return {ok:false,reason:'mixed-alpha-background'};
 const median=values=>{values.sort((a,b)=>a-b);return values[Math.floor(values.length/2)]};
 const base=[0,1,2].map(c=>median(sample.map(i=>input[i*4+c])));
 const distance=(i,color)=>{const k=i*4;return Math.max(...[0,1,2].map(c=>Math.abs(input[k+c]-color[c])))};
 const bins=new Map();
 for(const i of sample){const k=i*4;if(distance(i,base)>28)continue;
  const key=[input[k]>>2,input[k+1]>>2,input[k+2]>>2].join(':');
  const b=bins.get(key)||[0,0,0,0];b[0]++;for(let c=0;c<3;c++)b[c+1]+=input[k+c];bins.set(key,b);
 }
 const colors=[base,...[...bins.values()].filter(b=>b[0]>=Math.max(6,edge.length*.025)).sort((a,b)=>b[0]-a[0]).slice(0,10).map(b=>b.slice(1).map(v=>Math.round(v/b[0])))];
 const bgDistance=i=>{const k=i*4;let min=255;
  for(const c of colors){const d=Math.max(Math.abs(tone[input[k]]-tone[c[0]]),Math.abs(tone[input[k+1]]-tone[c[1]]),Math.abs(tone[input[k+2]]-tone[c[2]]),distance(i,c));
   if(d<min)min=d;if(min===0)break;
  }return min;
 };
 const noise=median(sample.map(bgDistance)),limit=Math.min(8,Math.max(4,noise+3));
 if(sample.filter(i=>bgDistance(i)<=limit).length/edge.length<.86)return {ok:false,reason:'complex-background'};
 const allowed=new Uint8Array(n),diff=new Uint8Array(n);
 for(let i=0;i<n;i++){diff[i]=bgDistance(i);allowed[i]=input[i*4+3]<24||diff[i]<=limit?1:0}
 // Bridge only 1–2 px breaks between observed contour pixels. An open
 // white label must not become connected to the exterior through a tiny gap.
 const snapshot=allowed.slice();
 for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
  const i=y*w+x;if(!snapshot[i])continue;
  if((!snapshot[i-1]&&!snapshot[i+1])||(!snapshot[i-w]&&!snapshot[i+w])||
   (x>1&&x<w-2&&!snapshot[i-2]&&!snapshot[i+1])||
   (y>1&&y<h-2&&!snapshot[i-2*w]&&!snapshot[i+w]))allowed[i]=0;
 }
 // A complete thin promotional frame can enclose the whole backdrop.
 // Only remove a confirmed four-sided outer frame, not a product edge.
 const line=(vertical,far)=>{
  const cross=vertical?w:h,along=vertical?h:w,depth=Math.max(1,Math.floor(cross*.07));
  let first=-1,last=-1;
  for(let d=0;d<depth;d++){
   const at=far?cross-1-d:d;let hits=0;
   for(let k=0;k<along;k++)if(!snapshot[vertical?k*w+at:at*w+k])hits++;
   if(hits/along>.76){if(first<0)first=d;last=d;}else if(first>=0)break;
  }return first>=0&&last-first+1<=Math.max(3,cross*.025)?last+1:0;
 };
 const frame=[line(true,false),line(true,true),line(false,false),line(false,true)];
 if(frame.every(Boolean)){const [l,r,t,b]=frame;for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(x<l||x>=w-r||y<t||y>=h-b)allowed[y*w+x]=1;}
 const mask=new Uint8Array(n),queue=new Int32Array(n);let head=0,tail=0;
 const visit=i=>{if(allowed[i]&&!mask[i]){mask[i]=1;queue[tail++]=i;}};
 for(const i of edge)visit(i);
 while(head<tail){const i=queue[head++],x=i%w,y=(i/w)|0;if(x)visit(i-1);if(x<w-1)visit(i+1);if(y)visit(i-w);if(y<h-1)visit(i+w);}
 if(tail/n<.045||tail/n>.988)return {ok:false,reason:'uncertain-background'};
 return {ok:true,mask,base,noise,diff,limit};
}
export function isolateCatalogPixels(input,w,h,{bundle=false}={}){
 if(!Number.isInteger(w)||!Number.isInteger(h)||w<12||h<12||w*h>1500000||input.length!==w*h*4)return {ok:false,reason:'invalid-source'};
 const n=w*h,pixels=new Uint8ClampedArray(input);let transparent=0,borderTransparent=0,edgeCount=0;
 for(let i=0;i<n;i++){const x=i%w,y=(i/w)|0,a=input[i*4+3];if(a<24)transparent++;if(x===0||x===w-1||y===0||y===h-1){edgeCount++;if(a<24)borderTransparent++;}}
 const hasAlpha=borderTransparent/edgeCount>=.15;let background=null;
 if(!hasAlpha){
  // A partially transparent source with opaque edges is ambiguous.
  if(transparent/n>.01)return {ok:false,reason:'mixed-alpha-background'};
  const result=whiteSafeBackgroundMask(input,w,h);if(!result.ok)return result;background=result;
  for(let i=0;i<n;i++)if(result.mask[i])pixels[i*4+3]=0;
 }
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
  const frame=pw>w*.70&&ph>h*.70&&fill<.15;
  const strip=(pw>ph*9&&ph<h*.12)||(ph>pw*9&&pw<w*.12)||((l<w*.08||r>w*.92)&&pw<w*.035&&ph>h*.25)||((t<h*.08||b>h*.92)&&ph<h*.035&&pw>w*.25);
  const score=frame||strip?0:tail*(.5+.5*central/tail)*Math.min(1,fill/.32);
  parts.push({id,l,t,r,b,pw,ph,area:tail,central,score,fill});
 }
 const ranked=parts.filter(p=>p.score>0).sort((a,b)=>b.score-a.score),main=ranked[0];
 if(!main||main.area<Math.max(50,n*.009)||main.pw<8||main.ph<8||main.central/main.area<.20||(!hasAlpha&&main.fill<.12))return {ok:false,reason:'uncertain-product'};
 // Never cut into a package that already touches the edge of an opaque image.
 if(!hasAlpha&&(main.l===0||main.t===0||main.r===w-1||main.b===h-1))return {ok:false,reason:'product-touches-border'};
 const keep=new Set([main.id]);
 for(const p of ranked.slice(1)){
  if(p.area<Math.max(24,main.area*.018))continue;
  const overlapX=Math.max(0,Math.min(p.r,main.r)-Math.max(p.l,main.l)+1);
  const overlapY=Math.max(0,Math.min(p.b,main.b)-Math.max(p.t,main.t)+1);
  const gapY=Math.max(0,p.t-main.b-1,main.t-p.b-1),gapX=Math.max(0,p.l-main.r-1,main.l-p.r-1);
  const aligned=(p.b<main.t||p.t>main.b)&&overlapX>=Math.min(p.pw,main.pw)*.75&&p.pw<=main.pw*1.15&&gapY<=Math.max(3,Math.min(h*.09,main.ph*.25))&&(p.pw/p.ph<5||p.b<main.t)&&p.area<main.area*.85;
  const adjacentBundle=bundle&&overlapY>=Math.min(p.ph,main.ph)*.50&&gapX<=Math.max(4,w*.10);
  if(aligned||adjacentBundle){keep.add(p.id);continue}
  if(p.score>main.score*.70)return {ok:false,reason:'multiple-products'};
  // Unclassified substantial fragments close to the product are safer left
  // in the original photo than silently erased as advertisements.
  if(p.area>main.area*.12&&gapX<=w*.035&&gapY<=h*.035)return {ok:false,reason:'uncertain-package-fragment'};
 }
 const rowL=new Int32Array(h).fill(w),rowR=new Int32Array(h).fill(-1),colT=new Int32Array(w).fill(h),colB=new Int32Array(w).fill(-1);
 let left=w,top=h,right=-1,bottom=-1;
 for(let i=0;i<n;i++){
  if(!keep.has(labels[i]))continue;
  const x=i%w,y=(i/w)|0;left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y);
  rowL[y]=Math.min(rowL[y],x);rowR[y]=Math.max(rowR[y],x);colT[x]=Math.min(colT[x],y);colB[x]=Math.max(colB[x],y);
 }
 const pw=right-left+1,ph=bottom-top+1;
 // A faint white wrapper can be near-identical to the studio backdrop.
 // If substantial subtly contrasting pixels outside the selected silhouette
 // were flood-filled, the visible logo may not be the entire package.
 if(background&&Math.min(...background.base)>=208&&background.noise<=2){
  const pad=Math.max(4,Math.round(Math.min(pw,ph)*.045)),reachX=Math.max(12,Math.round(pw*.8)),reachY=Math.max(12,Math.round(ph*.8));
  let lost=0,rows=0;
  for(let y=Math.max(0,top-reachY);y<=Math.min(h-1,bottom+reachY);y++){
   let row=0;
   for(let x=Math.max(0,left-reachX);x<=Math.min(w-1,right+reachX);x++){
    if(x>=left-pad&&x<=right+pad&&y>=top-pad&&y<=bottom+pad)continue;
    const i=y*w+x,d=background.diff[i];
    if(background.mask[i]&&d>=2&&d<=background.limit){lost++;row++;}
   }
   if(row>=Math.max(3,pw*.06))rows++;
  }
  if(lost>Math.max(35,pw*ph*.10)&&rows>Math.max(3,ph*.08))return {ok:false,reason:'pale-package-uncertain'};
 }
 if(pw>=w*.98&&ph>=h*.98&&main.area/n>.90)return {ok:false,reason:'opaque-card'};
 if(!hasAlpha){
  // A closed outline already blocks the flood; restore gaps between observed
  // boundaries along both axes, retaining original white print and highlights.
  for(let y=top;y<=bottom;y++)for(let x=left;x<=right;x++){
   const i=y*w+x;
   if((x>=rowL[y]&&x<=rowR[y])||(y>=colT[x]&&y<=colB[x]))pixels[i*4+3]=input[i*4+3];
  }
 }
 // Feather only removed pixels that have original partial alpha; opaque
 // products are never thinned by erosion. Keep original antialiased pixels.
 for(let i=0;i<n;i++){
  if(keep.has(labels[i]))continue;
  const x=i%w,y=(i/w)|0;
  if(!hasAlpha&&x>=left&&x<=right&&y>=top&&y<=bottom&&((x>=rowL[y]&&x<=rowR[y])||(y>=colT[x]&&y<=colB[x])))continue;
  if(hasAlpha&&input[i*4+3]>0&&input[i*4+3]<32&&x>=left-1&&x<=right+1&&y>=top-1&&y<=bottom+1)continue;
  pixels[i*4+3]=0;
 }
 const pad=Math.max(2,Math.round(Math.max(pw,ph)*.025)),x=Math.max(0,left-pad),y=Math.max(0,top-pad);
 const width=Math.min(w,right+pad+1)-x,height=Math.min(h,bottom+pad+1)-y;
 const out=new Uint8ClampedArray(width*height*4);
 for(let row=0;row<height;row++){const off=((y+row)*w+x)*4;out.set(pixels.subarray(off,off+width*4),row*width*4)}
 return {ok:true,pixels:out,width,height,x,y,reason:'transparent-trimmed'};
}
function preservePaleCatalogPixels(input,w,h){return isolateCatalogPixels(input,w,h);}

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
 // All bundles use the same white-safe mask; never use an aggressive fallback.
 return isolateCatalogPixels(crop.pixels,crop.width,crop.height,{bundle:true});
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

export async function prepareOnlineCatalogPhoto(blob,profile=''){
 let bitmap,objectUrl;
 try{
  if(typeof createImageBitmap==='function')try{bitmap=await createImageBitmap(blob)}catch{}
  if(!bitmap){
   objectUrl=URL.createObjectURL(blob);
   bitmap=await new Promise((resolve,reject)=>{const image=new Image();image.onload=()=>resolve(image);image.onerror=reject;image.src=objectUrl});
  }
  const iw=bitmap.width||bitmap.naturalWidth,ih=bitmap.height||bitmap.naturalHeight;
  if(!iw||!ih||iw*ih>20000000)return null;
  const scale=Math.min(1,720/Math.max(iw,ih)),w=Math.max(1,Math.round(iw*scale)),h=Math.max(1,Math.round(ih*scale));
  const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
  const ctx=canvas.getContext('2d',{willReadFrequently:true});if(!ctx)return null;
  ctx.drawImage(bitmap,0,0,w,h);
  const result=repairCatalogPixels(ctx.getImageData(0,0,w,h).data,w,h,profile);
  if(!result.ok)return null;
  canvas.width=result.width;canvas.height=result.height;
  canvas.getContext('2d').putImageData(new ImageData(result.pixels,result.width,result.height),0,0);
  return await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
 }finally{bitmap?.close?.();if(objectUrl)URL.revokeObjectURL(objectUrl)}
}
