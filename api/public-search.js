'use strict';
// Only third-party public product and price observations. No store pricing is exposed here.
const cache = new Map();
const PRODUCT_FIELDS = 'code,product_name,brands,quantity,image_front_small_url,image_url';
const HEADERS = { Accept: 'application/json', 'User-Agent': 'JohairahsBakery-PWA/0.5 (https://johairahs-bakery-mvp.vercel.app)' };
const clean = value => String(value || '').replace(/[\x00-\x1F\x7F]/g,'').trim().slice(0, 180);
const norm = value => String(value || '').toLocaleLowerCase('en').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
function relevance(p, query) {
  const q=norm(query), name=norm(p.product_name), brand=norm(p.brands), hay=name+' '+brand;
  const terms=q.split(' ').filter(x=>x.length>=2);
  if(!terms.length)return 0;
  const matched=terms.filter(t=>hay.includes(t)).length;
  if(matched!==terms.length)return 0;
  return (name===q?100:0) + (name.includes(q)?55:0) + (brand.includes(q)?55:0) + terms.reduce((v,t)=>v+(name.includes(t)?12:5),0);
}
const safeUrl = value => /^https:\/\//i.test(String(value || '')) ? String(value).slice(0,500) : '';
const fetchJson = async (url, ms = 7000) => {
  const r = await fetch(url, {headers:HEADERS,signal:AbortSignal.timeout(ms)});
  if (!r.ok) throw Error(`upstream_${r.status}`);
  return r.json();
};
async function getPublicPrice(code) {
  if (!/^\d{8,14}$/.test(code)) return null;
  try {
    const url=`https://prices.openfoodfacts.org/api/v1/prices?product_code=${encodeURIComponent(code)}&currency=PHP&size=12`;
    const data=await fetchJson(url,4500);
    const rows=(Array.isArray(data.items)?data.items:[])
      .filter(p=>p && p.currency==='PHP' && Number.isFinite(Number(p.price)) && Number(p.price)>=0 && !p.duplicate_of)
      .sort((a,b)=>String(b.date||'').localeCompare(String(a.date||'')));
    if (!rows.length) return null;
    const p=rows[0];
    return {price:Number(p.price),currency:'PHP',price_per:clean(p.price_per || 'UNIT'),date:clean(p.date),location:clean(p.location?.osm_display_name||p.location?.osm_name||p.location?.website_url||'')};
  } catch { return null; }
}
const responseJSON = (res,status,data,cacheSeconds=0) => {
  res.statusCode=status;
  res.setHeader('Content-Type','application/json; charset=utf-8');
  res.setHeader('Cache-Control',cacheSeconds?`public, s-maxage=${cacheSeconds}, stale-while-revalidate=600`:'no-store');
  res.end(JSON.stringify(data));
};
module.exports = async function handler(req,res) {
  if(req.method!=='GET'){
    res.setHeader('Allow','GET');return responseJSON(res,405,{error:'Method not allowed'});
  }
  const q=clean(req.query?.q);
  if(q.length<3||q.length>90||!/^[\p{L}\p{N} .+&'()\-_/]+$/u.test(q)) return responseJSON(res,400,{error:'Enter a product name or barcode (3–90 characters).'});
  const key=q.toLocaleLowerCase('en');
  const existing=cache.get(key);
  if(existing && existing.exp>Date.now())return responseJSON(res,200,{products:existing.products},300);
  try {
    const numeric=/^\d{8,14}$/.test(q);
    const url=numeric
      ?`https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(q)}.json?fields=${PRODUCT_FIELDS}`
      :`https://world.openfoodfacts.org/cgi/search.pl?search_terms=${encodeURIComponent(q)}&search_simple=1&action=process&json=1&page_size=7&fields=${PRODUCT_FIELDS}`;
    const data=await fetchJson(url,8500);
    const raw=numeric ? data.product?[data.product]:[] : Array.isArray(data.products)?data.products:[];
    const products=raw.filter(p=>p&&(p.product_name||p.image_front_small_url||p.image_url)).filter(p=>numeric||relevance(p,q)>0).sort((a,b)=>relevance(b,q)-relevance(a,q)).slice(0,7).map(p=>({
      code:clean(p.code),product_name:clean(p.product_name||'Unnamed product'),brands:clean(p.brands),quantity:clean(p.quantity),
      image_front_small_url:safeUrl(p.image_front_small_url),image_url:safeUrl(p.image_url)
    }));
    // Price data is sparse. Enrich only a small number of exact barcodes, never fabricate prices.
    const priced=await Promise.all(products.map(async (p,i)=>({...p,public_price:i<4?await getPublicPrice(p.code):null})));
    if(cache.size>100)cache.delete(cache.keys().next().value);
    cache.set(key,{products:priced,exp:Date.now()+4*60*1000});
    return responseJSON(res,200,{products:priced},240);
  }catch(e){
    return responseJSON(res,502,{products:[],error:'Public product service unavailable. Try again later.'});
  }
};
