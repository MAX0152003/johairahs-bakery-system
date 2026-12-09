import {sourceCutoutQA,studioRescue,whiteStudioCutout,cleanWhiteHalo597,inspectWhiteHalo597} from './catalog-publication-v575.mjs?v=60100';
import {studioSubject} from './catalog-subject-v574.mjs?v=57400';
import {checkedCatalogPixels,catalogDisplayPixels} from './product-tools.js?v=380';
import {inspectCutout} from './cutout-integrity-v170.mjs';
// Read-only media checks: never change product identity, selling price, or owner-locked sources.
export function imageHealth(quality){
 if(!quality||!quality.width||!quality.height)return 'unavailable';
 if(Math.min(quality.width,quality.height)<120||Math.max(quality.width,quality.height)<300)return 'low-resolution';
 if(quality.blank===true)return 'blank-image';
 if(quality.inspected&&quality.whiteness<.45)return 'busy-background';
 return 'ok';
}
export function cutoutHealth(pixels,w,h){
 if(!w||!h||pixels.length!==w*h*4)return false;
 let visible=0;for(let i=3;i<pixels.length;i+=4)if(pixels[i]>32)visible++;
 return visible>=Math.max(1,Math.ceil(w*h*.012));
}
export function railProducts(groups){return groups.filter(g=>g.products?.length).map(g=>({...g,shown:g.products,visible:g.products}));}
export async function validCutoutBlob(blob){
 if(!blob||blob.type!=='image/png'||!blob.size||blob.size>3000000)return false;
 if(typeof createImageBitmap!=='function')return true; // browser decoder unavailable; original fallback remains.
 let bitmap;try{bitmap=await createImageBitmap(blob);if(bitmap.width<16||bitmap.height<16)return false;const c=document.createElement('canvas');c.width=c.height=32;const ctx=c.getContext('2d',{willReadFrequently:true});if(!ctx)return true;ctx.drawImage(bitmap,0,0,32,32);const result=cutoutHealth(ctx.getImageData(0,0,32,32).data,32,32);c.width=c.height=1;return result;}catch{return false}finally{bitmap?.close?.()}
}
const railPositions=new Map(),expandedRails=new Set();
export function clearRailPositions(){railPositions.clear();expandedRails.clear()}
export function bindCatalogRails(root=document){
 for(const rail of root.querySelectorAll('[data-catalog-rail]')){
  const key=rail.dataset.catalogRail;
  if(rail.dataset.railBound==='1')continue;rail.dataset.railBound='1';
  if(rail.dataset.catalogFull==='1'){rail.classList.add('catalog-rail-expanded');rail.scrollLeft=0;continue;}
  rail.scrollLeft=railPositions.get(key)||0;
  rail.addEventListener('scroll',()=>{if(!expandedRails.has(key))railPositions.set(key,rail.scrollLeft)},{passive:true});
  const section=rail.closest('section');
  const b=section?.querySelector('[data-rail-expand]');
  const apply=()=>{const expanded=expandedRails.has(key);rail.classList.toggle('catalog-rail-expanded',expanded);if(b){b.textContent=expanded?'Show less':'Show all';b.setAttribute('aria-expanded',String(expanded));}if(!expanded)rail.scrollLeft=railPositions.get(key)||0;};
  if(b)b.onclick=()=>{if(expandedRails.has(key))expandedRails.delete(key);else expandedRails.add(key);apply();};apply();
  rail.addEventListener('keydown',e=>{if(e.target!==rail||!['ArrowLeft','ArrowRight'].includes(e.key))return;e.preventDefault();rail.scrollBy({left:(e.key==='ArrowLeft'?-1:1)*Math.max(140,rail.clientWidth*.8),behavior:'smooth'})});
 }
}

// V458 studio isolation: conservative near-white background removal for
// ordinary, opaque, single-package photos. Never reconstruct or recolor a label.
export function studioWhitePixels(input,w,h){
 if(!Number.isInteger(w)||!Number.isInteger(h)||w<24||h<24||w*h>800000||input.length!==w*h*4)return null;
 const n=w*h,white=i=>{const k=i*4;return input[k+3]>=250&&Math.min(input[k],input[k+1],input[k+2])>=245&&Math.max(input[k],input[k+1],input[k+2])-Math.min(input[k],input[k+1],input[k+2])<=10};
 const edge=[];for(let x=0;x<w;x++)edge.push(x,(h-1)*w+x);for(let y=1;y<h-1;y++)edge.push(y*w,y*w+w-1);
 if(edge.filter(white).length/edge.length<.97)return null;
 const seen=new Uint8Array(n),q=new Int32Array(n);let head=0,tail=0;
 const visit=i=>{if(!seen[i]&&white(i)){seen[i]=1;q[tail++]=i}};
 for(const i of edge)visit(i);
 while(head<tail){const i=q[head++],x=i%w,y=(i/w)|0;if(x)visit(i-1);if(x<w-1)visit(i+1);if(y)visit(i-w);if(y<h-1)visit(i+w)}
 if(tail<n*.10||tail>n*.96)return null;
 // Retain the original pixels inside each observed silhouette row. This
 // protects enclosed white labels and avoids transparent holes in packaging.
 const left=new Int32Array(h).fill(w),right=new Int32Array(h).fill(-1);
 let l=w,r=-1,t=h,b=-1,visible=0;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x,k=i*4;if(!seen[i]&&input[k+3]>=240){left[y]=Math.min(left[y],x);right[y]=Math.max(right[y],x);l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);visible++}}
 const pw=r-l+1,ph=b-t+1;if(pw<12||ph<12||l<2||t<2||r>w-3||b>h-3||visible<pw*ph*.38)return null;
 // Reject disconnected shapes, sparse text, and hard-to-isolate objects.
 let gaps=0,weak=0;for(let y=t;y<=b;y++){if(right[y]<left[y])gaps++;else if(right[y]-left[y]+1<pw*.12)weak++}
 if(gaps>0||weak>ph*.22)return null;
 let colored=0;for(let y=t;y<=b;y++)for(let x=left[y];x<=right[y];x++){const i=(y*w+x)*4;if(Math.min(input[i],input[i+1],input[i+2])<215)colored++}
 if(colored<visible*.28)return null;
 const pad=Math.max(2,Math.round(Math.max(pw,ph)*.035)),x0=Math.max(0,l-pad),y0=Math.max(0,t-pad),width=Math.min(w,r+pad+1)-x0,height=Math.min(h,b+pad+1)-y0;
 const pixels=new Uint8ClampedArray(width*height*4);
 for(let y=t;y<=b;y++)for(let x=left[y];x<=right[y];x++){const i=(y*w+x)*4,j=((y-y0)*width+x-x0)*4;pixels.set(input.subarray(i,i+4),j)}
 return {pixels,width,height,x:x0,y:y0};
}
export async function prepareStudioCutout(blob){
 if(!blob||blob.size>3800000||typeof createImageBitmap!=='function')return null;
 let image,canvas;try{image=await createImageBitmap(blob);if(!image.width||!image.height||image.width*image.height>20000000)return null;
 const scale=Math.min(1,720/Math.max(image.width,image.height)),w=Math.round(image.width*scale),h=Math.round(image.height*scale);
 canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;const ctx=canvas.getContext('2d',{willReadFrequently:true});ctx.drawImage(image,0,0,w,h);
 const result=studioWhitePixels(ctx.getImageData(0,0,w,h).data,w,h);if(!result)return null;
 canvas.width=result.width;canvas.height=result.height;canvas.getContext('2d').putImageData(new ImageData(result.pixels,result.width,result.height),0,0);return await new Promise(ok=>canvas.toBlob(ok,'image/png'));
 }catch{return null}finally{image?.close?.();if(canvas)canvas.width=canvas.height=1}
}

// V483: distinguish real transparency from an opaque normalized preview.
// A white/opaque PNG is not a successful background removal.
export function photoAlphaKind(p,w,h){
 if(!w||!h||p?.length!==w*h*4)return 'invalid';
 let visible=0,clear=0,edge=0,clearEdge=0;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const a=p[(y*w+x)*4+3],e=x===0||y===0||x===w-1||y===h-1;if(a>32)visible++;if(a<=16)clear++;if(e){edge++;if(a<=16)clearEdge++}}
 if(visible<Math.max(1,Math.ceil(w*h*.012)))return 'invalid';
 return clear>=Math.max(2,Math.ceil(w*h*.015))&&clearEdge>=Math.max(2,Math.ceil(edge*.12))?'transparent':'opaque'
}
export async function photoBlobAlphaKind(blob){
 if(!blob?.size||blob.size>3800000)return 'invalid';
 let image,url,c;
 try{
  if(typeof createImageBitmap==='function')try{image=await createImageBitmap(blob)}catch{}
  if(!image){url=URL.createObjectURL(blob);image=await new Promise((ok,fail)=>{const im=new Image();im.onload=()=>ok(im);im.onerror=fail;im.src=url})}
  const w=image.width||image.naturalWidth,h=image.height||image.naturalHeight;if(w<16||h<16)return 'invalid';
  c=document.createElement('canvas');c.width=c.height=64;const ctx=c.getContext('2d',{willReadFrequently:true});if(!ctx)return 'invalid';ctx.drawImage(image,0,0,64,64);return photoAlphaKind(ctx.getImageData(0,0,64,64).data,64,64)
 }catch{return 'invalid'}finally{image?.close?.();if(url)URL.revokeObjectURL(url);if(c)c.width=c.height=1}
}
export function sensitivePhotoName(name){return !String(name||'').trim()||/\b(?:white|clear|milk|water|bleach|perla|glass|flour|rice|salt|sugar|cream|yogurt|mayonnaise|diaper|tissue)\b/i.test(String(name))}

/* V488–V489: distinguish inspected source, pending inspection, and verified alpha.
   A cached or opaque file is not a successful cutout. */
export function summarizeCatalogImageAudit(products,sourceFor,checkFor,kindFor){
 const out={total:0,checked:0,pending:0,transparent:0,issues:[]};
 for(const p of products){if(p.active===false||p.merged_into)continue;out.total++;
  const url=sourceFor(p);if(!url){out.checked++;out.issues.push({p,issue:'missing'});continue}
  const checked=checkFor(url),kind=kindFor(url);
  if(kind==='transparent')out.transparent++;
  if(!checked?.issue){out.pending++;continue}
  out.checked++;const issue=checked.issue==='ok'?(checked.presentation||'ok'):checked.issue;
  if(issue!=='ok')out.issues.push({p,issue});
 }
 return out;
}

/* V523 source-first photo policy. Preserve all source alpha and RGB. Only
   isolate confidently uniform, contrasting studio backgrounds. An ambiguous
   pale package gets a source-preserving crop, not an invented silhouette. */
export function recordedPackConflict(product,canonical){
 const name=canonical(product?.name||''),stored=canonical(product?.pack_size||'');
 return Boolean(name&&stored&&name!==stored);
}
export function protectedCatalogPixels(input,w,h,{sensitive=false}={}){
 if(!Number.isInteger(w)||!Number.isInteger(h)||w<16||h<16||w*h>800000||input?.length!==w*h*4)return null;
 const n=w*h;let transparent=0,visible=0;
 for(let i=3;i<input.length;i+=4){if(input[i]<=16)transparent++;if(input[i]>0)visible++}
 if(visible<Math.ceil(n*.012))return null;
 // Exact visible bounds only. Do not drop detached product pieces or trim
 // away the pale rim of a transparent source.
 function copy(l,t,r,b,kind){
  const width=r-l+1,height=b-t+1,pixels=new Uint8ClampedArray(width*height*4);
  for(let y=t;y<=b;y++)pixels.set(input.subarray((y*w+l)*4,(y*w+r+1)*4),(y-t)*width*4);
  return {pixels,width,height,kind,x:l,y:t};
 }
 if(transparent>=Math.ceil(n*.015)){
  let l=w,t=h,r=-1,b=-1;for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(input[(y*w+x)*4+3]>0){l=Math.min(l,x);t=Math.min(t,y);r=Math.max(r,x);b=Math.max(b,y)}
  const pad=Math.max(2,Math.round(Math.max(r-l+1,b-t+1)*.035));
  return copy(Math.max(0,l-pad),Math.max(0,t-pad),Math.min(w-1,r+pad),Math.min(h-1,b+pad),'transparent-source');
 }
 const neutral=i=>{const k=i*4,lo=Math.min(input[k],input[k+1],input[k+2]),hi=Math.max(input[k],input[k+1],input[k+2]);return input[k+3]>=250&&lo>=245&&hi-lo<=10};
 // White-on-white cannot be safely distinguished by color alone. Keep every pixel.
 if(sensitive)return copy(0,0,w-1,h-1,'preserved');
 // Do not attempt another mask on light packaging or a complex background.
 // For colored products, only the original-pixel, exterior-white method is used.
 if(!sensitive){
  const cut=studioWhitePixels(input,w,h);
  if(cut){
   // Require a stable silhouette. Reject a deep white notch or missing
   // package shoulder; fall back to the original photo instead.
   const {pixels,width,height}=cut,top=new Int32Array(width).fill(height),bottom=new Int32Array(width).fill(-1);
   let left=width,right=-1,t=height,b=-1,count=0;
   for(let y=0;y<height;y++)for(let x=0;x<width;x++)if(pixels[(y*width+x)*4+3]>16){left=Math.min(left,x);right=Math.max(right,x);t=Math.min(t,y);b=Math.max(b,y);top[x]=Math.min(top[x],y);bottom[x]=Math.max(bottom[x],y);count++}
   const pw=right-left+1,ph=b-t+1,band=Math.max(2,Math.floor(pw*.18));
   const median=arr=>{arr.sort((a,b)=>a-b);return arr[Math.floor(arr.length/2)]};
   const midTop=median(Array.from(top.slice(left+band,right-band+1))),edgeTop=Math.max(median(Array.from(top.slice(left,left+band))),median(Array.from(top.slice(right-band+1,right+1))));
   const midBottom=median(Array.from(bottom.slice(left+band,right-band+1))),edgeBottom=Math.min(median(Array.from(bottom.slice(left,left+band))),median(Array.from(bottom.slice(right-band+1,right+1))));
   if(pw>=12&&ph>=12&&count>=pw*ph*.55&&!(midTop-edgeTop>ph*.13)&&!(edgeBottom-midBottom>ph*.13))return {...cut,kind:'isolated'};
  }
 }
 // Crop only completely neutral outer rows and columns. Keep a generous
 // safety border for ambiguous white-on-white or reflective packaging.
 let l=0,t=0,r=w-1,b=h-1;
 const row=y=>{for(let x=0;x<w;x++)if(!neutral(y*w+x))return false;return true};
 const col=x=>{for(let y=0;y<h;y++)if(!neutral(y*w+x))return false;return true};
 while(t<b&&row(t))t++;while(b>t&&row(b))b--;while(l<r&&col(l))l++;while(r>l&&col(r))r--;
 if(r-l+1<12||b-t+1<12)return copy(0,0,w-1,h-1,'preserved');
 const pad=Math.max(6,Math.round(Math.max(w,h)*(sensitive?.09:.055)));
 return copy(Math.max(0,l-pad),Math.max(0,t-pad),Math.min(w-1,r+pad),Math.min(h-1,b+pad),'preserved');
}
// Independent source-coordinate verification: never accept altered retained colors,
 // erased existing alpha or removal of non-neutral source pixels.
export function verifyProtectedPixels(input,w,h,result){
 if(!result||!Number.isInteger(result.x)||!Number.isInteger(result.y)||result.x<0||result.y<0||result.x+result.width>w||result.y+result.height>h||result.pixels.length!==result.width*result.height*4)return false;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const i=(y*w+x)*4,k=((y-result.y)*result.width+x-result.x)*4,inside=x>=result.x&&x<result.x+result.width&&y>=result.y&&y<result.y+result.height;
  const a=input[i+3],b=inside?result.pixels[k+3]:0;
  if(b>0){if(a!==b||input[i]!==result.pixels[k]||input[i+1]!==result.pixels[k+1]||input[i+2]!==result.pixels[k+2])return false;}
  else if(a>0){if(result.kind==='transparent-source'||a<250)return false;const lo=Math.min(input[i],input[i+1],input[i+2]),hi=Math.max(input[i],input[i+1],input[i+2]);if(lo<245||hi-lo>10)return false;}
 }
 return true;
}
// Preview enlargement happens only AFTER the source-resolution mask passes.
export function previewDimensions(w,h){if(!Number.isFinite(w)||!Number.isFinite(h)||w<1||h<1)return null;const long=Math.max(w,h),scale=long<600?Math.min(3,900/long):1;return {width:Math.max(1,Math.round(w*scale)),height:Math.max(1,Math.round(h*scale)),upscaled:scale>1}}
export function imageRepairNeeded(record){return Boolean(record?.issue&&record.issue!=='ok')}
const protectedReports=new WeakMap();
export const protectedPhotoReport=blob=>protectedReports.get(blob)||null;

// Remove only small detached, text-like islands outside a dominant product's
// bounding rectangle. Reject ambiguous multi-object scenes and pale packaging.
export function stripDetachedCatalogLabels(input,w,h){
 const n=w*h;if(!input||input.length!==n*4||w<32||h<32||n>800000)return null;
 const white=i=>{const k=i*4;return input[k+3]>=250&&Math.min(input[k],input[k+1],input[k+2])>=245&&Math.max(input[k],input[k+1],input[k+2])-Math.min(input[k],input[k+1],input[k+2])<=10};
 let edge=0,clear=0;for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(x===0||y===0||x===w-1||y===h-1){edge++;if(white(y*w+x))clear++;}
 if(clear/edge<.86)return null;
 const seen=new Uint8Array(n),q=new Int32Array(n),parts=[];
 for(let i=0;i<n;i++){if(seen[i]||white(i))continue;let a=0,b=0,l=w,r=-1,t=h,bot=-1;q[b++]=i;seen[i]=1;while(a<b){const j=q[a++],x=j%w,y=(j/w)|0;l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);bot=Math.max(bot,y);for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const xx=x+dx,yy=y+dy,k=yy*w+xx;if(xx>=0&&xx<w&&yy>=0&&yy<h&&!seen[k]&&!white(k)){seen[k]=1;q[b++]=k;}}}parts.push({count:b,l,r,t,bot,pixels:q.slice(0,b)});if(parts.length>600)return null;}
 const shape=p=>{const pw=p.r-p.l+1,ph=p.bot-p.t+1;return (pw>w*.75&&ph>h*.75&&p.count/(pw*ph)<.12)||(pw>ph*3&&ph<h*.23)||(ph>pw*3&&pw<w*.23);};parts.sort((a,b)=>(shape(a)?0:a.count)-(shape(b)?0:b.count));parts.reverse();const main=parts[0];if(!main||shape(main)||parts.length<2)return null;
 const mw=main.r-main.l+1,mh=main.bot-main.t+1,others=parts.slice(1),sum=others.reduce((a,p)=>a+p.count,0);
 if(main.count<n*.055||main.count<mw*mh*.35||sum>main.count*.85)return null;
 const gap=Math.max(3,Math.ceil(Math.max(mw,mh)*.025));
 // Do not remove any object overlapping or immediately adjacent to the product.
 if(!others.every(p=>(p.r<main.l-gap||p.l>main.r+gap||p.bot<main.t-gap||p.t>main.bot+gap)&&((p.count<main.count*.075&&(p.bot-p.t+1)<=mh*.35&&(p.r-p.l+1)<=mw*.55)||(shape(p)&&p.count<main.count*.70))))return null;
 const copy=new Uint8ClampedArray(input);for(const p of others)for(const i of p.pixels){const k=i*4;copy[k]=copy[k+1]=copy[k+2]=copy[k+3]=255;}return copy;
}


/* Recover the pre-V523 display engine on original pixels. The original URL is
   unchanged. For retailer posters, use visible whitespace gutters around the
   marked product region; only crop if the proposed boundary is separated. */
export function markedPosterRegion(p,w,h,name){
 const n=String(name||'').toLowerCase(),box=
 /ajinomoto.*ginisa/.test(n)?[0,0,.72,1]:
 /mi\s*sedaap(?!.*pack)/.test(n)?[.12,.20,.90,.88]:
 /choco berry fudge/.test(n)?[0,0,1,.80]:
 /(?:silver swan|ss).*soy sauce.*100/.test(n)?[.15,.19,.85,.84]:
 /lady.s choice.*sandwich spread.*220/.test(n)?[0,0,.64,1]:
 /perla.*white/.test(n)?[.15,.17,.85,.83]:
 /lampein.*small/.test(n)?[0,.19,1,1]:
 /kopiko.*suprem/.test(n)?[.19,.19,.85,.91]:null;
 if(!box||w<40||h<40)return null;
 // A region is a hint, never a blind crop. Each cut needs a mostly neutral
 // whitespace gutter around the proposed boundary; find the nearest one.
 const neutral=i=>{const k=i*4;return p[k+3]<24||(Math.min(p[k],p[k+1],p[k+2])>=232&&Math.max(p[k],p[k+1],p[k+2])-Math.min(p[k],p[k+1],p[k+2])<=20)};
 const gutter=(v,target)=>{const len=v?w:h,cross=v?h:w,at=Math.round(target*len),start=Math.floor(cross*(v?box[1]:box[0])),end=Math.ceil(cross*(v?box[3]:box[2]));let best=null;for(let k=Math.max(2,at-Math.round(len*.09));k<Math.min(len-2,at+Math.round(len*.09)+1);k++){let white=0;for(let j=start;j<end;j++)if(neutral(v?j*w+k:k*w+j))white++;const ratio=white/Math.max(1,end-start);if(ratio>=.97&&(best===null||Math.abs(k-at)<Math.abs(best-at)))best=k;}return best};
 const cuts=box.map((x,i)=>x===0?0:x===1?(i%2?h:w):gutter(i%2===0,x));
 if(cuts.some(x=>x==null))return null;
 const [l,t,r,b]=cuts,width=r-l,height=b-t;
 if(width<24||height<24||width*height<w*h*.22)return null;
 let removed=0,inside=0;for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(!neutral(y*w+x)){if(x>=l&&x<r&&y>=t&&y<b)inside++;else removed++;}
 if(inside<w*h*.025||removed<Math.max(10,w*h*.002))return null;
 const pixels=new Uint8ClampedArray(width*height*4);
 for(let y=0;y<height;y++)pixels.set(p.subarray(((y+t)*w+l)*4,((y+t)*w+r)*4),y*width*4);
 return {pixels,width,height};
}
function legacyAlphaCandidate(original,w,h,options){
 const grouped=Boolean(options.packGroup)||['milk-bundle','noodle-bundle','ginisa-poster'].includes(options.profile);
 const valid=(r)=>r?.ok&&photoAlphaKind(r.pixels,r.width,r.height)==='transparent'&&!catalogAlphaIssues(r.pixels,r.width,r.height,{allowGrouped:grouped}).length;
 // Known poster sources and explicit marked layout: crop to separated product,
 // then rerun the original remover so a crop alone cannot pass as transparent.
 const detected=options.allowArtwork?studioSubject(original,w,h,{grouped,pale:options.sensitive}):null;let region=null;if(detected?.artwork&&!detected.ambiguous){const {l,t,r,b}=detected,width=r-l,height=b-t,pixels=new Uint8ClampedArray(width*height*4);for(let y=0;y<height;y++)pixels.set(original.subarray(((y+t)*w+l)*4,((y+t)*w+r)*4),y*width*4);region={pixels,width,height};}if(!region&&options.allowArtwork)region=markedPosterRegion(original,w,h,options.productName);
 if(region){const candidate=catalogDisplayPixels(region.pixels,region.width,region.height,'',false);if(valid(candidate))return {result:candidate,grouped,exteriorCleaned:true};}
 let r=catalogDisplayPixels(original,w,h,options.profile||'',Boolean(options.allowArtwork));
 if(valid(r))return {result:r,grouped,exteriorCleaned:Boolean(options.profile&&options.allowArtwork)};
 if(r?.ok&&r.cropOnly&&r.width*r.height<w*h*.96){const retry=checkedCatalogPixels(r.pixels,r.width,r.height);if(valid(retry))return {result:retry,grouped,exteriorCleaned:Boolean(options.allowArtwork)};}
 return null;
}



const sourceQAImages=new WeakMap();
async function qaPixels(blob,max=440){
 let im,c;try{im=await createImageBitmap(blob);const scale=Math.min(1,max/Math.max(im.width,im.height)),w=Math.max(1,Math.round(im.width*scale)),h=Math.max(1,Math.round(im.height*scale));c=document.createElement('canvas');c.width=w;c.height=h;const ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(im,0,0,w,h);return {p:ctx.getImageData(0,0,w,h).data,w,h};}finally{im?.close?.();if(c)c.width=c.height=1;}
}
async function qaSource(blob,context){
 let entry=sourceQAImages.get(blob);if(!entry){entry=qaPixels(blob);sourceQAImages.set(blob,entry);}
 const s=await entry;return {...s,subject:studioSubject(s.p,s.w,s.h,context)};
}
const sourceFineQAImages601=new WeakMap();
export async function compareCatalogCutout(original,candidate,context={}){
 if(!original||!candidate)return {ok:false,reason:'missing-source-or-result'};
 try{const s=await qaSource(original,context),d=await qaPixels(candidate);const qa=sourceCutoutQA(s.p,s.w,s.h,d.p,d.w,d.h,context,s.subject);if(!qa.ok)return qa;
  // A 440px thumbnail can hide narrow white fringes. Audit the original and candidate at a second, higher resolution before publication.
  let high=sourceFineQAImages601.get(original);if(!high){high=qaPixels(original,960);sourceFineQAImages601.set(original,high);}const a=await high,b=await qaPixels(candidate,960);
  const halo=inspectWhiteHalo597(a.p,a.w,a.h,b.p,b.w,b.h,{fine:context.solid!==false&&!context.pale&&!context.grouped});
  return halo?.detected?{ok:false,reason:'white-background-halo'}:qa;}catch{return {ok:false,reason:'source-comparison-unavailable'};}
}

// Screenshot-confirmed retailer layouts are only used for matching original source
// revisions. The candidate is always compared with the separated product region,
// not with external graphics the owner explicitly asked to remove.
export async function prepareMarkedCatalogSubject(original,context={}){
 let c;try{const s=await qaPixels(original,800),r=markedPosterRegion(s.p,s.w,s.h,context.name);if(!r)return null;
 c=document.createElement('canvas');c.width=r.width;c.height=r.height;c.getContext('2d').putImageData(new ImageData(r.pixels,r.width,r.height),0,0);const blob=await new Promise(ok=>c.toBlob(ok,'image/png'));return blob?.size&&blob.size<=3800000?blob:null;
 }catch{return null}finally{if(c)c.width=c.height=1}
}

export async function recoverStudioCatalogPhoto(original,context={}){
 let c;try{const s=await qaPixels(original,800),subject=studioSubject(s.p,s.w,s.h,context),r=studioRescue(s.p,s.w,s.h,subject,context);if(!r)return null;c=document.createElement('canvas');c.width=r.width;c.height=r.height;c.getContext('2d').putImageData(new ImageData(r.pixels,r.width,r.height),0,0);const blob=await new Promise(ok=>c.toBlob(ok,'image/png'));return blob&&(await compareCatalogCutout(original,blob,context)).ok?blob:null;}catch{return null}finally{if(c)c.width=c.height=1;}
}

export async function prepareCatalogSubject(blob,context={}){
 let im,c;try{im=await createImageBitmap(blob);const s=Math.min(1,960/Math.max(im.width,im.height)),w=Math.round(im.width*s),h=Math.round(im.height*s);c=document.createElement('canvas');c.width=w;c.height=h;const ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(im,0,0,w,h);const p=ctx.getImageData(0,0,w,h).data;
 const region=studioSubject(p,w,h,context);if(!region?.artwork||region.ambiguous)return null;
 const scaleX=im.width/w,scaleY=im.height/h,l=Math.floor(region.l*scaleX),t=Math.floor(region.t*scaleY),r=Math.min(im.width,Math.ceil(region.r*scaleX)),b=Math.min(im.height,Math.ceil(region.b*scaleY));const z=Math.min(1,960/Math.max(r-l,b-t));c.width=Math.round((r-l)*z);c.height=Math.round((b-t)*z);c.getContext('2d').drawImage(im,l,t,r-l,b-t,0,0,c.width,c.height);const out=await new Promise(ok=>c.toBlob(ok,'image/png'));return out?.size&&out.size<=3800000?out:null;
 }catch{return null}finally{im?.close?.();if(c)c.width=c.height=1}
}

export async function prepareProtectedCatalogPhoto(blob,options={}){
 if(!blob?.size||blob.size>3800000)return null;
 let image,url,canvas,enhanced;
 try{
  if(typeof createImageBitmap==='function')try{image=await createImageBitmap(blob)}catch{}
  if(!image){url=URL.createObjectURL(blob);image=await new Promise((ok,fail)=>{const im=new Image();im.onload=()=>ok(im);im.onerror=fail;im.src=url})}
  const iw=image.width||image.naturalWidth,ih=image.height||image.naturalHeight;
  if(iw<16||ih<16||iw*ih>20000000)return null;
  const scale=Math.min(1,800/Math.max(iw,ih)),w=Math.max(1,Math.round(iw*scale)),h=Math.max(1,Math.round(ih*scale));
  canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;const ctx=canvas.getContext('2d',{willReadFrequently:true});if(!ctx)return null;ctx.drawImage(image,0,0,w,h);
  const original=ctx.getImageData(0,0,w,h).data,cleaned=options.allowArtwork&&!options.packGroup?stripDetachedCatalogLabels(original,w,h):null;const input=cleaned||original;let result=protectedCatalogPixels(input,w,h,options);if(!result)return null;let profilePass=false;const grouped=['milk-bundle','noodle-bundle'].includes(options.profile);if(options.allowArtwork&&options.profile){const targeted=checkedCatalogPixels(original,w,h,options.profile);if(targeted?.ok&&photoAlphaKind(targeted.pixels,targeted.width,targeted.height)==='transparent'&&!catalogAlphaIssues(targeted.pixels,targeted.width,targeted.height,{allowGrouped:grouped}).length){result={...targeted,kind:'isolated'};profilePass=true;}}
  let accepted=profilePass||verifyProtectedPixels(input,w,h,result)&&(result.kind!=='isolated'||inspectCutout(input,w,h,{...result,ok:true}).ok);if(!accepted||cleaned&&result.kind!=='isolated')result={pixels:original,width:w,height:h,x:0,y:0,kind:'preserved'};let legacy=null; if(options.allowArtwork){legacy=legacyAlphaCandidate(original,w,h,options);if(legacy&&(result.kind==='preserved'||legacy.exteriorCleaned||catalogAlphaIssues(result.pixels,result.width,result.height,{allowGrouped:grouped}).length)){result={...legacy.result,kind:'isolated'};accepted=true;profilePass=false;}else legacy=null;}
  const quality=result.kind==='preserved'?'owner-review':iw<48||ih<48?'low-resolution':'ok';
  canvas.width=result.width;canvas.height=result.height;canvas.getContext('2d').putImageData(new ImageData(result.pixels,result.width,result.height),0,0);
  const dims=previewDimensions(result.width,result.height);
  let output=await new Promise(ok=>canvas.toBlob(ok,'image/png')),previewWidth=result.width,previewHeight=result.height,upscaled=false;
  if(dims?.upscaled){enhanced=document.createElement('canvas');enhanced.width=dims.width;enhanced.height=dims.height;const ec=enhanced.getContext('2d');if(ec){ec.imageSmoothingEnabled=true;ec.imageSmoothingQuality='high';ec.drawImage(canvas,0,0,dims.width,dims.height);const candidate=await new Promise(ok=>enhanced.toBlob(ok,'image/png'));if(candidate?.size&&candidate.size<=3000000&&await validCutoutBlob(candidate)){output=candidate;previewWidth=dims.width;previewHeight=dims.height;upscaled=true}}}
  if(output)protectedReports.set(output,{issue:quality,kind:result.kind,width:iw,height:ih,previewWidth,previewHeight,upscaled,pipeline:555,integrity:legacy?'legacy-alpha-checked':profilePass?'source-profile-checked':accepted&&result.kind!=='preserved'?'source-pixels-checked':'original-preserved',grouped:legacy?.grouped||profilePass&&grouped,exteriorCleaned:legacy?.exteriorCleaned||profilePass||Boolean(cleaned&&accepted&&result.kind==='isolated'),reason:(!accepted?'candidate rejected; original retained':result.kind==='preserved'?'background ambiguous; source retained':'pixel comparison passed')+(cleaned&&accepted&&result.kind==='isolated'?' · detached exterior text removed':'')+(upscaled?' · enlarged preview, original detail unchanged':'')});return output;
 }catch{return null}finally{image?.close?.();if(url)URL.revokeObjectURL(url);if(canvas)canvas.width=canvas.height=1;if(enhanced)enhanced.width=enhanced.height=1}
}

export function catalogRegionBounds(box,w,h){
 if(!Array.isArray(box)||box.length!==4||!box.every(x=>Number.isInteger(x)&&x>=0&&x<=1000)||!Number.isInteger(w)||!Number.isInteger(h)||w<24||h<24)return null;
 const [t,l,b,r]=box;if(b-t<80||r-l<80)return null;
 const pad=Math.max(4,Math.ceil(Math.max(w,h)*.035)),x=Math.max(0,Math.floor(l*w/1000)-pad),y=Math.max(0,Math.floor(t*h/1000)-pad),right=Math.min(w,Math.ceil(r*w/1000)+pad),bottom=Math.min(h,Math.ceil(b*h/1000)+pad);
 if(right-x<24||bottom-y<24||(right-x)*(bottom-y)>w*h*.98)return null;
 return {x,y,width:right-x,height:bottom-y};
}
export function safeCatalogRegion(r){return r?.strategy==='segment'&&r.confidence>=.9&&Array.isArray(r.box)&&Array.isArray(r.issues)&&r.issues.includes('external-artwork')&&!r.issues.some(x=>['damaged-package','distorted','multiple-objects','uncertain','private-content'].includes(x))}
export async function cropCatalogRegion(blob,review){
 if(!safeCatalogRegion(review)||typeof createImageBitmap!=='function')return null;
 let image,c;try{image=await createImageBitmap(blob);if(image.width*image.height>20000000)return null;const r=catalogRegionBounds(review.box,image.width,image.height);if(!r)return null;c=document.createElement('canvas');c.width=r.width;c.height=r.height;const ctx=c.getContext('2d');if(!ctx)return null;ctx.drawImage(image,r.x,r.y,r.width,r.height,0,0,r.width,r.height);const out=await new Promise(ok=>c.toBlob(ok,'image/png'));return out?.size&&out.size<=3800000?out:null;}catch{return null}finally{image?.close?.();if(c)c.width=c.height=1}
}
export function catalogAlphaIssues(p,w,h,{allowGrouped=false}={}){
 if(!p||p.length!==w*h*4||w<8||h<8||w*h>800000)return ['invalid-image'];
 if(photoAlphaKind(p,w,h)!=='transparent')return ['opaque-background'];
 const n=w*h,seen=new Uint8Array(n),q=new Int32Array(n),parts=[];let visible=0,edge=0;
 for(let i=0;i<n;i++){if(p[i*4+3]>48){visible++;const x=i%w,y=(i/w)|0;if(x===0||x===w-1||y===0||y===h-1)edge++;}}
 for(let i=0;i<n;i++){if(seen[i]||p[i*4+3]<=48)continue;let a=0,b=0;q[b++]=i;seen[i]=1;while(a<b){const j=q[a++],x=j%w,y=(j/w)|0;const add=k=>{if(!seen[k]&&p[k*4+3]>48){seen[k]=1;q[b++]=k}};if(x)add(j-1);if(x<w-1)add(j+1);if(y)add(j-w);if(y<h-1)add(j+w);}parts.push(b);}
 parts.sort((a,b)=>b-a);const issues=[];if(!allowGrouped&&parts.slice(1).reduce((a,b)=>a+b,0)>Math.max(12,visible*.025))issues.push('detached-artwork');if(edge>Math.max(8,visible*.018))issues.push('touches-frame');return issues;
}
export async function inspectCatalogCandidate(blob,options={}){
 let image,c;try{image=await createImageBitmap(blob);const s=Math.min(1,320/Math.max(image.width,image.height));c=document.createElement('canvas');c.width=Math.max(8,Math.round(image.width*s));c.height=Math.max(8,Math.round(image.height*s));const ctx=c.getContext('2d',{willReadFrequently:true});if(!ctx)return ['inspection-unavailable'];ctx.drawImage(image,0,0,c.width,c.height);return catalogAlphaIssues(ctx.getImageData(0,0,c.width,c.height).data,c.width,c.height,options);}catch{return ['inspection-unavailable']}finally{image?.close?.();if(c)c.width=c.height=1}
}
export function catalogGeminiPass(r){return r?.ready===true&&Array.isArray(r.issues)&&r.issues.length===0&&Number(r.confidence)>=.9}

// V596: fast offline candidate with complete original-pixel protection.
export async function prepareWhiteStudioPhoto(blob,context={}){
 let im,c;try{if(!blob?.size||blob.size>5242880)return null;im=await createImageBitmap(blob);if(im.width*im.height>20000000)return null;
 const scale=Math.min(1,960/Math.max(im.width,im.height)),w=Math.round(im.width*scale),h=Math.round(im.height*scale);
 c=document.createElement('canvas');c.width=w;c.height=h;const ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(im,0,0,w,h);
 const result=whiteStudioCutout(ctx.getImageData(0,0,w,h).data,w,h,context);if(!result)return null;
 c.width=result.width;c.height=result.height;c.getContext('2d').putImageData(new ImageData(result.pixels,result.width,result.height),0,0);
 return await new Promise(ok=>c.toBlob(ok,'image/png'));
 }catch{return null}finally{im?.close?.();if(c)c.width=c.height=1;}
}

// V597 source-confirmed fringe repair. Existing opaque packaging is never recolored.
export async function prepareHaloCorrectedPhoto(original,candidate,context={}){
 let c;try{
  if(!original||!candidate||original.size>5242880||candidate.size>3800000)return null;
  const s=await qaPixels(original,960),d=await qaPixels(candidate,960);
  const r=cleanWhiteHalo597(s.p,s.w,s.h,d.p,d.w,d.h,{fine:context.solid!==false&&!context.pale&&!context.grouped});if(!r)return null;
  c=document.createElement('canvas');c.width=r.width;c.height=r.height;c.getContext('2d').putImageData(new ImageData(r.pixels,r.width,r.height),0,0);
  const out=await new Promise(ok=>c.toBlob(ok,'image/png'));return out&&(await compareCatalogCutout(original,out,context)).ok?out:null;
 }catch{return null}finally{if(c)c.width=c.height=1;}
}
