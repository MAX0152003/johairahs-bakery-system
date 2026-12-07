// Read-only media checks: never change product identity, selling price, or owner-locked sources.
export function imageHealth(quality){
 if(!quality||!quality.width||!quality.height)return 'unavailable';
 if(Math.min(quality.width,quality.height)<120||Math.max(quality.width,quality.height)<300)return 'low-resolution';
 if(quality.blank===true)return 'blank-image';
 if(quality.inspected&&quality.whiteness<.45)return 'busy-background';
 return 'ok';
}
export function cutoutHealth(pixels,w,h){
 if(!w||!h||pixels.length!==w*h*4)return false;
 let visible=0;for(let i=3;i<pixels.length;i+=4)if(pixels[i]>32)visible++;
 return visible>=Math.max(1,Math.ceil(w*h*.012));
}
export function railProducts(groups){return groups.filter(g=>g.products?.length).map(g=>({...g,shown:g.products,visible:g.products}));}
export async function validCutoutBlob(blob){
 if(!blob||blob.type!=='image/png'||!blob.size||blob.size>3000000)return false;
 if(typeof createImageBitmap!=='function')return true; // browser decoder unavailable; original fallback remains.
 let bitmap;try{bitmap=await createImageBitmap(blob);if(bitmap.width<16||bitmap.height<16)return false;const c=document.createElement('canvas');c.width=c.height=32;const ctx=c.getContext('2d',{willReadFrequently:true});if(!ctx)return true;ctx.drawImage(bitmap,0,0,32,32);const result=cutoutHealth(ctx.getImageData(0,0,32,32).data,32,32);c.width=c.height=1;return result;}catch{return false}finally{bitmap?.close?.()}
}
const railPositions=new Map(),expandedRails=new Set();
export function clearRailPositions(){railPositions.clear();expandedRails.clear()}
export function bindCatalogRails(root=document){
 for(const rail of root.querySelectorAll('[data-catalog-rail]')){
  const key=rail.dataset.catalogRail;
  if(rail.dataset.railBound==='1')continue;rail.dataset.railBound='1';
  if(rail.dataset.catalogFull==='1'){rail.classList.add('catalog-rail-expanded');rail.scrollLeft=0;continue;}
  rail.scrollLeft=railPositions.get(key)||0;
  rail.addEventListener('scroll',()=>{if(!expandedRails.has(key))railPositions.set(key,rail.scrollLeft)},{passive:true});
  const section=rail.closest('section');
  const b=section?.querySelector('[data-rail-expand]');
  const apply=()=>{const expanded=expandedRails.has(key);rail.classList.toggle('catalog-rail-expanded',expanded);if(b){b.textContent=expanded?'Show less':'Show all';b.setAttribute('aria-expanded',String(expanded));}if(!expanded)rail.scrollLeft=railPositions.get(key)||0;};
  if(b)b.onclick=()=>{if(expandedRails.has(key))expandedRails.delete(key);else expandedRails.add(key);apply();};apply();
  rail.addEventListener('keydown',e=>{if(e.target!==rail||!['ArrowLeft','ArrowRight'].includes(e.key))return;e.preventDefault();rail.scrollBy({left:(e.key==='ArrowLeft'?-1:1)*Math.max(140,rail.clientWidth*.8),behavior:'smooth'})});
 }
}
