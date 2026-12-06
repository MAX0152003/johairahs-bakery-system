// V173: crop verified uniform outer margins without changing any product pixels.
// Retain generous safety margins for pale labels and uncertain silhouettes.
export function safeMarginCrop(input,w,h){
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
