// V574: catalog-aware source analysis and non-destructive alpha integrity.
export function packagingContext(p={}) {
 const name=[p.name,p.brand,p.category,p.pack_size].filter(Boolean).join(' ').toLowerCase();
 const grouped=/\b(?:bundle|tie|multipack|pack of|sachets|pieces|pcs)\b|[x×]\s*\d+/.test(String(p.pack_size||'').toLowerCase())||/\b(?:bundle|multipack|pack of)\b/.test(name);
 const pale=/\b(?:white|clear|transparent|milk|water|bleach|flour|rice|salt|sugar|cream|mayonnaise|diaper|tissue)\b/.test(name);
 const solid=!/\b(?:water|clear|transparent|glass|bottle|refill|jar|oil)\b/.test(name);
 return {name:String(p.name||''),brand:String(p.brand||''),pack:String(p.pack_size||''),grouped,pale,solid};
}

export function studioSubject(p,w,h,{grouped=false,pale=false}={}){
 const n=w*h;if(!p||p.length!==n*4||w<32||h<32||n>1048576)return null;
 const white=i=>{const k=i*4;return p[k+3]<24||(Math.min(p[k],p[k+1],p[k+2])>=235&&Math.max(p[k],p[k+1],p[k+2])-Math.min(p[k],p[k+1],p[k+2])<=18)};
 let edge=0,neutral=0;for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(!x||!y||x===w-1||y===h-1){edge++;if(white(y*w+x))neutral++;}
 if(neutral/edge<.65)return null;
 const visited=new Uint8Array(n),q=new Int32Array(n),parts=[];
 for(let i=0;i<n;i++){if(visited[i]||white(i))continue;let a=0,b=1,l=w,r=-1,t=h,bot=-1;const bins=new Map();q[0]=i;visited[i]=1;
  while(a<b){const j=q[a++],x=j%w,y=(j/w)|0,k=j*4;l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);bot=Math.max(bot,y);const bin=(p[k]>>5)*64+(p[k+1]>>5)*8+(p[k+2]>>5);bins.set(bin,(bins.get(bin)||0)+1);
   for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const xx=x+dx,yy=y+dy,k=yy*w+xx;if(xx>=0&&xx<w&&yy>=0&&yy<h&&!visited[k]&&!white(k)){visited[k]=1;q[b++]=k;}}
  }
  if(b>=Math.max(5,n*.0001)){const pw=r-l+1,ph=bot-t+1,flat=Math.max(...bins.values())/b;parts.push({l,r,t,b:bot,pw,ph,area:b,fill:b/(pw*ph),flat});if(parts.length>500)return null;}
 }
 const isFrame=a=>(a.pw>w*.82&&a.ph<h*.035||a.ph>h*.82&&a.pw<w*.035);
 const isRibbon=a=>a.fill>.63&&a.flat>.48&&(a.pw>w*.30&&a.ph<h*.20&&a.pw/a.ph>3||a.ph>h*.30&&a.pw<w*.25&&a.ph/a.pw>3);
 const score=a=>{const cx=(a.l+a.r)/2/w,cy=(a.t+a.b)/2/h;return a.area*(1-.45*Math.min(1,Math.hypot(cx-.5,cy-.5)*1.5));};
 const candidates=parts.filter(a=>!isFrame(a)&&!isRibbon(a)&&a.pw>=w*.12&&a.ph>=h*.13&&a.area>=n*.012).sort((a,b)=>score(b)-score(a));
 const main=candidates[0];if(!main)return null;
 const gap=Math.max(3,Math.round(Math.min(w,h)*.018));
 const overlaps=(a,b)=>a.l<=b.r+gap&&a.r>=b.l-gap&&a.t<=b.b+gap&&a.b>=b.t-gap;
 const product=[main];let box={...main};let changed=true;
 while(changed){changed=false;for(const a of parts){if(product.includes(a)||isFrame(a))continue;if(overlaps(a,box)&&!isRibbon(a)||grouped&&!isRibbon(a)&&a.area>=main.area*.16&&a.pw>=main.pw*.22&&a.ph>=main.ph*.22){product.push(a);box={l:Math.min(box.l,a.l),r:Math.max(box.r,a.r),t:Math.min(box.t,a.t),b:Math.max(box.b,a.b)};changed=true;}}}
 const bw=box.r-box.l+1,bh=box.b-box.t+1;
 const outside=parts.filter(a=>!product.includes(a)&&!overlaps(a,box));
 const decorative=outside.filter(a=>isFrame(a)||isRibbon(a)||(!grouped&&a.area<main.area*.22&&(a.pw<bw*.65||a.ph<bh*.30)&&(a.t<h*.28||a.b>h*.72||a.l<w*.28||a.r>w*.72)));
 // Never cut away another package-shaped component or ambiguous objects.
 if(outside.some(a=>!decorative.includes(a)&&a.area>main.area*.015))return null;
 if(parts.some(a=>!product.includes(a)&&overlaps(a,box)&&isRibbon(a)&&!isFrame(a)))return null;
 const pad=Math.max(3,Math.round(Math.max(bw,bh)*(pale?.065:.035)));
 const l=Math.max(0,box.l-pad),t=Math.max(0,box.t-pad),r=Math.min(w,box.r+pad+1),b=Math.min(h,box.b+pad+1);
 // Every artwork component must be outside the crop, or leave it for review.
 const removable=decorative.filter(a=>a.r<l||a.l>=r||a.b<t||a.t>=b);
 return {l,t,r,b,core:{l:box.l,t:box.t,r:box.r,b:box.b},artwork:removable.length,ambiguous:decorative.length!==removable.length,whiteRatio:neutral/edge};
}

export function guardCatalogMask(original,output,w,h,context={}){
 if(!original||!output||original.length!==w*h*4||output.length!==original.length)return null;
 const out=new Uint8ClampedArray(output),n=w*h;
 for(let i=0;i<n;i++){const k=i*4;if(out[k+3]>original[k+3]||out[k]!==original[k]||out[k+1]!==original[k+1]||out[k+2]!==original[k+2])return null;}
 const subject=studioSubject(original,w,h,context);
 if(subject){
  const box=subject.core,margin=Math.max(2,Math.round(Math.min(box.r-box.l,box.b-box.t)*.035));let strong=0,lost=0;
  const ink=i=>{const k=i*4;return original[k+3]>=128&&(Math.min(original[k],original[k+1],original[k+2])<218||Math.max(original[k],original[k+1],original[k+2])-Math.min(original[k],original[k+1],original[k+2])>28)};
  for(let y=box.t+margin;y<=box.b-margin;y++)for(let x=box.l+margin;x<=box.r-margin;x++){const i=y*w+x;if(ink(i)){strong++;if(out[i*4+3]<96)lost++;}}
  if(strong<20||lost/strong>.035)return null;
  // Preserve holes surrounded by a solid product, including printed white labels.
  if(context.solid&&!context.grouped){const visited=new Uint8Array(n),q=new Int32Array(n);let a=0,b=0;const add=i=>{if(!visited[i]&&out[i*4+3]<128){visited[i]=1;q[b++]=i;}};for(let x=0;x<w;x++){add(x);add((h-1)*w+x);}for(let y=1;y<h-1;y++){add(y*w);add(y*w+w-1);}while(a<b){const i=q[a++],x=i%w,y=(i/w)|0;if(x)add(i-1);if(x<w-1)add(i+1);if(y)add(i-w);if(y<h-1)add(i+w);}
   for(let y=box.t+margin;y<=box.b-margin;y++)for(let x=box.l+margin;x<=box.r-margin;x++){const i=y*w+x;if(!visited[i])out[i*4+3]=original[i*4+3];}
  }
 }
 let clear=0,keep=0;for(let i=3;i<out.length;i+=4){if(out[i]<24)clear++;if(out[i]>127)keep++;}
 return clear>=n*.015&&keep>=n*.025?out:null;
}
