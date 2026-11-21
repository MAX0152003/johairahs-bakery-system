'use strict';
let snapshot={at:0,status:'unknown',latency_ms:null};
module.exports=async(req,res)=>{
 res.setHeader('Content-Type','application/json');res.setHeader('Cache-Control','public, max-age=120');
 if(req.method!=='GET'){res.statusCode=405;return res.end(JSON.stringify({error:'Method not allowed'}))}
 if(Date.now()-snapshot.at>300000){
  const start=Date.now();
  try{const response=await fetch('https://world.openfoodfacts.org/api/v2/search?page_size=1&fields=code',{headers:{Accept:'application/json','User-Agent':'JohairahsBakery/1.0'},signal:AbortSignal.timeout(4500)});snapshot={at:Date.now(),status:response.ok?'available':'degraded',latency_ms:Date.now()-start}}
  catch{snapshot={at:Date.now(),status:'unavailable',latency_ms:null}}
 }
 res.statusCode=200;res.end(JSON.stringify({source:'Open Food Facts',...snapshot,disclaimer:'Availability does not guarantee product coverage or price accuracy'}))
};
