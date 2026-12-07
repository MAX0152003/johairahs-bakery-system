// Prioritized local-first AI transport; no private data or secrets persisted.
export function createClientQueue({clock=Date.now,concurrency=1,maxQueue=8}={}){
 let active=0,generation=0;const queue=[],pending=new Map(),cache=new Map(),cooldowns=new Map();
 const metrics={sent:0,success:0,fallback:0,cached:0,stale:0};const outcomes=new Map(),tasks=new Map();
 function pump(){while(active<concurrency&&queue.length){const j=queue.shift();if(j.g!==generation||!j.current()){metrics.stale++;j.resolve(null);continue}active++;Promise.resolve().then(j.work).catch(()=>null).then(j.resolve).finally(()=>{active--;pump()})}}
 function clear(){generation++;for(const j of queue.splice(0))j.resolve(null);pending.clear();cache.clear();cooldowns.clear();outcomes.clear();tasks.clear();for(const k of Object.keys(metrics))metrics[k]=0;}
 async function run(key,work,{current=()=>true,priority=1,cacheable=true,group='gemini',probe=false,task=null}={}){
  if(!current())return null;const g=generation,hit=cache.get(key);
  if(cacheable&&hit&&hit.until>clock()){metrics.cached++;return hit.value}
  if(!probe&&(cooldowns.get(group)||0)>clock()){metrics.fallback++;return {status:'provider_cooldown'}}
  if(pending.has(key)){const v=await pending.get(key);return g===generation&&current()?v:null}
  if(queue.length>=maxQueue){metrics.fallback++;return null}
  const started=clock();const job=new Promise(resolve=>{queue.push({g,current,priority,resolve,work:async()=>{metrics.sent++;return work()}});queue.sort((a,b)=>b.priority-a.priority)});
  pending.set(key,job);pump();
  try{const value=await job;if(g!==generation||!current())return null;
   const status=String(value?.status||'unavailable');outcomes.set(group,{status,at:clock(),ms:clock()-started});if(task&&['health','query','category','packaging','rank','photo','status','reconcile','image_quality','vision_health'].includes(task))tasks.set(task,{status,at:clock(),ms:clock()-started});if(['ok','suggestion'].includes(value?.status)){cooldowns.delete(group);metrics.success++;if(cacheable){if(cache.size>=80)cache.delete(cache.keys().next().value);cache.set(key,{value,until:clock()+3600000})}}
   else{metrics.fallback++;if(['quota_exhausted','local_quota_exhausted','provider_cooldown','credential_or_access_error','model_unavailable','free_provider_not_configured','not_configured'].includes(value?.status))cooldowns.set(group,clock()+120000);}
   return value;
  }finally{if(pending.get(key)===job)pending.delete(key)}
 }
 return {run,clear,metrics:()=>({...metrics,active,queued:queue.length,outcomes:Object.fromEntries(outcomes),tasks:Object.fromEntries(tasks),cooldowns:Object.fromEntries([...cooldowns].filter(([,until])=>until>clock()))})}
}
const queue=createClientQueue();
export const clearAIClient=queue.clear,aiClientMetrics=queue.metrics;
export async function requestAI(db,uid,payload,current=()=>true){
 if(!uid||!current()||typeof navigator==='undefined'||!navigator.onLine||navigator.connection?.saveData)return null;
 const task=payload.task||'query',group=task==='status'?'diagnostics':task==='query'?'query':'gemini',probe=['health','status','vision_health'].includes(task),cacheable=!['health','status','photo','image_quality','vision_health','category','packaging','rank'].includes(task);
 // No raw image in cache keys; each photo is deliberately distinct.
 const key=uid+':'+(['photo','image_quality'].includes(task)?(task+':'+String(payload.nonce||crypto.randomUUID())):JSON.stringify(payload)),body={...payload};delete body.nonce;
 return queue.run(key,async()=>{try{const session=(await db.auth.getSession()).data.session;if(!session?.access_token||session.user?.id!==uid||!current())return null;
 const response=await fetch('/api/free-product-ai',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+session.access_token},body:JSON.stringify(body),signal:AbortSignal.timeout(15000)});return await response.json()
 }catch{return null}},{current,priority:probe?4:['photo','query'].includes(task)?3:task==='rank'?2:1,cacheable,group,probe,task});
}
