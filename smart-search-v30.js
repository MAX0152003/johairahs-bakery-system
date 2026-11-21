/* V30 — lightweight on-device suggestions and public-source diagnostics. */
(()=>{
 const recent=new Map();
 const normalize=s=>String(s||'').toLowerCase().trim().replace(/\s+/g,' ');
 const setup=()=>{
  const input=document.querySelector('#scanInput');
  if(!input||input.dataset.smartSuggestions)return;
  input.dataset.smartSuggestions='true';
  const list=document.createElement('div');list.className='smart-search-suggestions';list.setAttribute('role','listbox');list.hidden=true;
  input.insertAdjacentElement('afterend',list);
  let timer;
  const hide=()=>{list.hidden=true;list.replaceChildren()};
  const show=()=>{
   const query=normalize(input.value);if(query.length<2){hide();return}
   const cards=[...document.querySelectorAll('#lookupMatches [data-product],#lookupMatches .result-card,#combinedResults .public-reference-card')];
   const names=new Set();
   for(const el of cards){const name=el.querySelector('strong,h3,h4')?.textContent?.trim();if(name&&normalize(name).includes(query))names.add(name)}
   for(const [name] of recent)if(normalize(name).includes(query))names.add(name);
   const suggestions=[...names].slice(0,5);
   if(!suggestions.length){hide();return}
   list.replaceChildren();
   for(const name of suggestions){const btn=document.createElement('button');btn.type='button';btn.setAttribute('role','option');btn.textContent=name;btn.onclick=()=>{input.value=name;input.dispatchEvent(new Event('input',{bubbles:true}));hide();input.focus()};list.append(btn)}
   list.hidden=false;
  };
  input.addEventListener('input',()=>{clearTimeout(timer);timer=setTimeout(show,220)});
  input.addEventListener('keydown',e=>{if(e.key==='Escape')hide()});
  document.addEventListener('click',e=>{if(e.target!==input&&!list.contains(e.target))hide()});
  input.addEventListener('change',()=>{const q=input.value.trim();if(q.length>2){recent.set(q,Date.now());if(recent.size>12)recent.delete(recent.keys().next().value)}});
 };
 let timer;new MutationObserver(()=>{clearTimeout(timer);timer=setTimeout(setup,180)}).observe(document.querySelector('#app')||document.body,{childList:true,subtree:true});setup();
})();
