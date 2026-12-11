'use strict';
/* Limited same-origin access for product photos already displayed in the catalog.
   Never proxy arbitrary web hosts, private IP addresses or redirected URLs. */
const {catalogDisplayPixels,catalogRepairProfile,requiresOriginalPhoto}=require('../lib/catalog-image-engine.cjs');
const cache=new Map();
const allow=new Set([
 'down-ph.img.susercontent.com','down-vn.img.susercontent.com',
 'encrypted-tbn0.gstatic.com','images.openfoodfacts.org','images.openbeautyfacts.org',
 'images.openproductsfacts.org','images.openpetfoodfacts.org','static.openfoodfacts.org',
 'static.openbeautyfacts.org','static.openproductsfacts.org',
 'cdn.store-assets.com','store.iloilosupermart.com','media.staluciagrocers.com',
 'ph-live-01.slatic.net','assets.unileversolutions.com','www.milo.com.ph',
 'ddmmw-assets.s3.ap-southeast-1.amazonaws.com',
 'www.rosepharmacy.com','images.freshop.ncrcloud.com','aice.co.id','cdn.buldak.com','primomart.ph','ever.ph','png.pngtree.com','sukigrocer.com','shopsuki.ph','admin.merrymartwholesale.com'
]);
function trustedProductPhoto(url){
 if(!url||url.protocol!=='https:'||!allow.has(url.hostname)||url.username||url.password||url.port)return false;
 const h=url.hostname,p=url.pathname;
 if(h==='encrypted-tbn0.gstatic.com')return p==='/images'&&url.searchParams.has('q');
 if(h.endsWith('img.susercontent.com'))return p.startsWith('/file/');
 if(h.startsWith('images.open')||h.startsWith('static.open'))return p.startsWith('/images/products/');
 if(h==='cdn.store-assets.com')return /^\/s\/\d+\/i\/\d+\.(?:jpe?g|png|webp)$/i.test(p);
 if(h==='store.iloilosupermart.com')return p.startsWith('/wp-content/uploads/');
 if(h==='media.staluciagrocers.com')return /^\/products\/[A-Za-z0-9_-]+\.(?:jpe?g|png|webp)$/i.test(p);
 if(h==='ph-live-01.slatic.net')return /^\/p\/[a-f0-9]{32}\.(?:jpe?g|png|webp)$/i.test(p);
 if(h==='assets.unileversolutions.com')return p.startsWith('/v1/');
 if(h==='www.milo.com.ph')return p.startsWith('/sites/default/files/');
 if(h.startsWith('ddmmw-assets'))return p.startsWith('/products/');
 if(h==='www.rosepharmacy.com')return p.startsWith('/ph1/wp-content/uploads/');
 if(h==='images.freshop.ncrcloud.com')return /^\/\d{12,}\//.test(p);
 if(h==='aice.co.id')return p.startsWith('/cfind/convert/');
 if(h==='cdn.buldak.com')return p.startsWith('/images/');
 // Only catalog media paths; no arbitrary proxy or private address support.
 if(h==='ever.ph')return /^\/cdn\/shop\/files\/[A-Za-z0-9_-]+\.(?:jpe?g|png|webp)$/i.test(p);
 if(h==='png.pngtree.com')return /^\/png-clipart\/\d{8}\/original\/[A-Za-z0-9_-]+\.png$/i.test(p);
 if(['primomart.ph','sukigrocer.com','shopsuki.ph'].includes(h))return /^\/cdn\/shop\/files\/[A-Za-z0-9_-]{1,180}\.(?:jpe?g|png|webp)$/i.test(p);
 if(h==='admin.merrymartwholesale.com')return /^\/(?:uploads|storage|images|products)\/[A-Za-z0-9_\/-]{1,220}\.(?:jpe?g|png|webp)$/i.test(p)&&!p.includes('//');
 return false;
}
const MAX=3_800_000;
const TYPES=new Set(['image/jpeg','image/png','image/webp','image/avif']);
let sharp;
try{sharp=require('sharp');sharp.cache(false);sharp.concurrency(1)}catch{}
let processing=0;
async function fetchProductImage(initial){
 let url=initial;
 const signal=AbortSignal.timeout(7500);
 for(let hop=0;hop<3;hop++){
  const response=await fetch(url.href,{cache:'no-store',redirect:'manual',signal,headers:{Accept:'image/png,image/jpeg,image/webp,image/avif','User-Agent':'JohairahsBakery/1.1 product-thumbnail'}});
  if([301,302,303,307,308].includes(response.status)){
   const location=response.headers.get('location');await response.body?.cancel();
   if(!location)throw Error('Missing photo redirect');
   url=new URL(location,url);
   if(!trustedProductPhoto(url))throw Error('Untrusted photo redirect');
   continue;
  }
  const type=(response.headers.get('content-type')||'').split(';')[0].trim().toLowerCase();
  if(!response.ok||!TYPES.has(type)||Number(response.headers.get('content-length')||0)>MAX){await response.body?.cancel();throw Error('Photo unavailable')}
  if(!response.body)throw Error('Empty image');
  const reader=response.body.getReader(),parts=[];let size=0;
  try{
   while(true){const {done,value}=await reader.read();if(done)break;
    size+=value.byteLength;if(size>MAX){await reader.cancel();throw Error('Photo too large')}
    parts.push(Buffer.from(value));
   }
  }finally{reader.releaseLock()}
  if(!size)throw Error('Empty photo');
  return {bytes:Buffer.concat(parts,size),type};
 }
 throw Error('Too many redirects');
}
async function cutoutProductImage(bytes,profile=''){
 if(!sharp)return null;
 if(processing>=3)throw Error('Photo queue busy');
 processing++;
 try{
  const {data,info}=await sharp(bytes,{limitInputPixels:20000000,failOn:'error'}).rotate().resize({width:720,height:720,fit:'inside',withoutEnlargement:true}).ensureAlpha().raw().toBuffer({resolveWithObject:true});
  const result=catalogDisplayPixels(data,info.width,info.height,profile);
  if(!result.ok)return null;
  const png=await sharp(Buffer.from(result.pixels),{raw:{width:result.width,height:result.height,channels:4}}).png({compressionLevel:8}).toBuffer();
  return {bytes:png,type:'image/png',cutout:true,cropOnly:!!result.cropOnly};
 }finally{processing--}
}
// V602: independent source QA for the server-side repair queue. No database writes.
async function verifiedProductImage(bytes,profile,product,{pipeline=602}={}){
 if(!sharp)return null;
 const {whiteStudioCutout,sourceCutoutQA,inspectWhiteHalo597,cleanWhiteHalo597,exteriorStudioCutout983}=await import('../catalog-publication-v575.mjs');
 const {packagingContext,studioSubject}=await import('../catalog-subject-v574.mjs');
 const context=packagingContext(product),s=await sharp(bytes,{limitInputPixels:20000000,failOn:'error'}).rotate().resize({width:720,height:720,fit:'inside',withoutEnlargement:true}).ensureAlpha().raw().toBuffer({resolveWithObject:true}),w=s.info.width,h=s.info.height;
 const subject=studioSubject(s.data,w,h,context);
 // No automatic publication for promotional collages or ambiguous/multiple subjects.
 if(subject?.artwork||subject?.ambiguous)return null;
 const pass=(p,dw,dh)=>sourceCutoutQA(s.data,w,h,p,dw,dh,context,subject).ok&&!inspectWhiteHalo597(s.data,w,h,p,dw,dh,{fine:context.solid&&!context.pale&&!context.grouped})?.detected;
 const options={fine:context.solid&&!context.pale&&!context.grouped};
 const accept=async candidate=>{
  if(!candidate)return null;
  if(!pass(candidate.pixels,candidate.width,candidate.height)){
   const corrected=cleanWhiteHalo597(s.data,w,h,candidate.pixels,candidate.width,candidate.height,options);
   if(!corrected||!pass(corrected.pixels,corrected.width,corrected.height))return null;candidate=corrected;
  }
  const raw={width:candidate.width,height:candidate.height,channels:4};
  let png=await sharp(Buffer.from(candidate.pixels),{raw}).png({compressionLevel:9,palette:false}).toBuffer();
  if(pipeline===983&&png.length>100000){
   // Reduce only when necessary, revalidate the encoded pixels, and never shrink a detailed original below 320px.
   for(const max of [560,440,360,320]){if(Math.max(raw.width,raw.height)<=max)continue;
    const d=await sharp(Buffer.from(candidate.pixels),{raw}).resize({width:max,height:max,fit:'inside',withoutEnlargement:true}).ensureAlpha().raw().toBuffer({resolveWithObject:true});
    if(!pass(d.data,d.info.width,d.info.height))continue;
    const compact=await sharp(d.data,{raw:{width:d.info.width,height:d.info.height,channels:4}}).png({compressionLevel:9,palette:false}).toBuffer();
    if(compact.length<=100000){png=compact;break;}
   }
  }
  if(png.length>(pipeline===983?100000:350000))return null;
  return {bytes:png,type:'image/png',cutout:true,verified:true,pipeline};
 };
 for(const candidate of [whiteStudioCutout(s.data,w,h,context),exteriorStudioCutout983(s.data,w,h,context)]){const output=await accept(candidate);if(output)return output;}
 const legacy=await cutoutProductImage(bytes,profile);if(!legacy||legacy.cropOnly)return null;
 const d=await sharp(legacy.bytes).ensureAlpha().raw().toBuffer({resolveWithObject:true});
 return await accept({pixels:d.data,width:d.info.width,height:d.info.height});
}
function send(res,entry){
 res.statusCode=200;res.setHeader('Content-Type',entry.type);res.setHeader('Cache-Control',entry.cutout?'public, max-age=86400':'public, max-age=300');
 res.setHeader('X-Content-Type-Options','nosniff');
 if(entry.cutout)res.setHeader('X-Product-Cutout',entry.cropOnly?'normalized':'transparent');if(entry.verified)res.setHeader('X-JHB-Source-QA',entry.pipeline===983?'v983-passed':'v602-passed');
 return res.end(entry.bytes);
}
module.exports=async(req,res)=>{
 res.setHeader('Access-Control-Allow-Origin','*');
 res.setHeader('Access-Control-Allow-Methods','GET, OPTIONS');
 res.setHeader('Access-Control-Allow-Headers','Accept');
 res.setHeader('Access-Control-Expose-Headers','X-Product-Cutout');
 res.setHeader('Cross-Origin-Resource-Policy','cross-origin');
 const reply=(status,message)=>{res.statusCode=status;res.setHeader('Content-Type','application/json');res.setHeader('Cache-Control','no-store');res.end(JSON.stringify({error:message}))};
 if(req.method==='OPTIONS'){res.statusCode=204;return res.end()}
 if(req.method!=='GET')return reply(405,'Only GET allowed');
 if(String(req.query?.health||'')==='983'){res.statusCode=sharp?200:503;res.setHeader('Content-Type','application/json');res.setHeader('Cache-Control','no-store');return res.end(JSON.stringify({pipeline:983,ready:Boolean(sharp)}));}
 let url;
 try{const raw=String(req.query?.url||'');if(raw.length>2048)throw Error('too long');url=new URL(raw);if(!trustedProductPhoto(url))throw Error('untrusted')}catch{return reply(400,'Untrusted image address')}
 const pipeline=String(req.query?.verified||'')==='983'?983:602,verified=['602','983'].includes(String(req.query?.verified||'')),wantsCutout=verified||String(req.query?.cutout||'')==='1',inspect=String(req.query?.inspect||'')==='1';
 if(wantsCutout&&!sharp)return reply(503,'Browser photo processing available');
 const profile=catalogRepairProfile(url.href);
 if(wantsCutout&&requiresOriginalPhoto(url.href))return reply(422,'Original photo protected');
 const rev=/^[a-z0-9]{1,40}$/i.test(String(req.query?.rev||''))?String(req.query.rev):'';
 const product={name:String(req.query?.name||'').slice(0,200),pack_size:String(req.query?.pack||'').slice(0,80),brand:String(req.query?.brand||'').slice(0,100)};const key=(verified?'verified-v'+pipeline+':'+JSON.stringify(product)+':':wantsCutout?'cutout-integrity-v196:':'original:')+url.href+'|'+rev,existing=cache.get(key);
 if(!inspect&&existing&&existing.expires>Date.now())return send(res,existing);
 try{
  const rawKey='original:'+url.href+'|'+rev;
  let original=cache.get(rawKey);
  if(!original||original.expires<Date.now()){
   original=await fetchProductImage(url);original.expires=Date.now()+300000;
   if(cache.size>=24)cache.delete(cache.keys().next().value);
   cache.set(rawKey,original);
  }
  if(inspect){
   if(!sharp)return reply(503,'Image inspection unavailable');
   const meta=await sharp(original.bytes,{limitInputPixels:20000000}).metadata();
   const preview=await sharp(original.bytes,{limitInputPixels:20000000}).rotate().resize({width:320,height:320,fit:'inside',withoutEnlargement:true}).png().toBuffer();
   const normalized=await cutoutProductImage(original.bytes,profile);
   const after=normalized?await sharp(normalized.bytes).resize({width:320,height:320,fit:'inside',withoutEnlargement:true}).png().toBuffer():null;
   res.statusCode=200;res.setHeader('Content-Type','application/json');res.setHeader('Cache-Control','no-store');
   return res.end(JSON.stringify({width:meta.width,height:meta.height,profile,processed:!!normalized,sourcePreview:preview.toString('base64'),resultPreview:after?after.toString('base64'):null}));
  }
  if(!wantsCutout)return send(res,original);
  const result=verified?await verifiedProductImage(original.bytes,profile,product,{pipeline}):await cutoutProductImage(original.bytes,profile);
  if(!result)return reply(422,'Background cannot be separated reliably');
  result.expires=Date.now()+86400000;
  if(cache.size>=24)cache.delete(cache.keys().next().value);
  cache.set(key,result);
  return send(res,result);
 }catch{return reply(502,'Image source or processor temporarily unavailable')}
};
module.exports.trustedProductPhoto=trustedProductPhoto;
module.exports.cutoutProductImage=cutoutProductImage;
module.exports.verifiedProductImage=verifiedProductImage;
