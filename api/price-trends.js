'use strict';
/* Product-specific PHP price observations only. This is not a live retailer
 * inventory, guaranteed price trend, or store selling-price estimator.
 * Every record is tied to the same public barcode, currency and unit.
 */
const {clean,codePattern,sameBarcode}=require('../lib/public-product-match.js');
const cached=new Map(),inflight=new Map();
const HEADERS={Accept:'application/json','User-Agent':'JohairahsBakery/1.2 (https://johairahs-bakery-system.vercel.app; evidence-first price history)'};
const money=value=>{const n=Number(value);return Number.isFinite(n)&&n>0&&n<=200000?Math.round(n*100)/100:null};
const dateOk=value=>{const v=String(value||'');if(!/^\d{4}-\d\d-\d\d$/.test(v)||v>'2099-12-31'||v<'2020-01-01'||v>new Date().toISOString().slice(0,10))return false;const parsed=Date.parse(v+'T00:00:00Z');return Number.isFinite(parsed)&&new Date(parsed).toISOString().slice(0,10)===v;};
function normalizeObservations(rows,barcode){
 const seen=new Set(),result=[];
 for(const r of Array.isArray(rows)?rows:[]){
  if(r?.currency!=='PHP'||!sameBarcode(r.product_code??r.product?.code,barcode))continue;
  if(r.price_per&&r.price_per!=='UNIT')continue;
  if(r.duplicate_of||!dateOk(r.date))continue;
  const amount=money(r.price);
  if(!amount)continue;
  const location=clean(r.location?.osm_display_name||r.location?.osm_name||'',75);
  const id=String(r.id??'').replace(/[^\d]/g,'');
  const key=id||(r.date+'|'+amount+'|'+location);
  if(seen.has(key))continue;
  seen.add(key);
  result.push({
   date:r.date,price:amount,currency:'PHP',location,
   discounted:r.price_is_discounted===true,
   source:'Open Prices',
   source_url:id?'https://prices.openfoodfacts.org/app/prices/'+id:
    'https://prices.openfoodfacts.org/app/prices?product_code='+encodeURIComponent(barcode)
  });
 }
 return result.sort((a,b)=>b.date.localeCompare(a.date)).slice(0,18);
}
async function obtain(barcode){
 const key=barcode,old=cached.get(key);
 if(old&&old.exp>Date.now())return old.value;
 if(inflight.has(key))return inflight.get(key);
 const load=(async()=>{
  try{
   const qs=new URLSearchParams({product_code:barcode,currency:'PHP',size:'50',order_by:'-date'});
   const response=await fetch('https://prices.openfoodfacts.org/api/v1/prices?'+qs,{
    headers:HEADERS,signal:AbortSignal.timeout(7000),redirect:'error'
   });
   if(!response.ok)throw Error('source_status_'+response.status);
   const json=await response.json();
   const observations=normalizeObservations(json.items,barcode);
   const amounts=observations.map(item=>item.price);
   const payload={
    barcode,source:'Open Prices',scope:'Community-submitted Philippine peso price observations',
    observations,latest:observations[0]||null,
    range:amounts.length?{min:Math.min(...amounts),max:Math.max(...amounts)}:null,
    count:observations.length,
    note:'Different dates, stores, promotions or locations are not directly comparable. Reference only, not a current store selling price.',
    retrieved_at:new Date().toISOString(),paid_api_used:false
   };
   if(cached.size>120)cached.delete(cached.keys().next().value);
   cached.set(key,{value:payload,exp:Date.now()+15*60*1000});
   return payload;
  }catch{return {barcode,source:'Open Prices',observations:[],count:0,latest:null,range:null,note:'Price observations unavailable right now.',paid_api_used:false}}
 })().finally(()=>inflight.delete(key));
 inflight.set(key,load);return load;
}
module.exports=async(req,res)=>{
 const send=(status,body)=>{res.statusCode=status;res.setHeader('Content-Type','application/json; charset=utf-8');res.setHeader('Cache-Control',status===200?'public, s-maxage=240':'no-store');res.setHeader('X-Content-Type-Options','nosniff');res.end(JSON.stringify(body))};
 if(req.method!=='GET'){res.setHeader('Allow','GET');return send(405,{error:'Method not allowed'})}
 const barcode=clean(req.query?.barcode,20);
 if(!codePattern.test(barcode))return send(400,{error:'A valid 8, 12, 13 or 14 digit barcode is required'});
 return send(200,await obtain(barcode));
};
module.exports._test={normalizeObservations,money,dateOk};
