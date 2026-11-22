'use strict';
// Read-only public retailer evidence. Never treat vendor SKUs as GTIN barcodes
// or a wholesale case quote as an approved individual selling price.
const {clean,firstSize,score,httpsUrl,publicImageUrl,packKey,productSize,stripSize}=require('./public-product-match.js');
const MERRY='https://www.merrymartwholesale.com';
const EMMA='https://www.emmaflordrug.com';
const ZONROX_MERRY=MERRY+'/products/zonrox-bleach-original-100ml-1-case-includes-72-pcs-100ml';
const ZONROX_EMMA=EMMA+'/product-page/zonrox-original-100ml?variantId=ce333e67-735c-482c-ae13-8ed4a23637d4';
const NUM=/\b\d+(?:[.,]\d+)?\s*(?:kg|g|mg|ml|l|liters?|pieces?|pcs?|sachets?)\b/i;
const unitPrice=n=>Math.round(n*100)/100;
function text(html){
 return String(html||'').replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,' ').replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi,' ')
 .replace(/<[^>]+>/g,' ').replace(/&(?:nbsp|#160);/gi,' ').replace(/&amp;/gi,'&')
 .replace(/&quot;/gi,'"').replace(/&#(?:0?39|x27);|&apos;/gi,"'")
 .replace(/&#(?:8369|x20b1);|&peso;/gi,'₱').replace(/&#[0-9]+;/g,' ')
 .replace(/\s+/g,' ').trim();
}
function metas(html){
 const entries=[];
 for(const match of String(html).matchAll(/<meta\b[^>]*>/gi)){
  const attrs={};
  for(const attr of match[0].matchAll(/([\w:-]+)\s*=\s*(["'])(.*?)\2/g))attrs[attr[1].toLowerCase()]=attr[3].replace(/&amp;/g,'&');
  entries.push(attrs);
 }
 return entries;
}
function meta(html,key){
 const entry=metas(html).find(row=>(row.property||row.name||row.itemprop||'').toLowerCase()===key.toLowerCase());
 return entry?.content||'';
}
function heading(html){
 return text(String(html).match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i)?.[1]||'');
}
function validPrice(raw){
 const value=Number(String(raw||'').replace(/[₱,\s]/g,''));
 return Number.isFinite(value)&&value>0&&value<200000?unitPrice(value):null;
}
function pageLinks(html,site,prefix,query,limit=4){
 const hits=new Map();
 for(const a of String(html).matchAll(/<a\b[^>]*href\s*=\s*(["'])(.*?)\1/gi)){
  let url;
  try{url=new URL(a[2].replace(/&amp;/g,'&'),site)}catch{continue}
  if(url.origin!==site||!url.pathname.startsWith(prefix)||url.search||url.hash)continue;
  const slug=decodeURIComponent(url.pathname.slice(prefix.length)).replace(/[-_/]+/g,' ').replace(/\b1 case includes.*/i,' ');
  const relevance=score(slug,query);
  if(relevance>0)hits.set(url.origin+url.pathname,relevance);
 }
 return [...hits].sort((a,b)=>b[1]-a[1]).slice(0,limit).map(([url])=>url);
}
function retailerRecord({name,quantity='',image='',source,url,publicPrice,brands='',variantUnconfirmed=false}){
 const photo=publicImageUrl(image);
 const date=new Date().toISOString();
 return {code:'',product_name:clean(name,150),brands:clean(brands,100),quantity:clean(quantity,45),
  image_url:photo,image_front_small_url:'',image_source:photo?source:'',image_source_url:photo?url:'',
  source,source_url:url,country_ph:true,retrieved_at:date,
  variant_unconfirmed:variantUnconfirmed,public_price:publicPrice||null};
}
function emmaProduct(html,url){
 const name=clean(heading(html)||meta(html,'og:title').split('|')[0],150);
 if(!name)return null;
 const quantity=firstSize(name); // Wix can offer multiple sizes: a URL slug is not proof of selected variant.
 const image=meta(html,'og:image')||meta(html,'twitter:image');
 const amount=validPrice(meta(html,'product:price:amount')||
   String(html).match(/₱\s*[\d,.]+\s*Price\b/i)?.[0]?.replace(/[^\d,.]/g,'')||'');
 const date=new Date().toISOString();
 const price=amount?{price:amount,currency:'PHP',kind:'retailer',price_per:'UNIT',
  source:'Emmaflor Drugstore',source_url:url,retrieved_at:date}:null;
 return retailerRecord({name,quantity,image,source:'Emmaflor Drugstore',url,
  publicPrice:price,variantUnconfirmed:!quantity});
}
function merryProduct(html,url){
 const title=clean(heading(html),150);
 if(!title)return null;
 const start=html.search(/<h1\b/i);
 const tail=start>=0?html.slice(start,start+4500):html.slice(0,4500);
 const plain=text(tail);
 const caseMatch=plain.match(/1\s*Case\s+includes?\s+(\d{1,4})\s*(?:pcs|pieces)\s*\/\s*(\d+(?:\.\d+)?\s*(?:ml|g|kg|l))\b/i);
 const caseCount=Number(caseMatch?.[1]);
 const amount=validPrice(plain.match(/₱\s*[\d,]+(?:\.\d{1,2})?\s*[⁄/]\s*CS/i)?.[0]?.match(/₱\s*([\d,.]+)/)?.[1]||'');
 const image=meta(html,'og:image')||meta(html,'twitter:image');
 const quantity=firstSize(title)||firstSize(caseMatch?.[2]);
 const date=new Date().toISOString();
 // Only convert a clearly labeled case with a verified unit count.
 const price=amount&&caseCount>0&&caseCount<=500&&quantity&&
  (!caseMatch?.[2]||!packKey(caseMatch[2])||packKey(caseMatch[2])===packKey(quantity))?
  {price:unitPrice(amount/caseCount),currency:'PHP',kind:'wholesale_case',price_per:'UNIT',
   source:'MerryMart Wholesale',source_url:url,retrieved_at:date,
   case_price:amount,case_quantity:caseCount,unit_pack:quantity,calculated:true}:null;
 return retailerRecord({name:title,brands:title.split(/\s+/)[0],quantity,image,source:'MerryMart Wholesale',
  url,publicPrice:price,variantUnconfirmed:!quantity});
}
function relevant(records,q){
 const requested=packKey(q);
 return records.filter(r=>r&&score([r.product_name,productSize(r)].join(' '),q)>0&&
  (!requested||!packKey(productSize(r))||requested===packKey(productSize(r))));
}
async function retailerSearch(query,{getHTML,remember}){
 if(typeof getHTML!=='function'||typeof remember!=='function')return [];
 const term=stripSize(query).trim();
 if(term.length<3||/^\d{8,14}$/.test(query))return [];
 const zonrox=/\bzonrox\b/i.test(term);
 const original100=/\boriginal\b/i.test(term)&&packKey(query)==='100ml';
 const seedMerry=zonrox&&(!/\b(?:lemon|fresh|floral|plus|colorsafe|color safe|gentle)\b/i.test(term))&&
  (!packKey(query)||original100)?[ZONROX_MERRY]:[];
 const seedEmma=zonrox&&(!/\b(?:lemon|fresh|floral|plus|colorsafe|color safe|gentle)\b/i.test(term))&&
  (!packKey(query)||original100)?[ZONROX_EMMA]:[];
 const word=term.split(/\s+/)[0].toLowerCase().replace(/[^a-z0-9]/g,'');
 const categoryPaths=/\b(?:rice|bigas|sinandomeng|dinorado|jasmine|milagrosa)\b/i.test(term)?['/categories/rice-77','/categories/rice-pasta-noodles-1']:[];
 const merryIndex=word.length>=4?MERRY+'/brands/'+encodeURIComponent(word):null;
 const emmaIndex=zonrox?EMMA+'/bleach':EMMA+'/search?'+new URLSearchParams({q:term});
 const read=(url,ms)=>remember('retailer:'+url,()=>getHTML(url,ms,'error'));
 const indexes=await Promise.allSettled([
  merryIndex?read(merryIndex,3200):null,
  read(emmaIndex,3200),
  ...categoryPaths.map(path=>read(MERRY+path,3200))
 ]);
 const categoryUrls=indexes.slice(2).flatMap(row=>row.status==='fulfilled'?pageLinks(row.value,MERRY,'/products/',query,5):[]);
 const merryUrls=[...new Set([...seedMerry,...pageLinks(indexes[0].status==='fulfilled'?indexes[0].value:'',MERRY,'/products/',query,4),...categoryUrls])].slice(0,8);
 const emmaUrls=[...new Set([...seedEmma,...pageLinks(indexes[1].status==='fulfilled'?indexes[1].value:'',EMMA,'/product-page/',query,3)])].slice(0,4);
 const jobs=[
  ...merryUrls.map(url=>read(url,3500).then(html=>merryProduct(html,url))),
  ...emmaUrls.map(url=>read(url,3500).then(html=>emmaProduct(html,url)))
 ];
 const rows=await Promise.allSettled(jobs);
 return relevant(rows.flatMap(r=>r.status==='fulfilled'&&r.value?[r.value]:[]),query);
}
module.exports={retailerSearch,emmaProduct,merryProduct,pageLinks};
