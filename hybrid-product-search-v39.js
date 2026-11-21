/* V39 — Hybrid public-product research.
 * Product records stay in the existing verified-source flow.
 * This panel displays source-attributed general context, optional web-page
 * discovery, and links to genuine web search services (no pretending that
 * links are indexed pages retrieved by the app).
 * Never writes external search results into Supabase or approved catalog.
 */
(()=>{
 const cache=new Map();
 let last='',active=null,timer=null;
 const root=()=>document.querySelector('#combinedResults');
 const esc=value=>String(value??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;','"':'&quot;',"'":'&#39;'}[ch]));
 const icon=(type='globe')=>{
  const shapes={
   globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c-3.3 3.1-4.7 6-4.7 9s1.4 5.9 4.7 9M12 3c3.3 3.1 4.7 6 4.7 9s-1.4 5.9-4.7 9"/>',
   search:'<circle cx="10.8" cy="10.8" r="6.7"/><path d="m16 16 4.5 4.5"/>',
   image:'<rect x="3" y="3.5" width="18" height="17" rx="2.4"/><circle cx="8.5" cy="8.7" r="1.4"/><path d="m4.5 17 5.1-5 3.2 3.1 2.5-2.6 4.4 4.5"/>',
   book:'<path d="M12 5c-2.4-1.6-5.5-1.9-9-1.4v15c3.5-.5 6.6-.2 9 1.4 2.4-1.6 5.5-1.9 9-1.4v-15c-3.5-.5-6.6-.2-9 1.4z"/><path d="M12 5v15"/>',
   external:'<path d="M13 4h7v7M20 4l-10 10"/><path d="M20 14v6H4V4h6"/>',
   shopping:'<path d="M4 8h16l-1.2 13H5.2L4 8z"/><path d="M9 9V6a3 3 0 0 1 6 0v3"/>',
   verified:'<path d="M12 2.5 20 6v6c0 5.2-3 8.4-8 9.5-5-1.1-8-4.3-8-9.5V6l8-3.5z"/><path d="m8.5 12 2.4 2.4 4.8-5"/>'
  };
  return '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+(shapes[type]||shapes.globe)+'</svg>';
 };
 const validLink=value=>{try{const url=new URL(value);return url.protocol==='https:'&&!url.username&&!url.password?url.href:''}catch{return ''}};
 const scope=()=>root()&&!root().hidden&&document.querySelector('#scanInput')?.closest('.lookup-workspace');
 const query=()=>String(document.querySelector('.lookup-workspace #scanInput')?.value||'').trim().slice(0,90);
 const safeLink=(url,label,iconName,sub)=>{
  const href=validLink(url);if(!href)return '';
  return '<a class="hybrid-web-link" href="'+esc(href)+'" target="_blank" rel="noopener noreferrer" aria-label="'+esc('Open '+label+' in new tab')+'">'+icon(iconName)+
   '<span class="hybrid-web-link-title">'+esc(label)+'</span>'+icon('external')+(sub?'<span class="hybrid-web-link-desc">'+esc(sub)+'</span>':'')+'</a>';
 };
 const result=(r,type)=>{
  const href=validLink(r.url);if(!href)return '';
  const title=String(r.title||'').trim();if(!title)return '';
  const isContext=type==='context';
  const chip=isContext?'Background context · not SKU matched':'Web link · not verified';
  return '<a class="hybrid-result" href="'+esc(href)+'" target="_blank" rel="noopener noreferrer">'+
   '<span class="hybrid-result-icon">'+icon(isContext?'book':'globe')+'</span><span class="hybrid-result-body"><strong>'+esc(title)+'</strong>'+
   '<small>'+esc(r.publisher||'External source')+' · '+chip+'</small>'+
   (r.snippet?'<span class="hybrid-result-snippet">'+esc(r.snippet)+'</span>':'')+'</span><span class="hybrid-result-open">'+icon('external')+'</span></a>';
 };
 const render=(q,data,loading=false)=>{
  const host=root();if(!host||!scope())return;
  let section=host.querySelector('#hybridWebResults');
  if(!section){
   section=document.createElement('section');
   section.id='hybridWebResults';
   section.className='hybrid-search-panel';
   section.setAttribute('aria-label','Hybrid web product discovery');
   host.querySelector('#lookupMatches')?.after(section);
  }
  section.dataset.query=q;
  if(loading){
   section.innerHTML='<div class="hybrid-search-top"><span class="hybrid-head-icon">'+icon('globe')+'</span><div><strong>Wider web discovery</strong><small>Checking free web references…</small></div></div>';
   return;
  }
  const external=Array.isArray(data?.web_results)?data.web_results.slice(0,6):[];
  const context=Array.isArray(data?.context_results)?data.context_results.slice(0,3):[];
  const links=Array.isArray(data?.search_links)?data.search_links.slice(0,6):[];
  section.innerHTML='<div class="hybrid-search-top"><span class="hybrid-head-icon">'+icon('globe')+'</span><div><strong>Wider web discovery</strong><small>Explore outside product databases · external websites require checking</small></div>'+
   '<span class="hybrid-source-status">'+(data?.web_status==='available'?'Web links found':'Search across the web')+'</span></div>'+
   (external.length?'<div class="hybrid-search-subtitle">Web pages · unverified</div><div class="hybrid-result-list">'+external.map(x=>result(x,'web')).join('')+'</div>':'')+
   (context.length?'<div class="hybrid-search-subtitle">Related public knowledge</div><div class="hybrid-result-list">'+context.map(x=>result(x,'context')).join('')+'</div>':'')+
   '<div class="hybrid-search-subtitle">Continue searching the internet</div>'+
   '<div class="hybrid-web-links">'+links.map(x=>safeLink(x.url,x.name,x.icon==='shopping-bag'?'shopping':x.icon,x.description)).join('')+'</div>'+
   '<p class="hybrid-search-footnote">'+icon('verified')+' These are discovery links, not confirmed product matches. No prices, barcodes or images from web snippets are saved automatically. Owner approval remains required.</p>';
 };
 const fetchSearch=async q=>{
  const prior=cache.get(q.toLowerCase());
  if(prior&&prior.until>Date.now()){render(q,prior.data);return}
  active?.abort();active=new AbortController();
  const request=active;
  render(q,null,true);
  try{
   const response=await fetch('/api/hybrid-discovery?q='+encodeURIComponent(q),{signal:request.signal,headers:{Accept:'application/json'},cache:'no-store'});
   if(!response.ok)throw Error('Web discovery unavailable');
   const data=await response.json();
   if(request.signal.aborted||query()!==q)return;
   if(!Array.isArray(data.search_links))throw Error('Unexpected response');
   if(cache.size>32)cache.delete(cache.keys().next().value);
   cache.set(q.toLowerCase(),{data,until:Date.now()+4*60*1000});
   render(q,data);
  }catch(error){
   if(request.signal.aborted||query()!==q)return;
   // Always allow manual web discovery even when optional sources fail.
   const encoded=encodeURIComponent(q+' Philippines product');
   render(q,{web_status:'unavailable',web_results:[],context_results:[],search_links:[
    {name:'Google Web',icon:'search',url:'https://www.google.com/search?q='+encoded},
    {name:'Google Images',icon:'image',url:'https://www.google.com/search?tbm=isch&q='+encoded},
    {name:'Bing Web',icon:'globe',url:'https://www.bing.com/search?q='+encoded},
    {name:'DuckDuckGo',icon:'globe',url:'https://duckduckgo.com/?q='+encoded}
   ]});
  }
 };
 const schedule=()=>{
  if(!scope()){
   active?.abort();clearTimeout(timer);last='';return;
  }
  const value=query();
  if(value.length<3){active?.abort();clearTimeout(timer);last='';root()?.querySelector('#hybridWebResults')?.remove();return}
  const existing=root()?.querySelector('#hybridWebResults');
  if(existing?.dataset.query===value)return;
  // A repaint may recreate the panel for the same query. Restore cached result.
  const cached=cache.get(value.toLowerCase());
  if(cached&&cached.until>Date.now()){render(value,cached.data);last=value;return}
  if(value===last&&active&&!active.signal.aborted)return;
  last=value;clearTimeout(timer);active?.abort();
  timer=setTimeout(()=>void fetchSearch(value),700);
 };
 document.addEventListener('input',e=>{if(e.target?.id==='scanInput')schedule()});
 document.addEventListener('click',e=>{
  if(e.target?.closest?.('#lookupSubmit,#googleWebSearch')){last='';schedule()}
 });
 let observerTimer=null;
 const app=document.getElementById('app')||document.body;
 new MutationObserver(records=>{
  if(records.every(record=>record.target?.closest?.('#hybridWebResults')))return;
  clearTimeout(observerTimer);observerTimer=setTimeout(schedule,180);
 }).observe(app,{childList:true,subtree:true});
 schedule();
})();