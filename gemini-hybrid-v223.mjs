// Local-first public product assistance. No supplier receipt or GCash data.
const cache=new Map(),pending=new Map();
const label=v=>{const s=String(v||'').normalize('NFKC').trim().replace(/\s+/g,' ');return s.length>=3&&s.length<=80&&/[\p{L}]{2}/u.test(s)&&/^[\p{L}\p{N} .+&'’()×,\-_/]+$/u.test(s)&&!/\d{5,}|(?:\d[ .-]?){8,}|\b(?:gcash|receipt|transaction|reference|account|phone|password|address|email|customer|invoice)\b/i.test(s)?s:''};
export const publicLabel=label;
export function clearGeminiHybrid(){cache.clear();pending.clear()}
export async function geminiTask(db,uid,task,current=()=>true){
 if(!uid||!current()||typeof navigator==='undefined'||!navigator.onLine||navigator.connection?.saveData)return null;
 const key=uid+':'+JSON.stringify(task.task==='photo'?{task:'photo',nonce:task.nonce}:task),payload={...task};delete payload.nonce;
 const hit=cache.get(key);if(task.task!=='health'&&hit&&Date.now()-hit.at<3600000)return hit.value;
 if(pending.has(key))return pending.get(key);
 const work=(async()=>{try{const session=(await db.auth.getSession()).data.session;if(!session?.access_token||session.user?.id!==uid||!current())return null;
  const response=await fetch('/api/free-product-ai',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+session.access_token},body:JSON.stringify(payload),signal:AbortSignal.timeout(13000)});
  const data=await response.json();if(!current())return null;
  if(task.task!=='health'&&data.status==='ok'){if(cache.size>=80)cache.delete(cache.keys().next().value);cache.set(key,{at:Date.now(),value:data});}
  return data;
 }catch{return null}})();
 pending.set(key,work);try{return await work}finally{if(pending.get(key)===work)pending.delete(key)}
}
export function photoCloudConsent(uid){
 const key='jhb-public-product-photo-consent-v223:'+uid;
 try{if(localStorage.getItem(key)==='yes')return true;if(localStorage.getItem(key)==='no')return false;}catch{}
 const yes=globalThis.confirm('Allow Gemini to analyze unclear PUBLIC product-label photos? Google may use free-tier inputs to improve its products. Only photograph packaging: no faces, receipts, private documents or personal details. This is optional; local scanning stays available.');
 try{localStorage.setItem(key,yes?'yes':'no')}catch{}return yes;
}
export function resetPhotoCloudConsent(uid){try{localStorage.removeItem('jhb-public-product-photo-consent-v223:'+uid)}catch{}}
export async function publicPhotoSample(file){
 if(!file||!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>10000000||typeof createImageBitmap!=='function')return '';
 let b,c;try{b=await createImageBitmap(file);if(!b.width||!b.height||b.width*b.height>25000000)return '';
 const scale=Math.min(1,960/Math.max(b.width,b.height));c=document.createElement('canvas');c.width=Math.max(1,Math.round(b.width*scale));c.height=Math.max(1,Math.round(b.height*scale));const ctx=c.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(b,0,0,c.width,c.height);
 const blob=await new Promise(ok=>c.toBlob(ok,'image/jpeg',.78));if(!blob||blob.size>375000)return '';
 return await new Promise(ok=>{const r=new FileReader();r.onload=()=>ok(String(r.result).split(',')[1]||'');r.onerror=()=>ok('');r.readAsDataURL(blob)});
 }catch{return ''}finally{b?.close();if(c)c.width=c.height=1}
}
export function rankPublicRows(rows,order){
 if(!Array.isArray(order)||order.length!==rows.length||new Set(order).size!==rows.length||!order.every(i=>Number.isInteger(i)&&i>=0&&i<rows.length))return rows;
 return order.map(i=>rows[i]);
}

// Only words from known public catalog labels are eligible to leave the device.
// The original receipt, supplier name, invoice, prices, dates and quantities never leave.
const receiptPrivate=/\b(?:gcash|receipt|invoice|subtotal|total|amount|balance|cash|change|discount|vat|tender|reference|account|customer|address|phone|mobile|email|tin|bank)\b/i;
const words=s=>String(s||'').normalize('NFKC').toLowerCase().match(/[\p{L}]{3,}/gu)||[];
const pack=s=>{const m=String(s||'').toLowerCase().match(/\b(\d+(?:\.\d+)?)\s*(kg|g|ml|l|pcs?|pieces?|sachets?|packs?)\b/);if(!m)return '';let n=Number(m[1]),u=m[2];if(u==='kg'){n*=1000;u='g'}if(u==='l'){n*=1000;u='ml'}return n+u};
export function publicReceiptCandidates(ocr,products,excluded=[]){
 const known=products.filter(p=>p&&p.active!==false&&!p.merged_into&&!excluded.includes(p.id)).slice(0,1000).map(p=>({id:p.id,label:publicLabel([p.name,p.pack_size&&!String(p.name).toLowerCase().includes(String(p.pack_size).toLowerCase())?p.pack_size:''].filter(Boolean).join(' ')),tokens:[...new Set(words([p.name,p.brand].filter(Boolean).join(' ')))],pack:pack(p.pack_size||p.name)})).filter(p=>p.label&&p.tokens.length);
 for(const line of String(ocr||'').split(/\r?\n/).slice(0,120)){
  if(line.length>180||receiptPrivate.test(line)||!/[0-9]/.test(line))continue;
  const lineWords=new Set(words(line)),linePack=pack(line);
  const rows=known.map(p=>({...p,hits:p.tokens.filter(w=>lineWords.has(w))})).filter(p=>p.hits.length>=2&&p.hits.length/p.tokens.length>=.5&&(!linePack||p.pack===linePack)).sort((a,b)=>b.hits.length-a.hits.length).slice(0,5);
  if(rows.length<2||new Set(rows.map(p=>p.label)).size!==rows.length)continue;
  const shared=[...new Set(rows.flatMap(p=>p.hits))].slice(0,5).join(' '),query=publicLabel(shared+(linePack?' '+linePack:''));
  if(query)return {query,rows:rows.map(({id,label})=>({id,label}))};
 }
 return null;
}
