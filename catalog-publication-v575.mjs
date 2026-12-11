// V597: distinguish opaque white fringe from genuine pale packaging using the original.
// Source-connected flat background evidence, never a global white key.
function studioWhiteExterior597(p,w,h){
 const n=w*h;if(!p||p.length!==n*4||Math.min(w,h)<24||n>1048576)return null;
 const edge=[];for(let x=0;x<w;x++)edge.push(x,(h-1)*w+x);for(let y=1;y<h-1;y++)edge.push(y*w,y*w+w-1);
 if(edge.some(i=>p[i*4+3]<250))return null;
 const median=a=>{a.sort((a,b)=>a-b);return a[a.length>>1]};
 const bg=[0,1,2].map(c=>median(edge.map(i=>p[i*4+c])));
 if(Math.min(...bg)<238||Math.max(...bg)-Math.min(...bg)>12)return null;
 const delta=new Uint8Array(n);for(let i=0;i<n;i++){const k=i*4;delta[i]=Math.max(Math.abs(p[k]-bg[0]),Math.abs(p[k+1]-bg[1]),Math.abs(p[k+2]-bg[2]));}
 const noise=edge.map(i=>delta[i]).sort((a,b)=>a-b),q95=noise[Math.floor(noise.length*.95)],q99=noise[Math.floor(noise.length*.99)];
 if(q95>6||q99>12)return null;
 const threshold=Math.min(5,Math.max(2,q95+1)),outside=new Uint8Array(n),queue=new Int32Array(n);let head=0,tail=0;
 const add=i=>{if(!outside[i]&&p[i*4+3]>=250&&delta[i]<=threshold){outside[i]=1;queue[tail++]=i;}};
 for(const i of edge)add(i);
 while(head<tail){const i=queue[head++],x=i%w,y=(i/w)|0;if(x)add(i-1);if(x+1<w)add(i+1);if(y)add(i-w);if(y+1<h)add(i+w);}
 if(tail<n*.08||tail>n*.97)return null;return {outside,delta,bg,threshold};
}
function inkBounds597(p,w,h){
 let l=w,r=-1,t=h,b=-1,count=0;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const k=(y*w+x)*4;if(p[k+3]<224)continue;const lo=Math.min(p[k],p[k+1],p[k+2]),hi=Math.max(p[k],p[k+1],p[k+2]);if(lo>=220&&hi-lo<=24)continue;l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);count++;}
 return {l,r,t,b,width:r-l+1,height:b-t+1,count};
}
export function inspectWhiteHalo597(src,sw,sh,dst,dw,dh,{fine=false}={}){
 if(!src||!dst||src.length!==sw*sh*4||dst.length!==dw*dh*4||dw*dh>1048576)return null;
 const background=studioWhiteExterior597(src,sw,sh);if(!background)return null;
 const sb=inkBounds597(src,sw,sh),db=inkBounds597(dst,dw,dh);
 if(sb.count<50||db.count<40||Math.min(sb.width,sb.height,db.width,db.height)<10)return null;
 const sx=db.width/sb.width,sy=db.height/sb.height;if(Math.abs(Math.log(sx/sy))>.06)return null;
 // Confirm that colored source anchors align before reasoning about white boundaries.
 let anchor=0,matched=0;const step=Math.max(1,Math.floor(Math.min(sb.width,sb.height)/80));
 for(let y=sb.t;y<=sb.b;y+=step)for(let x=sb.l;x<=sb.r;x+=step){const k=(y*sw+x)*4;if(src[k+3]<224||Math.min(src[k],src[k+1],src[k+2])>=205)continue;anchor++;
  const dx=Math.round(db.l+(x-sb.l+.5)*sx-.5),dy=Math.round(db.t+(y-sb.t+.5)*sy-.5);let ok=false;
  for(let yy=Math.max(0,dy-1);yy<=Math.min(dh-1,dy+1)&&!ok;yy++)for(let xx=Math.max(0,dx-1);xx<=Math.min(dw-1,dx+1);xx++){const j=(yy*dw+xx)*4;if(dst[j+3]>=224&&Math.max(Math.abs(src[k]-dst[j]),Math.abs(src[k+1]-dst[j+1]),Math.abs(src[k+2]-dst[j+2]))<=45){ok=true;break;}}
  if(ok)matched++;
 }
 if(anchor<35||matched/anchor<.94)return null;
 // Exterior-connected transparent regions in the cutout. Never consider enclosed
 // white print or a pale lid just because it is white.
 const outside=new Uint8Array(dw*dh),q=new Int32Array(dw*dh);let head=0,tail=0;
 const add=i=>{if(!outside[i]&&dst[i*4+3]<=32){outside[i]=1;q[tail++]=i;}};
 for(let x=0;x<dw;x++){add(x);add((dh-1)*dw+x);}for(let y=1;y<dh-1;y++){add(y*dw);add(y*dw+dw-1);}
 while(head<tail){const i=q[head++],x=i%dw,y=(i/dw)|0;if(x)add(i-1);if(x+1<dw)add(i+1);if(y)add(i-dw);if(y+1<dh)add(i+dw);}
 if(tail<dw*dh*.015)return null;
 const eligible=new Uint8Array(dw*dh);let visible=0;
 for(let y=0;y<dh;y++)for(let x=0;x<dw;x++){
  const i=y*dw+x,k=i*4;if(dst[k+3]<96)continue;visible++;
  const lo=Math.min(dst[k],dst[k+1],dst[k+2]),hi=Math.max(dst[k],dst[k+1],dst[k+2]);if(lo<235||hi-lo>15)continue;
  const xx=Math.round(sb.l+(x-db.l+.5)/sx-.5),yy=Math.round(sb.t+(y-db.t+.5)/sy-.5);
  if(xx<1||yy<1||xx>=sw-1||yy>=sh-1)continue;
  let support=0;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)support+=background.outside[(yy+dy)*sw+xx+dx];
  // Fine audit accepts a narrow source-confirmed boundary only when the mapped center and most surrounding pixels are exterior background.
  if(support===9||fine&&support>=6&&background.outside[yy*sw+xx]&&background.delta[yy*sw+xx]<=2)eligible[i]=1;
 }
 // Only reachable fringe attached to outside alpha, not isolated white product art.
 const fringe=new Uint8Array(dw*dh);head=tail=0;
 const push=i=>{if(!fringe[i]&&eligible[i]){fringe[i]=1;q[tail++]=i;}};
 for(let y=1;y<dh-1;y++)for(let x=1;x<dw-1;x++){const i=y*dw+x;if(eligible[i]&&[i-1,i+1,i-dw,i+dw].some(j=>outside[j]))push(i);}
 while(head<tail){const i=q[head++],x=i%dw,y=(i/dw)|0;if(x)push(i-1);if(x+1<dw)push(i+1);if(y)push(i-dw);if(y+1<dh)push(i+dw);}
 const fraction=tail/Math.max(1,visible);return {fringe,count:tail,fraction,detected:tail>=Math.max(fine?8:10,Math.ceil(visible*(fine?.0006:.0025)))};
}
export function cleanWhiteHalo597(src,sw,sh,dst,dw,dh,options={}){
 const result=inspectWhiteHalo597(src,sw,sh,dst,dw,dh,options);if(!result?.detected)return null;
 // Refuse wholesale erasure; only small, source-confirmed exterior bands.
 if(result.fraction>.20)return null;
 const pixels=new Uint8ClampedArray(dst);
 for(let i=0;i<result.fringe.length;i++)if(result.fringe[i])pixels.fill(0,i*4,i*4+4);
 return {pixels,width:dw,height:dh,removed:result.count};
}

// V596: source-based white studio isolation. No RGB replacement or global white key.
// Require a near-uniform light border and one supported, closed product silhouette.
// A low-contrast package edge is evidence, not automatically background.
export function whiteStudioEvidence(p,w,h,context={}){
 const n=w*h;if(!p||p.length!==n*4||!Number.isInteger(w)||!Number.isInteger(h)||Math.min(w,h)<24||n>1048576)return null;
 const edges=[];for(let x=0;x<w;x++)edges.push(x,(h-1)*w+x);for(let y=1;y<h-1;y++)edges.push(y*w,y*w+w-1);
 for(let i=3;i<p.length;i+=4)if(p[i]<250)return null; // retain genuine existing alpha
 const median=a=>{a.sort((x,y)=>x-y);return a[a.length>>1]};
 const bg=[0,1,2].map(c=>median(edges.map(i=>p[i*4+c])));
 if(Math.min(...bg)<238||Math.max(...bg)-Math.min(...bg)>12)return null;
 const delta=new Uint8Array(n);for(let i=0;i<n;i++){const k=i*4;delta[i]=Math.max(Math.abs(p[k]-bg[0]),Math.abs(p[k+1]-bg[1]),Math.abs(p[k+2]-bg[2]));}
 const noise=edges.map(i=>delta[i]).sort((a,b)=>a-b),q95=noise[Math.floor(noise.length*.95)],q99=noise[Math.floor(noise.length*.99)];
 if(q95>5||q99>10)return null;
 const weak=q99<=1?2:Math.max(4,q95+3),strong=Math.max(20,weak*3),seen=new Uint8Array(n),queue=new Int32Array(n);
 let best=null,others=0,allStrong=0;
 for(let i=0;i<n;i++){if(delta[i]>=strong)allStrong++;if(seen[i]||delta[i]<weak)continue;let a=0,b=1,count=0,l=w,t=h,r=-1,bot=-1;queue[0]=i;seen[i]=1;
  while(a<b){const j=queue[a++],x=j%w,y=(j/w)|0;l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);bot=Math.max(bot,y);if(delta[j]>=strong)count++;
   for(let yy=Math.max(0,y-1);yy<=Math.min(h-1,y+1);yy++)for(let xx=Math.max(0,x-1);xx<=Math.min(w-1,x+1);xx++){const k=yy*w+xx;if(!seen[k]&&delta[k]>=weak){seen[k]=1;queue[b++]=k;}}
  }
  if(!best||count>best.count){if(best)others=Math.max(others,best.area);best={count,area:b,l,r,t,b:bot,indices:queue.slice(0,b)};}else others=Math.max(others,b);
 }
 if(!best||best.count<Math.max(24,n*.002)||best.count<allStrong*.985||best.area<n*.012||best.area>n*.86||others>Math.max(8,best.area*.012))return null;
 const {l,r,t,b}=best,bw=r-l+1,bh=b-t+1;
 if(Math.min(bw,bh)<10||l<2||t<2||r>w-3||b>h-3||best.area/(bw*bh)<.32||best.count<best.area*.035)return null;
 const mask=new Uint8Array(n);for(const i of best.indices)mask[i]=1;
 // A flat white label fully enclosed by a solid pack remains part of the object.
 // Never fill genuine openings in multipacks, handles, bags, transparent items.
 const exterior=new Uint8Array(n);let head=0,tail=0;
 const add=i=>{if(!mask[i]&&!exterior[i]){exterior[i]=1;queue[tail++]=i;}};
 for(const i of edges)add(i);
 while(head<tail){const i=queue[head++],x=i%w,y=(i/w)|0;if(x)add(i-1);if(x+1<w)add(i+1);if(y)add(i-w);if(y+1<h)add(i+w);}
 let enclosed=0;for(let i=0;i<n;i++)if(!mask[i]&&!exterior[i])enclosed++;
 const fill=context.solid!==false&&!context.grouped&&!/\b(?:bag|handle|mesh|ring|basket|transparent|clear|glass|water)\b/i.test(context.name||'');
 if(!fill&&enclosed>Math.max(12,best.area*.015))return null;
 if(fill)for(let i=0;i<n;i++)if(!exterior[i])mask[i]=1;
 // Reject weak-only long fringe; the primary silhouette must be substantial.
 let support=0,weakOuter=0;for(let y=t;y<=b;y++)for(let x=l;x<=r;x++){const i=y*w+x;if(!mask[i])continue;support++;if(delta[i]<strong&&[i-1,i+1,i-w,i+w].some(j=>!mask[j]))weakOuter++;}
 if(support>n*.88||weakOuter>Math.max(30,support*.18))return null;
 return {mask,l,r,t,b,bg,delta,weak,strong,support};
}
export function whiteStudioCutout(p,w,h,context={}){
 const e=whiteStudioEvidence(p,w,h,context);if(!e)return null;
 const bw=e.r-e.l+1,bh=e.b-e.t+1,pad=Math.max(4,Math.ceil(Math.max(bw,bh)*.075)),width=bw+2*pad,height=bh+2*pad;
 const pixels=new Uint8ClampedArray(width*height*4);
 for(let y=e.t;y<=e.b;y++)for(let x=e.l;x<=e.r;x++){const i=y*w+x;if(!e.mask[i])continue;const j=((y-e.t+pad)*width+x-e.l+pad)*4;pixels.set(p.subarray(i*4,i*4+4),j);}
 return {pixels,width,height,x:e.l-pad,y:e.t-pad};
}

// V575 independent source-to-output gate.
export function sourceCutoutQA(src,sw,sh,dst,dw,dh,context={},subject=null){
 const fail=reason=>({ok:false,reason});
 if(!src||!dst||src.length!==sw*sh*4||dst.length!==dw*dh*4||Math.min(sw,sh,dw,dh)<16)return fail('invalid-image');
 const ink=(p,i)=>{const k=i*4;return p[k+3]>=224&&(Math.min(p[k],p[k+1],p[k+2])<220||Math.max(p[k],p[k+1],p[k+2])-Math.min(p[k],p[k+1],p[k+2])>24)};
 const full=(w,h)=>({l:0,t:0,r:w-1,b:h-1});
 const bounds=(p,w,h,region)=>{let l=w,t=h,r=-1,b=-1,n=0;for(let y=region.t;y<=region.b;y++)for(let x=region.l;x<=region.r;x++)if(ink(p,y*w+x)){l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);n++;}return {l,t,r,b,n,width:r-l+1,height:b-t+1}};
 const halo=inspectWhiteHalo597(src,sw,sh,dst,dw,dh);if(halo?.detected)return fail('white-background-halo');
 const white=whiteStudioEvidence(src,sw,sh,context);
 const sb=bounds(src,sw,sh,white?full(sw,sh):subject?.core||full(sw,sh)),db=bounds(dst,dw,dh,full(dw,dh));
 if(sb.n<50||db.n<40||Math.min(sb.width,sb.height,db.width,db.height)<10)return fail('missing-product-detail');
 let edge=0,neutral=0;for(let y=0;y<sh;y++)for(let x=0;x<sw;x++)if(x===0||y===0||x===sw-1||y===sh-1){edge++;const k=(y*sw+x)*4;if(src[k+3]<24||Math.min(src[k],src[k+1],src[k+2])>=230&&Math.max(src[k],src[k+1],src[k+2])-Math.min(src[k],src[k+1],src[k+2])<=20)neutral++;}
 if(!subject&&neutral/edge<.65)return fail('ambiguous-source-boundary');
 const sx=db.width/sb.width,sy=db.height/sb.height;if(Math.abs(Math.log(sx/sy))>.13)return fail('distorted-or-clipped-silhouette');
 const rowL=new Int32Array(sh).fill(sw),rowR=new Int32Array(sh).fill(-1),colT=new Int32Array(sw).fill(sh),colB=new Int32Array(sw).fill(-1);
 for(let y=sb.t;y<=sb.b;y++)for(let x=sb.l;x<=sb.r;x++)if(ink(src,y*sw+x)){rowL[y]=Math.min(rowL[y],x);rowR[y]=Math.max(rowR[y],x);colT[x]=Math.min(colT[x],y);colB[x]=Math.max(colB[x],y);}
 const core=(x,y)=>x>=rowL[y]+2&&x<=rowR[y]-2&&y>=colT[x]+2&&y<=colB[x]-2;
 let strong=0,lost=0,pale=0,paleLost=0,changed=0;
 const step=Math.max(1,Math.floor(Math.min(sb.width,sb.height)/140));
 for(let y=sb.t;y<=sb.b;y+=step)for(let x=sb.l;x<=sb.r;x+=step){
  const i=(y*sw+x)*4,heavy=ink(src,y*sw+x),inner=core(x,y);if((!heavy&&!inner)||src[i+3]<224)continue;
  const dx=Math.round(db.l+(x-sb.l+.5)*sx-.5),dy=Math.round(db.t+(y-sb.t+.5)*sy-.5);let best=Infinity,bestAlpha=0,central=0;
  for(let yy=Math.max(0,dy-1);yy<=Math.min(dh-1,dy+1);yy++)for(let xx=Math.max(0,dx-1);xx<=Math.min(dw-1,dx+1);xx++){const j=(yy*dw+xx)*4,a=dst[j+3];if(xx===dx&&yy===dy)central=a;bestAlpha=Math.max(bestAlpha,a);if(a>=224)best=Math.min(best,Math.max(Math.abs(src[i]-dst[j]),Math.abs(src[i+1]-dst[j+1]),Math.abs(src[i+2]-dst[j+2])));}
  if(heavy){strong++;if((inner?central:bestAlpha)<224)lost++;if(best>42)changed++;}
  else if(inner&&context.solid!==false&&!context.grouped){pale++;if(central<224||best>36)paleLost++;}
 }
 if(strong<35||lost/strong>.035||changed/strong>.10)return fail('missing-or-faded-package-print');
 if(pale>=15&&paleLost/pale>.045)return fail('white-package-erased');
 // Existing alpha is direct source evidence, including pale lids outside the
 // colored print bounds and translucent packaging. Never re-segment it away.
 let originalClear=0,originalVisible=0;
 for(let i=3;i<src.length;i+=4){if(src[i]<=16)originalClear++;if(src[i]>=64)originalVisible++;}
 if(originalClear>=sw*sh*.05&&originalVisible>=50){
  let supported=0,missing=0;
  const alphaStep=Math.max(1,Math.floor(Math.min(sw,sh)/180));
  for(let y=1;y<sh-1;y+=alphaStep)for(let x=1;x<sw-1;x+=alphaStep){
   const i=(y*sw+x)*4,a=src[i+3];
   if(a<64||[i-4,i+4,i-sw*4,i+sw*4].some(k=>src[k+3]<64))continue;
   supported++;
   const dx=Math.round(db.l+(x-sb.l+.5)*sx-.5),dy=Math.round(db.t+(y-sb.t+.5)*sy-.5);
   let match=false;
   for(let yy=Math.max(0,dy-1);yy<=Math.min(dh-1,dy+1)&&!match;yy++)for(let xx=Math.max(0,dx-1);xx<=Math.min(dw-1,dx+1);xx++){
    const j=(yy*dw+xx)*4;
    if(dst[j+3]>=Math.max(48,a-45)&&Math.max(Math.abs(src[i]-dst[j]),Math.abs(src[i+1]-dst[j+1]),Math.abs(src[i+2]-dst[j+2]))<=42){match=true;break;}
   }
   if(!match)missing++;
  }
  if(supported>=35&&missing>Math.max(3,supported*.015))return fail('existing-alpha-product-detail-removed');
 }
 // Independent low-contrast silhouette check. Colored print alone cannot certify a white lid.
 if(white){
  let paleCount=0,paleMissing=0;
  for(let y=white.t+1;y<white.b;y++)for(let x=white.l+1;x<white.r;x++){
   const i=y*sw+x,k=i*4;if(!white.mask[i]||white.delta[i]>=white.strong||![i-1,i+1,i-sw,i+sw].every(j=>white.mask[j]))continue;
   paleCount++;const dx=Math.round(db.l+(x-sb.l+.5)*sx-.5),dy=Math.round(db.t+(y-sb.t+.5)*sy-.5);
   let matched=false;
   for(let yy=Math.max(0,dy-1);yy<=Math.min(dh-1,dy+1);yy++)for(let xx=Math.max(0,dx-1);xx<=Math.min(dw-1,dx+1);xx++){const j=(yy*dw+xx)*4;if(dst[j+3]>=220&&Math.max(Math.abs(src[k]-dst[j]),Math.abs(src[k+1]-dst[j+1]),Math.abs(src[k+2]-dst[j+2]))<=30)matched=true;}
   if(!matched)paleMissing++;
  }
  if(paleCount>=12&&paleMissing/paleCount>.035)return fail('pale-outline-or-lid-erased');
 }
 let clear=0,opaque=0,visible=0,residue=0,semi=0;
 const tolerance=Math.max(1,Math.round(Math.min(sb.width,sb.height)*.02));
 for(let y=0;y<dh;y++)for(let x=0;x<dw;x++){const a=dst[(y*dw+x)*4+3];if(a<=16){clear++;continue;}visible++;if(a>=224)opaque++;else semi++;const xx=Math.round(sb.l+(x-db.l+.5)/sx-.5),yy=Math.round(sb.t+(y-db.t+.5)/sy-.5);let supported=false;
  if(xx>=sb.l-tolerance&&xx<=sb.r+tolerance&&yy>=sb.t-tolerance&&yy<=sb.b+tolerance){for(let y2=Math.max(sb.t,yy-tolerance);y2<=Math.min(sb.b,yy+tolerance);y2++){if(rowR[y2]>=0&&xx>=rowL[y2]-tolerance&&xx<=rowR[y2]+tolerance){supported=true;break;}}}
  if(white){
   supported=false;for(let y2=Math.max(0,yy-tolerance);y2<=Math.min(sh-1,yy+tolerance)&&!supported;y2++)for(let x2=Math.max(0,xx-tolerance);x2<=Math.min(sw-1,xx+tolerance);x2++)if(white.mask[y2*sw+x2]){supported=true;break;}
  }
  // Existing alpha is stronger than a color-derived bounding box: a pale lid
  // can extend well outside the printed area without being background.
  if(originalClear>=sw*sh*.05&&originalVisible>=50){
   supported=false;for(let y2=Math.max(0,yy-tolerance);y2<=Math.min(sh-1,yy+tolerance)&&!supported;y2++)for(let x2=Math.max(0,xx-tolerance);x2<=Math.min(sw-1,xx+tolerance);x2++)if(src[(y2*sw+x2)*4+3]>=32){supported=true;break;}
  }
  if(!supported)residue++;
 }
 if(clear<dw*dh*.02||opaque<dw*dh*.025)return fail('opaque-background-or-empty-product');
 if(residue/Math.max(1,visible)>.012)return fail('external-residue-or-background-panel');
 if(context.solid!==false&&semi/Math.max(1,visible)>.13)return fail('washed-out-or-ghost-mask');
 return {ok:true,reason:'source-comparison-passed',retained:1-lost/strong};
}

export function studioRescue(src,w,h,subject,context={}){
 if(!subject||subject.ambiguous||context.grouped||context.solid===false)return null;
 const {l,t,r,b}=subject.core;if(r-l<15||b-t<15)return null;
 const ink=(x,y)=>{const i=(y*w+x)*4;return src[i+3]>=224&&(Math.min(src[i],src[i+1],src[i+2])<220||Math.max(src[i],src[i+1],src[i+2])-Math.min(src[i],src[i+1],src[i+2])>24)};
 const rows=new Int32Array(h*2),cols=new Int32Array(w*2);for(let y=0;y<h;y++){rows[2*y]=w;rows[2*y+1]=-1;}for(let x=0;x<w;x++){cols[2*x]=h;cols[2*x+1]=-1;}
 let count=0;for(let y=t;y<=b;y++)for(let x=l;x<=r;x++)if(ink(x,y)){rows[y*2]=Math.min(rows[y*2],x);rows[y*2+1]=Math.max(rows[y*2+1],x);cols[x*2]=Math.min(cols[x*2],y);cols[x*2+1]=Math.max(cols[x*2+1],y);count++;}
 if(count/(r-l+1)/(b-t+1)<.48)return null;
 const pad=Math.max(3,Math.round(Math.max(r-l,b-t)*.035)),x0=Math.max(0,l-pad),y0=Math.max(0,t-pad),x1=Math.min(w,r+pad+1),y1=Math.min(h,b+pad+1),width=x1-x0,height=y1-y0,pixels=new Uint8ClampedArray(width*height*4);
 for(let y=t;y<=b;y++)for(let x=l;x<=r;x++){if(x<rows[y*2]||x>rows[y*2+1]||y<cols[x*2]||y>cols[x*2+1])continue;const a=(y*w+x)*4,k=((y-y0)*width+x-x0)*4;pixels.set(src.subarray(a,a+4),k);}
 return {pixels,width,height};
}

// V983: conservative alternate exterior mask from the untouched white-studio source.
// Exact exterior pixels only; keep the entire interior and reject ambiguous pale outlines via independent QA.
export function exteriorStudioCutout983(src,w,h,context={}){
 const evidence=studioWhiteExterior597(src,w,h);if(!evidence)return null;
 const white=whiteStudioEvidence(src,w,h,context);if(!white)return null;
 const {outside}=evidence;let l=w,t=h,r=-1,b=-1;
 for(let i=0;i<w*h;i++)if(!outside[i]){const x=i%w,y=(i/w)|0;l=Math.min(l,x);t=Math.min(t,y);r=Math.max(r,x);b=Math.max(b,y);}
 if(l<2||t<2||r>w-3||b>h-3||r<l||b<t)return null;
 const pad=Math.max(4,Math.ceil(Math.max(r-l+1,b-t+1)*.075)),width=r-l+1+pad*2,height=b-t+1+pad*2,pixels=new Uint8ClampedArray(width*height*4);
 for(let y=t;y<=b;y++)for(let x=l;x<=r;x++){const i=y*w+x;if(!outside[i])pixels.set(src.subarray(i*4,i*4+4),((y-t+pad)*width+x-l+pad)*4);}
 return {pixels,width,height};
}
