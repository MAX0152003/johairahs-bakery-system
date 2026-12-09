/* V59: expandable Owner Staff-estimate review, cautious online price comparison,
   posted supplier receipt evidence, and separately audited Owner corrections. */
(async()=>{
 const cfg=window.JOHAIRAH_CONFIG||{};
 if(!cfg.url||!cfg.publishableKey)return;
 const [{createClient},compare,{approvedCatalogMatch},photoFinder]=await Promise.all([
  import('https://esm.sh/@supabase/supabase-js@2.95.0'),
  import('./staff-estimate-evidence-v59.js'),
  import('./catalog-identity-v65.mjs'),
  import('./product-photo-recovery-v70.mjs')
 ]);
 const db=createClient(cfg.url,cfg.publishableKey,{auth:{persistSession:true,autoRefreshToken:false,detectSessionInUrl:false}});
 const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const money=v=>'₱'+Number(v).toLocaleString('en-PH',{minimumFractionDigits:2,maximumFractionDigits:2});
 const amount=v=>Number.isFinite(Number(v))&&Number(v)>0?money(v):'—';
 const https=value=>{try{const u=new URL(String(value||''));return u.protocol==='https:'&&!u.username&&!u.password&&!u.port?u.href:''}catch{return ''}};
 const normalized=compare.normalized,barcode=v=>/^(?:\d{8}|\d{12,14})$/.test(String(v||'').trim())?String(v).trim():'';
 const trustedStaffPhoto=value=>{
  const src=https(value);
  if(!src)return '';
  try{return /^(images|static)\.open(food|beauty|products|petfood)facts\.org$/i.test(new URL(src).hostname)?'':src}catch{return ''}
 };

 const backend='https://johairahs-bakery-ai-preview.onrender.com';
 const cache=new Map(),receiptCache=new Map();
 const photoQueue=[];let activePhotos=0;
 function queuePhotoTask(work){
  return new Promise(resolve=>{
   photoQueue.push({work,resolve});
   const pump=()=>{
    while(activePhotos<3&&photoQueue.length){
     const job=photoQueue.shift();activePhotos++;
     Promise.resolve().then(job.work).then(job.resolve,()=>job.resolve(null))
      .finally(()=>{activePhotos--;pump()});
    }
   };
   pump();
  });
 }
 const photoObserver=typeof IntersectionObserver!=='undefined'
  ?new IntersectionObserver(entries=>{
    for(const entry of entries)if(entry.isIntersecting){
     photoObserver.unobserve(entry.target);
     entry.target.dispatchEvent(new CustomEvent('jhb:photo-visible'));
    }
   },{rootMargin:'240px'}):null;
 let busy=false,mountPending=false,lastReconcile=0,queueRefreshTimer=null,requestSerial=0;
 const notify=message=>{
  const target=document.querySelector('#toast');
  if(target){target.textContent=message;target.classList.add('show');setTimeout(()=>target.classList.remove('show'),3800)}
  else alert(message);
 };
 function sameProduct(a,b){
  const x=barcode(a.barcode),y=barcode(b.barcode);
  if(x||y)return Boolean(x&&y&&compare.sameBarcode(x,y));
  return Boolean(normalized(a.pack_size))&&normalized(a.pack_size)===normalized(b.pack_size)&&
    normalized(a.product_name)===normalized(b.product_name)&&normalized(a.brand)===normalized(b.brand);
 }
 function existingCatalogProduct(item,catalog){
  return approvedCatalogMatch(item,catalog);
 }
 const quality=item=>4*Number(Boolean(barcode(item.barcode)))+
  3*Number(Boolean(https(item.source_url)))+
  2*Number(Boolean(trustedStaffPhoto(item.draft_photo_url)||trustedStaffPhoto(item.image_url)))+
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
 async function ownerAccess(){
  const {data:{user},error}=await db.auth.getUser();
  if(error||!user)return false;
  const {data}=await db.from('profiles').select('role,active').eq('user_id',user.id).maybeSingle();
  return data?.role==='owner'&&data?.active===true;
 }
 const keyFor=item=>[item.barcode,item.product_name,item.brand,item.pack_size].map(normalized).join('|');
 async function fetchJSON(url,timeout){
  const controller=new AbortController();
  const timer=setTimeout(()=>controller.abort(),timeout);
  try{
   const response=await fetch(url,{headers:{Accept:'application/json'},credentials:'omit',signal:controller.signal});
   if(!response.ok)throw Error('Reference service HTTP '+response.status);
   if(!/json/i.test(response.headers.get('content-type')||''))throw Error('No JSON reference service at this address');
   return await response.json();
  }finally{clearTimeout(timer)}
 }
 async function fetchOnline(item){
  // No autocomplete text, fuzzy name-only result or generic online quote is treated as a price.
  if(!barcode(item.barcode)&&(!compare.packKey(item.pack_size||item.product_name)||
    normalized(item.product_name).length<6))return [];
  const query=(barcode(item.barcode)||[item.brand,item.product_name,item.pack_size].filter(Boolean).join(' ')).slice(0,105);
  const path='/api/public-search?q='+encodeURIComponent(query);
  const urls=location.origin===backend?[path]:[path,backend+path];
  let result;
  for(let i=0;i<urls.length;i++){
   try{result=await fetchJSON(urls[i],location.origin===backend?18000:i===0?8000:19000);break;}catch{}
  }
  if(!result||!Array.isArray(result.products))return [];
  return compare.selectOnlineReferences(item,result.products,3);
 }
 function onlineFor(item){
  const key=keyFor(item),now=Date.now(),existing=cache.get(key);
  if(existing&&now-existing.when<180000)return existing.promise;
  const promise=fetchOnline(item).catch(()=>[]);
  cache.set(key,{when:now,promise});
  if(cache.size>80)cache.delete(cache.keys().next().value);
  return promise;
 }
 async function receiptFor(item,catalog){
  const product=item.catalog_product_id?
   catalog.find(p=>p.id===item.catalog_product_id&&p.active!==false):
   existingCatalogProduct(item,catalog);
  if(!product)return {latest:null,weighted:null,count:0,reason:'No posted receipt linked to this unapproved item.'};
  const old=receiptCache.get(product.id);
  if(old&&Date.now()-old.when<180000)return old.promise;
  const promise=(async()=>{
   const {data:rows,error:lineError}=await db.from('purchase_items')
    .select('purchase_id,quantity,line_cost').eq('product_id',product.id).limit(120);
   if(lineError)throw lineError;
   if(!rows?.length)return {latest:null,weighted:null,count:0};
   const ids=[...new Set(rows.map(row=>row.purchase_id).filter(Boolean))];
   const {data:receipts,error:receiptError}=await db.from('purchases')
    .select('id,status,purchased_on,supplier_id,invoice_no')
    .in('id',ids).eq('status','posted').limit(120);
   if(receiptError)throw receiptError;
   if(!receipts?.length)return {latest:null,weighted:null,count:0};
   const suppliers=[...new Set(receipts.map(x=>x.supplier_id).filter(Boolean))];
   let names={};
   if(suppliers.length){
    const {data:vendors}=await db.from('suppliers').select('id,name').in('id',suppliers).limit(120);
    names=Object.fromEntries((vendors||[]).map(s=>[s.id,s.name]));
   }
   return compare.postedReceiptEvidence(rows,receipts,names);
  })().catch(()=>({latest:null,weighted:null,count:0,reason:'Could not check posted receipts.'}));
  receiptCache.set(product.id,{when:Date.now(),promise});
  if(receiptCache.size>50)receiptCache.delete(receiptCache.keys().next().value);
  return promise;
 }
 const showDiff=(draft,benchmark,shortLabel)=>{
  const value=compare.difference(draft,benchmark);
  if(value===null)return '';
  return '<small class="staff-estimate-difference">'+shortLabel+': '+(value>0?'+':'')+money(value)+'</small>';
 };
 function renderRow(items,index,catalog){
  let selected=items[0],currentOnline=[],currentReceipt=null;
  let turn=0;
  const photo=trustedStaffPhoto(selected.draft_photo_url)||trustedStaffPhoto(selected.image_url)||photoFinder.locallySavedPhoto(selected)?.image_url||'';
  const article=document.createElement('article');
  article.className='staff-estimate-row staff-estimate-v59 package-review860 unbox-room890';
  const details=document.createElement('details');
  details.className='staff-estimate-expand';
  details.dataset.estimateId=selected.id;
  details.innerHTML=
   '<summary class="staff-estimate-line" aria-label="Expand estimate for '+esc(selected.product_name)+'"><span class="package-object890 crate-object891">'+
    (photo?'<img class="staff-estimate-photo" src="'+esc(photo)+'" alt="" width="48" height="48" loading="lazy" referrerpolicy="no-referrer">':
     '<span class="staff-estimate-photo staff-estimate-placeholder" aria-hidden="true">▧</span>')+
    '</span><span class="staff-estimate-info"><strong>'+esc(selected.product_name)+'</strong>'+
      '<small>'+esc([selected.brand,selected.pack_size].filter(Boolean).join(' · ')||'Review package details')+'</small></span>'+
    '<span class="staff-estimate-head-prices"><span><small>Staff estimate</small><b data-staff-head-price>'+money(selected.estimated_price)+'</b></span>'+
      '<span><small>Online price</small><b data-online-head-price>Checking…</b></span></span>'+
    '<span class="staff-estimate-chevron" aria-hidden="true">⌄</span>'+
   '</summary>'+
   '<div class="staff-estimate-expanded">'+
    (items.length>1?'<fieldset class="staff-estimate-alternatives"><legend>'+items.length+' matching Staff estimates · choose one</legend>'+
      items.map((item,i)=>'<label><input type="radio" name="staffEstimateChoice'+index+'" value="'+esc(item.id)+'" '+(i===0?'checked':'')+'>'+
       '<span>'+esc(item.product_name)+' · '+money(item.estimated_price)+'</span></label>').join('')+'</fieldset>':'')+
    '<form class="staff-estimate-edit-form" data-owner-estimate>'+
      '<div class="staff-estimate-fields">'+
       '<label class="wide">Product name<input name="product_name" required maxlength="180" minlength="3" value="'+esc(selected.product_name)+'"></label>'+
       '<label>Brand<input name="brand" maxlength="100" value="'+esc(selected.brand)+'"></label>'+
       '<label>Pack / weight<input name="pack_size" maxlength="50" value="'+esc(selected.pack_size)+'"></label>'+
       '<label>Barcode<input name="barcode" inputmode="numeric" maxlength="14" value="'+esc(selected.barcode)+'"></label>'+
       '<label>Category<input name="category" maxlength="80" value="'+esc(selected.category||'General')+'"></label>'+
       '<details class="j27-extra-fields"><summary>Additional details</summary><label class="wide">Description<textarea name="description" maxlength="400" rows="2">'+esc(selected.description)+'</textarea></label>'+
       '<label class="wide">Product image URL (optional)<input name="image_url" type="url" maxlength="700" value="'+esc(trustedStaffPhoto(selected.image_url)||trustedStaffPhoto(selected.draft_photo_url))+'" placeholder="https://..."></label></details>'+
      '</div>'+
      '<div class="staff-estimate-price-grid">'+
       '<div class="staff-estimate-staff-price"><small>Staff suggested selling price</small><strong data-staff-original>'+money(selected.estimated_price)+'</strong></div>'+
       '<label class="staff-estimate-owner-price">Owner selling price (₱)<input name="owner_price" type="number" step="0.01" min="0.01" max="200000" inputmode="decimal" required value="'+esc(selected.owner_draft_price??selected.estimated_price)+'"></label>'+
      '</div>'+
      '<div class="staff-estimate-price-reference">'+
       '<div><small>Online reference · same product</small><b data-price-online>Checking…</b><span data-delta-online></span></div>'+
       '<div><small>Supplier receipt · cost per unit</small><b data-price-receipt>Checking…</b><span data-delta-receipt></span></div>'+
      '</div>'+
      '<div class="staff-estimate-reference-list" data-source-list aria-live="polite">Online prices are independent references, not approved selling prices.</div>'+
      '<div class="staff-estimate-receipt-info" data-receipt-info></div>'+
      '<label class="staff-estimate-note">Owner note (optional)<textarea name="note" maxlength="300" rows="2">'+esc(selected.owner_note||'')+'</textarea></label>'+
      '<small class="staff-estimate-help">Online prices are retail references; receipts show verified supplier cost. Compare exact packaging. No values are changed automatically.</small>'+
      '<div class="staff-estimate-foot">'+
       '<span class="staff-estimate-editor-status" data-owner-save-status role="status"></span>'+
       '<div class="staff-estimate-actions">'+
        '<button type="submit" class="estimate-save">Save edits</button>'+
        '<button type="button" class="estimate-approve">Approve at owner price</button>'+
        '<button type="button" class="estimate-reject">Reject</button>'+
       '</div></div>'+
    '</form></div>';
  article.append(details);
  const googleLink=document.createElement('a');
  googleLink.className='staff-estimate-google-photo';googleLink.target='_blank';
  googleLink.rel='noopener noreferrer';googleLink.textContent='Verify picture in Google Images';
  googleLink.href=photoFinder.googleImageVerificationUrl(selected);
  details.querySelector('.staff-estimate-fields')?.append(googleLink);
  let requestedPhoto='';
  function updatePhotoFallback(item){
   const field=details.querySelector('[name="image_url"]');
   const google=details.querySelector('.staff-estimate-google-photo');
   if(google)google.href=photoFinder.googleImageVerificationUrl(item);
   const signature=[item.id,item.product_name,item.pack_size,item.barcode].join('|');
   if(requestedPhoto===signature)return;
   requestedPhoto=signature;
   void queuePhotoTask(()=>photoFinder.resolveProductPhoto(item)).then(async found=>{
    if(!details.isConnected||selected.id!==item.id||!found?.image_url)return;
    const url=found.image_url;
    const display=details.querySelector('summary .staff-estimate-photo');
    const img=document.createElement('img');
    img.className='staff-estimate-photo';
    img.src=url;img.alt=item.product_name+' · verified product photo';
    img.width=48;img.height=48;img.loading='lazy';img.referrerPolicy='no-referrer';
    img.onerror=()=>{img.replaceWith(document.createTextNode('▧'))};
    if(display)display.replaceWith(img);
    if(field&&!field.value.trim())field.value=url;
    // Save only verified photos into an empty pending estimate, preserving
    // any existing Owner/Staff uploaded image. Failed RLS writes are harmless.
    if(!trustedStaffPhoto(item.draft_photo_url)&&!trustedStaffPhoto(item.image_url)){
     if(found.image_source_url){
      const {data,error}=await db.rpc('set_verified_estimate_photo_v72',{
       p_estimate_id:item.id,p_new_url:url,p_source_url:found.image_source_url
      });
      if(data?.updated)item.image_url=url;
      else if(error)console.info('Estimate photo remains locally cached',error.code);
     }
    }
   }).catch(()=>{});
  }
  const form=details.querySelector('form'),headOnline=details.querySelector('[data-online-head-price]');
  const priceInput=form.elements.namedItem('owner_price');
  const sources=details.querySelector('[data-source-list]');
  const onlineField=details.querySelector('[data-price-online]');
  const receiptField=details.querySelector('[data-price-receipt]');
  const status=details.querySelector('[data-owner-save-status]');
  const staffHead=details.querySelector('[data-staff-head-price]');
  const staffOriginal=details.querySelector('[data-staff-original]');
  const setLoading=value=>{onlineField.textContent=value;headOnline.textContent=value;};
  const recalc=()=>{
   const ownerPrice=Number(priceInput.value);
   details.querySelector('[data-delta-online]').innerHTML=currentOnline[0]?showDiff(ownerPrice,currentOnline[0].price,'Owner − online'):'';
   details.querySelector('[data-delta-receipt]').innerHTML=currentReceipt?.latest?
    showDiff(ownerPrice,currentReceipt.latest.unitCost,'Owner − supplier'):'';
  };
  const paintOnline=prices=>{
   currentOnline=prices||[];
   const first=currentOnline[0];
   onlineField.textContent=first?money(first.price):'Not found';
   headOnline.textContent=first?money(first.price):'—';
   sources.innerHTML=first?
    '<div class="staff-estimate-online-heading">Matched online prices <small>Reference only · PHP</small></div>'+
    '<div class="staff-estimate-online-rows">'+currentOnline.map(ref=>
     '<div class="staff-estimate-online-row"><div><strong>'+esc(ref.source)+'</strong>'+
      '<small>'+esc([ref.quantity,ref.date,ref.kind].filter(Boolean).join(' · '))+'</small></div>'+
      '<b>'+money(ref.price)+'</b>'+
      (https(ref.url)?'<a href="'+esc(https(ref.url))+'" target="_blank" rel="noopener noreferrer">View</a>':'')+'</div>').join('')+'</div>':
    '<p>No verified online price for this exact barcode or package. Check the public search manually if needed.</p>';
   recalc();
  };
  const paintReceipt=receipt=>{
   currentReceipt=receipt;
   const latest=receipt?.latest;
   receiptField.textContent=latest?money(latest.unitCost):'Not available';
   details.querySelector('[data-receipt-info]').textContent=latest?
    'Posted receipt · '+latest.supplier+' · '+latest.date+
      (latest.invoice?' · Invoice '+latest.invoice:'')+
      ' · '+receipt.count+' line(s) · weighted average '+money(receipt.weighted):
     (receipt?.reason||'No exact product with a posted supplier receipt was found.');
   recalc();
  };
  const onlineTask=async()=>{
   const serial=++turn,item=selected;
   setLoading('Checking…');
   const prices=await onlineFor(item);
   if(!details.isConnected||serial!==turn)return;
   paintOnline(prices);
  };
  const receiptTask=async()=>{
   const serial=turn,item=selected;
   receiptField.textContent='Checking…';
   const receipt=await receiptFor(item,catalog);
   if(!details.isConnected||serial!==turn)return;
   paintReceipt(receipt);
  };
  function resetForm(){
   const set=(name,val)=>{form.elements.namedItem(name).value=String(val??'')};
   for(const name of ['product_name','brand','pack_size','barcode','category','description'])
    set(name,selected[name]??'');
   set('image_url',trustedStaffPhoto(selected.image_url)||trustedStaffPhoto(selected.draft_photo_url)||photoFinder.locallySavedPhoto(selected)?.image_url||'');
   requestedPhoto='';updatePhotoFallback(selected);
   set('owner_price',selected.owner_draft_price??selected.estimated_price);
   set('note',selected.owner_note||'');
   staffHead.textContent=money(selected.estimated_price);
   staffOriginal.textContent=money(selected.estimated_price);
   details.querySelector('.staff-estimate-info strong').textContent=selected.product_name;
   details.querySelector('.staff-estimate-info small').textContent=[selected.brand,selected.pack_size].filter(Boolean).join(' · ')||'Review package details';
   details.dataset.estimateId=selected.id;
   currentOnline=[];currentReceipt=null;
   setLoading('Checking…');receiptField.textContent='Checking…';
   sources.textContent='Searching verified public references…';
   details.querySelector('[data-receipt-info]').textContent='';
   recalc();
  }
  const startEvidence=()=>{void onlineTask();if(details.open)void receiptTask()};
  details.addEventListener('toggle',()=>{if(details.open)startEvidence();});
  details.querySelectorAll('[name^="staffEstimateChoice"]').forEach(radio=>{
   radio.onchange=()=>{selected=items.find(it=>it.id===radio.value)||items[0];resetForm();startEvidence()};
  });
  priceInput.addEventListener('input',recalc);
  let pending=false;
  const actions=[form.querySelector('.estimate-save'),form.querySelector('.estimate-approve'),form.querySelector('.estimate-reject')];
  const setBusy=value=>{pending=value;for(const button of actions)button.disabled=value};
  async function persist(){
   const values=new FormData(form),name=String(values.get('product_name')||'').trim();
   const price=Number(values.get('owner_price')),imageUrl=String(values.get('image_url')||'').trim();
   if(!name||name.length<3||!Number.isFinite(price)||price<=0||price>200000)throw Error('Check product name and Owner price.');
   if(imageUrl&&!https(imageUrl))throw Error('Use an HTTPS product image URL.');
   const code=String(values.get('barcode')||'').trim();
   if(code&&!barcode(code))throw Error('Barcode must be a valid EAN/UPC length.');
   if(!await ownerAccess())throw Error('Active Owner access required.');
   const {data,error}=await db.rpc('edit_pending_staff_estimate',{
    p_id:selected.id,
    p_product_name:name,p_brand:String(values.get('brand')||'').trim(),
    p_pack_size:String(values.get('pack_size')||'').trim(),
    p_barcode:code,p_category:String(values.get('category')||'General').trim(),
    p_description:String(values.get('description')||'').trim(),
    p_owner_price:price,p_image_url:imageUrl,
    p_note:String(values.get('note')||'').trim()
   });
   if(error)throw error;
   selected=Object.assign(selected,data||{});
   return price;
  }
  form.onsubmit=async event=>{
   event.preventDefault();if(pending||busy)return;
   setBusy(true);status.textContent='Saving…';
   try{
    await persist();
    status.textContent='Saved · Staff price unchanged';
    notify('Owner corrections saved.');
   }catch(err){status.textContent='Could not save · '+err.message;}
   finally{setBusy(false)}
  };
  const approve=actions[1],reject=actions[2];
  approve.onclick=async()=>{
   if(busy||pending||!form.reportValidity())return;
   const price=Number(priceInput.value);
   if(!Number.isFinite(price)||price<=0||price>200000)return notify('Enter a valid Owner price.');
   if(!confirm('Approve '+form.elements.namedItem('product_name').value.trim()+' at '+money(price)+'? Other matching estimates will close.'))return;
   busy=true;setBusy(true);status.textContent='Saving and approving…';
   try{
    const {possibleExisting,barcodePackConflict}=await import('./catalog-reconcile-v260.mjs');const values=Object.fromEntries(new FormData(form));const draft={...values,name:values.product_name,unit:'piece',selling_price:price};if(barcodePackConflict(draft))throw Error('Verified multipack barcode. Review package count before approval.');const matches=possibleExisting(draft,catalog);if(matches.length&&!existingCatalogProduct(draft,catalog))throw Error('Similar approved product found. Review catalog identity and package size before creating a duplicate.');
    const approvedPrice=await persist();
    const {error}=await db.rpc('review_staff_estimate_group',{p_id:selected.id,p_price:approvedPrice});
    if(error)throw error;
    notify('Approved at '+money(approvedPrice)+' · catalog updated.');
    if(article.isConnected&&article.animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&document.documentElement.dataset.j27Motion!=='off'){const box=article.getBoundingClientRect(),destination=document.getElementById('approvedShelf892')?.getBoundingClientRect(),fly=document.createElement('div');fly.className='package-to-shelf870';fly.setAttribute('aria-hidden','true');fly.style.cssText='left:'+box.left+'px;top:'+box.top+'px;width:'+Math.min(box.width,120)+'px;';const img=article.querySelector('.staff-estimate-photo');if(img?.tagName==='IMG'){const copy=img.cloneNode(false);copy.removeAttribute('id');copy.style.cssText='width:100%;height:100%;object-fit:contain';fly.append(copy)}else fly.textContent='✓';document.body.append(fly);const delta=destination&&destination.width?(destination.left+destination.width/2-box.left-60)+'px '+(destination.top+35-box.top)+'px':'0px -35px';fly.animate([{translate:'0 0',opacity:1},{translate:delta,opacity:0}],{duration:280,fill:'none'}).finished.catch(()=>{}).finally(()=>fly.remove())}
    await loadQueue();
    window.dispatchEvent(new CustomEvent('jhb:staff-estimates-reviewed'));
   }catch(err){status.textContent='Approval failed · '+err.message;notify('Approval failed: '+err.message)}
   finally{busy=false;setBusy(false)}
  };
  reject.onclick=async()=>{
   if(busy||pending)return;
   if(!confirm('Reject '+selected.product_name+'?'))return;
   busy=true;setBusy(true);status.textContent='Rejecting…';
   try{
    if(!await ownerAccess())throw Error('Active Owner access required.');
    const {error}=await db.rpc('review_staff_price_estimate',{p_id:selected.id,p_approve:false,p_price:null});
    if(error)throw error;
    notify('Staff estimate rejected.');
    await loadQueue();
    window.dispatchEvent(new CustomEvent('jhb:staff-estimates-reviewed'));
   }catch(err){status.textContent='Could not reject · '+err.message;}
   finally{busy=false;setBusy(false)}
  };
  // Price evidence is loaded only when the summary becomes visible or opened.
  article._previewOnline=async()=>{
   if(!article.isConnected||details.open)return;
   const serial=++turn;const prices=await onlineFor(selected);
   if(article.isConnected&&!details.open&&turn===serial){
    headOnline.textContent=prices[0]?money(prices[0].price):'—';
   }
  };
  const showPhoto=()=>updatePhotoFallback(selected);
  if(photoObserver){
   article.addEventListener('jhb:photo-visible',showPhoto,{once:true});
   queueMicrotask(()=>{if(article.isConnected)photoObserver.observe(article)});
  }else queueMicrotask(showPhoto);
  return article;
 }
 async function loadQueue(){
  const list=document.querySelector('#staffEstimateItems');
  if(!list||!list.isConnected)return;
  const request=++requestSerial;
  const openId=list.querySelector('details.staff-estimate-expand[open]')?.dataset.estimateId;
  const count=document.querySelector('#staffEstimateCount');
  if(count)count.textContent='Checking…';
  let merged=0,reconcileError=null;
  if(Date.now()-lastReconcile>45000){
   lastReconcile=Date.now();
   let resolved=await db.rpc('reconcile_approved_work_items_v65');
   if(resolved.error?.code==='PGRST202')resolved=await db.rpc('resolve_existing_staff_estimates');
   if(resolved.error){reconcileError=resolved.error;lastReconcile=0;}
   else merged=Number(resolved.data?.merged_estimates??resolved.data)||0;
  }
  const [estimates,products]=await Promise.all([
   db.from('staff_price_estimates').select('*').eq('status','pending')
    .eq('submission_action','explicit_staff_estimate').order('created_at',{ascending:false}).limit(250),
   db.from('products').select('id,name,brand,barcode,pack_size,active').eq('active',true)
  ]);
  if(request!==requestSerial||!list.isConnected)return;
  if(estimates.error||products.error){
   list.textContent='Could not load estimates. Try Refresh.';
   if(count)count.textContent='Connection error';
   return;
  }
  const catalog=products.data||[];
  const groups=groupEstimates((estimates.data||[]).filter(x=>!existingCatalogProduct(x,catalog)));
  if(count)count.textContent=groups.length+' awaiting approval';
  list.replaceChildren();
  if(!groups.length){
   const empty=document.createElement('p');
   empty.className='staff-estimate-empty';
   empty.textContent='All caught up · no new estimates.';
   list.append(empty);
  }else{
   groups.forEach((group,i)=>list.append(renderRow(group,i,catalog)));
   if(openId){
    const reopened=[...list.querySelectorAll('details.staff-estimate-expand')]
     .find(d=>d.dataset.estimateId===openId);
    if(reopened)reopened.open=true;
   }
   // Respect free external-source limits: hydrate only the first visible cards.
   const articles=[...list.querySelectorAll('.staff-estimate-row')];
   if('IntersectionObserver' in window){
    let sampled=0;
    const observer=new IntersectionObserver(entries=>{
     for(const entry of entries){
      if(entry.isIntersecting&&sampled<3){
       sampled++;
       observer.unobserve(entry.target);
       void entry.target._previewOnline();
      }
     }
     if(sampled>=3)observer.disconnect();
    },{rootMargin:'60px'});
    articles.forEach(article=>observer.observe(article));
   }else articles.slice(0,2).forEach(article=>void article._previewOnline());
  }
  const info=document.querySelector('#staffEstimateFeedback');
  if(info)info.textContent=reconcileError?'Duplicate reconciliation unavailable. Existing catalog matches remain hidden.':
   merged?merged+' already approved duplicate'+(merged===1?'':'s')+' cleared from the queue.':'';
 }
 window.addEventListener('jhb:estimate-queue-refresh',()=>{
  clearTimeout(queueRefreshTimer);
  queueRefreshTimer=setTimeout(()=>{
   queueRefreshTimer=null;
   // Editing prices should not be interrupted by a background queue refresh.
   if(document.querySelector('.staff-estimate-expand[open] :focus:is(input,textarea,select)'))return;
   if(document.querySelector('#staffEstimateItems'))void loadQueue();
  },650);
 });
 const mountTarget='#productform, [data-staff-estimate-mount]';
 async function mount(){
  const anchor=document.querySelector(mountTarget),parent=anchor?.parentElement;
  if(!anchor||!parent||document.querySelector('#staffEstimateQueue'))return;
  if(!await ownerAccess()||!anchor.isConnected||document.querySelector('#staffEstimateQueue'))return;
  const panel=document.createElement('section');
  panel.id='staffEstimateQueue';panel.className='staff-estimate-v50 staff-estimate-v59';
  panel.setAttribute('aria-label','Pending Staff price estimates');
  panel.innerHTML='<div class="staff-estimate-header"><div><h3>Staff estimates</h3>'+
   '<small id="staffEstimateCount">Checking…</small></div>'+
   '<button type="button" id="refreshStaffEstimates" title="Refresh estimates" aria-label="Refresh estimates">↻ Refresh</button></div>'+
   '<div id="staffEstimateItems" aria-live="polite"><p class="staff-estimate-empty">Loading…</p></div>'+
   '<small id="staffEstimateFeedback" role="status"></small>';
  parent.insertBefore(panel,anchor);
  panel.querySelector('#refreshStaffEstimates').onclick=()=>void loadQueue();
  await loadQueue();
 }
 const root=document.querySelector('#app')||document.body;
 new MutationObserver(changes=>{
  if(mountPending||!changes.some(m=>[...m.addedNodes].some(n=>
   n.nodeType===1&&(n.matches(mountTarget)||n.querySelector(mountTarget)))))return;
  mountPending=true;setTimeout(()=>{mountPending=false;void mount()},140);
 }).observe(root,{childList:true,subtree:true});
 void mount();
})();
