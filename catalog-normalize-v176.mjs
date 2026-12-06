// V176 global, display-only product bounds normalization.
// This never stretches, erases, or rewrites original pixels or product records.
export function normalizeCatalogPhotoBounds(input,w,h,{alphaOnly=false}={}){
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
export function normalizeDisplayResult(result){
 if(!result?.ok)return result;
 const normalized=normalizeCatalogPhotoBounds(result.pixels,result.width,result.height);
 if(!normalized)return result;
 return {...result,...normalized,x:(result.x||0)+normalized.x,y:(result.y||0)+normalized.y,cropOnly:Boolean(result.cropOnly||normalized.cropOnly)};
}
