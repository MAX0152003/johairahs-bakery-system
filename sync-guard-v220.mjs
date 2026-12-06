// Retry metadata only; authoritative queued payload and request IDs unchanged.
const retry=new Map();
export function retryDelay(error,attempt){
 const code=String(error?.code||''),status=Number(error?.status),message=String(error?.message||error||'');
 const conflict=/price|stock|insufficient|already|permission|forbidden|not authorized|invalid|constraint/i.test(message)||['23505','23514','42501','P0001'].includes(code)||[400,401,403,409,422].includes(status);
 return conflict?900000:Math.min(300000,1000*2**Math.min(8,Math.max(1,attempt)));
}
export function allowSyncAttempt(scope,id,force=false,now=Date.now()){const row=retry.get(scope+':'+id);return force||!row||row.at<=now}
export function recordSyncFailure(scope,id,error,now=Date.now()){
 const key=scope+':'+id,old=retry.get(key),attempt=(old?.attempt||0)+1;
 if(retry.size>=500&&!retry.has(key))retry.delete(retry.keys().next().value);
 retry.set(key,{attempt,at:now+retryDelay(error,attempt)});
}
export function clearSyncRetry(scope,id){retry.delete(scope+':'+id)}
export function clearSyncGuards(){retry.clear()}
