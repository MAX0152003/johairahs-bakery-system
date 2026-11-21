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
export function canonicalPack(value){
 const text=String(value||'').toLowerCase().replace(/,/g,'.').replace(/\s+/g,' ');
 const match=text.match(/(?:^|\b)(\d+(?:\.\d+)?)\s*(kg|g|grams?|ml|millilit(?:er|re)s?|l|lit(?:er|re)s?|pcs?|pieces?)\b/i);
 if(!match)return '';
 let qty=Number(match[1]),unit=match[2].toLowerCase();
 if(unit==='kg'){qty*=1000;unit='g'}
 else if(unit==='l'||unit.startsWith('lit')){qty*=1000;unit='ml'}
 else if(unit.startsWith('gram'))unit='g';
 else if(unit.startsWith('millil'))unit='ml';
 else if(unit.startsWith('pc')||unit.startsWith('piece'))unit='pcs';
 return `${qty}${unit}`;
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
export async function prepareProductPhoto(file,{removeBackground=true,maxDimension=1440}={}){
 if(!file||!['image/jpeg','image/png','image/webp'].includes(file.type))throw Error('Use JPG, PNG, or WebP.');
 if(file.size>6*1024*1024)throw Error('Photo must be under 6 MB.');
 const source=await fileToImage(file);
 try{
  const scale=Math.min(1,maxDimension/Math.max(source.width,source.height));
  const canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(source.width*scale));canvas.height=Math.max(1,Math.round(source.height*scale));
  const ctx=canvas.getContext('2d',{willReadFrequently:true});if(!ctx)throw Error('Image canvas unavailable');
  ctx.drawImage(source,0,0,canvas.width,canvas.height);
  let data;try{data=ctx.getImageData(0,0,canvas.width,canvas.height)}catch{throw Error('This image source cannot be cropped here; upload the original photo instead.')}
  const w=data.width,h=data.height,px=data.data;
  const corners=[[2,2],[w-3,2],[2,h-3],[w-3,h-3]].map(([x,y])=>{const i=(Math.max(0,Math.min(h-1,y))*w+Math.max(0,Math.min(w-1,x)))*4;return [px[i],px[i+1],px[i+2]]});
  const rgbDistance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
  const avg=[0,1,2].map(ch=>Math.round(corners.reduce((s,c)=>s+c[ch],0)/4));
  let agreeing=0,samples=0;
  for(let step=0;step<=16;step++){
   const x=Math.round(step*(w-1)/16),y=Math.round(step*(h-1)/16);
   for(const index of [x,(h-1)*w+x,y*w,y*w+w-1]){
    const i=index*4;samples++;if(rgbDistance([px[i],px[i+1],px[i+2]],avg)<28)agreeing++;
   }
  }
  const plain=corners.every(c=>rgbDistance(c,avg)<25)&&agreeing/samples>=.92;
  let removed=0,left=w,top=h,right=0,bottom=0;
  if(plain&&removeBackground&&w*h<=3_000_000){
   const mask=new Uint8Array(w*h),queue=new Int32Array(w*h);let head=0,tail=0;
   const check=(index)=>{if(mask[index])return;const i=index*4;const distance=Math.hypot(px[i]-avg[0],px[i+1]-avg[1],px[i+2]-avg[2]);if(distance>47)return;mask[index]=1;queue[tail++]=index};
   for(let x=0;x<w;x++){check(x);check((h-1)*w+x)}for(let y=0;y<h;y++){check(y*w);check(y*w+w-1)}
   while(head<tail){const i=queue[head++],x=i%w,y=(i/w)|0;if(x)check(i-1);if(x<w-1)check(i+1);if(y)check(i-w);if(y<h-1)check(i+w)}
   if(tail>w*h*.04&&tail<w*h*.88){
    removed=tail;
    for(let i=0;i<w*h;i++){if(mask[i])px[i*4+3]=0;else{const x=i%w,y=(i/w)|0;left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y)}}
    ctx.putImageData(data,0,0);
   }
  }
  const margin=Math.round(Math.min(w,h)*.04);
  if(!removed){left=0;top=0;right=w-1;bottom=h-1}
  left=Math.max(0,left-margin);top=Math.max(0,top-margin);right=Math.min(w-1,right+margin);bottom=Math.min(h-1,bottom+margin);
  const cut=document.createElement('canvas');cut.width=right-left+1;cut.height=bottom-top+1;
  cut.getContext('2d').drawImage(canvas,left,top,cut.width,cut.height,0,0,cut.width,cut.height);
  const blob=await new Promise(resolve=>cut.toBlob(resolve,'image/png'));
  if(!blob)throw Error('Cannot save processed photo');
  if(blob.size>5*1024*1024)throw Error('Processed picture is too large: try a smaller file');
  return {blob,transparent:removed>0,width:cut.width,height:cut.height};
 }finally{source.close?.()}
}

