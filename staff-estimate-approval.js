/* V47: Owner review of explicitly submitted Staff estimates only.
 * Previewing a reference or clicking Apply never creates a database record.
 * Choose the best documented exact-product candidate; never auto-select price.
 */
(async()=>{
 const cfg=window.JOHAIRAH_CONFIG||{};if(!cfg.url||!cfg.publishableKey)return;
 const {createClient}=await import('https://esm.sh/@supabase/supabase-js@2.95.0');
 const db=createClient(cfg.url,cfg.publishableKey,{auth:{persistSession:true,autoRefreshToken:false,detectSessionInUrl:false}});
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const peso=v=>'₱'+Number(v).toLocaleString('en-PH',{minimumFractionDigits:2,maximumFractionDigits:2});
 const safeUrl=value=>{try{const u=new URL(String(value||''));return u.protocol==='https:'&&!u.username&&!u.password&&!u.port?u.href:''}catch{return ''}};
 const normalized=s=>String(s||'').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]/g,'');
 const barcode=s=>/^(?:\d{8}|\d{12,14})$/.test(String(s||''))?String(s):'';
 const sameProduct=(a,b)=>{
  const ac=barcode(a.barcode),bc=barcode(b.barcode);
  // A missing barcode cannot safely bridge two different labeled barcodes.
  if(Boolean(ac)!==Boolean(bc))return false;
  if(ac&&bc)return ac===bc;
  const pack=normalized(a.pack_size);
  if(!pack||pack!==normalized(b.pack_size))return false;
  if(!normalized(a.product_name)||normalized(a.product_name)!==normalized(b.product_name))return false;
  return normalized(a.brand)===normalized(b.brand);
 };
 const evidence=item=>{
  // Evidence completeness, not price magnitude, determines the recommended row.
  let score=0;
  if(barcode(item.barcode))score+=4;
  if(safeUrl(item.source_url))score+=3;
  if(safeUrl(item.image_url)||safeUrl(item.draft_photo_url))score+=2;
  if(item.pack_size)score+=2;
  if(item.brand)score+=1;
  if(item.description)score+=1;
  return score;
 };
 const groupsOf=items=>{
  const pending=[...items].filter(i=>i.status==='pending').sort((a,b)=>new Date(b.created_at)-new Date(a.created_at));
  const groups=[],seen=new Set();
  for(const first of pending){
   if(seen.has(first.id))continue;
   const group=[first];seen.add(first.id);
   // Keep matching transitive groups together while avoiding cross-variant merges.
   for(let j=0;j<group.length;j++)for(const item of pending){
    if(seen.has(item.id)||!group.every(existing=>sameProduct(existing,item)))continue;
    group.push(item);seen.add(item.id);
   }
   group.sort((a,b)=>evidence(b)-evidence(a)||new Date(b.created_at)-new Date(a.created_at));
   groups.push(group);
  }
  return groups;
 };
 let busy=false,mountPending=false,lastPanel=null,lastUser=null,lastRole=null;
 const toast=message=>{const node=document.querySelector('#toast');if(node){node.textContent=message;node.classList.add('show');setTimeout(()=>node.classList.remove('show'),4200)}else alert(message)};
 async function activeOwner(){
  const {data:{user},error}=await db.auth.getUser();
  if(error||!user)return null;
  if(lastUser===user.id&&lastRole==='owner')return user;
  const {data}=await db.from('profiles').select('role,active').eq('user_id',user.id).maybeSingle();
  lastUser=user.id;lastRole=data?.active?data.role:null;
  return lastRole==='owner'?user:null;
 }
 function option(item,preferred,groupName){
  const image=safeUrl(item.image_url)||safeUrl(item.draft_photo_url);
  const origin=safeUrl(item.source_url);
  const label=[item.brand,item.pack_size].filter(Boolean).join(' · ');
  const when=item.created_at?new Date(item.created_at).toLocaleDateString('en-PH',{month:'short',day:'numeric'}):'';
  return '<label class="staff-estimate-option'+(preferred?' is-recommended':'')+'">'+
   '<input type="radio" name="'+esc(groupName)+'" value="'+esc(item.id)+'" '+(preferred?'checked':'')+' aria-label="Select '+esc(item.product_name)+' estimated at '+peso(item.estimated_price)+'"/>'+
   (image?'<img class="staff-estimate-photo" src="'+esc(image)+'" alt="'+esc(item.product_name)+' package" loading="lazy" referrerpolicy="no-referrer"/>':'<span class="staff-estimate-photo no-photo" aria-label="No photo">▧</span>')+
   '<span class="staff-estimate-copy"><strong>'+esc(item.product_name)+'</strong><small>'+esc(label||'Package size unconfirmed')+(when?' · '+esc(when):'')+'</small>'+
   (item.barcode?'<small>Barcode: '+esc(item.barcode)+'</small>':'')+
   (origin?'<a target="_blank" rel="noopener noreferrer" href="'+esc(origin)+'">View source ↗</a>':'<small>Source not linked</small>')+'</span>'+
   '<span class="staff-estimate-price"><b>'+peso(item.estimated_price)+'</b>'+(preferred?'<small>Best documented</small>':'')+'</span>'+
  '</label>';
 }
 function groupCard(items,index){
  const candidate=items[0];
  const card=document.createElement('article');
  card.className='staff-estimate-group';
  card.dataset.count=String(items.length);
  const title='<div class="staff-estimate-group-head"><div><strong>'+esc(candidate.product_name)+'</strong>'+
   '<small>'+esc(candidate.pack_size||'Size unconfirmed')+' · '+items.length+' Staff estimate'+(items.length===1?'':'s')+'</small></div>'+
   (items.length>1?'<span class="staff-estimate-group-tag">Compare '+items.length+'</span>':'')+'</div>';
  card.innerHTML=title+'<div class="staff-estimate-options" role="radiogroup" aria-label="Select the verified Staff estimate">'+
   items.map((x,i)=>option(x,i===0,'staffEstimatePick-'+index)).join('')+'</div>'+
   '<div class="staff-estimate-group-footer"><small>Recommended by source details, not lowest price. Owner confirms final price.</small>'+
   '<div class="staff-estimate-group-actions"><button type="button" class="staff-estimate-reject">Reject selected</button>'+
   '<button type="button" class="staff-estimate-approve">Approve selected</button></div></div>';
  const picked=()=>items.find(item=>item.id===card.querySelector('input[type="radio"]:checked')?.value);
  const approve=card.querySelector('.staff-estimate-approve');
  const reject=card.querySelector('.staff-estimate-reject');
  approve.addEventListener('click',()=>void review(picked(),true,approve,reject));
  reject.addEventListener('click',()=>void review(picked(),false,approve,reject));
  return card;
 }
 async function loadQueue(){
  const area=document.querySelector('#staffEstimateItems');if(!area)return;
  const {data,error}=await db.from('staff_price_estimates').select('*').eq('status','pending').eq('submission_action','explicit_staff_estimate').order('created_at',{ascending:false}).limit(250);
  if(!area.isConnected)return;
  if(error){area.textContent='Could not load estimates: '+error.message;return}
  const groups=groupsOf(data||[]);
  const count=document.querySelector('#staffEstimateCount');
  if(count)count.textContent=groups.length+' products · '+(data||[]).length+' submissions';
  area.replaceChildren();
  if(!groups.length){
   const empty=document.createElement('p');empty.className='staff-estimate-empty';
   empty.textContent='No submitted estimates awaiting review.';
   area.append(empty);return;
  }
  for(const [index,group] of groups.entries())area.append(groupCard(group,index));
 }
 async function review(item,approve,a,b){
  if(busy||!item)return;
  const user=await activeOwner();if(!user){toast('Owner approval is required.');return}
  let price=null;
  if(approve){
   const input=prompt('Confirm the Owner selling price (₱) for '+item.product_name,String(item.estimated_price));
   if(input===null)return;
   price=Number(input);
   if(!Number.isFinite(price)||price<=0||price>200000){toast('Enter a valid selling price.');return}
   if(!confirm('Approve this selected product and close matching pending estimates?'))return;
  }else if(!confirm('Reject only this selected Staff estimate?'))return;
  busy=true;a.disabled=b.disabled=true;
  try{
   const {data,error}=approve?
    await db.rpc('review_staff_estimate_group',{p_id:item.id,p_price:price}):
    await db.rpc('review_staff_price_estimate',{p_id:item.id,p_approve:false,p_price:null});
   if(error)throw error;
   const count=Number(data?.duplicates_closed||0);
   toast(approve?'Approved one product'+(count?' · '+count+' matching duplicate'+(count===1?'':'s')+' closed':'')+'.':'Selected estimate rejected.');
   await loadQueue();
   window.dispatchEvent(new CustomEvent('jhb:staff-estimates-reviewed'));
  }catch(error){toast('Could not review estimate: '+error.message)}
  finally{busy=false;a.disabled=b.disabled=false}
 }
 async function mount(){
  const productForm=document.querySelector('#productform');
  const host=productForm?.closest('dialog.owner-product-dialog')?.parentElement||productForm?.parentElement;
  if(!host||host.matches('dialog')||document.querySelector('#staffEstimateQueue'))return;
  if(!await activeOwner())return;
  if(!productForm.isConnected||!host.isConnected||document.querySelector('#staffEstimateQueue'))return;
  const box=document.createElement('section');
  box.id='staffEstimateQueue';box.className='staff-estimate-queue staff-estimate-v47';
  box.innerHTML='<div class="staff-estimate-heading"><div><h3>Staff price estimates</h3><small id="staffEstimateCount">Loading estimates…</small></div>'+
   '<button type="button" id="refreshStaffEstimates">Refresh</button></div>'+
   '<p class="staff-estimate-intro">Only products explicitly submitted by Staff appear here.</p>'+
   '<div id="staffEstimateItems" aria-live="polite">Loading estimates…</div>';
  host.insertBefore(box,host.firstChild);
  box.querySelector('#refreshStaffEstimates').onclick=()=>void loadQueue();
  await loadQueue();
 }
 const observer=new MutationObserver(records=>{
  if(mountPending)return;
  if(!records.some(x=>[...x.addedNodes].some(n=>n.nodeType===1&&(n.id==='productform'||n.querySelector?.('#productform')))))return;
  mountPending=true;
  setTimeout(()=>{mountPending=false;void mount()},180);
 });
 observer.observe(document.querySelector('#app')||document.body,{childList:true,subtree:true});
 void mount();
})();
