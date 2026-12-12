// V188–V194: read-only diagnostics, bounded search suggestions and owner export.
export const activeProducts=rows=>(rows||[]).filter(p=>p.active!==false&&!p.merged_into);
const norm=v=>String(v||'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/&#(?:8217|39);|&apos;/g,"'").replace(/&amp;/g,'&').replace(/[^a-z0-9]+/g,' ').trim();
export function editDistance(a,b){if(a.length>48||b.length>48)return 99;let prev=Array.from({length:b.length+1},(_,i)=>i);for(let i=1;i<=a.length;i++){const row=[i];for(let j=1;j<=b.length;j++)row[j]=Math.min(row[j-1]+1,prev[j]+1,prev[j-1]+Number(a[i-1]!==b[j-1]));prev=row;}return prev[b.length];}
export function similarProducts(query,products,limit=5){
 const q=norm(query);if(q.length<4||/\d/.test(q))return [];
 const words=q.split(' ').filter(Boolean);if(words.length>5)return [];
 const result=[];for(const p of activeProducts(products)){const title=norm([p.name,p.brand,...(Array.isArray(p.aliases)?p.aliases:[])].join(' ')),tokens=title.split(' ');let changed=0;
 if(!words.every(w=>tokens.some(t=>t===w||w.length>=5&&t.length>=4&&editDistance(w,t)<=1))||words.every(w=>tokens.includes(w)))continue;
 changed=words.filter(w=>!tokens.includes(w)).length;result.push({p,score:changed});}
 return result.sort((a,b)=>a.score-b.score||String(a.p.name).localeCompare(String(b.p.name))).slice(0,limit).map(r=>r.p);
}
export function cacheAudit(products,{originals=[],processed=[],sourceUrl=p=>p.image_url,backupUrl=()=>'',revisionUrl=sourceUrl}={}){
 const raw=new Set(originals),cut=new Set(processed),rows=activeProducts(products);
 const strip=u=>String(u||'').split('#')[0];
 let cached=0,missing=0,backed=0,unknown=0;for(const p of rows){const source=strip(sourceUrl(p)),backup=strip(backupUrl(p));if(backup)backed++;if(!source&&!backup){missing++;continue;}if((source&&raw.has(source))||(backup&&raw.has(backup))||cut.has(String(revisionUrl(p)||''))||(backup&&cut.has(backup)))cached++;else unknown++;}
 return {total:rows.length,cached,missing,backed,unknown};
}
export function catalogExport(products,stock,now=new Date()){
 const items=activeProducts(products).map(p=>({id:String(p.id||''),name:String(p.name||''),sku:String(p.sku||''),barcode:String(p.barcode||''),brand:String(p.brand||''),category:String(p.category||''),pack_size:String(p.pack_size||''),unit:String(p.unit||''),selling_price:Number.isFinite(Number(p.selling_price??p.price))?Number(p.selling_price??p.price):null}));
 const ids=new Set(items.map(p=>p.id));return {format:'jhb-catalog-export-v1',exported_at:now.toISOString(),products:items,stock:(stock||[]).filter(s=>ids.has(String(s.product_id))).map(s=>({product_id:String(s.product_id),on_hand:Number(s.on_hand)||0}))};
}
export function validateCatalogExport(x){if(x?.format!=='jhb-catalog-export-v1'||!Array.isArray(x.products)||!Array.isArray(x.stock)||!Number.isFinite(Date.parse(x.exported_at)))return false;const ids=new Set();for(const p of x.products){if(!p.id||!p.name||ids.has(p.id)||p.selling_price!==null&&(!Number.isFinite(p.selling_price)||p.selling_price<0))return false;ids.add(p.id);}return x.stock.every(s=>ids.has(s.product_id)&&Number.isFinite(s.on_hand));}
export function stockAttention(products,stock){const rows=activeProducts(products),map=new Map((stock||[]).filter(s=>s.on_hand!==null&&s.on_hand!==''&&Number.isFinite(Number(s.on_hand))).map(s=>[s.product_id,Number(s.on_hand)]));return {out:rows.filter(p=>map.get(p.id)===0),low:rows.filter(p=>map.get(p.id)>0&&map.get(p.id)<5),untracked:rows.filter(p=>!map.has(p.id)||!Number.isFinite(map.get(p.id)))};}
