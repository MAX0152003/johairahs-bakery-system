'use strict';
/* Free automatic public-reference photo lookup; no invented or generated packaging. */
const cache=new Map();
const clean=s=>String(s||'').trim().slice(0,120);
const norm=s=>clean(s).toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const size=s=>{const m=String(s||'').match(/(\d+(?:\.\d+)?)\s*(kg|g|ml|l|pcs?|pieces)\b/i);if(!m)return '';let n=Number(m[1]),u=m[2].toLowerCase();if(u==='kg'){n*=1000;u='g'}if(u==='l'){n*=1000;u='ml'}if(u==='pc'||u==='pieces')u='pcs';return n+u};
const same=(a,b)=>{const x=norm(a).split(' ').filter(x=>x.length>2),y=norm(b).split(' ');return x.length>0&&x.filter(t=>y.includes(t)).length/x.length>=.85};
const valid=s=>/^https:\/\/[^\s]+$/i.test(s||'');
module.exports=async(req,res)=>{
 const respond=(status,obj)=>{res.statusCode=status;res.setHeader('Content-Type','application/json');res.setHeader('Cache-Control','public, max-age=120');res.end(JSON.stringify(obj))};
 if(req.method!=='GET')return respond(405,{error:'Method not allowed'});
 const name=clean(req.query?.name),pack=clean(req.query?.pack),barcode=clean(req.query?.barcode);
 if(name.length<4||!/^[\p{L}\p{N} .+&'()\-_/]+$/u.test(name))return respond(400,{error:'Invalid product name'});
 const key=norm(name)+'|'+size(pack)+'|'+barcode;if(cache.has(key)){const v=cache.get(key);if(v.until>Date.now())return respond(200,v.result)}
 let result={image_url:null,image_source:null,match_confidence:'none'};
 try{
  const fields='code,product_name,brands,quantity,image_url,image_front_url,image_front_small_url';
  const query=/^\d{8,14}$/.test(barcode)?'https://world.openfoodfacts.org/api/v2/product/'+encodeURIComponent(barcode)+'.json?fields='+fields:'https://world.openfoodfacts.org/api/v2/search?search_terms='+encodeURIComponent(name)+'&page_size=30&fields='+fields;
  const response=await fetch(query,{headers:{Accept:'application/json','User-Agent':'JohairahsBakery/1.0 (public product image lookup)'},signal:AbortSignal.timeout(6500)});
  if(response.ok){
   const data=await response.json(),products=Array.isArray(data.products)?data.products:(data.product?[data.product]:[]);
   for(const p of products){
    const url=p.image_front_url||p.image_url||p.image_front_small_url;
    if(!valid(url))continue;
    const exactBarcode=/^\d{8,14}$/.test(barcode)&&p.code===barcode;
    const wantedSize=size(pack)||size(name),foundSize=size(p.quantity)||size(p.product_name);
    if(!exactBarcode&&(!wantedSize||!foundSize||wantedSize!==foundSize||!same(name,p.product_name)))continue;
    result={image_url:url,image_source:'Open Food Facts',image_source_url:p.code?'https://world.openfoodfacts.org/product/'+encodeURIComponent(p.code):'https://world.openfoodfacts.org',match_confidence:exactBarcode?'barcode':'name_and_pack_size'};
    break;
   }
  }
 }catch{}
 if(cache.size>300)cache.delete(cache.keys().next().value);
 cache.set(key,{result,until:Date.now()+(result.image_url?3600000:300000)});
 return respond(200,result);
};
