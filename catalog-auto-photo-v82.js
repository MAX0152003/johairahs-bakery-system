/* Automatically recover verified missing catalog images; no staff data entry. */
(()=>{
 const cache=new Map(), attempted=new WeakSet();
 const valid=u=>{try{const x=new URL(u,location.href);return x.protocol==='https:'&&!x.username&&!x.password}catch{return false}};
 async function resolve(el){
  if(!el.isConnected||attempted.has(el))return;
  attempted.add(el);
  const name=el.dataset.productName||'', barcode=el.dataset.productBarcode||'';
  if(name.length<4&&!/^\d{8,14}$/.test(barcode))return;
  const pack=el.dataset.productPack||'',brand=el.dataset.productBrand||'';
  const key=[name,barcode,pack,brand].join('|');
  if(!cache.has(key))cache.set(key,(async()=>{
   const qs=new URLSearchParams({name,barcode,pack,brand,fields:'image',fast:'1'});
   const hosts=[location.origin,'https://johairahs-bakery-ai-preview.onrender.com'];
   for(const host of [...new Set(hosts)]){
    try{
     const response=await fetch(host+'/api/public-image?'+qs,{signal:AbortSignal.timeout(14000)});
     if(!response.ok)continue;
     const result=await response.json();
     if(valid(result.image_url)&&['barcode','name_and_pack_size'].includes(result.image_match_basis))return result.image_url;
    }catch{}
   }
   return '';
  })());
  const url=await cache.get(key);
  if(!url||!el.isConnected)return;
  const img=document.createElement('img');
  img.className=el.className.replace(/\bphoto-empty\b/g,'').trim();
  img.src=url;img.alt=name+' product photo';img.loading='lazy';img.referrerPolicy='no-referrer';
  img.dataset.catalogPhoto='1';img.dataset.productName=name;img.dataset.productBarcode=barcode;
  img.dataset.productPack=pack;img.dataset.productBrand=brand;
  img.addEventListener('load',()=>{
   const row=img.closest('tr');
   const badge=row?.querySelector('.photo-proof');
   if(badge){badge.classList.remove('missing');badge.classList.add('verified');badge.textContent='✓ Matched product photo'}
  },{once:true});
  img.addEventListener('error',()=>{img.replaceWith(el);attempted.add(el)},{once:true});
  el.replaceWith(img);
 }
 function scan(){
  for(const el of document.querySelectorAll('[data-catalog-photo].photo-empty'))void resolve(el);
 }
 document.addEventListener('error',event=>{
  const el=event.target;
  if(!(el instanceof HTMLImageElement)||!el.matches('[data-catalog-photo]'))return;
  const placeholder=document.createElement('span');
  placeholder.className=el.className+' photo-empty';
  for(const [k,v] of Object.entries(el.dataset))placeholder.dataset[k]=v;
  placeholder.setAttribute('aria-label','Searching for a verified product photo');
  el.replaceWith(placeholder);void resolve(placeholder);
 },true);
 let timer;new MutationObserver(()=>{clearTimeout(timer);timer=setTimeout(scan,220)})
  .observe(document.documentElement,{subtree:true,childList:true});
 scan();
})();