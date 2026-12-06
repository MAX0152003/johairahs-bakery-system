// V196 local computer vision. No model download, API key, network or paid service.
// Crop only verified alpha margins or very consistent light neutral studio margins.
// Preserve all interior pixels and all meaningful separated product components.
function valid(p,w,h){return Number.isInteger(w)&&Number.isInteger(h)&&w>=12&&h>=12&&w*h<=1500000&&p.length===w*h*4}
function perimeter(w,h){const a=[];for(let x=0;x<w;x++)a.push(x,(h-1)*w+x);for(let y=1;y<h-1;y++)a.push(y*w,y*w+w-1);return a}
export function analyzePhotoBounds(p,w,h){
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
export function trimAlphaNoise(p,w,h){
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
export function finishPhotoCrop(result){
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
export function photoPresentationIssue(bounds){
 if(!bounds)return null;
 if(bounds.fill<.80)return 'needs-recrop';
 if(Math.abs(bounds.offsetX)>.12||Math.abs(bounds.offsetY)>.12)return 'off-center';
 return null;
}
