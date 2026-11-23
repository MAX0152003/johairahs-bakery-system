'use strict';
/**
 * Sta. Lucia Grocers public structured listings. Free, bounded lookups only;
 * never scrape private cart APIs or treat a retailer price as our selling price.
 * Next.js sends schema.org ItemList both as JSON-LD and escaped RSC payloads.
 */
const {clean,firstSize,stripSize,score,packKey,publicImageUrl,httpsUrl,sameBarcode}=require('./public-product-match.js');
const {gtinValid}=require('./citimart-photos.js');
const ROOT='https://staluciagrocers.com';
const PRODUCT=/^\/products\/[a-z0-9-]{5,170}$/i;
function productLink(raw){
 try{const u=new URL(String(raw||''));return u.origin===ROOT&&PRODUCT.test(u.pathname)&&!u.search&&!u.hash?u.href:''}catch{return ''}
}
function jsonChunks(markup){
 const chunks=[];
 for(const m of String(markup||'').matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi))chunks.push(m[1]);
 for(const m of String(markup||'').matchAll(/self\.__next_f\.push\(\[1,("(?:\\.|[^"\\])*")\]\)/g)){
  try{chunks.push(JSON.parse(m[1]))}catch{/* Ignore malformed RSC fragments. */}
 }
 return chunks;
}
function completeObject(text,start){
 if(text[start]!=='{')return '';
 let level=0,quoted=false,slash=false;
 for(let i=start;i<text.length&&i-start<110000;i++){
  const c=text[i];
  if(quoted){
   if(slash)slash=false;
   else if(c==='\\')slash=true;
   else if(c==='"')quoted=false;
  }else if(c==='"')quoted=true;
  else if(c==='{')level++;
  else if(c==='}'&&!--level)return text.slice(start,i+1);
 }
 return '';
}
function structured(markup,kind){
 const out=[];
 for(const block of jsonChunks(markup)){
  let offset=0;
  while(out.length<12){
   const type=block.indexOf('"@type":"'+kind+'"',offset);
   if(type<0)break;
   const from=block.lastIndexOf('{"@context"',type);
   offset=type+kind.length+7;
   if(from<0||type-from>900)continue;
   const body=completeObject(block,from);
   if(!body)continue;
   try{
    const data=JSON.parse(body);
    if(data?.['@type']===kind)out.push(data);
   }catch{/* Ignore incomplete streamed metadata. */}
  }
 }
 return out;
}
function money(v){
 const amount=Number(v);
 return Number.isFinite(amount)&&amount>0&&amount<200000?Math.round(amount*100)/100:null;
}
function record(item,link,from='search'){
 const name=clean(item?.name,150);
 const url=productLink(link||item?.url||item?.offers?.url);
 const pic=Array.isArray(item?.image)?item.image[0]:item?.image;
 const photo=publicImageUrl(pic);
 const offer=Array.isArray(item?.offers)?item.offers[0]:item?.offers;
 const retail=offer?.priceCurrency==='PHP'?money(offer.price):null;
 const code=String(item?.gtin13||item?.gtin14||item?.gtin12||item?.gtin8||item?.sku||'').trim();
 if(!url||!name)return null;
 const checked=new Date().toISOString();
 // A 6-pack of 180mL drinks is not a single 180mL unit. Preserve the
 // number of retail packs in both matching and background deduplication.
 const multipack=name.match(/(?:\\(|\\b)(\\d{1,3})\\s*(?:packs?|pieces?|pcs?|bottles?|cans?|sachets?)\\s*[x×]\\s*(\\d+(?:\\.\\d+)?\\s*(?:ml|l|g|kg))\\b/i)||
  name.match(/\\b(\\d{1,3})\\s*[x×]\\s*(\\d+(?:\\.\\d+)?\\s*(?:ml|l|g|kg))\\b/i);
 const quantity=multipack?multipack[1]+' x '+multipack[2]:firstSize(name);
 return {
  code:gtinValid(code)?code:'',
  product_name:name,brands:clean(typeof item?.brand==='string'?item.brand:item?.brand?.name,100),
  quantity,image_url:photo,image_front_small_url:'',
  image_source:photo?'Sta. Lucia Grocers':'',image_source_url:photo?url:'',
  source:'Sta. Lucia Grocers',source_url:url,country_ph:true,
  retrieved_at:checked,verified_product_page:from==='detail',
  public_price:retail?{price:retail,currency:'PHP',kind:'retailer',price_per:'UNIT',
   source:'Sta. Lucia Grocers',source_url:url,retrieved_at:checked}:null
 };
}
function staLuciaListings(html,query){
 const wantedPack=packKey(query),list=[];
 for(const schema of structured(html,'ItemList')){
  for(const row of schema.itemListElement||[]){
   const p=row?.item||row;
   const product=record(p,row?.url||p?.url);
   if(!product)continue;
   const pack=packKey(product.quantity||product.product_name);
   if(wantedPack&&pack&&pack!==wantedPack)continue;
   if(!score(product.product_name,query))continue;
   if(!list.some(old=>old.source_url===product.source_url))list.push(product);
  }
 }
 return list.sort((a,b)=>score(b.product_name,query)-score(a.product_name,query)).slice(0,7);
}
function staLuciaProduct(html,url){
 const source=productLink(url);
 if(!source)return null;
 const products=structured(html,'Product');
 for(const item of products){
  const candidate=record(item,source,'detail');
  if(candidate&&(!item?.offers?.url||productLink(item.offers.url)===source))return candidate;
 }
 return null;
}
async function staLuciaSearch(query,{getHTML,remember}={}){
 if(typeof getHTML!=='function'||typeof remember!=='function')return [];
 const q=clean(query,90).trim();
 if(q.length<3)return [];
 // The supported public route is ?q=, not ?query=. Keep calls bounded.
 const url=ROOT+'/search?'+new URLSearchParams({q});
 const html=await remember('stalucia:search:'+q.toLowerCase(),()=>getHTML(url,4800,'error'));
 const candidates=staLuciaListings(html,q);
 if(!candidates.length)return [];
 const chosen=candidates.slice(0,5);
 const fetched=await Promise.allSettled(chosen.map(item=>remember('stalucia:product:'+item.source_url,
  async()=>staLuciaProduct(await getHTML(item.source_url,4300,'error'),item.source_url))));
 return chosen.map((item,i)=>{
  const more=fetched[i]?.status==='fulfilled'?fetched[i].value:null;
  // The product page owns its SKU and current photo, not the search image's filename.
  if(!more)return item;
  if(packKey(more.quantity)&&packKey(item.quantity)&&packKey(more.quantity)!==packKey(item.quantity))return item;
  if(!score(more.product_name,item.product_name))return item;
  return {...item,...more};
 }).filter(item=>score(item.product_name,q)>0&&
  (!packKey(q)||!packKey(item.quantity)||packKey(q)===packKey(item.quantity)));
}
module.exports={staLuciaSearch,staLuciaListings,staLuciaProduct,structured,productLink};
