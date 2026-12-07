import sharp from 'sharp';
import {protectedCatalogPixels,verifyProtectedPixels,sensitivePhotoName} from '../catalog-media-v169.mjs';
const samples=[
 ['Great Taste White Crema 50g','https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTA2WPu76cjIshDxDbXki52WQxZpRI7Z8hqGELYBozjRw&s=10'],
 ['Smart Dishwashing Paste Kalamansi 400g','https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT87nsIB9YdiA3FLb2yKqhvHMAMHy1dXSE74ndxwM7yXA&s=10'],
 ['Coke Mismo 290mL','https://down-ph.img.susercontent.com/file/ph-11134207-7ras8-m1xlc0tpatet33'],
 ['Lampein Baby Diaper Large','https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQFS4xrZiGJD41O8zSyf0bioMBri3G40cYyd2_8gcxqDA&s=10'],
 ['Nature Spring 10L Water','https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSe995lKeN_pZu9UVRuVJGp8v2Ljj4AuZsvkhj0aJ97oA&s=10'],
 ['Rebisco Crackers Plain','https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT4jq7EXuYdLlLZeRHC_6H6Ux8YcurS6BjUOJ3ZaoK3Jg&s=10']
];
const totals={checked:0,unavailable:0,isolated:0,preserved:0,rejected:0};
for(const [name,url] of samples){
 try{
  const response=await fetch(url,{signal:AbortSignal.timeout(9000),redirect:'error'});
  if(!response.ok)throw Error('HTTP '+response.status);
  const bytes=Buffer.from(await response.arrayBuffer());
  if(bytes.length>3800000)throw Error('source exceeds processing budget');
  const im=sharp(bytes,{limitInputPixels:20000000});
  const meta=await im.metadata();
  const {data,info}=await im.resize({width:800,height:800,fit:'inside',withoutEnlargement:true}).ensureAlpha().raw().toBuffer({resolveWithObject:true});
  const p=new Uint8ClampedArray(data);
  const r=protectedCatalogPixels(p,info.width,info.height,{sensitive:sensitivePhotoName(name)});
  const valid=verifyProtectedPixels(p,info.width,info.height,r);
  totals.checked++;
  if(!valid)totals.rejected++;else if(r.kind==='isolated'||r.kind==='transparent-source')totals.isolated++;else totals.preserved++;
  console.log('catalog-source-sample',JSON.stringify({name,width:meta.width,height:meta.height,result:valid?r.kind:'candidate rejected; original retained',sourcePixelCheck:valid,semanticIdentityVerified:false}));
 }catch(e){totals.unavailable++;console.log('catalog-source-sample',JSON.stringify({name,result:'unavailable',reason:String(e.message).slice(0,160)}))}
}
console.log('catalog-source-sample-summary',JSON.stringify(totals));
console.log('This read-only sample checks candidate pixel preservation, not human visual approval or product identity. No catalog records or photos were modified.');
