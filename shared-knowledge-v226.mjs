import {correctionFromOwner,readKnowledge,mergeKnowledge,replaceKnowledge,correctionMatches} from './knowledge-memory-v215.mjs';
const table='ai_verified_corrections_v226';
export function sharedRows(rows){return Object.fromEntries((Array.isArray(rows)?rows:[]).slice(0,250).filter(r=>r&&/^[a-f0-9-]{36}$/i.test(r.product_id||'')&&typeof r.old_name==='string'&&typeof r.new_name==='string'&&typeof r.pack==='string'&&typeof r.barcode==='string').map(r=>[r.product_id,{id:r.product_id,old:r.old_name,updated:r.new_name,pack:r.pack,barcode:r.barcode}]))}
export async function syncSharedKnowledge(db,uid,current=()=>true){
 if(!uid||!current())return false;
 try{const {data,error}=await db.from(table).select('product_id,old_name,new_name,barcode,pack').order('updated_at',{ascending:false}).limit(250);if(error||!current())return false;return await replaceKnowledge(uid,'sharedCorrections',sharedRows(data))}catch{return false}
}
export async function publishOwnerCorrection(db,uid,previous,next,current=()=>true){
 const value=correctionFromOwner(previous,next);if(!value||!current())return false;
 try{await mergeKnowledge(uid,'corrections',{[value.id]:value},250);if(!current()||!navigator.onLine)return false;const {error}=await db.from(table).upsert({product_id:value.id,old_name:value.old,new_name:value.updated,barcode:value.barcode,pack:value.pack,updated_at:new Date().toISOString()},{onConflict:'product_id'});if(error||!current())return false;return syncSharedKnowledge(db,uid,current)}catch{return false}
}
export async function sharedCorrectionMatches(uid,q,products){const [local,shared]=await Promise.all([readKnowledge(uid,'corrections'),readKnowledge(uid,'sharedCorrections')]);return correctionMatches(q,products,{...local,...shared})}
