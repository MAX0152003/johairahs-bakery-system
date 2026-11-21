/* V37 · Product image presentation.
 * 2D is the original, full image. "3D effect" adds visual depth only,
 * not generated product geometry. Never manipulates image pixels or prices.
 */
(()=>{
 const selector='.catalog-approved-dialog .current-product .product-display-stage';
 const apply=(stage,mode)=>{
  const next=mode==='3d'?'3d':'2d';
  stage.dataset.imageView=next;
  const controls=stage.parentElement?.querySelector('.product-view-modes');
  controls?.querySelectorAll('button[data-view-mode]').forEach(button=>{
   const active=button.dataset.viewMode===next;
   button.setAttribute('aria-pressed',String(active));
   button.classList.toggle('selected',active);
  });
 };
 const mount=()=>{
  // Catalog thumbnails stay two-dimensional and are never transformed/cropped.
  document.querySelectorAll('.staff-catalog-page .staff-product-tile .store-product-visual').forEach(stage=>{
   if(!stage.dataset.imageView)stage.dataset.imageView='2d';
  });
  for(const stage of document.querySelectorAll(selector)){
   if(stage.dataset.imageModesReady)return;
   stage.dataset.imageModesReady='1';
   apply(stage,'2d');
   const group=document.createElement('div');
   group.className='product-view-modes';group.setAttribute('role','group');
   group.setAttribute('aria-label','Product image presentation');
   for(const [mode,label] of [['2d','2D original'],['3d','3D effect']]){
    const b=document.createElement('button');b.type='button';b.dataset.viewMode=mode;
    b.textContent=label;b.setAttribute('aria-pressed',String(mode==='2d'));
    if(mode==='2d')b.className='selected';
    b.onclick=()=>apply(stage,mode);
    group.append(b);
   }
   stage.insertAdjacentElement('afterend',group);
  }
 };
 let pending=false;
 new MutationObserver(()=>{
  if(pending)return;pending=true;
  setTimeout(()=>{pending=false;mount()},120);
 }).observe(document.body,{subtree:true,childList:true});
 mount();
})();
