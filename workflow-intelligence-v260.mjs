// Local, read-only workflow recommendations. No AI speculation or automatic financial writes.
import {validGtin,canonicalPack} from './product-tools.js';
const active=p=>p&&p.id&&p.active!==false&&!p.merged_into;
const text=x=>String(x??'').trim();
const price=p=>p.selling_price!==null&&p.selling_price!==undefined&&p.selling_price!==''&&Number.isFinite(Number(p.selling_price))&&Number(p.selling_price)>=0?Math.round(Number(p.selling_price)*100):null;
export function consistencyAudit(products=[],stock=[]){
 const rows=products.filter(active),groups=new Map(),issues=[];
 const add=(p,reason)=>issues.push({id:String(p.id),name:text(p.name)||'Unnamed product',reason});
 for(const p of rows){if(price(p)===null)add(p,'Invalid approved price');if(!text(p.name)||!text(p.sku))add(p,'Missing name or SKU');if(!text(p.brand))add(p,'Missing brand');if(!text(p.category))add(p,'Missing category');if(!text(p.image_url))add(p,'Missing product image');
 const code=text(p.barcode);if(code&&!validGtin(code))add(p,'Invalid barcode checksum');if(validGtin(code)){const key=code.padStart(14,'0'),g=groups.get(key)||[];g.push(p);groups.set(key,g);}
 const a=canonicalPack(p.pack_size||''),b=canonicalPack(p.name||'');if(a&&b&&a!==b)add(p,'Name and pack size disagree');}
 for(const g of groups.values())if(g.length>1){const conflict=new Set(g.map(price)).size>1||new Set(g.map(p=>canonicalPack(p.pack_size||p.name))).size>1;for(const p of g)add(p,conflict?'Shared GTIN with conflicting price or pack':'Repeated valid GTIN · review identity');}
 const byId=new Set(products.filter(p=>p&&p.id).map(p=>String(p.id))),stockIds=new Set(),stockIssues=[];
 for(const s of stock){const id=text(s.product_id);if(!id||!byId.has(id))stockIssues.push('Unlinked stock record');else if(stockIds.has(id))stockIssues.push('Repeated stock record');stockIds.add(id);if(s.on_hand===null||s.on_hand===''||!Number.isFinite(Number(s.on_hand))||Number(s.on_hand)<0)stockIssues.push('Invalid stock balance');}
 return {total:rows.length,affected:new Set(issues.map(i=>i.id)).size,issues:issues.slice(0,20),stockIssues:stockIssues.length};
}
export function workflowPriorities({products=[],stock=[],purchases=[],staffEstimateRecords=[],offline=false}={}){
 if(offline)return [{page:'lookup',title:'Use offline lookup',detail:'Saved catalog only. Reconnect to review live records.'}];
 const audit=consistencyAudit(products,stock),ids=new Set(products.filter(active).map(p=>String(p.id))),low=stock.filter(s=>ids.has(String(s.product_id))&&s.on_hand!==null&&s.on_hand!==''&&Number.isFinite(Number(s.on_hand))&&Number(s.on_hand)>=0&&Number(s.on_hand)<5).length;
 const out=[],reviews=staffEstimateRecords.filter(r=>r.status==='pending').length,drafts=purchases.filter(p=>p.status==='draft').length;
 if(audit.affected||audit.stockIssues)out.push({page:'smart',title:'Review catalog consistency',detail:audit.affected+' affected products · '+audit.stockIssues+' stock warnings'});
 if(drafts)out.push({page:'receipts',title:'Review supplier receipts',detail:drafts+(drafts===1?' draft':' drafts')+' · verify before posting'});
 if(reviews)out.push({page:'discoveries',title:'Review staff estimates',detail:reviews+' awaiting owner decision'});
 if(low)out.push({page:'inventory',title:'Check stock',detail:low+(low===1?' recorded balance':' recorded balances')+' below five'});const missingImages=products.filter(p=>active(p)&&!text(p.image_url)).length;if(missingImages)out.push({page:'products',title:'Review product images',detail:missingImages+' products without a source image'});
 return out.length?out:[{page:'lookup',title:'Ready for lookup',detail:'No priority warnings in loaded records.'}];
}
// Simple correctness fixture metrics; no production accuracy claim.
export function benchmarkRecognition(samples,recognize){let exact=0,abstained=0,unsafe=0;for(const s of samples){const result=recognize(s);if(result===s.expected)exact++;else if(result===null)abstained++;else unsafe++;}return {samples:samples.length,exact,abstained,unsafe}}
