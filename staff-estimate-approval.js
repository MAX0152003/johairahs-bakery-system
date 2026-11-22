/* V49 · Restored compact Owner review of explicitly submitted Staff estimates.
   Preview / Apply never submits. Compare duplicates only when relevant.
   All approvals require Owner confirmation and the existing Owner-only RPC.
*/
(async()=>{
 const cfg=window.JOHAIRAH_CONFIG||{};
 if(!cfg.url||!cfg.publishableKey)return;
 const {createClient}=await import('https://esm.sh/@supabase/supabase-js@2.95.0');
 const db=createClient(cfg.url,cfg.publishableKey,{auth:{persistSession:true,autoRefreshToken:false,detectSessionInUrl:false}});
 const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const money=v=>'₱'+Number(v).toLocaleString('en-PH',{minimumFractionDigits:2,maximumFractionDigits:2});
 const secureURL=value=>{try{const u=new URL(String(value||''));return u.protocol==='https:'&&!u.username&&!u.password&&!u.port?u.href:''}catch{return ''}};
 const normalize=v=>String(v??'').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]/g,'');
 const barcode=v=>/^(?:\d{8}|\d{12,14})$/.test(String(v||''))?String(v):'';
 function sameProduct(a,b){
  const x=barcode(a.barcode),y=barcode(b.barcode);
  if(Boolean(x)!==Boolean(y))return false;
  if(x&&y)return x===y;
  return Boolean(normalize(a.pack_size))&&normalize(a.pack_size)===normalize(b.pack_size)&&
   normalize(a.product_name)===normalize(b.product_name)&&normalize(a.brand)===normalize(b.brand);
 }
 const evidence=item=>Number(Boolean(barcode(item.barcode)))*4+
  Number(Boolean(secureURL(item.source_url)))*3+
  Number(Boolean(secureURL(item.draft_photo_url)||secureURL(item.image_url)))*2+
  Number(Boolean(item.pack_size))*2+
  Number(Boolean(item.brand))+Number(Boolean(item.description));
 function groupEstimates(items){
  const pending=items.filter(x=>x.status==='pending').sort((a,b)=>String(b.created_at).localeCompare(String(a.created_at)));
  const groups=[],used=new Set();
  for(const x of pending){
   if(used.has(x.id))continue;
   const group=[x];used.add(x.id);
   for(const y of pending){
    if(used.has(y.id)||!group.every(z=>sameProduct(z,y)))continue;
    group.push(y);used.add(y.id);
   }
   group.sort((a,b)=>evidence(b)-evidence(a)||String(b.created_at).localeCompare(String(a.created_at)));
   groups.push(group);
  }
  return groups;
 }
 const feedback=message=>{
  const target=document.querySelector('#toast');
  if(target){target.textContent=message;target.classList.add('show');setTimeout(()=>target.classList.remove('show'),4000)}
  else alert(message);
 };
 let busy=false,mountPending=false,ownerId='';
 async function activeOwner(){
  const {data:{user},error}=await db.auth.getUser();
  if(error||!user)return false;
  const {data}=await db.from('profiles').select('role,active').eq('user_id',user.id).maybeSingle();
  ownerId=user.id;
  return data?.role==='owner'&&data?.active===true;
 }
 function itemMarkup(item,compact=false){
  const photo=secureURL(item.draft_photo_url)||secureURL(item.image_url);
  const origin=secureURL(item.source_url);
  const unit=String(item.pack_size||'').trim();
  return '<div class="staff-estimate-summary">'+
   (photo?'<img class="staff-estimate-thumb" width="56" height="56" src="'+esc(photo)+'" alt="'+esc(item.product_name)+'" loading="lazy" referrerpolicy="no-referrer"/>':
    '<span class="staff-estimate-thumb staff-estimate-no-photo" aria-label="No product photo">▧</span>')+
   '<div class="staff-estimate-desc"><strong>'+esc(item.product_name)+'</strong>'+
    '<small>'+esc([item.brand,unit].filter(Boolean).join(' · ')||'Size unconfirmed')+'</small>'+
    (compact?'':'<small>'+(item.barcode?'Barcode '+esc(item.barcode):'Barcode not provided')+
      (origin?' · <a href="'+esc(origin)+'" target="_blank" rel="noopener noreferrer">Source ↗</a>':'')+'</small>')+'</div>'+
   '<strong class="staff-estimate-amount">'+money(item.estimated_price)+'</strong></div>';
 }
 function viewGroup(items,index){
  const best=items[0],card=document.createElement('article');
  card.className='staff-estimate-item staff-estimate-old-view';
  const comparison=items.length>1;
  card.innerHTML=itemMarkup(best)+(comparison?
   '<details class="staff-estimate-compare"><summary>Compare '+items.length+' Staff estimates</summary>'+
   '<div class="staff-estimate-choices" role="radiogroup" aria-label="Choose a Staff estimate">'+
   items.map((x,i)=>'<label class="staff-estimate-choice"><input type="radio" name="staff-estimate-'+index+'" value="'+esc(x.id)+'" '+(i===0?'checked':'')+'/>'+
    '<span>'+money(x.estimated_price)+' · '+esc(x.product_name)+(x.barcode?' · '+esc(x.barcode):'')+'</span>'+
    (i===0?'<small>Best source details</small>':'')+'</label>').join('')+'</div></details>':'')+
   '<div class="staff-estimate-actions">'+
   '<button type="button" class="staff-estimate-confirm">Approve & add to catalog</button>'+
   '<button type="button" class="staff-estimate-decline">Reject</button></div>';
  const selected=()=>items.find(x=>x.id===card.querySelector('input[type=radio]:checked')?.value)||items[0];
  const approve=card.querySelector('.staff-estimate-confirm'),decline=card.querySelector('.staff-estimate-decline');
  approve.onclick=()=>void review(selected(),true,approve,decline);
  decline.onclick=()=>void review(selected(),false,approve,decline);
  return card;
 }
 async function loadQueue(){
  const container=document.querySelector('#staffEstimateItems');if(!container)return;
  const {data,error}=await db.from('staff_price_estimates').select('*')
   .eq('status','pending').eq('submission_action','explicit_staff_estimate').order('created_at',{ascending:false}).limit(250);
  if(!container.isConnected)return;
  if(error){container.textContent='Estimates unavailable: '+error.message;return}
  const groups=groupEstimates(data||[]);
  const count=document.querySelector('#staffEstimateCount');
  if(count)count.textContent=groups.length+' pending product'+(groups.length===1?'':'s');
  container.replaceChildren();
  if(!groups.length){
   const p=document.createElement('p');p.className='staff-estimate-empty';p.textContent='No pending Staff estimates.';
   container.append(p);return;
  }
  groups.forEach((group,i)=>container.append(viewGroup(group,i)));
 }
 async function review(item,approve,a,b){
  if(busy||!item)return;
  if(!await activeOwner())return feedback('Owner approval is required.');
  let finalPrice=null;
  if(approve){
   const raw=prompt('Confirm selling price for '+item.product_name+' (₱)',String(item.estimated_price));
   if(raw===null)return;
   finalPrice=Number(raw);
   if(!Number.isFinite(finalPrice)||finalPrice<=0||finalPrice>200000)return feedback('Enter a valid selling price.');
   if(!confirm('Approve this product at '+money(finalPrice)+'? Matching submissions will be closed.'))return;
  }else if(!confirm('Reject this selected Staff estimate?'))return;
  busy=true;a.disabled=b.disabled=true;
  try{
   const {data,error}=approve?
    await db.rpc('review_staff_estimate_group',{p_id:item.id,p_price:finalPrice}):
    await db.rpc('review_staff_price_estimate',{p_id:item.id,p_approve:false,p_price:null});
   if(error)throw error;
   feedback(approve?'Product approved'+(data?.duplicates_closed?' · duplicates closed':'')+'.':'Estimate rejected.');
   await loadQueue();
   window.dispatchEvent(new CustomEvent('jhb:staff-estimates-reviewed'));
  }catch(error){feedback('Review failed: '+error.message)}
  finally{busy=false;a.disabled=b.disabled=false}
 }
 async function mount(){
  const form=document.querySelector('#productform');
  const container=form?.closest('dialog.owner-product-dialog')?.parentElement||form?.parentElement;
  if(!container||container.matches('dialog')||document.querySelector('#staffEstimateQueue'))return;
  if(!await activeOwner()||!form.isConnected||!container.isConnected||document.querySelector('#staffEstimateQueue'))return;
  const panel=document.createElement('section');
  panel.id='staffEstimateQueue';
  panel.className='staff-estimate-queue staff-estimate-restored';
  panel.innerHTML='<div class="staff-estimate-heading"><h3>Staff price estimates</h3>'+
   '<button type="button" id="refreshStaffEstimates">Refresh</button></div>'+
   '<small id="staffEstimateCount">Loading…</small><div id="staffEstimateItems" aria-live="polite">Loading estimates…</div>';
  container.insertBefore(panel,container.firstChild);
  panel.querySelector('#refreshStaffEstimates').onclick=()=>void loadQueue();
  await loadQueue();
 }
 const root=document.querySelector('#app')||document.body;
 new MutationObserver(mutations=>{
  if(mountPending||!mutations.some(m=>[...m.addedNodes].some(n=>n.nodeType===1&&(n.id==='productform'||n.querySelector?.('#productform')))))return;
  mountPending=true;
  setTimeout(()=>{mountPending=false;void mount()},180);
 }).observe(root,{childList:true,subtree:true});
 void mount();
})();
