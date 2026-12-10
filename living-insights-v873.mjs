import {cents871,pricePreview871} from './living-v871.mjs?v=87200';
// V873: bounded, read-only intelligence from loaded records.
export function bundlePairs873(products,sales,lines,refunds=[],now=Date.now(),limit=6){
 const eligible=new Map(products.filter(p=>p?.id&&p.active!==false&&!p.merged_into&&cents871(p.selling_price)!==null).map(p=>[p.id,p]));
 const refunded=new Set(refunds.map(r=>r.sale_id).filter(Boolean)),start=now-30*86400000;
 const allowed=new Set(sales.filter(s=>s.id&&!refunded.has(s.id)&&Date.parse(s.created_at)>=start&&Date.parse(s.created_at)<=now).map(s=>s.id)),groups=new Map();
 for(const l of lines){if(!allowed.has(l.sale_id)||!eligible.has(l.product_id)||!(Number(l.quantity)>0))continue;let g=groups.get(l.sale_id);if(!g)groups.set(l.sale_id,g=new Set());g.add(l.product_id)}
 const counts=new Map();let omitted=0;
 for(const g of groups.values()){if(g.size>30){omitted++;continue}const ids=[...g].sort();for(let i=0;i<ids.length;i++)for(let j=i+1;j<ids.length;j++){const key=JSON.stringify([ids[i],ids[j]]);counts.set(key,(counts.get(key)||0)+1)}}
 return {observed:groups.size-omitted,omitted,rows:[...counts].filter(([,n])=>n>=2).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0])).slice(0,Math.min(20,Math.max(0,limit))).map(([key,count])=>{const [a,b]=JSON.parse(key).map(id=>eligible.get(id));return {ids:[a.id,b.id],names:[a.name,b.name],count,cents:cents871(a.selling_price)+cents871(b.selling_price)}})};
}
export function discountPreview873(cost,price,percent,units=1){const p=cents871(price),c=cents871(cost),d=Number(percent);if(p===null||c===null||c<=0||percent==null||String(percent).trim()===''||!Number.isFinite(d)||d<0||d>90)return null;const next=Math.round(p*(100-d)/100),v=pricePreview871(c/100,next/100,units);return v?{...v,price:next,savings:p-next,belowCost:next<c}:null}
export function receiptComposition873(items,products,limit=6){const map=new Map(products.map(p=>[p.id,p])),rows=new Map();let invalid=0;for(const i of items){const q=Number(i.quantity),c=cents871(i.line_cost),p=map.get(i.product_id);if(!p||!Number.isSafeInteger(q)||q<1||c===null){invalid++;continue}const previous=rows.get(p.id)||{id:p.id,name:p.name,units:0,cents:0};previous.units+=q;previous.cents+=c;rows.set(p.id,previous)}const all=[...rows.values()];return {rows:all.slice(0,limit),more:Math.max(0,all.length-limit),units:all.reduce((s,r)=>s+r.units,0),cents:all.reduce((s,r)=>s+r.cents,0),invalid}}
export function paymentComparison873(recorded,received,adjustments){const a=cents871(received);if(!Number.isSafeInteger(recorded)||recorded<0||a===null||adjustments==null||String(adjustments).trim()==='')return null;const adj=Number(adjustments),c=Math.round(adj*100);if(!Number.isFinite(adj)||!Number.isSafeInteger(c)||!Number.isSafeInteger(recorded+c)||recorded+c<0)return null;return {expected:recorded+c,actual:a,difference:a-recorded-c}}
export function commandAnswer873(q,{products=[],purchases=[],offline=false,money=n=>String(n)}={}){
 const price=String(q||'').trim().match(/^(?:find|show|list) products (?:below|under) (?:₱|php\s*)?(\d+(?:\.\d{1,2})?)$/i);
 if(price){const cap=cents871(price[1]),rows=products.filter(p=>p.active!==false&&!p.merged_into&&cents871(p.selling_price)!==null&&cents871(p.selling_price)<cap).sort((a,b)=>cents871(a.selling_price)-cents871(b.selling_price));return rows.length?(offline?'Saved catalog: ':'Approved catalog: ')+rows.slice(0,5).map(p=>p.name+' '+money(Number(p.selling_price))).join(' · ')+(rows.length>5?' · '+rows.length+' total matches':''):'No loaded products below that price.'}
 if(/^(?:show |find )?(?:unfinished|draft|unposted) (?:supplier )?receipts$/i.test(q)){if(offline)return 'Reconnect to review current supplier receipt drafts.';const count=purchases.filter(p=>p.status==='draft').length;return count+' loaded draft receipt'+(count===1?'':'s')+' · Open Supplier receipts to review and post.'}
 return null;
}
