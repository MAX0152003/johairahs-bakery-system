// Advisory calculations based only on entered/posted evidence. No stock or cash mutation.
const cents=x=>x!==null&&x!==undefined&&x!==''&&Number.isFinite(Number(x))&&Number(x)>=0?Math.round(Number(x)*100):null;
const norm=x=>String(x||'').normalize('NFKC').trim().toUpperCase().replace(/[\s-]+/g,'');
export function duplicateInvoices(input,purchases){const invoice=norm(input?.invoice_no);if(!invoice||!input?.supplier_id)return [];return purchases.filter(p=>p.id!==input.id&&p.supplier_id===input.supplier_id&&norm(p.invoice_no)===invoice&&['posted','draft'].includes(p.status))}
export function purchaseBudget(forecasts,latestCost){let total=0,missing=0;const rows=[];for(const x of forecasts){if(!Number.isSafeInteger(x.reorder)||x.reorder<=0)continue;const c=cents(latestCost(x.product));if(c===null||c<=0){missing++;rows.push({...x,budget:null});continue}const amount=c*x.reorder;if(!Number.isSafeInteger(amount)){missing++;rows.push({...x,budget:null});continue}total+=amount;rows.push({...x,budget:amount/100})}return {rows,total:total/100,missing}}
export function expirySummary(rows,today,urgent,soon){const out={expired:0,urgent:0,soon:0,tracked:0,expiredUnits:0,urgentUnits:0};for(const r of rows){if(!/^\d{4}-\d{2}-\d{2}$/.test(r.expiry_date||'')||!Number.isSafeInteger(Number(r.quantity))||Number(r.quantity)<1)continue;const q=Number(r.quantity);if(r.expiry_date<today){out.expired++;out.expiredUnits+=q}else if(r.expiry_date<=urgent){out.urgent++;out.urgentUnits+=q}else if(r.expiry_date<=soon)out.soon++;else out.tracked++}return out}
export function bakeryFinancialSummary(rows){let produced=0,sold=0,waste=0,cost=0,sales=0,wasteCost=0,count=0,estimated=0;for(const r of rows){if(r.kind!=='batch'||r.pending)continue;const p=r.payload||{},n=Number(p.produced),s=Number(p.sold),w=Number(p.waste),c=cents(p.actual_cost??p.estimated_cost),v=cents(p.estimated_sales);if(![n,s,w].every(Number.isSafeInteger)||n<=0||s<0||w<0||s+w>n||c===null||v===null)continue;count++;produced+=n;sold+=s;waste+=w;cost+=c;sales+=v;wasteCost+=Math.round(c*w/n);if(p.actual_cost===null||p.actual_cost===undefined)estimated++}return {count,estimated,produced,sold,waste,wasteRate:produced?Math.round(waste/produced*1000)/10:null,batchCost:cost/100,estimatedSales:sales/100,estimatedContribution:(sales-cost)/100,wasteCost:wasteCost/100}}

// Only captured, valid draft lines may be confirmed. The UI compares the same snapshot again before calling the existing RPC.
export function receiptPostingSnapshot(purchase,items,purchases){
 if(purchase?.status!=='draft'||!purchase.id||!Array.isArray(items)||!items.length)return null;
 let units=0,total=0;const seen=new Set(),lines=[];
 for(const item of items){
  if(!item?.id||seen.has(item.id)||!item.product_id||item.purchase_id!==purchase.id||item.quantity==null||typeof item.quantity==='boolean'||item.line_cost==null||typeof item.line_cost==='boolean'||String(item.line_cost).trim()==='')return null;
  const qty=Number(item.quantity),cost=cents(item.line_cost);
  if(!Number.isSafeInteger(qty)||qty<=0||!Number.isSafeInteger(cost)||cost<0)return null;
  units+=qty;total+=cost;if(!Number.isSafeInteger(units)||!Number.isSafeInteger(total))return null;
  seen.add(item.id);lines.push([item.id,item.product_id,qty,cost]);
 }
 lines.sort((a,b)=>String(a[0]).localeCompare(String(b[0])));
 const duplicate=duplicateInvoices(purchase,Array.isArray(purchases)?purchases:[]).filter(p=>p.status==='posted').map(p=>p.id).sort();
 const invoice=String(purchase.invoice_no||'').trim();
 return {invoice,lines:lines.length,units,cents:total,duplicate:duplicate.length>0,key:JSON.stringify([purchase.id,purchase.supplier_id,invoice,purchase.purchased_on,lines,duplicate])};
}

export function confirmReceiptPosting(doc,review,{supplier,amount,fallback=()=>false}={}){
 if(!doc?.body||!review)return Promise.resolve(false);
 const label=supplier+(review.invoice?' · Invoice '+review.invoice:' · No invoice number');
 const summary=review.lines+' receipt '+(review.lines===1?'line':'lines')+' · '+review.units+' sellable units · '+amount;
 const legacy=()=>Boolean(fallback(label+'\n'+summary+'\n'+(review.duplicate?'This invoice already appears on a posted receipt. Confirm it is a separate purchase.\n':'')+'Post these quantities and costs to stock and purchase history?'));
 const dialog=doc.createElement('dialog');
 if(typeof dialog.showModal!=='function')return Promise.resolve(legacy());
 dialog.className='aura-post-dialog';dialog.setAttribute('aria-labelledby','auraPostTitle');dialog.setAttribute('aria-describedby','auraPostNote');
 dialog.innerHTML='<form method="dialog"><h2 id="auraPostTitle">Post receipt to stock?</h2><p class="aura-post-receipt"></p><p class="aura-post-summary"></p><p id="auraPostNote">Posting adds verified units to inventory and records the purchase.</p><div class="aura-post-duplicate" hidden><p>This invoice already appears on a posted receipt.</p><label><input type="checkbox"> This is a separate purchase.</label></div><div class="aura-post-actions"><button type="submit" value="cancel" class="btn outline" autofocus>Cancel</button><button type="submit" value="post" class="btn">Post receipt</button></div></form>';
 dialog.querySelector('.aura-post-receipt').textContent=label;dialog.querySelector('.aura-post-summary').textContent=summary;
 const warning=dialog.querySelector('.aura-post-duplicate'),check=warning.querySelector('input'),action=dialog.querySelector('[value="post"]');
 warning.hidden=!review.duplicate;action.disabled=review.duplicate;check.onchange=()=>{action.disabled=review.duplicate&&!check.checked;};
 return new Promise(resolve=>{
  dialog.addEventListener('close',()=>{const shouldPost=dialog.returnValue==='post'&&(!review.duplicate||check.checked);dialog.remove();resolve(shouldPost);},{once:true});
  doc.body.append(dialog);
  try{dialog.showModal()}catch{dialog.remove();resolve(legacy());}
 });
}
