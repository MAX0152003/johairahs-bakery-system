
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const peso=c=>'₱'+(Number(c)/100).toLocaleString('en-PH',{minimumFractionDigits:2,maximumFractionDigits:2});

const months=['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'];
const pad=n=>String(n).padStart(2,'0');
function dateParts(y,m,d){
 y=+y;m=+m;d=+d;if(y<2000||y>2099||m<1||m>12||d<1||d>31)return '';
 const x=new Date(Date.UTC(y,m-1,d));return x.getUTCFullYear()===y&&x.getUTCMonth()===m-1&&x.getUTCDate()===d?y+'-'+pad(m)+'-'+pad(d):'';
}
export function receiptFields(text){
 const s=String(text||'').normalize('NFKC').replace(/\r/g,'').replace(/[–—]/g,'-');
 const refs=new Set();
 for(const m of s.matchAll(/(?:\bref(?:erence)?\.?\s*(?:no\.?|number|#)?|\btransaction\s*(?:id|reference))[\s.:#-]*([0-9]+(?:[ \t-]+[0-9]+){0,7})/gi)){
  const value=m[1].replace(/\D/g,'');if(/^\d{8,24}$/.test(value))refs.add(value);
 }
 const amounts=new Set(),amountOf=x=>{const a=x.replace(/,/g,'');return /^\d{1,7}(?:\.\d{1,2})?$/.test(a)&&Number(a)>0&&Number(a)<=1000000?Number(a).toFixed(2):''};
 for(const m of s.matchAll(/(?:^|\n)[ \t]*(?:amount(?: sent| received| transferred)?|you (?:have )?(?:received|sent)|cash in amount)[ \t:]*\n?[ \t]*(?:PHP[ \t]*|₱[ \t]*|P[ \t]*)?([0-9][0-9,]*(?:\.[0-9]{1,2})?)(?![\d.,])/gi)){const v=amountOf(m[1]);if(v)amounts.add(v)}
 if(!amounts.size)for(const m of s.matchAll(/(?:^|\n)[ \t]*(?:PHP|₱|P)[ \t]*([0-9][0-9,]*(?:\.[0-9]{1,2})?)(?![\d.,])[ \t]*(?=\n|$)/gi)){const v=amountOf(m[1]);if(v)amounts.add(v)}
 const candidates=new Set();
 const month=/(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:t(?:ember)?)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)/.source;
 const datePattern='(?:'+month+'\\.?\\s+\\d{1,2},?\\s+20\\d{2}|\\d{1,2}\\s+'+month+'\\.?,?\\s+20\\d{2}|20\\d{2}[-/]\\d{1,2}[-/]\\d{1,2}|\\d{1,2}[-/]\\d{1,2}[-/]20\\d{2})';
 const timePattern=/(\d{1,2}):(\d{2})(?::(\d{2}))?[ \t]*(a\.?[ \t]*m\.?|p\.?[ \t]*m\.?)?/.source;
 const parseDate=x=>{
  let m=x.match(/^([a-z]+)\.?\s+(\d{1,2}),?\s+(20\d{2})$/i);if(m)return dateParts(m[3],months.indexOf(m[1].toLowerCase().slice(0,3))+1,m[2]);
  m=x.match(/^(\d{1,2})\s+([a-z]+)\.?,?\s+(20\d{2})$/i);if(m)return dateParts(m[3],months.indexOf(m[2].toLowerCase().slice(0,3))+1,m[1]);
  m=x.match(/^(20\d{2})[-/](\d{1,2})[-/](\d{1,2})$/);if(m)return dateParts(m[1],m[2],m[3]);
  m=x.match(/^(\d{1,2})[-/](\d{1,2})[-/](20\d{2})$/);if(m){const a=+m[1],b=+m[2];if(a>12)return dateParts(m[3],b,a);if(b>12||a===b)return dateParts(m[3],a,b);}
  return '';
 };
 const parseTime=(h,m,sec,ap)=>{h=+h;m=+m;if(m>59||+sec>59)return '';if(ap){if(h<1||h>12)return '';h=h%12+(/^p/i.test(ap)?12:0)}else if(h>23)return '';return pad(h)+':'+pad(m)};
 for(const match of s.matchAll(new RegExp('\\b('+datePattern+')[ \\t,·|]*(?:\\n[ \\t]*)?(?:at[ \\t]+|Time[ :]+|T)?'+timePattern,'gi'))){
  const d=parseDate(match[1]),t=parseTime(match[2],match[3],match[4],match[5]);if(d&&t)candidates.add(d+'T'+t);
 }
 return {ref:refs.size===1?[...refs][0]:'',amount:amounts.size===1?[...amounts][0]:'',time:candidates.size===1?[...candidates][0]:''};
}
export function fixedFeeCents(cents){return cents<=0?0:cents<=50000?1500:Math.ceil(cents/100000)*2000}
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

export function gcashStatus(row){
 if(row.claim_state==='claimed')return 'claimed';
 if(row.claim_state==='reserved')return 'reserved';
 return row.verified?'unclaimed':'pending';
}
export function gcashCounts(rows,test=false){
 const selected=rows.filter(r=>Boolean(r.is_test)===test);
 const totals={pending:0,unclaimed:0,reserved:0,claimed:0,received:0,fees:0};
 for(const r of selected){totals[gcashStatus(r)]++;if(r.verified)totals.received+=Number(r.amount_cents)||0;if(r.verified&&r.claim_state==='claimed')totals.fees+=Number(r.fee_cents)||0}
 return totals;
}
const statusLabels={pending:'Pending confirmation',unclaimed:'Verified · Unclaimed',reserved:'Claim in progress',claimed:'Claimed'};
const dateLabel=value=>value?new Date(value).toLocaleString('en-PH',{timeZone:'Asia/Manila',month:'short',day:'numeric',hour:'numeric',minute:'2-digit'}):'Date not confirmed';
async function readLocalArchive(id){
 const db=await openArchive(id);try{return await new Promise((resolve,reject)=>{const req=db.transaction('claims').objectStore('claims').getAll();req.onsuccess=()=>resolve(req.result.filter(x=>x.owner===id));req.onerror=()=>reject(req.error)})}finally{db.close()}
}

export function gcashPage(isOwner,workspace='admin'){
 return '<section class="panel gcash-panel" id="gcashModule"><div class="gc-head"><h2>GCash Validator</h2><span class="tag">Pilot · no live payouts</span></div><p class="gc-pilot-note">Test mode · Live cash release disabled.</p>'+ (isOwner?'<div class="gc-tabs" role="group" aria-label="GCash sections"><button type="button" class="gc-tab" data-gc-tab="verify">Verify</button><button type="button" class="gc-tab" data-gc-tab="status">Status</button><button type="button" class="gc-tab" data-gc-tab="history">History</button><button type="button" class="gc-tab" data-gc-tab="settings">Settings</button></div>':'')+'<div id="gcNotice" role="status" aria-live="polite"></div><div data-gc-panel="verify"><div class="gc-actions"><label class="btn outline">Scan receipt<input type="file" id="gcCamera" accept="image/*" capture="environment" hidden></label><label class="btn outline">Upload receipt<input type="file" id="gcUpload" accept="image/*" hidden></label></div><form id="gcVerify">'+input('ref','Reference number','inputmode="numeric" pattern="[0-9]{8,24}"')+input('amount','Amount (₱)','type="number" min="0.01" step="0.01"')+input('time','Receipt date & time (Philippine time)','type="datetime-local"')+'<label class="gc-check"><input type="checkbox" name="test"> Test transaction only</label><button class="btn">Verify transaction</button></form><div id="gcResult" role="status" aria-live="polite"></div></div>'+
 (isOwner?'<div data-gc-panel="status" hidden><div class="gc-toolbar"><h3>Transaction status</h3><button type="button" class="btn outline small" id="gcRefresh">Refresh</button></div><label class="gc-check"><input type="checkbox" id="gcTestFilter"> Show test transactions</label><div id="gcSummary"></div><div id="gcIncoming"></div><details class="gc-owner" id="gcRecordPanel"><summary>Confirm or import incoming payment</summary><p>Confirm only money actually received in your GCash transaction history.</p><form id="gcRecord">'+input('ref','Reference number','inputmode="numeric" pattern="[0-9]{8,24}"')+input('amount','Received amount (₱)','type="number" min="0.01" step="0.01"')+input('time','Actual transaction date & time','type="datetime-local"')+'<label class="gc-field">Masked sender (optional)<input name="sender" maxlength="100"></label><label class="gc-field">Source<select name="source"><option value="owner">GCash app history</option><option value="history">Official statement</option><option value="test">Test only</option></select></label><label class="gc-check"><input type="checkbox" required> I checked the incoming transaction or am creating a test record.</label><button class="btn">Save confirmed record</button></form></details></div><div data-gc-panel="history" hidden><div class="gc-toolbar"><h3>Transaction history</h3><button type="button" class="btn outline small" id="gcExport">Export local archive</button></div><p class="muted">Recent server records and completed claims saved on this device.</p><div class="gc-history-controls"><input id="gcSearchHistory" aria-label="Search transaction reference" placeholder="Search reference" inputmode="numeric"><select id="gcHistoryFilter" aria-label="Filter transaction status"><option value="all">All statuses</option><option value="pending">Pending</option><option value="unclaimed">Unclaimed</option><option value="reserved">Processing</option><option value="claimed">Claimed</option></select><label class="gc-check"><input type="checkbox" id="gcHistoryTest"> Test only</label></div><div id="gcHistory"></div></div><div data-gc-panel="settings" hidden><details class="gc-owner" open><summary>Fee and receiving account</summary><form id="gcSettings">'+input('recipient','Receiving account label (masked)','maxlength="100"')+'<div class="gc-fee-schedule"><b>Fixed service fee</b><div><span>₱500 and below</span><strong>₱15</strong></div><div><span>₱500.01–₱1,000</span><strong>₱20</strong></div><div><span>₱1,000.01–₱2,000</span><strong>₱40</strong></div><div><span>₱2,000.01–₱3,000</span><strong>₱60</strong></div><small>Above ₱500, ₱20 per started ₱1,000. Calculated on the server.</small></div><button class="btn">Save receiving account</button></form></details><details class="gc-owner"><summary>Owner · automatic import setup</summary><p>Generate a write-only key for iPhone Shortcuts and Gmail. Rotating it disconnects previous automations. Never send your MPIN or OTP. Imports remain pending until you verify the actual payment.</p><button type="button" class="btn outline" id="gcKey">Generate / rotate import key</button><div id="gcKeyResult"></div><p><a href="/gcash-setup.html" target="_blank" rel="noopener">Integration setup guide</a></p></details></div>':'')+'</section>';
}
export function mountGCash({db,isOwner,userId,workspace='admin'}){
 const root=document.querySelector('#gcashModule');if(!root||!db)return;
 const get=id=>root.querySelector('#'+id);
 const status=(msg)=>{if(root.isConnected)get('gcNotice').textContent=msg};
 let rows=[],localRows=[],activeTab='verify';
 function activateTab(tab){if(!isOwner)return;activeTab=tab;root.querySelectorAll('[data-gc-tab]').forEach(b=>{b.setAttribute('aria-pressed',String(b.dataset.gcTab===tab));});root.querySelectorAll('[data-gc-panel]').forEach(p=>p.hidden=p.dataset.gcPanel!==tab);get('gcNotice').textContent='';if(tab==='status'||tab==='history')refresh().catch(e=>status(e.message));}
 if(isOwner){root.querySelectorAll('[data-gc-tab]').forEach(b=>b.onclick=()=>activateTab(b.dataset.gcTab));}

 const rpc=async(name,args)=>{if(!navigator.onLine)throw Error('Reconnect for verification. Cash release is blocked.');const {data,error}=await db.rpc(name,args);if(error)throw Error(error.message);return data};
 const busy=async(el,fn)=>{if(el.dataset.busy)return;el.dataset.busy='1';const buttons=[...el.querySelectorAll('button')];if(el.tagName==='BUTTON')buttons.push(el);buttons.forEach(b=>b.disabled=true);try{await fn()}catch(e){status(e.message||'Unable to complete request')}finally{delete el.dataset.busy;buttons.forEach(b=>b.disabled=false)}};
 const formData=f=>Object.fromEntries(new FormData(f));
 const params=f=>({p_ref:f.ref.trim(),p_amount:money(f.amount),p_time:manilaTime(f.time),p_test:f.test==='on'});
 const show=(result,p)=>{const labels={unclaimed:'Verified · Unclaimed',claimed:'Already claimed',reserved:'Claim in progress',pending:'Pending confirmation',suspicious:'Suspicious · details do not match'};const target=get('gcResult');target.innerHTML='<div class="gc-verdict" data-status="'+esc(result.status)+'"><strong>'+esc(labels[result.status]||result.status)+'</strong>'+(result.test?'<p>TEST ONLY · do not release cash</p>':'<p>Live cash release disabled</p>')+(result.amount_cents!=null?'<h2>'+peso(result.amount_cents)+'</h2><p>Fee '+peso(result.fee_cents)+' · Net '+peso(result.net_cents)+'</p><p>'+esc(result.recipient||'')+'</p>':'')+(result.claim_allowed?'<button class="btn" id="gcReserve">Reserve test claim</button>':'')+'</div>';
 const reserve=get('gcReserve');if(reserve)reserve.onclick=()=>busy(reserve,async()=>{const {p_test,...args}=p;await rpc('gcash_test_claim',{...args,p_complete:false});target.innerHTML='<div class="gc-verdict"><strong>Test claim reserved</strong><p>Simulation only — do not give cash.</p><button id="gcComplete" class="btn">Complete test claim</button></div>';const complete=get('gcComplete');complete.onclick=()=>busy(complete,async()=>{await rpc('gcash_test_claim',{...args,p_complete:true});show({status:'claimed',test:true},p);if(isOwner)await refresh()})});
 };
 const verify=get('gcVerify');verify.onsubmit=e=>{e.preventDefault();busy(verify,async()=>{const p=params(formData(verify));show(await rpc('gcash_verify',p),p)})};

 let scanSequence=0;
 async function improvedImage(file){
  const bmp=await createImageBitmap(file);
  try{const scale=Math.min(2.5,2200/Math.max(bmp.width,bmp.height));const canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(bmp.width*scale));canvas.height=Math.max(1,Math.round(bmp.height*scale));const ctx=canvas.getContext('2d',{willReadFrequently:true});ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(bmp,0,0,canvas.width,canvas.height);const data=ctx.getImageData(0,0,canvas.width,canvas.height);for(let i=0;i<data.data.length;i+=4){const v=.299*data.data[i]+.587*data.data[i+1]+.114*data.data[i+2];const c=Math.max(0,Math.min(255,(v-128)*1.35+128));data.data[i]=data.data[i+1]=data.data[i+2]=c}ctx.putImageData(data,0,0);return canvas;}finally{bmp.close()}
 }
 for(const id of ['gcCamera','gcUpload'])get(id).onchange=async e=>{
  const file=e.target.files?.[0];if(!file)return;
  const seq=++scanSequence,current=()=>root.isConnected&&seq===scanSequence;
  const fields=['ref','amount','time'],submit=verify.querySelector('button');
  for(const key of fields){verify.elements[key].value='';verify.elements[key].removeAttribute('data-ocr-filled')}
  get('gcResult').replaceChildren();
  if(file.size>10000000){status('Use an image under 10 MB');e.target.value='';submit.disabled=false;return;}
  let worker;submit.disabled=true;
  try{
   status('Reading reference, amount, date and time…');
   const {createWorker}=await import('https://esm.sh/tesseract.js@6.0.1');worker=await createWorker('eng');
   const first=await worker.recognize(file);if(!current())return;
   let f=receiptFields(first.data.text);
   if(fields.some(k=>!f[k])){
    try{const canvas=await improvedImage(file);await worker.setParameters({tessedit_pageseg_mode:'6'});const second=await worker.recognize(canvas);const extra=receiptFields(second.data.text);for(const k of fields){if(f[k]&&extra[k]&&f[k]!==extra[k])f[k]='';else if(!f[k]&&extra[k])f[k]=extra[k]}}catch{}
   }
   if(!current())return;
   const missing=[];for(const k of fields){const el=verify.elements[k];if(f[k]&&!el.value){el.value=f[k];if(el.value)el.dataset.ocrFilled='1'}if(!el.value)missing.push({ref:'reference',amount:'amount',time:'date and time'}[k]);}
   status(missing.length?'Enter unreadable fields: '+missing.join(', ')+'.':'Receipt details filled automatically. Check and verify.');
  }catch{if(current())status('OCR unavailable or image unreadable. Enter details manually.')}
  finally{if(worker)try{await worker.terminate()}catch{}if(current())submit.disabled=false;e.target.value=''}
 };

 function renderStatus(){
  if(!root.isConnected||!isOwner)return;
  const test=get('gcTestFilter').checked,selected=rows.filter(r=>Boolean(r.is_test)===test),n=gcashCounts(rows,test);
  const tiles=[['Pending',n.pending],['Unclaimed',n.unclaimed],['Processing',n.reserved],['Claimed',n.claimed]];
  get('gcSummary').innerHTML='<div class="gc-metrics">'+tiles.map(([label,count])=>'<div class="gc-metric"><small>'+label+'</small><strong>'+count+'</strong></div>').join('')+'</div><div class="gc-totals"><span>Verified received <b>'+peso(n.received)+'</b></span><span>Claimed fees <b>'+peso(n.fees)+'</b></span></div><p class="muted">Recent records only · '+(test?'Test transactions':'Actual incoming payments')+'</p>';
  const container=get('gcIncoming'),pending=selected.filter(r=>gcashStatus(r)==='pending'||gcashStatus(r)==='reserved');
  container.innerHTML='<h3>Needs attention</h3>'+(pending.length?pending.map(r=>'<div class="gc-row"><div><b>'+esc(r.reference)+'</b><small>'+esc(statusLabels[gcashStatus(r)])+' · '+esc(r.source)+'</small></div><strong>'+peso(r.amount_cents)+'</strong>'+(!r.verified?'<button class="btn light" data-confirm-ref="'+esc(r.reference)+'" data-confirm-amt="'+esc(r.amount_cents)+'">Review</button>':'')+'</div>').join(''):'<p class="muted">No pending confirmations or reserved claims.</p>');
  container.querySelectorAll('[data-confirm-ref]').forEach(b=>b.onclick=()=>{const f=get('gcRecord');get('gcRecordPanel').open=true;f.elements.ref.value=b.dataset.confirmRef;f.elements.amount.value=(Number(b.dataset.confirmAmt)/100).toFixed(2);f.elements.source.value='owner';f.elements.time.value='';f.elements.time.focus()});
 }
 function renderHistory(){
  if(!root.isConnected||!isOwner)return;
  const test=get('gcHistoryTest').checked,filter=get('gcHistoryFilter').value,term=get('gcSearchHistory').value.trim();
  const seen=new Set(rows.map(r=>r.id)),history=[...rows,...localRows.filter(r=>!seen.has(r.key.slice(userId.length+1))).map(r=>({...r,verified:true,claim_state:'claimed',local:true}))].filter(r=>Boolean(r.is_test)===test&&(filter==='all'||gcashStatus(r)===filter)&&(!term||String(r.reference).includes(term))).sort((a,b)=>Date.parse(b.occurred_at||b.claim_at||b.created_at||0)-Date.parse(a.occurred_at||a.claim_at||a.created_at||0));
  get('gcHistory').innerHTML=history.length?history.map(r=>'<article class="gc-history-row"><div><b>'+esc(r.reference)+'</b><small>'+esc(dateLabel(r.occurred_at||r.claim_at))+' · '+esc(r.local?'Local archive':r.source||'Incoming')+'</small><span class="gc-state" data-state="'+esc(gcashStatus(r))+'">'+esc(statusLabels[gcashStatus(r)])+'</span></div><strong>'+peso(r.amount_cents)+'</strong></article>').join(''):'<p class="muted">No matching transactions.</p>';
 }
 async function refresh(){
  if(!isOwner||!root.isConnected||!navigator.onLine)return;
  const {data,error}=await db.from('gcash_transactions').select('id,reference,amount_cents,occurred_at,sender_label,source,is_test,verified,claim_state,claim_at,fee_cents,archive_at,created_at').order('created_at',{ascending:false}).limit(500);
  if(error)throw Error(error.message);if(!root.isConnected)return;
  rows=data||[];renderStatus();renderHistory();
  const archived=await archiveRows(userId,rows.filter(r=>r.claim_state==='claimed'&&!r.archive_at)).catch(()=>[]);
  if(archived.length)await rpc('gcash_archive_ack',{p_ids:archived});
  localRows=await readLocalArchive(userId).catch(()=>[]);renderHistory();
 }
 if(isOwner){
 const record=get('gcRecord');record.onsubmit=e=>{e.preventDefault();busy(record,async()=>{const f=formData(record);await rpc('gcash_owner_record',{p_ref:f.ref.trim(),p_amount:money(f.amount),p_time:manilaTime(f.time),p_sender:f.sender,p_source:f.source,p_test:f.source==='test'});record.reset();status('Incoming record saved');await refresh()})};
 const settings=get('gcSettings');settings.onsubmit=e=>{e.preventDefault();busy(settings,async()=>{const f=formData(settings);await rpc('gcash_configure',{p_bps:0,p_min:0,p_recipient:f.recipient});status('Receiving account saved')})};
 db.from('gcash_settings').select('*').single().then(({data})=>{if(data&&root.isConnected){settings.elements.recipient.value=data.recipient_label}});
 get('gcRefresh').onclick=()=>busy(get('gcRefresh'),refresh);
 get('gcTestFilter').onchange=renderStatus;get('gcHistoryTest').onchange=renderHistory;get('gcHistoryFilter').onchange=renderHistory;get('gcSearchHistory').oninput=renderHistory;
 get('gcExport').onclick=()=>busy(get('gcExport'),()=>exportArchive(userId));
 get('gcKey').onclick=()=>busy(get('gcKey'),async()=>{if(!confirm('Rotate the connection key? Existing iPhone and Gmail integrations will stop until updated.'))return;const key=await rpc('gcash_rotate_import_key',{});get('gcKeyResult').textContent=key;});
 activateTab(workspace==='owner'?'status':'verify');
 if(workspace!=='owner')refresh().catch(e=>status(e.message));
 }
}
