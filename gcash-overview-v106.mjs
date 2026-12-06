// Owner-only, read-only totals. Test records are never included.
export function gcashOverviewTotals(rows){
 const totals={received:0,unreceived:0,fees:0,unclaimed:0};
 for(const r of rows){
  if(r.is_test!==false)continue;
  const amount=Number(r.amount_cents);
  if(!Number.isSafeInteger(amount)||amount<0)continue;
  if(r.verified===true){
   totals.received+=amount;
   if(r.claim_state==='unclaimed'||r.claim_state==='reserved')totals.unclaimed+=amount;
   if(r.claim_state==='claimed'){const fee=Number(r.fee_cents);if(Number.isSafeInteger(fee)&&fee>=0&&fee<=amount)totals.fees+=fee;}
  }else if(r.verified===false)totals.unreceived+=amount;
 }
 return totals;
}
const fmt=c=>'₱'+(c/100).toLocaleString('en-PH',{minimumFractionDigits:2,maximumFractionDigits:2});
export function gcashOverviewMarkup(){
 return '<section class="panel owner-gcash-overview" id="ownerGCashOverview"><div class="sectiontop"><h2>GCash overview</h2><button class="btn outline small" type="button" id="gcOverviewRefresh">Refresh</button></div><div class="gc-overview-grid"><div class="gc-overview-kpi"><span>Scanned receipts</span><strong data-gc-total="received">—</strong><small>Receipt records</small></div><div class="gc-overview-kpi"><span>Unclaimed</span><strong data-gc-total="unreceived">—</strong><small>Awaiting claim</small></div><div class="gc-overview-kpi"><span>Claimed</span><strong data-gc-total="fees">—</strong><small>Recorded claims</small></div></div><p class="gc-overview-unclaimed">Recorded claim amount: <b data-gc-total="unclaimed">—</b></p><p class="gc-overview-unclaimed" id="gcOverviewCarry" hidden></p><small class="muted" id="gcOverviewStatus" role="status" aria-live="polite">Receipt-only records · not proof of payment.</small></section>';
}
export async function mountGCashOverview(db,canRead){
 const root=document.querySelector('#ownerGCashOverview');if(!root||!db||!canRead())return;
 const status=root.querySelector('#gcOverviewStatus'),button=root.querySelector('#gcOverviewRefresh');let running=false;
 const refresh=async()=>{
  if(running||!root.isConnected||!canRead())return;
  if(!navigator.onLine){root.querySelectorAll('[data-gc-total]').forEach(el=>el.textContent='—');root.querySelector('#gcOverviewCarry').hidden=true;status.textContent='Reconnect to load current totals.';return;}
  running=true;button.disabled=true;status.textContent='Updating totals…';
  try{
   const {data,error}=await db.rpc('gcash_receipt_log_summary',{});if(error)throw error;
   const n=data;if(!n)throw Error('Missing totals');
   if(!root.isConnected||!canRead())return;
   const totals={received:n.scanned,unreceived:n.unclaimed,fees:n.claimed,unclaimed:n.claim_amount};
   for(const [key,value] of Object.entries(totals))root.querySelector('[data-gc-total="'+key+'"]').textContent=key==='unclaimed'?fmt(Number(value)):String(Number(value)||0);
   status.textContent='New receipt ledger · Payment confirmation is separate.';
   root.querySelector('#gcOverviewCarry').hidden=true;

  }catch{if(root.isConnected){root.querySelectorAll('[data-gc-total]').forEach(el=>el.textContent='—');root.querySelector('#gcOverviewCarry').hidden=true;status.textContent='Unable to load totals. Tap Refresh to retry.';}}
  finally{running=false;button.disabled=false;}
 };
 button.onclick=refresh;await refresh();
 const timer=setInterval(()=>{if(!root.isConnected||!canRead()){clearInterval(timer);return;}if(!document.hidden)void refresh();},60000);
}
