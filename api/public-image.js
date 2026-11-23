'use strict';
const {clean,codePattern,publicImageUrl}=require('../lib/public-product-match.js');
const {lookupReferenceDetails}=require('./public-search.js');

// Fill missing evidence for a specific reference using the same sources as search.
module.exports=async(req,res)=>{
 const send=(status,body)=>{
  res.statusCode=status;
  res.setHeader('Access-Control-Allow-Origin','*');
  res.setHeader('Content-Type','application/json; charset=utf-8');
  res.setHeader('Cache-Control',status===200?'public, s-maxage=60':'no-store');
  res.setHeader('X-Content-Type-Options','nosniff');
  res.end(JSON.stringify(body));
 };
 if(req.method!=='GET'){res.setHeader('Allow','GET');return send(405,{error:'Method not allowed'});}
 const name=clean(req.query?.name,130),pack=clean(req.query?.pack,65),code=clean(req.query?.barcode,20);
 const brands=clean(req.query?.brand,100),fields=clean(req.query?.fields,20)||'image,price';
 if(code&&!codePattern.test(code))return send(400,{error:'Invalid barcode'});
 if(name.length<4&&!code)return send(400,{error:'Provide a product name or valid barcode'});
 try{
  const evidence=await lookupReferenceDetails({product_name:name,quantity:pack,code,brands},{
   image:fields.includes('image'),price:fields.includes('price'),exclude:publicImageUrl(req.query?.exclude),fast:String(req.query?.fast||'')==='1'
  });
  return send(200,evidence);
 }catch{return send(502,{error:'Product evidence is temporarily unavailable'});}
};
