// Exact source profiles for screenshots reported in V174. No DB or price changes.
export function reportedPhotoProfile(url){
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
export function reportedPhotoCrop(input,w,h,profile){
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
export function zoomReportedPhoto(input,w,h,region){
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
