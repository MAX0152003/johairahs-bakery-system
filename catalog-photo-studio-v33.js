/* V33: lightweight on-device product photo studio.
   Conservatively removes pale decorative photo backgrounds and corrects tiny
   products in large images. The original product record is never modified. */
(()=>{
 const selector='.staff-catalog-page .store-product-visual img,.catalog-approved-dialog .product-display-stage img';
 const cache=new Map(),queued=new WeakSet(),pending=[],seen=new WeakSet();
 let active=0;
 const allowed=new Set(['down-ph.img.susercontent.com','encrypted-tbn0.gstatic.com','images.openfoodfacts.org','images.openbeautyfacts.org','images.openproductsfacts.org','static.openfoodfacts.org','static.openbeautyfacts.org','static.openproductsfacts.org']);
 const load=async src=>{
  const url=new URL(src);
  const proxy=allowed.has(url.hostname)?'/api/image-proxy?url='+encodeURIComponent(src):src;
  const response=await fetch(proxy,{signal:AbortSignal.timeout(8500),credentials:'omit'});
  if(!response.ok)throw Error('Cannot access product photo');
  const blob=await response.blob();
  if(blob.size>2_800_000||!blob.type.startsWith('image/'))throw Error('Image too large');
  return blob;
 };
 const analyze=async url=>{
  if(!/^https:\/\//.test(url))return null;
  let bitmap;
  try{
   const blob=await load(url);
   bitmap=await createImageBitmap(blob);
   const scale=Math.min(1,720/Math.max(bitmap.width,bitmap.height));
   const w=Math.max(1,Math.round(bitmap.width*scale)),h=Math.max(1,Math.round(bitmap.height*scale));
   if(w<90||h<90)return null;
   const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
   const ctx=canvas.getContext('2d',{willReadFrequently:true});if(!ctx)return null;
   ctx.drawImage(bitmap,0,0,w,h);
   const source=ctx.getImageData(0,0,w,h).data;
   let pale=0,edges=0,transparent=0;
   const light=i=>{const r=source[i],g=source[i+1],b=source[i+2];return r>220&&g>220&&b>220&&Math.max(r,g,b)-Math.min(r,g,b)<30};
   for(let x=0;x<w;x+=3)for(const y of [0,Math.min(3,h-1),Math.max(0,h-4),h-1]){
    const i=(y*w+x)*4;edges++;if(light(i))pale++;if(source[i+3]<200)transparent++;
   }
   for(let y=0;y<h;y+=3)for(const x of [0,Math.min(3,w-1),Math.max(0,w-4),w-1]){
    const i=(y*w+x)*4;edges++;if(light(i))pale++;if(source[i+3]<200)transparent++;
   }
   // Existing transparent cutouts and complex photos are left intact.
   if(transparent/edges>.025||pale/edges<.78)return null;
   const rows=new Uint16Array(h),cols=new Uint16Array(w);
   let strong=0;
   for(let y=Math.round(h*.065);y<h*.935;y+=2)
    for(let x=Math.round(w*.065);x<w*.935;x+=2){
     const i=(y*w+x)*4,r=source[i],g=source[i+1],b=source[i+2];
     const l=(r*0.2126+g*0.7152+b*0.0722),chrom=Math.max(r,g,b)-Math.min(r,g,b);
     if(l<145||(chrom>60&&l<215)){rows[y]++;cols[x]++;strong++}
    }
   if(strong<w*h*.008||strong>w*h*.20)return null;
   const minRow=Math.max(2,Math.round(w/160)),minCol=Math.max(2,Math.round(h/170));
   let top=h,bottom=0,left=w,right=0;
   for(let y=0;y<h;y++)if(rows[y]>=minRow){top=Math.min(top,y);bottom=Math.max(bottom,y)}
   for(let x=0;x<w;x++)if(cols[x]>=minCol){left=Math.min(left,x);right=Math.max(right,x)}
   if(left>=right||top>=bottom)return null;
   const bw=right-left+1,bh=bottom-top+1,center=(left+right)/2/w;
   // Require a substantial central silhouette to avoid cropping white packaging.
   if(bh/h<.53||bh/h>.92||bw/w<.085||bw/w>.77||Math.abs(center-.5)>.17)return null;
   const extraX=Math.max(8,Math.round(bw*.23)),extraY=Math.max(6,Math.round(bh*.085));
   left=Math.max(0,left-extraX);right=Math.min(w-1,right+extraX);
   top=Math.max(0,top-extraY);bottom=Math.min(h-1,bottom+extraY);
   const cw=right-left+1,ch=bottom-top+1;
   const out=document.createElement('canvas');out.width=cw;out.height=ch;
   const dest=out.getContext('2d',{willReadFrequently:true});if(!dest)return null;
   dest.drawImage(canvas,left,top,cw,ch,0,0,cw,ch);
   const image=dest.getImageData(0,0,cw,ch);
   const p=image.data;let removed=0;
   for(let i=0;i<p.length;i+=4){
    const r=p[i],g=p[i+1],b=p[i+2],min=Math.min(r,g,b),max=Math.max(r,g,b);
    if(min>=205&&max-min<32){
     // White printed background disappears; dark/red label stays unchanged.
     const alpha=Math.max(0,Math.min(255,Math.round((237-min)*12)));
     if(alpha<p[i+3]){p[i+3]=alpha;removed++}
    }
   }
   if(removed/(cw*ch)<.2)return null;
   dest.putImageData(image,0,0);
   const result=await new Promise(resolve=>out.toBlob(resolve,'image/png'));
   return result?.size&&result.size<2_800_000?URL.createObjectURL(result):null;
  }catch{return null}
  finally{bitmap?.close?.()}
 };
 const work=()=>{
  while(active<2&&pending.length){
   const job=pending.shift();
   if(!job.isConnected)continue;
   const src=job.dataset.studioOriginal;
   if(!src||!/^https:\/\//.test(src))continue;
   active++;
   if(!cache.has(src))cache.set(src,analyze(src));
   cache.get(src).then(result=>{
    if(!job.isConnected||!result)return;
    if(job.dataset.studioOriginal!==src)return;
    job.src=result;job.classList.add('studio-photo-ready');
    job.loading='eager';job.decoding='async';
   }).finally(()=>{active--;work()});
  }
 };
 const queue=img=>{
  if(seen.has(img))return;
  seen.add(img);
  const src=img.getAttribute('src')||'';
  if(!/^https:\/\//.test(src))return;
  img.dataset.studioOriginal=src;
  pending.push(img);work();
 };
 const observer=new IntersectionObserver(entries=>{
  for(const entry of entries)if(entry.isIntersecting){observer.unobserve(entry.target);queue(entry.target)}
 },{rootMargin:'160px 0px'});
 const discover=()=>{
  for(const img of document.querySelectorAll(selector)){
   if(img.dataset.studioObserved)return;
   img.dataset.studioObserved='1';
   if(img.closest('.catalog-approved-dialog'))queue(img);else observer.observe(img);
  }
 };
 let scheduled=false;
 new MutationObserver(()=>{if(scheduled)return;scheduled=true;setTimeout(()=>{scheduled=false;discover()},100)}).observe(document.body,{childList:true,subtree:true});
 discover();
})();
