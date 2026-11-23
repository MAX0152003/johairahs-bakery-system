'use strict';
/** Free, read-only Lazada Philippines public catalog listings.
 * Only data actually returned by its public AJAX search is used.
 * Marketplace item SKUs are NOT retail product barcodes. Seller prices
 * are references; the bakery's approved prices and uploads never change.
 */
const {clean,firstSize,stripSize,score,packKey,publicImageUrl}=require('./public-product-match.js');
const HOST='https://www.lazada.com.ph';
const productPath=/^\/products\/(?:pdp-i\d+|[a-z0-9-]+-i\d+(?:-s\d+)?)\.html$/i;
const excluded=/(?:e-?voucher|gift\s*card|online\s*code|redeem\s*code|digital\s*gift|via\s*email|digital\s*voucher|pre-?order\s*deposit)/i;
function productPage(raw){
 try{
  const u=new URL(String(raw||'').startsWith('//')?'https:'+raw:raw,HOST);
  return u.origin===HOST&&!u.search&&!u.hash&&productPath.test(u.pathname)?u.href:'';
 }catch{return ''}
}
function money(input){
 const v=Number(String(input||'').replace(/[₱,\s]/g,''));
 return Number.isFinite(v)&&v>0&&v<200000?Math.round(v*100)/100:null;
}
function lazadaListing(item,query=''){
 const name=clean(item?.name,160);
 const url=productPage(item?.itemUrl);
 const code=String(item?.itemId||'');
 const photo=publicImageUrl(String(item?.image||'').replace(/^\/\//,'https://'));
 const pack=firstSize(name);
 const requested=packKey(query),listed=packKey(pack);
 // Never convert merchant's internal itemId, sku or skuId into a GTIN.
 if(!url||!name||!photo||!pack||!money(item?.price)||excluded.test(name)||
    Number(item.restrictedAge||0)!==0||item.isSponsored===true||
    (requested&&listed&&requested!==listed))return null;
 const seller=clean(item?.sellerName,70),brand=clean(item?.brandName,85);
 if(brand&&seller&&excluded.test(seller))return null;
 if(query&&!score(name,query))return null;
 const checked=new Date().toISOString();
 return {code:'',product_name:name,
  brands:brand&&!excluded.test(brand)?brand:'',
  quantity:pack,image_url:photo,image_front_small_url:'',
  image_source:'Lazada PH',image_source_url:url,source:'Lazada PH',source_url:url,
  country_ph:true,retrieved_at:checked,variant_unconfirmed:false,
  information_quality:'Marketplace seller listing · verify packaging before applying to catalog',
  public_price:{price:money(item.price),currency:'PHP',kind:'retailer',
   source:'Lazada PH',source_url:url,price_per:'UNIT',retrieved_at:checked}
 };
}
function lazadaListings(data,query){
 const raw=Array.isArray(data?.mods?.listItems)?data.mods.listItems:[];
 return raw.map(item=>lazadaListing(item,query)).filter(Boolean).sort((a,b)=>
  score(b.product_name,query)-score(a.product_name,query)).slice(0,14);
}
async function lazadaSearch(query,{getJSON,remember}={}){
 if(typeof getJSON!=='function'||typeof remember!=='function')return [];
 const term=clean(query,85).trim();
 if(term.length<3||/^\d{8,14}$/.test(term))return [];
 const url=HOST+'/catalog/?'+new URLSearchParams({q:term,ajax:'true'});
 const data=await remember('lazada:search:'+term.toLowerCase(),()=>getJSON(url,6600));
 return lazadaListings(data,term);
}
module.exports={lazadaSearch,lazadaListing,lazadaListings,productPage};
