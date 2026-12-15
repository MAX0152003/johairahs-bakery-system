import {prepareWhiteStudioPhoto,compareCatalogCutout,photoBlobAlphaKind} from './catalog-media-v169.mjs?v=59700';
import {processUploadedProductPhoto} from './photo-pipeline-v579.mjs?v=59700';
import {barcodeEquivalent, validGtin} from './product-tools.js';
import {addReferenceEvidence, draftLocalHints, draftMatches, draftQuery, fetchReferenceDetails, proposalValues,
 referencePrice, referencePriceDate, safeReferenceUrl, safeRetailProductImage, searchPublicProducts} from './product-assist.js';
import {photoQuality, readBarcodeFromPhoto, readProductLabel} from './scan-assist.js';
import {approvedCatalogMatch} from './catalog-identity-v65.mjs';
import {barcodePackConflict} from './catalog-reconcile-v260.mjs';

const imageTypes=['image/jpeg','image/png','image/webp'];
const peso=amount=>new Intl.NumberFormat('en-PH',{style:'currency',currency:'PHP'}).format(amount);

export function openProductProposal({db,user,catalog,notify,seed,term,opener,offline=()=>!navigator.onLine,saveOffline,accountCurrent=()=>true}) {
 // The proposal may have been opened from a public-product detail dialog.
 // On successful submission, close BOTH screens so Staff can start the next task.
 const originatingDialog=opener?.closest('dialog');
 let submitted=false;
 const dialog=document.createElement('dialog');
 dialog.className='staff-draft-dialog';
 dialog.setAttribute('aria-labelledby','productProposalTitle');
 dialog.innerHTML=`
  <header class="staff-draft-dialog-head"><div><h3 id="productProposalTitle">Add estimate</h3></div>
   <button type="button" class="staff-draft-close" aria-label="Close product form">✕</button></header>
  <form class="staff-draft-form">
   <div class="staff-draft-fields">
    <label>Product name<input name="product_name" required maxlength="180" placeholder="Enter a product name" autofocus></label>
    <label>Barcode<input name="barcode" inputmode="numeric" maxlength="14" pattern="[0-9]{8,14}" placeholder="Enter the package barcode"></label>
    <label class="staff-draft-wide">Product photo<input type="file" name="photo" accept="image/png,image/jpeg,image/webp"></label>
    <div class="staff-draft-wide staff-upload-preview" hidden><img alt="Uploaded product preview"><div><strong></strong><small></small></div></div>
    <div class="staff-draft-wide staff-photo-quality" role="status" hidden></div>
    <details class="staff-draft-wide staff-scan-guide"><summary>Scan Quality Guide</summary>
      <div class="staff-guide-chips"><span>✓ Good light</span><span>✓ No glare</span><span>✓ Full label</span></div>
      <p>For unclear scans, hold still, improve focus, or upload another photo.</p>
    </details>
    <label class="staff-draft-wide staff-background-choice" hidden><input type="checkbox" id="staffRemoveBackground" checked disabled> Automatic photo cleanup</label>
   </div>
   <div class="staff-autofill-bar">
    <small class="staff-autofill-status" role="status">Enter a name, barcode or photo.</small>
   </div>
   <small class="staff-local-autofill" role="status" hidden></small>
   <div class="staff-product-choices" role="group" aria-label="Choose the product variant" hidden></div>
   <div class="staff-matched-photo" hidden><img alt="Matched public product photo" referrerpolicy="no-referrer">
    <div><strong>Public reference photo</strong><a class="staff-matched-photo-source" target="_blank" rel="noopener noreferrer"></a>
    <button type="button" class="staff-remove-matched-photo">Remove photo</button></div>
   </div>
   <div class="staff-draft-fields">
    <label>Brand<input name="brand" maxlength="80" placeholder="Brand"></label>
    <label>Pack size<input name="pack_size" maxlength="60" placeholder="e.g. 250 g"></label>
    <label>Category<input name="category" maxlength="70" placeholder="General"></label>
    <label>Estimated selling price (₱)<input name="estimated_price" required type="number" min="0.01" max="200000" step="0.01" inputmode="decimal" aria-describedby="proposalPriceSource">
     <small id="proposalPriceSource">From a matched public source · Owner approval required.</small></label>
    <label class="staff-draft-wide">Product details<textarea name="description" maxlength="900" rows="2" placeholder="Description or variant"></textarea></label>
   </div>
   <button type="submit" class="staff-draft-submit">Submit for Owner approval</button>
  </form>`;
 document.body.append(dialog);
 const form=dialog.querySelector('form');
 const field=name=>form.elements.namedItem(name);
 // Owner-provided names are typeahead hints, not verified products or prices.
 const known=typeof window.JohairahBrandDirectory==='function'?window.JohairahBrandDirectory():[];
 if(known.length){
  const brandNames=document.createElement('datalist');
  brandNames.id='staffKnownBrands';
  for(const name of [...new Set(known.map(entry=>entry.brand))].sort((a,b)=>a.localeCompare(b))){
   const option=document.createElement('option');option.value=name;brandNames.append(option);
  }
  dialog.append(brandNames);field('brand').setAttribute('list',brandNames.id);
  const lines=document.createElement('datalist');lines.id='staffKnownProductLines';
  for(const entry of known.filter(x=>x.product_line)){
   const option=document.createElement('option');
   option.value=[entry.brand,entry.product_line].join(' ');
   lines.append(option);
  }
  dialog.append(lines);field('product_name').setAttribute('list',lines.id);
 }
 const status=form.querySelector('.staff-autofill-status');
 const choiceList=form.querySelector('.staff-product-choices'),priceSource=form.querySelector('#proposalPriceSource');
 const localHint=form.querySelector('.staff-local-autofill'),photoQualityNote=form.querySelector('.staff-photo-quality');
 const uploaded=field('photo'),photoPreview=form.querySelector('.staff-matched-photo');
 const photoImg=photoPreview.querySelector('img'),photoSource=photoPreview.querySelector('a');
 const uploadPreview=form.querySelector('.staff-upload-preview'),uploadImage=uploadPreview.querySelector('img');
 const uploadTitle=uploadPreview.querySelector('strong'),uploadHelp=uploadPreview.querySelector('small');
 const backgroundChoice=form.querySelector('#staffRemoveBackground'),submit=form.querySelector('[type=submit]');
 // Recompose the existing controls into the compact visual proposal workflow.
 // Inputs keep their original names and validation; only their positions change.
 const firstFields=form.querySelectorAll('.staff-draft-fields')[0];
 const detailFields=form.querySelectorAll('.staff-draft-fields')[1];
 const brandLabel=field('brand').closest('label');
 const priceLabel=field('estimated_price').closest('label');
 detailFields.classList.add('staff-smart-details');
 detailFields.prepend(field('product_name').closest('label'));
 detailFields.insertBefore(field('pack_size').closest('label'),brandLabel);
 detailFields.insertBefore(field('category').closest('label'),brandLabel);
 detailFields.insertBefore(field('barcode').closest('label'),priceLabel);
 const hero=document.createElement('div');
 hero.className='staff-smart-hero';
 hero.innerHTML='<div class="staff-smart-photo-placeholder" aria-label="A clear product photo will appear here"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="8" cy="9" r="1.6"/><path d="m3 17 5-5 4 3 3-4 6 6"/></svg><span>Add a product photo or find a matching public image</span></div>';
 const placeholder=hero.querySelector('.staff-smart-photo-placeholder');
 const badge=document.createElement('span');
 badge.className='staff-smart-filled-badge';
 badge.textContent='✦ Available details filled automatically';
 badge.hidden=true;
 hero.append(uploadPreview,photoPreview,badge);
 form.prepend(hero);
 const scanGuide=firstFields.querySelector('.staff-scan-guide');
 scanGuide.open=true;
 form.insertBefore(detailFields,form.querySelector('.staff-autofill-bar'));
 form.insertBefore(scanGuide,submit);
 function refreshHero(){
  const photoShown=!uploadPreview.hidden||!photoPreview.hidden;
  placeholder.hidden=photoShown;
  const fields=['product_name','brand','pack_size','category','barcode','estimated_price'];
  badge.hidden=!fields.some(name=>generated.has(name)&&field(name).value===generated.get(name));
 }
 // Do not submit a new suggestion when the store already owns this exact item.
 // Barcode matches are definitive; unbarcoded items require name AND pack size.
 function catalogDuplicate(){
  return approvedCatalogMatch({
   product_name:field('product_name').value,
   barcode:field('barcode').value,
   pack_size:field('pack_size').value,
   brand:field('brand').value
  },catalog);
 }
 const duplicateNotice=document.createElement('div');
 duplicateNotice.className='staff-draft-duplicate';duplicateNotice.hidden=true;
 duplicateNotice.setAttribute('role','status');
 duplicateNotice.innerHTML='<strong>Already in the store catalog</strong><span></span><button type="button">View catalog product</button>';
 form.insertBefore(duplicateNotice,submit);
 duplicateNotice.querySelector('button').onclick=()=>{
  const match=catalogDuplicate();
  if(!match)return;
  dialog.close();if(originatingDialog?.open)originatingDialog.close();
  document.querySelector('[data-page="catalog"]')?.click();
  const input=document.querySelector('#staffCatalogSearch');
  if(input){input.value=match.barcode||match.name;input.dispatchEvent(new Event('input',{bubbles:true}));input.focus({preventScroll:true});}
 };
 function refreshDuplicate(){
  const match=catalogDuplicate();
  duplicateNotice.hidden=!match;
  if(match)duplicateNotice.querySelector('span').textContent=match.name+' · '+(match.pack_size||match.unit||'Store product')+'. Verified scans can fill missing details; only the Owner changes prices.';
  if(!submitting)submit.disabled=Boolean(match);
  return match;
 }
 const generated=new Map();
 const brokenPhotos=new Set();
 const enrichmentRequested=new Set();
 refreshHero();
 let revision=0,previewRevision=0,timer,controller,uploadUrl='',submitting=false;
 refreshDuplicate();
 let matched=null,photoHint='',removedPhoto=false;
 const referencePreviews=new Map(),referencePending=new Set();
 const cleanReferencePreview=async src=>{
  if(!dialog.open||offline()||referencePending.has(src)||referencePreviews.has(src))return;
  let host;try{host=new URL(src).hostname}catch{return}
  if(!['media.staluciagrocers.com','store.iloilosupermart.com','cdn.store-assets.com','encrypted-tbn0.gstatic.com','images.openfoodfacts.org','ph-live-01.slatic.net'].includes(host))return;
  referencePending.add(src);const context={name:String(matched?.product_name||''),solid:true,grouped:/\b(?:bundle|multipack|[2-9]\s*x)\b/i.test(String(matched?.quantity||''))};
  try{const response=await fetch('/api/image-proxy?url='+encodeURIComponent(src),{signal:AbortSignal.timeout(6000),credentials:'omit'});if(!response.ok||!/^image\//i.test(response.headers.get('content-type')||''))return;
   const original=await response.blob();if(!original.size||original.size>3800000)return;
   const cut=await prepareWhiteStudioPhoto(original,context);if(!cut||await photoBlobAlphaKind(cut)!=='transparent'||!(await compareCatalogCutout(original,cut,context)).ok||!dialog.open)return;
   const url=URL.createObjectURL(cut);referencePreviews.set(src,url);if(!photoPreview.hidden&&photoImg.dataset.originalSource===src)photoImg.src=url;
  }catch{}finally{referencePending.delete(src)}
 };

 function stopLookup(){
  clearTimeout(timer);controller?.abort();revision++;
 }
 function clearAutomaticValues(){
  for(const [name,value] of generated)if(field(name).value===value)field(name).value='';
  generated.clear();matched=null;removedPhoto=false;brokenPhotos.clear();
  choiceList.replaceChildren();choiceList.hidden=true;
  updateEvidence();
 }
 function setValue(name,value){
  const input=field(name);
  if(!value||input.value.trim()&&input.value!==generated.get(name))return;
  input.value=String(value).slice(0,input.maxLength>0?input.maxLength:900);
  generated.set(name,input.value);
 }
 function fillLocalHints(){
  const input=inputs(),values=draftLocalHints(input,catalog);
  for(const [name,value] of Object.entries(values))if(name!=='source')setValue(name,value);
  const filled=['pack_size','category'].filter(name=>generated.has(name)&&field(name).value===generated.get(name));
  localHint.textContent=filled.length?
   'Autofilled: '+filled.map(name=>name==='pack_size'?'size':'category').join(' + ')+'. Review before submitting.':
   '';
  localHint.hidden=!filled.length;
  refreshHero();
  refreshDuplicate();
 }
 function sourceLink(url,text){
  const link=document.createElement('a');
  link.href=url;link.target='_blank';link.rel='noopener noreferrer';link.textContent=text;
  return link;
 }
 function updateEvidence(){
  const price=referencePrice(matched);
  priceSource.replaceChildren('No public price found · enter your estimate.');
  if(price){
   const kind=price.kind==='observed'?'Recorded observation':price.kind==='suggested'?'Suggested retail guide':'Retail listing';
   priceSource.replaceChildren(document.createTextNode(kind+' · public reference only · '),
    sourceLink(price.source_url,`${price.source} · ${peso(price.price)}`),
    document.createTextNode(' · '+referencePriceDate(price)));
  }
  const src=safeRetailProductImage(matched?.image_url||matched?.image_front_small_url);
  const show=Boolean(src&&!removedPhoto&&!brokenPhotos.has(src)&&!uploaded.files?.length);
  photoPreview.hidden=!show;
  if(!show){photoImg.removeAttribute('src');refreshHero();return;}
  photoImg.dataset.originalSource=src;const shown=referencePreviews.get(src)||src;if(photoImg.getAttribute('src')!==shown)photoImg.src=shown;void cleanReferencePreview(src);
  const link=safeReferenceUrl(matched.image_source_url||matched.source_url);
  if(link)photoSource.href=link;else photoSource.removeAttribute('href');
  photoSource.textContent=matched.image_source||matched.source||'Photo source';
  refreshHero();
 }
 function current(version){return accountCurrent()&&version===revision&&dialog.open&&!submitting;}
 function useMatch(item,basis,version){
  if(!current(version))return;
  matched=item;
  for(const [name,value] of Object.entries(proposalValues(item,catalog)))setValue(name,value);
  if(!referencePrice(item)&&generated.has('estimated_price')){
   if(field('estimated_price').value===generated.get('estimated_price'))field('estimated_price').value='';
   generated.delete('estimated_price');
  }
  updateEvidence();
  refreshDuplicate();
  const existing=catalogDuplicate();
  const duplicate=Boolean(existing);
  if(existing&&validGtin(item.code)&&db?.functions?.invoke&&!enrichmentRequested.has(existing.id)){
   enrichmentRequested.add(existing.id);
   void db.functions.invoke('catalog-enrich',{body:{product_id:existing.id,barcode_hint:item.code}}).then(({data,error})=>{
    if(!error&&data?.updated&&data.product){
     Object.assign(existing,{...data.product,selling_price:existing.selling_price});
     notify('Existing catalog details improved · selling price unchanged');
    }
   }).catch(()=>{});
  }
  status.replaceChildren(basis+'. ',...(safeReferenceUrl(item.source_url)?[sourceLink(item.source_url,item.source||'View product source'),'. ']:[]),
   duplicate?'This barcode already appears in the store catalog.':referencePrice(item)?'Review the filled details.':'Enter an estimate if a price is unavailable.');
 }
 async function selectMatch(item,basis,version){
  useMatch(item,basis,version);
  const image=!(item.image_url||item.image_front_small_url),price=!referencePrice(item);
  if(!image&&!price)return;
  const extra=await fetchReferenceDetails(item,{image,price});
  if(current(version)&&matched===item&&extra){
   const updated=addReferenceEvidence(item,extra);
   useMatch(updated,basis,version);
   if(!safeReferenceUrl(updated.image_url||updated.image_front_small_url)&&!uploaded.files?.length)
    status.append(document.createTextNode(' No confirmed matching photo found; upload a product image for review.'));
  }
 }
 function showChoices(choices,version){
  choiceList.replaceChildren();
  choiceList.hidden=choices.length===0;
  for(const item of choices){
   const button=document.createElement('button');button.type='button';button.className='staff-product-choice';
   const name=document.createElement('strong');name.textContent=item.product_name;
   const detail=document.createElement('small');
   detail.textContent=[item.brands,item.quantity||'Size unavailable',item.code,item.source].filter(Boolean).join(' · ');
   button.append(name,detail);
   button.onclick=()=>{
    if(!current(version))return;
    choiceList.hidden=true;
    field('product_name').value=item.product_name;
    generated.delete('product_name');
    void selectMatch(item,'Selected product reference',version);
   };
   choiceList.append(button);
  }
 }
 function inputs(){return {name:field('product_name').value.trim(),brand:field('brand').value.trim(),
  pack:field('pack_size').value.trim(),barcode:field('barcode').value.trim(),photoName:photoHint};}
 async function findMatches(){
  stopLookup();
  fillLocalHints();
  const input=inputs(),query=draftQuery(input);
  if(query.length<3){status.textContent='Enter a product name, a valid barcode or a clear photo.';return;}
  if(!navigator.onLine){status.textContent='You can enter details while offline. Connect to look up a reference.';return;}
  const version=revision;controller=new AbortController();
  status.textContent='Finding product details, photos and price references…';
  try{
   const result=await searchPublicProducts(query,{signal:controller.signal});
   if(!current(version))return;
   const {best,choices,basis}=draftMatches(result.products,input);
   if(best){showChoices([],version);await selectMatch(best,basis,version);}
   else{
    showChoices(choices,version);
    status.textContent=choices.length?'Choose the matching brand, variant and size.':
     result.source_status==='rate_limited'?'Public sources are busy. Try again shortly or enter the details.':
     'No matching reference yet. Add the brand or pack size, or enter the details.';
   }
  }catch{if(current(version))status.textContent='Product lookup is unavailable. You can enter the details.';}
 }
 for(const name of ['product_name','brand','pack_size','barcode']){
  field(name).addEventListener('input',()=>{
   generated.delete(name);stopLookup();clearAutomaticValues();fillLocalHints();
   refreshDuplicate();
   timer=setTimeout(findMatches,1000);
  });
 }

 photoImg.addEventListener('error',()=>{
  const item=matched,version=revision;
  const brokenPhoto=photoImg.dataset.originalSource||photoImg.getAttribute('src')||'';
  if(photoImg.src.startsWith('blob:')&&referencePreviews.has(brokenPhoto)){URL.revokeObjectURL(referencePreviews.get(brokenPhoto));referencePreviews.delete(brokenPhoto);photoImg.src=brokenPhoto;return;}
  if(brokenPhoto)brokenPhotos.add(brokenPhoto);
  updateEvidence();
  if(!item||!brokenPhoto)return;
  void fetchReferenceDetails(item,{image:true,price:false,exclude:brokenPhoto}).then(extra=>{
   if(current(version)&&matched===item&&extra?.image_url&&!brokenPhotos.has(extra.image_url)){
    matched=addReferenceEvidence(item,extra,{replaceImage:true});updateEvidence();
   }
  });
 });
 form.querySelector('.staff-remove-matched-photo').onclick=()=>{removedPhoto=true;updateEvidence();};

 async function updateUploadPreview(){
  const file=uploaded.files?.[0],version=++previewRevision;
  if(uploadUrl)URL.revokeObjectURL(uploadUrl);
  uploadUrl='';uploadPreview.hidden=true;uploadImage.removeAttribute('src');refreshHero();
  backgroundChoice.closest('label').hidden=!file;
  if(!file||!imageTypes.includes(file.type))return;
  let shown=file,removed=false;
  try{
   {
    const v=inputs();const result=await processUploadedProductPhoto(file,{name:v.product_name||'',pack_size:v.pack_size||''},()=>dialog.open&&uploaded.files?.[0]===file);
    shown=result.blob;removed=result.transparent;
   }
   uploadTitle.textContent=removed?'Background removed':'Original product photo';
   uploadHelp.textContent=removed?'Automatically checked. Original preserved.':'Original preserved; uncertain cutouts are not published.';
  }catch{uploadTitle.textContent='Original photo retained';uploadHelp.textContent='The whole package is preserved.';}
  if(version!==previewRevision||!dialog.open)return;
  uploadUrl=URL.createObjectURL(shown);uploadImage.src=uploadUrl;uploadPreview.hidden=false;refreshHero();
 }
 backgroundChoice.onchange=()=>void updateUploadPreview();
 async function analyzeUpload(){
  stopLookup();
  const image=uploaded.files?.[0];
  photoQualityNote.hidden=!image;
  if(image){photoQualityNote.textContent='Checking label photo quality…';photoQualityNote.dataset.condition='checking';}
  if(image)clearAutomaticValues();
  void updateUploadPreview();updateEvidence();
  if(!image){photoHint='';return;}
  if(!imageTypes.includes(image.type)||image.size>5*1024*1024){
   status.textContent='Choose a JPG, PNG or WebP photo under 5 MB.';return;
  }
  status.textContent='Reading the barcode and front label on this device…';
  try{
   const [code,quality]=await Promise.all([readBarcodeFromPhoto(image),photoQuality(image)]);
   if(!dialog.open||submitting||uploaded.files?.[0]!==image)return;
   photoQualityNote.hidden=false;
   photoQualityNote.dataset.condition=quality?.condition||'unknown';
   photoQualityNote.textContent=quality?.ready?'Photo clarity looks usable. Verify the detected product and pack.':
    quality?.hint||'Check the lighting, focus and packaging before approval.';
   const label=code?{barcode:code}:await readProductLabel(image);
   if(!dialog.open||submitting||uploaded.files?.[0]!==image)return;
   if(label.barcode)setValue('barcode',label.barcode);
   refreshDuplicate();
   if(label.name&&label.confidence>=55)photoHint=label.name;
   if(photoHint&&label.pack)setValue('pack_size',label.pack);
   fillLocalHints();
   if(draftQuery(inputs()).length>=3)await findMatches();
   else status.textContent=quality&&!quality.ready?quality.hint:'Label was unclear. Try a closer photo or type the name.';
  }catch{
   if(dialog.open&&uploaded.files?.[0]===image)status.textContent='The label could not be read. Type the name or barcode to find matches.';
  }
 }
 uploaded.onchange=()=>{photoHint='';void analyzeUpload();};
 form.onsubmit=async event=>{
  event.preventDefault();
  if(submitting||!dialog.open||!accountCurrent())return;
  const values=new FormData(form),name=String(values.get('product_name')||'').trim(),amount=Number(values.get('estimated_price'));
  const barcode=String(values.get('barcode')||'').trim(),file=values.get('photo');
  if(refreshDuplicate()){status.textContent='This product already exists. View it in the catalog instead.';return;}
  if(name.length<2||!Number.isFinite(amount)||amount<=0||amount>200000){
   status.textContent='Enter a product name and a valid peso estimate.';return;
  }
  if(barcode&&!validGtin(barcode)){status.textContent='Enter a valid EAN or UPC barcode or clear the barcode field.';return;}
  const packSize=String(values.get('pack_size')||'').trim();
  if(barcodePackConflict({barcode,pack_size:packSize,unit:'piece'})){status.textContent='This is an outer-pack barcode. Ask the Owner to add the pack separately, or enter the individual barcode.';return;}
  const locallyQueued=offline();
  const stillCurrent=()=>dialog.open&&accountCurrent();
  submitting=true;stopLookup();submit.disabled=true;submit.textContent=locallyQueued?'Saving on device…':'Submitting…';
  try{
   let uploadedUrl='',localPhoto=null;
   if(file instanceof File&&file.size){
    if(!imageTypes.includes(file.type)||file.size>5*1024*1024)throw Error('Choose a JPG, PNG or WebP photo under 5 MB.');
    let prepared=file,ext={'image/jpeg':'jpg','image/png':'png','image/webp':'webp'}[file.type],type=file.type;
    // Preserve the raw upload for future catalog repair. The automatically checked preview is display-only.
    if(locallyQueued){localPhoto={blob:prepared,ext,type};}else{const path=user.id+'/'+crypto.randomUUID()+'.'+ext;
    const bucket=db.storage.from('product-review-photos');
    const {error}=await bucket.upload(path,prepared,{upsert:false,contentType:type});
    if(!stillCurrent())return;
    if(error)throw error;
    uploadedUrl=bucket.getPublicUrl(path).data.publicUrl;}
   }
   const publicPhoto=photoPreview.hidden?'':safeReferenceUrl(matched?.image_url||matched?.image_front_small_url);
   const reference=referencePrice(matched);
   const priceUrl=reference&&Number(reference.price)===amount?safeReferenceUrl(reference.source_url):'';
   const record={submitted_by:user.id,product_name:name,brand:String(values.get('brand')||'').trim(),
    pack_size:packSize,barcode,category:String(values.get('category')||'').trim()||'General',
    description:String(values.get('description')||'').trim(),image_url:uploadedUrl||safeRetailProductImage(publicPhoto),draft_photo_url:uploadedUrl,
    source_url:priceUrl||safeReferenceUrl(matched?.source_url),estimated_price:amount,status:'pending',submission_action:'explicit_staff_estimate'};
   if(!stillCurrent())return;
   if(locallyQueued){if(!saveOffline)throw Error('Local queue unavailable. Reconnect and retry.');await saveOffline(user.id,record,localPhoto);}
   else{const {error}=await db.from('staff_price_estimates').insert(record);if(error)throw error;}
   if(!stillCurrent())return;
   // A confirmed server insert or durable local queue write dismisses both dialogs.
   submitted=true;
   dialog.close();
   if(originatingDialog?.open)originatingDialog.close();
   notify(locallyQueued?'Estimate saved on this device. It will be sent for Owner approval when connected.':'Estimate sent for Owner approval. Ready for the next product.');
   requestAnimationFrame(()=>{
    const next=document.querySelector('#scanInput, #staffCatalogSearch');
    if(next&&next.isConnected){next.focus({preventScroll:true});next.select?.();}
   });
  }catch(error){if(stillCurrent())status.textContent='Could not submit the suggestion. '+error.message;}
  finally{submitting=false;submit.disabled=false;submit.textContent='Submit for Owner approval';}
 };
 function close(){if(!submitting)dialog.close();}
 dialog.querySelector('.staff-draft-close').onclick=close;
 dialog.addEventListener('click',event=>{if(event.target===dialog)close();});
 dialog.addEventListener('cancel',event=>{if(submitting)event.preventDefault();});
 dialog.addEventListener('close',()=>{
  stopLookup();previewRevision++;if(uploadUrl)URL.revokeObjectURL(uploadUrl);for(const url of referencePreviews.values())URL.revokeObjectURL(url);referencePreviews.clear();
  dialog.remove();if(!submitted&&opener?.isConnected)opener.focus({preventScroll:true});
 },{once:true});
 dialog.showModal();
 if(seed){
  field('product_name').value=seed.product_name;
  const chosen=Number(seed.staff_estimate);
  void selectMatch(seed,'Selected product reference',revision).then(()=>{
   if(!dialog.open||!Number.isFinite(chosen)||chosen<=0||chosen>200000)return;
   field('estimated_price').value=chosen.toFixed(2);
   generated.delete('estimated_price');
   priceSource.textContent='Your selected estimate · Owner confirms final selling price.';
   refreshHero();
  });
 }else if(term){
  field(validGtin(term)?'barcode':'product_name').value=term;
  fillLocalHints();
  refreshDuplicate();
  void findMatches();
 }
}
