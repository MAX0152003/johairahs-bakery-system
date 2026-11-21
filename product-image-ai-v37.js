/* V38: automatic full-product image presentation.
   Bottles and other dimensional containers get a subtle visual depth effect;
   sachets, boxes and flat packs keep the natural 2D image. This does not
   generate 3D geometry, alter photo pixels, crop images or invoke paid AI.
   No user-facing mode buttons.
*/
(()=>{
 const selector='.catalog-approved-dialog .current-product .product-display-stage';
 const flat=/\b(sachet|pouch|bag|packet|packets|powder|pancit|noodle|noodles|soap|bar soap|bar|box|carton|biscuit|biscuit pack|chips|seasoning|sauce packet)\b/i;
 const dimensional=/\b(bottle|bottled|cola|coke|sprite|pepsi|fanta|royal|water|soft ?drink|soda|juice|shampoo|detergent bottle|dishwashing liquid|condiment jar|jar)\b/i;
 const modeFor=label=>{
  const text=String(label||'');
  if(flat.test(text))return '2d';
  return dimensional.test(text)?'3d':'2d';
 };
 const mount=()=>{
  // Always preserve complete, centered catalog thumbnails in 2D.
  for(const stage of document.querySelectorAll('.staff-catalog-page .staff-product-tile .store-product-visual')){
   if(stage.dataset.imageView!=='2d')stage.dataset.imageView='2d';
  }
  for(const stage of document.querySelectorAll(selector)){
   // Remove legacy buttons if a cached older script created them.
   stage.parentElement?.querySelectorAll('.product-view-modes').forEach(el=>el.remove());
   const product=stage.closest('.current-product');
   const name=product?.querySelector('h2')?.textContent||stage.querySelector('img')?.alt||'';
   const mode=modeFor(name);
   if(stage.dataset.imageView!==mode)stage.dataset.imageView=mode;
  }
 };
 let pending=false;
 new MutationObserver(()=>{
  if(pending)return;
  pending=true;
  setTimeout(()=>{pending=false;mount()},110);
 }).observe(document.body,{subtree:true,childList:true});
 mount();
})();