// Per-account browser knowledge. No receipts, tokens, GCash or price data.
import {validGtin,barcodeEquivalent,canonicalPack} from './product-tools.js';
const DB='jhb-verified-knowledge-v215',STORE='records',TTL=90*86400000;
const norm=v=>String(v||'').normalize('NFKC').toLowerCase().trim().replace(/\s+/g,' ');
const validScope=v=>typeof v==='string'&&/^[a-f0-9-]{36}$/i.test(v);
const req=r=>new Promise((ok,bad)=>{r.onsuccess=()=>ok(r.result);r.onerror=()=>bad(r.error)});
async function tx(scope,kind,mode,fn){
 if(!validScope(scope)||typeof indexedDB==='undefined')return null;
 const open=indexedDB.open(DB,1);open.onupgradeneeded=()=>open.result.createObjectStore(STORE,{keyPath:'key'});
 const db=await req(open);
 try{const t=db.transaction(STORE,mode),s=t.objectStore(STORE),done=new Promise((ok,bad)=>{t.oncomplete=ok;t.onabort=t.onerror=()=>bad(t.error||Error('Knowledge storage unavailable'))});try{const result=await fn(s,scope+':'+kind);await done;return result}catch(e){await done.catch(()=>{});throw e}}finally{db.close()}
}
export async function readKnowledge(scope,kind){
 try{return await tx(scope,kind,'readonly',async(s,key)=>{const r=await req(s.get(key));return r?.at>Date.now()-TTL&&r.rows&&typeof r.rows==='object'?r.rows:null})||{}}catch{return {}}
}
export async function mergeKnowledge(scope,kind,rows,limit=300){
 if(!validScope(scope)||!rows||!Object.keys(rows).length)return false;
 try{return await tx(scope,kind,'readwrite',async(s,key)=>{const prev=await req(s.get(key)),old=prev?.at>Date.now()-TTL?prev.rows:{};
 const merged=Object.fromEntries(Object.entries({...old,...rows}).filter(([k,v])=>k.length<=1600&&v&&typeof v==='object').slice(-Math.min(kind==='photo-dhash-v2'?2000:500,limit)));
 await req(s.put({key,at:Date.now(),rows:merged}));return true})||false}catch{return false}
}
export function photoMemoryKey(product,revision){return JSON.stringify([String(product?.id||''),String(revision||''),String(product?.updated_at||''),String(product?.auto_image_backup_revision||'')]);}
export function vectorValid(v,dim){return (Array.isArray(v)||ArrayBuffer.isView(v))&&v.length===dim&&Array.from(v).every(Number.isFinite)}
export function correctionFromOwner(previous,next){
 const a=norm(previous?.name),b=norm(next?.name),oldPack=canonicalPack(previous?.pack_size||previous?.name),newPack=canonicalPack(next?.pack_size||next?.name);
 if(!a||!b||a===b||a.length>120||!previous?.id||!validGtin(previous.barcode)||!validGtin(next.barcode)||!barcodeEquivalent(previous.barcode,next.barcode)||!oldPack||oldPack!==newPack)return null;
 return {id:String(previous.id),barcode:String(next.barcode),pack:newPack,old:a,updated:b};
}
export async function rememberOwnerCorrection(scope,previous,next){
 const value=correctionFromOwner(previous,next);if(!value)return false;
 return mergeKnowledge(scope,'corrections',{[value.id]:value},250);
}
export function correctionMatches(query,products,rows){
 const q=norm(query);if(q.length<3||/^\d+$/.test(q))return [];
 const pack=canonicalPack(q),ids=new Map(products.filter(p=>p.active!==false&&!p.merged_into).map(p=>[String(p.id),p]));
 const matches=[];
 for(const r of Object.values(rows||{})){const p=ids.get(r.id);if(!p||r.old!==q||norm(p.name)!==r.updated||!validGtin(p.barcode)||!barcodeEquivalent(p.barcode,r.barcode)||canonicalPack(p.pack_size||p.name)!==r.pack||pack&&pack!==r.pack)continue;matches.push({id:r.id,score:1})}
 return matches.length===1?matches:[];
}

export async function replaceKnowledge(scope,kind,rows){if(!validScope(scope)||!rows||typeof rows!=='object')return false;try{return await tx(scope,kind,'readwrite',async(s,key)=>{await req(s.put({key,at:Date.now(),rows:Object.fromEntries(Object.entries(rows).slice(0,kind==='sharedVisual'?5000:250))}));return true})||false}catch{return false}}
