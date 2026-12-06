// V177: conservative poster separation and studio-background cropping.
const bounds=(p,w,h,l=0,t=0,r=w,b=h,visible)=>{let x1=r,y1=b,x2=-1,y2=-1,n=0;for(let y=t;y<b;y++)for(let x=l;x<r;x++)if(visible(y*w+x)){x1=Math.min(x1,x);x2=Math.max(x2,x);y1=Math.min(y1,y);y2=Math.max(y2,y);n++}return {l:x1,r:x2+1,t:y1,b:y2+1,n}};
function slice(p,w,h,l,t,r,b){const width=r-l,height=b-t;if(width<12||height<12)return null;const pixels=new Uint8ClampedArray(width*height*4);for(let y=0;y<height;y++){const k=((y+t)*w+l)*4;pixels.set(p.subarray(k,k+width*4),y*width*4)}return {ok:true,pixels,width,height,x:l,y:t,cropOnly:true};}
function neutral(p,i){const k=i*4;return p[k+3]<24||Math.min(p[k],p[k+1],p[k+2])>=232&&Math.max(p[k],p[k+1],p[k+2])-Math.min(p[k],p[k+1],p[k+2])<=18}
function ink(p,i){return !neutral(p,i)}
// A whitespace-separated solid colored text ribbon, spanning most of one
// axis, is structurally different from a second genuine product package.
export function stripCatalogArtwork(p,w,h){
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
export function gradientMarginCrop(p,w,h){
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
export function adaptiveStudioCrop(p,w,h){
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
