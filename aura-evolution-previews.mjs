// Read-only previews. No DB writes or payment claims. Handover saves aggregate counts locally only.
const rows=v=>Array.isArray(v)?v:[];
const str=v=>typeof v==='string'?v.trim():'';
const active=p=>Boolean(p&&str(p.id)&&p.active!==false&&!p.merged_into);
const integer=v=>{if(v===null||v===undefined||typeof v==='boolean'||String(v).trim()==='')return null;const n=Number(v);return Number.isSafeInteger(n)&&n>0?n:null};
function unique(list){const m=new Map(),duplicates=new Set();for(const x of rows(list)){if(!str(x?.id))continue;if(m.has(x.id))duplicates.add(x.id);m.set(x.id,x)}for(const id of duplicates)m.delete(id);return m}
function cents(v){if(typeof v!=='number'&&typeof v!=='string')return null;const s=String(v).trim();if(!/^\d+(?:\.\d{1,2})?$/.test(s))return null;const [a,b='']=s.split('.');const n=Number(a)*100+Number(b.padEnd(2,'0'));return Number.isSafeInteger(n)?n:null}
export function customerSnapshot(cart,products){const map=unique(products),seen=new Set(),lines=[];let total=0,count=0;for(const item of rows(cart)){const p=map.get(item?.id),q=integer(item?.qty),price=cents(p?.selling_price);if(!active(p)||q===null||price===null||seen.has(p.id))return null;seen.add(p.id);const amount=q*price;total+=amount;count+=q;if(!Number.isSafeInteger(amount)||!Number.isSafeInteger(total)||!Number.isSafeInteger(count))return null;lines.push({name:str(p.name)||'Product',size:str(p.pack_size)||str(p.unit),quantity:q,amount})}return {lines,total,count}}
// Receipt dates are business dates; timestamped events use the store clock.
const storeDateFormat=new Intl.DateTimeFormat('en-PH',{timeZone:'Asia/Manila',year:'numeric',month:'short',day:'numeric'});
const storeTimeFormat=new Intl.DateTimeFormat('en-PH',{timeZone:'Asia/Manila',hour:'numeric',minute:'2-digit'});
const receiptDateFormat=new Intl.DateTimeFormat('en-PH',{timeZone:'UTC',year:'numeric',month:'short',day:'numeric'});
function timelineDate(at){
 if(typeof at!=='string')return null;
 const match=/^(\d{4}-\d{2}-\d{2})(T(?:[01]\d|2[0-3]):\d{2}(?::\d{2}(?:\.\d{1,6})?)?(?:Z|[+-]\d{2}:\d{2}))?$/.exec(at);
 if(!match)return null;
 const base=Date.parse(match[1]+'T00:00:00Z');
 if(!Number.isFinite(base)||new Date(base).toISOString().slice(0,10)!==match[1])return null;
 if(!match[2])return {sort:base-8*60*60*1000,label:receiptDateFormat.format(base)};
 const t=Date.parse(at);
 return Number.isFinite(t)?{sort:t,label:storeDateFormat.format(t)+' · '+storeTimeFormat.format(t)+' Manila'}:null;
}
export function productTimeline(state,id,limit=25){if(!str(id)||!unique(state?.products).has(id))return {events:[],total:0};const purchases=unique(state.purchases),sales=unique(state.sales),events=[],seen=new Set();function add(kind,row,at,detail){const date=timelineDate(at),key=kind+'|'+row?.id;if(!str(row?.id)||!date||seen.has(key))return;seen.add(key);events.push({kind,at,dateLabel:date.label,detail,time:date.sort,key})}
for(const row of rows(state.priceHistory))if(row?.product_id===id){const n=cents(row.new_price);if(n!==null)add('Approved price record',row,row.changed_at,'PHP '+(n/100).toFixed(2))}
for(const row of rows(state.purchaseItems))if(row?.product_id===id){const p=purchases.get(row.purchase_id);if(p?.status==='posted')add('Posted supplier receipt',row,p.purchased_on||p.created_at,'Receipt line recorded')}
for(const row of rows(state.saleItems))if(row?.product_id===id){const s=sales.get(row.sale_id),q=integer(row.quantity);if(s&&q!==null)add('Recorded sale line',row,s.created_at,q+' units before refunds')}
for(const row of rows(state.productPhotos))if(row?.product_id===id)add('Photo record',row,row.created_at,'Record only; not proof of approval or image quality');
events.sort((a,b)=>b.time-a.time||a.key.localeCompare(b.key));return {total:events.length,events:events.slice(0,Math.max(1,Math.min(100,Number.isSafeInteger(limit)?limit:25))).map(({kind,at,dateLabel,detail})=>({kind,at,dateLabel,detail}))}}
export function handoverSnapshot(state){const byId=new Map(),duplicate=new Set();for(const row of rows(state?.stock)){const id=str(row?.product_id);if(!id)continue;if(byId.has(id))duplicate.add(id);byId.set(id,row.on_hand)}let unknown=0,out=0,low=0;for(const p of unique(state?.products).values()){if(!active(p))continue;const v=byId.get(p.id);if(duplicate.has(p.id)||v==null||typeof v==='boolean'||String(v).trim()===''||!Number.isFinite(Number(v))||Number(v)<0)unknown++;else if(Number(v)===0)out++;else if(Number(v)<5)low++}return {draftReceipts:[...unique(state?.purchases).values()].filter(p=>p.status==='draft').length,pendingDiscoveries:[...unique(state?.discoveries).values()].filter(p=>p.status==='pending').length,unknown,out,low}}
function node(doc,tag,text){const e=doc.createElement(tag);if(text!==undefined)e.textContent=text;return e}
export function mountOwnerPreview(root,{getState,getHandoverCoverage=()=>null,allowed,account,storage}){const grid=root?.querySelector('[data-smart-group="insights"] .smart-grid');if(!grid||!allowed()||grid.querySelector('.aura-owner-preview'))return;const doc=grid.ownerDocument,panel=node(doc,'section');panel.className='panel aura-owner-preview';panel.dataset.smartCategory='insights';const detail=node(doc,'details');detail.append(node(doc,'summary','Product activity and shift handover'));detail.append(node(doc,'p','Loaded records only · handover stays on this device.'));const label=node(doc,'label','Product history'),select=node(doc,'select'),empty=node(doc,'option','Select product');empty.value='';select.append(empty);label.append(select);detail.append(label);const timeline=node(doc,'div'),handover=node(doc,'div');timeline.setAttribute('role','status');detail.append(timeline,node(doc,'h4','Outstanding work'),handover);panel.append(detail);grid.append(panel);const paintSaved=handoverControls(doc,detail,{allowed,getState,getHandoverCoverage,account,storage});
function paint(){paintSaved();timeline.replaceChildren();handover.replaceChildren();if(!panel.isConnected||!allowed()||!detail.open){select.replaceChildren(empty);return}const state=getState();if(state.offline){select.replaceChildren(empty);timeline.textContent='Reconnect to review records.';return}const old=select.value;select.replaceChildren(empty);for(const p of [...unique(state.products).values()].filter(active).sort((a,b)=>str(a.name).localeCompare(str(b.name)))){const o=node(doc,'option',[str(p.name)||'Product',str(p.pack_size)||str(p.unit)].filter(Boolean).join(' · '));o.value=p.id;select.append(o)}if([...select.options].some(o=>o.value===old))select.value=old;const h=productTimeline(state,select.value);timeline.append(node(doc,'p',select.value?(h.total?'Showing '+h.events.length+' of '+h.total+' dated loaded records':'No matching dated loaded records.'):'Select a product to view history.'));for(const e of h.events){const line=node(doc,'div');line.className='smart-row';line.append(node(doc,'strong',e.kind),node(doc,'small',e.dateLabel+' · '+e.detail));timeline.append(line)}const evidence=handoverEvidence(state,getHandoverCoverage());if(!evidence.counts){handover.textContent=evidence.message;return}handover.append(node(doc,'p','Counts use the records loaded by this device.'));const s=evidence.counts;for(const [name,key] of [['Draft supplier receipts','draftReceipts'],['Pending discoveries','pendingDiscoveries'],['Untracked or ambiguous stock','unknown'],['Out of stock','out'],['Low stock (under 5)','low']]){const line=node(doc,'div');line.className='smart-row';line.append(node(doc,'span',name),node(doc,'strong',String(s[key])));handover.append(line)}}
select.addEventListener('change',paint);detail.addEventListener('toggle',paint);detail.addEventListener('handovercoverage',paint)}
const customerMounts=new WeakMap();
export function syncCustomerPreview(root,opts){
 const parent=root?.querySelector('.cashier-payment902');if(!parent)return;
 let item=customerMounts.get(parent);
 if(!item){
  if(!opts.allowed())return;
  const doc=parent.ownerDocument,host=node(doc,'details');host.className='aura-customer-preview';host.append(node(doc,'summary','Customer display preview'),node(doc,'p','Current unpaid cart. No payment confirmation.'));
  const out=node(doc,'div');out.setAttribute('role','status');
  const launch=node(doc,'button','Open customer screen'),status=node(doc,'small');launch.type='button';launch.className='btn outline small';status.setAttribute('role','status');host.append(out,launch,status);parent.append(host);
  item={host,out,opts};
  const refresh=()=>{if(!host.isConnected)return;launch.hidden=!item.opts.allowed();const phase=customerDisplayPhase();launch.textContent=phase==='waiting'||phase==='connected'?'Stop customer display':'Open customer screen';status.textContent=!item.opts.allowed()?'':phase==='connected'?'Customer screen connected.':phase==='waiting'?'Waiting for customer screen. Allow pop-ups if it did not open.':phase==='closed'?'Customer display stopped.':phase==='timeout'?'Customer screen did not connect or stopped responding. Open it again.':'';};
  item.refresh=refresh;
  launch.onclick=()=>{if(!host.isConnected||!item.opts.allowed())return;if(customerLink){closeCustomerDisplay();refresh();return}if(!openCustomerDisplay(item.opts,doc.defaultView))status.textContent='Customer display unavailable on this browser.';};
  customerControlRefresh=refresh;
  customerMounts.set(parent,item);host.addEventListener('toggle',()=>paintCustomer(item));
 }
 item.opts=opts;customerControlRefresh=item.refresh;item.refresh();paintCustomer(item);
}
function paintCustomer({host,out,opts}){out.replaceChildren();if(!host.isConnected||!opts.allowed()||!host.open)return;const snap=customerSnapshot(opts.getCart(),opts.getProducts());if(!snap){out.textContent='Check cart items and approved prices.';return}if(!snap.count){out.textContent='Ready for next customer.';return}const doc=out.ownerDocument,ul=node(doc,'ul');for(const p of snap.lines)ul.append(node(doc,'li',p.quantity+' × '+p.name+(p.size?' · '+p.size:'')+' — '+opts.money(p.amount/100)));out.append(ul,node(doc,'strong','Total due: '+opts.money(snap.total/100)))}

export function catalogPhotoEvidence(products,photos,inspect=()=>({})){
 const sources=new Set(rows(photos).filter(p=>str(p?.storage_path)).map(p=>p.product_id)),summary={active:0,protected:0,missing:0,needsReview:0,checked:0,unverified:0},items=[];
 for(const p of unique(products).values()){if(!active(p))continue;summary.active++;let evidence={};try{evidence=inspect(p)||{}}catch{}const missing=!str(p.image_url)&&!sources.has(p.id),protectedPhoto=p.image_url_locked===true||evidence.protected===true,issue=evidence.issue===true;const status=protectedPhoto?'protected':missing?'missing':issue?'needsReview':evidence.checked===true?'checked':'unverified';summary[status]++;items.push({id:p.id,name:str(p.name)||'Product',size:str(p.pack_size)||str(p.unit),category:str(p.category),status,attention:missing||issue,reason:protectedPhoto?(missing?'Protected record has no photo':issue?'Protected photo requires Owner review':'Protected from automatic replacement'):missing?'No photo record':issue?'Existing photo evidence requires review':status==='checked'?'Existing verified derivative record':'Visual quality not verified'})}
 items.sort((a,b)=>Number(b.attention)-Number(a.attention)||a.name.localeCompare(b.name)||a.id.localeCompare(b.id));return {summary,items};
}
export function loadedPhotoReview(products,photos,inspect=()=>({})){return catalogPhotoEvidence(products,photos,inspect).summary}
function paintPhotoEvidence(doc,out,items,allowed,openProduct){
 if(!Array.isArray(items)||!items.length||!allowed())return;const details=node(doc,'details');details.className='aura-photo-review';details.append(node(doc,'summary','Review catalog photos'));const label=node(doc,'label','Photo status'),filter=node(doc,'select');for(const [v,n] of [['attention','Needs attention'],['unverified','Not verified'],['protected','Protected'],['checked','Verified derivative'],['all','All loaded products']]){const o=node(doc,'option',n);o.value=v;filter.append(o)}label.append(filter);const list=node(doc,'div'),count=node(doc,'p');count.setAttribute('role','status');const more=node(doc,'button','Show next 25');more.type='button';more.className='btn outline small';details.append(label,count,list,more);out.append(details);let limit=25;
 function render(){list.replaceChildren();count.textContent='';more.hidden=true;if(!details.open||!details.isConnected||!allowed())return;const value=filter.value,selected=items.filter(x=>value==='all'||(value==='attention'?x.attention:x.status===value));count.textContent=selected.length?'Showing '+Math.min(limit,selected.length)+' of '+selected.length:'No matching records.';for(const x of selected.slice(0,limit)){const row=node(doc,'div'),info=node(doc,'div');row.className='aura-photo-review-row';info.append(node(doc,'strong',[x.name,x.size].filter(Boolean).join(' · ')),node(doc,'small',x.reason));row.append(info);if(typeof openProduct==='function'){const b=node(doc,'button','Review');b.type='button';b.className='btn outline small';b.setAttribute('aria-label','Review photo for '+x.name+(x.size?' '+x.size:''));b.onclick=()=>{if(details.isConnected&&details.open&&allowed())openProduct(x.id)};row.append(b)}list.append(row)}more.hidden=selected.length<=limit}
 details.addEventListener('toggle',()=>{limit=25;render()});filter.onchange=()=>{limit=25;render()};more.onclick=()=>{if(allowed()){limit+=25;render()}};
}
// Bound each diagnostic separately. Closing the panel cancels display updates,
// not a provider request already dispatched through the existing transport.
export function readinessTask(check,signal,timeout=8000){
 return new Promise(resolve=>{
  if(signal.aborted){resolve({kind:'cancelled'});return}
  let finished=false,timer;
  const finish=(kind,value)=>{if(finished)return;finished=true;clearTimeout(timer);signal.removeEventListener('abort',abort);resolve({kind,value})};
  const abort=()=>finish('cancelled');
  signal.addEventListener('abort',abort,{once:true});timer=setTimeout(()=>finish('timeout'),timeout);
  Promise.resolve().then(()=>!signal.aborted&&check()).then(value=>finish('done',value),()=>finish('failed'));
 });
}
export function mountReadinessPreview(root,{allowed,getSnapshot,checkLocal,checkHost,checkProvider,openProduct}){
 const parent=root?.querySelector('.j553-ai-diagnostics');if(!parent||!allowed()||parent.querySelector('.aura-readiness-preview'))return;
 const doc=parent.ownerDocument,detail=node(doc,'details');detail.className='aura-readiness-preview';detail.append(node(doc,'summary','Device, catalog and engine readiness'));
 const button=node(doc,'button','Check readiness');button.type='button';button.className='btn outline small';const out=node(doc,'div');out.setAttribute('aria-live','polite');out.setAttribute('role','status');detail.append(button,out);parent.append(detail);
 const scope=parent.closest('details');let run=null;
 const current=controller=>run===controller&&!controller.signal.aborted&&detail.isConnected&&detail.open&&(!scope||scope.open)&&allowed();
 function reset(){run?.abort();run=null;out.replaceChildren();button.disabled=false}
 const line=(name,value,target=out)=>{const e=node(doc,'div');e.className='aura-evidence-row';const valueNode=node(doc,'small',String(value));e.append(node(doc,'strong',name),valueNode);target.append(e);return valueNode};
 const missing=r=>r.kind==='timeout'?'Did not respond in time':'Unavailable';
 async function check(){
  reset();const controller=new AbortController();run=controller;if(!current(controller))return;
  button.disabled=true;
  try{
   const snap=getSnapshot(),p=snap.photos;
   line('Application build',snap.build||'Unknown');
   const host=line('App host','Checking…'),shell=line('Offline shell','Checking…'),quota=line('Storage','Checking…');
   line('Loaded product photos',p.active+' products · '+p.protected+' protected · '+p.missing+' missing · '+p.needsReview+' review · '+p.checked+' checked · '+p.unverified+' unverified');
   paintPhotoEvidence(doc,out,snap.photoRows,()=>current(controller),openProduct);
   line('AI requests on this device',snap.ai.success+' succeeded · '+snap.ai.fallback+' local fallbacks · '+snap.ai.cached+' cached');
   const providerBox=node(doc,'div');out.append(providerBox);const providerStatus=line('Provider status','Checking…',providerBox);
   line('Advanced photo inference','Not certified by this check. Package availability is not successful model execution.');
   line('Acceptance','Loaded evidence only. No catalog repair, business transaction or full device certification performed.');
   const probe=(read,paint)=>readinessTask(()=>current(controller)?read():null,controller.signal).then(result=>{if(current(controller))paint(result)});
   await Promise.all([
    probe(checkHost,r=>{host.textContent=r.kind==='done'&&r.value?r.value:missing(r)}),
    probe(checkLocal,r=>{shell.textContent=r.value?.shell||missing(r);quota.textContent=r.value?.quota||missing(r)}),
    probe(checkProvider,r=>{const providers=Array.isArray(r.value?.result?.providers)?r.value.result.providers.filter(p=>p&&typeof p==='object'):[];if(!providers.length){providerStatus.textContent=missing(r);return}providerBox.replaceChildren();for(const p of providers.slice(0,12))line('Provider: '+String(p.provider||'Unknown'),String(p.status||'Unknown')+(p.cooling?' · cooldown':''),providerBox)})
   ]);
  }catch{if(current(controller))out.textContent='Readiness evidence unavailable.'}
  finally{if(run===controller)button.disabled=false}
 }
 button.addEventListener('click',()=>void check());detail.addEventListener('toggle',()=>{if(!detail.open||!allowed())reset()});
 if(scope&&scope!==detail)scope.addEventListener('toggle',()=>{if(!scope.open)reset()});
}

export function handoverEvidence(state,coverage){
 if(state?.offline)return {counts:null,message:'Reconnect to refresh the handover counts.'};
 if(coverage==='loading')return {counts:null,message:'Loading handover records…'};
 if(coverage==='limited')return {counts:null,message:'The review list reached its load limit. Check Product Review before handing over.'};
 if(coverage!=='ready'||!['products','stock','purchases','discoveries'].every(k=>Array.isArray(state?.[k])))return {counts:null,message:'Handover counts are unavailable. Refresh the store before saving.'};
 return {counts:handoverSnapshot(state),message:''};
}

// Device-local aggregate snapshots; no product/customer identifiers or financial values.
const handoverKeys=['draftReceipts','pendingDiscoveries','unknown','out','low'];
const handoverTTL=7*24*60*60*1000;
export function handoverStore(storage,account,clock=()=>Date.now()){
 const key=typeof account==='string'&&/^[a-zA-Z0-9_-]{1,128}$/.test(account)?'jhb-aura-handover-v1:'+account:null;
 const valid=counts=>counts&&handoverKeys.every(k=>Number.isSafeInteger(counts[k])&&counts[k]>=0);
 const clean=counts=>Object.fromEntries(handoverKeys.map(k=>[k,counts[k]]));
 return {save(counts){if(!key||!valid(counts))return false;try{const at=clock();if(!Number.isFinite(at))return false;storage.setItem(key,JSON.stringify({at,counts:clean(counts)}));return true}catch{return false}},read(){if(!key)return null;try{const raw=storage.getItem(key);if(!raw)return null;const x=JSON.parse(raw),age=clock()-x.at;if(!Number.isFinite(x.at)||!Number.isFinite(age)||age<0||age>handoverTTL||!valid(x.counts)){storage.removeItem(key);return null}return {at:x.at,counts:clean(x.counts)}}catch{return null}},clear(){if(!key)return false;try{storage.removeItem(key);return true}catch{return false}}}
}
function handoverControls(doc,detail,{allowed,getState,getHandoverCoverage,account,storage}){
 if(!account||!storage)return ()=>{};
 const store=handoverStore(storage,account),actions=node(doc,'div'),save=node(doc,'button','Save handover'),clear=node(doc,'button','Clear saved summary'),status=node(doc,'div');status.setAttribute('role','status');actions.className='aura-handover-actions';for(const b of [save,clear]){b.type='button';b.className='btn outline small'}actions.append(save,clear);detail.append(actions,status);
 const names={draftReceipts:'Draft receipts',pendingDiscoveries:'Pending reviews',unknown:'Untracked stock',out:'Out of stock',low:'Low stock'};
 function paint(){status.replaceChildren();save.disabled=true;if(!detail.isConnected||!detail.open||!allowed())return;save.disabled=!handoverEvidence(getState(),getHandoverCoverage()).counts;const record=store.read();clear.disabled=!record;if(!record){status.textContent='No saved summary on this device.';return}status.append(node(doc,'p','Saved on this device · '+new Date(record.at).toLocaleString('en-PH')+' · not current stock'));for(const k of handoverKeys){const line=node(doc,'div');line.className='smart-row';line.append(node(doc,'span',names[k]),node(doc,'strong',String(record.counts[k])));status.append(line)}}
 save.onclick=()=>{if(!detail.isConnected||!detail.open||!allowed())return;const evidence=handoverEvidence(getState(),getHandoverCoverage());if(!evidence.counts){paint();return}if(store.save(evidence.counts))paint();else status.textContent='Unable to save on this device.'};
 clear.onclick=()=>{if(!detail.isConnected||!detail.open||!allowed())return;if(store.clear())paint();else status.textContent='Unable to clear saved summary.'};
 return paint;
}

// A separate same-origin, nonce-scoped, ephemeral display. No storage, auth, customer or supplier data.
export function displayPayload(snapshot){
 if(!snapshot||!Array.isArray(snapshot.lines)||snapshot.lines.length>500)return null;
 const lines=[];let total=0,count=0;
 for(const p of snapshot.lines){if(typeof p.name!=='string'||!p.name.trim()||p.name.length>400||typeof p.size!=='string'||p.size.length>120||!Number.isSafeInteger(p.quantity)||p.quantity<1||!Number.isSafeInteger(p.amount)||p.amount<0)return null;total+=p.amount;count+=p.quantity;if(!Number.isSafeInteger(total)||!Number.isSafeInteger(count))return null;lines.push({name:p.name,size:p.size,quantity:p.quantity,amount:p.amount})}
 return total===snapshot.total&&count===snapshot.count?{lines,total,count}:null;
}
let customerLink=null,customerControlRefresh=null,customerEnd='idle';
export function customerDisplayPhase(){return customerLink?(customerLink.ready?'connected':'waiting'):customerEnd}
export function reconcileCustomerDisplay(){if(customerLink&&!customerLink.opts.allowed())closeCustomerDisplay()}
export function closeCustomerDisplay(reason='closed'){
 const link=customerLink;customerLink=null;if(!link)return;
 customerEnd=reason==='timeout'?'timeout':'closed';clearInterval(link.timer);
 try{link.channel.postMessage({kind:'closed'})}catch{}
 try{link.channel.close()}catch{}
 customerControlRefresh?.();
}
export function openCustomerDisplay(opts,win=globalThis.window){
 if(!opts.allowed()||!win?.BroadcastChannel||!win.crypto?.getRandomValues)return false;
 closeCustomerDisplay();customerEnd='idle';
 let channel,nonce;
 try{nonce=Array.from(win.crypto.getRandomValues(new Uint8Array(16)),x=>x.toString(16).padStart(2,'0')).join('');channel=new win.BroadcastChannel('jhb-customer:'+nonce)}catch{return false}
 const link={channel,opts,timer:null,lastReady:Date.now(),ready:false};customerLink=link;
 const send=()=>{if(customerLink!==link)return;if(!opts.allowed()){closeCustomerDisplay();return}if(Date.now()-link.lastReady>20000){closeCustomerDisplay('timeout');return}if(!link.ready)return;const data=displayPayload(customerSnapshot(opts.getCart(),opts.getProducts()));try{channel.postMessage({kind:'cart',data})}catch{closeCustomerDisplay()}};
 channel.onmessage=e=>{if(customerLink!==link)return;if(e.data?.kind==='ready'){link.lastReady=Date.now();const first=!link.ready;link.ready=true;send();if(first)customerControlRefresh?.()}else if(e.data?.kind==='closed')closeCustomerDisplay()};
 try{win.open('/customer-display.html#'+nonce,'_blank','noopener,noreferrer')}catch{closeCustomerDisplay();return false}
 link.timer=setInterval(send,1000);customerControlRefresh?.();return true;
}
if(typeof window!=='undefined')window.addEventListener('pagehide',()=>closeCustomerDisplay());
