/* V33: product details use the same image as the catalog; tap for a larger view. */
(()=>{
 function openViewer(src,name){
  if(!/^(https:\/\/|blob:|data:image\/)/.test(src)||document.querySelector('.catalog-photo-lightbox'))return;
  const dialog=document.createElement('dialog');
  dialog.className='catalog-photo-lightbox';
  dialog.setAttribute('aria-label','Enlarged '+name+' product photo');
  const bar=document.createElement('div');bar.className='catalog-lightbox-header';
  const title=document.createElement('strong');title.textContent=name||'Product photo';
  const actions=document.createElement('div');actions.className='catalog-lightbox-actions';
  const zoom=document.createElement('button');zoom.type='button';zoom.textContent='Zoom in';zoom.setAttribute('aria-pressed','false');
  const close=document.createElement('button');close.type='button';close.textContent='✕';close.setAttribute('aria-label','Close photo preview');
  actions.append(zoom,close);bar.append(title,actions);
  const surface=document.createElement('div');surface.className='catalog-lightbox-surface';
  const image=document.createElement('img');image.src=src;image.alt=name+' enlarged product photo';image.decoding='async';image.draggable=false;
  surface.append(image);dialog.append(bar,surface);document.body.append(dialog);
  let enlarged=false;
  const reset=()=>{enlarged=!enlarged;zoom.setAttribute('aria-pressed',String(enlarged));zoom.textContent=enlarged?'Fit to screen':'Zoom in';image.classList.toggle('is-zoomed',enlarged)};
  zoom.onclick=reset;
  close.onclick=()=>dialog.close();
  surface.addEventListener('dblclick',reset);
  dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close()});
  dialog.addEventListener('close',()=>dialog.remove(),{once:true});
  dialog.showModal();
  close.focus({preventScroll:true});
 }
 document.addEventListener('click',event=>{
  const image=event.target.closest('.catalog-approved-dialog .product-display-stage img');
  if(!image)return;
  const name=image.closest('.price-panel')?.querySelector('.current-product h2')?.textContent?.trim()||'Product';
  openViewer(image.currentSrc||image.src,name);
 });
})();
