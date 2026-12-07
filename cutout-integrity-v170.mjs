// Post-processing safety check only: original segmentation algorithm is unchanged.
export function isImmutableCatalogAsset(url){
 return /^https:\/\/johairahs-bakery-system\.vercel\.app\/catalog-repaired-assets\/[a-f0-9-]{36}-[a-f0-9]{12}\.webp(?:#jhb-photo-rev=[a-f0-9]{32})?$/i.test(String(url||''));
}
export function requiresOriginalPhoto(url){
 return isImmutableCatalogAsset(url)||/^https:\/\/media\.staluciagrocers\.com\/products\/748485150079-Yu3KfwVxz15D2ikY3NHFhgqxbv1y3v\.jpg(?:\?|$)/i.test(String(url||''));
}
export function inspectCutout(input,w,h,result){
 if(!result?.ok)return {ok:false,reason:result?.reason||'uncertain-cutout'};
 const {x,y,width,height,pixels}=result;
 if(!Number.isInteger(x)||!Number.isInteger(y)||x<0||y<0||x+width>w||y+height>h||pixels.length!==width*height*4)return {ok:false,reason:'unmapped-cutout'};
 const n=w*h,alpha=new Uint8Array(n),edge=[];
 let kept=0;
 for(let yy=0;yy<height;yy++)for(let xx=0;xx<width;xx++){const i=(yy+y)*w+xx+x,k=(yy*width+xx)*4;if(pixels[k+3]>=32){alpha[i]=1;kept++;}}
 if(!kept)return {ok:false,reason:'empty-cutout'};
 for(let xx=0;xx<w;xx++){edge.push(xx);edge.push((h-1)*w+xx);}
 for(let yy=1;yy<h-1;yy++){edge.push(yy*w);edge.push(yy*w+w-1);}
 const med=values=>{values.sort((a,b)=>a-b);return values[Math.floor(values.length/2)]};
 const opaque=edge.filter(i=>input[i*4+3]>=240);
 const transparent=edge.length-opaque.length>edge.length*.3;
 const bg=[0,1,2].map(c=>med(opaque.map(i=>input[i*4+c]))||0);
 const distance=i=>Math.max(Math.abs(input[i*4]-bg[0]),Math.abs(input[i*4+1]-bg[1]),Math.abs(input[i*4+2]-bg[2]));
 const ds=opaque.map(distance).sort((a,b)=>a-b),noise=ds[Math.floor(ds.length*.7)]||0;
 // Do not guess a silhouette on complex photographic backgrounds.
 if(!transparent&&noise>18)return {ok:false,reason:'uncertain-source-background'};
 const limit=Math.max(3,Math.min(12,noise+3));
 const seen=new Uint8Array(n),queue=new Int32Array(n);let head=0,tail=0;
 const visit=i=>{if(seen[i]||alpha[i])return;if(input[i*4+3]>=32&&(transparent||distance(i)>limit))return;seen[i]=1;queue[tail++]=i;};
 for(const i of edge)visit(i);
 while(head<tail){const i=queue[head++],xx=i%w,yy=(i/w)|0;if(xx)visit(i-1);if(xx<w-1)visit(i+1);if(yy)visit(i-w);if(yy<h-1)visit(i+w);}
 // Only source foreground connected to the retained product is counted.
 // This ignores detached decorative badges while detecting missing pale tops.
 const connected=new Uint8Array(n);head=tail=0;
 for(let i=0;i<n;i++)if(alpha[i]){connected[i]=1;queue[tail++]=i;}
 const add=i=>{if(connected[i]||seen[i]||input[i*4+3]<32)return;connected[i]=1;queue[tail++]=i;};
 while(head<tail){const i=queue[head++],xx=i%w,yy=(i/w)|0;if(xx)add(i-1);if(xx<w-1)add(i+1);if(yy)add(i-w);if(yy<h-1)add(i+w);}
 // Ignore narrow JPEG/AVIF ringing at the existing silhouette. The independent
 // mask must show a substantial missing region beyond this small edge band.
 const near=new Uint8Array(n);head=tail=0;
 for(let i=0;i<n;i++)if(alpha[i]){near[i]=1;queue[tail++]=i;}
 const radius=Math.max(4,Math.min(12,Math.ceil(Math.max(w,h)*.025)));
 while(head<tail){const i=queue[head++],d=near[i],xx=i%w,yy=(i/w)|0;if(d>radius)continue;const push=j=>{if(!near[j]){near[j]=d+1;queue[tail++]=j;}};if(xx)push(i-1);if(xx<w-1)push(i+1);if(yy)push(i-w);if(yy<h-1)push(i+w);}
 let lost=0,paleLost=0;for(let i=0;i<n;i++)if(connected[i]&&!near[i]){lost++;if(Math.min(input[i*4],input[i*4+1],input[i*4+2])>=205)paleLost++;}
 if(lost>Math.max(18,kept*.065)||paleLost>Math.max(12,kept*.035))return {ok:false,reason:'product-pixels-removed'};
 // A deep gap in a wide top edge can indicate a missing white label even
 // where its color is indistinguishable from the background. Flag only a
 // substantial concavity surrounded by the product, not normal thin edges.
 const tops=new Int32Array(width).fill(height);let first=width,last=-1;
 for(let xx=0;xx<width;xx++)for(let yy=0;yy<height;yy++)if(pixels[(yy*width+xx)*4+3]>=32){tops[xx]=yy;first=Math.min(first,xx);last=Math.max(last,xx);break;}
 const span=last-first+1;
 if(span>=24&&height>=40){
  const band=Math.max(2,Math.floor(span*.12)),left=med(Array.from(tops.slice(first,first+band))),right=med(Array.from(tops.slice(last-band+1,last+1))),mid=med(Array.from(tops.slice(first+Math.floor(span*.25),first+Math.ceil(span*.75))));
  if(Math.min(left,right)<height*.17&&Math.max(left,right)<height*.30&&mid-Math.max(left,right)>height*.17)return {ok:false,reason:'possible-missing-package-top'};
 }
 return {ok:true,reason:'integrity-checked'};
}
