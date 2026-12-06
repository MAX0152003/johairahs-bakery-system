'use strict';
const {eligible,query,callProvider}=require('../lib/free-product-ai-v208.cjs');
const {validateTask,callHybrid}=require('../lib/gemini-hybrid-v223.cjs');
const cache=new Map(),pending=new Map(),limits=new Map(),globalCalls=[];
const send=(res,status,data)=>{res.statusCode=status;res.setHeader('Content-Type','application/json; charset=utf-8');res.setHeader('Cache-Control','no-store');res.end(JSON.stringify(data))};
function budget(uid){
 const now=Date.now(),day=86400000;
 while(globalCalls.length&&globalCalls[0]<now-day)globalCalls.shift();
 for(const [k,v] of limits)if(v.at<now-day)limits.delete(k);
 const x=limits.get(uid)||{at:now,n:0};
 if(globalCalls.length>=30||x.n>=8||limits.size>=1000&&!limits.has(uid))return false;
 limits.set(uid,{at:x.at,n:x.n+1});globalCalls.push(now);return true;
}
async function member(req){
 const token=String(req.headers?.authorization||'').match(/^Bearer ([^\s]+)$/i)?.[1],key=process.env.SUPABASE_PUBLISHABLE_KEY||process.env.SUPABASE_ANON_KEY;
 if(!token||!key)return '';
 const base=(process.env.SUPABASE_URL||'https://zeofwszebbvfiemrafjp.supabase.co').replace(/\/$/,'');
 const headers={apikey:key,Authorization:'Bearer '+token};
 try{const r=await fetch(base+'/auth/v1/user',{headers,signal:AbortSignal.timeout(3000)});if(!r.ok)return '';const u=await r.json();if(!/^[0-9a-f-]{36}$/i.test(u.id||''))return '';
 const p=await fetch(base+'/rest/v1/profiles?select=role,active&user_id=eq.'+encodeURIComponent(u.id),{headers,signal:AbortSignal.timeout(3000)});if(!p.ok)return '';
 const rows=await p.json();const profile=Array.isArray(rows)&&rows.find(x=>x.active===true&&['owner','staff'].includes(x.role));return profile?{id:u.id,role:profile.role}:null;
 }catch{return ''}
}
module.exports=async(req,res)=>{
 if(req.method!=='POST')return send(res,405,{error:'Method not allowed'});
 const providers=eligible();if(!providers.length)return send(res,200,{query:'',status:'free_provider_not_configured'});
 let body=req.body;if(typeof body==='string')try{body=JSON.parse(body)}catch{return send(res,400,{error:'Invalid JSON'})}
 if(body?.task){
  const task=validateTask(body);if(!task)return send(res,400,{status:'invalid_public_task'});
  const auth=await member(req);if(!auth)return send(res,401,{status:'membership_required'});
  if(['health','category','packaging'].includes(task.task)&&auth.role!=='owner')return send(res,403,{status:'owner_required'});
  if(!providers.includes('gemini'))return send(res,200,{status:'not_configured'});
  const k='hybrid:'+JSON.stringify(task.task==='photo'?{task:'photo',image:require('node:crypto').createHash('sha256').update(task.image).digest('hex')}:task);
  const prior=cache.get(k);if(prior&&Date.now()-prior.at<3600000&&task.task!=='health')return send(res,200,prior.value);
  if(!budget(auth.id))return send(res,200,{status:'local_quota_exhausted'});
  const value=await callHybrid(task);if(value.status==='ok'&&task.task!=='health'){if(cache.size>=100)cache.delete(cache.keys().next().value);cache.set(k,{at:Date.now(),value});}
  return send(res,200,value);
 }
 if(!body||Object.keys(body).some(k=>k!=='query')||!query(body.query))return send(res,400,{error:'Only a public product search phrase is supported'});
 const auth=await member(req);if(!auth)return send(res,401,{error:'Active store membership required'});const uid=auth.id;
 const q=query(body.query),key=q.toLowerCase(),hit=cache.get(key);
 if(hit&&Date.now()-hit.at<3600000)return send(res,200,hit.value);
 if(pending.has(key))return send(res,200,await pending.get(key));
 const job=(async()=>{
  const offset=[...q.toLowerCase()].reduce((n,c)=>(n*31+c.charCodeAt(0))>>>0,0)%providers.length;
  const ordered=providers.slice(offset).concat(providers.slice(0,offset));
  for(const provider of ordered.slice(0,2)){
   if(!budget(uid))break;
   const result=await callProvider(provider,q);
   if(result)return {query:result,provider,status:'suggestion'};
  }
  return {query:'',status:'free_provider_unavailable'};
 })();
 pending.set(key,job);
 try{const value=await job;if(cache.size>=100)cache.delete(cache.keys().next().value);cache.set(key,{at:Date.now(),value});return send(res,200,value)}finally{pending.delete(key)}
};
