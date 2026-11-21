/* V36 — Safe product-photo studio.
 * Previous V33 foreground-based cropping sometimes detected only a bottle cap
 * and enlarged that crop. Approved catalog images must always show the full
 * Owner-selected original. No image replaces, zooms, or crops the source.
 * This file remains as a safe no-op for clients with older cached pages.
 */
(()=>{
 const restore=()=>{
  document.querySelectorAll('.staff-catalog-page .store-product-visual img[data-studio-original],.catalog-approved-dialog .product-display-stage img[data-studio-original]').forEach(img=>{
   const original=img.dataset.studioOriginal;
   if(!original||!/^https:\/\//.test(original))return;
   if(img.getAttribute('src')!==original)img.setAttribute('src',original);
   img.classList.remove('studio-photo-ready');
   delete img.dataset.studioOriginal;
  });
 };
 restore();
 // Older pages may render more catalog products without a navigation refresh.
 let scheduled=false;
 new MutationObserver(()=>{
  if(scheduled)return;scheduled=true;
  setTimeout(()=>{scheduled=false;restore()},120);
 }).observe(document.getElementById('app')||document.body,{childList:true,subtree:true});
})();
