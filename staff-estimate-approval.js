/* V23: Staff estimate submission and Owner catalog approval queue. */
(async()=>{
 const cfg=window.JOHAIRAH_CONFIG||{};if(!cfg.url||!cfg.publishableKey)return;
 const {createClient}=await import('https://esm.sh/@supabase/supabase-js@2.95.0');
 const db=createClient(cfg.url,cfg.publishableKey,{auth:{persistSession:true,autoRefreshToken:false,detectSessionInUrl:false}});
 const esc=s=>String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 let lastPage='',busy=false;
 const alertUser=s=>{const toast=document.querySelector('#toast');if(toast){toast.textContent=s;toast.classList.add('show');setTimeout(()=>toast.classList.remove('show'),4000)}else alert(s)};
 async function getUser(){const {data:{user}}=await db.auth.getUser();return user}
 async function profile(){const user=await getUser();if(!user)return null;const {data}=await db.from('profiles').select('role,active').eq('user_id',user.id).maybeSingle();return data?.active?{user,role:data.role}:null}
 document.addEventListener('submit',async e=>{
  const form=e.target;if(form?.id!=='estimateReference')return;
  e.preventDefault();e.stopImmediatePropagation();if(busy)return;
  const price=Number(new FormData(form).get('amount'));if(!Number.isFinite(price)||price<=0||price>200000){alertUser('Enter a valid peso estimate.');return}
  const p=await profile();if(!p){alertUser('Please sign in to submit an estimate.');return}
  const panel=form.closest('.price-panel');
  const name=panel?.querySelector('.reference-product h2')?.textContent?.trim();
  if(!name){alertUser('Select a public product reference first.');return}
  const size=panel?.querySelector('.reference-size')?.textContent?.trim()||'';
  const image=panel?.querySelector('.reference-stage img')?.getAttribute('src')||'';
  const source=panel?.querySelector('.price-source')?.getAttribute('href')||'';
  busy=true;
  try{
   const {error}=await db.from('staff_price_estimates').insert({submitted_by:p.user.id,product_name:name.slice(0,180),pack_size:size.slice(0,120),image_url:/^https:\/\//.test(image)?image:'',source_url:/^https:\/\//.test(source)?source:'',estimated_price:price});
   if(error)throw error;alertUser('Estimate submitted to Owner catalog review. It is not yet a selling price.');form.reset();
  }catch(error){alertUser('Could not submit estimate: '+error.message)}finally{busy=false}
 },true);
 async function mountOwnerQueue(){
  const catalog=document.querySelector('#productform')?.parentElement;if(!catalog||document.querySelector('#staffEstimateQueue'))return;
  const p=await profile();if(p?.role!=='owner')return;
  const box=document.createElement('section');box.id='staffEstimateQueue';box.className='staff-estimate-queue';box.innerHTML='<div class="staff-estimate-heading"><h3>Staff price estimates</h3><button type="button" id="refreshStaffEstimates">Refresh</button></div><p>Pending staff suggestions. Only the Owner can approve catalog prices.</p><div id="staffEstimateItems">Loading estimates…</div>';
  catalog.insertBefore(box,catalog.firstChild);
  box.querySelector('#refreshStaffEstimates').onclick=loadQueue;
  await loadQueue();
 }
 async function loadQueue(){
  const area=document.querySelector('#staffEstimateItems');if(!area)return;
  const {data,error}=await db.from('staff_price_estimates').select('*').eq('status','pending').order('created_at',{ascending:false}).limit(60);
  if(error){area.textContent='Could not load estimates: '+error.message;return}
  if(!data?.length){area.textContent='No pending staff estimates.';return}
  area.replaceChildren();
  for(const item of data){
   const row=document.createElement('article');row.className='staff-estimate-item';
   const details=document.createElement('div');details.innerHTML=(item.image_url?'<img class="staff-draft-thumb" src="'+esc(item.image_url)+'" alt="Product photo" loading="lazy"/>':'')+'<strong>'+esc(item.product_name)+'</strong><small>'+esc([item.brand,item.pack_size].filter(Boolean).join(' · ')||'Size unconfirmed')+' · Staff estimate ₱'+Number(item.estimated_price).toFixed(2)+'</small>'+(item.description?'<small>'+esc(item.description)+'</small>':'')+(item.barcode?'<small>Barcode: '+esc(item.barcode)+'</small>':'');
   const actions=document.createElement('div');actions.className='staff-estimate-actions';
   const approve=document.createElement('button');approve.type='button';approve.textContent='Approve & add to catalog';
   const reject=document.createElement('button');reject.type='button';reject.textContent='Reject';reject.className='outline';
   actions.append(approve,reject);row.append(details,actions);area.append(row);
   approve.onclick=()=>review(item,true,approve,reject);
   reject.onclick=()=>review(item,false,approve,reject);
  }
 }
 async function review(item,approve,a,b){
  if(busy)return;const p=await profile();if(p?.role!=='owner')return alertUser('Owner access required.');
  busy=true;a.disabled=b.disabled=true;
  try{
   let productId=null;
   if(approve){
    const priceInput=prompt('Confirm Owner-approved selling price (₱)',String(item.estimated_price));
    if(priceInput===null)return;
    const price=Number(priceInput);if(!Number.isFinite(price)||price<=0||price>200000)throw Error('Invalid selling price.');
    const {data:existing}=await db.from('products').select('id').ilike('name',item.product_name).limit(1);
    if(existing?.length)throw Error('A product with this name exists. Review its price in the catalog before approving a duplicate.');
    const sku='STAFF-'+item.id.slice(0,8).toUpperCase();
    const {data:created,error:createError}=await db.from('products').insert({name:item.product_name,sku,category:item.category||'General',unit:'piece',pack_size:item.pack_size||null,barcode:item.barcode||null,description:item.description||null,selling_price:price,image_url:item.image_url||null}).select('id').single();
    if(createError)throw createError;productId=created.id;
   }
   const {error}=await db.from('staff_price_estimates').update({status:approve?'approved':'rejected',catalog_product_id:productId,reviewed_by:p.user.id,reviewed_at:new Date().toISOString()}).eq('id',item.id).eq('status','pending');
   if(error)throw error;
   alertUser(approve?'Approved and added to catalog. Refresh catalog to see it.':'Estimate rejected.');
   await loadQueue();
  }catch(e){alertUser('Review failed: '+e.message)}
  finally{busy=false;a.disabled=b.disabled=false}
 }
 let checkPending=false;
 const observer=new MutationObserver(()=>{
  if(checkPending)return;checkPending=true;setTimeout(()=>{checkPending=false;if(document.querySelector('#productform')&&!document.querySelector('#staffEstimateQueue'))mountOwnerQueue()},350)
 });
 observer.observe(document.querySelector('#app')||document.body,{childList:true,subtree:true});
 mountOwnerQueue();
})();
