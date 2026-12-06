// V172: conservative display-only cleanup of detached retailer artwork.
function bounds(parts){return {l:Math.min(...parts.map(p=>p.l)),r:Math.max(...parts.map(p=>p.r)),t:Math.min(...parts.map(p=>p.t)),b:Math.max(...parts.map(p=>p.b))}}
function crop(input,w,h,box,pad){
 const x=Math.max(0,box.l-pad),y=Math.max(0,box.t-pad),width=Math.min(w,box.r+pad+1)-x,height=Math.min(h,box.b+pad+1)-y;
 const pixels=new Uint8ClampedArray(width*height*4);
 for(let row=0;row<height;row++){const start=((y+row)*w+x)*4;pixels.set(input.subarray(start,start+width*4),row*width*4)}
 return {pixels,width,height,x,y};
}
export function cleanRetailerLayout(input,w,h){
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
export function neutralStudioGradient(input,w,h){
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
