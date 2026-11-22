'use strict';
// Only manually verified manufacturer pages with an exact public GTIN may be
// included here. Future entries must be checked against the official brand site.
const {codePattern,packKey,score}=require('./public-product-match.js');
const catalog=[
 {
  code:'4800086040879',
  product_name:'Selecta Supreme Double Dutch Ice Cream',
  brands:'Selecta',quantity:'750ml',
  description:'Vanilla ice cream with cashews, chocolate chips and marshmallows',
  image_url:'https://assets.unileversolutions.com/v1/124824328.png',
  source:'Selecta Philippines',
  source_url:'https://www.selectaphilippines.com/p/supreme-double-dutch-ice-cream-750ml.html/04800086040879'
 }
];
function manufacturerReferences(query){
 const searched=String(query||'').trim(),requestedPack=packKey(searched);
 return catalog.filter(row=>
  codePattern.test(searched)?row.code.padStart(14,'0')===searched.padStart(14,'0'):
  score(row.product_name+' '+row.quantity,searched)>0&&
  (!requestedPack||requestedPack===packKey(row.quantity)))
 .map(row=>({...row,image_source:row.source,image_source_url:row.source_url,
  image_front_small_url:'',public_price:null,country_ph:true,
  retrieved_at:new Date().toISOString(),information_quality:'Manufacturer product information'}));
}
module.exports={manufacturerReferences};
