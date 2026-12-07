import sharp from 'sharp';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {protectedCatalogPixels,verifyProtectedPixels,sensitivePhotoName} from '../catalog-media-v169.mjs';
import {inspectCutout} from '../cutout-integrity-v170.mjs';
const rows=JSON.parse(await readFile('tools/catalog-photo-source-batch.json','utf8'));
const out='catalog-repaired-assets';
await mkdir(out,{recursive:true});
const results=[];
const hash=b=>createHash('sha256').update(b).digest('hex');
const processPhoto=async row=>{
 const result={id:row.id,name:row.name,packSize:row.pack_size,barcode:row.barcode,source:row.image_url};
 try{
  const response=await fetch(row.image_url,{signal:AbortSignal.timeout(9000),redirect:'error'});
  if(!response.ok)throw Error('HTTP '+response.status);
  const bytes=Buffer.from(await response.arrayBuffer());
  if(bytes.length>3800000||!bytes.length)throw Error('source size invalid');
  const {data,info}=await sharp(bytes,{limitInputPixels:20000000,failOn:'error'}).rotate().resize({width:1200,height:1200,fit:'inside',withoutEnlargement:true}).ensureAlpha().raw().toBuffer({resolveWithObject:true});
  const p=new Uint8ClampedArray(data);
  const cut=protectedCatalogPixels(p,info.width,info.height,{sensitive:sensitivePhotoName(row.name)});
  result.originalWidth=info.width;result.originalHeight=info.height;result.originalSha256=hash(bytes);
  if(!verifyProtectedPixels(p,info.width,info.height,cut)||!['isolated','transparent-source'].includes(cut.kind)||(cut.kind==='isolated'&&!inspectCutout(p,info.width,info.height,{...cut,ok:true}).ok))throw Error('source preservation or silhouette check inconclusive');
  const pix=Buffer.from(cut.pixels);
  let clear=0,solid=0;for(let i=3;i<pix.length;i+=4){if(pix[i]<8)clear++;if(pix[i]>240)solid++}
  if(clear<8||solid<100||solid/pix.length*4<.05)throw Error('insufficient transparent or opaque area');
  const canvas=await sharp(pix,{raw:{width:cut.width,height:cut.height,channels:4}}).resize(960,960,{fit:'inside',kernel:'lanczos3'}).extend({top:16,bottom:16,left:16,right:16,background:{r:0,g:0,b:0,alpha:0}}).webp({quality:94,alphaQuality:100,effort:4}).toBuffer();
  const meta=await sharp(canvas).metadata();if(!meta.hasAlpha||canvas.length>1500000)throw Error('output failed format or size check');
  const path=row.id+'.webp';await writeFile(out+'/'+path,canvas);
  Object.assign(result,{status:'asset-created',path,sha256:hash(canvas),width:meta.width,height:meta.height,bytes:canvas.length,method:'source-pixel cutout and Lanczos enlargement; no generated labels'});
 }catch(e){result.status='not-replaced';result.reason=String(e.message).slice(0,160)}
 return result;
};
for(let i=0;i<rows.length;i+=10){
 const batch=await Promise.all(rows.slice(i,i+10).map(processPhoto));results.push(...batch);
 console.log('BATCH '+(i/10+1)+' '+JSON.stringify(batch.map(({name,status,reason,width,height})=>({name,status,reason,width,height}))));
 await writeFile(out+'/manifest.json',JSON.stringify(results,null,2)+'\n');
}
console.log('TOTAL '+JSON.stringify({attempted:results.length,created:results.filter(x=>x.status==='asset-created').length,notReplaced:results.filter(x=>x.status!=='asset-created').length}));