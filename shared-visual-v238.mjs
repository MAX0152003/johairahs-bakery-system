import {currentVisualRow,validFingerprint} from './recognition-v240.mjs';
import {photoMemoryKey,replaceKnowledge,readKnowledge} from './knowledge-memory-v215.mjs';
import {revisedPhotoUrl} from './catalog-photo-revision-v177.mjs?v=19502';
const table='ai_catalog_visual_v238',seen=new Map();
export function clearVisualSync(){seen.clear()}
export async function syncVisualKnowledge(db,uid,products,current){
 if(!current()||!uid)return false;try{const {data,error}=await db.from(table).select('product_id,product_updated_at,fingerprint,red,green,blue').limit(500);if(error||!current())return false;const byId=new Map(products.map(p=>[String(p.id),p])),rows={};for(const row of data||[]){const p=byId.get(String(row.product_id));if(currentVisualRow(row,p)&&p.image_url){const key=photoMemoryKey(p,revisedPhotoUrl(p.image_url,p));rows[key]={fingerprint:{hash:row.fingerprint,rgb:[row.red,row.green,row.blue]}};}}return replaceKnowledge(uid,'sharedVisual',rows)}catch{return false}
}
export async function publishVisualKnowledge(db,uid,records,current){
 if(!current()||!uid||!navigator.onLine)return false;
 const rows=[];for(const {p,value} of records){if(!p?.id||!p.updated_at||!validFingerprint(value))continue;const key=uid+':'+p.id+':'+p.updated_at;if(seen.has(key))continue;rows.push({key,row:{product_id:p.id,product_updated_at:p.updated_at,fingerprint:value.hash,red:Math.round(value.rgb[0]),green:Math.round(value.rgb[1]),blue:Math.round(value.rgb[2]),recorded_at:new Date().toISOString()}});if(rows.length===5)break}
 if(!rows.length)return false;try{const {error}=await db.from(table).upsert(rows.map(x=>x.row),{onConflict:'product_id'});if(error||!current())return false;for(const x of rows){if(seen.size>=300)seen.delete(seen.keys().next().value);seen.set(x.key,true)}return true}catch{return false}
}
