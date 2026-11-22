/* V50 · Compact, owner-only Staff estimate approvals. Existing catalog items are
   merged into their approved records, never inserted a second time. */
(async()=>{
 const cfg=window.JOHAIRAH_CONFIG||{};
 if(!cfg.url||!cfg.publishableKey)return;
 const {createClient}=await import('https://esm.sh/@supabase/supabase-js@2.95.0');
 const db=createClient(cfg.url,cfg.publishableKey,{auth:{persistSession:true,autoRefreshToken:false,detectSessionInUrl:false}});
 const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const money=v=>'₱'+Number(v).toLocaleString('en-PH',{minimumFractionDigits:2,maximumFractionDigits:2});
 const https=value=>{try{const u=new URL(String(value||''));return u.protocol==='https:'&&!u.username&&!u.password&&!u.port?u.href:''}catch{return ''}};
 const normalized=v=>String(v??'').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]/g,'');
 const barcode=v=>/^(?:\d{8}|\d{12,14})$/.test(String(v||'').trim())?String(v).trim():'';
 function sameProduct(a,b){
  const x=barcode(a.barcode),y=barcode(b.barcode);
  if(x||y)return Boolean(x&&y&&x===y);
  return Boolean(normalized(a.pack_size))&&normalized(a.pack_size)===normalized(b.pack_size)&&
   normalized(a.product_name)===normalized(b.product_name)&&normalized(a.brand)===normalized(b.brand);
 }
 function existingCatalogProduct(item,catalog){
  const code=barcode(item.barcode);
  if(code)return catalog.find(p=>p.active!==false&&barcode(p.barcode)===code)||null;
  const name=normalized(item.product_name),size=normalized(item.pack_size);
  if(!name||!size)return null;
  return catalog.find(p=>p.active!==false&&normalized(p.name)===name&&normalized(p.pack_size)===size)||null;
 }
 const quality=item=>4*Number(Boolean(barcode(item.barcode)))+
  3*Number(Boolean(https(item.source_url)))+2*Number(Boolean(https(item.draft_photo_url)||https(item.image_url)))+
  2*Number(Boolean(item.pack_size))+Number(Boolean(item.brand));
 function groupEstimates(data){
  const items=data.filter(x=>x.status==='pending').sort((a,b)=>String(b.created_at).localeCompare(String(a.created_at)));
  const groups=[],used=new Set();
  for(const item of items){
   if(used.has(item.id))continue;
   const group=[item];used.add(item.id);
   for(const other of items){
    if(used.has(other.id)||!group.every(x=>sameProduct(x,other)))continue;
    group.push(other);used.add(other.id);
   }
   group.sort((a,b)=>quality(b)-quality(a)||String(b.created_at).localeCompare(String(a.created_at)));
   groups.push(group);
  }
  return groups;
 }
 const notify=message=>{
  const target=document.querySelector('#toast');
  if(target){target.textContent=message;target.classList.add('show');setTimeout(()=>target.classList.remove('show'),3800)}
  else alert(message);
 };
 let busy=false,mountPending=false,lastReconcile=0,queueRefreshTimer=null;
 async function ownerAccess(){
  const {data:{user},error}=await db.auth.getUser();
  if(error||!user)return false;
  const {data}=await db.from('profiles').select('role,active').eq('user_id',user.id).maybeSingle();
  return data?.role==='owner'&&data?.active===true;
 }
 function renderRow(items,index){
  const chosen=items[0],price=Number(chosen.estimated_price),suspicious=price<2;
  const photo=https(chosen.draft_photo_url)||https(chosen.image_url);
  const article=document.createElement('article');
  article.className='staff-estimate-row';
  article.innerHTML=
   '<div class="staff-estimate-line">'+
    (photo?'<img class="staff-estimate-photo" src="'+esc(photo)+'" alt="" width="42" height="44" loading="lazy" referrerpolicy="no-referrer">':
      '<span class="staff-estimate-photo staff-estimate-placeholder" aria-hidden="true">▧</span>')+
    '<div class="staff-estimate-info"><strong title="'+esc(chosen.product_name)+'">'+esc(chosen.product_name)+'</strong>'+
     '<small>'+esc([chosen.brand,chosen.pack_size].filter(Boolean).join(' · ')||'Check product size')+'</small></div>'+
    '<span class="staff-estimate-price'+(suspicious?' price-warning':'')+'" title="'+(suspicious?'Unusually low estimate—confirm price':'Staff suggested price')+'">'+
      money(price)+'</span></div>'+
   (items.length>1?'<details class="staff-estimate-compare"><summary>'+items.length+' estimates · choose one</summary>'+
    '<div class="staff-estimate-options" role="radiogroup" aria-label="Choose Staff estimate">'+
      items.map((item,i)=>'<label><input type="radio" name="staff-estimate-'+index+'" value="'+esc(item.id)+'" '+(i===0?'checked':'')+'>'+
       '<span>'+money(item.estimated_price)+' · '+esc(item.product_name)+'</span></label>').join('')+
    '</div></details>':'')+
   '<div class="staff-estimate-foot">'+
    (https(chosen.source_url)?'<a href="'+esc(https(chosen.source_url))+'" target="_blank" rel="noopener noreferrer" aria-label="View source for '+esc(chosen.product_name)+'">Source ↗</a>':'<span></span>')+
    '<div class="staff-estimate-actions"><button type="button" class="estimate-approve" aria-label="Approve '+esc(chosen.product_name)+'">✓ Approve</button>'+
     '<button type="button" class="estimate-reject" aria-label="Reject '+esc(chosen.product_name)+'">Reject</button></div>'+
   '</div>';
  const picked=()=>items.find(x=>x.id===article.querySelector('input[type=radio]:checked')?.value)||items[0];
  const approve=article.querySelector('.estimate-approve'),reject=article.querySelector('.estimate-reject');
  approve.onclick=()=>void review(picked(),true,approve,reject);
  reject.onclick=()=>void review(picked(),false,approve,reject);
  return article;
 }
 async function loadQueue(){
  const list=document.querySelector('#staffEstimateItems');
  if(!list||!list.isConnected)return;
  const count=document.querySelector('#staffEstimateCount');
  if(count)count.textContent='Checking…';
  let merged=0,reconcileError=null;
  // Reconciliation is database-wide; do not run the RPC on every Owner UI redraw.
  if(Date.now()-lastReconcile>45000){
   lastReconcile=Date.now();
   const resolved=await db.rpc('resolve_existing_staff_estimates');
   if(resolved.error){reconcileError=resolved.error;lastReconcile=0;}
   else merged=Number(resolved.data)||0;
  }
  const [estimates,products]=await Promise.all([
   db.from('staff_price_estimates').select('*').eq('status','pending').eq('submission_action','explicit_staff_estimate').order('created_at',{ascending:false}).limit(250),
   db.from('products').select('id,name,barcode,pack_size,active').eq('active',true)
  ]);
  if(!list.isConnected)return;
  if(estimates.error||products.error){
   list.textContent='Unable to load estimates. Try Refresh.';
   if(count)count.textContent='Connection error';
   return;
  }
  const withoutDuplicates=(estimates.data||[]).filter(x=>!existingCatalogProduct(x,products.data||[]));
  const groups=groupEstimates(withoutDuplicates);
  if(count)count.textContent=groups.length+' awaiting approval';
  list.replaceChildren();
  if(!groups.length){
   const empty=document.createElement('p');empty.className='staff-estimate-empty';
   empty.textContent='All caught up · no new estimates.';
   list.append(empty);
  }else groups.forEach((group,i)=>list.append(renderRow(group,i)));
  const info=document.querySelector('#staffEstimateFeedback');
  if(info)info.textContent=reconcileError?'Duplicate reconciliation unavailable. Existing matches are hidden for safety.':
   merged?merged+' existing catalog match'+(merged===1?'':'es')+' cleared from the queue.':'';
 }
 async function review(item,approve,a,b){
  if(busy||!item)return;
  if(!await ownerAccess())return notify('Active Owner access required.');
  let price=null;
  if(approve){
   const original=Number(item.estimated_price);
   const raw=prompt('Owner-approved selling price for '+item.product_name+' (₱)',original>=2?original.toFixed(2):'');
   if(raw===null)return;
   price=Number(raw.trim());
   if(!raw.trim()||!Number.isFinite(price)||price<=0||price>200000)return notify('Enter a valid selling price.');
   if(!confirm('Approve '+item.product_name+' at '+money(price)+'? Matching Staff estimates will close.'))return;
  }else if(!confirm('Reject this selected Staff estimate?'))return;
  busy=true;a.disabled=b.disabled=true;
  try{
   const result=approve?await db.rpc('review_staff_estimate_group',{p_id:item.id,p_price:price}):
    await db.rpc('review_staff_price_estimate',{p_id:item.id,p_approve:false,p_price:null});
   if(result.error)throw result.error;
   await loadQueue();
   window.dispatchEvent(new CustomEvent('jhb:staff-estimates-reviewed'));
   notify(approve?'Approved · catalog updated.':'Estimate rejected.');
  }catch(error){
   notify('Review failed: '+error.message);
   await loadQueue();
  }finally{busy=false;if(a.isConnected)a.disabled=false;if(b.isConnected)b.disabled=false;}
 }
 window.addEventListener('jhb:estimate-queue-refresh',()=>{
  if(queueRefreshTimer)clearTimeout(queueRefreshTimer);
  queueRefreshTimer=setTimeout(()=>{
   queueRefreshTimer=null;
   if(document.querySelector('#staffEstimateItems'))void loadQueue();
  },550);
 });
 const mountTarget='#productform, [data-staff-estimate-mount]';
 async function mount(){
  const anchor=document.querySelector(mountTarget);
  const parent=anchor?.parentElement;
  if(!anchor||!parent||document.querySelector('#staffEstimateQueue'))return;
  if(!await ownerAccess()||!anchor.isConnected||document.querySelector('#staffEstimateQueue'))return;
  const panel=document.createElement('section');
  panel.id='staffEstimateQueue';panel.className='staff-estimate-v50';
  panel.setAttribute('aria-label','Pending Staff price estimates');
  panel.innerHTML='<div class="staff-estimate-header"><div><h3>Staff estimates</h3>'+
   '<small id="staffEstimateCount">Checking…</small></div>'+
   '<button type="button" id="refreshStaffEstimates" title="Refresh estimates" aria-label="Refresh estimates">'+
    '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">'+
     '<path d="M20 7v5h-5M4 17v-5h5"/><path d="M6 9a7 7 0 0 1 12-2l2 2M4 15l2 2a7 7 0 0 0 12-2"/></svg></button></div>'+
   '<div id="staffEstimateItems" aria-live="polite"><p class="staff-estimate-empty">Loading…</p></div>'+
   '<small id="staffEstimateFeedback" role="status"></small>';
  parent.insertBefore(panel,anchor);
  panel.querySelector('#refreshStaffEstimates').onclick=()=>void loadQueue();
  await loadQueue();
 }
 const root=document.querySelector('#app')||document.body;
 new MutationObserver(mutations=>{
  if(mountPending||!mutations.some(m=>[...m.addedNodes].some(n=>n.nodeType===1&&(n.matches(mountTarget)||n.querySelector(mountTarget)))))return;
  mountPending=true;
  setTimeout(()=>{mountPending=false;void mount()},140);
 }).observe(root,{childList:true,subtree:true});
 void mount();
})();
