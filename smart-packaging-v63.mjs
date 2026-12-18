/** V63 evidence-based receipt packaging inference.
 * Automatic only when explicit printed multipliers, an exact product
 * Owner-confirmed pack rule, or a posted receipt establishes the conversion.
 * Without evidence, request just the missing multiplier.
 */
const tidy=x=>String(x??'').trim().toLowerCase().replace(/[^a-z0-9]+/g,' ');
const canonical=x=>({cases:'case',boxes:'box',cartons:'carton',bottles:'bottle',packs:'pack',
 pieces:'piece',pcs:'piece',reams:'ream',trays:'tray',sacks:'sack',ties:'tie',
 sachets:'sachet',bags:'bag',units:'piece'})[tidy(x)]||tidy(x);
export function findMatchingReceiptLine(ocr='',product={}){
 const lines=String(ocr).split(/\r?\n/).map(x=>x.trim()).filter(Boolean).slice(0,160);
 const keys=tidy(product.name).split(' ').filter(x=>x.length>3&&!/^\d/.test(x)).slice(0,9);
 const barcode=String(product.barcode||'').replace(/\D/g,'');
 if(!keys.length&&!barcode)return '';
 const ranked=lines.map((line,i)=>{
  const t=tidy(line);
  const hits=keys.filter(k=>t.split(' ').includes(k)).length;
  const bar=/^\d{8,14}$/.test(barcode)&&new RegExp('(?:^|[^0-9])'+barcode+'(?:[^0-9]|$)').test(line);
  return {i,hits,confidence:bar?1:hits/Math.max(1,keys.length)};
 }).sort((a,b)=>b.confidence-a.confidence);
 const match=ranked[0];
 if(!match||(match.confidence<.6&&match.hits<2))return '';
 if(ranked[1]&&ranked[1].confidence===match.confidence&&ranked[1].hits===match.hits&&lines[ranked[1].i]!==lines[match.i])return '';
 // OCR line breaks do not prove that the next row belongs to this product.
 return lines[match.i].slice(0,350);
}
export function extractPackageMultipliers(text,outerName){
 const outer=canonical(outerName),raw=String(text||'');
 const regex=/\b(\d{1,4})\s*(bottles?|packs?|pieces?|pcs|reams?|ties?|sachets?|bags?)\s*(?:\/|per|in each|each)\s*(cases?|box(?:es)?|cartons?|reams?|packs?|trays?|sacks?|ties?)\b/gi;
 const evidence=[...raw.matchAll(regex)].map(m=>({
  count:Number(m[1]),inner:canonical(m[2]),outer:canonical(m[3])
 })).filter(x=>x.count>=1&&x.count<=10000);
 const firsts=evidence.filter(x=>x.outer===outer),first=firsts[0];
 if(new Set(firsts.map(x=>x.count+'|'+x.inner)).size>1)return {perOuter:null,innerName:null,perInner:null,unitName:null,source:'Conflicting printed conversions'};
 if(!first)return {perOuter:null,innerName:null,perInner:null,unitName:null,source:''};
 const seconds=evidence.filter(x=>x.outer===first.inner),second=seconds[0];
 if(new Set(seconds.map(x=>x.count+'|'+x.inner)).size>1||second?.inner===outer)return {perOuter:null,innerName:null,perInner:null,unitName:null,source:'Conflicting printed conversions'};
 return {perOuter:first.count,innerName:first.inner,
  perInner:second?.count|| (['bottle','piece','sachet'].includes(first.inner)?1:null),
  unitName:second?.inner||first.inner,
  source:'Explicit receipt packaging text'};
}
const validConversion=(a,b,inner,unit)=>Number.isSafeInteger(Number(a))&&Number(a)>0&&Number(a)<=10000&&Number.isSafeInteger(Number(b))&&Number(b)>0&&Number(b)<=10000&&Number(a)*Number(b)<=1000000&&Boolean(String(inner||'').trim()&&String(unit||'').trim());
const invalidConversion=source=>({perOuter:null,innerName:null,perInner:null,unitName:null,strength:'unknown',source});
export function packagingEvidence({product={},outerName='',rules=[],ocrText='',previous=[]}={}){
 const outer=canonical(outerName);
 const matching=rules.filter(x=>x.product_id===product.id&&
  canonical(x.outer_name)===outer&&!x.conflict);
 if(matching.length>1||rules.some(x=>x.product_id===product.id&&canonical(x.outer_name)===outer&&x.conflict))return {perOuter:null,innerName:null,perInner:null,unitName:null,strength:'unknown',source:'Conflicting owner packaging records; review required'};
 if(matching.length===1){
  const r=matching[0];
  if(!validConversion(r.per_outer,r.per_inner,r.inner_name,r.unit_name))return invalidConversion('Invalid owner packaging record; review required');
  return {perOuter:Number(r.per_outer),innerName:r.inner_name,
   perInner:Number(r.per_inner),unitName:r.unit_name,
   strength:'verified',source:r.source||'Verified packaging history'};
 }
 const older=previous.filter(x=>x.product_id===product.id&&
  x.packaging_detail?.confirmed===true&&canonical(x.packaging_detail.outerName)===outer);
 const signatures=new Set(older.map(x=>[
  x.packaging_detail.perOuter,x.packaging_detail.innerName,
  x.packaging_detail.perInner,x.packaging_detail.unitName].join('|')));
 if(signatures.size>1)return {perOuter:null,innerName:null,perInner:null,unitName:null,strength:'unknown',source:'Conflicting posted packaging records; review required'};
 if(signatures.size===1&&older.length){
  const r=older[0].packaging_detail;
  if(!validConversion(r.perOuter,r.perInner,r.innerName,r.unitName))return invalidConversion('Invalid posted packaging record; review required');
  return {perOuter:Number(r.perOuter),innerName:r.innerName,
   perInner:Number(r.perInner),unitName:r.unitName,
   strength:'verified',source:'Previously posted verified receipt'};
 }
 const raw=findMatchingReceiptLine(ocrText,product);
 const found=extractPackageMultipliers(raw,outer);
 if(found.perOuter){
  return {...found,strength:found.perInner?'receipt-printed':'incomplete'};
 }
 if(canonical(product.unit)===outer&&['piece','bottle','pack','sachet'].includes(outer)){
  return {perOuter:1,innerName:outer,perInner:1,unitName:outer,
   strength:'unit-equivalent',source:'Product is already sold in this unit'};
 }
 return {perOuter:null,innerName:null,perInner:null,unitName:null,strength:'unknown',
  source:'No verified units-per-package record'};
}
export function detectReceiptPrice(line,outerQty,outerName){
 const raw=String(line||'').slice(0,350);
 const money=[...raw.matchAll(/(?:₱|php\s*)\s*([\d,]+(?:\.\d{2})?)/gi)]
  .map(m=>Number(m[1].replaceAll(',',''))).filter(n=>Number.isFinite(n)&&n>0);
 if(!money.length)return {basis:null,amount:null,evidence:''};
 const explicit=/\b(?:total|amount due|line amount|line total|subtotal)\s*:?\s*(?:₱|php\s*)?([\d,]+(?:\.\d{2})?)/i.exec(raw);
 if(explicit){
  const amount=Number(explicit[1].replaceAll(',',''));
  return Number.isFinite(amount)?{basis:'line',amount,evidence:'Receipt printed line total'}:{basis:null,amount:null,evidence:''};
 }
 const unit=/(?:₱|php\s*)\s*([\d,]+(?:\.\d{2})?)\s*(?:\/|per)\s*(cases?|box(?:es)?|cartons?|bottles?|packs?|pieces?|pcs)\b/i.exec(raw);
 if(unit&&canonical(unit[2])===canonical(outerName)){
  const amount=Number(unit[1].replaceAll(',',''));
  return {basis:'outer',amount,evidence:'Receipt explicitly prices each '+outerName};
 }
 // OCR "10 x ₱200 = ₱2000" has an unambiguous line total only
 // when both arithmetic and trailing total match exactly.
 if(money.length>=2&&outerQty>0&&Math.abs(money[0]*outerQty-money.at(-1))<.02)
  return {basis:'line',amount:money.at(-1),evidence:'Verified printed unit-price multiplication'};
 return {basis:null,amount:null,evidence:'Receipt price basis not proven'};
}
