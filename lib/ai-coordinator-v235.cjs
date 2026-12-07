'use strict';
// Bounded, in-process orchestration; vendor free-tier quota remains the hard outer limit.
function createCoordinator({now=Date.now,limit=2,maxQueue=12}={}){
 const pending=new Map(),cache=new Map(),health=new Map(),queue=[];let active=0;
 const stats={completed:0,failed:0,coalesced:0,cached:0,skipped:0};
 const state=id=>health.get(id)||{failures:0,until:0,status:'untested',at:0};
 const available=id=>state(id).until<=now();
 function record(id,status,ms=null){
  const s=state(id),ok=['ok','suggestion','no_reliable_result'].includes(status),fail=ok?0:s.failures+1;
  const delay=ok?0:status==='quota_exhausted'?900000:['credential_or_access_error','model_unavailable'].includes(status)?300000:fail>=2?Math.min(120000,10000*2**Math.min(fail,4)):0;
  health.set(id,{failures:fail,until:now()+delay,status,at:now(),ms:Number.isFinite(ms)?ms:null});
 }
 function pump(){while(active<limit&&queue.length){const job=queue.shift();active++;Promise.resolve().then(job.run).catch(()=>({status:'provider_unavailable'})).then(job.resolve).finally(()=>{active--;pump()});}}
 async function run(key,fn,{priority=1,cacheable=true}={}){
  const hit=cache.get(key);if(cacheable&&hit&&hit.until>now()){stats.cached++;return hit.value}
  if(pending.has(key)){stats.coalesced++;return pending.get(key)}
  if(queue.length>=maxQueue){stats.skipped++;return {status:'busy_local_fallback'}}
  const job=new Promise(resolve=>{queue.push({run:fn,resolve,priority});queue.sort((a,b)=>b.priority-a.priority)});
  pending.set(key,job);pump();
  try{const value=await job;const ok=['ok','suggestion'].includes(value?.status);stats[ok?'completed':'failed']++;if(cacheable&&ok){if(cache.size>=100)cache.delete(cache.keys().next().value);cache.set(key,{value,until:now()+3600000})}return value}finally{if(pending.get(key)===job)pending.delete(key)}
 }
 function status(ids){return ids.map(id=>({provider:id,status:state(id).status,cooling:!available(id),lastAttempt:state(id).at,latencyMs:state(id).ms??null,retryAfterMs:Math.max(0,state(id).until-now())}))}
 return {run,record,available,status,stats:()=>({...stats,active,queued:queue.length})}
}
module.exports={createCoordinator};
