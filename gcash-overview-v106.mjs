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
 return '<section class="panel owner-gcash-overview" id="ownerGCashOverview"><div class="sectiontop"><h2>GCash overview</h2><button class="btn outline small" type="button" id="gcOverviewRefresh">Refresh</button></div><div class="gc-overview-grid"><div class="gc-overview-kpi"><span>Total received</span><strong data-gc-total="received">—</strong><small>Verified incoming payments</small></div><div class="gc-overview-kpi"><span>Total unreceived</span><strong data-gc-total="unreceived">—</strong><small>Pending confirmation</small></div><div class="gc-overview-kpi"><span>Total fees</span><strong data-gc-total="fees">—</strong><small>Completed claims only</small></div></div><p class="gc-overview-unclaimed">Verified, awaiting cash claim: <b data-gc-total="unclaimed">—</b></p><small class="muted" id="gcOverviewStatus" role="status" aria-live="polite">Current server records · excludes test transactions and purged archives.</small></section>';
}
export async function mountGCashOverview(db,canRead){
 const root=document.querySelector('#ownerGCashOverview');if(!root||!db||!canRead())return;
 const status=root.querySelector('#gcOverviewStatus'),button=root.querySelector('#gcOverviewRefresh');let running=false;
 const refresh=async()=>{
  if(running||!root.isConnected||!canRead())return;
  if(!navigator.onLine){status.textContent='Reconnect to load current totals.';return;}
  running=true;button.disabled=true;status.textContent='Updating totals…';
  try{
   let totals={received:0,unreceived:0,fees:0,unclaimed:0},last=null;
   // Use stable keyset pagination; never silently truncate at Supabase's row limit.
   for(;;){
    if(!root.isConnected||!canRead())return;
    let q=db.from('gcash_transactions').select('id,amount_cents,verified,claim_state,fee_cents,is_test').eq('is_test',false).order('id',{ascending:true}).limit(500);
    if(last)q=q.gt('id',last);
    const {data,error}=await q;if(error)throw error;
    const rows=data||[];const part=gcashOverviewTotals(rows);for(const k of Object.keys(totals))totals[k]+=part[k];
    if(rows.length<500)break;
    const next=rows[rows.length-1].id;if(!next||next===last)throw Error('Incomplete totals');last=next;
   }
   if(!root.isConnected||!canRead())return;
   for(const [key,value] of Object.entries(totals))root.querySelector('[data-gc-total="'+key+'"]').textContent=fmt(value);
   status.textContent='Current server records · excludes test transactions and purged archives.';
  }catch{if(root.isConnected){root.querySelectorAll('[data-gc-total]').forEach(el=>el.textContent='—');status.textContent='Unable to load totals. Tap Refresh to retry.';}}
  finally{running=false;button.disabled=false;}
 };
 button.onclick=refresh;await refresh();
}
