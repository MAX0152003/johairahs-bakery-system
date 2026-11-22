'use strict';
/* Small cached health snapshot; checks availability, not the accuracy of any price. */
const SOURCES=[
 {name:'Open Food Facts',url:'https://world.openfoodfacts.org/api/v2/search?page_size=1&fields=code'},
 {name:'Open Beauty Facts',url:'https://world.openbeautyfacts.org/api/v2/search?page_size=1&fields=code'},
 {name:'Open Pet Food Facts',url:'https://world.openpetfoodfacts.org/api/v2/search?page_size=1&fields=code'},
 {name:'Open Products Facts',url:'https://world.openproductsfacts.org/api/v2/search?page_size=1&fields=code'}
];
let snapshot={checked_at:null,status:'unknown',sources:[],available:0,total:SOURCES.length};
let refreshAt=0,inflight=null;
async function check(){
 const result=await Promise.allSettled(SOURCES.map(async source=>{
  const started=Date.now();
  try{
   const response=await fetch(source.url,{headers:{Accept:'application/json','User-Agent':'JohairahsBakery/1.1'},signal:AbortSignal.timeout(4800)});
   return {source:source.name,status:response.ok?'available':'degraded',latency_ms:Date.now()-started};
  }catch{return {source:source.name,status:'unavailable',latency_ms:null}}
 }));
 const sources=result.map((r,i)=>r.status==='fulfilled'?r.value:{source:SOURCES[i].name,status:'unavailable',latency_ms:null});
 const available=sources.filter(s=>s.status==='available').length;
 snapshot={checked_at:new Date().toISOString(),status:available===SOURCES.length?'available':available>0?'degraded':'unavailable',sources,available,total:SOURCES.length,
  disclaimer:'Availability is not proof of product accuracy or a confirmed store selling price.'};
 refreshAt=Date.now()+5*60*1000;
 return snapshot;
}
module.exports=async(req,res)=>{
 res.setHeader('Content-Type','application/json; charset=utf-8');
 res.setHeader('Cache-Control','public, max-age=90');
 if(req.method!=='GET'){res.statusCode=405;return res.end(JSON.stringify({error:'Method not allowed'}))}
 if(Date.now()>=refreshAt&&!inflight)inflight=check().finally(()=>{inflight=null});
 if(inflight)await inflight;
 res.statusCode=200;res.end(JSON.stringify(snapshot));
};
