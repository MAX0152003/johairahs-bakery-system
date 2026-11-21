/* V22 — automatic, zero-cost, on-device search quality checks. No floating assistant, no API tokens. */
(()=>{
 let last='',timer;
 const analyze=()=>{
  const area=document.querySelector('#lookupMatches'),host=document.querySelector('#combinedResults');
  if(!area||!host)return;
  const query=(document.querySelector('#scanInput')?.value||'').trim();
  let status=document.querySelector('#autoSearchQuality');
  if(!status){status=document.createElement('p');status.id='autoSearchQuality';status.className='auto-search-quality';status.setAttribute('role','status');host.querySelector('.results-heading')?.after(status)}
  const approved=area.querySelectorAll('.result-item').length;
  const publicCount=area.querySelectorAll('.public-reference-card').length;
  const error=area.querySelector('.online-empty')?.textContent||'';
  let message='';
  if(query.length>=3){
   if(/unavailable|failed|error/i.test(error))message='Public sources are currently unreachable. Approved catalog results remain available; public prices cannot be verified.';
   else if(publicCount>0)message=publicCount+' public reference'+(publicCount===1?'':'s')+' found. Check brand, pack size, source and date before comparing prices.';
   else if(approved>0)message='Approved catalog matches found. Public reference results may still be loading or unavailable.';
   else if(/no matching|no database|no public/i.test(error))message='No exact match found. Try a shorter product name, brand or barcode.';
  }
  if(message!==last){status.textContent=message;status.hidden=!message;last=message}
 };
 const observer=new MutationObserver(records=>{
  if(records.some(r=>r.target?.id==='autoSearchQuality'))return;
  clearTimeout(timer);timer=setTimeout(analyze,120);
 });
 observer.observe(document.documentElement,{childList:true,subtree:true});
 document.addEventListener('input',e=>{if(e.target?.id==='scanInput'){clearTimeout(timer);timer=setTimeout(analyze,350)}});
 analyze();
})();
