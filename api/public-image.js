'use strict';
/* Free and evidence-based image recovery. Never create a fictional branded pack. */
const cache=new Map();
const SOURCES=[
  {name:'Open Food Facts',host:'https://world.openfoodfacts.org'},
  {name:'Open Beauty Facts',host:'https://world.openbeautyfacts.org'},
  {name:'Open Products Facts',host:'https://world.openproductsfacts.org'}
];
const clean=(value,max=130)=>String(value||'').replace(/[\x00-\x1f\x7f]/g,' ').trim().slice(0,max);
const norm=value=>clean(value).toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
const size=value=>{
 const m=String(value||'').match(/(\d+(?:[.,]\d+)?)\s*(kg|g|ml|l|pcs?|pieces?|sachets?)\b/i);
 if(!m)return '';
 let n=Number(m[1].replace(',','.')),unit=m[2].toLowerCase();
 if(unit==='kg'){n*=1000;unit='g'}else if(unit==='l'){n*=1000;unit='ml'}else if(['pc','piece','pieces'].includes(unit))unit='pcs';
 else if(unit==='sachet')unit='sachets';
 return n+unit;
};
const sameName=(a,b)=>{
 const x=norm(a),y=norm(b);
 if(x.length<5||y.length<5)return false;
 if(x===y)return true;
 const tokens=x.split(' ').filter(t=>t.length>2);
 const other=new Set(y.split(' '));
 return tokens.length>=2&&tokens.filter(t=>other.has(t)).length/tokens.length>=.86;
};
const validUrl=input=>{
 try{const url=new URL(String(input||''));return url.protocol==='https:'&&/(^|\.)open(food|beauty|products)facts\.org$/i.test(url.hostname)}
 catch{return false}
};
function match(candidate,name,pack,barcode){
 const image=[candidate.image_front_url,candidate.image_url,candidate.image_front_small_url].find(validUrl);
 if(!image)return null;
 const actualBarcode=clean(candidate.code,20),exactBarcode=/^\d{8,14}$/.test(barcode)&&actualBarcode===barcode;
 const wantedSize=size(pack)||size(name),actualSize=size(candidate.quantity)||size(candidate.product_name);
 const samePack=Boolean(wantedSize&&actualSize&&wantedSize===actualSize);
 const exactName=norm(candidate.product_name)===norm(name);
 if(!exactBarcode&&!(samePack&&sameName(name,candidate.product_name))&&!(exactName&&!wantedSize&&!actualSize))return null;
 return {image_url:image,match_confidence:exactBarcode?'barcode':samePack?'name_and_pack_size':'exact_name',code:actualBarcode};
}
async function sourceLookup(source,name,barcode){
 const fields='code,product_name,brands,quantity,image_url,image_front_url,image_front_small_url';
 const byCode=/^\d{8,14}$/.test(barcode);
 const url=byCode?
   source.host+'/api/v2/product/'+encodeURIComponent(barcode)+'.json?fields='+fields:
   source.host+'/api/v2/search?search_terms='+encodeURIComponent(name)+'&page_size=24&fields='+fields;
 const response=await fetch(url,{headers:{Accept:'application/json','User-Agent':'JohairahsBakery/1.1 (https://johairahs-bakery-system.vercel.app)'},signal:AbortSignal.timeout(5100)});
 if(!response.ok)return [];
 const body=await response.json();
 return Array.isArray(body.products)?body.products:body.product?[body.product]:[];
}
module.exports=async(req,res)=>{
 const send=(status,body)=>{res.statusCode=status;res.setHeader('Content-Type','application/json; charset=utf-8');res.setHeader('Cache-Control','public, max-age=120');res.setHeader('X-Content-Type-Options','nosniff');res.end(JSON.stringify(body))};
 if(req.method!=='GET')return send(405,{error:'Method not allowed'});
 const name=clean(req.query?.name),pack=clean(req.query?.pack,65),barcode=clean(req.query?.barcode,20);
 if(name.length<4&&!/^\d{8,14}$/.test(barcode))return send(400,{error:'Provide a product name or valid barcode'});
 if(barcode&&!/^\d{8,14}$/.test(barcode))return send(400,{error:'Invalid barcode'});
 const key=norm(name)+'|'+size(pack)+'|'+barcode;
 const existing=cache.get(key);if(existing&&existing.expires>Date.now())return send(200,existing.body);
 const results=await Promise.allSettled(SOURCES.map(async source=>({source,products:await sourceLookup(source,name,barcode)})));
 const candidates=[];
 for(const record of results){if(record.status!=='fulfilled')continue;const {source,products}=record.value;
  for(const product of products){
   const checked=match(product,name,pack,barcode);
   if(!checked)continue;
   candidates.push({...checked,image_source:source.name,image_source_url:product.code?source.host+'/product/'+encodeURIComponent(product.code):source.host});
  }
 }
 candidates.sort((a,b)=>(a.match_confidence==='barcode'?3:a.match_confidence==='name_and_pack_size'?2:1)-(b.match_confidence==='barcode'?3:b.match_confidence==='name_and_pack_size'?2:1)).reverse();
 const winner=candidates[0]||{image_url:null,image_source:null,image_source_url:null,match_confidence:'none'};
 if(cache.size>250)cache.delete(cache.keys().next().value);
 cache.set(key,{body:winner,expires:Date.now()+(winner.image_url?3600000:240000)});
 send(200,winner);
};
module.exports._test={size,sameName,validUrl,match};