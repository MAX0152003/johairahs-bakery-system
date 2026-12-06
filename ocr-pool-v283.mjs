// A single idle, in-memory worker. Never cache receipt text or pixels.
export function createOCRPool(factory,{idleMs=90000,dispose=w=>w.terminate()}={}){
 let idle=null,starting=null,timer,epoch=0,active=0;
 const destroy=w=>{if(w)try{void Promise.resolve(dispose(w)).catch(()=>{})}catch{}};
 function clearIdle(){clearTimeout(timer);const old=idle;idle=null;destroy(old)}
 function park(w,generation){if(!w)return;if(generation!==epoch||idle){destroy(w);return}idle=w;clearTimeout(timer);timer=setTimeout(clearIdle,idleMs);timer?.unref?.()}
 async function warm(){if(idle||starting||active)return false;const gen=epoch;const job=Promise.resolve().then(factory);starting=job;try{const w=await job;if(starting===job){starting=null;park(w,gen)}return gen===epoch}catch{if(starting===job)starting=null;return false}}
 async function acquire(){const gen=epoch;active++;let w;try{if(idle){w=idle;idle=null;clearTimeout(timer)}else if(starting){const job=starting;starting=null;w=await job}else w=await factory();if(gen!==epoch){destroy(w);throw Error('Receipt session changed')}let done=false;return {worker:w,release(healthy=true){if(done)return;done=true;active--;if(healthy)park(w,gen);else destroy(w)}}}catch(e){active--;throw e}}
 function reset(){epoch++;clearIdle();const pending=starting;starting=null;if(pending)void pending.then(destroy,()=>{})}
 return {warm,acquire,reset};
}
async function makeWorker(){const mod=await import('https://cdn.jsdelivr.net/npm/tesseract.js@6.0.1/dist/tesseract.esm.min.js').catch(()=>import('https://esm.sh/tesseract.js@6.0.1'));const engine=mod.default?.createWorker?mod.default:mod;return engine.createWorker('eng',1,{errorHandler:()=>{},workerPath:'https://cdn.jsdelivr.net/npm/tesseract.js@6.0.1/dist/worker.min.js',corePath:'https://cdn.jsdelivr.net/npm/tesseract.js-core@6.0.0',langPath:'https://cdn.jsdelivr.net/npm/@tesseract.js-data/eng@1.0.0/4.0.0_best_int'})}
export const receiptPool=createOCRPool(makeWorker);
let scope=null;
export function setReceiptScope(next){if(next!==scope){scope=next;receiptPool.reset()}}
export function primeReceiptOCR(){if(typeof navigator==='undefined'||navigator.connection?.saveData||typeof document==='undefined'||document.hidden)return Promise.resolve(false);return receiptPool.warm()}
if(typeof window!=='undefined')window.addEventListener('pagehide',()=>receiptPool.reset());
