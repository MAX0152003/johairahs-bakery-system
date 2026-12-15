// Loaded-record evidence only; never creates purchases or changes stock.
const money=v=>v!==null&&v!==undefined&&String(v).trim()!==''&&Number.isFinite(Number(v))&&Number(v)>=0?Math.round(Number(v)*100):null;
export function supplierGroups884(products=[],purchases=[],lines=[],suppliers=[]){
 const byProduct=new Map(products.map(p=>[p.id,p])),byPurchase=new Map(purchases.filter(p=>p.status==='posted').map(p=>[p.id,p])),names=new Map(suppliers.map(s=>[s.id,s.name])),groups=new Map(),seen=new Set();let excluded=0;
 for(const l of lines){const p=byPurchase.get(l.purchase_id);if(!p)continue;const product=byProduct.get(l.product_id),qty=Number(l.quantity),cents=money(l.line_cost);if(!product||!Number.isSafeInteger(qty)||qty<=0||!Number.isSafeInteger(cents)||cents<0||!/^\d{4}-\d{2}-\d{2}$/.test(String(p.purchased_on))){excluded++;continue}
 if(l.id&&seen.has(l.id)){excluded++;continue}if(l.id)seen.add(l.id);
 if(!groups.has(product.id))groups.set(product.id,{product,receipts:new Map()});const g=groups.get(product.id),old=g.receipts.get(p.id)||{purchaseId:p.id,supplierId:p.supplier_id||null,supplier:names.get(p.supplier_id)||'Unknown supplier',date:p.purchased_on,postedAt:Number.isFinite(Date.parse(p.posted_at))?Date.parse(p.posted_at):null,cents:0,qty:0};if(!Number.isSafeInteger(old.cents+cents)||!Number.isSafeInteger(old.qty+qty)){excluded++;continue}old.cents+=cents;old.qty+=qty;g.receipts.set(p.id,old);
 }
 return {excluded,groups:[...groups.values()].filter(g=>g.receipts.size).map(g=>({product:g.product,items:[...g.receipts.values()].map(x=>({...x,price:x.cents/x.qty/100})).sort((a,b)=>b.date.localeCompare(a.date)||(b.postedAt??-Infinity)-(a.postedAt??-Infinity)||String(a.purchaseId).localeCompare(String(b.purchaseId)))})).sort((a,b)=>String(a.product.name).localeCompare(String(b.product.name)))};
}
export function supplierComparisonEvidence(items){
 const current=items[0];
 if(!current)return null;
 const sameDate=items.filter(x=>x.date===current.date);
 const ordered=sameDate.length<=1||sameDate.every(x=>Number.isFinite(x.postedAt))&&sameDate.filter(x=>x.postedAt===current.postedAt).length===1;
 const lowest=items.reduce((low,x)=>x.price<low.price?x:low,current);
 const earlier=ordered&&current.supplierId?items.find(x=>x.supplierId===current.supplierId&&x.date<current.date):null;
 const change=earlier?.price>0?(current.price-earlier.price)/earlier.price*100:null;
 return {current,lowest,ordered,change:Number.isFinite(change)?change:null,earlier};
}
export function restockEvidence885(plan,groups){const index=new Map(groups.map(g=>[g.product.id,g]));return plan.map(r=>{const items=index.get(r.id)?.items||[],latest=items[0];const cost=latest?Math.ceil(latest.cents*r.reorder/latest.qty):null;return {...r,supplier:latest?.supplier||null,purchaseId:latest?.purchaseId||null,receiptDate:latest?.date||null,estimatedCents:Number.isSafeInteger(cost)&&cost>=0?cost:null}})}
export function restockExport885(rows,day){const valid=rows.filter(r=>typeof r.id==='string'&&Number.isFinite(r.reorder)&&r.reorder>0);return {kind:'Purchase planning only — no order submitted',date:day,currency:'PHP',amountUnit:'centavos',rows:valid.map(({id,name,available,reorder,cover,confidence,supplier,receiptDate,estimatedCents})=>({id,name,available,reorder,cover,confidence,supplier,receiptDate,estimatedCents})),estimatedSubtotalCents:valid.reduce((n,r)=>n+(r.estimatedCents??0),0),unpriced:valid.filter(r=>r.estimatedCents===null).length}}
