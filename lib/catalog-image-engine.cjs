'use strict';
// Generated from the shared browser image engine. Do not edit directly.
const modules=Object.create(null);

modules["photo-analyzer-v196.mjs"]=(()=>{
// V196 local computer vision. No model download, API key, network or paid service.
// Crop only verified alpha margins or very consistent light neutral studio margins.
// Preserve all interior pixels and all meaningful separated product components.
function valid(p,w,h){return Number.isInteger(w)&&Number.isInteger(h)&&w>=12&&h>=12&&w*h<=1500000&&p.length===w*h*4}
function perimeter(w,h){const a=[];for(let x=0;x<w;x++)a.push(x,(h-1)*w+x);for(let y=1;y<h-1;y++)a.push(y*w,y*w+w-1);return a}
function analyzePhotoBounds(p,w,h){
 if(!valid(p,w,h))return null;
 const edge=perimeter(w,h),alpha=edge.filter(i=>p[i*4+3]<16).length/edge.length>=.60;
 let bg=255,tol=0;
 if(!alpha){
  const values=edge.map(i=>{const k=i*4;return (p[k]+p[k+1]+p[k+2])/3}).sort((a,b)=>a-b);
  bg=values[Math.floor(values.length/2)];
  if(bg<220||edge.filter(i=>{const k=i*4;return p[k+3]>=240&&Math.max(p[k],p[k+1],p[k+2])-Math.min(p[k],p[k+1],p[k+2])<=13&&Math.abs((p[k]+p[k+1]+p[k+2])/3-bg)<=10}).length<edge.length*.97)return null;
  tol=4; // retain faint pale packaging rather than using an aggressive threshold
 }
 let l=w,t=h,r=-1,b=-1,n=0;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const k=(y*w+x)*4;
  if(p[k+3]<16||(!alpha&&Math.max(Math.abs(p[k]-bg),Math.abs(p[k+1]-bg),Math.abs(p[k+2]-bg))<=tol))continue;
  l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);n++;
 }
 if(r-l<7||b-t<7||n<20)return null;
 const width=r-l+1,height=b-t+1;
 return {l,t,r,b,width,height,alpha,fill:Math.max(width,height)/Math.max(w,h),offsetX:((l+r)/2-(w-1)/2)/w,offsetY:((t+b)/2-(h-1)/2)/h};
}
// Remove tiny isolated neutral specks in alpha margins only. Keep every
// substantive component, even when a product is sold as multiple packs.
function trimAlphaNoise(p,w,h){
 if(!valid(p,w,h)||perimeter(w,h).filter(i=>p[i*4+3]<16).length<perimeter(w,h).length*.60)return null;
 const seen=new Uint8Array(w*h),queue=new Int32Array(w*h),parts=[];
 for(let i=0;i<w*h;i++){
  if(seen[i]||p[i*4+3]<16)continue;
  let head=0,tail=1,neutral=true;queue[0]=i;seen[i]=1;
  while(head<tail){const v=queue[head++],k=v*4,x=v%w,y=(v/w)|0; if(Math.max(p[k],p[k+1],p[k+2])-Math.min(p[k],p[k+1],p[k+2])>12)neutral=false;
   for(const j of [x?v-1:-1,x<w-1?v+1:-1,y?v-w:-1,y<h-1?v+w:-1])if(j>=0&&!seen[j]&&p[j*4+3]>=16){seen[j]=1;queue[tail++]=j;}
  }
  if(parts.length>=128)return null;
  parts.push({size:tail,neutral,indices:tail<=32?queue.slice(0,tail):null});
 }
 const largest=Math.max(0,...parts.map(x=>x.size));
 if(largest<200)return null;
 const noise=parts.filter(x=>x.neutral&&x.indices&&x.size<=Math.min(12,largest*.001));
 if(!noise.length||noise.reduce((n,x)=>n+x.size,0)>largest*.002)return null;
 const out=new Uint8ClampedArray(p);for(const part of noise)for(const i of part.indices)out[i*4+3]=0;
 return out;
}
function finishPhotoCrop(result){
 if(!result?.ok)return result;
 const p=trimAlphaNoise(result.pixels,result.width,result.height)||result.pixels,w=result.width,h=result.height;
 const b=analyzePhotoBounds(p,w,h);if(!b||!b.alpha)return result;
 const pad=Math.max(2,Math.ceil(Math.max(b.width,b.height)*.032));
 const x=Math.max(0,b.l-pad),y=Math.max(0,b.t-pad),width=Math.min(w,b.r+pad+1)-x,height=Math.min(h,b.b+pad+1)-y;
 if(width===w&&height===h&&p===result.pixels)return result;
 const pixels=new Uint8ClampedArray(width*height*4);
 for(let row=0;row<height;row++)pixels.set(p.subarray(((y+row)*w+x)*4,((y+row)*w+x+width)*4),row*width*4);
 return {...result,pixels,width,height,x:(result.x||0)+x,y:(result.y||0)+y,fill:Math.max(b.width,b.height)/Math.max(width,height)};
}
function photoPresentationIssue(bounds){
 if(!bounds)return null;
 if(bounds.fill<.80)return 'needs-recrop';
 if(Math.abs(bounds.offsetX)>.12||Math.abs(bounds.offsetY)>.12)return 'off-center';
 return null;
}
return {analyzePhotoBounds,trimAlphaNoise,finishPhotoCrop,photoPresentationIssue};
})();

modules["catalog-artwork-v172.mjs"]=(()=>{
// V172: conservative display-only cleanup of detached retailer artwork.
function bounds(parts){return {l:Math.min(...parts.map(p=>p.l)),r:Math.max(...parts.map(p=>p.r)),t:Math.min(...parts.map(p=>p.t)),b:Math.max(...parts.map(p=>p.b))}}
function crop(input,w,h,box,pad){
 const x=Math.max(0,box.l-pad),y=Math.max(0,box.t-pad),width=Math.min(w,box.r+pad+1)-x,height=Math.min(h,box.b+pad+1)-y;
 const pixels=new Uint8ClampedArray(width*height*4);
 for(let row=0;row<height;row++){const start=((y+row)*w+x)*4;pixels.set(input.subarray(start,start+width*4),row*width*4)}
 return {pixels,width,height,x,y};
}
function cleanRetailerLayout(input,w,h){
 if(!Number.isInteger(w)||!Number.isInteger(h)||w<40||h<40||w*h>1500000||input.length!==w*h*4)return null;
 const n=w*h,edge=[],gray=i=>{const k=i*4;return input[k+3]<24||Math.min(input[k],input[k+1],input[k+2])>=235&&Math.max(input[k],input[k+1],input[k+2])-Math.min(input[k],input[k+1],input[k+2])<=14};
 for(let x=0;x<w;x++){edge.push(x,(h-1)*w+x)}for(let y=1;y<h-1;y++)edge.push(y*w,y*w+w-1);
 if(edge.filter(gray).length<edge.length*.90)return null;
 const seen=new Uint8Array(n),q=new Int32Array(n),parts=[];
 for(let i=0;i<n;i++){
  if(seen[i]||gray(i))continue;
  let head=0,tail=0,l=w,r=-1,t=h,b=-1;const bins=new Map();
  const add=j=>{if(!seen[j]&&!gray(j)){seen[j]=1;q[tail++]=j}};add(i);
  while(head<tail){const j=q[head++],x=j%w,y=(j/w)|0,k=j*4;l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);
   const key=(input[k]>>4)*256+(input[k+1]>>4)*16+(input[k+2]>>4);bins.set(key,(bins.get(key)||0)+1);
   if(x)add(j-1);if(x<w-1)add(j+1);if(y)add(j-w);if(y<h-1)add(j+w);
  }
  if(tail>=Math.max(12,n*.00035)){const pw=r-l+1,ph=b-t+1;parts.push({l,r,t,b,pw,ph,area:tail,fill:tail/(pw*ph),flat:Math.max(...bins.values())/tail});}
 }
 if(parts.length<2||parts.length>100)return null;
 const gap=Math.max(3,Math.ceil(w*.025));
 // A solid, narrow vertical advertising block must sit outside the product
 // group, with a real white gutter. A label printed on a pack never qualifies.
 for(const p of parts){
  if(p.pw>w*.32||p.pw<w*.10||p.ph<h*.34||p.ph/p.pw<1.45||p.fill<.68||p.flat<.65)continue;
  for(const side of ['right','left']){
   if(side==='right'&&p.l<w*.58||side==='left'&&p.r>w*.42)continue;
   const other=parts.filter(a=>side==='right'?a.r<p.l-gap:a.l>p.r+gap);
   if(!other.length)continue;
   const group=bounds(other),gw=group.r-group.l+1,gh=group.b-group.t+1;
   if(gw<w*.24||gh<h*.28||other.reduce((sum,a)=>sum+a.area,0)<n*.035)continue;
   // No unaccounted foreground may straddle the gutter.
   if(parts.some(a=>!other.includes(a)&&(side==='right'?a.l<p.l-gap:a.r>p.r+gap)))continue;
   // A second similarly plain packet is ambiguous; don't remove it.
   if(other.some(a=>a.area>n*.025&&a.flat>.65&&a.fill>.68&&a.ph/a.pw>1.3))continue;
   return {...crop(input,w,h,group,Math.max(4,Math.round(Math.max(w,h)*.025))),reason:'detached-side-artwork'};
  }
 }
 // Small, detached corner logos only. Keep all other visible components,
 // including legitimate multiple packets, and never crop through a component.
 const main=parts.reduce((a,b)=>a.area>b.area?a:b);
 const marks=parts.filter(a=>a!==main&&a.area<main.area*.12&&a.pw<w*.23&&a.ph<h*.18&&
  (a.l<w*.25||a.r>w*.75)&&a.t<h*.25&&a.b<main.t-Math.max(4,h*.035));
 if(marks.length&&main.area>n*.035){
  const group=bounds(parts.filter(a=>!marks.includes(a)));
  if(group.t>Math.max(...marks.map(a=>a.b))+Math.max(4,h*.025))
   return {...crop(input,w,h,group,Math.max(4,Math.round(Math.max(w,h)*.025))),reason:'detached-corner-artwork'};
 }
 return null;
}
// Normalize a genuinely smooth neutral studio gradient for the existing
// segmentation algorithm. Never alter foreground RGB; reject textured photos.
function neutralStudioGradient(input,w,h){
 if(w<40||h<40||w*h>1500000||input.length!==w*h*4)return null;
 for(const vertical of [true,false]){
  const lines=vertical?h:w,cross=vertical?w:h,values=[];
  const idx=(a,b)=>vertical?(a*w+b)*4:(b*w+a)*4;
  let valid=true;
  for(let a=0;a<lines;a++){
   const samples=[];for(const b of [0,1,2,cross-3,cross-2,cross-1]){
    const k=idx(a,b),r=input[k],g=input[k+1],bl=input[k+2];
    if(input[k+3]<240||Math.min(r,g,bl)<155||Math.max(r,g,bl)-Math.min(r,g,bl)>9){valid=false;break}
    samples.push((r+g+bl)/3);
   }
   if(!valid||Math.max(...samples)-Math.min(...samples)>8){valid=false;break}
   values.push(samples.reduce((s,v)=>s+v,0)/samples.length);
  }
  if(!valid||Math.max(...values)-Math.min(...values)<18||values.some((v,i)=>i&&Math.abs(v-values[i-1])>5))continue;
  const pixels=new Uint8ClampedArray(input);let changed=0,foreground=0;
  for(let a=0;a<lines;a++)for(let b=0;b<cross;b++){const k=idx(a,b),r=input[k],g=input[k+1],bl=input[k+2];if(Math.max(Math.abs(r-values[a]),Math.abs(g-values[a]),Math.abs(bl-values[a]))<=6){pixels[k]=pixels[k+1]=pixels[k+2]=255;changed++;}else foreground++;}
  if(changed>w*h*.45&&foreground>w*h*.015)return pixels;
 }
 return null;
}
return {cleanRetailerLayout,neutralStudioGradient};
})();

modules["catalog-photo-v175.mjs"]=(()=>{
// Exact source profiles for screenshots reported in V174. No DB or price changes.
function reportedPhotoProfile(url){
 try{const u=new URL(url);if(u.protocol!=='https:'||u.port||u.username||u.password)return '';
 if(u.hostname==='cdn.store-assets.com'&&u.pathname==='/s/377840/i/41010638.jpg')return 'ginisa-poster';
 if(u.hostname==='cdn.store-assets.com'&&u.pathname==='/s/377840/i/18949618.jpg')return 'star-tub';
 if(u.hostname==='encrypted-tbn0.gstatic.com'&&u.pathname==='/images'&&(u.searchParams.get('q')||'')==='tbn:ANd9GcT4jq7EXuYdLlLZeRHC_6H6Ux8YcurS6BjUOJ3ZaoK3Jg')return 'rebisco-frame';
 }catch{}return '';
}
function crop(input,w,h,x,y,r,b){
 const width=r-x,height=b-y;if(width<16||height<16)return null;
 const pixels=new Uint8ClampedArray(width*height*4);
 for(let row=0;row<height;row++){const start=((row+y)*w+x)*4;pixels.set(input.subarray(start,start+width*4),row*width*4)}
 return {pixels,width,height,x,y};
}
function reportedPhotoCrop(input,w,h,profile){
 if(w<40||h<40||w*h>1500000||input.length!==w*h*4)return null;
 const clean=i=>{const k=i*4;return input[k+3]<24||(Math.min(input[k],input[k+1],input[k+2])>=234&&Math.max(input[k],input[k+1],input[k+2])-Math.min(input[k],input[k+1],input[k+2])<=18)};
 const colored=i=>{const k=i*4;return input[k+3]>=32&&Math.max(input[k],input[k+1],input[k+2])-Math.min(input[k],input[k+1],input[k+2])>35};
 if(profile==='ginisa-poster'){
  // Find a genuine white vertical gutter between the left-hand sachets and
  // right-hand printed advertising strip, not a fixed destructive crop.
  const ink=new Uint32Array(w),color=new Uint32Array(w);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){if(!clean(y*w+x))ink[x]++;if(colored(y*w+x))color[x]++}
  const sum=(a,l,r)=>a.subarray(l,r).reduce((s,v)=>s+v,0);
  let best=null,start=-1;for(let x=Math.floor(w*.49);x<=Math.floor(w*.82);x++){
   if(ink[x]<=h*.035){if(start<0)start=x;continue}
   if(start>=0){if(x-start>=Math.max(3,w*.018)&&(!best||x-start>best[1]-best[0]))best=[start,x];start=-1;}
  }
  if(!best)return null;const cut=Math.floor((best[0]+best[1])/2);
  if(sum(color,0,best[0])<w*h*.035||sum(color,best[1],w)<w*h*.035)return null;
  return crop(input,w,h,0,0,cut,h);
 }
 if(profile!=='star-tub'&&profile!=='rebisco-frame')return null;
 // Remove only neutral thin poster frame lines near outer margins. Colored
 // product printing is never used as a frame candidate.
 const line=(vertical,at)=>{
  const n=vertical?h:w;let hits=0,colors=0;
  for(let k=0;k<n;k++){const i=vertical?k*w+at:at*w+k,j=i*4;if(colored(i))colors++;if(input[j+3]>=32&&Math.max(input[j],input[j+1],input[j+2])-Math.min(input[j],input[j+1],input[j+2])<=16&&Math.min(input[j],input[j+1],input[j+2])<234)hits++}
  return hits>n*.62&&colors<n*.035;
 };
 let l=0,r=w,t=0,b=h;
 for(let x=0;x<Math.floor(w*.19);x++)if(line(true,x))l=x+1;
 for(let x=w-1;x>=Math.ceil(w*.81);x--)if(line(true,x))r=x;
 for(let y=0;y<Math.floor(h*.19);y++)if(line(false,y))t=y+1;
 for(let y=h-1;y>=Math.ceil(h*.81);y--)if(line(false,y))b=y;
 // If no visible frame exists, use the untouched original for the subsequent
 // border-only zoom. A small white padding remains around pale packaging.
 return crop(input,w,h,l,t,r,b);
}
function zoomReportedPhoto(input,w,h,region){
 let l=region.width,r=-1,t=region.height,b=-1;
 const {pixels,width,height}=region;
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){
  const i=(y*width+x)*4,min=Math.min(pixels[i],pixels[i+1],pixels[i+2]),max=Math.max(pixels[i],pixels[i+1],pixels[i+2]);
  if(pixels[i+3]<24||(min>=243&&max-min<=15))continue;
  l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);
 }
 if(r-l<12||b-t<12)return null;
 const pad=Math.max(3,Math.round(Math.max(r-l,b-t)*.065));
 const result=crop(pixels,width,height,Math.max(0,l-pad),Math.max(0,t-pad),Math.min(width,r+pad+1),Math.min(height,b+pad+1));
 if(!result)return null;
 return {...result,x:result.x+region.x,y:result.y+region.y,ok:true,cropOnly:true,reason:'source-specific-display-crop'};
}
return {reportedPhotoProfile,reportedPhotoCrop,zoomReportedPhoto};
})();

modules["catalog-artifacts-v177.mjs"]=(()=>{
// V177: conservative poster separation and studio-background cropping.
const bounds=(p,w,h,l=0,t=0,r=w,b=h,visible)=>{let x1=r,y1=b,x2=-1,y2=-1,n=0;for(let y=t;y<b;y++)for(let x=l;x<r;x++)if(visible(y*w+x)){x1=Math.min(x1,x);x2=Math.max(x2,x);y1=Math.min(y1,y);y2=Math.max(y2,y);n++}return {l:x1,r:x2+1,t:y1,b:y2+1,n}};
function slice(p,w,h,l,t,r,b){const width=r-l,height=b-t;if(width<12||height<12)return null;const pixels=new Uint8ClampedArray(width*height*4);for(let y=0;y<height;y++){const k=((y+t)*w+l)*4;pixels.set(p.subarray(k,k+width*4),y*width*4)}return {ok:true,pixels,width,height,x:l,y:t,cropOnly:true};}
function neutral(p,i){const k=i*4;return p[k+3]<24||Math.min(p[k],p[k+1],p[k+2])>=232&&Math.max(p[k],p[k+1],p[k+2])-Math.min(p[k],p[k+1],p[k+2])<=18}
function ink(p,i){return !neutral(p,i)}
// A whitespace-separated solid colored text ribbon, spanning most of one
// axis, is structurally different from a second genuine product package.
function stripCatalogArtwork(p,w,h){
 if(w<40||h<40||w*h>1500000||p.length!==w*h*4)return null;
 let l=0,t=0,r=w,b=h,changed=false;
 const edge=[];for(let x=0;x<w;x++)edge.push(x,(h-1)*w+x);for(let y=1;y<h-1;y++)edge.push(y*w,y*w+w-1);
 // Allow a banner to touch an edge, but require a largely neutral poster.
 if(edge.filter(i=>neutral(p,i)).length<edge.length*.54)return null;
 for(let round=0;round<3;round++){
  let best=null;
  for(const vertical of [true,false]){
   const start=vertical?l:t,end=vertical?r:b,cross=vertical?b-t:r-l,len=end-start;
   const counts=new Uint32Array(len);
   for(let k=start;k<end;k++)for(let j=0;j<cross;j++)if(ink(p,vertical?(t+j)*w+k:k*w+l+j))counts[k-start]++;
   let begin=-1;const gaps=[];
   for(let k=0;k<=len;k++){if(k<len&&counts[k]<=Math.max(1,cross*.018)){if(begin<0)begin=k;}else if(begin>=0){if(k-begin>=Math.max(2,Math.round(len*.008)))gaps.push([begin+start,k+start]);begin=-1;}}
   for(const [g1,g2] of gaps)for(const side of ['first','last']){
    const cut=Math.floor((g1+g2)/2),fraction=(side==='first'?cut-start:end-cut)/len;
    if(fraction<.065||fraction>.42)continue;
    const region=vertical?(side==='first'?[l,t,cut,b]:[cut,t,r,b]):(side==='first'?[l,t,r,cut]:[l,cut,r,b]);
    const keep=vertical?(side==='first'?[cut,t,r,b]:[l,t,cut,b]):(side==='first'?[l,cut,r,b]:[l,t,r,cut]);
    const box=bounds(p,w,h,...region,i=>ink(p,i)),main=bounds(p,w,h,...keep,i=>ink(p,i));
    const bw=box.r-box.l,bh=box.b-box.t,mw=main.r-main.l,mh=main.b-main.t;
    if(bw<6||bh<6||mw<12||mh<12||main.n<Math.max(60,w*h*.015))continue;
    const long=vertical?bh:bw,short=vertical?bw:bh,mainLong=vertical?mh:mw;
    const mainShort=vertical?mw:mh;
    if(long/short<1.9||long<mainLong*.65||short>mainShort*.65||box.n/(bw*bh)<.48)continue;
    // Use quantized color dominance and the prevalence of flat-color rows/
    // columns. A photo of a second bottle/sachet has a varying silhouette.
    const bins=new Map();let colored=0,total=0,flatLines=0;
    for(let y=box.t;y<box.b;y++)for(let x=box.l;x<box.r;x++){const k=(y*w+x)*4;if(neutral(p,y*w+x))continue;total++;if(Math.max(p[k],p[k+1],p[k+2])-Math.min(p[k],p[k+1],p[k+2])>25)colored++;const key=(p[k]>>5)*64+(p[k+1]>>5)*8+(p[k+2]>>5);bins.set(key,(bins.get(key)||0)+1)}
    const top=[...bins.values()].sort((a,b)=>b-a).slice(0,3).reduce((s,v)=>s+v,0)/Math.max(1,total);
    for(let k=0;k<long;k++){let fill=0;for(let j=0;j<short;j++)if(ink(p,vertical?(box.t+k)*w+box.l+j:(box.t+j)*w+box.l+k))fill++;if(fill>=short*.82)flatLines++}
    if(top<.68||colored/Math.max(1,total)<.68||flatLines/long<.55)continue;
    // A small logo above a narrow pouch is handled separately below.
    const score=top+flatLines/long;if(!best||score>best.score)best={keep,score};
   }
  }
  if(!best)break;[l,t,r,b]=best.keep;changed=true;
 }
 // Only detached small corner/top logos, on an otherwise neutral canvas.
 const row=new Uint32Array(b-t);for(let y=t;y<b;y++)for(let x=l;x<r;x++)if(ink(p,y*w+x))row[y-t]++;
 let first=row.findIndex(v=>v>0);
 if(first>=0&&first<(b-t)*.24){let end=first;while(end<row.length&&row[end]>0)end++;let next=end;while(next<row.length&&row[next]===0)next++;
  if(end-first<(b-t)*.15&&next-end>=Math.max(3,(b-t)*.018)&&next<row.length*.42){
   const logo=bounds(p,w,h,l,t+first,r,t+end,i=>ink(p,i)),body=bounds(p,w,h,l,t+next,r,b,i=>ink(p,i));
   if(logo.n<body.n*.16&&logo.r-logo.l<(r-l)*.55&&body.n>w*h*.02){t+=Math.floor((end+next)/2);changed=true;}
  }
 }
 return changed?slice(p,w,h,l,t,r,b):null;
}
// Smooth neutral studio backgrounds often have a vertical exposure gradient.
// Model it from both outer sides; trim only complete matching outer margins.
// Keep all source pixels inside the crop, including white/clear packaging.
function gradientMarginCrop(p,w,h){
 if(w<40||h<40||w*h>1500000||p.length!==w*h*4)return null;
 for(const vertical of [true,false]){
  const lines=vertical?h:w,cross=vertical?w:h,values=[];let ok=true;
  const ix=(a,b)=>vertical?a*w+b:b*w+a;
  for(let a=0;a<lines;a++){
   const v=[];for(const b of [0,1,2,cross-3,cross-2,cross-1]){const k=ix(a,b)*4;const min=Math.min(p[k],p[k+1],p[k+2]),max=Math.max(p[k],p[k+1],p[k+2]);if(p[k+3]<240||min<155||max-min>15){ok=false;break}v.push((p[k]+p[k+1]+p[k+2])/3)}
   if(!ok||Math.max(...v)-Math.min(...v)>18){ok=false;break}values.push(v.reduce((s,x)=>s+x,0)/v.length);
  }
  if(!ok||values.some((v,i)=>i&&Math.abs(v-values[i-1])>9))continue;
  const bg=i=>{const k=i*4,a=vertical?Math.floor(i/w):i%w,v=values[a];return Math.max(Math.abs(p[k]-v),Math.abs(p[k+1]-v),Math.abs(p[k+2]-v))<=Math.min(12,Math.max(5,Math.abs(values[Math.max(0,a-1)]-v)+5))};
  const box=bounds(p,w,h,0,0,w,h,i=>!bg(i));
  if(box.n<Math.max(40,w*h*.008)||box.r-box.l<12||box.b-box.t<12)continue;
  if(box.l<3||box.t<3||box.r>w-3||box.b>h-3)continue;
  const pad=Math.max(3,Math.ceil(Math.max(box.r-box.l,box.b-box.t)*.055));
  const out=slice(p,w,h,Math.max(0,box.l-pad),Math.max(0,box.t-pad),Math.min(w,box.r+pad),Math.min(h,box.b+pad));
  if(!out)continue;
  // Remove only modeled background outside the protected product rectangle.
  // Preserve the entire interior (including pale packaging) unchanged.
  for(let y=0;y<out.height;y++)for(let x=0;x<out.width;x++){const xx=x+out.x,yy=y+out.y;if((xx<box.l||xx>=box.r||yy<box.t||yy>=box.b)&&bg(yy*w+xx))out.pixels[(y*out.width+x)*4+3]=0;}
  out.cropOnly=true;out.reason='neutral-studio-margins';return out;
 }
 return null;
}

// A neutral studio background may vary both across and down the frame.
// Estimate row illumination from robust side medians. Use only strong,
// contiguous foreground runs; preserve pale package pixels inside row spans.
function adaptiveStudioCrop(p,w,h){
 if(w<40||h<40||w*h>1500000||p.length!==w*h*4)return null;
 const band=Math.max(3,Math.floor(w*.045)),med=a=>{a.sort((x,y)=>x-y);return a[Math.floor(a.length/2)]};
 const rows=[],edges=[];
 for(let y=0;y<h;y++){
  const a=[],b=[];let good=0;
  for(let x=0;x<band;x++)for(const [xx,out] of [[x,a],[w-1-x,b]]){
   const i=(y*w+xx)*4,min=Math.min(p[i],p[i+1],p[i+2]),max=Math.max(p[i],p[i+1],p[i+2]);
   if(p[i+3]>=240&&min>=140&&max-min<=20){out.push((p[i]+p[i+1]+p[i+2])/3);good++;}
  }
  if(good<band*1.7||!a.length||!b.length)return null;
  const left=med(a),right=med(b);
  if(Math.abs(left-right)>38)return null;
  if(y&&Math.max(Math.abs(left-rows[y-1][0]),Math.abs(right-rows[y-1][1]))>23)return null;
  rows.push([left,right]);edges.push(left,right);
 }
 if(Math.max(...edges)-Math.min(...edges)<20)return null;
 const dist=(x,y)=>{const i=(y*w+x)*4,bg=rows[y][0]+(rows[y][1]-rows[y][0])*x/(w-1);return Math.max(Math.abs(p[i]-bg),Math.abs(p[i+1]-bg),Math.abs(p[i+2]-bg));};
 const strong=(x,y)=>{const i=(y*w+x)*4;return p[i+3]>=32&&(dist(x,y)>19||Math.max(p[i],p[i+1],p[i+2])-Math.min(p[i],p[i+1],p[i+2])>23)};
 const spans=Array.from({length:h},()=>null);let l=w,r=0,t=h,b=0,total=0;
 for(let y=0;y<h;y++){
  let first=w,last=-1,start=-1;
  for(let x=0;x<=w;x++){if(x<w&&strong(x,y)){if(start<0)start=x;}else if(start>=0){if(x-start>=2){first=Math.min(first,start);last=Math.max(last,x-1);total+=x-start;}start=-1;}}
  if(last>=first&&last-first+1>=Math.max(3,w*.012)){spans[y]=[first,last+1];l=Math.min(l,first);r=Math.max(r,last+1);t=Math.min(t,y);b=Math.max(b,y+1);}
 }
 if(total<w*h*.012||r-l<12||b-t<h*.22||l<band||r>w-band||t<2||b>h-2)return null;
 // A row model cannot distinguish white packaging from white background
 // perfectly. Keep a safety margin and don't erase any high-contrast pixels.
 const pad=Math.max(3,Math.ceil(Math.max(r-l,b-t)*.045)),x0=Math.max(0,l-pad),y0=Math.max(0,t-pad),x1=Math.min(w,r+pad),y1=Math.min(h,b+pad);
 const out=slice(p,w,h,x0,y0,x1,y1);if(!out)return null;
 let removed=0;
 for(let yy=y0;yy<y1;yy++){
  let left=w,right=0;for(let k=Math.max(t,yy-pad);k<Math.min(b,yy+pad+1);k++)if(spans[k]){left=Math.min(left,spans[k][0]);right=Math.max(right,spans[k][1]);}
  for(let xx=x0;xx<x1;xx++){
   // Protect the entire row envelope, plus a small rim. Matching backdrop
   // outside it can be cleared without changing any package colors.
   if(left<right&&xx>=left-2&&xx<right+2)continue;
   if(dist(xx,yy)>19)continue;
   const i=((yy-y0)*out.width+xx-x0)*4;if(out.pixels[i+3]){out.pixels[i+3]=0;removed++;}
  }
 }
 if(removed<out.width*out.height*.015)return null;
 out.cropOnly=false;out.reason='adaptive-neutral-studio';return out;
}
return {stripCatalogArtwork,gradientMarginCrop,adaptiveStudioCrop};
})();

modules["catalog-normalize-v176.mjs"]=(()=>{
// V176 global, display-only product bounds normalization.
// This never stretches, erases, or rewrites original pixels or product records.
function normalizeCatalogPhotoBounds(input,w,h,{alphaOnly=false}={}){
 if(!Number.isInteger(w)||!Number.isInteger(h)||w<12||h<12||w*h>1500000||input.length!==w*h*4)return null;
 const border=[];
 for(let x=0;x<w;x++)border.push(x,(h-1)*w+x);
 for(let y=1;y<h-1;y++)border.push(y*w,y*w+w-1);
 const transparent=border.filter(i=>input[i*4+3]<16).length>=border.length*.60;
 if(alphaOnly&&!transparent)return null;
 let bg=null,tolerance=0;
 if(!transparent){
  // Only uniform light, neutral studio backdrops qualify for opaque cropping.
  // Estimate from perimeter, not from the color of the product itself.
  const sample=border.filter(i=>input[i*4+3]>=240);
  if(sample.length<border.length*.95)return null;
  bg=[0,1,2].map(c=>{const v=sample.map(i=>input[i*4+c]).sort((a,b)=>a-b);return v[Math.floor(v.length/2)]});
  if(Math.min(...bg)<225||Math.max(...bg)-Math.min(...bg)>12)return null;
  const dist=i=>Math.max(...bg.map((v,c)=>Math.abs(v-input[i*4+c])));
  const noise=sample.map(dist).sort((a,b)=>a-b);
  if(noise[Math.floor(noise.length*.90)]>7)return null;
  tolerance=Math.max(3,Math.min(7,noise[Math.floor(noise.length*.75)]+2));
  const corners=[0,w-1,(h-1)*w,w*h-1];
  if(corners.some(i=>dist(i)>tolerance+2))return null;
 }
 const visible=i=>{
  const k=i*4;
  if(input[k+3]<16)return false;
  if(transparent)return true;
  return Math.max(Math.abs(input[k]-bg[0]),Math.abs(input[k+1]-bg[1]),Math.abs(input[k+2]-bg[2]))>tolerance;
 };
 let l=w,r=-1,t=h,b=-1,count=0;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(visible(y*w+x)){l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);count++}
 const pw=r-l+1,ph=b-t+1;
 if(pw<8||ph<8||count<Math.max(20,w*h*.0007))return null;
 // Avoid cropping on ambiguous edge-touching opaque pictures. Transparent
 // photos can safely crop the other empty edges even if the pack touches one.
 if(!transparent&&(l<2||t<2||r>w-3||b>h-3))return null;
 const aspect=pw/ph,target=aspect<.7||aspect>1.35?.94:.92;
 // Pale opaque packaging receives a larger safety allowance. For alpha
 // images use the true visible extent, including all separated pack pieces.
 const padding=Math.max(2,Math.ceil(Math.max(pw,ph)*(transparent?(1/target-1)/2:.045)));
 const x=Math.max(0,l-padding),y=Math.max(0,t-padding),width=Math.min(w,r+padding+1)-x,height=Math.min(h,b+padding+1)-y;
 if(width===w&&height===h)return null;
 const pixels=new Uint8ClampedArray(width*height*4);
 for(let row=0;row<height;row++){const start=((row+y)*w+x)*4;pixels.set(input.subarray(start,start+width*4),row*width*4)}
 return {ok:true,pixels,width,height,x,y,cropOnly:!transparent,reason:'global-bounds-normalized',fill:Math.max(pw,ph)/Math.max(width,height)};
}
function normalizeDisplayResult(result){
 if(!result?.ok)return result;
 const normalized=normalizeCatalogPhotoBounds(result.pixels,result.width,result.height);
 if(!normalized)return result;
 return {...result,...normalized,x:(result.x||0)+normalized.x,y:(result.y||0)+normalized.y,cropOnly:Boolean(result.cropOnly||normalized.cropOnly)};
}
return {normalizeCatalogPhotoBounds,normalizeDisplayResult};
})();

modules["catalog-zoom-v173.mjs"]=(()=>{
// V173: crop verified uniform outer margins without changing any product pixels.
// Retain generous safety margins for pale labels and uncertain silhouettes.
function safeMarginCrop(input,w,h){
 if(!Number.isInteger(w)||!Number.isInteger(h)||w<40||h<40||w*h>1500000||input.length!==w*h*4)return null;
 const corners=[0,w-1,(h-1)*w,w*h-1],transparent=corners.every(i=>input[i*4+3]<24);
 const white=i=>{const k=i*4;return input[k+3]<24||(!transparent&&input[k+3]>=240&&Math.min(input[k],input[k+1],input[k+2])>=249&&Math.max(input[k],input[k+1],input[k+2])-Math.min(input[k],input[k+1],input[k+2])<=4)};
 if(!corners.every(white))return null;
 let l=w,r=-1,t=h,b=-1;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(!white(y*w+x)){l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y)}
 const pw=r-l+1,ph=b-t+1;if(pw<12||ph<12||pw*ph<w*h*.012)return null;
 // Crop only completely clean border strips; opaque white photos keep more
 // breathing room than transparent images to protect indistinguishable edges.
 const pad=Math.ceil(Math.max(pw,ph)*(transparent?.025:.12))+3;
 const x=Math.max(0,l-pad),y=Math.max(0,t-pad),width=Math.min(w,r+pad+1)-x,height=Math.min(h,b+pad+1)-y;
 if(width>w*.88&&height>h*.88)return null;
 const pixels=new Uint8ClampedArray(width*height*4);
 for(let row=0;row<height;row++){const start=((row+y)*w+x)*4;pixels.set(input.subarray(start,start+width*4),row*width*4)}
 return {ok:true,pixels,width,height,x,y,reason:'safe-margin-crop',cropOnly:!transparent};
}
return {safeMarginCrop};
})();

modules["cutout-integrity-v170.mjs"]=(()=>{
// Post-processing safety check only: original segmentation algorithm is unchanged.
function requiresOriginalPhoto(url){
 return /^https:\/\/media\.staluciagrocers\.com\/products\/748485150079-Yu3KfwVxz15D2ikY3NHFhgqxbv1y3v\.jpg(?:\?|$)/i.test(String(url||''));
}
function inspectCutout(input,w,h,result){
 if(!result?.ok)return {ok:false,reason:result?.reason||'uncertain-cutout'};
 const {x,y,width,height,pixels}=result;
 if(!Number.isInteger(x)||!Number.isInteger(y)||x<0||y<0||x+width>w||y+height>h||pixels.length!==width*height*4)return {ok:false,reason:'unmapped-cutout'};
 const n=w*h,alpha=new Uint8Array(n),edge=[];
 let kept=0;
 for(let yy=0;yy<height;yy++)for(let xx=0;xx<width;xx++){const i=(yy+y)*w+xx+x,k=(yy*width+xx)*4;if(pixels[k+3]>=32){alpha[i]=1;kept++;}}
 if(!kept)return {ok:false,reason:'empty-cutout'};
 for(let xx=0;xx<w;xx++){edge.push(xx);edge.push((h-1)*w+xx);}
 for(let yy=1;yy<h-1;yy++){edge.push(yy*w);edge.push(yy*w+w-1);}
 const med=values=>{values.sort((a,b)=>a-b);return values[Math.floor(values.length/2)]};
 const opaque=edge.filter(i=>input[i*4+3]>=240);
 const transparent=edge.length-opaque.length>edge.length*.3;
 const bg=[0,1,2].map(c=>med(opaque.map(i=>input[i*4+c]))||0);
 const distance=i=>Math.max(Math.abs(input[i*4]-bg[0]),Math.abs(input[i*4+1]-bg[1]),Math.abs(input[i*4+2]-bg[2]));
 const ds=opaque.map(distance).sort((a,b)=>a-b),noise=ds[Math.floor(ds.length*.7)]||0;
 // Do not guess a silhouette on complex photographic backgrounds.
 if(!transparent&&noise>18)return {ok:false,reason:'uncertain-source-background'};
 const limit=Math.max(3,Math.min(12,noise+3));
 const seen=new Uint8Array(n),queue=new Int32Array(n);let head=0,tail=0;
 const visit=i=>{if(seen[i]||alpha[i])return;if(input[i*4+3]>=32&&(transparent||distance(i)>limit))return;seen[i]=1;queue[tail++]=i;};
 for(const i of edge)visit(i);
 while(head<tail){const i=queue[head++],xx=i%w,yy=(i/w)|0;if(xx)visit(i-1);if(xx<w-1)visit(i+1);if(yy)visit(i-w);if(yy<h-1)visit(i+w);}
 // Only source foreground connected to the retained product is counted.
 // This ignores detached decorative badges while detecting missing pale tops.
 const connected=new Uint8Array(n);head=tail=0;
 for(let i=0;i<n;i++)if(alpha[i]){connected[i]=1;queue[tail++]=i;}
 const add=i=>{if(connected[i]||seen[i]||input[i*4+3]<32)return;connected[i]=1;queue[tail++]=i;};
 while(head<tail){const i=queue[head++],xx=i%w,yy=(i/w)|0;if(xx)add(i-1);if(xx<w-1)add(i+1);if(yy)add(i-w);if(yy<h-1)add(i+w);}
 // Ignore narrow JPEG/AVIF ringing at the existing silhouette. The independent
 // mask must show a substantial missing region beyond this small edge band.
 const near=new Uint8Array(n);head=tail=0;
 for(let i=0;i<n;i++)if(alpha[i]){near[i]=1;queue[tail++]=i;}
 const radius=Math.max(4,Math.min(12,Math.ceil(Math.max(w,h)*.025)));
 while(head<tail){const i=queue[head++],d=near[i],xx=i%w,yy=(i/w)|0;if(d>radius)continue;const push=j=>{if(!near[j]){near[j]=d+1;queue[tail++]=j;}};if(xx)push(i-1);if(xx<w-1)push(i+1);if(yy)push(i-w);if(yy<h-1)push(i+w);}
 let lost=0,paleLost=0;for(let i=0;i<n;i++)if(connected[i]&&!near[i]){lost++;if(Math.min(input[i*4],input[i*4+1],input[i*4+2])>=205)paleLost++;}
 if(lost>Math.max(18,kept*.065)||paleLost>Math.max(12,kept*.035))return {ok:false,reason:'product-pixels-removed'};
 // A deep gap in a wide top edge can indicate a missing white label even
 // where its color is indistinguishable from the background. Flag only a
 // substantial concavity surrounded by the product, not normal thin edges.
 const tops=new Int32Array(width).fill(height);let first=width,last=-1;
 for(let xx=0;xx<width;xx++)for(let yy=0;yy<height;yy++)if(pixels[(yy*width+xx)*4+3]>=32){tops[xx]=yy;first=Math.min(first,xx);last=Math.max(last,xx);break;}
 const span=last-first+1;
 if(span>=24&&height>=40){
  const band=Math.max(2,Math.floor(span*.12)),left=med(Array.from(tops.slice(first,first+band))),right=med(Array.from(tops.slice(last-band+1,last+1))),mid=med(Array.from(tops.slice(first+Math.floor(span*.25),first+Math.ceil(span*.75))));
  if(Math.min(left,right)<height*.17&&Math.max(left,right)<height*.30&&mid-Math.max(left,right)>height*.17)return {ok:false,reason:'possible-missing-package-top'};
 }
 return {ok:true,reason:'integrity-checked'};
}
return {requiresOriginalPhoto,inspectCutout};
})();

modules["product-tools.js"]=(()=>{
const {finishPhotoCrop,trimAlphaNoise}=modules["photo-analyzer-v196.mjs"];
const {cleanRetailerLayout,neutralStudioGradient}=modules["catalog-artwork-v172.mjs"];
const {reportedPhotoProfile,reportedPhotoCrop,zoomReportedPhoto}=modules["catalog-photo-v175.mjs"];
const {stripCatalogArtwork,gradientMarginCrop,adaptiveStudioCrop}=modules["catalog-artifacts-v177.mjs"];
const {normalizeCatalogPhotoBounds,normalizeDisplayResult}=modules["catalog-normalize-v176.mjs"];
const {safeMarginCrop}=modules["catalog-zoom-v173.mjs"];
const {inspectCutout}=modules["cutout-integrity-v170.mjs"];
/** Shared product validation, matching, and on-device photo preparation. No AI service or secret key needed. */
const digitsOnly=value=>/^\d+$/.test(String(value||'').trim());
function validGtin(value){
 const digits=String(value||'').trim();if(!/^(\d{8}|\d{12}|\d{13}|\d{14})$/.test(digits))return false;
 const nums=[...digits].map(Number),check=nums.pop();let sum=0,weight=3;
 for(let i=nums.length-1;i>=0;i--){sum+=nums[i]*weight;weight=weight===3?1:3}
 return (10-(sum%10))%10===check;
}
/** Verified UPC-A / EAN-13 / GTIN-14 can have leading-zero representations.
 * Never compare arbitrary barcode suffixes or invalid check digits. */
function barcodeEquivalent(a,b){
 const x=String(a||'').trim(),y=String(b||'').trim();
 if(x===y&&x.length>0)return true; // Exact local SKU, including non-GTIN formats.
 if(!validGtin(x)||!validGtin(y))return false;
 if(x.length===8||y.length===8)return false; // EAN-8 is a separate namespace.
 return x.padStart(14,'0')===y.padStart(14,'0');
}
const packPattern=/\b(?:(\d+)\s*[x×]\s*)?(\d+(?:[.,/]\d+)?)\s*(kg|g|grams?|mg|ml|millilit(?:er|re)s?|l|lit(?:er|re)s?|oz|lbs?|pcs?|pieces?|sachets?)\b(?:\s*[x×]\s*(\d+)\b|\s+(\d+)\s*['’]?s\b)?/i;
const stripProductPack=value=>String(value||'').replace(packPattern,' ').replace(/\s+/g,' ').trim();
function canonicalPack(value){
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
function tokens(s){return String(s||'').normalize('NFKD').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim().split(/\s+/).filter(Boolean)}
/** Never infer exact variant when brand or pack size contradicts. */
function verifyCandidate({name='',brand='',size='',barcode=''},product){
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
async function prepareProductPhoto(file,{removeBackground=false,maxDimension=1440}={}){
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
function isolateCatalogPixels(input,w,h){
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
function catalogRepairProfile(value){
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

function repairCatalogPixels(input,w,h,profile=''){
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

function checkedCatalogPixels(input,w,h,profile=''){
 if(profile)return repairCatalogPixels(input,w,h,profile);
 // Existing remover retained. Pre-crop only detached, confidently separated artwork.
 const layout=cleanRetailerLayout(input,w,h);
 if(layout){
  const r=repairCatalogPixels(layout.pixels,layout.width,layout.height);
  if(r.ok&&inspectCutout(layout.pixels,layout.width,layout.height,r).ok)return {...r,x:r.x+layout.x,y:r.y+layout.y};
 }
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
function catalogDisplayPixels(input,w,h,profile='',allowArtwork=true){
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
async function prepareOnlineCatalogPhoto(blob,profile=''){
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
return {digitsOnly,validGtin,barcodeEquivalent,stripProductPack,canonicalPack,tokens,verifyCandidate,prepareProductPhoto,isolateCatalogPixels,catalogRepairProfile,repairCatalogPixels,checkedCatalogPixels,catalogDisplayPixels,prepareOnlineCatalogPhoto};
})();

module.exports={...modules['product-tools.js'],...modules['cutout-integrity-v170.mjs']};
