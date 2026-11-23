'use strict';
/** Bounded public-photo lookup on Citimart Delivery's EasyStore pages.
 * Storefront photographs are evidence for the exact SKU, not a license to
 * scrape all retail products or to change the Owner's selling prices.
 */
const {clean,firstSize,packKey,stripSize,score,publicImageUrl,sameBarcode}=require('./public-product-match.js');
const CITIMART='https://www.citimartdelivery.com.ph';
const productPath=/^\/products\/\d{4,12}\/?$/;
const known=new Map([
 // These product URLs were independently checked on Citimart's public store.
 ['4800361413480',CITIMART+'/products/1602743'],
 ['4800361362139',CITIMART+'/products/1016419'],
 ['4800361396714',CITIMART+'/products/1447526'],
 ['4800361381246',CITIMART+'/products/1204509'],
 ['4800361421959',CITIMART+'/products/1673711'],
 // Royal Tru Orange Mismo: merchant image filename matches the scanned GTIN.
 ['4801981118571',CITIMART+'/products/1485916'],
 // Exact retailer page GTINs confirmed against the approved catalog.
 ['4800361393683',CITIMART+'/products/1393884'],
 ['4800049720107',CITIMART+'/products/1254078'],
 ['0748485800431',CITIMART+'/products/1022876'],
 ['4800049720244',CITIMART+'/products/1362139'],
 ['4801981164714',CITIMART+'/products/1517943'],
 ['4801981118601',CITIMART+'/products/1485914'],
 ['4800016663819',CITIMART+'/products/1081421'],
 ['4800045310241',CITIMART+'/products/1011876'],
 ['4800045310272',CITIMART+'/products/1011935'],
 ['48037433',CITIMART+'/products/1023990'],
 ['4801981116645',CITIMART+'/products/1014087'],
 ['4800049720121',CITIMART+'/products/1254080'],
 ['0748485401492',CITIMART+'/products/1389607'],
 ['4800017981400',CITIMART+'/products/1561101'],
 ['4806512230425',CITIMART+'/products/1025659'],
 ['4800361410892',CITIMART+'/products/1299459'],
 ['8886467100093',CITIMART+'/products/1029867']
]);
const dec=s=>String(s||'').replace(/&amp;/gi,'&').replace(/&quot;/gi,'"')
 .replace(/&#(?:0?39|x27);/gi,"'").replace(/&nbsp;/gi,' ').replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim();
function attrs(tag){
 const r={};
 for(const a of String(tag||'').matchAll(/([\w:-]+)\s*=\s*(["'])([\s\S]*?)\2/g))
  r[a[1].toLowerCase()]=dec(a[3]);
 return r;
}
function fromMeta(markup,key){
 for(const tag of String(markup||'').match(/<meta\b[^>]*>/gi)||[]){
  const v=attrs(tag);
  if([v.property,v.name,v.itemprop].some(x=>String(x||'').toLowerCase()===key.toLowerCase()))
   return v.content||'';
 }
 return '';
}
function gtinValid(s){
 if(!/^(?:\d{8}|\d{12}|\d{13}|\d{14})$/.test(s))return false;
 const d=Array.from(s,Number),last=d.pop();
 let sum=0,weight=3;
 for(let i=d.length-1;i>=0;i--){sum+=d[i]*weight;weight=weight===3?1:3}
 return (10-sum%10)%10===last;
}
const safeUrl=value=>{
 try{
  const url=new URL(String(value||'').replace(/^\/\//,'https://'),CITIMART);
  return url.origin===CITIMART&&productPath.test(url.pathname)&&!url.search&&!url.hash
   ?url.origin+url.pathname:'';
 }catch{return ''}
};
const image=value=>publicImageUrl(String(value||'').replace(/^\/\//,'https://').replace(/&amp;/g,'&'));
function citimartProduct(markup,pageUrl){
 const url=safeUrl(pageUrl);
 if(!url||typeof markup!=='string'||markup.length>2_000_000)return null;
 const title=clean(dec(markup.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i)?.[1]||
  fromMeta(markup,'og:title').split(/[|–]/)[0]),150);
 const quantity=firstSize(title);
 if(!title)return null; // Exact-barcode items can omit the package size in the title.
 const candidateImages=[];
 const og=image(fromMeta(markup,'og:image'))||image(fromMeta(markup,'twitter:image'));
 if(og)candidateImages.push({url:og,alt:''});
 for(const tag of markup.match(/<img\b[^>]*>/gi)||[]){
  const v=attrs(tag);
  const photo=image(v.src)||image(v['data-src'])||image(v['data-original']);
  if(photo)candidateImages.push({url:photo,alt:v.alt||''});
 }
 // The image selected by this merchant's OpenGraph metadata wins. Do not
 // choose an unrelated "recommended product" thumbnail later in the page.
 const chosen=og?candidateImages.find(x=>x.url===og&&x.alt)||candidateImages[0]:
  candidateImages.find(x=>score(x.alt,title)>=35);
 if(!chosen)return null;
 let barcode='';
 for(const text of candidateImages.filter(x=>x.url===chosen.url).map(x=>x.alt)){
  const candidates=String(text||'').match(/\b\d{8,14}\b/g)||[];
  barcode=candidates.find(gtinValid)||'';
  if(barcode)break;
 }
 // EasyStore product images may use the exact EAN as their filename even
 // when the ALT field is empty. Accept only an unambiguous valid GTIN.
 if(!barcode){
  try{
   const pathname=new URL(chosen.url).pathname;
   const filename=pathname.match(/\/(\d{8,14})\.(?:jpe?g|png|webp)$/i)?.[1]||'';
   if(gtinValid(filename))barcode=filename;
  }catch{}
 }
 // EasyStore also exposes the main SKU barcode in its structured product
 // details, even when the image's ALT tag is just an internal photo ID.
 // Accept it only when unambiguous; reject cross-variant disagreements.
 const structured=[...new Set([...markup.matchAll(/"barcode"\s*:\s*"(\d{8,14})"/g)]
  .map(x=>x[1]).filter(gtinValid))];
 const distinct=[...new Map(structured.map(x=>[x.padStart(14,'0'),x])).values()];
 if(barcode&&distinct.length&&!distinct.some(x=>sameBarcode(barcode,x)))return null;
 if(!barcode&&distinct.length===1)barcode=distinct[0];
 const h1=markup.search(/<h1\b/i);
 const offer=h1>=0?markup.slice(h1,h1+4500):'';
 // EasyStore themes vary: use the structured price first, otherwise the
 // first positive visible PHP price immediately beside the product heading.
 const visiblePrices=[...dec(offer.replace(/&#(?:8369|x20b1);/gi,'₱'))
  .matchAll(/(?:₱|PHP)\s*(\d{1,6}(?:,\d{3})*(?:\.\d{1,2})?)/gi)]
  .map(match=>match[1].replace(/,/g,'')).filter(value=>Number(value)>0);
 const rawPrice=offer.match(/itemprop=["']price["'][^>]*\bcontent=["'](\d+(?:\.\d{1,2})?)["']/i)?.[1]||
  offer.match(/\bdata-ori-price=["'](\d+(?:\.\d{1,2})?)["']/i)?.[1]||
  visiblePrices[0]||'';
 const priceNumber=Number(rawPrice);
 const price=rawPrice&&Number.isFinite(priceNumber)&&priceNumber>0&&priceNumber<200000
  ?Math.round(priceNumber*100)/100:null;
 const checked=new Date().toISOString();
 return {code:barcode,product_name:title,brands:'',quantity,
  image_url:chosen.url,image_front_small_url:'',
  image_source:'Citimart Delivery',image_source_url:url,
  source:'Citimart Delivery',source_url:url,country_ph:true,
  retrieved_at:checked,public_price:price?{price,currency:'PHP',kind:'retailer',
   source:'Citimart Delivery',source_url:url,price_per:'UNIT',retrieved_at:checked}:null};
}
function citimartLinks(markup,query){
 const entries=new Map(),q=stripSize(query);
 for(const m of String(markup||'').matchAll(/<a\b[^>]*href\s*=\s*(["'])(.*?)\1/gi)){
  const url=safeUrl(m[2]);
  if(!url)continue;
  // Product IDs have no semantic slug, so use nearby listing/card text.
  const excerpt=dec(String(markup).slice(Math.max(0,m.index-250),Math.min(markup.length,m.index+850)));
  const relevance=score(excerpt,q);
  if(relevance>0)entries.set(url,Math.max(entries.get(url)||0,relevance));
 }
 return [...entries].sort((a,b)=>b[1]-a[1]).slice(0,5).map(([url])=>url);
}
async function citimartSearch(query,{getHTML,remember}={}){
 if(typeof getHTML!=='function'||typeof remember!=='function')return [];
 const input=String(query||'').trim();
 const numeric=/^(?:\d{8}|\d{12,14})$/.test(input);
 const term=stripSize(input);
 if(!numeric&&term.length<4)return [];
 const seed=known.get(input);
 const urls=seed?[seed]:[];
 if(!numeric){
  const q=term.replace(/[^\p{L}\p{N} &'\-]/gu,' ').replace(/\s+/g,' ').trim().slice(0,60);
  const index=CITIMART+'/search?'+new URLSearchParams({q});
  try{
   const html=await remember('citimart:index:'+q.toLowerCase(),
    ()=>getHTML(index,3800,'error'));
   urls.push(...citimartLinks(html,input));
  }catch{/* A blocked/unavailable retailer search must not block other providers. */}
 }
 const unique=[...new Set(urls)].slice(0,5);
 const results=await Promise.allSettled(unique.map(url=>remember('citimart:product:'+url,
  async()=>citimartProduct(await getHTML(url,3800,'error'),url))));
 const sought=packKey(input);
 return results.flatMap(r=>{
  if(r.status!=='fulfilled'||!r.value)return [];
  const row=r.value;
  if(sought&&packKey(row.quantity)&&packKey(row.quantity)!==sought)return [];
  if(numeric)return sameBarcode(row.code,input)?[row]:[];
  return score(row.product_name,input)>0?[row]:[];
 });
}
module.exports={citimartProduct,citimartLinks,citimartSearch,gtinValid,safeUrl};
