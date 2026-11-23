'use strict';
// Barcode-first reference enrichment. Retailer listings that do not publish a
// GTIN may contribute a picture or PHP price ONLY after a strict name + pack
// match to an independently barcode-identified product.
const {clean,codePattern,packKey,productSize,stripSize,sameBarcode,publicImageUrl}=require('./public-product-match.js');
const words=value=>new Set(String(value||'').toLowerCase().normalize('NFKD')
 .replace(/[\u0300-\u036f]/g,'').replace(/\bicecream\b/g,'ice cream')
 .replace(/[^a-z0-9]+/g,' ').split(' ').filter(s=>s.length>=3));
function barcodeRetailMatch(identified,listing){
 if(!identified?.product_name||!listing?.product_name)return false;
 const code=clean(listing.code,20);
 if(codePattern.test(code))return sameBarcode(identified.code,code);
 if(code)return false;
 const aPack=packKey(productSize(identified)),bPack=packKey(productSize(listing));
 if(!aPack||aPack!==bPack)return false;
 const brandA=words(identified.brands),brandB=words(listing.brands);
 if(brandA.size&&brandB.size&&![...brandA].some(x=>brandB.has(x)))return false;
 const a=words(stripSize(identified.product_name));
 const b=words(stripSize(listing.product_name));
 if(a.size<2||b.size<2)return false;
 const common=[...a].filter(x=>b.has(x));
 // One entire name must be contained in the other. Partial overlap is not
 // sufficient: this prevents a different flavor or similarly named variant.
 return common.length>=2&&(common.length===a.size||common.length===b.size);
}
function combineBarcodeEvidence(identified,listings){
 for(const row of identified){
  const matches=listings.filter(item=>barcodeRetailMatch(row,item));
  row.photo_candidates??=[];
  row.price_references??=[];
  for(const candidate of matches){
   const src=publicImageUrl(candidate.image_url||candidate.image_front_small_url);
   if(src){
    if(!row.photo_candidates.some(x=>x.image_url===src))row.photo_candidates.push({
     image_url:src,image_source:candidate.image_source||candidate.source,
     image_source_url:candidate.image_source_url||candidate.source_url});
    // Prefer a retailer photograph over a community photograph; retain both.
    const community=!row.image_url||/Open (?:Food|Beauty|Pet Food|Products) Facts|UPCitemdb/.test(row.image_source||row.source||'');
    if(community||!publicImageUrl(row.image_url)){
     row.image_url=src;row.image_source=candidate.image_source||candidate.source;
     row.image_source_url=candidate.image_source_url||candidate.source_url;
     row.image_match_basis='name_and_pack_size';
    }
   }
   const price=candidate.public_price;
   if(price&&price.currency==='PHP'&&Number(price.price)>0&&
      ['retailer','wholesale_case','observed','suggested'].includes(price.kind)&&price.source_url){
    const verified={...price,match_basis:'name_and_pack_size'};
    if(!row.price_references.some(x=>x.source_url===verified.source_url&&x.kind===verified.kind))
     row.price_references.push(verified);
    const ranks={retailer:6,wholesale_case:5,observed:4,suggested:3};
    if(!row.public_price||(ranks[verified.kind]||0)>(ranks[row.public_price.kind]||0))
     row.public_price=verified;
   }
  }
 }
 return identified;
}
module.exports={barcodeRetailMatch,combineBarcodeEvidence};
