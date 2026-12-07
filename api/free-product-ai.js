'use strict';
const {eligible,query,callProvider}=require('../lib/free-product-ai-v208.cjs');
const {validateTask,callHybrid}=require('../lib/gemini-hybrid-v223.cjs');
const {createCoordinator}=require('../lib/ai-coordinator-v235.cjs');
const coordinator=createCoordinator(),limits=new Map(),globalCalls=[];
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
 const providers=eligible();
 let body=req.body;if(typeof body==='string')try{body=JSON.parse(body)}catch{return send(res,400,{error:'Invalid JSON'})}
 if(body?.task==='status'&&Object.keys(body).length===1){const auth=await member(req);if(!auth||auth.role!=='owner')return send(res,403,{status:'owner_required'});return send(res,200,{status:'ok',result:{providers:coordinator.status(providers),metrics:coordinator.stats(),scope:'current server instance'}});}
 if(!providers.length)return send(res,200,{query:'',status:'free_provider_not_configured'});
 if(body?.task){
  const task=validateTask(body);if(!task)return send(res,400,{status:'invalid_public_task'});
  const auth=await member(req);if(!auth)return send(res,401,{status:'membership_required'});
  if(['health','category','packaging','reconcile','image_quality','vision_health'].includes(task.task)&&auth.role!=='owner')return send(res,403,{status:'owner_required'});
  if(!providers.includes('gemini'))return send(res,200,{status:'not_configured'});
  const k='hybrid:'+auth.id+':'+JSON.stringify(['photo','image_quality'].includes(task.task)?{task:task.task,label:task.label||'',image:require('node:crypto').createHash('sha256').update(task.image).digest('hex')}:task);
  const value=await coordinator.run(k,async()=>{if(task.task!=='health'&&!coordinator.available('gemini'))return {status:'provider_cooldown'};if(!budget(auth.id))return {status:'local_quota_exhausted'};const started=Date.now();const result=await callHybrid(task);coordinator.record('gemini',result.status,Date.now()-started);return result;},{priority:task.task==='photo'||task.task==='health'?3:task.task==='rank'?2:1,cacheable:!['health','photo','image_quality','vision_health','category','packaging','rank'].includes(task.task)});
  return send(res,200,value);
 }
 if(!body||Object.keys(body).some(k=>k!=='query')||!query(body.query))return send(res,400,{error:'Only a public product search phrase is supported'});
 const auth=await member(req);if(!auth)return send(res,401,{error:'Active store membership required'});const uid=auth.id;
 const q=query(body.query),key='query:'+uid+':'+q.toLowerCase();
 const value=await coordinator.run(key,async()=>{
  const offset=[...q.toLowerCase()].reduce((n,c)=>(n*31+c.charCodeAt(0))>>>0,0)%providers.length;
  const ordered=providers.slice(offset).concat(providers.slice(0,offset)).filter(id=>coordinator.available(id));
  for(const provider of ordered.slice(0,2)){
   if(!budget(uid))break;
   let outcome='no_reliable_result';
   const result=await callProvider(provider,q,process.env,async(url,opts)=>{try{const r=await fetch(url,opts);if(!r.ok)outcome=r.status===429?'quota_exhausted':[401,403].includes(r.status)?'credential_or_access_error':r.status===404?'model_unavailable':'provider_error';return r}catch(e){outcome='provider_unavailable';throw e}});
   coordinator.record(provider,result?'suggestion':outcome);
   if(result)return {query:result,provider,status:'suggestion'};
  }
  return {query:'',status:'free_provider_unavailable'};
 },{priority:3});return send(res,200,value);

};
