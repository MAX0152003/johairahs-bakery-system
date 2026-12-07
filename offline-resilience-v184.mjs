// Offline-only account marker and redacted receipt history. No session tokens,
// private receipt images, contact information or payment authorization.
const accountKey='jhb-trusted-offline-account-v184';
const validId=id=>/^[a-f0-9-]{36}$/i.test(String(id||''));
export function rememberOfflineAccount(id){if(validId(id))try{localStorage.setItem(accountKey,id)}catch{}}
export function forgetOfflineAccount(){try{localStorage.removeItem(accountKey)}catch{}}
export function offlineAccount(){try{const id=localStorage.getItem(accountKey);return validId(id)?id:null}catch{return null}}
export function rememberOfflinePage(id,page){if(validId(id))try{localStorage.setItem('jhb-offline-page-v184:'+id,page)}catch{}}
export function offlinePage(id){try{return validId(id)?localStorage.getItem('jhb-offline-page-v184:'+id)||'lookup':'lookup'}catch{return 'lookup'}}
const key=id=>'jhb-gcash-readonly-v184:'+id;
const maxAge=5*86400000;
const amount=v=>Number.isSafeInteger(Number(v))&&Number(v)>=0?Number(v):0;
const date=v=>Number.isFinite(Date.parse(v))?new Date(v).toISOString():null;
export function redactedReceiptSnapshot(log,now=Date.now()){
 return {savedAt:now,scanned:amount(log?.scanned),unclaimed:amount(log?.unclaimed),claimed:amount(log?.claimed),claim_amount:amount(log?.claim_amount),records:(Array.isArray(log?.records)?log.records:[]).slice(0,500).filter(r=>{const t=Date.parse(r.first_scan_at||r.receipt_at);return Number.isFinite(t)&&t>=now-maxAge&&t<=now+300000}).map(r=>({reference:'••••'+String(r.reference||'').slice(-4),amount_cents:amount(r.amount_cents),receipt_at:date(r.receipt_at),first_scan_at:date(r.first_scan_at),claim_at:date(r.claim_at)}))};
}
export function saveReceiptSnapshot(id,log){if(!validId(id))return false;try{localStorage.setItem(key(id),JSON.stringify(redactedReceiptSnapshot(log)));return true}catch{return false}}
export function readReceiptSnapshot(id,now=Date.now()){if(!validId(id))return null;try{const s=JSON.parse(localStorage.getItem(key(id))||'null');if(!s||!Number.isFinite(s.savedAt)||s.savedAt>now+300000||now-s.savedAt>maxAge||!Array.isArray(s.records)){localStorage.removeItem(key(id));return null}return {...s,records:s.records.filter(r=>Date.parse(r.first_scan_at||r.receipt_at)>=now-maxAge)}}catch{return null}}
export function clearReceiptSnapshot(id){if(validId(id))try{localStorage.removeItem(key(id))}catch{}}
const warmByAccount=new Map(),lastByAccount=new Map();
export async function warmReceiptSnapshot(db,id,active){if(!validId(id)||!active())return false;if(warmByAccount.has(id))return warmByAccount.get(id);if(Date.now()-(lastByAccount.get(id)||0)<120000)return false;lastByAccount.set(id,Date.now());const job=(async()=>{try{const {data,error}=await db.rpc('gcash_receipt_log_summary',{});return !error&&active()&&saveReceiptSnapshot(id,data)}catch{return false}})();warmByAccount.set(id,job);try{return await job}finally{if(warmByAccount.get(id)===job)warmByAccount.delete(id)}}
