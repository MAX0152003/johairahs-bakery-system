// V575 independent source-to-output gate.
export function sourceCutoutQA(src,sw,sh,dst,dw,dh,context={},subject=null){
 const fail=reason=>({ok:false,reason});
 if(!src||!dst||src.length!==sw*sh*4||dst.length!==dw*dh*4||Math.min(sw,sh,dw,dh)<16)return fail('invalid-image');
 const ink=(p,i)=>{const k=i*4;return p[k+3]>=224&&(Math.min(p[k],p[k+1],p[k+2])<220||Math.max(p[k],p[k+1],p[k+2])-Math.min(p[k],p[k+1],p[k+2])>24)};
 const full=(w,h)=>({l:0,t:0,r:w-1,b:h-1});
 const bounds=(p,w,h,region)=>{let l=w,t=h,r=-1,b=-1,n=0;for(let y=region.t;y<=region.b;y++)for(let x=region.l;x<=region.r;x++)if(ink(p,y*w+x)){l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);n++;}return {l,t,r,b,n,width:r-l+1,height:b-t+1}};
 const sb=bounds(src,sw,sh,subject?.core||full(sw,sh)),db=bounds(dst,dw,dh,full(dw,dh));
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
 let clear=0,opaque=0,visible=0,residue=0,semi=0;
 const tolerance=Math.max(1,Math.round(Math.min(sb.width,sb.height)*.02));
 for(let y=0;y<dh;y++)for(let x=0;x<dw;x++){const a=dst[(y*dw+x)*4+3];if(a<=16){clear++;continue;}visible++;if(a>=224)opaque++;else semi++;const xx=Math.round(sb.l+(x-db.l+.5)/sx-.5),yy=Math.round(sb.t+(y-db.t+.5)/sy-.5);let supported=false;
  if(xx>=sb.l-tolerance&&xx<=sb.r+tolerance&&yy>=sb.t-tolerance&&yy<=sb.b+tolerance){for(let y2=Math.max(sb.t,yy-tolerance);y2<=Math.min(sb.b,yy+tolerance);y2++){if(rowR[y2]>=0&&xx>=rowL[y2]-tolerance&&xx<=rowR[y2]+tolerance){supported=true;break;}}}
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
