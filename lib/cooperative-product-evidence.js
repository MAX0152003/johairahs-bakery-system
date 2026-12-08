'use strict';
// Combine independent public evidence into one product reference, without
// fabricating facts or mixing similarly named flavors, sizes or barcodes.
const {clean,codePattern,packKey,productSize,stripSize,sameBarcode,publicImageUrl}=require('./public-product-match.js');
const trustedRetail=new Set([
 'Sta. Lucia Grocers','Citimart Delivery','Iloilo Supermart','Emmaflor Drugstore',
 'MerryMart Wholesale','Daily Supermarket','Lazada PH','Watsons Philippines',
 'WalterMart Delivery','Mercury Drug','Puregold','Robinsons Supermarket',
 'Selecta Philippines','Nestlé MILO'
]);
const normalized=value=>String(value||'').toLowerCase().normalize('NFKD')
 .replace(/[\u0300-\u036f]/g,'').replace(/\bicecream\b/g,'ice cream')
 .replace(/[^a-z0-9]+/g,' ').trim().replace(/\s+/g,' ');
const tokens=value=>normalized(value).split(' ').filter(Boolean);
const barcode=value=>sameBarcode(String(value||''),String(value||''))?String(value):'';
const sourceName=item=>clean(item.source||'Unknown source',80);
const urlOf=item=>clean(item.source_url||item.product_source_url||'',700);
function nameParts(item){
 const name=tokens(stripSize(item.product_name));
 const brand=new Set(tokens(item.brands));
 return name.filter(token=>!brand.has(token)).join(' ');
}
function compatible(a,b){
 const aCode=barcode(a.code),bCode=barcode(b.code);
 if(aCode&&bCode&&!sameBarcode(aCode,bCode))return '';
 const aPack=packKey(productSize(a)),bPack=packKey(productSize(b));
 if(aPack&&bPack&&aPack!==bPack)return '';
 // Identical valid product GTINs are stronger than inconsistent community
 // brand spellings. Keep the selected source's strongest brand information.
 if(aCode&&bCode)return 'exact_barcode';
 const brandA=tokens(a.brands),brandB=tokens(b.brands);
 if(brandA.length&&brandB.length&&!brandA.some(x=>brandB.includes(x)))return '';
 const nA=nameParts(a),nB=nameParts(b);
 // A name-only record can enrich a verified GTIN if there is a strictly
 // matching product name and package, not just one common keyword.
 if(nA.length<6||nB.length<6||nA!==nB)return '';
 return aPack&&bPack?'exact_name_and_pack':'exact_name';
}
function priority(p){
 const source=sourceName(p);
 return (p.verified_product_page?45:0)+(trustedRetail.has(source)?35:0)+
  (barcode(p.code)?25:0)+(packKey(productSize(p))?18:0)+
  (publicImageUrl(p.image_url||p.image_front_small_url)?12:0)+
  (p.public_price?.currency==='PHP'&&Number(p.public_price.price)>0?8:0);
}
function evidence(row,matched_on){
 const src=sourceName(row),url=urlOf(row);
 return {source:src,source_url:url,matched_on,retrieved_at:row.retrieved_at||null};
}
function photoScore(image){
 const source=image.image_source||image.source||'';
 return (trustedRetail.has(source)?35:0)+
  (source==='Open Food Facts'?15:0)+(image.image_match_basis==='exact_barcode'?25:0)+
  (image.verified_product_page?10:0);
}
const priceRank={retailer:60,observed:45,suggested:28,wholesale_case:20};
function priceScore(price){
 const date=Date.parse(price.date||price.retrieved_at||'');
 return (priceRank[price.kind]||0)+(price.match_basis==='exact_barcode'?18:
  price.match_basis==='barcode'?18:price.match_basis==='exact_name_and_pack'?7:0)+
  (Number.isFinite(date)?Math.max(0,10-Math.floor((Date.now()-date)/86400000/30)):0);
}
function acceptablePrice(value){
 if(value?.kind==='wholesale_case'){const count=Number(value.case_quantity),total=Number(value.case_price);if(!Number.isSafeInteger(count)||count<2||!Number.isFinite(total)||total<=0||Math.abs(Number(value.price)-Math.round(total/count*100)/100)>.011)return false;}
 return Boolean(value&&value.currency==='PHP'&&Number.isFinite(Number(value.price))&&
  Number(value.price)>0&&Number(value.price)<200000&&value.source_url&&
  (value.price_per===undefined||value.price_per==='UNIT')&&
  ['retailer','observed','suggested','wholesale_case'].includes(value.kind));
}
function addPhoto(target,photo){
 const image=publicImageUrl(photo.image_url||photo.image_front_small_url);
 if(!image)return;
 target.photo_candidates??=[];
 const entry={image_url:image,image_source:photo.image_source||photo.source||'',
  image_source_url:photo.image_source_url||photo.source_url||'',
  image_match_basis:photo.image_match_basis||''};
 if(!target.photo_candidates.some(p=>p.image_url===image))target.photo_candidates.push(entry);
}
function addPrice(target,price,match){
 if(!acceptablePrice(price))return;
 const p={...price,match_basis:price.match_basis||match};
 target.price_references??=[];
 if(!target.price_references.some(q=>q.source_url===p.source_url&&q.kind===p.kind&&Number(q.price)===Number(p.price)))
  target.price_references.push(p);
}
function refresh(target){
 const photos=target.photo_candidates||[];
 photos.sort((a,b)=>photoScore(b)-photoScore(a));
 if(photos[0]){
  target.image_url=photos[0].image_url;
  target.image_source=photos[0].image_source;
  target.image_source_url=photos[0].image_source_url;
  target.image_match_basis=photos[0].image_match_basis;
  target.field_sources??={};
  target.field_sources.image_url=photos[0].image_source||target.source;
 }
 const prices=target.price_references||[];
 prices.sort((a,b)=>priceScore(b)-priceScore(a));
 if(prices[0]){
  target.public_price=prices[0];
  target.field_sources??={};
  target.field_sources.public_price=prices[0].source||target.source;
 }
 target.price_references=prices.slice(0,14);
 target.photo_candidates=photos.slice(0,10);
 target.evidence_sources=[...new Set((target.source_evidence||[]).map(p=>p.source).filter(Boolean))];
 const hosts=new Set();for(const e of target.source_evidence||[]){try{const u=new URL(e.source_url);if(u.protocol==='https:')hosts.add(u.hostname.replace(/^www\\./,''))}catch{}}
 target.identity_evidence={basis:barcode(target.code)&&target.verified_product_page?'barcode_and_verified_page':barcode(target.code)?'barcode_reference':packKey(productSize(target))&&hosts.size>=2?'multiple_host_pack_reference':'single_or_incomplete_reference',independent_hosts:hosts.size,requires_owner_review:true};
 target.evidence_completeness={
  barcode:Boolean(barcode(target.code)),name:Boolean(target.product_name),
  brand:Boolean(target.brands),pack:Boolean(productSize(target)),
  image:Boolean(publicImageUrl(target.image_url)),price:Boolean(target.public_price),
  source_count:target.evidence_sources.length
 };
 return target;
}
function start(row){
 const item={...row,source_evidence:[...(row.source_evidence||[])],
  photo_candidates:[],price_references:[],field_sources:{...(row.field_sources||{})}};
 delete item.public_price;
 item.image_url=publicImageUrl(row.image_url)||'';
 item.image_front_small_url=publicImageUrl(row.image_front_small_url)||'';
 const own=evidence(row,'original_record');
 if(!item.source_evidence.some(e=>e.source===own.source&&e.source_url===own.source_url))
  item.source_evidence.push(own);
 for(const key of ['product_name','brands','quantity','description','categories','code'])
  if(item[key])item.field_sources[key]=sourceName(row);
 addPhoto(item,row);
 for(const photo of row.photo_candidates||[])addPhoto(item,photo);
 addPrice(item,row.public_price,barcode(row.code)?'exact_barcode':'source_listing');
 for(const price of row.price_references||[])addPrice(item,price,'source_listing');
 return refresh(item);
}
function contribute(target,incoming,basis){
 const source=sourceName(incoming);
 const evid=evidence(incoming,basis);
 if(!target.source_evidence.some(e=>e.source===evid.source&&e.source_url===evid.source_url))
  target.source_evidence.push(evid);
 for(const sourceRow of incoming.source_evidence||[])
  if(!target.source_evidence.some(e=>e.source===sourceRow.source&&e.source_url===sourceRow.source_url))
   target.source_evidence.push(sourceRow);
 const safeSku=basis==='exact_barcode'||basis==='exact_name_and_pack';
 const canReplaceName=Boolean(safeSku&&incoming.verified_product_page&&
  !target.verified_product_page&&incoming.product_name);
 if(canReplaceName){
  target.product_name=incoming.product_name;
  target.field_sources.product_name=source;
  target.verified_product_page=true;
 }
 if(safeSku&&!target.code&&barcode(incoming.code)){
  target.code=incoming.code;target.field_sources.code=source;
 }
 for(const key of ['brands','quantity','description','categories']){
  if(!target[key]&&incoming[key]&&(safeSku||key==='brands'||key==='categories')){
   target[key]=incoming[key];target.field_sources[key]=incoming.field_sources?.[key]||source;
  }
 }
 if(incoming.country_ph)target.country_ph=true;
 // A seller photograph without a printed GTIN is usable only on an exact
 // product + pack match. Price references follow the same rule.
 if(safeSku){
  const entry={...incoming,
   image_match_basis:basis,image_source:incoming.image_source||source};
  addPhoto(target,entry);
  for(const photo of incoming.photo_candidates||[])addPhoto(target,{...photo,image_match_basis:basis});
  addPrice(target,incoming.public_price,basis);
  for(const price of incoming.price_references||[])addPrice(target,price,basis);
 }
 return refresh(target);
}
function mergeCooperativeEvidence(records,{query='',onlyBarcode=''}={}){
 const rows=(Array.isArray(records)?records:[])
  .filter(p=>p&&typeof p==='object'&&clean(p.product_name).length>=3)
  .sort((a,b)=>priority(b)-priority(a));
 const out=[];
 for(const row of rows){
  const matches=out.map(p=>({p,basis:compatible(p,row)})).filter(x=>x.basis&&!(x.basis==='exact_name'&&barcode(row.code)&&!barcode(x.p.code)));
  const exact=matches.filter(x=>x.basis==='exact_barcode');
  const chosen=exact.length===1?exact[0]:matches.length===1?matches[0]:null;
  if(chosen)contribute(chosen.p,row,chosen.basis);
  else out.push(start(row));
 }
 const final=onlyBarcode?out.filter(p=>sameBarcode(p.code,onlyBarcode)):out;
 final.forEach(refresh);
 const wanted=normalized(query);
 const withQuery=p=>{
  const name=normalized(p.product_name);
  return wanted&&name.includes(wanted)?15:0;
 };
 return final.sort((a,b)=>
  (Number(b.evidence_completeness.image)+Number(b.evidence_completeness.price))*45+
  b.evidence_completeness.source_count*9+priority(b)+withQuery(b)-
  ((Number(a.evidence_completeness.image)+Number(a.evidence_completeness.price))*45+
  a.evidence_completeness.source_count*9+priority(a)+withQuery(a))
 );
}
module.exports={mergeCooperativeEvidence,compatible,acceptablePrice};
