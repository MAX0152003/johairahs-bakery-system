/* Staff draft product submissions — owner must approve before catalog publication. */
(async()=>{
 const cfg=window.JOHAIRAH_CONFIG||{};if(!cfg.url||!cfg.publishableKey)return;
 const {createClient}=await import('https://esm.sh/@supabase/supabase-js@2.95.0');
 const db=createClient(cfg.url,cfg.publishableKey,{auth:{persistSession:true,autoRefreshToken:false,detectSessionInUrl:false}});
 let mounted=false,busy=false;
 async function account(){const {data:{user}}=await db.auth.getUser();if(!user)return null;const {data}=await db.from('profiles').select('role,active').eq('user_id',user.id).maybeSingle();return data?.active?{id:user.id,role:data.role}:null}
 function notify(msg){const el=document.querySelector('#toast');if(el){el.textContent=msg;el.classList.add('show');setTimeout(()=>el.classList.remove('show'),4200)}else alert(msg)}
 async function mount(){
  const page=document.querySelector('.staff-catalog-page');if(!page||page.querySelector('#staffDraftProduct'))return;
  const user=await account();if(user?.role!=='staff')return;
  const section=document.createElement('section');section.id='staffDraftProduct';section.className='staff-draft-product';
  section.innerHTML='<button type="button" class="staff-draft-toggle" aria-label="Suggest product" title="Suggest product for Owner approval">＋</button><dialog class="staff-draft-dialog" aria-label="Suggest product for Owner approval"><div class="staff-draft-dialog-head"><div><small>STAFF PROPOSAL</small><h3>Suggest a product</h3></div><button type="button" class="staff-draft-close" aria-label="Close product form">✕</button></div><form class="staff-draft-form"><div class="staff-draft-fields"><label>Product name<input name="product_name" required maxlength="180" placeholder="Exact brand and product name"></label><label>Brand<input name="brand" maxlength="80" placeholder="Brand"></label><label>Pack size<input name="pack_size" maxlength="60" placeholder="e.g. 250 g"></label><label>Barcode<input name="barcode" inputmode="numeric" pattern="[0-9]{8,14}" placeholder="Optional"></label><label>Category<input name="category" maxlength="70" placeholder="General"></label><label>Estimated selling price (₱)<input name="estimated_price" required type="number" min="0.01" max="200000" step="0.01" inputmode="decimal"></label><label class="staff-draft-wide">Product photo<input type="file" name="photo" accept="image/png,image/jpeg,image/webp" capture="environment"></label><label class="staff-draft-wide">Product details<textarea name="description" maxlength="900" rows="3" placeholder="Description, variant and other details"></textarea></label></div><p>Submitting does not publish a product or change store prices. The Owner reviews first.</p><button type="submit" class="staff-draft-submit">Send for Owner approval</button></form></dialog>';
  page.insertBefore(section,page.querySelector('.catalog-search-box'));
  const toggle=section.querySelector('.staff-draft-toggle'),form=section.querySelector('form'),dialog=section.querySelector('dialog');
  toggle.onclick=()=>dialog.showModal();
  section.querySelector('.staff-draft-close').onclick=()=>dialog.close();
  dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
  form.onsubmit=async e=>{
   e.preventDefault();if(busy)return;const p=await account();if(p?.role!=='staff')return notify('Staff sign-in required.');
   const fd=new FormData(form),name=String(fd.get('product_name')||'').trim(),price=Number(fd.get('estimated_price'));
   if(name.length<2||!Number.isFinite(price)||price<=0||price>200000)return notify('Enter product name and valid estimate.');
   busy=true;const button=form.querySelector('[type=submit]');button.disabled=true;button.textContent='Submitting…';
   try{
    let photoUrl='';const file=fd.get('photo');
    if(file instanceof File&&file.size){
     if(file.size>5*1024*1024||!['image/jpeg','image/png','image/webp'].includes(file.type))throw Error('Use a JPG, PNG or WebP photo under 5 MB.');
     let prepared=file,ext={'image/jpeg':'jpg','image/png':'png','image/webp':'webp'}[file.type],type=file.type;
     try{const {prepareProductPhoto}=await import('./product-tools.js');const result=await prepareProductPhoto(file,{removeBackground:true,maxDimension:1200});if(result?.blob){prepared=result.blob;ext='png';type='image/png'}}catch{ /* Preserve original photo if segmentation or processing fails. */ }
     const path=p.id+'/'+crypto.randomUUID()+'.'+ext;
     const {error:uploadError}=await db.storage.from('product-review-photos').upload(path,prepared,{upsert:false,contentType:type});
     if(uploadError)throw uploadError;
     photoUrl=db.storage.from('product-review-photos').getPublicUrl(path).data.publicUrl;
    }
    const record={submitted_by:p.id,product_name:name,brand:String(fd.get('brand')||'').trim(),pack_size:String(fd.get('pack_size')||'').trim(),barcode:String(fd.get('barcode')||'').trim(),category:String(fd.get('category')||'General').trim()||'General',description:String(fd.get('description')||'').trim(),image_url:photoUrl,draft_photo_url:photoUrl,estimated_price:price,status:'pending'};
    const {error}=await db.from('staff_price_estimates').insert(record);if(error)throw error;
    notify('Product draft submitted. Owner approval is required.');form.reset();dialog.close();
   }catch(error){notify('Submission failed: '+error.message)}
   finally{busy=false;button.disabled=false;button.textContent='Send for Owner approval'}
  };
 }
 let pending=false;new MutationObserver(()=>{if(pending)return;pending=true;setTimeout(()=>{pending=false;mount()},350)}).observe(document.querySelector('#app')||document.body,{subtree:true,childList:true});mount();
})();
