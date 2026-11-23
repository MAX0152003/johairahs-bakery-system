'use strict';
// Best-effort, free, public retailer search. Never bypass login, CAPTCHA or paywalls.
// No prices or product identities are inferred from search-result snippets.
const {clean,score,firstSize,publicImageUrl}=require('./public-product-match.js');
const {gtinValid}=require('./citimart-photos.js');
const retailers=[
 {name:'Watsons Philippines',host:'https://www.watsons.com.ph',path:q=>'/search?text='+encodeURIComponent(q)},
 {name:'WalterMart Delivery',host:'https://www.waltermartdelivery.com.ph',path:q=>'/search?q='+encodeURIComponent(q)},
 {name:'Mercury Drug',host:'https://www.mercurydrug.com',path:q=>'/search?query='+encodeURIComponent(q)},
 {name:'Puregold',host:'https://www.puregold.com.ph',path:q=>'/search?q='+encodeURIComponent(q)},
 {name:'Robinsons Supermarket',host:'https://www.robinsonssupermarket.com.ph',path:q=>'/search?q='+encodeURIComponent(q)}
];
function decode(s){return String(s||'').replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/<[^>]*>/g,' ').trim();}
function structuredProducts(markup,retailer,query){
 const out=[];
 const scripts=String(markup||'').match(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>[\s\S]*?<\/script>/gi)||[];
 function exactPhoto(item){
  const source=typeof item==='string'?item:item?.contentUrl||item?.url||'';
  try {
   const image=new URL(source,retailer.host);
   // Only explicitly allowlisted HTTPS photo origins can be joined.
   return publicImageUrl(image.href);
  }catch{return ''}
 }
 function walk(node){
  if(Array.isArray(node)){node.forEach(walk);return;}
  if(!node||typeof node!=='object')return;
  if(node['@graph'])walk(node['@graph']);
  if(node.itemListElement)walk(node.itemListElement);
  if(node.item)walk({...node.item,url:node.item.url||node.url||node.item['@id']});
  const types=[].concat(node['@type']||[]);
  if(!types.some(type=>/(^|[/#:])Product$/.test(String(type))))return;
  const name=clean(decode(node.name||''),150);
  if(!name||score(name,query)<=0)return;
  let url;
  try{url=new URL(node.url||node['@id']||'',retailer.host)}catch{return}
  if(url.origin!==retailer.host||url.pathname==='/'||!url.pathname)return;
  const images=[].concat(node.image||[]);
  const photo=images.map(exactPhoto).find(Boolean)||'';
  const offers=[].concat(node.offers||[]).find(Boolean);
  const candidate=offers?.price??offers?.priceSpecification?.price;
  const price=Number(String(candidate??'').replace(/[₱,\s]/g,''));
  const currency=offers?.priceCurrency||offers?.priceSpecification?.priceCurrency;
  const code=[node.gtin13,node.gtin12,node.gtin14,node.gtin8,node.gtin]
   .map(value=>String(value||'').trim()).find(v=>gtinValid(v))||'';
  const brand=Array.isArray(node.brand)?node.brand[0]:node.brand;
  out.push({code,product_name:name,
   brands:clean(brand?.name||brand||'',90),
   quantity:firstSize(name)||firstSize(node.size||node.weight||''),
   description:clean(decode(node.description||''),250),
   categories:clean(typeof node.category==='string'?node.category:'',120),
   image_url:photo,image_front_small_url:'',
   image_source:photo?retailer.name:'',image_source_url:photo?url.href:'',
   source:retailer.name,source_url:url.href,country_ph:true,
   verified_product_page:false,
   public_price:currency==='PHP'&&Number.isFinite(price)&&price>0&&price<200000?
    {price,currency:'PHP',kind:'retailer',price_per:'UNIT',
     source:retailer.name,source_url:url.href,retrieved_at:new Date().toISOString()}:null});
 }
 for(const script of scripts){
  try{walk(JSON.parse(script.replace(/^<script[^>]*>/i,'').replace(/<\/script>$/i,'')))}catch{}
 }
 const unique=new Map();
 for(const item of out)if(!unique.has(item.source_url))unique.set(item.source_url,item);
 return [...unique.values()].slice(0,7);
}
async function freePhilippineRetailerSearch(query,{getHTML,remember}){
 if(typeof getHTML!=='function'||typeof remember!=='function'||/^\d{8,14}$/.test(query))return {items:[],checks:{}};
 const checks={};const term=String(query||'').trim().slice(0,75);
 const settled=await Promise.allSettled(retailers.map(async retailer=>{
  const url=retailer.host+retailer.path(term);
  const markup=await remember('ph-retailer:'+url,()=>getHTML(url,2400,'error'));
  const products=structuredProducts(markup,retailer,term);
  return {retailer:retailer.name,products};
 }));
 const items=[];
 settled.forEach((result,i)=>{
  const name=retailers[i].name;
  if(result.status==='fulfilled'){
   checks[name]=result.value.products.length?'matched':'no_structured_products';
   items.push(...result.value.products);
  }else checks[name]='unavailable';
 });
 return {items,checks};
}
module.exports={freePhilippineRetailerSearch,structuredProducts};
