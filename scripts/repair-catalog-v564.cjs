'use strict';
// One-off candidate batch. Originals and approved masters are read-only.
// This intentionally never publishes candidates to the production catalog.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),sharp=require('sharp');
const dir=path.resolve(__dirname,'../catalog-repair-v564'),queue=JSON.parse(fs.readFileSync(path.join(dir,'queue.json'))),approved=JSON.parse(fs.readFileSync(path.resolve(__dirname,'../catalog-repaired-assets/manifest.json'))).filter(x=>x.ownerReview==='approved-locked');
const ids=new Set(approved.map(x=>x.id)),output=path.join(dir,'candidates');fs.mkdirSync(output,{recursive:true});
if(queue.rows.length!==104||ids.size!==110||new Set(queue.rows.map(r=>r.id)).size!==104||queue.rows.some(r=>ids.has(r.id)||!/^[a-f0-9-]{36}$/.test(r.id)))throw Error('Unsafe repair scope');
const hosts=new Set(['encrypted-tbn0.gstatic.com','images.openfoodfacts.org','cdn.store-assets.com','media.staluciagrocers.com','ever.ph','store.iloilosupermart.com','primomart.ph','sukigrocer.com','www.rosepharmacy.com','assets.unileversolutions.com','down-ph.img.susercontent.com','down-vn.img.susercontent.com','admin.merrymartwholesale.com']);
async function load(url){
 if(!url)return null;let u;try{u=new URL(url)}catch{return null}
 if(u.protocol!=='https:'||!hosts.has(u.hostname)||u.username||u.password||u.port)return null;
 try{const r=await fetch(u,{redirect:'error',signal:AbortSignal.timeout(10000),headers:{'User-Agent':'Johairah-Catalog-QC/1.0','Accept':'image/*'}});if(!r.ok||!/^image\//i.test(r.headers.get('content-type')||'')||Number(r.headers.get('content-length')||0)>8000000)return null;const reader=r.body.getReader(),parts=[];let size=0;while(true){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>8000000){await reader.cancel();return null}parts.push(Buffer.from(value))}return Buffer.concat(parts);}catch{return null}
}
// Preserve source RGB. Isolate only neutral exterior connected to the frame;
// keep white interior labels intact. A separate dominant component can remove
// disconnected retailer banners, but ambiguous multipacks are never promoted.
function isolate(input,w,h){
 const n=w*h,seen=new Uint8Array(n),q=new Int32Array(n);let head=0,tail=0;
 const bg=i=>{const k=i*4,a=input[k+3],lo=Math.min(input[k],input[k+1],input[k+2]),hi=Math.max(input[k],input[k+1],input[k+2]);return a<=16||(a>=245&&lo>=241&&hi-lo<=13)};
 const push=i=>{if(!seen[i]&&bg(i)){seen[i]=1;q[tail++]=i}};
 for(let x=0;x<w;x++){push(x);push((h-1)*w+x)}for(let y=0;y<h;y++){push(y*w);push(y*w+w-1)}
 while(head<tail){const i=q[head++],x=i%w,y=(i/w)|0;if(x)push(i-1);if(x<w-1)push(i+1);if(y)push(i-w);if(y<h-1)push(i+w)}
 if(tail<n*.02)return null;
 const visited=new Uint8Array(n),parts=[];for(let i=0;i<n;i++){if(seen[i]||visited[i]||input[i*4+3]<=16)continue;let a=0,b=0,l=w,t=h,r=-1,bot=-1;visited[i]=1;q[b++]=i;while(a<b){const j=q[a++],x=j%w,y=(j/w)|0;l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);bot=Math.max(bot,y);const add=k=>{if(!seen[k]&&!visited[k]&&input[k*4+3]>16){visited[k]=1;q[b++]=k}};if(x)add(j-1);if(x<w-1)add(j+1);if(y)add(j-w);if(y<h-1)add(j+w);}if(b>=4)parts.push({count:b,l,t,r,bot,pixels:q.slice(0,b)});}
 parts.sort((a,b)=>b.count-a.count);const main=parts[0];if(!main||main.count<n*.035||main.r-main.l<12||main.bot-main.t<12)return null;
 const secondary=parts.slice(1).reduce((s,p)=>s+p.count,0);if(secondary>main.count*.35)return null;
 const issues=[];if(secondary>main.count*.012)issues.push('detached-components-excluded-review');
 if(main.l<=1||main.t<=1||main.r>=w-2||main.bot>=h-2)issues.push('package-touches-frame-review');
 const width=main.r-main.l+1,height=main.bot-main.t+1,rgba=Buffer.alloc(width*height*4);
 // Fill only source pixels between observed row extrema to retain white package areas.
 const left=new Int32Array(h).fill(w),right=new Int32Array(h).fill(-1);for(const i of main.pixels){const x=i%w,y=(i/w)|0;left[y]=Math.min(left[y],x);right[y]=Math.max(right[y],x)}
 for(let y=main.t;y<=main.bot;y++){for(let x=left[y];x<=right[y];x++){const k=(y*w+x)*4,j=((y-main.t)*width+x-main.l)*4;input.copy(rgba,j,k,k+4);}}
 return {rgba,width,height,issues};
}
async function repair(row){
 const result={id:row.id,name:row.name,pack:row.pack,source:row.source,legacyLock:row.legacyLock,status:'needs-source',issues:[]};
 if(!row.source&&!row.alternate){result.issues=['missing-original'];return result;}
 if(/pngtree\.com/i.test(row.source||'')){result.issues=['generic-stock-art-not-exact-product'];return result;}
 for(const url of [...new Set([row.alternate,row.source].filter(Boolean))]){
  const data=await load(url);if(!data)continue;
  try{const meta=await sharp(data,{limitInputPixels:20000000}).metadata();if(!meta.width||!meta.height||Math.min(meta.width,meta.height)<60){result.issues=['low-resolution-original'];continue}
   const {data:p,info}=await sharp(data,{limitInputPixels:20000000}).rotate().resize({width:900,height:900,fit:'inside',withoutEnlargement:true}).ensureAlpha().raw().toBuffer({resolveWithObject:true});const cut=isolate(p,info.width,info.height);if(!cut){result.status='needs-source-or-manual-mask';result.issues=['ambiguous-silhouette-or-background'];continue}
   // No stretching: single transparent canvas with proportional object size.
   const b=await sharp(cut.rgba,{raw:{width:cut.width,height:cut.height,channels:4}}).resize({width:840,height:840,fit:'contain',background:{r:0,g:0,b:0,alpha:0}}).extend({top:80,bottom:80,left:80,right:80,background:{r:0,g:0,b:0,alpha:0}}).webp({quality:92,alphaQuality:100}).toBuffer();
   const hash=crypto.createHash('sha256').update(b).digest('hex'),file=row.id+'-'+hash.slice(0,12)+'.webp';fs.writeFileSync(path.join(output,file),b);
   return {...result,status:'candidate-review-required',actualSource:url,originalDimensions:[meta.width,meta.height],originalSha256:crypto.createHash('sha256').update(data).digest('hex'),file,sha256:hash,issues:[...cut.issues,...(Math.max(meta.width,meta.height)<450?['low-resolution-original']:[]),...(/\b(?:water|white|milk|cream|rice|perla|diaper|bleach)\b/i.test(row.name)?['pale-package-check']:[])],gemini:'not-run'};
  }catch{result.status='needs-source-or-manual-mask';result.issues=['decode-or-processing-failed'];}
 }
 return result;
}
(async()=>{const rows=[...queue.rows].sort((a,b)=>Number(b.priority)-Number(a.priority)),reports=[];for(let i=0;i<rows.length;i+=5){const batch=await Promise.all(rows.slice(i,i+5).map(repair));reports.push(...batch);for(const r of batch)console.log(r.status,r.name,r.issues.join(','));}
const summary={total:reports.length,candidates:reports.filter(r=>r.file).length,unresolved:reports.filter(r=>!r.file).length,approvedModified:0,results:reports};fs.writeFileSync(path.join(dir,'results.json'),JSON.stringify(summary,null,2)+'\n');console.log(JSON.stringify({total:summary.total,candidates:summary.candidates,unresolved:summary.unresolved}));})().catch(e=>{console.error(e);process.exitCode=1});
