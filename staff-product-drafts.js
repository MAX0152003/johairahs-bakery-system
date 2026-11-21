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
  section.innerHTML='<button type="button" class="staff-draft-toggle" aria-label="Suggest product" title="Suggest product for Owner approval">＋</button><dialog class="staff-draft-dialog" aria-label="Suggest product for Owner approval"><div class="staff-draft-dialog-head"><div><small>STAFF PROPOSAL</small><h3>Suggest a product</h3></div><button type="button" class="staff-draft-close" aria-label="Close product form">✕</button></div><form class="staff-draft-form"><div class="staff-draft-fields"><label>Product name<input name="product_name" required maxlength="180" placeholder="Exact brand and product name"></label><label>Brand<input name="brand" maxlength="80" placeholder="Brand"></label><label>Pack size<input name="pack_size" maxlength="60" placeholder="e.g. 250 g"></label><label>Barcode<input name="barcode" inputmode="numeric" pattern="[0-9]{8,14}" placeholder="Optional"></label><label>Category<input name="category" maxlength="70" placeholder="General"></label><label>Estimated selling price (₱)<input name="estimated_price" required type="number" min="0.01" max="200000" step="0.01" inputmode="decimal"></label><label class="staff-draft-wide">Product photo<input type="file" name="photo" accept="image/png,image/jpeg,image/webp" capture="environment"></label><label class="staff-draft-wide staff-background-choice"><input type="checkbox" id="staffRemoveBackground"/> Remove plain photo background (optional)</label><div class="staff-draft-wide staff-upload-preview" hidden><img alt="Preview of photo before Owner approval"/><div><strong>Original photo</strong><small>Entire product is preserved. Background removal is used only when safe.</small></div></div><div class="staff-draft-wide staff-photo-reader"><button type="button" class="staff-read-label-button">◎ Read product label from photo</button><small>Optional on-device OCR and barcode reading · review suggestions before submitting</small></div><label class="staff-draft-wide">Product details<textarea name="description" maxlength="900" rows="3" placeholder="Description, variant and other details"></textarea></label></div><div class="staff-autofill-bar"><button type="button" class="staff-autofill-button">✦ Find product details & photo</button><small class="staff-autofill-status" role="status" aria-live="polite">Type a name or barcode. Matching fields will fill automatically.</small></div><div class="staff-matched-photo" hidden><img alt="Public reference image for verification" loading="lazy"/><div><strong>Matched public product photo</strong><small class="staff-matched-photo-source"></small><button type="button" class="staff-remove-matched-photo">Remove photo</button></div></div><p>Suggested information must be reviewed. Public prices are references, not approved store prices.</p><button type="submit" class="staff-draft-submit">Send for Owner approval</button></form></dialog>';
  page.insertBefore(section,page.querySelector('.catalog-search-box'));
  const toggle=section.querySelector('.staff-draft-toggle'),form=section.querySelector('form'),dialog=section.querySelector('dialog');
  toggle.onclick=()=>dialog.showModal();
  section.querySelector('.staff-draft-close').onclick=()=>dialog.close();
  dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
  const autoButton=form.querySelector('.staff-autofill-button'),status=form.querySelector('.staff-autofill-status');
  const photoPreview=form.querySelector('.staff-matched-photo'),photoImg=photoPreview.querySelector('img'),photoSource=photoPreview.querySelector('.staff-matched-photo-source');
  const getField=name=>form.elements.namedItem(name);
  const normalize=value=>String(value||'').toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g,' ').trim();
  const pack=value=>{const hit=String(value||'').match(/(\d+(?:\.\d+)?)\s*(kg|g|ml|l|pcs?|pieces)\b/i);if(!hit)return '';let n=Number(hit[1]),unit=hit[2].toLowerCase();if(unit==='kg'){n*=1000;unit='g'}else if(unit==='l'){n*=1000;unit='ml'}else if(unit==='pc'||unit==='pieces')unit='pcs';return n+unit};
  const trustworthyUrl=url=>{try{const x=new URL(url);return x.protocol==='https:'&&/(^|\.)open(food|beauty|products)facts\.org$/i.test(x.hostname)}catch{return false}};
  let requestId=0,timer=null,controller=null,referencePhoto='',referenceSource='',publicIdentity='';
  const showPhoto=(url,source,confidence)=>{
   if(!trustworthyUrl(url))return false;
   referencePhoto=url;photoPreview.hidden=false;photoImg.src=url;photoSource.textContent=(source||'Public source')+' · '+(confidence==='barcode'?'exact barcode':confidence==='name_and_pack_size'?'name + package match':'check packaging')+' · Owner review required';
   return true;
  };
  photoImg.addEventListener('error',()=>{if(photoImg.src===referencePhoto){referencePhoto='';photoPreview.hidden=true;status.textContent='Reference photo could not load. Upload your own product picture.'}});
  photoPreview.querySelector('.staff-remove-matched-photo').onclick=()=>{referencePhoto='';photoPreview.hidden=true;photoImg.removeAttribute('src');status.textContent='Public photo removed. You can upload your own.'};
  const chooseMatch=(items,name,barcode,packageSize)=>{
   const wanted=normalize(name),wantPack=pack(packageSize||name);
   const scores=[];
   for(const item of items){
    const itemName=normalize(item.product_name),itemPack=pack(item.quantity||item.product_name);
    const barcodeMatch=Boolean(barcode&&String(item.code||'')===barcode);
    if(barcode&&item.code&&!barcodeMatch)continue;
    if(wantPack&&!barcodeMatch&&(!itemPack||wantPack!==itemPack))continue;
    const terms=wanted.split(' ').filter(t=>t.length>2),other=new Set(itemName.split(' '));
    const ratio=terms.length?terms.filter(t=>other.has(t)).length/terms.length:0;
    const nameMatch=wanted.length>=5&&(wanted===itemName||(ratio>=.86&&terms.length>=2));
    if(!barcodeMatch&&!nameMatch)continue;
    scores.push({item,score:(barcodeMatch?100:0)+(nameMatch?40:0)+(wantPack&&itemPack&&wantPack===itemPack?25:0)+(item.public_price?.price?5:0)});
   }
   return scores.sort((a,b)=>b.score-a.score)[0]||null;
  };
  const fillFromPublic=async()=>{
   const name=String(getField('product_name').value||'').trim(),barcode=String(getField('barcode').value||'').trim(),existingPack=String(getField('pack_size').value||'').trim();
   if(name.length<4&&!/^\d{8,14}$/.test(barcode))return;
   controller?.abort();controller=new AbortController();
   const id=++requestId;autoButton.disabled=true;status.textContent='Matching name, barcode, pack size and available public photos…';
   const signal=AbortSignal.any([controller.signal,AbortSignal.timeout(12000)]);
   try{
    const lookup=/^\d{8,14}$/.test(barcode)?barcode:name;
    const response=await fetch('/api/public-search?q='+encodeURIComponent(lookup),{signal,headers:{Accept:'application/json'}});
    if(!response.ok)throw Error('Public data source is unavailable');
    const data=await response.json();
    if(id!==requestId||!dialog.open)return;
    const scored=chooseMatch(Array.isArray(data.products)?data.products:[],name,barcode,existingPack);
    if(!scored){status.textContent='No sufficiently reliable public match. Enter details manually or scan the barcode.';return}
    const item=scored.item,barcodeMatch=Boolean(barcode&&item.code===barcode);
    const values={product_name:item.product_name,brand:item.brands,pack_size:item.quantity,barcode:item.code,description:item.description};
    let updated=0;
    for(const [fieldName,value] of Object.entries(values)){
     const field=getField(fieldName);if(!field||String(field.value||'').trim()||!String(value||'').trim())continue;
     field.value=String(value).slice(0,field.maxLength>0?field.maxLength:180);updated++;
    }
    const price=Number(item.public_price?.price);
    if(!getField('estimated_price').value&&Number.isFinite(price)&&price>0&&price<=200000){
     getField('estimated_price').value=price.toFixed(2);updated++;
    }
    const category=getField('category');
    if(category&&(!category.value.trim()||category.value.trim()==='General')){
     try{
      const {suggestCategory}=await import('./catalog-tools.js');
      const suggestion=suggestCategory({product_name:item.product_name,brand:item.brands},[]);
      if(suggestion.confidence==='keyword'){category.value=suggestion.category;updated++}
     }catch{}
    }
    referenceSource=trustworthyUrl(item.source_url)?item.source_url:'';
    publicIdentity=String(item.code||'');
    let photo=String(item.image_url||item.image_front_small_url||''),origin=item.source||'Public catalog',confidence=barcodeMatch?'barcode':'name_and_pack_size';
    if(!trustworthyUrl(photo)){
     try{
      const params=new URLSearchParams({name:item.product_name||name,pack:item.quantity||existingPack,barcode:barcodeMatch?barcode:''});
      const found=await fetch('/api/public-image?'+params,{signal,headers:{Accept:'application/json'}});
      if(found.ok){const result=await found.json();if(trustworthyUrl(result.image_url)){photo=result.image_url;origin=result.image_source;confidence=result.match_confidence}}
     }catch{}
    }
    if(id!==requestId||!dialog.open)return;
    if(photo&&!getField('photo').files?.length&&!referencePhoto)showPhoto(photo,origin,confidence);
    const notes=['Matched '+(barcodeMatch?'by barcode':'by product name and pack'),updated?updated+' fields completed':'existing entries preserved'];
    notes.push(Number.isFinite(price)&&price>0?'public price found (not approved)':'no reliable online price — enter your estimate');
    if(!photo)notes.push('no matched photo — upload your own');
    status.textContent=notes.join(' · ')+'. Check every field.';
   }catch(err){if(id===requestId&&err.name!=='AbortError')status.textContent='Public data unavailable. Your form stays editable; add details manually.'}
   finally{if(id===requestId)autoButton.disabled=false}
  };
  autoButton.onclick=()=>fillFromPublic();
  for(const input of [getField('product_name'),getField('barcode'),getField('pack_size')]){
   input.addEventListener('input',()=>{clearTimeout(timer);timer=setTimeout(fillFromPublic,1050)});
  }
  dialog.addEventListener('close',()=>{controller?.abort();clearTimeout(timer);requestId++});
  const uploaded=getField('photo'),labelButton=form.querySelector('.staff-read-label-button');
  const uploadPreview=form.querySelector('.staff-upload-preview'),uploadImage=uploadPreview.querySelector('img');
  const uploadTitle=uploadPreview.querySelector('strong'),uploadHelp=uploadPreview.querySelector('small');
  const backgroundChoice=form.querySelector('#staffRemoveBackground');
  let uploadPreviewUrl='',previewGeneration=0;
  const clearUploadPreview=()=>{
   if(uploadPreviewUrl)URL.revokeObjectURL(uploadPreviewUrl);
   uploadPreviewUrl='';uploadPreview.hidden=true;
   uploadImage.removeAttribute('src');
  };
  const updateUploadPreview=async()=>{
   const file=uploaded.files?.[0],generation=++previewGeneration;
   clearUploadPreview();
   if(!file||!file.type.startsWith('image/'))return;
   try{
    let previewBlob=file,wasRemoved=false,reason='original';
    if(backgroundChoice.checked){
     uploadTitle.textContent='Checking background…';
     const {prepareProductPhoto}=await import('./product-tools.js');
     const result=await prepareProductPhoto(file,{removeBackground:true,maxDimension:950});
     previewBlob=result.blob;wasRemoved=result.transparent;reason=result.reason||'original';
    }
    if(generation!==previewGeneration||!dialog.open)return;
    uploadPreviewUrl=URL.createObjectURL(previewBlob);
    uploadImage.src=uploadPreviewUrl;uploadPreview.hidden=false;
    uploadTitle.textContent=wasRemoved?'Background removed':'Full original product photo';
    uploadHelp.textContent=wasRemoved?'Preview only · Owner will review the submitted photo.':
      backgroundChoice.checked?'Removal was not reliable ('+reason+'). Original image preserved.':'No crop or AI editing is applied unless you choose background removal.';
   }catch{
    if(generation!==previewGeneration)return;
    uploadPreviewUrl=URL.createObjectURL(file);uploadImage.src=uploadPreviewUrl;uploadPreview.hidden=false;
    uploadTitle.textContent='Original photo retained';
    uploadHelp.textContent='Background processing unavailable. Your photo is safe.';
   }
  };
  backgroundChoice.addEventListener('change',()=>void updateUploadPreview());
  dialog.addEventListener('close',()=>{previewGeneration++;clearUploadPreview()});

  let labelReading=false;
  const scanLabel=async()=>{
   const image=uploaded.files?.[0];
   if(!image){status.textContent='Take or upload a product-label photo first.';return}
   if(!['image/jpeg','image/png','image/webp'].includes(image.type)||image.size>5*1024*1024){status.textContent='Use a JPEG, PNG or WebP photo under 5 MB.';return}
   if(labelReading)return;
   labelReading=true;labelButton.disabled=true;status.textContent='Reading barcode and package label on your device…';
   let worker=null,readCode='';
   try{
    const {validGtin}=await import('./product-tools.js');
    if('BarcodeDetector' in window&&typeof createImageBitmap==='function'){
     let bitmap;
     try{
      const supported=await BarcodeDetector.getSupportedFormats?.()||[];
      const formats=['ean_13','ean_8','upc_a','upc_e'].filter(f=>supported.includes(f));
      if(formats.length){
       bitmap=await createImageBitmap(image);
       const detector=new BarcodeDetector({formats});
       const hits=await detector.detect(bitmap);
       readCode=hits.map(hit=>String(hit.rawValue||'').replace(/\s/g,'')).find(validGtin)||'';
      }
     }catch{}finally{bitmap?.close?.()}
    }
    if(readCode&&!getField('barcode').value) getField('barcode').value=readCode;
    if(!getField('product_name').value.trim()){
     status.textContent='Reading packaging text locally…';
     const {createWorker}=await import('https://esm.sh/tesseract.js@6.0.1');
     worker=await createWorker('eng');
     const scan=await worker.recognize(image);
     const text=String(scan?.data?.text||'');
     if(!readCode){
      readCode=(text.match(/\b\d{8,14}\b/g)||[]).find(validGtin)||'';
      if(readCode&&!getField('barcode').value)getField('barcode').value=readCode;
     }
     const candidates=text.split(/\r?\n/).map(x=>x.trim()).filter(x=>x.length>=4&&x.length<=80&&/[a-z]{3}/i.test(x)&&!/(nutrition|ingredients|calories|serving|manufactured|expiration|lot number|barcode|net weight|contact|www\.|https?:)/i.test(x));
     if(candidates.length){
      const best=candidates.sort((a,b)=>Number(/^[a-z][a-z\s\-]+$/i.test(b))-Number(/^[a-z][a-z\s\-]+$/i.test(a))||a.length-b.length)[0];
      getField('product_name').value=best.slice(0,80);
     }
    }
    const got=getField('barcode').value||getField('product_name').value;
    if(got){status.textContent='Label text suggested. Matching with public products for verification…';await fillFromPublic()}
    else status.textContent='Could not confidently read this label. Type the product name or barcode instead.';
   }catch{status.textContent='Photo analysis unavailable. You can type product details manually.'}
   finally{try{await worker?.terminate()}catch{}labelReading=false;labelButton.disabled=false}
  };
  labelButton.onclick=scanLabel;
  uploaded.addEventListener('change',()=>{
   void updateUploadPreview();
   photoPreview.hidden=Boolean(uploaded.files?.length)||!referencePhoto;
   if(uploaded.files?.length){
    status.textContent='Your uploaded photo will take priority over any public image.';
    if(!getField('product_name').value.trim()&&!getField('barcode').value.trim())void scanLabel();
   }
  });
  form.onsubmit=async e=>{
   e.preventDefault();if(busy)return;const p=await account();if(p?.role!=='staff')return notify('Staff sign-in required.');
   const fd=new FormData(form),name=String(fd.get('product_name')||'').trim(),price=Number(fd.get('estimated_price'));
   if(name.length<2||!Number.isFinite(price)||price<=0||price>200000)return notify('Enter product name and valid estimate.');
   const suppliedBarcode=String(fd.get('barcode')||'').trim();if(suppliedBarcode){const {validGtin}=await import('./product-tools.js');if(!validGtin(suppliedBarcode))return notify('Enter a valid EAN/UPC barcode or leave it blank.');}
   busy=true;const button=form.querySelector('[type=submit]');button.disabled=true;button.textContent='Submitting…';
   try{
    let photoUrl='';const file=fd.get('photo');
    if(file instanceof File&&file.size){
     if(file.size>5*1024*1024||!['image/jpeg','image/png','image/webp'].includes(file.type))throw Error('Use a JPG, PNG or WebP photo under 5 MB.');
     let prepared=file,ext={'image/jpeg':'jpg','image/png':'png','image/webp':'webp'}[file.type],type=file.type;
     if(backgroundChoice.checked)try{const {prepareProductPhoto}=await import('./product-tools.js');const result=await prepareProductPhoto(file,{removeBackground:true,maxDimension:1200});if(result?.blob){prepared=result.blob;ext='png';type='image/png'}}catch{ /* Preserve original photo if segmentation or processing fails. */ }
     const path=p.id+'/'+crypto.randomUUID()+'.'+ext;
     const {error:uploadError}=await db.storage.from('product-review-photos').upload(path,prepared,{upsert:false,contentType:type});
     if(uploadError)throw uploadError;
     photoUrl=db.storage.from('product-review-photos').getPublicUrl(path).data.publicUrl;
    }
    const record={submitted_by:p.id,product_name:name,brand:String(fd.get('brand')||'').trim(),pack_size:String(fd.get('pack_size')||'').trim(),barcode:String(fd.get('barcode')||'').trim(),category:String(fd.get('category')||'General').trim()||'General',description:String(fd.get('description')||'').trim(),image_url:photoUrl||referencePhoto,draft_photo_url:photoUrl,source_url:photoUrl?'':referenceSource,estimated_price:price,status:'pending'};
    const {error}=await db.from('staff_price_estimates').insert(record);if(error)throw error;
    notify('Product draft submitted. Owner approval is required.');form.reset();referencePhoto='';referenceSource='';photoPreview.hidden=true;photoImg.removeAttribute('src');clearUploadPreview();dialog.close();
   }catch(error){notify('Submission failed: '+error.message)}
   finally{busy=false;button.disabled=false;button.textContent='Send for Owner approval'}
  };
 }
 let pending=false;new MutationObserver(()=>{if(pending)return;pending=true;setTimeout(()=>{pending=false;mount()},350)}).observe(document.querySelector('#app')||document.body,{subtree:true,childList:true});mount();
})();
