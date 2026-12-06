// Optional local WebGPU desktop pilot. No cloud inference or credentials.
const KEY='jhb-local-reasoning-v221',MODEL='Qwen2.5-0.5B-Instruct-q4f16_1-MLC';
let active=null,last=0;
export function localReasoningEnabled(){try{return localStorage.getItem(KEY)==='1'}catch{return false}}
export function setLocalReasoning(enabled){try{localStorage.setItem(KEY,enabled?'1':'0')}catch{}if(!enabled)stopLocalReasoning()}
export function stopLocalReasoning(){active?.();active=null}
export function localReasoningCapable(n=globalThis.navigator){return Boolean(n?.gpu&&n.deviceMemory>=8&&!n.connection?.saveData&&!/Android|iPhone|iPad/i.test(n.userAgent||''))}
export function publicReasoningQuery(value){
 if(typeof value!=='string')return '';
 const q=value.normalize('NFKC').trim().replace(/\s+/g,' ');
 if(q.length<3||q.length>70||!/[\p{L}]{2}/u.test(q)||! /^[\p{L}\p{N} .+&'’()×,\-_/]+$/u.test(q)||/\d{5,}|(?:\d[ .-]?){8,}|\b(?:gcash|receipt|transaction|reference|account|phone|password|address|email|customer|invoice)\b/i.test(q))return '';
 return q;
}
const pack=q=>(q.match(/\b\d+(?:\.\d+)?\s*(?:kg|g|ml|l|pcs?|packs?|pieces?)\b/gi)||[]).map(x=>x.toLowerCase().replace(/\s/g,'')).sort().join('|');
export function safeReasoningSuggestion(raw,original){
 const q=publicReasoningQuery(original);if(!q)return '';
 let value;try{const data=JSON.parse(String(raw||'').trim().replace(/^\x60\x60\x60(?:json)?\s*|\s*\x60\x60\x60$/g,''));if(Object.keys(data).length!==1||typeof data.query!=='string')return '';value=publicReasoningQuery(data.query)}catch{return ''}
 if(!value||value.toLowerCase()===q.toLowerCase()||pack(value)!==pack(q))return '';
 if((q.match(/\d+(?:\.\d+)?/g)||[]).join('|')!==(value.match(/\d+(?:\.\d+)?/g)||[]).join('|'))return '';
 return value;
}
export async function localReasoningHint(query,signal){
 const q=publicReasoningQuery(query);
 if(!q||!localReasoningEnabled()||!localReasoningCapable()||!navigator.onLine||active||signal?.aborted||Date.now()-last<60000||typeof Worker==='undefined')return '';
 try{const s=await navigator.storage?.estimate?.();if(!s||s.quota-s.usage<1500000000||signal?.aborted)return '';}catch{return ''}
 if(active||signal?.aborted)return '';last=Date.now();
 return new Promise(resolve=>{
  let worker,timer,done=false;
  const finish=raw=>{if(done)return;done=true;clearTimeout(timer);signal?.removeEventListener('abort',cancel);worker?.terminate();if(active===cancel)active=null;resolve(safeReasoningSuggestion(raw,q))};
  const cancel=()=>finish('');active=cancel;
  try{worker=new Worker('/local-reasoning-worker-v221.mjs',{type:'module'});worker.onmessage=e=>finish(e.data?.raw);worker.onerror=cancel;signal?.addEventListener('abort',cancel,{once:true});timer=setTimeout(cancel,180000);worker.postMessage({query:q,model:MODEL});}catch{cancel()}
 });
}
