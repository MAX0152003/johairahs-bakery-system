// Read-only workspace summaries. No pricing, approval, or transaction mutations.
export function stockSummary(products,quantity){const rows=products.filter(p=>p.active!==false&&!p.merged_into);let out=0,low=0,healthy=0,untracked=0;for(const p of rows){const raw=quantity(p.id),n=Number(raw);if(raw===null||raw===undefined||raw===''||!Number.isFinite(n)||n<0){untracked++;continue}if(n===0)out++;else if(n<5)low++;else healthy++}return {total:rows.length,out,low,healthy,untracked}}
export function receiptSummary(receipts){return {total:receipts.length,draft:receipts.filter(r=>r.status==='draft').length,posted:receipts.filter(r=>r.status==='posted').length}}
export function supplierSummary(suppliers,receipts){const by=new Map();for(const p of receipts){if(p.status!=='posted')continue;const s=by.get(p.supplier_id)||{count:0,latest:''};s.count++;if(String(p.purchased_on)>s.latest)s.latest=String(p.purchased_on);by.set(p.supplier_id,s)}return {contacts:suppliers.filter(s=>String(s.phone||'').trim()).length,by}}
export function filterWorkspaceRows(rows,query='',mode='all'){const words=String(query).trim().toLowerCase().split(/\s+/).filter(Boolean);return rows.filter(r=>words.every(w=>String(r.search||'').toLowerCase().includes(w))&&(mode==='all'||r.status===mode))}
export function bindOperationsWorkspace(doc){
 for(const scope of doc.querySelectorAll('[data-op-workspace]')){
  const input=scope.querySelector('[data-op-query]'),select=scope.querySelector('[data-op-filter]'),out=scope.querySelector('[data-op-count]');
  if(!input&&!select)continue;
  const entries=[...scope.querySelectorAll('[data-op-entry]')],rows=entries.map(el=>({el,search:el.dataset.opEntry,status:el.dataset.opStatus,id:el.dataset.opId||el.dataset.opEntry}));
  const apply=()=>{const selected=new Set(filterWorkspaceRows(rows,input?.value||'',select?.value||'all'));for(const row of rows)row.el.hidden=!selected.has(row);if(out)out.textContent=new Set([...selected].map(r=>r.id)).size+' of '+new Set(rows.map(r=>r.id)).size};
  if(input)input.addEventListener('input',apply);if(select)select.addEventListener('change',apply);apply();
 }
}
