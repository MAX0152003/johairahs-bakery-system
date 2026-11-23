'use strict';
/* Limited same-origin access for product photos already displayed in the catalog.
   Never proxy arbitrary web hosts, private IP addresses or redirected URLs. */
const cache=new Map();
const allow=new Set([
 'down-ph.img.susercontent.com','down-vn.img.susercontent.com',
 'encrypted-tbn0.gstatic.com','images.openfoodfacts.org','images.openbeautyfacts.org',
 'images.openproductsfacts.org','images.openpetfoodfacts.org','static.openfoodfacts.org',
 'static.openbeautyfacts.org','static.openproductsfacts.org',
 'cdn.store-assets.com','store.iloilosupermart.com','media.staluciagrocers.com',
 'ph-live-01.slatic.net','assets.unileversolutions.com','www.milo.com.ph',
 'ddmmw-assets.s3.ap-southeast-1.amazonaws.com',
 'www.rosepharmacy.com','images.freshop.ncrcloud.com','aice.co.id','cdn.buldak.com'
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
 return false;
}
const MAX=2_800_000;
module.exports=async(req,res)=>{
 // Exact-host, bounded image bytes only: allowing cross-origin Canvas checks
 // is safe here and lets the PWA score already-saved Open Facts photos.
 res.setHeader('Access-Control-Allow-Origin','*');
 res.setHeader('Access-Control-Allow-Methods','GET, OPTIONS');
 res.setHeader('Access-Control-Allow-Headers','Accept');
 res.setHeader('Cross-Origin-Resource-Policy','cross-origin');
 const reply=(status,message)=>{res.statusCode=status;res.setHeader('Content-Type','application/json');res.end(JSON.stringify({error:message}))};
 if(req.method==='OPTIONS'){res.statusCode=204;return res.end()}
 if(req.method!=='GET')return reply(405,'Only GET allowed');
 let url;
 try{url=new URL(String(req.query?.url||''));if(!trustedProductPhoto(url))throw Error('untrusted')}catch{return reply(400,'Untrusted image address')}
 const key=url.href,existing=cache.get(key);
 if(existing&&existing.expires>Date.now()){res.statusCode=200;res.setHeader('Content-Type',existing.type);res.setHeader('Cache-Control','public, max-age=300');res.setHeader('X-Content-Type-Options','nosniff');return res.end(existing.bytes)}
 try{
  const response=await fetch(url.href,{redirect:'error',signal:AbortSignal.timeout(6500),headers:{Accept:'image/avif,image/webp,image/png,image/jpeg,image/*;q=0.8','User-Agent':'JohairahsBakery/1.0 product-thumbnail'}});
  const type=(response.headers.get('content-type')||'').split(';')[0].trim().toLowerCase();
  const length=Number(response.headers.get('content-length')||0);
  if(!response.ok||!['image/jpeg','image/png','image/webp'].includes(type)||length>MAX)return reply(415,'Image cannot be processed safely');
  const bytes=Buffer.from(await response.arrayBuffer());
  if(bytes.length===0||bytes.length>MAX)return reply(413,'Image too large');
  if(cache.size>=45)cache.delete(cache.keys().next().value);
  cache.set(key,{bytes,type,expires:Date.now()+300000});
  res.statusCode=200;res.setHeader('Content-Type',type);res.setHeader('Cache-Control','public, max-age=300');res.setHeader('X-Content-Type-Options','nosniff');return res.end(bytes);
 }catch{return reply(502,'Image source unavailable')}
};

module.exports.trustedProductPhoto=trustedProductPhoto;
