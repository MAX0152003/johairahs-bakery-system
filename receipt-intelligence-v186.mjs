// V186: projective correction of a user-confirmed convex quadrilateral.
// The original receipt is never altered; output pixels are bilinearly sampled.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export const defaultCorners=()=>[{x:0,y:0},{x:1,y:0},{x:1,y:1},{x:0,y:1}];
export function validCorners(p){
 if(!Array.isArray(p)||p.length!==4||p.some(q=>!Number.isFinite(q.x)||!Number.isFinite(q.y)||q.x<0||q.x>1||q.y<0||q.y>1))return false;
 const cross=(a,b,c)=>(b.x-a.x)*(c.y-b.y)-(b.y-a.y)*(c.x-b.x);
 return p.every((q,i)=>cross(q,p[(i+1)%4],p[(i+2)%4])>.008);
}
export function projectiveMap(p){
 if(!validCorners(p))throw Error('Keep the four corners in clockwise order around the receipt.');
 const [a,b,c,d]=p,dx=b.x-c.x,dy=b.y-c.y,ex=d.x-c.x,ey=d.y-c.y,sx=a.x-b.x+c.x-d.x,sy=a.y-b.y+c.y-d.y,det=dx*ey-ex*dy;
 if(Math.abs(det)<1e-10)throw Error('Receipt corners are too close.');
 const g=(sx*ey-ex*sy)/det,h=(dx*sy-sx*dy)/det,A=b.x-a.x+g*b.x,B=d.x-a.x+h*d.x,D=b.y-a.y+g*b.y,E=d.y-a.y+h*d.y;
 return (u,v)=>{const z=1+g*u+h*v;return {x:(A*u+B*v+a.x)/z,y:(D*u+E*v+a.y)/z}};
}
export function correctedDimensions(p,w,h,max=2400){
 const len=(a,b)=>Math.hypot((a.x-b.x)*w,(a.y-b.y)*h),width=Math.max(len(p[0],p[1]),len(p[3],p[2])),height=Math.max(len(p[0],p[3]),len(p[1],p[2])),scale=Math.min(1,max/Math.max(width,height),Math.sqrt(4000000/(width*height)));
 return {width:Math.max(1,Math.round(width*scale)),height:Math.max(1,Math.round(height*scale))};
}
export function rectifyPixels(input,w,h,p,max=2400){
 if(input.length!==w*h*4||w*h>18000000)throw Error('Image too large for local perspective correction.');
 const map=projectiveMap(p),size=correctedDimensions(p,w,h,max),out=new Uint8ClampedArray(size.width*size.height*4);
 for(let y=0;y<size.height;y++)for(let x=0;x<size.width;x++){
  const q=map((x+.5)/size.width,(y+.5)/size.height),sx=clamp(q.x*w-.5,0,w-1),sy=clamp(q.y*h-.5,0,h-1),ix=Math.floor(sx),iy=Math.floor(sy),fx=sx-ix,fy=sy-iy;
  const a=(iy*w+ix)*4,b=(iy*w+Math.min(w-1,ix+1))*4,c=(Math.min(h-1,iy+1)*w+ix)*4,d=(Math.min(h-1,iy+1)*w+Math.min(w-1,ix+1))*4,k=(y*size.width+x)*4;
  for(let i=0;i<4;i++)out[k+i]=(input[a+i]*(1-fx)+input[b+i]*fx)*(1-fy)+(input[c+i]*(1-fx)+input[d+i]*fx)*fy;
 }return {...size,pixels:out};
}
// V187: conservative quality hints, not a payment or OCR confidence score.
export function receiptQuality(p,w,h){
 if(w<3||h<3||p.length!==w*h*4)return {hint:'Image is too small.',contrast:0,brightness:0};
 let n=0,sum=0,sq=0,edge=0;const lum=i=>(p[i*4]*.299+p[i*4+1]*.587+p[i*4+2]*.114);
 const step=Math.max(1,Math.floor(Math.max(w,h)/180));
 for(let y=0;y<h-step;y+=step)for(let x=0;x<w-step;x+=step){const i=y*w+x,v=lum(i);n++;sum+=v;sq+=v*v;edge+=Math.abs(v-lum(i+step))+Math.abs(v-lum(i+step*w));}
 const brightness=sum/n,contrast=Math.sqrt(Math.max(0,sq/n-brightness*brightness)),detail=edge/(2*n);
 return {brightness,contrast,detail,hint:brightness<65?'Dark image — improve lighting.':contrast<18?'Low contrast — use the clarity filter or retake.':detail<3?'Limited visible detail — check that small text is sharp.':'Check that the full reference, amount and date are visible.'};
}
export function enhanceReceiptPixels(p){const out=new Uint8ClampedArray(p);for(let i=0;i<out.length;i+=4){const v=.299*p[i]+.587*p[i+1]+.114*p[i+2],q=clamp((v-128)*1.25+138,0,255);out[i]=out[i+1]=out[i+2]=q;}return out;}

// Suggest only high-contrast light document boundaries against a dark surround.
// No automatic crop is applied and no text contents are interpreted.
export function suggestDocumentCorners(p,w,h){
 if(w<30||h<30||p.length!==w*h*4||w*h>1000000)return null;
 const light=i=>p[i*4]*.299+p[i*4+1]*.587+p[i*4+2]*.114;
 const border=[];for(let x=0;x<w;x++)border.push(light(x),light((h-1)*w+x));for(let y=1;y<h-1;y++)border.push(light(y*w),light(y*w+w-1));
 border.sort((a,b)=>a-b);if(border[Math.floor(border.length*.85)]>145)return null;
 const threshold=Math.max(165,border[Math.floor(border.length/2)]+55);
 const seen=new Uint8Array(w*h),queue=new Int32Array(w*h);let largest=null;
 for(let i=0;i<w*h;i++){
  if(seen[i]||light(i)<threshold)continue;let start=0,end=1;queue[0]=i;seen[i]=1;let extremes=[null,null,null,null],scores=[Infinity,-Infinity,-Infinity,Infinity];
  while(start<end){const v=queue[start++],x=v%w,y=Math.floor(v/w),q={x:x/(w-1),y:y/(h-1)},s=[q.x+q.y,q.x-q.y,q.x+q.y,q.x-q.y];
   for(let k=0;k<4;k++)if((k===0||k===3)?s[k]<scores[k]:s[k]>scores[k]){scores[k]=s[k];extremes[k]=q;}
   for(const n of [x>0?v-1:-1,x<w-1?v+1:-1,y>0?v-w:-1,y<h-1?v+w:-1])if(n>=0&&!seen[n]&&light(n)>=threshold){seen[n]=1;queue[end++]=n;}
  }
  if(!largest||end>largest.count)largest={count:end,points:extremes};
 }
 if(!largest||largest.count<w*h*.18||largest.count>w*h*.91||!validCorners(largest.points))return null;
 if(largest.points.some(q=>q.x<.005||q.y<.005||q.x>.995||q.y>.995))return null;
 return largest.points;
}
