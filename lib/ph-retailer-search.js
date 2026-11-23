'use strict';
// Best-effort, free, public retailer search. Never bypass login, CAPTCHA or paywalls.
// No prices or product identities are inferred from search-result snippets.
const {clean,score,firstSize,publicImageUrl}=require('./public-product-match.js');
const retailers=[
 {name:'Watsons Philippines',host:'https://www.watsons.com.ph',path:q=>'/search?text='+encodeURIComponent(q)},
 {name:'WalterMart Delivery',host:'https://www.waltermartdelivery.com.ph',path:q=>'/search?q='+encodeURIComponent(q)},
 {name:'Mercury Drug',host:'https://www.mercurydrug.com',path:q=>'/search?query='+encodeURIComponent(q)},
 {name:'Puregold',host:'https://www.puregold.com.ph',path:q=>'/search?q='+encodeURIComponent(q)},
 {name:'Robinsons Supermarket',host:'https://www.robinsonssupermarket.com.ph',path:q=>'/search?q='+encodeURIComponent(q)}
];
function decode(s){return String(s||'').replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/<[^>]*>/g,' ').trim();}
function structuredProducts(markup,retailer,query){
 const out=[];const scripts=String(markup||'').match(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>[\s\S]*?<\/script>/gi)||[];
 function walk(node){
  if(Array.isArray(node)){node.forEach(walk);return;}
  if(!node||typeof node!=='object')return;
  if(node['@graph'])walk(node['@graph']);
  if(node.itemListElement)walk(node.itemListElement);
  if(node.item)walk(node.item);
  const types=[].concat(node['@type']||[]);
  if(!types.includes('Product'))return;
  const name=clean(decode(node.name||''),150);
  if(!name||score(name,query)<=0)return;
  let url;try{url=new URL(node.url||'',retailer.host)}catch{return}
  if(url.origin!==retailer.host||url.pathname==='/'||!url.pathname)return;
  const image=Array.isArray(node.image)?node.image[0]:node.image;
  const photo=publicImageUrl(typeof image==='string'?image:image?.url||'');
  const offers=Array.isArray(node.offers)?node.offers[0]:node.offers;
  const price=Number(offers?.price),currency=offers?.priceCurrency;
  out.push({code:'',product_name:name,brands:clean(node.brand?.name||node.brand||'',90),
   quantity:firstSize(name),image_url:photo,image_front_small_url:'',
   image_source:photo?retailer.name:'',image_source_url:photo?url.href:'',
   source:retailer.name,source_url:url.href,country_ph:true,
   verified_product_page:false,
   public_price:currency==='PHP'&&Number.isFinite(price)&&price>0&&price<200000?
    {price,currency:'PHP',kind:'retailer',source:retailer.name,source_url:url.href,
     retrieved_at:new Date().toISOString()}:null});
 }
 for(const script of scripts){
  try{walk(JSON.parse(script.replace(/^<script[^>]*>/i,'').replace(/<\/script>$/i,'')))}catch{}
 }
 return out.slice(0,5);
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
