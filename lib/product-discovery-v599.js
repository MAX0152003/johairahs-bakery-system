'use strict';
// V599: public identity references only, no approved prices, no speculative GTINs.
const {clean,packKey,productSize,publicImageUrl}=require('./public-product-match.js');
const {gtinValid}=require('./citimart-photos.js');
const valid=x=>typeof x==='string'&&/^(?:\d{8}|\d{12,14})$/.test(x)&&gtinValid(x);
function forms(code){if(!valid(code))return [];if(code.length===8)return [code];const k=code.padStart(14,'0');return [...new Set([code,...[12,13,14].map(n=>k.slice(-n)).filter(x=>valid(x)&&x.padStart(14,'0')===k)])];}
const same=(a,b)=>forms(a).includes(b);
const domains={food:['Open Food Facts','openfoodfacts.org'],beauty:['Open Beauty Facts','openbeautyfacts.org'],petfood:['Open Pet Food Facts','openpetfoodfacts.org'],product:['Open Products Facts','openproductsfacts.org']};
function factReference(product,code){
 if(!product||!same(code,String(product.code||'')))return null;
 const name=clean(product.product_name_en||product.product_name,160),kind=String(product.product_type||'');
 if(!name||!domains[kind])return null;
 const [source,domain]=domains[kind],source_url='https://world.'+domain+'/product/'+product.code;
 const img=publicImageUrl(product.image_front_url||product.image_url);
 return {code:String(product.code),product_name:name,brands:clean(Array.isArray(product.brands)?product.brands.join(', '):product.brands,100),quantity:clean(product.quantity,48),categories:clean(product.categories,150),description:clean(product.generic_name,300),image_url:img,image_front_small_url:publicImageUrl(product.image_front_small_url),source,source_url,image_source:img?source:'',image_source_url:img?source_url:'',country_ph:Array.isArray(product.countries_tags)&&product.countries_tags.includes('en:philippines'),public_price:null,information_quality:'Community reference · verify package',retrieved_at:new Date().toISOString()};
}
const HEADERS={Accept:'application/json','User-Agent':'JohairahsBakery/1.0 (https://johairahs-bakery-system.vercel.app; public product reference)'};
async function universalFacts(code,{fetcher=fetch}={}){
 if(!valid(code))return [];
 const fields='code,product_type,product_name,product_name_en,brands,quantity,categories,generic_name,countries_tags,image_front_url,image_url,image_front_small_url';
 const url='https://world.openfoodfacts.org/api/v3/product/'+encodeURIComponent(code)+'?'+new URLSearchParams({product_type:'all',cc:'ph',lc:'en',fields});
 const r=await fetcher(url,{headers:HEADERS,signal:AbortSignal.timeout(2800)});if(!r.ok)return [];
 const data=await r.json();const row=factReference(data.product,code);return row?[row]:[];
}
let lastWikidata=0;const wikiCache=new Map();
async function wikidataReferences(code,{fetcher=fetch,now=Date.now()}={}){
 const aliases=forms(code);if(!aliases.length)return [];
 const key=aliases.slice().sort().join(':');const hit=wikiCache.get(key);if(hit&&hit.until>now)return hit.rows;
 // Small bounded public query; no credentials, no personal data.
 if(lastWikidata&&now-lastWikidata<2500)return [];lastWikidata=now;
 const values=aliases.map(v=>'"'+v+'"').join(' ');
 const query='SELECT DISTINCT ?item ?code ?name WHERE { VALUES ?code { '+values+' } ?item wdt:P3962 ?code; rdfs:label ?name. FILTER(LANG(?name)="en") } LIMIT 8';
 const r=await fetcher('https://query.wikidata.org/sparql?'+new URLSearchParams({query}),{headers:{...HEADERS,Accept:'application/sparql-results+json'},signal:AbortSignal.timeout(3300)});
 if(!r.ok)return [];
 const data=await r.json();const rows=(Array.isArray(data.results?.bindings)?data.results.bindings:[]).slice(0,8).flatMap(b=>{
  const c=String(b.code?.value||''),id=String(b.item?.value||'').match(/^https?:\/\/www\.wikidata\.org\/entity\/(Q\d+)$/)?.[1],name=clean(b.name?.value,160);
  if(!id||!name||!same(code,c))return [];
  return [{code:c,product_name:name,brands:'',quantity:'',image_url:'',source:'Wikidata',source_url:'https://www.wikidata.org/wiki/'+id,public_price:null,identity_only:true,information_quality:'Community barcode identity only · verify packaging',retrieved_at:new Date().toISOString()}];
 });
 if(wikiCache.size>=120)wikiCache.delete(wikiCache.keys().next().value);
 wikiCache.set(key,{rows,until:now+(rows.length?600000:60000)});return rows;
}
const words=s=>String(s||'').normalize('NFKD').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim().split(' ').filter(Boolean);
function identityConflict(rows){
 const list=rows.filter(p=>!p.identity_only);
 return list.some((a,i)=>list.slice(i+1).some(b=>{
  if(!same(String(a.code||''),String(b.code||'')))return false;
  const ap=packKey(productSize(a)),bp=packKey(productSize(b));
  if(ap&&bp&&ap!==bp)return true;
  const aa=words(a.brands),bb=words(b.brands);
  return aa.length&&bb.length&&!aa.some(x=>bb.includes(x));
 }));
}
function markReview(rows){return rows.map(p=>({...p,identity_conflict:true,match_basis:'barcode_conflict',match_confidence:'Sources disagree · verify original packaging',public_price:null,price_references:[],catalog_approved:false}));}
module.exports={forms,same,factReference,universalFacts,wikidataReferences,identityConflict,markReview};
