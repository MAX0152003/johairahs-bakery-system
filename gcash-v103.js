
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const peso=c=>'₱'+(Number(c)/100).toLocaleString('en-PH',{minimumFractionDigits:2,maximumFractionDigits:2});
export function receiptFields(text){
 const s=String(text||'');
 const ref=s.match(/(?:ref(?:erence)?[ .]*(?:no[.]?|number|#)?|transaction id)[ :#]*([0-9]{8,24})/i)?.[1]||'';
 const amount=s.match(/(?:amount(?: sent| received)?|total amount|you received)[ :\n]*(?:PHP\s*|₱\s*|P\s*)?([0-9][0-9,]*(?:\.[0-9]{1,2})?)/i)?.[1]||s.match(/(?:PHP|₱)\s*([0-9][0-9,]*(?:\.[0-9]{1,2})?)/i)?.[1]||'';
 return {ref,amount:amount.replace(/,/g,'')};
}
const manilaTime=value=>{if(!/^\d{4}-\d\d-\d\dT\d\d:\d\d(?::\d\d)?$/.test(value))throw Error('Enter the transaction date and time in Philippine time');return new Date(value+'+08:00').toISOString()};
const money=value=>{if(!/^\d+(?:\.\d{1,2})?$/.test(String(value)))throw Error('Enter an exact amount');const [a,b='']=String(value).split('.');return Number(a)*100+Number(b.padEnd(2,'0'))};
const input=(name,label,attrs='')=>'<label class="gc-field">'+label+'<input name="'+name+'" '+attrs+' required></label>';
function openArchive(id){
 return new Promise((resolve,reject)=>{const req=indexedDB.open('jhb-gcash-archive-v1',1);req.onupgradeneeded=()=>req.result.createObjectStore('claims',{keyPath:'key'});req.onerror=()=>reject(req.error);req.onsuccess=()=>resolve(req.result)});
}
async function archiveRows(id,rows){
 if(!rows.length)return [];
 const db=await openArchive(id);
 try{await new Promise((resolve,reject)=>{const tx=db.transaction('claims','readwrite'),store=tx.objectStore('claims');for(const row of rows)store.put({key:id+':'+row.id,owner:id,reference:row.reference,amount_cents:row.amount_cents,fee_cents:row.fee_cents,claim_at:row.claim_at,is_test:row.is_test});tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error)});return rows.map(r=>r.id)}finally{db.close()}
}
async function exportArchive(id){
 const db=await openArchive(id);try{const rows=await new Promise((resolve,reject)=>{const r=db.transaction('claims').objectStore('claims').getAll();r.onsuccess=()=>resolve(r.result.filter(x=>x.owner===id).map(({key,owner,...row})=>row));r.onerror=()=>reject(r.error)});const url=URL.createObjectURL(new Blob([JSON.stringify(rows,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='gcash-claim-archive.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}finally{db.close()}
}
export function gcashPage(isOwner){
 return '<section class="panel gcash-panel" id="gcashModule"><div class="gc-head"><h2>GCash Validator</h2><span class="tag">Pilot · no live payouts</span></div><p class="muted">Verify incoming payments against owner-confirmed records. Never release cash using a test result.</p><div class="gc-actions"><label class="btn outline">Scan receipt<input type="file" id="gcCamera" accept="image/*" capture="environment" hidden></label><label class="btn outline">Upload receipt<input type="file" id="gcUpload" accept="image/*" hidden></label></div><form id="gcVerify">'+input('ref','Reference number','inputmode="numeric" pattern="[0-9]{8,24}"')+input('amount','Amount (₱)','type="number" min="0.01" step="0.01"')+input('time','Receipt date & time (Philippine time)','type="datetime-local"')+'<label class="gc-check"><input type="checkbox" name="test"> Test transaction only</label><button class="btn">Verify transaction</button></form><div id="gcResult" role="status" aria-live="polite"></div>'+
 (isOwner?'<details class="gc-owner"><summary>Owner · incoming payments</summary><p>Confirm only money actually received in your GCash transaction history.</p><form id="gcRecord">'+input('ref','Reference number','inputmode="numeric" pattern="[0-9]{8,24}"')+input('amount','Received amount (₱)','type="number" min="0.01" step="0.01"')+input('time','Actual transaction date & time','type="datetime-local"')+'<label class="gc-field">Masked sender (optional)<input name="sender" maxlength="100"></label><label class="gc-field">Source<select name="source"><option value="owner">GCash app history</option><option value="history">Official statement</option><option value="test">Test only</option></select></label><label class="gc-check"><input type="checkbox" required> I checked the incoming transaction or am creating a test record.</label><button class="btn">Save confirmed record</button></form><div id="gcIncoming"></div><button type="button" class="btn outline" id="gcRefresh">Refresh incoming records</button><button type="button" class="btn outline" id="gcExport">Export local claim archive</button></details><details class="gc-owner"><summary>Owner · fee and receiving account</summary><form id="gcSettings">'+input('recipient','Receiving account label (masked)','maxlength="100"')+input('rate','Fee percentage','type="number" min="0" max="100" step="0.01"')+input('minimum','Minimum fee (₱)','type="number" min="0" max="1000" step="0.01"')+'<button class="btn">Save fee settings</button></form></details><details class="gc-owner"><summary>Owner · automatic import setup</summary><p>Generate a write-only key for iPhone Shortcuts and Gmail. Rotating it disconnects previous automations. Never send your MPIN or OTP. Imports remain pending until you verify the actual payment.</p><button type="button" class="btn outline" id="gcKey">Generate / rotate import key</button><div id="gcKeyResult"></div><p><a href="/gcash-setup.html" target="_blank" rel="noopener">Integration setup guide</a></p></details>':'')+'</section>';
}
export function mountGCash({db,isOwner,userId}){
 const root=document.querySelector('#gcashModule');if(!root||!db)return;
 const get=id=>root.querySelector('#'+id);
 const status=(msg)=>{if(root.isConnected)get('gcResult').textContent=msg};
 const rpc=async(name,args)=>{if(!navigator.onLine)throw Error('Reconnect for verification. Cash release is blocked.');const {data,error}=await db.rpc(name,args);if(error)throw Error(error.message);return data};
 const busy=async(el,fn)=>{if(el.dataset.busy)return;el.dataset.busy='1';const buttons=[...el.querySelectorAll('button')];if(el.tagName==='BUTTON')buttons.push(el);buttons.forEach(b=>b.disabled=true);try{await fn()}catch(e){status(e.message||'Unable to complete request')}finally{delete el.dataset.busy;buttons.forEach(b=>b.disabled=false)}};
 const formData=f=>Object.fromEntries(new FormData(f));
 const params=f=>({p_ref:f.ref.trim(),p_amount:money(f.amount),p_time:manilaTime(f.time),p_test:f.test==='on'});
 const show=(result,p)=>{const labels={unclaimed:'Verified · Unclaimed',claimed:'Already claimed',reserved:'Claim in progress',pending:'Pending confirmation',suspicious:'Suspicious · details do not match'};const target=get('gcResult');target.innerHTML='<div class="gc-verdict" data-status="'+esc(result.status)+'"><strong>'+esc(labels[result.status]||result.status)+'</strong>'+(result.test?'<p>TEST ONLY · do not release cash</p>':'<p>Live cash release disabled</p>')+(result.amount_cents!=null?'<h2>'+peso(result.amount_cents)+'</h2><p>Fee '+peso(result.fee_cents)+' · Net '+peso(result.net_cents)+'</p><p>'+esc(result.recipient||'')+'</p>':'')+(result.claim_allowed?'<button class="btn" id="gcReserve">Reserve test claim</button>':'')+'</div>';
 const reserve=get('gcReserve');if(reserve)reserve.onclick=()=>busy(reserve,async()=>{const {p_test,...args}=p;await rpc('gcash_test_claim',{...args,p_complete:false});target.innerHTML='<div class="gc-verdict"><strong>Test claim reserved</strong><p>Simulation only — do not give cash.</p><button id="gcComplete" class="btn">Complete test claim</button></div>';const complete=get('gcComplete');complete.onclick=()=>busy(complete,async()=>{await rpc('gcash_test_claim',{...args,p_complete:true});show({status:'claimed',test:true},p);if(isOwner)await refresh()})});
 };
 const verify=get('gcVerify');verify.onsubmit=e=>{e.preventDefault();busy(verify,async()=>{const p=params(formData(verify));show(await rpc('gcash_verify',p),p)})};
 for(const id of ['gcCamera','gcUpload'])get(id).onchange=async e=>{const file=e.target.files?.[0];if(!file)return;if(file.size>10000000)return status('Use an image under 10 MB');let worker;try{status('Reading receipt on this device…');const {createWorker}=await import('https://esm.sh/tesseract.js@6.0.1');worker=await createWorker('eng');const {data}=await worker.recognize(file);if(!root.isConnected)return;const f=receiptFields(data.text);if(f.ref)verify.elements.ref.value=f.ref;if(f.amount)verify.elements.amount.value=f.amount;status('Check extracted reference and amount. Enter the receipt date and time.')}catch{status('OCR unavailable. Enter the details manually.')}finally{if(worker)await worker.terminate();e.target.value=''}};
 async function refresh(){
 if(!isOwner||!root.isConnected||!navigator.onLine)return;
 const {data,error}=await db.from('gcash_transactions').select('id,reference,amount_cents,occurred_at,sender_label,source,is_test,verified,claim_state,claim_at,fee_cents,archive_at').order('created_at',{ascending:false}).limit(500);if(error)throw Error(error.message);if(!root.isConnected)return;
 const rows=data||[],container=get('gcIncoming');
 container.innerHTML='<h3>Incoming records</h3>'+rows.map(r=>'<div class="gc-row"><div><b>'+esc(r.reference)+'</b><small>'+esc(r.is_test?'TEST':r.source)+' · '+esc(r.verified?r.claim_state:'Pending owner confirmation')+'</small></div><strong>'+peso(r.amount_cents)+'</strong>'+(!r.verified?'<button class="btn light" data-confirm-ref="'+esc(r.reference)+'" data-confirm-amt="'+esc(r.amount_cents)+'">Review</button>':'')+'</div>').join('');
 container.querySelectorAll('[data-confirm-ref]').forEach(b=>b.onclick=()=>{const f=get('gcRecord');f.elements.ref.value=b.dataset.confirmRef;f.elements.amount.value=(Number(b.dataset.confirmAmt)/100).toFixed(2);f.elements.source.value='owner';f.elements.time.value='';f.elements.time.focus()});
 const archived=await archiveRows(userId,rows.filter(r=>r.claim_state==='claimed'&&!r.archive_at)).catch(()=>[]);
 if(archived.length)await rpc('gcash_archive_ack',{p_ids:archived});
 }
 if(isOwner){
 const record=get('gcRecord');record.onsubmit=e=>{e.preventDefault();busy(record,async()=>{const f=formData(record);await rpc('gcash_owner_record',{p_ref:f.ref.trim(),p_amount:money(f.amount),p_time:manilaTime(f.time),p_sender:f.sender,p_source:f.source,p_test:f.source==='test'});record.reset();status('Incoming record saved');await refresh()})};
 const settings=get('gcSettings');settings.onsubmit=e=>{e.preventDefault();busy(settings,async()=>{const f=formData(settings);await rpc('gcash_configure',{p_bps:money(f.rate),p_min:money(f.minimum),p_recipient:f.recipient});status('Fee settings saved')})};
 db.from('gcash_settings').select('*').single().then(({data})=>{if(data&&root.isConnected){settings.elements.recipient.value=data.recipient_label;settings.elements.rate.value=data.fee_bps/100;settings.elements.minimum.value=data.min_fee_cents/100}});
 get('gcRefresh').onclick=()=>busy(get('gcRefresh'),refresh);
 get('gcExport').onclick=()=>busy(get('gcExport'),()=>exportArchive(userId));
 get('gcKey').onclick=()=>busy(get('gcKey'),async()=>{if(!confirm('Rotate the connection key? Existing iPhone and Gmail integrations will stop until updated.'))return;const key=await rpc('gcash_rotate_import_key',{});get('gcKeyResult').textContent=key;});
 refresh().catch(e=>status(e.message));
 }
}
